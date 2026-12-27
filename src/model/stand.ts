import { echt } from './krypto';
import { alle, bessereRegeln, eine, gueltigBis, kenntAlles, praemien, ziel } from './regeln';
import type { Buchung, Karte, Regel, Stempelbuch } from './types';

export type Grund = 'unterschrift' | 'doppelt' | 'abgelaufen' | 'zu frueh' | 'kein Einlöserecht' | 'schon eingelöst' | 'zurückgenommen' | 'gesperrt' | 'wartet' | 'unbekannt';
export interface Zeile { b: Buchung; zaehlt: boolean; grund?: Grund }
export interface Stand {
  regeln: Regel[]; ziel: number; punkte: number; voll: boolean;
  /** Karte ist mit dem Abschluss-Stempel ungültig geworden */
  abgeschlossen?: Buchung;
  eingeloest: number[];
  /** Prämien, die jetzt eingelöst werden können */
  bereit: { ab: number; text: string }[];
  bis: number; abgelaufen: boolean; einloeser: string; folge: number; abgelegt: boolean; neuereApp: boolean;
  /** Schlüssel der Sammler-Handys, die diese Karte zeigen dürfen */
  pubs: string[];
  /** Gültiger Papier-Code, sonst leer */
  papier: string;
  zeilen: Zeile[];
}

/** Alle Buchungen mit gültiger Unterschrift eines Geräts dieses Ausgebers. */
export async function geprueft(buch: Stempelbuch, schon: ReadonlySet<string> = new Set()): Promise<Set<string>> {
  const g = new Map(buch.ausgeber.geraete.map((x) => [x.id, x]));
  const ok = await Promise.all(buch.buchungen.map(async (b) => {
    if (schon.has(b.sig)) return true;
    const d = g.get(b.geraet);
    return !!d && (d.gesperrtAb === undefined || b.am < d.gesperrtAb) && (await echt(b, d.pub));
  }));
  return new Set(buch.buchungen.filter((_, i) => ok[i]).map((b) => b.sig));
}

export const reihe = (a: Buchung, b: Buchung) => a.am - b.am || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
/** Welche Buchung einen Einmal-Code bekommt: die früheste – auf jedem Gerät dasselbe Ergebnis. */
export function codeGewinner(buch: Stempelbuch, ok: ReadonlySet<string>): Map<string, string> {
  const m = new Map<string, string>();
  for (const b of buch.buchungen.filter((x) => x.art === 'stempel' && x.bezug && ok.has(x.sig)).sort(reihe)) if (!m.has(b.bezug!)) m.set(b.bezug!, b.id);
  return m;
}

export function stand(buch: Stempelbuch, karte: Karte, ok: ReadonlySet<string>, jetzt: number, gewinner = codeGewinner(buch, ok)): Stand {
  const gesperrt = new Set(buch.buchungen.filter((b) => b.art === 'sperren' && b.bezug && ok.has(b.sig)).map((b) => b.bezug!));
  const gesehen = new Set<string>();
  const zeilen: Zeile[] = [];
  const nein = (b: Buchung, grund: Grund) => void zeilen.push({ b, zaehlt: false, grund });
  const gut: Buchung[] = [];
  for (const b of buch.buchungen.filter((x) => x.karte === karte.id).sort(reihe)) {
    if (!ok.has(b.sig)) nein(b, 'unterschrift');
    else if (gesehen.has(b.id)) nein(b, 'doppelt');
    else { gesehen.add(b.id); gut.push(b); }
  }
  const zurueck = new Set(gut.filter((b) => b.art === 'zurueck' && b.bezug).map((b) => b.bezug!));

  // Regeln: Stand der Karte plus spätere Änderungen (F-05). Vor dem ersten Stempel gilt alles (`frei`), danach nur, was für den Sammler besser ist
  const erster = gut.find((b) => b.art === 'stempel' && !zurueck.has(b.id));
  let regeln = karte.regeln;
  for (const b of gut) if (b.art === 'regel' && Array.isArray(b.daten?.regeln)) { regeln = b.daten.frei === true && (!erster || reihe(b, erster) < 0) ? (b.daten.regeln as Regel[]) : bessereRegeln(regeln, b.daten.regeln as Regel[]); zeilen.push({ b, zaehlt: true }); }
  const n = ziel(regeln);
  const g = eine(regeln, 'gueltig');
  const stempel = gut.filter((b) => b.art === 'stempel');
  const bis = gueltigBis(g, erster?.am);
  const frist = eine(regeln, 'frist')?.tage ?? 0;

  let punkte = 0;
  for (const b of stempel) {
    if (zurueck.has(b.id)) nein(b, 'zurückgenommen');
    else if (b.bezug && gesperrt.has(b.bezug)) nein(b, 'gesperrt');
    else if (b.bezug && gewinner.get(b.bezug) !== b.id) nein(b, 'doppelt');
    else if (b.am > bis) nein(b, 'abgelaufen');
    else if (g?.art === 'zeitraum' && b.am < g.von) nein(b, 'zu frueh');
    else if (frist && b.am + frist * 864e5 > jetzt) nein(b, 'wartet');
    else { punkte += Math.max(0, b.n); zeilen.push({ b, zaehlt: true }); }
  }

  // Einlöserecht: Kette der Weitergaben, jede vom jeweiligen Inhaber unterschrieben
  const kette = [karte.einloeser];
  const weiter = gut.filter((b) => b.art === 'weitergabe');
  for (;;) {
    const i = kette.length - 1;
    const w = weiter.find((b) => b.geraet === kette[i] && b.daten?.folge === i);
    // Entferntes Gerät: Sein Recht geht an das Gerät, das es entfernt hat
    const erbe = buch.ausgeber.geraete.find((x) => x.id === kette[i])?.gesperrtVon;
    if (!w && erbe) { kette.push(erbe); continue; }
    if (!w || typeof w.daten?.an !== 'string') break;
    kette.push(w.daten.an);
  }
  for (const b of weiter) zeilen.push({ b, zaehlt: b.geraet === kette[Number(b.daten?.folge)] });

  const eingeloest: number[] = [];
  let abgeschlossen: Buchung | undefined;
  for (const b of gut.filter((x) => x.art === 'einloesen')) {
    const ab = Number(b.daten?.ab ?? n);
    if (kette[Number(b.daten?.folge ?? 0)] !== b.geraet) nein(b, 'kein Einlöserecht');
    else if (abgeschlossen || eingeloest.includes(ab)) nein(b, 'schon eingelöst');
    else {
      eingeloest.push(ab);
      if (b.daten?.schluss) abgeschlossen = b;
      zeilen.push({ b, zaehlt: true });
    }
  }
  for (const b of gut) if (b.art === 'zurueck' || b.art === 'sperren' || b.art === 'ablage' || b.art === 'verbinden' || b.art === 'druck') zeilen.push({ b, zaehlt: true });
  else if (!['stempel', 'weitergabe', 'einloesen', 'regel'].includes(b.art)) nein(b, 'unbekannt');

  const handy = gut.filter((b) => b.art === 'verbinden').at(-1);
  const pubs = (handy ? [handy.daten?.pub] : karte.sammler.map((x) => x.pub)).filter((x): x is string => typeof x === 'string' && !!x);
  const abgelaufen = !abgeschlossen && jetzt > bis;
  const offen = praemien(regeln).filter((p) => punkte >= p.ab && !eingeloest.includes(p.ab));
  return {
    regeln, ziel: n, punkte, voll: punkte >= n, abgeschlossen, eingeloest,
    bereit: abgeschlossen || abgelaufen ? [] : offen.map(({ ab, text }) => ({ ab, text })),
    bis, abgelaufen, einloeser: kette.at(-1)!, folge: kette.length - 1,
    abgelegt: gut.filter((b) => b.art === 'ablage').at(-1)?.daten?.weg === true,
    neuereApp: !kenntAlles(regeln) || zeilen.some((z) => z.grund === 'unbekannt'),
    pubs, papier: String(gut.filter((b) => b.art === 'druck').at(-1)?.daten?.papier ?? ''), zeilen: zeilen.sort((a, b) => reihe(a.b, b.b)),
  };
}
export const aufgaben = (s: Stand) => alle(s.regeln, 'aufgabe');
