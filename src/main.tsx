import { StrictMode, useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import './one-good.css';
import * as B from './model/buch';
import { nummer } from './model/krypto';
import { hauptpraemie } from './model/regeln';
import { codeGewinner, geprueft, stand, type Stand } from './model/stand';
import type { Karte, Vorlage } from './model/types';
import { aendern, beiAenderung, einstellungen, laden, merke, type Einstellungen, type Inhalt } from './speicher';
import { Blick, punkteVon, type Tue } from './ui/Blick';
import { Icon, Marke, kornMalen } from './ui/deko';
import { Editor } from './ui/Editor';
import { tonAn } from './ui/freude';
import { Mehr } from './ui/Mehr';
import { Stempelkarte } from './ui/Stempelkarte';
import { Fenster, Rad, fehlerText } from './ui/teile';

interface Zeig { k: Karte; v: Vorlage; s: Stand }
type Auf = { was: 'neu' | 'mehr' } | { was: 'karte' | 'aendern' | 'loeschen'; id: string } | null;

function App() {
  const [inhalt, setInhalt] = useState<Inhalt>();
  const [ok, setOk] = useState<{ fuer: Inhalt; sigs: Set<string> }>();
  const [auf, setAuf] = useState<Auf>(null);
  const [e, setE] = useState(einstellungen);
  const [wer, setWer] = useState('alle');
  const [fehler, setFehler] = useState('');
  const [uhr, setUhr] = useState(Date.now);

  const nimm = useCallback(async (i: Inhalt) => { const sigs = await geprueft(i.buch); setInhalt(i); setOk({ fuer: i, sigs }); setUhr(Date.now()); }, []);
  useEffect(() => {
    const l = () => laden().then(nimm).catch((x) => setFehler(`Der Speicher dieses Browsers ist nicht erreichbar. ${fehlerText(x)}`));
    void l();
    const t = setInterval(() => setUhr(Date.now()), 30_000);
    const ab = beiAenderung(() => void l());
    return () => { ab(); clearInterval(t); };
  }, [nimm]);
  useEffect(() => { merke(e); tonAn(e.ton); const m = matchMedia('(prefers-color-scheme: light)'); const f = () => { document.documentElement.dataset.licht = e.licht === 'hell' || (e.licht === 'system' && m.matches) ? 'hell' : 'dunkel'; }; f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [e]);

  const tue: Tue = useCallback(async (f) => nimm(await aendern(f)), [nimm]);
  const zeig = useMemo<Zeig[]>(() => {
    if (!inhalt || !ok) return [];
    const g = codeGewinner(inhalt.buch, ok.sigs);
    return inhalt.buch.karten.flatMap((k) => { const v = inhalt.buch.vorlagen.find((x) => x.id === k.vorlage); return v ? [{ k, v, s: stand(inhalt.buch, k, ok.sigs, uhr, g) }] : []; });
  }, [inhalt, ok, uhr]);
  const namen = useMemo(() => [...new Set(zeig.flatMap((z) => z.k.sammler.map((x) => x.name ?? '')).filter(Boolean))], [zeig]);
  const passt = (z: Zeig) => !namen.includes(wer) || z.k.sammler.some((x) => x.name === wer);
  // Volle Karten zuerst: Da hat jemand einen gut
  const da = zeig.filter((z) => !z.s.abgelegt && passt(z)).sort((a, b) => Number(b.s.bereit.length > 0) - Number(a.s.bereit.length > 0) || b.k.angelegt - a.k.angelegt);
  const weg = zeig.filter((z) => z.s.abgelegt && passt(z)).reverse();
  const jetzt = auf && 'id' in auf ? zeig.find((z) => z.k.id === auf.id) : undefined;
  const Karten = ({ l }: { l: Zeig[] }) => <ul className="stapel">{l.map(({ k, v, s }) => <li key={k.id} className={s.bereit.length ? 'ist-voll' : ''}><button type="button" className="griff" onClick={() => setAuf({ was: 'karte', id: k.id })} aria-label={`${v.name}${k.sammler[0]?.name ? ` von ${k.sammler[0].name}` : ''}: ${Math.min(s.punkte, s.ziel)} von ${s.ziel} Stempeln. Öffnen`}><Stempelkarte v={v} n={s.ziel} punkte={punkteVon(s)} praemie={hauptpraemie(s.regeln)} wer={k.sammler.map((x) => x.name).filter(Boolean).join(' · ')} fertig={s.abgeschlossen} abgelaufen={s.abgelaufen} /></button></li>)}</ul>;

  if (fehler) return <main className="start"><h1>One Good</h1><p className="fehler" role="alert">{fehler}</p></main>;
  if (!inhalt || !ok) return <main className="start" aria-busy="true"><span className="marke marke--gross"><Marke /></span></main>;
  return (
    <>
      <header className="kopf"><span className="marke"><Marke /></span><h1>One Good</h1>
        <div className="kopf__tun"><button type="button" className="rund" aria-label="Einstellungen" onClick={() => setAuf({ was: 'mehr' })}><Icon n="rad" /></button></div></header>
      {zeig.length === 0 ? (
        <main className="start">
          <button type="button" className="start__karte griff" onClick={() => setAuf({ was: 'neu' })} aria-label="Erste Karte anlegen"><Stempelkarte v={{ name: 'Du hast einen gut', symbol: 'stern', farbe: 'zitrone' }} n={5} punkte={[0, 1, 2, 3].map((i) => ({ id: 'start', i }))} praemie="Such dir was aus" /></button>
          <p className="start__satz">Stempeln, freuen, einlösen.</p>
          <button type="button" className="los" onClick={() => setAuf({ was: 'neu' })}>Erste Karte anlegen</button>
          <p className="hinweis">Ohne Konto und ohne Internet. Alles bleibt auf diesem Gerät.</p>
        </main>
      ) : (
        <main className="heim">
          <div className="heim__leiste">{namen.length > 1 && <Rad name="Karten von" wert={namen.includes(wer) ? wer : 'alle'} setze={setWer} wahl={[['alle', 'allen'], ...namen.map((x): [string, string] => [x, x])]} />}
            <button type="button" className="los los--neu" onClick={() => setAuf({ was: 'neu' })}><Icon n="plus" />Neue Karte</button></div>
          {da.length ? <Karten l={da} /> : <p className="hinweis hinweis--mitte">Hier liegt gerade keine Karte.</p>}
          {weg.length > 0 && <details className="weg"><summary>Weggelegt ({weg.length})</summary><Karten l={weg} /><div className="weg__liste">{weg.map((z) => <button type="button" key={z.k.id} className="knopf knopf--rot" onClick={() => setAuf({ was: 'loeschen', id: z.k.id })}><Icon n="eimer" g={20} />{z.v.name}{z.k.sammler[0]?.name ? `, ${z.k.sammler[0].name}` : ''}, {new Date(z.k.angelegt).toLocaleDateString('de-DE')} löschen</button>)}</div></details>}
        </main>
      )}
      {auf?.was === 'neu' && <Editor namen={namen} zu={() => setAuf(null)} fertig={async (v, w) => {
        let erste = '';
        await tue(async (b, s) => { const vv = { ...v, ausgeber: b.ausgeber.id }; for (const x of w.length ? w : ['']) { const [n, k] = await B.karteAnlegen(b, s, vv, x ? [{ id: nummer(6), name: x }] : [], Date.now()); b = n; erste ||= k.id; } return b; });
        setAuf(w.length > 1 ? null : { was: 'karte', id: erste });
      }} />}
      {auf?.was === 'mehr' && <Mehr inhalt={inhalt} e={e} setze={(x: Einstellungen) => setE(x)} zu={() => setAuf(null)} neu={(i) => void nimm(i)} />}
      {auf?.was === 'karte' && jetzt && <Blick key={jetzt.k.id} karte={jetzt.k} v={jetzt.v} s={jetzt.s} tue={tue} zu={() => setAuf(null)} aendern={() => setAuf({ was: 'aendern', id: jetzt.k.id })} oeffne={(id) => setAuf({ was: 'karte', id })} />}
      {auf?.was === 'aendern' && jetzt && <Editor alt={jetzt.v} namen={namen} wer={jetzt.k.sammler[0]?.name} zu={() => setAuf({ was: 'karte', id: jetzt.k.id })} fertig={async (v) => { await tue((b, s) => B.vorlageAendern(b, s, v, Date.now())); setAuf({ was: 'karte', id: jetzt.k.id }); }} />}
      {auf?.was === 'loeschen' && jetzt && <Fenster titel="Karte löschen" zu={() => setAuf(null)} kinder={<><p>„{jetzt.v.name}“ mit allen Stempeln endgültig löschen? Das lässt sich nicht rückgängig machen.</p><div className="leiste"><button type="button" onClick={() => setAuf(null)}>Behalten</button><button type="button" className="ist-rot" onClick={() => void tue(async (b) => B.loeschen(b, jetzt.k.id)).then(() => setAuf(null))}>Löschen</button></div></>} />}
    </>
  );
}
kornMalen();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && !__VORSCHAU__ && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => undefined);
