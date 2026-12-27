/**
 * Stempelbuch und Schlüssel liegen in der IndexedDB „one-good“ (NF-05). Jede Änderung läuft in einer Sperre: frisch lesen,
 * ändern, schreiben. So geht auch bei zwei offenen Fenstern (Slot und schwebendes Fenster) kein Stempel verloren.
 */
import { neuerSchluessel, type Schluessel } from './model/krypto';
import { aktive, neuesBuch, zusammenfuehren } from './model/buch';
import { ordne } from './model/geraete';
import { leer, vereine, type Sammlung } from './model/sammlung';
import type { Stempelbuch } from './model/types';
import { ausSicherung } from './sicherung';

export interface Inhalt { buch: Stempelbuch; schluessel: Schluessel; sammlung: Sammlung }
/** Nur an der Werkbank (npm run dev): mehrere „Handys“ nebeneinander, jedes mit eigenem Speicher. In der fertigen App immer leer. */
export const PLATZ = import.meta.env.DEV ? (new URLSearchParams(location.search).get('geraet') ?? '') : '';
const EIGEN = PLATZ && `-${PLATZ}`;
const DB = `one-good${EIGEN}`;
let db: Promise<IDBDatabase> | null = null;
const auf = () => (db ??= new Promise<IDBDatabase>((ja, nein) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('stand');
  r.onsuccess = () => ja(r.result);
  r.onerror = () => { db = null; nein(r.error); };
}));
/** Nur in der Vorschau: Sperrt der Rahmen den Speicher, gilt alles bis zum Neuladen. Die echte App meldet den Fehler. */
const notfall = new Map<string, unknown>();
let ohneDb = false;
/** Rundgang (F-42): Solange er läuft, liest und schreibt die App nur diese Übungskarten. Der Wechsel geschieht in der Sperre, damit nichts vermischt wird. */
let uebung: Map<string, unknown> | null = null;
export const uebt = () => !!uebung;
async function offen(): Promise<IDBDatabase | null> {
  if (ohneDb) return null;
  try { return await auf(); } catch (e) { if (!__VORSCHAU__) throw e; ohneDb = true; return null; }
}
async function lies<T>(k: string): Promise<T | undefined> {
  if (uebung) return uebung.get(k) as T | undefined;
  const d = await offen();
  if (!d) return notfall.get(k) as T | undefined;
  return new Promise((ja, nein) => { const r = d.transaction('stand').objectStore('stand').get(k); r.onsuccess = () => ja(r.result as T); r.onerror = () => nein(r.error); });
}
async function schreib(x: Record<string, unknown>): Promise<void> {
  if (uebung) { for (const [k, v] of Object.entries(x)) uebung.set(k, v); return; }
  const d = await offen();
  if (!d) { for (const [k, v] of Object.entries(x)) notfall.set(k, v); return; }
  return new Promise((ja, nein) => {
    const t = d.transaction('stand', 'readwrite', { durability: 'strict' });
    for (const [k, v] of Object.entries(x)) t.objectStore('stand').put(v, k);
    t.oncomplete = () => ja();
    t.onerror = t.onabort = () => nein(t.error);
  });
}
let kette: Promise<unknown> = Promise.resolve();
function sperre<T>(f: () => Promise<T>): Promise<T> {
  if (navigator.locks && !ohneDb) {
    let lief = false;
    const p = navigator.locks.request(`one-good-buch${EIGEN}`, () => { lief = true; return f(); }) as Promise<T>;
    // Vorschau im gesperrten Rahmen: keine Sperre möglich, aber auch kein zweites Fenster
    return __VORSCHAU__ ? p.catch((e) => { if (lief) throw e; ohneDb = true; return sperre(f); }) : p;
  }
  const p = kette.then(f, f);
  kette = p.catch(() => undefined);
  return p;
}
const funk = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(`one-good-neu${EIGEN}`);
export const beiAenderung = (f: () => void) => { funk?.addEventListener('message', f); return () => funk?.removeEventListener('message', f); };

async function holen(): Promise<Inhalt> {
  const [buch, schluessel, sammlung = leer()] = await Promise.all([lies<Stempelbuch>('buch'), lies<Schluessel>('schluessel'), lies<Sammlung>('sammlung')]);
  if (buch && schluessel) return { buch, schluessel, sammlung };
  const s = await neuerSchluessel();
  const neu = { buch: neuesBuch(s, 'Zuhause'), schluessel: s, sammlung };
  await schreib(neu);
  return neu;
}
export const uebungAn = (i: Inhalt): Promise<Inhalt> => sperre(() => { uebung = new Map(Object.entries(i)); return holen(); });
export const uebungAus = (): Promise<Inhalt> => sperre(() => { uebung = null; return holen(); });
export const laden = (): Promise<Inhalt> => sperre(holen);
export const aendern = (f: (b: Stempelbuch, s: Schluessel) => Promise<Stempelbuch>): Promise<Inhalt> => sperre(async () => {
  const i = await holen();
  const buch = await f(i.buch, i.schluessel);
  await schreib({ buch });
  funk?.postMessage(1);
  void navigator.storage?.persist?.().catch(() => undefined);
  return { ...i, buch };
});
export const sammeln = (f: (s: Sammlung) => Promise<Sammlung> | Sammlung): Promise<Inhalt> => sperre(async () => {
  const i = await holen();
  const sammlung = await f(i.sammlung);
  await schreib({ sammlung });
  funk?.postMessage(1);
  void navigator.storage?.persist?.().catch(() => undefined);
  return { ...i, sammlung };
});
/** Sicherung zurückspielen: gleiches Stempelbuch → zusammenführen; sonst nur, wenn hier noch nichts liegt. */
export const zurueckspielen = (n: { inhalt: unknown; schluessel: Schluessel }): Promise<Inhalt> => sperre(async () => {
  const da = await holen();
  const { buch: neu, sammlung: dazu } = await ausSicherung(n.inhalt) as { buch: Stempelbuch; sammlung: Sammlung };
  const sammlung = vereine(da.sammlung, dazu);
  let i: Inhalt;
  if (da.buch.ausgeber.id === neu.ausgeber.id) i = { schluessel: da.schluessel, buch: await ordne(zusammenfuehren(da.buch, neu)), sammlung };
  else if (!neu.karten.length) i = { ...da, sammlung }; // reine Sammler-Sicherung
  else if (da.buch.karten.length) throw new Error('Hier gibt es schon andere Karten. Die Sicherung passt nur in ein leeres OneGood.');
  // Andere Geräte könnten seitdem eingelöst haben: Einlösen erst nach einem Abgleich (Lastenheft 6)
  else i = { schluessel: n.schluessel, buch: { ...neu, veraltet: aktive(neu).length > 1 || undefined }, sammlung };
  await schreib({ ...i });
  funk?.postMessage(1);
  return i;
});

/* ---- Einstellungen ---- */
export interface Einstellungen { ton: boolean; licht: 'dunkel' | 'hell' | 'system'; rolle: 'geben' | 'sammeln'; /** F-71: was beim Öffnen zuerst kommt */ start: 'uebersicht' | 'scannen' }
const MERKER = `onegood.einstellungen${EIGEN}`;
const VORGABE: Einstellungen = { ton: true, licht: 'dunkel', rolle: 'geben', start: 'uebersicht' };
export function einstellungen(): Einstellungen {
  try { return { ...VORGABE, ...JSON.parse(localStorage.getItem(MERKER) ?? '{}') }; } catch { return VORGABE; }
}
export function merke(e: Einstellungen) { if (uebung) return; try { localStorage.setItem(MERKER, JSON.stringify(e)); } catch { /* gilt dann nur bis zum Neuladen */ } }
