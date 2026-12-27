/**
 * Rundgang (F-42): Antippen erklärt, statt auszulösen. „Weiter“ geht jedes Teil der echten Oberfläche durch, mit Übungskarten.
 * Die Tafel hängt immer im obersten Fenster, sonst wäre sie dahinter nicht bedienbar.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './deko';
import { BEREICHE, ERKLAER } from './erklaer';
import { ruhig, tonWecken } from './freude';

const oben = (): HTMLElement => [...document.querySelectorAll<HTMLElement>('dialog[open]')].at(-1) ?? document.body;
const sichtbar = (el: HTMLElement) => el.getClientRects().length > 0 && (el.checkVisibility?.() ?? true);
/** Alles Erklärbare im obersten Fenster, jedes nur einmal, in der Reihenfolge der Oberfläche */
const teile = (): HTMLElement[] => {
  const da = new Set<string>();
  return [...oben().querySelectorAll<HTMLElement>('[data-e]')].filter((el) => { const e = el.dataset.e!; if (e === 'zu' || da.has(e) || !sichtbar(el)) return false; da.add(e); return true; });
};
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function finde(wahl: string): Promise<HTMLElement | null> {
  for (let i = 0; i < 40; i++) { const el = [...oben().querySelectorAll<HTMLElement>(wahl)].find(sichtbar); if (el) return el; await warte(50); }
  return null;
}

/** Kopf- und Fußzeile des obersten Fensters bleiben frei, damit X, Rad und Knöpfe unten antippbar sind */
const ecken = () => {
  const z = oben(), app = z === document.body, k = z.querySelector(app ? '.kopf' : '.fenster__kopf'), f = z.querySelector<HTMLElement>(app ? '.dock' : '.fenster__fuss');
  return { kopf: Math.max(0, k?.getBoundingClientRect().bottom ?? 0), fuss: f && (!app || getComputedStyle(f).position === 'fixed') ? Math.max(0, innerHeight - f.getBoundingClientRect().top) : 0 };
};
const misst = () => { const e = ecken(), s = document.querySelector<HTMLElement>('.tour')?.style; s?.setProperty('--kopf', `${Math.round(e.kopf)}px`); s?.setProperty('--fuss', `${Math.round(e.fuss)}px`); };

export function Rundgang({ rolle, ende }: { rolle: (r: 'geben' | 'sammeln') => void; ende: () => void }) {
  const [nr, setNr] = useState(0);
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [ziel, setZiel] = useState<HTMLElement>(oben);
  const [unten, setUnten] = useState(true);
  const [laeuft, setLaeuft] = useState(false);
  const [mal, setMal] = useState(0);
  const tafel = useRef<HTMLElement>(null);
  const [nichts, setNichts] = useState(false);
  const rahmen = useRef<HTMLDivElement>(null);
  const weiterKnopf = useRef<HTMLButtonElement>(null);
  const lauf = useRef(0);
  const nun = useRef<{ el: HTMLElement | null; e: string }>({ el: null, e: '' });
  const b = BEREICHE[nr] as (typeof BEREICHE)[number] | undefined, x = el ? ERKLAER[el.dataset.e!] : undefined;

  const zeig = useCallback((neu: HTMLElement | null) => {
    nun.current = { el: neu, e: neu?.dataset.e ?? '' };
    setNichts(false); setEl(neu); setZiel(oben());
    setUnten(true); setMal((m) => m + 1);
  }, []);
  // Das Teil in den freien Platz über der Tafel rollen. Reicht das nicht, wandert die Tafel nach oben
  useLayoutEffect(() => {
    const t = tafel.current;
    if (!el || !t) return;
    misst();
    const rolle = el.closest<HTMLElement>('.fenster__leib') ?? (ziel === document.body ? document.scrollingElement as HTMLElement : null), fest = !rolle || !!el.closest('.dock, .fenster__kopf, .fenster__fuss');
    const kopf = ecken().kopf + 10, frei = t.getBoundingClientRect().top - 14, a = el.getBoundingClientRect();
    if (!fest) rolle.scrollBy({ top: a.top - (a.height > frei - kopf ? kopf : kopf + (frei - kopf - a.height) / 2), behavior: 'instant' });
    const r = el.getBoundingClientRect();
    if (!fest && r.top + Math.min(r.height, (frei - kopf) * 0.6) > frei) setUnten(false);
    // eslint-disable-next-line
  }, [mal, ziel]);
  /** Zum Bereich gehen: Fenster schließen, Rolle wählen, antippen */
  const geh = useCallback(async (n: number, letztes = false) => {
    const ich = ++lauf.current;
    setLaeuft(true); zeig(null); setNr(n);
    for (let i = 0; i < 5; i++) { const zu = document.querySelector<HTMLElement>('dialog[open] .fenster__zu'); if (!zu) break; zu.click(); await warte(60); }
    const z = BEREICHE[n];
    if (z) { rolle(z.rolle); await warte(60); for (const k of z.klick) { const t = await finde(k); if (lauf.current !== ich) return; t?.click(); await warte(120); } await warte(ruhig() ? 60 : 260); }
    if (lauf.current !== ich) return;
    setLaeuft(false); zeig(letztes ? teile().at(-1) ?? null : null);
  }, [rolle, zeig]);

  const schritt = (r: 1 | -1) => {
    if (laeuft) return;
    tonWecken();
    if (!b) { if (r > 0) ende(); else void geh(BEREICHE.length - 1, true); return; }
    const l = teile(), i = l.findIndex((y) => y === nun.current.el || y.dataset.e === nun.current.e);
    if (r > 0) { if (i + 1 < l.length) zeig(l[i + 1]); else void geh(nr + 1); }
    else if (i > 0) zeig(l[i - 1]); else if (nun.current.el) zeig(null); else if (nr) void geh(nr - 1, true);
  };
  const tu = async () => {
    const t = nun.current.el;
    if (!t || laeuft) return;
    tonWecken();
    const vorher = oben(), e = nun.current.e;
    const k = t.matches('button') ? t : t.querySelector<HTMLElement>('button');
    const da = BEREICHE.findIndex((y) => y.rolle === b?.rolle && y.klick.length > 0 && !!k?.matches(y.klick.at(-1)!));
    k?.click();
    await warte(ruhig() ? 80 : 320);
    if (oben() !== vorher || !t.isConnected || !sichtbar(t)) { zeig(null); if (da >= 0) setNr(da); else if (e === 'einloesen') zeig(teile().find((y) => y.dataset.e === 'einloesenja') ?? null); } else setZiel(oben());
  };
  const tat = useRef({ schritt, ende, zeig });
  tat.current = { schritt, ende, zeig };

  // Eigene Tipps fängt der Rundgang ab. Seine Klicks per Skript (isTrusted = false) gehen durch
  useEffect(() => {
    const innen = (e: Event) => !!(e.target as Element | null)?.closest?.('.tour');
    const erklaere = (t: Element | null) => { const y = t?.closest<HTMLElement>('[data-e]'); if (y) tat.current.zeig(y); else setNichts(true); };
    const halt = (e: Event) => { if (!e.isTrusted || innen(e)) return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (e.type === 'click') erklaere(e.target as Element); };
    const rad = (e: Event) => { if (!innen(e)) e.stopPropagation(); };
    const taste = (e: KeyboardEvent) => {
      if (!e.isTrusted || e.altKey || e.ctrlKey || e.metaKey) return;
      const r = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, 1 | -1>)[e.key];
      if (e.key === 'Escape') tat.current.ende(); else if (r) tat.current.schritt(r);
      else if (innen(e) || e.key === 'Tab') return;
      else if (e.key === 'Enter' || e.key === ' ') erklaere(e.target as Element); else if (e.key.length > 1) return;
      e.preventDefault(); e.stopPropagation();
    };
    const arten = ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'dragstart'];
    arten.forEach((a) => document.addEventListener(a, halt, true));
    window.addEventListener('wheel', rad, { capture: true, passive: true }); document.addEventListener('keydown', taste, true);
    document.documentElement.classList.add('im-rundgang');
    return () => { arten.forEach((a) => document.removeEventListener(a, halt, true)); window.removeEventListener('wheel', rad, true); document.removeEventListener('keydown', taste, true); document.documentElement.classList.remove('im-rundgang'); };
  }, []);
  useEffect(() => () => { lauf.current++; }, []);
  // Der Rahmen folgt seinem Teil, auch beim Scrollen
  useEffect(() => {
    let f = 0;
    const mach = () => {
      f = requestAnimationFrame(mach);
      const r = rahmen.current, z = oben();
      setZiel(z);
      misst();
      let t = nun.current.el;
      // React hat das Teil neu gebaut: dasselbe noch einmal suchen
      if (t && !t.isConnected) { t = teile().find((y) => y.dataset.e === nun.current.e) ?? null; nun.current = { el: t, e: t ? nun.current.e : '' }; setEl(t); }
      if (!r) return;
      if (!t || !sichtbar(t)) { r.style.opacity = '0'; return; }
      const a = t.getBoundingClientRect(), p = 6;
      r.style.opacity = '1'; r.style.width = `${a.width + 2 * p}px`; r.style.height = `${a.height + 2 * p}px`; r.style.transform = `translate(${a.left - p}px,${a.top - p}px)`;
      r.style.borderRadius = `${Math.min(parseFloat(getComputedStyle(t).borderTopLeftRadius) || 12, a.height / 2) + p}px`;
    };
    mach();
    return () => cancelAnimationFrame(f);
  }, []);
  useEffect(() => { if (!laeuft) weiterKnopf.current?.focus({ preventScroll: true }); }, [laeuft, ziel, el]);

  return createPortal(
    <div className="tour">
      <div className="tour__rahmen" ref={rahmen} aria-hidden="true" />
      <section ref={tafel} className={`tour__tafel${unten ? '' : ' ist-oben'}`} aria-label="Rundgang">
        <header><button type="button" className="rund" aria-label="Rundgang beenden" onClick={ende}><Icon n="x" /></button><p>{b ? <>{b.titel}<small>Bereich {nr + 1} von {BEREICHE.length}</small></> : 'Geschafft!'}</p>
          {x?.tu && <button type="button" className="knopf tour__tu" onClick={() => void tu()}>{x.tu}</button>}</header>
        <div className="tour__text" aria-live="polite">{x ? <><h3>{x.name}</h3><p>{x.text}</p></> : <p>{b ? b.text : 'Du kennst jetzt alles. Die Übungskarten verschwinden, deine eigenen sind wieder da.'}</p>}
          {nichts && <p className="tour__nichts">Dazu gibt es nichts zu erklären. Tippe auf einen Knopf oder ein Feld.</p>}</div>
        <div className="leiste"><button type="button" disabled={laeuft || (!nr && !el)} onClick={() => schritt(-1)}><Icon n="links" />Zurück</button>{b && <button type="button" disabled={laeuft} onClick={() => void geh(nr + 1)}>Nächster Bereich</button>}<button type="button" ref={weiterKnopf} className="ist-haupt" aria-disabled={laeuft} onClick={() => schritt(1)}>{b ? <><Icon n="rechts" />Weiter</> : 'Fertig'}</button></div>
      </section>
    </div>, ziel);
}
