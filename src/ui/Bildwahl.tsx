/** Stempelbild aussuchen (F-46): Suche, Bereich und ein Feld zum Blättern. Pfeiltasten gehen von Bild zu Bild. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AUSWAHL, Bild, SYMBOLE } from './deko';

const glatt = (s: string) => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ANZAHL = Object.keys(SYMBOLE).length;

export function Bildwahl({ wert, setze }: { wert: string; setze: (k: string) => void }) {
  const [suche, setSuche] = useState('');
  const [bereich, setBereich] = useState('');
  const feld = useRef<HTMLDivElement>(null);
  const worte = glatt(suche).split(/\s+/).filter(Boolean);
  const finde = (passt: (text: string, wort: string) => boolean) => AUSWAHL.filter(([g]) => !bereich || g === bereich)
    .map(([g, l]) => [g, Object.entries(l).filter(([, s]) => { const t = ` ${glatt(`${s.name} ${s.such ?? ''} ${g}`)}`; return worte.every((w) => passt(t, w)); })] as const)
    .filter(([, l]) => l.length);
  // „eis“ soll Eis finden, nicht Bügeleisen: erst Wortanfänge, nur ohne Treffer auch mitten im Wort
  const anfang = finde((t, w) => t.includes(` ${w}`)), zeig = anfang.length ? anfang : finde((t, w) => t.includes(w));
  const da = zeig.flatMap(([, l]) => l.map(([k]) => k));
  const start = da.includes(wert) ? wert : da[0]; // hier landet die Tabulatortaste
  // Das gewählte Bild ins Feld holen, ohne die Seite zu bewegen
  useEffect(() => {
    const f = feld.current!, b = f.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!b) { f.scrollTop = 0; return; }
    const x = b.getBoundingClientRect(), y = f.getBoundingClientRect();
    if (x.top < y.top + 40 || x.bottom > y.bottom) f.scrollTop += x.top - y.top - 60;
  }, [wert, bereich, suche]);
  const taste = (e: KeyboardEvent<HTMLDivElement>) => {
    const l = [...feld.current!.querySelectorAll<HTMLButtonElement>('button')], i = l.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let z: HTMLButtonElement | undefined;
    if (e.key === 'ArrowRight') z = l[i + 1];
    else if (e.key === 'ArrowLeft') z = l[i - 1];
    else if (e.key === 'Home') z = l[0];
    else if (e.key === 'End') z = l.at(-1);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const r = e.key === 'ArrowDown' ? 1 : -1, a = l[i].getBoundingClientRect();
      // nächste Zeile in dieser Richtung, darin das Bild, das am ehesten darüber oder darunter liegt
      const weiter = l.filter((b) => (b.getBoundingClientRect().top - a.top) * r > 4), zeile = weiter.length ? (r > 0 ? weiter[0] : weiter.at(-1)!).getBoundingClientRect().top : 0;
      z = weiter.filter((b) => Math.abs(b.getBoundingClientRect().top - zeile) < 4).sort((b, c) => Math.abs(b.getBoundingClientRect().left - a.left) - Math.abs(c.getBoundingClientRect().left - a.left))[0];
    } else return;
    e.preventDefault(); z?.focus();
  };
  return (
    <section data-e="bildwahl"><h3>Stempelbild: {SYMBOLE[wert]?.name ?? 'Stern'}</h3>
      <div className="paar bilder__kopf">
        <label className="eingabe">Suchen<input type="search" placeholder="zum Beispiel Eis oder Hund" value={suche} onChange={(e) => setSuche(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape' && suche) { e.preventDefault(); e.stopPropagation(); setSuche(''); } }} /></label>
        <label className="eingabe">Bereich<select value={bereich} onChange={(e) => setBereich(e.target.value)}><option value="">Alle ({ANZAHL})</option>{AUSWAHL.map(([g, l]) => <option key={g} value={g}>{g} ({Object.keys(l).length})</option>)}</select></label>
      </div>
      <div className="bilder__rahmen"><div className="bilder__feld" ref={feld} onKeyDown={taste} role="group" aria-label="Stempelbilder, mit den Pfeiltasten blättern">
        {zeig.map(([g, l]) => <div key={g} role="group" aria-label={g}><p className="bilder__name" aria-hidden="true">{g}</p><div className="bilder">{l.map(([k, s]) => <button type="button" key={k} aria-label={s.name} title={s.name} aria-pressed={wert === k} tabIndex={k === start ? 0 : -1} onClick={() => setze(k)}><Bild s={k} /></button>)}</div></div>)}
        {!da.length && <p className="hinweis hinweis--mitte">Dazu gibt es kein Bild.{bereich ? ' Vielleicht in einem anderen Bereich?' : ''}</p>}
      </div></div>
      <p className="sr" role="status">{suche ? `${da.length} Bilder gefunden` : ''}</p>
    </section>
  );
}
