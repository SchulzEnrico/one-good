/** Alles, was ein Ausgeber mit seinem Stempelbuch tun kann. Jede Funktion gibt ein neues Buch zurück und wirft bei Verstoß. */
import { echt, fest, nummer, unterschreibe, type Schluessel } from './krypto';
import { besteAktion, bessereRegeln, eine, gueltigBis } from './regeln';
import { codeGewinner, geprueft, stand, type Stand } from './stand';
import { FASSUNG, type AusgeberArt, type Buchung, type EinmalCode, type Geraet, type Karte, type Sammler, type Stempelbuch, type Vorlage } from './types';

export class Abgelehnt extends Error {}
const halt = (m: string): never => { throw new Abgelehnt(m); };

export const neuesBuch = (s: Schluessel, name: string, art: AusgeberArt = 'familie', geraet = 'Dieses Gerät'): Stempelbuch => ({
  v: FASSUNG, vorlagen: [], karten: [], buchungen: [], gesehen: {}, geloescht: [],
  ausgeber: { v: FASSUNG, id: nummer(), art, name, geraete: [{ id: s.id, name: geraet, pub: s.pub }], einloesestelle: s.id },
});
const finde = (b: Stempelbuch, id: string): Karte => b.karten.find((k) => k.id === id) ?? halt('Diese Karte gibt es hier nicht.');
export async function standVon(b: Stempelbuch, id: string, jetzt: number): Promise<Stand> {
  return stand(b, finde(b, id), await geprueft(b), jetzt);
}
async function buche(b: Stempelbuch, s: Schluessel, x: Pick<Buchung, 'art' | 'karte' | 'n'> & Partial<Buchung>, am: number): Promise<[Stempelbuch, Buchung]> {
  if (!b.ausgeber.geraete.some((g) => g.id === s.id && g.gesperrtAb === undefined)) halt('Dieses Gerät gehört nicht zum Ausgeber.');
  const neu = (await unterschreibe({ v: FASSUNG, id: nummer(), am, geraet: s.id, ...x }, s)) as Buchung;
  return [{ ...b, buchungen: [...b.buchungen, neu] }, neu];
}

export async function karteAnlegen(b: Stempelbuch, s: Schluessel, v: Vorlage, sammler: Sammler[], am: number, uebertrag = 0): Promise<[Stempelbuch, Karte]> {
  const k: Karte = { v: FASSUNG, id: nummer(), vorlage: v.id, ausgeber: b.ausgeber.id, regeln: v.regeln, sammler, angelegt: am, einloeser: b.ausgeber.einloesestelle };
  let neu: Stempelbuch = { ...b, vorlagen: b.vorlagen.some((x) => x.id === v.id) ? b.vorlagen : [...b.vorlagen, v], karten: [...b.karten, k] };
  const bonus = eine(v.regeln, 'startbonus')?.n ?? 0;
  if (bonus) [neu] = await buche(neu, s, { art: 'stempel', karte: k.id, n: bonus, daten: { was: 'Startbonus' } }, am);
  if (uebertrag > 0) [neu] = await buche(neu, s, { art: 'stempel', karte: k.id, n: uebertrag, daten: { was: 'Übertrag' } }, am);
  return [neu, k];
}

export async function stempeln(b: Stempelbuch, s: Schluessel, id: string, was: { punkte: number; name?: string; bezug?: string }, am: number): Promise<[Stempelbuch, Buchung]> {
  const st = await standVon(b, id, am);
  if (st.neuereApp) halt('Diese Karte braucht eine neuere Fassung von One Good.');
  if (st.abgeschlossen) halt('Diese Karte ist schon eingelöst.');
  if (st.abgelaufen) halt('Diese Karte ist abgelaufen.');
  const g = eine(st.regeln, 'gueltig');
  if (g?.art === 'zeitraum' && am < g.von) halt('Der Zeitraum dieser Karte hat noch nicht begonnen.');
  if (!Number.isInteger(was.punkte) || was.punkte < 1 || was.punkte > 1000) halt('Die Punktzahl passt nicht.');
  const h = eine(st.regeln, 'hoechstzahl');
  if (h && st.zeilen.filter((z) => z.zaehlt && z.b.art === 'stempel' && z.b.am > am - h.jeStunden * 36e5).length >= h.n) halt('Für diesen Zeitraum ist die Höchstzahl erreicht.');
  const a = besteAktion(st.regeln, am);
  return buche(b, s, { art: 'stempel', karte: id, n: was.punkte * (a?.faktor ?? 1), bezug: was.bezug, daten: { was: was.name, aktion: a?.name } }, am);
}

export async function zuruecknehmen(b: Stempelbuch, s: Schluessel, id: string, stempel: string, grund: string, am: number): Promise<Stempelbuch> {
  const st = await standVon(b, id, am);
  if (st.eingeloest.length) halt('Nach dem Einlösen lässt sich kein Stempel mehr zurücknehmen.');
  if (!st.zeilen.some((z) => z.b.id === stempel && z.b.art === 'stempel' && z.grund !== 'zurückgenommen')) halt('Dieser Stempel ist schon zurückgenommen.');
  return (await buche(b, s, { art: 'zurueck', karte: id, n: 0, bezug: stempel, daten: { grund } }, am))[0];
}

/** F-12: erst der Eintrag, dann die Prämie. */
export async function einloesen(b: Stempelbuch, s: Schluessel, id: string, ab: number, am: number): Promise<[Stempelbuch, Buchung]> {
  const st = await standVon(b, id, am);
  if (st.abgeschlossen) halt('Diese Karte ist schon eingelöst.');
  if (st.abgelaufen) halt('Diese Karte ist abgelaufen.');
  if (st.einloeser !== s.id) halt('Diese Karte wird an einem anderen Gerät eingelöst.');
  const p = st.bereit.find((x) => x.ab === ab) ?? halt('Dafür fehlen noch Stempel.');
  return buche(b, s, { art: 'einloesen', karte: id, n: 0, daten: { ab, praemie: p.text, folge: st.folge, schluss: ab >= st.ziel } }, am);
}

/** F-22: Einlöserecht an ein gekoppeltes Gerät abgeben. */
export async function weitergeben(b: Stempelbuch, s: Schluessel, id: string, an: string, am: number): Promise<[Stempelbuch, Buchung]> {
  const st = await standVon(b, id, am);
  if (st.einloeser !== s.id) halt('Dieses Gerät hat das Einlöserecht nicht.');
  if (an === s.id || !b.ausgeber.geraete.some((g) => g.id === an && g.gesperrtAb === undefined)) halt('Das Zielgerät ist nicht gekoppelt.');
  return buche(b, s, { art: 'weitergabe', karte: id, n: 0, daten: { an, folge: st.folge } }, am);
}
export const ablegen = async (b: Stempelbuch, s: Schluessel, id: string, weg: boolean, am: number): Promise<Stempelbuch> => (await buche(b, s, { art: 'ablage', karte: finde(b, id).id, n: 0, daten: { weg } }, am))[0];
export const loeschen = (b: Stempelbuch, id: string): Stempelbuch => ({ ...b, geloescht: [...b.geloescht, id], karten: b.karten.filter((k) => k.id !== id), buchungen: b.buchungen.filter((x) => x.karte !== id || !!x.bezug) });

/** Vorlage ändern; laufende Karten bekommen nur die Verbesserungen (F-05). */
export async function vorlageAendern(b: Stempelbuch, s: Schluessel, v: Vorlage, am: number): Promise<Stempelbuch> {
  let neu: Stempelbuch = { ...b, vorlagen: b.vorlagen.map((x) => (x.id === v.id ? { ...v, stand: x.stand + 1 } : x)) };
  for (const k of b.karten.filter((x) => x.vorlage === v.id)) {
    const st = await standVon(neu, k.id, am);
    if (st.abgeschlossen) continue;
    const r = bessereRegeln(st.regeln, v.regeln);
    if (fest(sortiert(r)) !== fest(sortiert(st.regeln))) [neu] = await buche(neu, s, { art: 'regel', karte: k.id, n: 0, daten: { regeln: r } }, am);
  }
  return neu;
}
const sortiert = <T,>(r: T[]) => r.map(fest).sort();

/* ---- Selbstscan (F-11) ---- */
export async function einmalCode(b: Stempelbuch, s: Schluessel, vorlage: string, n: number, am: number): Promise<EinmalCode> {
  if (!b.vorlagen.some((v) => v.id === vorlage)) halt('Diese Vorlage gibt es nicht.');
  return (await unterschreibe({ v: FASSUNG, id: nummer(), vorlage, n, am, geraet: s.id }, s)) as EinmalCode;
}
export async function codeAnnehmen(b: Stempelbuch, s: Schluessel, id: string, c: EinmalCode, am: number): Promise<[Stempelbuch, Buchung]> {
  const g = b.ausgeber.geraete.find((x) => x.id === c.geraet);
  if (!g || !(await echt(c, g.pub))) halt('Dieser Code ist nicht echt.');
  if (finde(b, id).vorlage !== c.vorlage) halt('Dieser Code gehört zu einer anderen Karte.');
  if (codeGewinner(b, await geprueft(b)).has(c.id)) halt('Dieser Code wurde schon benutzt.');
  if (b.buchungen.some((x) => x.art === 'sperren' && x.bezug === c.id)) halt('Dieser Code ist gesperrt.');
  const st = await standVon(b, id, am);
  if (st.abgeschlossen || st.abgelaufen) halt('Diese Karte ist nicht mehr gültig.');
  // Aktionen gelten nach der Zeit der Ausgabe; der Faktor steckt schon in c.n
  return buche(b, s, { art: 'stempel', karte: id, n: c.n, bezug: c.id }, am);
}

/* ---- Kassenmodus (F-10): wechselnder Karten-Code des Sammlers ---- */
export interface KartenCode { karte: string; zeit: number; sig: string }
export const TOLERANZ = 90_000;
export const kartenCode = (karte: string, s: Schluessel, zeit: number): Promise<KartenCode> => unterschreibe({ karte, zeit }, s);
export async function codePruefen(b: Stempelbuch, c: KartenCode, jetzt: number): Promise<Stempelbuch> {
  const pubs = finde(b, c.karte).sammler.map((x) => x.pub).filter((x): x is string => !!x);
  if (!(await Promise.all(pubs.map((p) => echt(c, p)))).some(Boolean)) halt('Dieser Karten-Code ist nicht echt.');
  if (Math.abs(jetzt - c.zeit) > TOLERANZ) halt('Dieser Karten-Code ist zu alt. Bitte die App öffnen, kein Bildschirmfoto.');
  if ((b.gesehen[c.karte] ?? 0) >= c.zeit) halt('Dieser Karten-Code wurde gerade schon benutzt.');
  return { ...b, gesehen: { ...b.gesehen, [c.karte]: c.zeit } };
}

/* ---- Mehrere Geräte (F-20, F-23) ---- */
export const koppeln = (b: Stempelbuch, g: Geraet): Stempelbuch =>
  b.ausgeber.geraete.some((x) => x.id === g.id) ? b : { ...b, ausgeber: { ...b.ausgeber, geraete: [...b.ausgeber.geraete, g] } };
/** Zusammenführen, nie ersetzen: Vereinigung beider Bücher. Fremde Geräte kommen dabei nie dazu. */
export function zusammenfuehren(a: Stempelbuch, b: Stempelbuch): Stempelbuch {
  if (a.ausgeber.id !== b.ausgeber.id) halt('Diese Stempelbücher gehören zu verschiedenen Ausgebern.');
  const weg = new Set([...a.geloescht, ...b.geloescht]);
  const vor = new Map(a.vorlagen.map((v) => [v.id, v]));
  for (const v of b.vorlagen) if (!vor.has(v.id) || vor.get(v.id)!.stand < v.stand) vor.set(v.id, v);
  const kar = new Map([...b.karten, ...a.karten].filter((k) => !weg.has(k.id)).map((k) => [k.id, k]));
  const buc = new Map([...b.buchungen, ...a.buchungen].filter((x) => !weg.has(x.karte) || !!x.bezug).map((x) => [x.sig, x]));
  const gesehen = { ...b.gesehen };
  for (const [k, t] of Object.entries(a.gesehen)) gesehen[k] = Math.max(gesehen[k] ?? 0, t);
  return { ...a, vorlagen: [...vor.values()], karten: [...kar.values()].sort((x, y) => x.angelegt - y.angelegt), buchungen: [...buc.values()], gesehen, geloescht: [...weg] };
}
export { gueltigBis };
