/**
 * Mehrere Geräte eines Ausgebers ohne Internet (F-14, F-20 bis F-23).
 * - Ein Gerät kommt nur dazu, wenn ein bekanntes Gerät es selbst gescannt und mit seiner Unterschrift vorgestellt hat.
 * - Der Abgleich führt zusammen und ersetzt nie. Er ist verschlüsselt, unterschrieben und gilt für genau ein Gerät.
 * - Das Handy des Sammlers trägt Buchungen, die noch nicht alle Geräte kennen, von Kasse zu Kasse.
 */
import { aktive, buche, verbessere, zusammenfuehren, type Kassenbon } from './buch';
import { halt } from './fehler';
import { echt, entpacke, fest, geraeteNummer, neuerGeheim, packe, unterschreibe, type Schluessel } from './krypto';
import type { Abgleich, Kopplung } from './nachricht';
import { reihe } from './stand';
import type { AusgeberArt, Buchung, Geraet, Karte, Kennt, Stempelbuch, Vorlage } from './types';

const amt = (b: Stempelbuch) => b.buchungen.filter((x) => x.karte === '').sort(reihe);
const alsGeraet = async (x: Buchung): Promise<Geraet | null> => {
  const { id, name, pub } = (x.daten ?? {}) as Record<string, unknown>;
  try { return typeof pub === 'string' && (await geraeteNummer(pub)) === id ? { id, name: String(name ?? 'Gerät').slice(0, 30), pub } as Geraet : null; } catch { return null; }
};
/** Geräteliste, Name und Einlösestelle aus den unterschriebenen Buchungen ableiten: auf jedem Gerät dasselbe Ergebnis. */
export async function ordne(b: Stempelbuch): Promise<Stempelbuch> {
  const liste = amt(b);
  if (!liste.length) return b;
  const g = new Map(b.ausgeber.geraete.map((x): [string, Geraet] => [x.id, { id: x.id, name: x.name, pub: x.pub }]));
  let weg = new Map<string, { am: number; von: string }>(), name = b.ausgeber.name, stelle = b.ausgeber.einloesestelle;
  for (let vorher = -1; vorher !== g.size;) {
    vorher = g.size; weg = new Map();
    for (const x of liste) {
      const von = g.get(x.geraet);
      if (!von || x.am >= (weg.get(von.id)?.am ?? Infinity) || !(await echt(x, von.pub))) continue;
      if (x.art === 'geraet') { const n = await alsGeraet(x); if (n && (!g.has(n.id) || n.id === von.id || g.get(n.id)!.name === 'Dieses Gerät')) g.set(n.id, n); }
      else if (x.art === 'geraetweg') { const id = String(x.daten?.id); if (id !== von.id && !weg.has(id)) weg.set(id, { am: x.am, von: von.id }); }
      else if (x.art === 'ausgeber') { if (typeof x.daten?.name === 'string') name = x.daten.name.slice(0, 40); if (typeof x.daten?.stelle === 'string') stelle = x.daten.stelle; }
    }
  }
  while (weg.has(stelle)) stelle = weg.get(stelle)!.von;
  const geraete = [...g.values()].map((x) => { const w = weg.get(x.id); return w ? { ...x, gesperrtAb: w.am, gesperrtVon: w.von } : x; });
  return { ...b, ausgeber: { ...b.ausgeber, name, einloesestelle: g.has(stelle) ? stelle : b.ausgeber.einloesestelle, geraete } };
}
const amtlich = async (b: Stempelbuch, s: Schluessel, art: 'geraet' | 'geraetweg' | 'ausgeber', daten: Record<string, unknown>, am: number) => ordne((await buche(b, s, { art, karte: '', n: 0, daten }, am))[0]);
export const umbenennen = (b: Stempelbuch, s: Schluessel, name: string, am: number) => amtlich(b, s, 'ausgeber', { name }, am);
/** F-14: Wo neue Karten eingelöst werden. Laufende Karten behalten ihre Stelle. */
export const einloesestelle = (b: Stempelbuch, s: Schluessel, stelle: string, am: number) => (aktive(b).some((g) => g.id === stelle) ? amtlich(b, s, 'ausgeber', { stelle }, am) : halt('Dieses Gerät ist nicht verbunden.'));
export async function geraetName(b: Stempelbuch, s: Schluessel, name: string, am: number): Promise<Stempelbuch> {
  return b.ausgeber.geraete.find((g) => g.id === s.id)?.name === name ? b : amtlich(b, s, 'geraet', { id: s.id, name, pub: s.pub }, am);
}
/** Verloren oder verkauft: Ab jetzt zählt nichts mehr von diesem Gerät, sein Einlöserecht geht an dieses hier. */
export async function entfernen(b: Stempelbuch, s: Schluessel, id: string, am: number): Promise<Stempelbuch> {
  if (id === s.id) halt('Dieses Gerät kann sich nicht selbst entfernen.');
  if (!aktive(b).some((g) => g.id === id)) halt('Dieses Gerät ist schon entfernt.');
  return amtlich(b, s, 'geraetweg', { id }, am);
}

/* ---- Koppeln (F-20): 1. zeigt den Code, 2. scannt und antwortet, 1. scannt die Antwort ---- */
export const mitGeheim = (b: Stempelbuch): Stempelbuch => (b.ausgeber.geheim ? b : { ...b, ausgeber: { ...b.ausgeber, geheim: neuerGeheim() } });
export function kopplung(b: Stempelbuch, s: Schluessel, am: number): Promise<Kopplung> {
  if (!aktive(b).some((g) => g.id === s.id)) halt('Dieses Gerät wurde entfernt.');
  const a = b.ausgeber;
  return unterschreibe({ ausgeber: a.id, name: a.name, art: a.art, pub: s.pub, geraet: a.geraete.find((g) => g.id === s.id)!.name, geheim: a.geheim ?? halt('Der Schlüssel fehlt.'), stelle: a.einloesestelle, am }, s);
}
const uhr = (am: number, jetzt: number) => {
  if (am > jetzt + 120_000) halt('Die Uhren der beiden Geräte gehen verschieden. Bitte in den Einstellungen des Geräts die automatische Uhrzeit einschalten.');
  if (am < jetzt - 900_000) halt('Dieser Code ist zu alt. Bitte auf dem anderen Gerät neu öffnen.');
};
/** Das zweite Gerät tritt bei. Seine eigenen Karten kommen mit ins gemeinsame Stempelbuch. */
export async function beitreten(b: Stempelbuch, s: Schluessel, k: Kopplung, name: string, jetzt: number): Promise<Stempelbuch> {
  const id = await geraeteNummer(k.pub);
  if (!(await echt(k, k.pub))) halt('Dieser Code ist nicht echt.');
  uhr(k.am, jetzt);
  if (id === s.id) halt('Das ist der Code dieses Geräts.');
  const gleich = b.ausgeber.id === k.ausgeber;
  if (!gleich && b.ausgeber.geraete.length > 1) halt('Dieses Gerät gehört schon zu einem anderen gemeinsamen Stempelbuch.');
  const da: Geraet = { id, name: k.geraet, pub: k.pub };
  const basis: Stempelbuch = gleich ? { ...b, ausgeber: { ...b.ausgeber, geheim: k.geheim, geraete: b.ausgeber.geraete.some((g) => g.id === id) ? b.ausgeber.geraete : [...b.ausgeber.geraete, da] } } : {
    ...b, buchungen: b.buchungen.filter((x) => x.karte !== ''), partner: {},
    vorlagen: b.vorlagen.map((x) => ({ ...x, ausgeber: k.ausgeber })), karten: b.karten.map((x) => ({ ...x, ausgeber: k.ausgeber })),
    ausgeber: { v: b.ausgeber.v, id: k.ausgeber, art: k.art as AusgeberArt, name: k.name, geheim: k.geheim, einloesestelle: k.stelle, geraete: [da, { id: s.id, name, pub: s.pub }] },
  };
  // Beide stellen einander vor: Sammler kennen vielleicht nur eines der Geräte
  return amtlich(await amtlich(basis, s, 'geraet', { id: s.id, name, pub: s.pub }, jetzt), s, 'geraet', { ...da }, jetzt);
}

/* ---- Abgleich (F-23): nur, was das andere Gerät noch nicht kennt ---- */
const summe = (l: string[]): string => { let n = 0; for (const x of l) { let h = 5381; for (let i = 0; i < x.length; i++) h = (Math.imul(h, 33) ^ x.charCodeAt(i)) >>> 0; n = (n + h) % 4294967296; } return n.toString(36); };
const marke = <T,>(l: T[], zeit: (x: T) => number, was: (x: T) => string, bis = Infinity): [string, number] => { const da = l.filter((x) => zeit(x) <= bis); return [`${da.length}.${summe(da.map(was))}`, da.reduce((m, x) => Math.max(m, zeit(x)), 0)]; };
const kMarke = (l: Karte[], bis?: number) => marke(l, (k) => k.angelegt, fest, bis);
const bMarke = (l: Buchung[], bis?: number) => marke(l, (x) => x.am, (x) => x.sig, bis);
const nachGeraet = (l: Buchung[]) => { const m = new Map<string, Buchung[]>(); for (const x of l) m.set(x.geraet, [...(m.get(x.geraet) ?? []), x]); return m; };
export const kennt = (b: Stempelbuch): Kennt => ({ b: Object.fromEntries([...nachGeraet(b.buchungen)].map(([g, l]) => [g, bMarke(l)])), k: kMarke(b.karten), v: summe(b.vorlagen.map(fest)), g: summe(b.geloescht) });
interface Paket { b: Buchung[]; k: Karte[]; v: Vorlage[]; g: string[]; kennt: Kennt }
function paket(b: Stempelbuch, w?: Kennt): Paket {
  const p = w?.k && kMarke(b.karten, w.k[1])[0] === w.k[0] ? b.karten.filter((k) => k.angelegt > w.k[1]) : b.karten;
  return {
    b: [...nachGeraet(b.buchungen)].flatMap(([g, l]) => { const m = w?.b[g]; return m && bMarke(l, m[1])[0] === m[0] ? l.filter((x) => x.am > m[1]) : l; }),
    k: p, v: w?.v === summe(b.vorlagen.map(fest)) ? [] : b.vorlagen, g: w?.g === summe(b.geloescht) ? [] : b.geloescht, kennt: kennt(b),
  };
}
/** Code oder Datei für genau ein anderes Gerät. `neu`: Antwort beim Koppeln. */
export async function abgleich(b: Stempelbuch, s: Schluessel, an: string, am: number, neu = false): Promise<Abgleich> {
  if (!aktive(b).some((g) => g.id === an)) halt('Dieses Gerät ist nicht verbunden.');
  const ich = aktive(b).find((g) => g.id === s.id) ?? halt('Dieses Gerät wurde entfernt.');
  const d = await packe(paket(b, neu ? undefined : b.partner?.[an]?.kennt), b.ausgeber.geheim ?? halt('Der Schlüssel fehlt.'));
  return unterschreibe({ an, von: s.id, am, d, ...(neu ? { neu: { pub: s.pub, name: ich.name } } : {}) }, s);
}
export interface Ergebnis { von: Geraet; buchungen: number; karten: number }
/** `koppelt`: Nur im offenen Fenster „Gerät hinzufügen“ darf ein neues Gerät dazukommen. */
export async function aufnehmen(b: Stempelbuch, s: Schluessel, m: Abgleich, jetzt: number, koppelt = false): Promise<[Stempelbuch, Ergebnis]> {
  if (m.von === s.id) halt('Das ist der Code dieses Geräts.');
  if (m.an !== s.id) halt('Dieser Code ist für ein anderes Gerät gedacht.');
  const da = b.ausgeber.geraete.find((g) => g.id === m.von);
  if (da?.gesperrtAb !== undefined) halt('Dieses Gerät wurde entfernt. Zum neuen Verbinden One Good dort löschen und frisch einrichten.');
  const neu = !da && koppelt && m.neu && (await geraeteNummer(m.neu.pub)) === m.von ? { id: m.von, name: m.neu.name.slice(0, 30), pub: m.neu.pub } : undefined;
  const von = da ?? neu ?? halt(koppelt ? 'Das ist nicht die Antwort des neuen Geräts.' : 'Dieses Gerät ist noch nicht verbunden.');
  if (!(await echt(m, von.pub))) halt('Dieser Code ist nicht echt.');
  let p: Paket;
  try { p = (await entpacke(m.d, b.ausgeber.geheim!)) as Paket; if (![p.b, p.k, p.v, p.g].every(Array.isArray) || !p.kennt?.b) throw 0; } catch { return halt('Dieser Code gehört zu einem anderen Stempelbuch.'); }
  if (neu) { uhr(m.am, jetzt); b = await amtlich(b, s, 'geraet', { ...neu }, jetzt); }
  const sigs = new Set(b.buchungen.map((x) => x.sig)), ids = new Set(b.karten.map((k) => k.id));
  let z = await ordne(zusammenfuehren(b, { ...b, buchungen: p.b, karten: p.k, vorlagen: p.v, geloescht: p.g, gesehen: {} }));
  const pub = new Map(z.ausgeber.geraete.map((g) => [g.id, g.pub]));
  const gut = await Promise.all(z.buchungen.map(async (x) => sigs.has(x.sig) || (pub.has(x.geraet) && (await echt(x, pub.get(x.geraet)!)))));
  z = { ...z, buchungen: z.buchungen.filter((_, i) => gut[i]), partner: { ...z.partner, [m.von]: { am: jetzt, kennt: p.kennt } }, veraltet: undefined };
  const zahl = { buchungen: z.buchungen.filter((x) => !sigs.has(x.sig) && x.karte && x.art === 'stempel').length, karten: z.karten.filter((k) => !ids.has(k.id)).length };
  // F-05: Verbesserungen gelten auch für Karten, die das andere Gerät noch nach alten Regeln angelegt hat
  if (aktive(z).some((g) => g.id === s.id)) z = await verbessere(z, s, z.karten.filter((k) => !ids.has(k.id) || p.v.length), jetzt);
  return [z, { von, ...zahl }];
}

/* ---- Buchungen im Handy des Sammlers mitnehmen (F-21) ---- */
const REIST = ['stempel', 'zurueck', 'einloesen', 'weitergabe', 'verbinden'];
/** Je Gerät die Zeit, bis zu der nachweislich alle Geräte alle seine Buchungen kennen. */
export function watermark(b: Stempelbuch, ich: string): Record<string, number> {
  const andere = aktive(b).filter((g) => g.id !== ich).map((g) => b.partner?.[g.id]?.kennt);
  const r: Record<string, number> = {};
  for (const [g, l] of nachGeraet(b.buchungen)) {
    const zeiten = andere.map((k) => { const m = k?.b[g]; return m && bMarke(l, m[1])[0] === m[0] ? m[1] : 0; });
    const t = Math.min(...zeiten);
    if (t > 0 && Number.isFinite(t)) r[g] = t;
  }
  return r;
}
export function mitnehmen(b: Stempelbuch, karte: string, ich: string): Buchung[] {
  const w = watermark(b, ich);
  return b.buchungen.filter((x) => x.karte === karte && REIST.includes(x.art) && !(x.am <= (w[x.geraet] ?? 0))).slice(-400);
}
export const vorstellungen = (b: Stempelbuch): Buchung[] => {
  const m = new Map<string, Buchung>();
  for (const x of amt(b)) if (x.art === 'geraet' && x.daten?.id !== x.geraet) m.set(`${x.geraet} ${String(x.daten?.id)}`, x);
  return [...m.values()];
};
/** An der Kasse: mitgebrachte Buchungen prüfen und eintragen. Von entfernten Geräten zählt nichts mehr, sie könnten zurückdatieren. */
export async function uebernimm(b: Stempelbuch, karte: string, mit: Buchung[], nein: Kassenbon['nein']): Promise<[Stempelbuch, number]> {
  const sigs = new Set(b.buchungen.map((x) => x.sig)), neu: Buchung[] = [];
  for (const x of mit) {
    if (sigs.has(x.sig) || x.karte !== karte || !REIST.includes(x.art)) continue;
    const g = b.ausgeber.geraete.find((y) => y.id === x.geraet);
    if (!g) continue; // noch nicht abgeglichen: bleibt beim Sammler
    if (g.gesperrtAb !== undefined || !(await echt(x, g.pub))) { nein.push({ id: x.id, grund: g.gesperrtAb !== undefined ? `Von „${g.name}“, das Gerät wurde entfernt.` : 'Nicht echt.' }); continue; }
    sigs.add(x.sig); neu.push(x);
  }
  return [neu.length ? { ...b, buchungen: [...b.buchungen, ...neu] } : b, neu.filter((x) => x.art === 'stempel').length];
}
