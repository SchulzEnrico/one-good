/**
 * Stempelbuch und Schlüssel liegen in der IndexedDB „one-good“ (NF-05). Jede Änderung läuft in einer Sperre: frisch lesen,
 * ändern, schreiben. So geht auch bei zwei offenen Fenstern (Slot und schwebendes Fenster) kein Stempel verloren.
 */
import { neuerSchluessel, type Schluessel } from './model/krypto';
import { neuesBuch, zusammenfuehren } from './model/buch';
import type { Stempelbuch } from './model/types';

export interface Inhalt { buch: Stempelbuch; schluessel: Schluessel }
const DB = 'one-good';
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
async function offen(): Promise<IDBDatabase | null> {
  if (ohneDb) return null;
  try { return await auf(); } catch (e) { if (!__VORSCHAU__) throw e; ohneDb = true; return null; }
}
async function lies<T>(k: string): Promise<T | undefined> {
  const d = await offen();
  if (!d) return notfall.get(k) as T | undefined;
  return new Promise((ja, nein) => { const r = d.transaction('stand').objectStore('stand').get(k); r.onsuccess = () => ja(r.result as T); r.onerror = () => nein(r.error); });
}
async function schreib(x: Record<string, unknown>): Promise<void> {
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
    const p = navigator.locks.request('one-good-buch', () => { lief = true; return f(); }) as Promise<T>;
    // Vorschau im gesperrten Rahmen: keine Sperre möglich, aber auch kein zweites Fenster
    return __VORSCHAU__ ? p.catch((e) => { if (lief) throw e; ohneDb = true; return sperre(f); }) : p;
  }
  const p = kette.then(f, f);
  kette = p.catch(() => undefined);
  return p;
}
const funk = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('one-good-neu');
export const beiAenderung = (f: () => void) => { funk?.addEventListener('message', f); return () => funk?.removeEventListener('message', f); };

async function holen(): Promise<Inhalt> {
  const [buch, schluessel] = await Promise.all([lies<Stempelbuch>('buch'), lies<Schluessel>('schluessel')]);
  if (buch && schluessel) return { buch, schluessel };
  const s = await neuerSchluessel();
  const neu = { buch: neuesBuch(s, 'Zuhause'), schluessel: s };
  await schreib(neu);
  return neu;
}
export const laden = (): Promise<Inhalt> => sperre(holen);
export const aendern = (f: (b: Stempelbuch, s: Schluessel) => Promise<Stempelbuch>): Promise<Inhalt> => sperre(async () => {
  const i = await holen();
  const buch = await f(i.buch, i.schluessel);
  await schreib({ buch });
  funk?.postMessage(1);
  void navigator.storage?.persist?.().catch(() => undefined);
  return { ...i, buch };
});
/** Sicherung zurückspielen: gleiches Stempelbuch → zusammenführen; sonst nur, wenn hier noch nichts liegt. */
export const zurueckspielen = (n: { inhalt: unknown; schluessel: Schluessel }): Promise<Inhalt> => sperre(async () => {
  const da = await holen();
  const neu = n.inhalt as Stempelbuch;
  if (!neu?.ausgeber?.id || !Array.isArray(neu.buchungen)) throw new Error('In dieser Datei ist kein Stempelbuch.');
  let i: Inhalt;
  if (da.buch.ausgeber.id === neu.ausgeber.id) i = { schluessel: da.schluessel, buch: zusammenfuehren(da.buch, neu) };
  else if (da.buch.karten.length) throw new Error('Hier gibt es schon andere Karten. Die Sicherung passt nur in ein leeres One Good.');
  else i = { schluessel: n.schluessel, buch: neu };
  await schreib({ ...i });
  funk?.postMessage(1);
  return i;
});

/* ---- Einstellungen ---- */
export interface Einstellungen { ton: boolean; licht: 'dunkel' | 'hell' | 'system' }
export function einstellungen(): Einstellungen {
  try { return { ton: true, licht: 'dunkel', ...JSON.parse(localStorage.getItem('onegood.einstellungen') ?? '{}') }; } catch { return { ton: true, licht: 'dunkel' }; }
}
export function merke(e: Einstellungen) { try { localStorage.setItem('onegood.einstellungen', JSON.stringify(e)); } catch { /* gilt dann nur bis zum Neuladen */ } }
