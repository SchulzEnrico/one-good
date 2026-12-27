/**
 * Alles, was als QR-Code von Gerät zu Gerät geht. Kurz gehalten, damit der Code grob und gut lesbar bleibt.
 * Einladung, Einmal-Code und Quittung sind Links auf OneGood: Die normale Kamera-App öffnet sie direkt. Der Inhalt steht hinter
 * „#“ und wird darum nie an einen Server geschickt (NF-02). Namen von Sammlern kommen in keinem Code vor (E1).
 */
import type { Buchung, EinmalCode, Regel } from './types';
import { Abgelehnt } from './fehler';

/** Karte aufs Handy des Sammlers. Ohne `karte` ist es das Angebot „Karte holen“ für alle. */
export interface Einladung { ausgeber: string; name: string; pub: string; vorlage: string; titel: string; symbol: string; farbe: string; r: unknown[]; karte?: string; punkte: number; am: number; wo: string;
  /** F-69: Stand der Karte. Damit bringt ein einziger Code Karte und Stempel, auch auf ein Handy, das sie schon hat */ stand?: PostStand; sig: string }
export interface PostStand { bis: number; fertig: number; codes: string[]; nein: string[]; mit?: Buchung[]; fest?: Record<string, number>; geraete?: Buchung[] }
/** Wechselnder Code des Sammlers für die Kasse, mit den noch nicht gebuchten Einmal-Codes. */
export interface KartenCode { karte: string; zeit: number; vorlage?: string; pub?: string; codes?: EinmalCode[]; /** Buchungen, die noch nicht alle Geräte des Ausgebers kennen (F-21) */ mit?: Buchung[]; sig: string }
/** F-31, F-32: fester Code auf Papier oder für die Uhr. Kopierbar, darum zählt nur, was im Stempelbuch steht. */
export interface PapierCode { karte: string; papier: string }
/** Stand der Karte, vom Ausgeber unterschrieben. */
export interface Quittung { karte: string; am: number; punkte: number; ziel: number; praemie: string; bis: number; fertig: number; codes: string[]; nein: string[]; geraet: string;
  /** Nur bei mehreren Geräten: Buchungen zum Mitnehmen, je Gerät die Zeit, bis zu der alle alles kennen, Vorstellungen neuer Geräte, Einlösestelle */
  mit?: Buchung[]; fest?: Record<string, number>; geraete?: Buchung[]; wo?: string; sig: string }
/** F-20: Der erste Schritt beim Koppeln. Enthält den gemeinsamen Schlüssel, darum nur dem eigenen Gerät zeigen. */
export interface Kopplung { ausgeber: string; name: string; art: string; pub: string; geraet: string; geheim: string; stelle: string; am: number; sig: string }
/** F-23: verschlüsselter Abgleich für genau ein Gerät. `neu`: Antwort beim Koppeln, das Gerät stellt sich vor. */
export interface Abgleich { an: string; von: string; am: number; d: string; neu?: { pub: string; name: string }; sig: string }
export type Nachricht = { t: 'e'; x: Einladung } | { t: 'c'; x: EinmalCode; /** Wer die Karte noch nicht hat, bekommt sie gleich mit */ e?: Einladung } | { t: 'k'; x: KartenCode } | { t: 'q'; x: Quittung } | { t: 'g'; x: Kopplung } | { t: 'a'; x: Abgleich } | { t: 'p'; x: PapierCode };

/** Regeln in Kurzform: Der Sammler braucht nur, was er sieht. */
export const kurz = (r: Regel[]): unknown[] => r.flatMap((x): unknown[] => {
  const o = x as Record<string, any>;
  if (o.t === 'ziel' || o.t === 'startbonus') return [[o.t === 'ziel' ? 'z' : 's', o.n]];
  if (o.t === 'praemie') return [['p', o.ab, o.text]];
  if (o.t === 'aufgabe') return [['a', o.name, o.punkte]];
  if (o.t === 'gueltig') return o.art === 'immer' ? [] : [['g', o.art, o.tage ?? o.stunde ?? o.bis, ...(o.von ? [o.von] : [])]];
  return [];
});
const text = (x: unknown, max = 60): string => (typeof x === 'string' ? x.slice(0, max) : '');
const zahl = (x: unknown, von = 0, bis = 8.64e15): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(bis, Math.max(von, x)) : von);
export const lang = (r: unknown[]): Regel[] => r.slice(0, 40).flatMap((x, i): Regel[] => {
  if (!Array.isArray(x)) return [];
  const [t, a, b, c] = x;
  if (t === 'z') return [{ t: 'ziel', n: Math.round(zahl(a, 1, 200)) }];
  if (t === 's') return [{ t: 'startbonus', n: Math.round(zahl(a, 0, 200)) }];
  if (t === 'p') return [{ t: 'praemie', ab: zahl(a, 1, 200), text: text(b) }];
  if (t === 'a') return [{ t: 'aufgabe', id: String(i), name: text(a), punkte: Math.round(zahl(b, 1, 1000)) }];
  if (t !== 'g') return [];
  if (a === 'tage') return [{ t: 'gueltig', art: 'tage', tage: zahl(b, 1, 5000) }];
  if (a === 'nacht') return [{ t: 'gueltig', art: 'nacht', stunde: zahl(b, 0, 23) }];
  if (a === 'bis') return [{ t: 'gueltig', art: 'bis', bis: zahl(b) }];
  return a === 'zeitraum' ? [{ t: 'gueltig', art: 'zeitraum', von: zahl(c), bis: zahl(b) }] : [];
});

/* ---- Schreibweise: JSON, dessen Sonderzeichen gegen linktaugliche getauscht sind ---- */
const TAUSCH: Record<string, string> = {};
for (const [a, b] of ['"\'', '{(', '})', '[*', ']!', ' +']) { TAUSCH[a] = b; TAUSCH[b] = a; }
const tausche = (s: string) => s.replace(/["'{(})[*\]! +]/g, (c) => TAUSCH[c]);
const KOPF = 'og1';
const codeKurz = (c: EinmalCode) => [c.id, c.n, c.am, c.geraet, c.sig];
const codeLang = (a: unknown, vorlage: string): EinmalCode => { const [id, n, am, geraet, sig] = a as [string, number, number, string, string]; return { v: 1, id, vorlage, n, am, geraet, sig }; };

const buKurz = (b: Buchung) => [b.v, b.id, b.art, b.n, b.am, b.geraet, b.sig, b.bezug ?? 0, b.daten ?? 0];
const buLang = (a: unknown, karte: string): Buchung => {
  const [v, id, art, n, am, geraet, sig, bezug, daten] = a as [number, string, string, number, number, string, string, string, Record<string, unknown>];
  if ([id, art, geraet, sig].some((x) => typeof x !== 'string') || [v, n, am].some((x) => typeof x !== 'number')) throw 0;
  return { v, id, art, karte, n, am, geraet, ...(bezug ? { bezug } : {}), ...(daten ? { daten } : {}), sig };
};
const buListe = (x: unknown, karte: string) => (Array.isArray(x) ? x.slice(0, 400).map((b) => buLang(b, karte)) : undefined);
/* F-80: In der Einladung stehen Geräte nur einmal, Buchungen nennen ihren Platz in dieser Liste. Nichts geht verloren, die Unterschriften gelten für die lange Form. */
const KURZART: Record<string, string> = { stempel: 's', zurueck: 'z', einloesen: 'e', weitergabe: 'w', verbinden: 'v', geraet: 'g' };
const LANGART = Object.fromEntries(Object.entries(KURZART).map(([a, b]) => [b, a]));
type Tafel = [string, string | 0][]; // Nummer und Schlüssel, 0 heißt: Schlüssel des Absenders
const tafelVon = (x: Einladung): Tafel => {
  const t = new Map<string, string | 0>(), l = [...(x.stand?.geraete ?? []), ...(x.stand?.mit ?? [])];
  for (const b of l) if (!t.has(b.geraet)) t.set(b.geraet, '');
  for (const b of l) if (b.art === 'geraet' && typeof b.daten?.id === 'string' && typeof b.daten.pub === 'string') t.set(b.daten.id, b.daten.pub === x.pub ? 0 : b.daten.pub);
  for (const id of Object.keys(x.stand?.fest ?? {})) if (!t.has(id)) t.set(id, '');
  return [...t];
};
const buEng = (b: Buchung, t: Tafel, x: Einladung): unknown[] => {
  const platz = (id: unknown) => t.findIndex((g) => g[0] === id), d = b.daten, p = d ? platz(d.id) : -1;
  const eng = b.art === 'geraet' && p >= 0 && Object.keys(d!).length === 3 && typeof d!.name === 'string' && (t[p][1] || x.pub) === d!.pub ? [p, d!.name] : d ?? 0;
  const a: unknown[] = [b.id, KURZART[b.art] ?? b.art, b.n, b.am - x.am, platz(b.geraet), b.sig, eng, b.bezug ?? 0, b.v === 1 ? 0 : b.v];
  while (a.at(-1) === 0) a.pop();
  return a;
};
const buWeit = (l: unknown, t: Tafel, karte: string, am: number, pub: string): Buchung[] => {
  if (!Array.isArray(l)) throw 0;
  return l.slice(0, 400).map((a: any[]) => {
    const g = t[a[4]], d = a[6], von = Array.isArray(d) ? t[d[0]] : undefined;
    if (!g || (Array.isArray(d) && !von)) throw 0;
    return buLang([a[8] || 1, a[0], LANGART[a[1]] ?? a[1], a[2], am + a[3], g[0], a[5], a[7] || 0, von ? { id: von[0], name: d[1], pub: von[1] || pub } : d || 0], karte);
  });
};
const einKurz = (x: Einladung): unknown[] => {
  const st = x.stand, t = tafelVon(x);
  return [x.ausgeber, x.name, x.pub, x.vorlage, x.titel, x.symbol, x.farbe, x.r, x.karte ?? 0, x.punkte, x.am, x.wo, x.sig, ...(st ? [[st.bis, st.fertig, st.codes, st.nein,
    ...(st.mit ? [st.mit.map((b) => buEng(b, t, x)), Object.entries(st.fest ?? {}).map(([id, z]) => [t.findIndex((g) => g[0] === id), z]), (st.geraete ?? []).map((b) => buEng(b, t, x)), t] : [])]] : [])];
};
function einLang(a: any[]): Einladung {
  if (!Array.isArray(a) || [0, 1, 2, 3, 4, 5, 6, 11, 12].some((j) => typeof a[j] !== 'string') || [9, 10].some((j) => typeof a[j] !== 'number') || !Array.isArray(a[7])) throw 0;
  const st = a[13], karte = a[8] ? String(a[8]) : undefined;
  if (st && (!Array.isArray(st) || typeof st[0] !== 'number' || typeof st[1] !== 'number' || !Array.isArray(st[2]) || !Array.isArray(st[3]))) throw 0;
  /** Seit 0.10.0 mit Geräteliste, davor stand alles ausgeschrieben da */
  const weit = (q: any[]) => {
    const t = q[7] as Tafel;
    if (!Array.isArray(t) || t.some((g) => !Array.isArray(g) || typeof g[0] !== 'string') || !Array.isArray(q[5])) throw 0;
    return { mit: buWeit(q[4], t, karte ?? '', a[10], a[2]), fest: Object.fromEntries((q[5] as [number, number][]).map(([i, z]) => { if (!t[i] || typeof z !== 'number') throw 0; return [t[i][0], z]; })), geraete: buWeit(q[6], t, '', a[10], a[2]) };
  };
  const stand: PostStand | undefined = st ? { bis: st[0], fertig: st[1], codes: st[2].map(String), nein: st[3].map(String), ...(st[4] ? st[7] ? weit(st) : { mit: buListe(st[4], karte ?? ''), fest: st[5], geraete: buListe(st[6], '') } : {}) } : undefined;
  return { ausgeber: a[0], name: a[1], pub: a[2], vorlage: a[3], titel: a[4], symbol: a[5], farbe: a[6], r: a[7], karte, punkte: a[9], am: a[10], wo: a[11], ...(stand ? { stand } : {}), sig: a[12] };
}
export function schreibe(m: Nachricht): string {
  const a = m.t === 'e' ? einKurz(m.x)
    : m.t === 'c' ? [m.x.vorlage, ...codeKurz(m.x), ...(m.e ? [einKurz(m.e)] : [])]
    : m.t === 'k' ? [m.x.karte, m.x.vorlage ?? 0, m.x.zeit, m.x.pub ?? 0, m.x.codes ? m.x.codes.map(codeKurz) : 0, m.x.sig, ...(m.x.mit ? [m.x.mit.map(buKurz)] : [])]
    : m.t === 'p' ? [m.x.karte, m.x.papier]
    : m.t === 'g' ? [m.x.ausgeber, m.x.name, m.x.art, m.x.pub, m.x.geraet, m.x.geheim, m.x.stelle, m.x.am, m.x.sig]
    : m.t === 'a' ? [m.x.an, m.x.von, m.x.am, m.x.d, m.x.sig, ...(m.x.neu ? [m.x.neu.pub, m.x.neu.name] : [])]
    : [m.x.karte, m.x.am, m.x.punkte, m.x.ziel, m.x.praemie, m.x.bis, m.x.fertig, m.x.codes, m.x.nein, m.x.geraet, m.x.sig, ...(m.x.mit ? [m.x.mit.map(buKurz), m.x.fest, m.x.geraete?.map(buKurz) ?? [], m.x.wo ?? ''] : [])];
  // Das „z“ am Ende schützt vor Kamera-Apps, die Satzzeichen am Ende eines Links abschneiden
  return `${KOPF}${m.t}${encodeURIComponent(tausche(JSON.stringify(a))).replace(/%(2C|3A|2B|2F|3B|40|3D)/g, decodeURIComponent)}z`;
}
/** F-68: Für Nachrichten. Manche Apps beenden einen Link an diesen Zeichen, darum stehen sie verschlüsselt darin. */
export const fuerNachricht = (link: string): string => link.replace(/['()*!;]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
export const FREMD = 'Das ist kein Code von OneGood.';
export function lies(roh: string): Nachricht {
  // Aus einer Nachricht kopiert steht oft noch Text davor oder dahinter
  const ganz = roh.trim(), ab = ganz.indexOf(`#${KOPF}`), s = ab < 0 ? ganz : ganz.slice(ab).split(/\s/)[0];
  const i = s.startsWith(KOPF) ? 0 : s.indexOf(`#${KOPF}`) + 1;
  if (!s.startsWith(KOPF, i) || (i === 0 && !s.startsWith(KOPF))) {
    if (/(^|#)og\d/.test(s)) throw new Abgelehnt('Dieser Code braucht eine neuere Fassung von OneGood.');
    throw new Abgelehnt(FREMD);
  }
  try {
    const t = s[i + KOPF.length], a = JSON.parse(tausche(decodeURIComponent(s.slice(i + KOPF.length + 1).replace(/z$/, '')))) as any[];
    const str = (...k: number[]) => { for (const j of k) if (typeof a[j] !== 'string') throw 0; };
    const num = (...k: number[]) => { for (const j of k) if (typeof a[j] !== 'number') throw 0; };
    const liste = (x: unknown): any[] => { if (!Array.isArray(x)) throw 0; return x; };
    if (t === 'e') return { t, x: einLang(a) };
    if (t === 'c') { str(0, 1, 4, 5); num(2, 3); return { t, x: codeLang(a.slice(1), a[0]), ...(a[6] ? { e: einLang(a[6]) } : {}) }; }
    if (t === 'k') { str(0, 5); num(2); return { t, x: { karte: a[0], vorlage: a[1] || undefined, zeit: a[2], pub: a[3] || undefined, codes: a[4] ? liste(a[4]).slice(0, 60).map((c) => codeLang(c, a[1])) : undefined, ...(a[6] ? { mit: buListe(a[6], a[0]) } : {}), sig: a[5] } }; }
    if (t === 'p') { str(0, 1); return { t, x: { karte: a[0], papier: a[1] } }; }
    if (t === 'g') { str(0, 1, 2, 3, 4, 5, 6, 8); num(7); return { t, x: { ausgeber: a[0], name: a[1], art: a[2], pub: a[3], geraet: a[4], geheim: a[5], stelle: a[6], am: a[7], sig: a[8] } }; }
    if (t === 'a') { str(0, 1, 3, 4); num(2); if (a[5]) str(5, 6); return { t, x: { an: a[0], von: a[1], am: a[2], d: a[3], ...(a[5] ? { neu: { pub: a[5], name: a[6] } } : {}), sig: a[4] } }; }
    if (t === 'q') { str(0, 4, 9, 10); num(1, 2, 3, 5, 6); return { t, x: { karte: a[0], am: a[1], punkte: a[2], ziel: a[3], praemie: a[4], bis: a[5], fertig: a[6], codes: liste(a[7]).map(String), nein: liste(a[8]).map(String), geraet: a[9], ...(a[11] ? { mit: buListe(a[11], a[0]), fest: a[12], geraete: buListe(a[13], ''), wo: String(a[14]) } : {}), sig: a[10] } }; }
  } catch { /* unten */ }
  throw new Abgelehnt('Dieser Code ist beschädigt. Bitte noch einmal scannen.');
}

/* ---- Große Codes: mehrere Bilder nacheinander ---- */
/** 1170 Zeichen sind mit Fehlerkorrektur L 113 Punkte breit, so viel wie früher 900 mit M. Gemessen in OG09: Bis hier liest jsQR sicher, darüber nicht immer */
const GROSS = 640, LINK = 1170, STUECK = 420;
export function bilder(s: string): string[] {
  // Links bleiben möglichst ein einziges Bild: Nur das liest auch die Kamera-App
  if (s.length <= (s.includes('#') ? LINK : GROSS)) return [s];
  let h = 5381;
  for (const c of s) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0;
  const n = Math.ceil(s.length / STUECK);
  return Array.from({ length: n }, (_, i) => `OGT.${h.toString(36)}.${i}.${n}.${s.slice(i * STUECK, (i + 1) * STUECK)}`);
}
/** Sammelt die Bilder eines großen Codes. Liefert den ganzen Text oder den Fortschritt. */
export function sammelBilder(): (s: string) => { text?: string; da: number; von: number } {
  let satz = '', teile = new Map<number, string>();
  return (s) => {
    const m = /^OGT\.(\w+)\.(\d+)\.(\d+)\.([\s\S]*)$/.exec(s);
    if (!m) return { text: s, da: 1, von: 1 };
    const [, id, i, n, x] = m;
    if (`${id}.${n}` !== satz) { satz = `${id}.${n}`; teile = new Map(); }
    if (Number(i) < Number(n)) teile.set(Number(i), x);
    return { text: teile.size === Number(n) ? [...teile].sort((a, b) => a[0] - b[0]).map((t) => t[1]).join('') : undefined, da: teile.size, von: Number(n) };
  };
}
