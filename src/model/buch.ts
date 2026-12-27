/** Alles, was ein Ausgeber mit seinem Stempelbuch tun kann. Jede Funktion gibt ein neues Buch zurück und wirft bei Verstoß. */
import { Abgelehnt, halt } from './fehler';
import { echt, fest, geraeteNummer, nummer, unterschreibe, type Schluessel } from './krypto';
import { kurz, type Einladung, type KartenCode, type PapierCode, type Quittung } from './nachricht';
import { besteAktion, bessereRegeln, eine, gueltigBis, hauptpraemie } from './regeln';
import { mitnehmen, uebernimm, vorstellungen, watermark } from './geraete';
import { codeGewinner, geprueft, stand, type Stand } from './stand';
import { FASSUNG, type AusgeberArt, type Buchung, type EinmalCode, type Geraet, type Karte, type Sammler, type Stempelbuch, type Vorlage } from './types';

export { Abgelehnt, type KartenCode };

export const neuesBuch = (s: Schluessel, name: string, art: AusgeberArt = 'familie', geraet = 'Dieses Gerät'): Stempelbuch => ({
  v: FASSUNG, vorlagen: [], karten: [], buchungen: [], gesehen: {}, geloescht: [],
  ausgeber: { v: FASSUNG, id: nummer(), art, name, geraete: [{ id: s.id, name: geraet, pub: s.pub }], einloesestelle: s.id },
});
const finde = (b: Stempelbuch, id: string): Karte => b.karten.find((k) => k.id === id) ?? halt('Diese Karte gibt es hier nicht.');
export async function standVon(b: Stempelbuch, id: string, jetzt: number): Promise<Stand> {
  return stand(b, finde(b, id), await geprueft(b), jetzt);
}
export async function buche(b: Stempelbuch, s: Schluessel, x: Pick<Buchung, 'art' | 'karte' | 'n'> & Partial<Buchung>, am: number): Promise<[Stempelbuch, Buchung]> {
  if (!b.ausgeber.geraete.some((g) => g.id === s.id && g.gesperrtAb === undefined)) halt('Dieses Gerät gehört nicht zum Ausgeber.');
  const neu = (await unterschreibe({ v: FASSUNG, id: nummer(), am, geraet: s.id, ...x }, s)) as Buchung;
  return [{ ...b, buchungen: [...b.buchungen, neu] }, neu];
}

export async function karteAnlegen(b: Stempelbuch, s: Schluessel, v: Vorlage, sammler: Sammler[], am: number, uebertrag = 0, id = nummer()): Promise<[Stempelbuch, Karte]> {
  const k: Karte = { v: FASSUNG, id, vorlage: v.id, ausgeber: b.ausgeber.id, regeln: v.regeln, sammler, angelegt: am, einloeser: b.ausgeber.einloesestelle };
  let neu: Stempelbuch = { ...b, vorlagen: b.vorlagen.some((x) => x.id === v.id) ? b.vorlagen : [...b.vorlagen, v], karten: [...b.karten, k] };
  const bonus = eine(v.regeln, 'startbonus')?.n ?? 0;
  if (bonus) [neu] = await buche(neu, s, { id: `bonus.${k.id}`, art: 'stempel', karte: k.id, n: bonus, daten: { was: 'Startbonus' } }, am);
  if (uebertrag > 0) [neu] = await buche(neu, s, { art: 'stempel', karte: k.id, n: uebertrag, daten: { was: 'Übertrag' } }, am);
  return [neu, k];
}

export async function stempeln(b: Stempelbuch, s: Schluessel, id: string, was: { punkte: number; name?: string; bezug?: string }, am: number): Promise<[Stempelbuch, Buchung]> {
  const st = await standVon(b, id, am);
  if (st.neuereApp) halt('Diese Karte braucht eine neuere Fassung von OneGood.');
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
  if (st.einloeser !== s.id) halt(`Diese Karte wird bei „${b.ausgeber.geraete.find((g) => g.id === st.einloeser)?.name ?? 'einem anderen Gerät'}“ eingelöst.`);
  if (b.veraltet && aktive(b).length > 1) halt('Dieses Stempelbuch kommt aus einer Sicherung. Bitte zuerst mit einem anderen Gerät abgleichen.');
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

/** Vorlage ändern; leere Karten bekommen alles, laufende nur die Verbesserungen (F-05). */
export async function vorlageAendern(b: Stempelbuch, s: Schluessel, v: Vorlage, am: number): Promise<Stempelbuch> {
  let neu: Stempelbuch = { ...b, vorlagen: b.vorlagen.map((x) => (x.id === v.id ? { ...v, stand: x.stand + 1 } : x)) };
  return verbessere(neu, s, neu.karten.filter((x) => x.vorlage === v.id), am);
}
export async function verbessere(b: Stempelbuch, s: Schluessel, karten: Karte[], am: number): Promise<Stempelbuch> {
  let neu = b;
  const ok = await geprueft(b), g = codeGewinner(b, ok);
  for (const k of karten) {
    const v = b.vorlagen.find((x) => x.id === k.vorlage);
    if (!v) continue;
    const st = stand(b, k, ok, am, g);
    if (st.abgeschlossen) continue;
    const frei = !st.zeilen.some((z) => z.b.art === 'stempel' && z.grund !== 'zurückgenommen');
    const r = frei ? v.regeln : bessereRegeln(st.regeln, v.regeln);
    if (fest(sortiert(r)) !== fest(sortiert(st.regeln))) [neu] = await buche(neu, s, { art: 'regel', karte: k.id, n: 0, daten: frei ? { regeln: r, frei } : { regeln: r } }, am);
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
export const TOLERANZ = 90_000;
export const kartenCode = (karte: string, s: Schluessel, zeit: number, mehr: Pick<KartenCode, 'vorlage' | 'pub' | 'codes' | 'mit'> = {}): Promise<KartenCode> => unterschreibe({ karte, zeit, ...mehr }, s);
export async function codePruefen(b: Stempelbuch, c: KartenCode, jetzt: number): Promise<Stempelbuch> {
  const { pubs } = await standVon(b, c.karte, jetzt);
  if (!(await Promise.all(pubs.map((p) => echt(c, p)))).some(Boolean)) halt('Diese Karte ist mit einem anderen Handy verbunden. Bei einem neuen Handy: Karte öffnen, „Aufs Handy“, „Altes Handy trennen“.');
  if (Math.abs(jetzt - c.zeit) > TOLERANZ) halt('Dieser Karten-Code ist zu alt. Bitte die App öffnen, kein Bildschirmfoto.');
  if ((b.gesehen[c.karte] ?? 0) >= c.zeit) halt('Dieser Karten-Code wurde gerade schon benutzt. Gleich erscheint ein neuer.');
  return { ...b, gesehen: { ...b.gesehen, [c.karte]: c.zeit } };
}
/** Handy des Sammlers verbinden oder trennen (`pub` leer). Die letzte Buchung gilt. */
export const verbinden = async (b: Stempelbuch, s: Schluessel, id: string, pub: string, am: number): Promise<Stempelbuch> => (await buche(b, s, { art: 'verbinden', karte: finde(b, id).id, n: 0, daten: { pub } }, am))[0];

export interface Kassenbon { karte: string; neu: boolean; gebucht: number; /** Vom Sammler-Handy mitgebrachte Buchungen anderer Geräte (F-21) */ mit: number; nein: { id: string; grund: string }[]; /** Gedruckte Karte: Danach folgt kein Code für ein anderes Handy */ papier?: boolean }
/** F-31: neuer fester Code für Papier und Uhr. Der alte gilt damit nicht mehr. */
export const drucken = async (b: Stempelbuch, s: Schluessel, id: string, am: number): Promise<Stempelbuch> => (await buche(b, s, { art: 'druck', karte: finde(b, id).id, n: 0, daten: { papier: nummer(9) } }, am))[0];
export async function papierPruefen(b: Stempelbuch, c: PapierCode, am: number): Promise<Kassenbon> {
  if (b.geloescht.includes(c.karte)) halt('Diese Karte wurde gelöscht.');
  if (!b.karten.some((k) => k.id === c.karte)) halt(aktive(b).length > 1 ? 'Diese gedruckte Karte kennt dieses Gerät noch nicht. Bitte zuerst die Geräte abgleichen.' : 'Diese gedruckte Karte ist von jemand anderem. Zeig sie dort, wo du sie bekommen hast.');
  const { papier } = await standVon(b, c.karte, am);
  if (!papier || papier !== c.papier) halt('Dieser gedruckte Code gilt nicht mehr. Es gibt einen neueren.');
  return { karte: c.karte, neu: false, gebucht: 0, mit: 0, nein: [], papier: true };
}
/**
 * F-10: Der Sammler zeigt seinen Karten-Code. Prüfen, das Handy beim ersten Mal verbinden, mitgebrachte Einmal-Codes buchen.
 * Selbst geholte Karten entstehen erst hier. Ihre Nummer ist der Fingerabdruck des Sammler-Schlüssels, darum legen auch
 * zwei Kassen ohne Verbindung dieselbe Karte an, und niemand kann sich eine fremde Nummer aussuchen.
 */
export async function kasse(b: Stempelbuch, s: Schluessel, c: KartenCode, am: number): Promise<[Stempelbuch, Kassenbon]> {
  let neu = false;
  if (b.geloescht.includes(c.karte)) halt('Diese Karte wurde gelöscht.');
  const unbekannt = !b.karten.some((k) => k.id === c.karte);
  if (unbekannt) {
    const v = b.vorlagen.find((x) => x.id === c.vorlage) ?? halt('Diese Karte gehört zu einem anderen Stempelbuch.');
    if (!c.pub || (await geraeteNummer(c.pub)) !== c.karte) halt(aktive(b).length > 1 ? 'Diese Karte kennt dieses Gerät noch nicht. Bitte zuerst die Geräte abgleichen.' : 'Diese Karte gibt es hier nicht.');
    [b] = await karteAnlegen(b, s, v, [{ id: nummer(6), pub: c.pub }], am, 0, c.karte);
    neu = true;
  }
  const nein: Kassenbon['nein'] = [];
  let mit = 0;
  if (c.mit) [b, mit] = await uebernimm(b, c.karte, c.mit, nein);
  if (!unbekannt && c.pub && !(await standVon(b, c.karte, am)).pubs.length) { b = await verbinden(b, s, c.karte, c.pub, am); neu = true; }
  b = await codePruefen(b, c, am);
  let gebucht = 0;
  for (const e of c.codes ?? []) {
    // Schon auf dieser Karte: Der Sammler hat nur die letzte Quittung nicht gescannt
    if (b.buchungen.some((x) => x.bezug === e.id && x.karte === c.karte && x.art === 'stempel')) continue;
    try { let x: Buchung; [b, x] = await codeAnnehmen(b, s, c.karte, e, am); gebucht += x.n; } catch (f) { if (!(f instanceof Abgelehnt)) throw f; nein.push({ id: e.id, grund: f.message }); }
  }
  return [b, { karte: c.karte, neu, gebucht, mit, nein }];
}
const gebuchteCodes = (st: Stand): string[] => st.zeilen.filter((z) => z.zaehlt && z.b.art === 'stempel' && z.b.bezug).slice(-30).map((z) => z.b.bezug!.slice(0, 8));
/** Stand zum Mitnehmen: Der Sammler scannt ihn und sieht seine Stempel, nach dem Einlösen den Abschluss-Stempel (F-13). */
export async function quittung(b: Stempelbuch, s: Schluessel, id: string, am: number, nein: string[] = []): Promise<Quittung> {
  const st = await standVon(b, id, am);
  const codes = gebuchteCodes(st);
  return unterschreibe({ karte: id, am, punkte: st.punkte, ziel: st.ziel, praemie: hauptpraemie(st.regeln), bis: Number.isFinite(st.bis) ? st.bis : 0, fertig: st.abgeschlossen?.am ?? 0, codes, nein: nein.map((x) => x.slice(0, 8)), geraet: s.id, ...(aktive(b).length > 1 ? { mit: mitnehmen(b, id, s.id), fest: watermark(b, s.id), geraete: vorstellungen(b), wo: b.ausgeber.geraete.find((g) => g.id === st.einloeser)?.name ?? '' } : {}) }, s);
}
/** QR-Code „Aufs Handy“ (mit Kartennummer) oder „Karte holen“ (nur Vorlage, für alle gleich). */
export async function einladung(b: Stempelbuch, s: Schluessel, von: { karte: string } | { vorlage: string }, am: number, nein: string[] = []): Promise<Einladung> {
  const st = 'karte' in von ? await standVon(b, von.karte, am) : undefined;
  const vid = 'karte' in von ? finde(b, von.karte).vorlage : von.vorlage;
  const v = b.vorlagen.find((x) => x.id === vid) ?? halt('Diese Vorlage gibt es nicht.');
  const stelle = aktive(b).length > 1 ? b.ausgeber.geraete.find((g) => g.id === (st?.einloeser ?? b.ausgeber.einloesestelle))?.name : undefined;
  return unterschreibe({ ausgeber: b.ausgeber.id, name: b.ausgeber.name, pub: s.pub, vorlage: v.id, titel: v.name, symbol: v.symbol, farbe: v.farbe, r: kurz(st?.regeln ?? v.regeln), karte: 'karte' in von ? von.karte : undefined, punkte: st?.punkte ?? 0, am, wo: stelle ?? '',
    ...(st && 'karte' in von ? { stand: { bis: Number.isFinite(st.bis) ? st.bis : 0, fertig: st.abgeschlossen?.am ?? 0, codes: gebuchteCodes(st), nein: nein.map((x) => x.slice(0, 8)), ...(aktive(b).length > 1 ? { mit: mitnehmen(b, von.karte, s.id), fest: watermark(b, s.id), geraete: vorstellungen(b) } : {}) } } : {}) }, s);
}

/* ---- Mehrere Geräte (F-20, F-23) ---- */
/** Geräte, die noch dazugehören */
export const aktive = (b: Stempelbuch): Geraet[] => b.ausgeber.geraete.filter((g) => g.gesperrtAb === undefined);
export const koppeln = (b: Stempelbuch, g: Geraet): Stempelbuch =>
  b.ausgeber.geraete.some((x) => x.id === g.id) ? b : { ...b, ausgeber: { ...b.ausgeber, geraete: [...b.ausgeber.geraete, g] } };
/** Zusammenführen, nie ersetzen: Vereinigung beider Bücher. Fremde Geräte kommen dabei nie dazu. */
export function zusammenfuehren(a: Stempelbuch, b: Stempelbuch): Stempelbuch {
  if (a.ausgeber.id !== b.ausgeber.id) halt('Diese Stempelbücher gehören zu verschiedenen Ausgebern.');
  const weg = new Set([...a.geloescht, ...b.geloescht]);
  const vor = new Map(a.vorlagen.map((v) => [v.id, v]));
  for (const v of b.vorlagen) if (!vor.has(v.id) || vor.get(v.id)!.stand < v.stand || (vor.get(v.id)!.stand === v.stand && fest(vor.get(v.id)) < fest(v))) vor.set(v.id, v);
  // Zwei Kassen können dieselbe Karte angelegt haben: Beide Seiten nehmen dieselbe, die frühere
  const kar = new Map<string, Karte>();
  for (const k of [...a.karten, ...b.karten]) {
    const x = kar.get(k.id);
    if (!weg.has(k.id) && (!x || k.angelegt < x.angelegt || (k.angelegt === x.angelegt && fest(k) < fest(x)))) kar.set(k.id, k);
  }
  const buc = new Map([...b.buchungen, ...a.buchungen].filter((x) => !weg.has(x.karte) || !!x.bezug).map((x) => [x.sig, x]));
  const gesehen = { ...b.gesehen };
  for (const [k, t] of Object.entries(a.gesehen)) gesehen[k] = Math.max(gesehen[k] ?? 0, t);
  return { ...a, vorlagen: [...vor.values()], karten: [...kar.values()].sort((x, y) => x.angelegt - y.angelegt), buchungen: [...buc.values()], gesehen, geloescht: [...weg] };
}
export { gueltigBis };
