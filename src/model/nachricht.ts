/**
 * Alles, was als QR-Code von Gerät zu Gerät geht. Kurz gehalten, damit der Code grob und gut lesbar bleibt.
 * Einladung, Einmal-Code und Quittung sind Links auf One Good: Die normale Kamera-App öffnet sie direkt. Der Inhalt steht hinter
 * „#“ und wird darum nie an einen Server geschickt (NF-02). Namen von Sammlern kommen in keinem Code vor (E1).
 */
import type { EinmalCode, Regel } from './types';
import { Abgelehnt } from './fehler';

/** Karte aufs Handy des Sammlers. Ohne `karte` ist es das Angebot „Karte holen“ für alle. */
export interface Einladung { ausgeber: string; name: string; pub: string; vorlage: string; titel: string; symbol: string; farbe: string; r: unknown[]; karte?: string; punkte: number; am: number; wo: string; sig: string }
/** Wechselnder Code des Sammlers für die Kasse, mit den noch nicht gebuchten Einmal-Codes. */
export interface KartenCode { karte: string; zeit: number; vorlage?: string; pub?: string; codes?: EinmalCode[]; sig: string }
/** Stand der Karte, vom Ausgeber unterschrieben. */
export interface Quittung { karte: string; am: number; punkte: number; ziel: number; praemie: string; bis: number; fertig: number; codes: string[]; nein: string[]; geraet: string; sig: string }
export type Nachricht = { t: 'e'; x: Einladung } | { t: 'c'; x: EinmalCode } | { t: 'k'; x: KartenCode } | { t: 'q'; x: Quittung };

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

export function schreibe(m: Nachricht): string {
  const a = m.t === 'e' ? [m.x.ausgeber, m.x.name, m.x.pub, m.x.vorlage, m.x.titel, m.x.symbol, m.x.farbe, m.x.r, m.x.karte ?? 0, m.x.punkte, m.x.am, m.x.wo, m.x.sig]
    : m.t === 'c' ? [m.x.vorlage, ...codeKurz(m.x)]
    : m.t === 'k' ? [m.x.karte, m.x.vorlage ?? 0, m.x.zeit, m.x.pub ?? 0, m.x.codes ? m.x.codes.map(codeKurz) : 0, m.x.sig]
    : [m.x.karte, m.x.am, m.x.punkte, m.x.ziel, m.x.praemie, m.x.bis, m.x.fertig, m.x.codes, m.x.nein, m.x.geraet, m.x.sig];
  // Das „z“ am Ende schützt vor Kamera-Apps, die Satzzeichen am Ende eines Links abschneiden
  return `${KOPF}${m.t}${encodeURIComponent(tausche(JSON.stringify(a))).replace(/%(2C|3A|2B|2F|3B|40|3D)/g, decodeURIComponent)}z`;
}
export const FREMD = 'Das ist kein Code von One Good.';
export function lies(roh: string): Nachricht {
  const s = roh.trim();
  const i = s.startsWith(KOPF) ? 0 : s.indexOf(`#${KOPF}`) + 1;
  if (!s.startsWith(KOPF, i) || (i === 0 && !s.startsWith(KOPF))) {
    if (/(^|#)og\d/.test(s)) throw new Abgelehnt('Dieser Code braucht eine neuere Fassung von One Good.');
    throw new Abgelehnt(FREMD);
  }
  try {
    const t = s[i + KOPF.length], a = JSON.parse(tausche(decodeURIComponent(s.slice(i + KOPF.length + 1).replace(/z$/, '')))) as any[];
    const str = (...k: number[]) => { for (const j of k) if (typeof a[j] !== 'string') throw 0; };
    const num = (...k: number[]) => { for (const j of k) if (typeof a[j] !== 'number') throw 0; };
    const liste = (x: unknown): any[] => { if (!Array.isArray(x)) throw 0; return x; };
    if (t === 'e') { str(0, 1, 2, 3, 4, 5, 6, 11, 12); num(9, 10); return { t, x: { ausgeber: a[0], name: a[1], pub: a[2], vorlage: a[3], titel: a[4], symbol: a[5], farbe: a[6], r: liste(a[7]), karte: a[8] ? String(a[8]) : undefined, punkte: a[9], am: a[10], wo: a[11], sig: a[12] } }; }
    if (t === 'c') { str(0, 1, 4, 5); num(2, 3); return { t, x: codeLang(a.slice(1), a[0]) }; }
    if (t === 'k') { str(0, 5); num(2); return { t, x: { karte: a[0], vorlage: a[1] || undefined, zeit: a[2], pub: a[3] || undefined, codes: a[4] ? liste(a[4]).slice(0, 60).map((c) => codeLang(c, a[1])) : undefined, sig: a[5] } }; }
    if (t === 'q') { str(0, 4, 9, 10); num(1, 2, 3, 5, 6); return { t, x: { karte: a[0], am: a[1], punkte: a[2], ziel: a[3], praemie: a[4], bis: a[5], fertig: a[6], codes: liste(a[7]).map(String), nein: liste(a[8]).map(String), geraet: a[9], sig: a[10] } }; }
  } catch { /* unten */ }
  throw new Abgelehnt('Dieser Code ist beschädigt. Bitte noch einmal scannen.');
}

/* ---- Große Codes: mehrere Bilder nacheinander ---- */
const GROSS = 640, STUECK = 420;
export function bilder(s: string): string[] {
  if (s.length <= GROSS) return [s];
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
