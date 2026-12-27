/** Die Seite des Sammlers: seine Karten, die letzte Quittung und noch nicht gebuchte Einmal-Codes. */
import { halt } from './fehler';
import { echt, geraeteNummer, neuerSchluessel, type Schluessel } from './krypto';
import { lang, type Einladung, type KartenCode, type Nachricht, type Quittung } from './nachricht';
import { eine, gueltigBis, hauptpraemie, ziel } from './regeln';
import { kartenCode } from './buch';
import type { Buchung, EinmalCode, Regel } from './types';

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
  stand: { am: number; punkte: number; ziel?: number; praemie?: string; bis?: number; fertig?: number; geraet?: string };
  codes: EinmalCode[];
  /** F-73: Der Sammler hat „Hab ich bekommen“ angetippt. Nur Anzeige, es entscheidet das Stempelbuch des Ausgebers */
  selbst?: number;
  /** Zuletzt an der Kasse abgelehnte Einmal-Codes */
  abgelehnt?: number;
  /** F-21: Buchungen, die noch nicht alle Geräte des Ausgebers kennen. Dieses Handy trägt sie zur nächsten Kasse */
  mit?: Buchung[];
  /** Davon in der letzten Quittung nicht enthalten: Sie kam von einem Gerät, das diese Stempel noch nicht kannte */
  neben?: string[];
}
/** Stempel von anderen Kassen, die in der letzten Quittung fehlen */
const extra = (k: SammelKarte): number => {
  const m = k.mit ?? [], neben = new Set(k.neben), weg = new Set(m.filter((b) => b.art === 'zurueck').map((b) => b.bezug));
  let n = 0;
  for (const b of m) if (neben.has(b.id)) {
    if (b.art === 'stempel' && !weg.has(b.id)) n += b.n;
    else if (b.art === 'zurueck') { const z = m.find((x) => x.id === b.bezug); if (z && !neben.has(z.id)) n -= z.n; }
  }
  return n;
};
/** Neue Geräte des Ausgebers: Es zählt nur, wen ein schon bekanntes Gerät mit seiner Unterschrift vorstellt. */
async function lerne(k: SammelKarte, l: Buchung[] = []): Promise<Record<string, string>> {
  const g = { ...k.geraete };
  for (let runde = 0; runde < 4; runde++) for (const b of l) {
    const { id, pub } = (b.daten ?? {}) as { id?: string; pub?: string };
    if (b.art !== 'geraet' || typeof id !== 'string' || typeof pub !== 'string' || g[id] || !g[b.geraet] || !(await echt(b, g[b.geraet]))) continue;
    if ((await geraeteNummer(pub).catch(() => '')) === id) g[id] = pub;
  }
  return g;
}
export interface Sammlung { v: number; karten: SammelKarte[] }
export const leer = (): Sammlung => ({ v: 1, karten: [] });

export interface Ansicht { punkte: number; vorgemerkt: number; ziel: number; praemie: string; voll: boolean; bis: number; abgelaufen: boolean; fertig?: { am: number } }
export function ansicht(k: SammelKarte, jetzt: number): Ansicht {
  const n = k.stand.ziel ?? ziel(k.regeln);
  const vorgemerkt = k.codes.reduce((a, c) => a + c.n, 0);
  const fest = Math.max(0, k.stand.punkte + extra(k));
  const erster = Math.min(...k.codes.map((c) => c.am), k.stand.punkte ? k.stand.am : Infinity);
  const bis = k.stand.bis || gueltigBis(eine(k.regeln, 'gueltig'), Number.isFinite(erster) ? erster : undefined);
  const am = k.stand.fertig || k.selbst, fertig = am ? { am } : undefined;
  return { punkte: fest + vorgemerkt, vorgemerkt, ziel: n, praemie: k.stand.praemie ?? hauptpraemie(k.regeln), voll: fest + vorgemerkt >= n, bis, abgelaufen: !fertig && jetzt > bis, fertig };
}
const ersetze = (s: Sammlung, k: SammelKarte): Sammlung => ({ ...s, karten: s.karten.map((x) => (x.id === k.id ? k : x)) });
const offen = (k: SammelKarte, jetzt: number) => { const a = ansicht(k, jetzt); return !a.fertig && !a.abgelaufen; };

/** Zwei Kassen können um Sekunden verschiedene Uhren haben */
const spiel = (k: SammelKarte, geraet: string) => (k.stand.geraet && k.stand.geraet !== geraet ? 120_000 : 0);
/** Einen geprüften Stand auf die Karte übernehmen. */
function buche(k: SammelKarte, q: Omit<Quittung, 'karte' | 'sig'>): SammelKarte {
  const weg = new Set([...q.codes, ...q.nein]);
  const nein = k.codes.filter((c) => q.nein.includes(c.id.slice(0, 8))).length;
  const drin = new Set(q.mit?.map((b) => b.id));
  const alt = (k.mit ?? []).filter((b) => !drin.has(b.id) && !q.nein.includes(b.id.slice(0, 8)) && !(b.am <= (q.fest?.[b.geraet] ?? 0)));
  const fertig = q.fertig || k.stand.fertig || undefined, mit = fertig ? [] : [...(q.mit ?? []), ...alt];
  return {
    ...k, selbst: fertig || q.am > (k.selbst ?? 0) ? undefined : k.selbst, wo: q.wo !== undefined ? q.wo.slice(0, 40) : k.wo, mit: mit.length ? mit : undefined, neben: mit.length && alt.length ? alt.map((b) => b.id) : undefined, codes: k.codes.filter((c) => !weg.has(c.id.slice(0, 8))), abgelehnt: nein || undefined,
    stand: { am: Math.max(q.am, k.stand.am), geraet: q.geraet, punkte: Math.max(0, Math.min(1e5, q.punkte)), ziel: Math.max(1, Math.min(200, Math.round(q.ziel))), praemie: q.praemie.slice(0, 60), bis: q.bis || undefined, fertig },
  };
}
/** F-69: Karte und Stand aus einem Code. */
function mitStand(k: SammelKarte, e: Einladung, geraet: string): SammelKarte {
  const regeln = lang(e.r), neu = { ...k, regeln, titel: e.titel.slice(0, 40), symbol: e.symbol, farbe: e.farbe, name: e.name.slice(0, 40) }, st = e.stand;
  return buche(neu, { am: e.am, punkte: e.punkte, ziel: ziel(regeln), praemie: hauptpraemie(regeln), bis: st?.bis ?? 0, fertig: st?.fertig ?? 0, codes: st?.codes ?? [], nein: st?.nein ?? [], geraet, mit: st?.mit, fest: st?.fest, wo: e.wo });
}
async function neueKarte(e: Einladung, jetzt: number): Promise<SammelKarte> {
  const schluessel = await neuerSchluessel(), geraet = await geraeteNummer(e.pub);
  const k: SammelKarte = {
    v: 1, id: e.karte ?? schluessel.id, ausgeber: e.ausgeber, name: e.name.slice(0, 40), wo: e.wo.slice(0, 40), geraete: { [geraet]: e.pub },
    vorlage: e.vorlage, titel: e.titel.slice(0, 40), symbol: e.symbol, farbe: e.farbe, regeln: lang(e.r), geholt: !e.karte, angelegt: jetzt, schluessel, codes: [],
    // Bei „Karte holen“ gilt der Stand erst ab der Kasse, darum Zeit 0
    stand: { am: 0, punkte: 0 },
  };
  return e.karte ? mitStand({ ...k, geraete: await lerne(k, e.stand?.geraete) }, e, geraet) : k;
}
export interface Fund { id: string; was: 'neu' | 'da' | 'stempel' | 'quittung'; vorher: number }
/** Ein Scanner für alles: Karte holen, Stempel sammeln, Quittung mitnehmen. */
export async function annehmen(s: Sammlung, m: Nachricht, jetzt: number): Promise<[Sammlung, Fund]> {
  if (m.t === 'k') return halt('Das ist der Karten-Code eines Sammlers. Er gehört an die Kasse.');
  if (m.t === 'p') return halt('Das ist eine gedruckte Karte. Zeig sie dort, wo du sie bekommen hast.');
  if (m.t === 'g' || m.t === 'a') return halt('Dieser Code verbindet Geräte zum Ausgeben. Er gehört in die Einstellungen unter „Mehrere Geräte“.');
  if (m.t === 'e') {
    const e = m.x;
    if (!(await echt(e, e.pub))) halt('Dieser Code ist nicht echt.');
    const da = e.karte ? s.karten.find((k) => k.id === e.karte) : s.karten.find((k) => k.vorlage === e.vorlage && k.ausgeber === e.ausgeber && offen(k, jetzt));
    if (!da) { const k = await neueKarte(e, jetzt); return [{ ...s, karten: [k, ...s.karten] }, { id: k.id, was: 'neu', vorher: 0 }]; }
    const geraete = await lerne(da, e.stand?.geraete), bekannt = geraete[await geraeteNummer(e.pub)] === e.pub;
    if (da.ausgeber !== e.ausgeber && !bekannt) halt('Dieser Code ist nicht echt.');
    const vorher = ansicht(da, jetzt).punkte, geraet = await geraeteNummer(e.pub);
    // Ein älterer Link aus einer Nachricht zeigt einfach die Karte
    if (!e.karte || !bekannt || e.am < da.stand.am - spiel(da, geraet)) return [s, { id: da.id, was: 'da', vorher }];
    const k = mitStand({ ...da, geraete }, e, geraet);
    return [ersetze(s, k), { id: k.id, was: 'quittung', vorher }];
  }
  if (m.t === 'c') {
    const c = m.x;
    const alle = s.karten.filter((k) => k.vorlage === c.vorlage);
    const mitKarte = m.e && m.e.vorlage === c.vorlage && !m.e.karte && (await echt(m.e, m.e.pub)) ? m.e : undefined;
    if (!alle.length && !mitKarte) halt('Diese Karte hast du noch nicht. Scanne zuerst den Code „Karte holen“.');
    if (alle.some((k) => k.codes.some((x) => x.id === c.id))) halt('Diesen Stempel hast du schon.');
    // Ist die Karte voll oder eingelöst, beginnt mit dem Stempel gleich die nächste
    const frei = alle.find((x) => offen(x, jetzt) && !ansicht(x, jetzt).voll);
    if (!frei && mitKarte) { const n = await neueKarte(mitKarte, jetzt); s = { ...s, karten: [n, ...s.karten] }; alle.unshift(n); }
    const k = frei ?? alle.find((x) => offen(x, jetzt)) ?? halt('Deine Karte ist nicht mehr gültig. Hol dir zuerst eine neue.');
    const pub = k.geraete[c.geraet];
    // Unbekannt heißt: eine weitere Kasse. Der Stempel ist nur vorgemerkt, die Kasse prüft ihn
    if ((pub && !(await echt(c, pub))) || !(c.n > 0 && c.n <= 1000)) halt('Dieser Code ist nicht echt.');
    return [ersetze(s, { ...k, codes: [...k.codes, c] }), { id: k.id, was: 'stempel', vorher: ansicht(k, jetzt).punkte }];
  }
  const q = m.x;
  const k = s.karten.find((x) => x.id === q.karte) ?? halt('Diese Quittung gehört zu einer Karte, die nicht auf diesem Handy ist.');
  const geraete = await lerne(k, q.geraete), pub = geraete[q.geraet];
  if (!pub || !(await echt(q, pub))) halt('Diese Quittung ist nicht echt.');
  if (q.am < k.stand.am - spiel(k, q.geraet)) halt('Diese Quittung ist älter als dein Stand.');
  return [ersetze(s, buche({ ...k, geraete }, q)), { id: k.id, was: 'quittung', vorher: ansicht(k, jetzt).punkte }];
}
export const zeigeCode = (k: SammelKarte, zeit: number): Promise<KartenCode> => kartenCode(k.id, k.schluessel, zeit, { vorlage: k.vorlage, pub: k.schluessel.pub, codes: k.codes.length ? k.codes : undefined, mit: k.mit?.length ? k.mit : undefined });
/** Nächste Runde einer selbst geholten Karte: neue Nummer, neuer Schlüssel. */
export async function neueRunde(s: Sammlung, id: string, jetzt: number): Promise<[Sammlung, string]> {
  const alt = s.karten.find((k) => k.id === id) ?? halt('Diese Karte gibt es hier nicht.');
  if (!alt.geholt) halt('Die nächste Karte bekommst du vom Ausgeber.');
  const schluessel = await neuerSchluessel();
  return [{ ...s, karten: [{ ...alt, id: schluessel.id, schluessel, angelegt: jetzt, codes: [], abgelehnt: undefined, selbst: undefined, mit: undefined, neben: undefined, stand: { am: 0, punkte: 0 } }, ...s.karten] }, schluessel.id];
}
/** F-73: Prämie bekommen, die Karte ohne zweiten Scan abschließen. `ja` = false: Es war ein Versehen. */
export function bekommen(s: Sammlung, id: string, ja: boolean, jetzt: number): Sammlung {
  const k = s.karten.find((x) => x.id === id) ?? halt('Diese Karte gibt es hier nicht.');
  if (k.stand.fertig) return ja ? s : halt('Der Ausgeber hat diese Karte schon als eingelöst bestätigt.');
  if (ja && !ansicht(k, jetzt).voll) halt('Dafür fehlen noch Stempel.');
  return ersetze(s, { ...k, selbst: ja ? jetzt : undefined });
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
