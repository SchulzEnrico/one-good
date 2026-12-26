import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as Zeiger, type ReactNode } from 'react';
import { haltFest } from './bildschirm';
import { Icon } from './deko';

/** Umschalt-Rad wie in E-Sources: Klick, Scrollen, Wischen oder Pfeiltasten schalten weiter. */
export function Rad<T extends string>({ name, wert, wahl, setze }: { name: string; wert: T; wahl: [T, string][]; setze: (x: T) => void }) {
  const el = useRef<HTMLButtonElement>(null);
  const i = Math.max(0, wahl.findIndex((w) => w[0] === wert));
  const dreh = useRef((_: number) => {});
  const stelle = useRef(i);
  stelle.current = i;
  dreh.current = (r) => { stelle.current = (stelle.current + r + wahl.length) % wahl.length; setze(wahl[stelle.current][0]); };
  // Wischen mit dem Finger: nach oben oder links weiter, nach unten oder rechts zurück, je 28 Punkte eine Stufe
  const finger = useRef<{ x: number; y: number } | null>(null), gewischt = useRef(false);
  const ab = (e: Zeiger<HTMLButtonElement>) => { gewischt.current = false; if (e.pointerType === 'mouse') return; finger.current = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } };
  const zieh = (e: Zeiger) => {
    const f = finger.current;
    if (!f) return;
    const dx = f.x - e.clientX, dy = f.y - e.clientY, d = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (Math.abs(d) < 28) return;
    finger.current = { x: e.clientX, y: e.clientY }; gewischt.current = true; dreh.current(d > 0 ? 1 : -1);
  };
  const los = () => { finger.current = null; if (gewischt.current) setTimeout(() => { gewischt.current = false; }, 350); };
  useEffect(() => {
    const e = el.current!;
    let zuletzt = 0;
    const f = (x: WheelEvent) => { x.preventDefault(); if (Math.abs(x.deltaY) < 4 || x.timeStamp - zuletzt < 180) return; zuletzt = x.timeStamp; dreh.current(x.deltaY > 0 ? 1 : -1); };
    e.addEventListener('wheel', f, { passive: false });
    return () => e.removeEventListener('wheel', f);
  }, []);
  return (
    <div className="rad-feld">
      <span className="rad-name" aria-hidden="true">{name}</span>
      <button ref={el} type="button" className="rad" aria-label={`${name}: ${wahl[i][1]}. Weiterschalten, ${i + 1} von ${wahl.length}`} onClick={() => { if (!gewischt.current) dreh.current(1); }} onPointerDown={ab} onPointerMove={zieh} onPointerUp={los} onPointerCancel={los}
        onKeyDown={(e) => { const r = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (r) { e.preventDefault(); dreh.current(r); } }}>
        <span key={wert} className="rad__wert">{wahl[i][1]}</span>
        <span className="rad__punkte" aria-hidden="true">{wahl.map((w, j) => <i key={w[0]} className={j === i ? 'an' : ''} />)}</span>
      </button>
    </div>
  );
}
export function Zaehler({ name, wert, von, bis, setze }: { name: string; wert: number; von: number; bis: number; setze: (n: number) => void }) {
  const [text, setText] = useState(String(wert));
  useEffect(() => setText(String(wert)), [wert]);
  const gut = (n: number) => Math.min(bis, Math.max(von, Math.round(n) || von));
  return (
    <div className="zaehler" role="group" aria-label={name}>
      <button type="button" aria-label={`${name}: weniger`} disabled={wert <= von} onClick={() => setze(gut(wert - 1))}><Icon n="minus" /></button>
      <input aria-label={name} inputMode="numeric" value={text} onChange={(e) => setText(e.target.value.replace(/\D/g, ''))} onBlur={() => { setze(gut(Number(text))); setText(String(gut(Number(text)))); }}
        onKeyDown={(e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setze(gut(wert + (e.key === 'ArrowUp' ? 1 : -1))); } }} />
      <button type="button" aria-label={`${name}: mehr`} disabled={wert >= bis} onClick={() => setze(gut(wert + 1))}><Icon n="plus" /></button>
    </div>
  );
}
/** Fenster mit X oben links; Tastatur bleibt darin, Escape schließt. */
export function Fenster({ titel, zu, kinder, fuss, klasse = '' }: { titel: string; zu: () => void; kinder: ReactNode; fuss?: ReactNode; klasse?: string }) {
  const el = useRef<HTMLDialogElement>(null);
  useLayoutEffect(haltFest, []);
  useEffect(() => { const d = el.current!; if (!d.open) d.showModal(); d.querySelector<HTMLElement>('.fenster__zu')?.focus({ preventScroll: true }); }, []);
  return (
    <dialog ref={el} className={`fenster ${klasse}`} aria-label={titel} onCancel={(e) => { e.preventDefault(); zu(); }}>
      <header className="fenster__kopf"><button type="button" className="rund fenster__zu" onClick={zu} aria-label="Schließen"><Icon n="x" /></button><h2>{titel}</h2></header>
      <div className="fenster__leib">{kinder}</div>
      {fuss && <footer className="fenster__fuss">{fuss}</footer>}
    </dialog>
  );
}
/** Kurze Meldung am Ort des Geschehens, höchstens 2 Sekunden (NF-09). */
export function useMeldung(): [string, (s: string) => void] {
  const [m, set] = useState('');
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  return [m, (s) => { set(s); clearTimeout(t.current); t.current = window.setTimeout(() => set(''), 2000); }];
}
export const fehlerText = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Das hat nicht geklappt. Bitte noch einmal versuchen.');
export const datum = (t: number, zeit = false) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', ...(zeit ? { hour: '2-digit', minute: '2-digit' } : {}) });
