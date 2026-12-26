/** Die Seite des Sammlers: seine Karten, die letzte Quittung und noch nicht gebuchte Einmal-Codes. */
import { halt } from './fehler';
import { echt, geraeteNummer, neuerSchluessel, type Schluessel } from './krypto';
import { lang, type KartenCode, type Nachricht } from './nachricht';
import { eine, gueltigBis, hauptpraemie, ziel } from './regeln';
import { kartenCode } from './buch';
import type { EinmalCode, Regel } from './types';

export interface SammelKarte {
  v: number; id: string;
  /** Ausgeber: Nummer, Name, Einlösestelle, bekannte Geräte (Nummer → Schlüssel) */
  ausgeber: string; name: string; wo: string; geraete: Record<string, string>;
  vorlage: string; titel: string; symbol: string; farbe: string; regeln: Regel[];
  /** Selbst geholt: Die nächste Runde kann der Sammler allein beginnen */
  geholt: boolean;
  angelegt: number;
  /** Je Karte ein eigener Schlüssel: Zwei Läden können ihre Karten nicht derselben Person zuordnen */
  schluessel: Schluessel;
  stand: { am: number; punkte: number; ziel?: number; praemie?: string; bis?: number; fertig?: number };
  codes: EinmalCode[];
  /** Zuletzt an der Kasse abgelehnte Einmal-Codes */
  abgelehnt?: number;
}
export interface Sammlung { v: number; karten: SammelKarte[] }
export const leer = (): Sammlung => ({ v: 1, karten: [] });

export interface Ansicht { punkte: number; vorgemerkt: number; ziel: number; praemie: string; voll: boolean; bis: number; abgelaufen: boolean; fertig?: { am: number } }
export function ansicht(k: SammelKarte, jetzt: number): Ansicht {
  const n = k.stand.ziel ?? ziel(k.regeln);
  const vorgemerkt = k.codes.reduce((a, c) => a + c.n, 0);
  const erster = Math.min(...k.codes.map((c) => c.am), k.stand.punkte ? k.stand.am : Infinity);
  const bis = k.stand.bis || gueltigBis(eine(k.regeln, 'gueltig'), Number.isFinite(erster) ? erster : undefined);
  const fertig = k.stand.fertig ? { am: k.stand.fertig } : undefined;
  return { punkte: k.stand.punkte + vorgemerkt, vorgemerkt, ziel: n, praemie: k.stand.praemie ?? hauptpraemie(k.regeln), voll: k.stand.punkte + vorgemerkt >= n, bis, abgelaufen: !fertig && jetzt > bis, fertig };
}
const ersetze = (s: Sammlung, k: SammelKarte): Sammlung => ({ ...s, karten: s.karten.map((x) => (x.id === k.id ? k : x)) });
const offen = (k: SammelKarte, jetzt: number) => { const a = ansicht(k, jetzt); return !a.fertig && !a.abgelaufen; };

export interface Fund { id: string; was: 'neu' | 'da' | 'stempel' | 'quittung'; vorher: number }
/** Ein Scanner für alles: Karte holen, Stempel sammeln, Quittung mitnehmen. */
export async function annehmen(s: Sammlung, m: Nachricht, jetzt: number): Promise<[Sammlung, Fund]> {
  if (m.t === 'k') return halt('Das ist der Karten-Code eines Sammlers. Er gehört an die Kasse.');
  if (m.t === 'e') {
    const e = m.x;
    if (!(await echt(e, e.pub))) halt('Dieser Code ist nicht echt.');
    const da = e.karte ? s.karten.find((k) => k.id === e.karte) : s.karten.find((k) => k.vorlage === e.vorlage && k.ausgeber === e.ausgeber && offen(k, jetzt));
    if (da) {
      if (da.ausgeber !== e.ausgeber) halt('Dieser Code ist nicht echt.');
      const vorher = ansicht(da, jetzt).punkte;
      return [e.karte && e.am > da.stand.am ? ersetze(s, { ...da, stand: { ...da.stand, am: e.am, punkte: e.punkte } }) : s, { id: da.id, was: 'da', vorher }];
    }
    const schluessel = await neuerSchluessel();
    const k: SammelKarte = {
      v: 1, id: e.karte ?? schluessel.id, ausgeber: e.ausgeber, name: e.name.slice(0, 40), wo: e.wo.slice(0, 40), geraete: { [await geraeteNummer(e.pub)]: e.pub },
      vorlage: e.vorlage, titel: e.titel.slice(0, 40), symbol: e.symbol, farbe: e.farbe, regeln: lang(e.r), geholt: !e.karte, angelegt: jetzt, schluessel, codes: [],
      // Bei „Karte holen“ gilt der Stand erst ab der Kasse, darum Zeit 0
      stand: { am: e.karte ? e.am : 0, punkte: e.karte ? e.punkte : 0 },
    };
    return [{ ...s, karten: [k, ...s.karten] }, { id: k.id, was: 'neu', vorher: 0 }];
  }
  if (m.t === 'c') {
    const c = m.x;
    const alle = s.karten.filter((k) => k.vorlage === c.vorlage);
    if (!alle.length) halt('Diese Karte hast du noch nicht. Scanne zuerst den Code „Karte holen“.');
    if (alle.some((k) => k.codes.some((x) => x.id === c.id))) halt('Diesen Stempel hast du schon.');
    const k = alle.find((x) => offen(x, jetzt)) ?? halt('Deine Karte ist nicht mehr gültig. Hol dir zuerst eine neue.');
    const pub = k.geraete[c.geraet];
    if (!pub || !(await echt(c, pub)) || !(c.n > 0 && c.n <= 1000)) halt('Dieser Code ist nicht echt.');
    return [ersetze(s, { ...k, codes: [...k.codes, c] }), { id: k.id, was: 'stempel', vorher: ansicht(k, jetzt).punkte }];
  }
  const q = m.x;
  const k = s.karten.find((x) => x.id === q.karte) ?? halt('Diese Quittung gehört zu einer Karte, die nicht auf diesem Handy ist.');
  const pub = k.geraete[q.geraet];
  if (!pub || !(await echt(q, pub))) halt('Diese Quittung ist nicht echt.');
  if (q.am < k.stand.am) halt('Diese Quittung ist älter als dein Stand.');
  const weg = new Set([...q.codes, ...q.nein]);
  const nein = k.codes.filter((c) => q.nein.includes(c.id.slice(0, 8))).length;
  return [ersetze(s, {
    ...k, codes: k.codes.filter((c) => !weg.has(c.id.slice(0, 8))), abgelehnt: nein || undefined,
    stand: { am: q.am, punkte: Math.max(0, Math.min(1e5, q.punkte)), ziel: Math.max(1, Math.min(200, Math.round(q.ziel))), praemie: q.praemie.slice(0, 60), bis: q.bis || undefined, fertig: q.fertig || undefined },
  }), { id: k.id, was: 'quittung', vorher: ansicht(k, jetzt).punkte }];
}
export const zeigeCode = (k: SammelKarte, zeit: number): Promise<KartenCode> => kartenCode(k.id, k.schluessel, zeit, { vorlage: k.vorlage, pub: k.schluessel.pub, codes: k.codes.length ? k.codes : undefined });
/** Nächste Runde einer selbst geholten Karte: neue Nummer, neuer Schlüssel. */
export async function neueRunde(s: Sammlung, id: string, jetzt: number): Promise<[Sammlung, string]> {
  const alt = s.karten.find((k) => k.id === id) ?? halt('Diese Karte gibt es hier nicht.');
  if (!alt.geholt) halt('Die nächste Karte bekommst du vom Ausgeber.');
  const schluessel = await neuerSchluessel();
  return [{ ...s, karten: [{ ...alt, id: schluessel.id, schluessel, angelegt: jetzt, codes: [], abgelehnt: undefined, stand: { am: 0, punkte: 0 } }, ...s.karten] }, schluessel.id];
}
export const wegwerfen = (s: Sammlung, id: string): Sammlung => ({ ...s, karten: s.karten.filter((k) => k.id !== id) });
/** Zusammenführen nach dem Zurückspielen: je Karte der neuere Stand, Einmal-Codes vereint. */
export function vereine(a: Sammlung, b: Sammlung): Sammlung {
  const m = new Map(a.karten.map((k) => [k.id, k]));
  for (const k of b.karten) {
    const x = m.get(k.id);
    if (!x) { m.set(k.id, k); continue; }
    const n = x.stand.am >= k.stand.am ? x : k;
    m.set(k.id, { ...n, codes: [...new Map([...k.codes, ...x.codes].map((c) => [c.id, c])).values()] });
  }
  return { ...a, karten: [...m.values()].sort((x, y) => y.angelegt - x.angelegt) };
}
