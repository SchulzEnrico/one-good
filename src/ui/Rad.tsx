/** Umschalt-Rad, gebaut wie in ES-zen (F-282): Die Werte liegen als Band übereinander, der Browser rollt sie mit dem Finger, gibt Schwung und rastet ein. */
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { ruhig } from './freude';

/** Ein Dreh am Mausrad = eine Stellung. Der auslaufende Schwung zählt nicht mit (aus ES-zen, model/spin.ts). */
function stufen(): (d: number, t: number) => -1 | 0 | 1 {
  let zuletzt = -1e9, summe = 0, spitze = 0, am = -1e9, erst = true, richtung = 0;
  return (d, t) => {
    if (!d) return 0;
    const pause = t - zuletzt, r = Math.sign(d) as -1 | 1;
    zuletzt = t;
    if (pause > 200 || r !== richtung) { spitze = 0; erst = true; if (pause > 700 || r !== richtung) summe = 0; }
    richtung = r; spitze = Math.max(spitze, Math.abs(d));
    const stufe = (): -1 | 1 => { summe = 0; am = t; erst = false; return r; };
    if (pause >= 60 && Math.abs(d) >= 3.5) return stufe();
    if (!erst && Math.abs(d) < spitze / 2) { summe = 0; return 0; }
    summe += d;
    if (erst) return Math.abs(summe) >= 4 ? stufe() : 0;
    return Math.abs(summe) >= 110 && t - am >= 220 ? stufe() : 0;
  };
}
/** Scrollen, das neben dem Rad begonnen hat, scrollt weiter die Seite, auch wenn die Maus über ein Rad kommt. */
let seite = 0;
addEventListener('wheel', (e) => { if (!(e.target instanceof Element && e.target.closest('.rad__band')) || e.timeStamp - seite < 350) seite = e.timeStamp; }, { capture: true, passive: true });

/** Wischen, Antippen, Mausrad oder Pfeiltasten. Antippen geht nach dem letzten Wert wieder zum ersten. */
export function Rad<T extends string>({ name, wert, wahl, setze, e }: { /** Schlüssel für den Rundgang (erklaer.ts) */ e?: string; name: string; wert: T; wahl: [T, string][]; setze: (x: T) => void }) {
  const band = useRef<HTMLSpanElement>(null);
  const i = Math.max(0, wahl.findIndex((w) => w[0] === wert)), n = wahl.length;
  const bei = useRef(i);
  // Bis dahin kommt das Rollen von uns und nicht vom Finger
  const sperre = useRef(0), gerollt = useRef(0);
  const melde = useRef((_: number) => {});
  melde.current = (x) => setze(wahl[x][0]);
  const reihe = () => band.current!.clientHeight || 1;
  const stelle = (x: number, sanft = false) => { sperre.current = Date.now() + (sanft ? 380 : 90); band.current?.scrollTo({ top: x * reihe(), behavior: sanft && !ruhig() ? 'smooth' : 'instant' }); };
  const geh = (x: number, sanft: boolean) => { const z = Math.max(0, Math.min(n - 1, x)); if (z === bei.current) return; bei.current = z; stelle(z, sanft); melde.current(z); };
  const weiter = () => geh((bei.current + 1) % n, true);
  // Wert von außen: Rad nachstellen, aber nie, solange es rollt
  useLayoutEffect(() => {
    if (bei.current === i && (Date.now() < sperre.current || Date.now() - gerollt.current < 250)) return;
    bei.current = i; stelle(i);
    // eslint-disable-next-line
  }, [i, n]);
  useEffect(() => {
    const b = band.current!, stufe = stufen();
    const rollt = () => {
      if (Date.now() < sperre.current) return;
      gerollt.current = Date.now();
      const x = Math.max(0, Math.min(n - 1, Math.round(b.scrollTop / reihe())));
      if (x !== bei.current) { bei.current = x; melde.current(x); }
    };
    const finger = () => { sperre.current = 0; };
    const maus = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      if (e.timeStamp - seite < 350) { (b.closest('.fenster__leib') ?? document.scrollingElement)?.scrollBy({ top: d, behavior: 'instant' }); return; }
      const x = stufe(d, e.timeStamp);
      if (x) geh(bei.current + x, false);
    };
    // Das Rad entsteht, bevor sein Fenster offen ist: Erst mit einer Höhe lässt es sich stellen
    const groesse = new ResizeObserver(() => { if (b.clientHeight) stelle(bei.current); });
    groesse.observe(b);
    b.addEventListener('scroll', rollt, { passive: true }); b.addEventListener('touchstart', finger, { passive: true }); b.addEventListener('wheel', maus, { passive: false });
    return () => { groesse.disconnect(); b.removeEventListener('scroll', rollt); b.removeEventListener('touchstart', finger); b.removeEventListener('wheel', maus); };
    // eslint-disable-next-line
  }, [n]);
  const taste = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const r = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, Home: -n, End: n } as Record<string, number>)[e.key];
    if (r) { e.preventDefault(); geh(bei.current + r, false); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); weiter(); }
  };
  return (
    <div className="rad-feld" data-e={e}>
      <span className="rad-name" aria-hidden="true">{name}</span>
      <div role="button" tabIndex={0} className="rad" aria-label={`${name}: ${wahl[i][1]}. Weiterschalten, ${i + 1} von ${n}`} onClick={weiter} onKeyDown={taste}>
        <span ref={band} className="rad__band" aria-hidden="true">{wahl.map((w) => <span key={w[0]} className="rad__wert">{w[1]}</span>)}</span>
        <span className="rad__punkte" aria-hidden="true">{wahl.map((w, j) => <i key={w[0]} className={j === i ? 'an' : ''} />)}</span>
      </div>
    </div>
  );
}
