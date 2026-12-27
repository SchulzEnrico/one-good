/**
 * F-79: Die Sätze der Trickfilme als fertige Aufnahmen. Auf jedem Gerät dieselbe Stimme, ohne Internet und ohne Dienst (NF-02).
 * Erzeugt mit Qwen3-TTS (Apache 2.0). Ändert sich ein Satz in Hilfe.tsx, braucht er eine neue Aufnahme, das prüft stimme.test.ts.
 */
const DATEIEN = import.meta.glob<string>('../stimme/*.m4a', { eager: true, query: '?url', import: 'default' });
const MERKER = 'onegood.vorlesen';
export const aufnahme = (k: number, i: number): string | undefined => DATEIEN[`../stimme/${k + 1}-${i + 1}.m4a`];
export const willHoeren = () => { try { return localStorage.getItem(MERKER) !== 'aus'; } catch { return true; } };
export const merkeHoeren = (an: boolean) => { try { localStorage.setItem(MERKER, an ? 'an' : 'aus'); } catch { /* gilt dann nur bis zum Neuladen */ } };

let ton: HTMLAudioElement | null = null, lauf = 0, spricht = false;
// Als Blob geladen: Safari verlangt sonst Teilstücke, die der Zwischenspeicher ohne Internet nicht liefert
const blobs = new Map<string, Promise<string>>();
const hole = (u: string) => { let b = blobs.get(u); if (!b) { b = fetch(u).then((a) => { if (!a.ok) throw new Error(u); return a.blob(); }).then((x) => URL.createObjectURL(x)); b.catch(() => blobs.delete(u)); blobs.set(u, b); } return b; };
/** Alles vorab holen, damit kein Satz zu spät kommt */
export const bereite = () => Object.values(DATEIEN).forEach((u) => void hole(u).catch(() => {}));
export const redet = () => spricht;
export function still() { lauf++; spricht = false; ton?.pause(); }
export async function sprich(k: number, i: number) {
  still();
  const u = aufnahme(k, i), n = lauf;
  if (!u) return;
  spricht = true;
  const fertig = () => { if (n === lauf) spricht = false; };
  try {
    const b = await hole(u);
    if (n !== lauf) return;
    ton ??= new Audio();
    ton.onended = ton.onerror = fertig;
    ton.src = b;
    await ton.play();
  } catch { fertig(); } // ohne Antippen erlaubt der Browser keinen Ton, der Film läuft trotzdem weiter
}
