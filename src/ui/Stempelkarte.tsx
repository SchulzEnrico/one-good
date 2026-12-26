import type { CSSProperties } from 'react';
import type { Vorlage } from '../model/types';
import { Abdruck, Bild, Geschenk, farbStil } from './deko';
import { datum } from './teile';

export interface Punkt { id: string; i: number }
export const spalten = (n: number) => (n <= 5 ? n : n === 6 ? 3 : n <= 8 ? 4 : n <= 25 ? 5 : n <= 36 ? 6 : 8);

export function Stempelkarte({ v, n, punkte, praemie, wer, neuAb = Infinity, blassAb = Infinity, fertig, bis, abgelaufen }: {
  v: Pick<Vorlage, 'name' | 'symbol' | 'farbe'>; n: number; punkte: Punkt[]; praemie: string; wer?: string; neuAb?: number; /** Ab hier nur vorgemerkt (Selbstscan, noch nicht an der Kasse) */ blassAb?: number; fertig?: { am: number }; bis?: number; abgelaufen?: boolean;
}) {
  const fehlt = Math.max(0, n - punkte.length);
  return (
    <article className={`karte${fertig ? ' ist-fertig' : ''}${abgelaufen ? ' ist-alt' : ''}${!fehlt && !fertig && !abgelaufen ? ' ist-gut' : ''}`} style={{ ...farbStil(v.farbe), '--sp': spalten(n) } as CSSProperties}>
      <header className="karte__kopf">
        <span className="karte__bild" aria-hidden="true"><Bild s={v.symbol} /></span>
        <div><h3>{v.name || 'Neue Karte'}</h3>{wer && <p className="karte__wer">{wer}</p>}</div>
      </header>
      <div className="karte__felder" role="img" aria-label={`${Math.min(punkte.length, n)} von ${n} Stempeln`}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={`feld${i === n - 1 ? ' feld--ziel' : ''}`} data-feld={i}>
            <span className="feld__nr">{i === n - 1 ? <Geschenk /> : i + 1}</span>
            {punkte[i] && <Abdruck s={v.symbol} id={punkte[i].id} i={punkte[i].i} neu={i >= neuAb} blass={i >= blassAb} />}
          </span>
        ))}
      </div>
      <footer className="karte__fuss">
        <span className="karte__preis">{praemie || 'Deine Prämie'}</span>
        <span className="karte__rest">{fertig ? 'eingelöst' : abgelaufen ? 'abgelaufen' : fehlt ? `noch ${fehlt}` : 'voll!'}</span>
      </footer>
      {bis !== undefined && Number.isFinite(bis) && !fertig && !abgelaufen && <p className="karte__bis">gültig bis {datum(bis, true)}</p>}
      {fertig && <span className="schluss" aria-hidden="true"><b>Eingelöst</b><small>{n + 1}. Stempel · {datum(fertig.am)}</small></span>}
    </article>
  );
}
