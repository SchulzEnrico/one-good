import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './one-good.css';
import * as B from './model/buch';
import * as G from './model/geraete';
import { nummer } from './model/krypto';
import { hauptpraemie } from './model/regeln';
import { codeGewinner, geprueft, stand, type Stand } from './model/stand';
import type { Karte, Vorlage } from './model/types';
import { aendern, beiAenderung, einstellungen, laden, merke, sammeln, uebungAn, uebungAus, type Einstellungen, type Inhalt } from './speicher';
import { Blick, punkteVon, type Tue } from './ui/Blick';
import { messeBildschirm } from './ui/bildschirm';
import { Icon, kornMalen } from './ui/deko';
import { Editor } from './ui/Editor';
import { tonAn, tonWecken } from './ui/freude';
import { Geraete, type Ansicht as GeraeteAnsicht } from './ui/Geraete';
import { Hilfe } from './ui/Hilfe';
import type { KartenCode, PapierCode } from './model/nachricht';
import { ausAdresse, willScannen } from './ui/adresse';
import { Kasse, Selbstscan } from './ui/Kasse';
import { Marke } from './ui/marke';
import { Mehr } from './ui/Mehr';
import { Rundgang } from './ui/Rundgang';
import { Sammeln, type Sammle } from './ui/Sammeln';
import { Stempelkarte } from './ui/Stempelkarte';
import { Druck } from './ui/Druck';
import { uebungsdaten } from './ui/uebung';
import { merkeGeteilt } from './ui/Zeigen';
import { Fenster, Rad, fehlerText } from './ui/teile';

interface Zeig { k: Karte; v: Vorlage; s: Stand }
type Auf = { was: 'neu' | 'mehr' | 'hilfe' | 'kasse' | 'selbst' } | { was: 'karte'; id: string; bon?: B.Kassenbon; einladen?: boolean } | { was: 'drucken'; id: string } | { was: 'aendern' | 'loeschen'; id: string } | { was: 'geraete'; start?: GeraeteAnsicht } | null;
const SCANNEN = willScannen();

function App() {
  const [inhalt, setInhalt] = useState<Inhalt>();
  const [ok, setOk] = useState<{ fuer: Inhalt; sigs: Set<string> }>();
  const [auf, setAuf] = useState<Auf>(null);
  const [link, setLink] = useState('');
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

  // F-42: Der Rundgang läuft mit Übungskarten in der echten Oberfläche
  const [scan, setScan] = useState(false);
  const [tour, setTour] = useState(false);
  const vorTour = useRef<Einstellungen['rolle'] | null>(null);
  const rundgang = useCallback(async () => {
    if (vorTour.current) return;
    vorTour.current = einstellungen().rolle;
    try { const i = await uebungAn(await uebungsdaten()); setAuf(null); setScan(false); setWer('alle'); setE((x) => ({ ...x, rolle: 'geben' })); await nimm(i); setTour(true); } catch (x) { vorTour.current = null; setFehler(fehlerText(x)); }
  }, [nimm]);
  const tourEnde = useCallback(async () => {
    const r = vorTour.current;
    if (!r) return;
    vorTour.current = null; setTour(false); setAuf(null);
    const i = await uebungAus(); setE((x) => ({ ...x, rolle: r })); await nimm(i);
  }, [nimm]);
  const tourRolle = useCallback((rolle: Einstellungen['rolle']) => setE((x) => (x.rolle === rolle ? x : { ...x, rolle })), []);

  useEffect(() => { const f = async () => { if (location.hash === '#rundgang') { history.replaceState(null, '', location.pathname + location.search); void rundgang(); return; } if (location.hash === '#hilfe') { history.replaceState(null, '', location.pathname + location.search); setAuf({ was: 'hilfe' }); return; } const l = ausAdresse(); if (l) { await tourEnde(); setAuf(null); setLink(l); setE((x) => ({ ...x, rolle: 'sammeln' })); } }; void f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, [rundgang, tourEnde]);
  const linkWeg = useCallback(() => setLink(''), []);
  // F-71: beim Öffnen gleich scannen, auch wenn die App länger als eine Minute im Hintergrund war
  const [sofort, setSofort] = useState(() => SCANNEN || einstellungen().start === 'scannen');
  const scanWeg = useCallback(() => setScan(false), []);
  useEffect(() => {
    if (!inhalt || !ok || !sofort) return;
    setSofort(false);
    if (link || auf || vorTour.current) return;
    if (e.rolle === 'sammeln') setScan(true); else setAuf({ was: 'kasse' });
  }, [inhalt, ok, sofort, link, auf, e.rolle]);
  useEffect(() => {
    if (e.start !== 'scannen') return;
    let weg = 0;
    const f = () => { if (document.hidden) weg = Date.now(); else if (weg && Date.now() - weg > 60_000 && !document.querySelector('dialog[open]')) setSofort(true); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [e.start]);

  const sammle: Sammle = useCallback(async (f) => nimm(await sammeln(f)), [nimm]);
  const tue: Tue = useCallback(async (f) => nimm(await aendern(f)), [nimm]);
  const kasse = useCallback(async (c: KartenCode | PapierCode) => {
    let bon!: B.Kassenbon;
    if ('papier' in c) bon = await B.papierPruefen((await laden()).buch, c, Date.now());
    else await tue(async (b, s) => { const [n, x] = await B.kasse(b, s, c, Date.now()); bon = x; return n; });
    setE((x) => ({ ...x, rolle: 'geben' })); setAuf({ was: 'karte', id: bon.karte, bon });
  }, [tue]);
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
  // Kein eigener Baustein: Sonst entsteht die Liste bei jedem Öffnen neu und WebKit springt nach oben
  const stapel = (l: Zeig[]) => <ul className="stapel">{l.map(({ k, v, s }) => <li key={k.id} className={s.bereit.length ? 'ist-voll' : ''}><button type="button" className="griff" data-e="karte" onClick={() => setAuf({ was: 'karte', id: k.id })} aria-label={`${v.name}${k.sammler[0]?.name ? ` von ${k.sammler[0].name}` : ''}: ${Math.min(s.punkte, s.ziel)} von ${s.ziel} Stempeln. Öffnen`}><Stempelkarte v={v} n={s.ziel} punkte={punkteVon(s)} praemie={hauptpraemie(s.regeln)} wer={k.sammler.map((x) => x.name).filter(Boolean).join(' · ') || (k.sammler[0]?.pub ? `Karte ${k.id.slice(0, 4)}` : '')} fertig={s.abgeschlossen} abgelaufen={s.abgelaufen} /></button></li>)}</ul>;

  if (!globalThis.crypto?.subtle) return <main className="start"><h1>OneGood</h1><p className="fehler" role="alert">Diese Adresse ist nicht gesichert. OneGood braucht https:// oder localhost.</p></main>;
  if (fehler) return <main className="start"><h1>OneGood</h1><p className="fehler" role="alert">{fehler}</p></main>;
  if (!inhalt || !ok) return <main className="start" aria-busy="true"><span className="marke marke--gross"><Marke /></span></main>;
  return (
    <>
      <header className="kopf"><span className="marke"><Marke /></span><h1>OneGood</h1>
        <div className="kopf__rolle"><Rad e="rolle" name="Stempel" wert={e.rolle} wahl={[['geben', 'Ausgeben'], ['sammeln', 'Sammeln']]} setze={(rolle) => setE({ ...e, rolle })} /></div>
        <div className="kopf__tun"><button type="button" className="rund" data-e="hilfe" aria-label="So geht’s: Hilfe" onClick={() => { tonWecken(); setAuf({ was: 'hilfe' }); }}><Icon n="frage" /></button><button type="button" className="rund" data-e="mehr" aria-label="Einstellungen" onClick={() => setAuf({ was: 'mehr' })}><Icon n="rad" /></button></div></header>
      {e.rolle === 'sammeln' ? <Sammeln sammlung={inhalt.sammlung} sammle={sammle} uhr={uhr} link={link} linkWeg={linkWeg} scan={scan} scanWeg={scanWeg} kasse={kasse} /> : zeig.length === 0 ? (
        <main className="start">
          <button type="button" className="start__karte griff" onClick={() => setAuf({ was: 'neu' })} aria-label="Erste Karte anlegen"><Stempelkarte v={{ name: 'Du hast einen gut', symbol: 'stern', farbe: 'koralle' }} n={5} punkte={[0, 1, 2, 3].map((i) => ({ id: 'start', i }))} praemie="Such dir was aus" /></button>
          <p className="start__satz">Stempeln, freuen, einlösen.</p>
          <button type="button" className="los" onClick={() => setAuf({ was: 'neu' })}>Erste Karte anlegen</button>
          <button type="button" className="knopf" onClick={() => { tonWecken(); setAuf({ was: 'hilfe' }); }}><Icon n="spiel" g={20} />So geht’s</button>
          <button type="button" className="knopf" onClick={() => setE({ ...e, rolle: 'sammeln' })}>Ich möchte Stempel sammeln</button>
          <p className="hinweis">Ohne Konto und ohne Internet. Alles bleibt auf diesem Gerät.</p>
        </main>
      ) : (
        <main className="heim">
          <div className="heim__leiste">{namen.length > 1 && <Rad e="werfilter" name="Karten von" wert={namen.includes(wer) ? wer : 'alle'} setze={setWer} wahl={[['alle', 'allen'], ...namen.map((x): [string, string] => [x, x])]} />}
            <div className="dock"><div className="leiste leiste--kasse" role="group" aria-label="Mit dem Handy des Sammlers"><button type="button" data-e="scannen" onClick={() => setAuf({ was: 'kasse' })}><Icon n="scan" g={20} />Scannen</button><button type="button" data-e="selbst" onClick={() => setAuf({ was: 'selbst' })}><Icon n="qr" g={20} />Stempel geben</button>{B.aktive(inhalt.buch).length > 1 && <button type="button" data-e="abgleich" onClick={() => setAuf({ was: 'geraete' })}><Icon n="abgleich" g={20} />Abgleich</button>}</div>
            <button type="button" className="los los--neu" data-e="neu" onClick={() => setAuf({ was: 'neu' })}><Icon n="plus" />Neue Karte</button></div></div>
          {da.length ? stapel(da) : <p className="hinweis hinweis--mitte">Hier liegt gerade keine Karte.</p>}
          {inhalt.buch.veraltet && <p className="fehler" role="alert">Diese Karten kommen aus einer Sicherung. Bitte einmal mit einem anderen Gerät abgleichen, erst dann geht das Einlösen wieder.</p>}
          {weg.length > 0 && <details className="weg"><summary>Weggelegt ({weg.length})</summary>{stapel(weg)}<div className="weg__liste">{weg.map((z) => <button type="button" key={z.k.id} className="knopf knopf--rot" onClick={() => setAuf({ was: 'loeschen', id: z.k.id })}><Icon n="eimer" g={20} />{z.v.name}{z.k.sammler[0]?.name ? `, ${z.k.sammler[0].name}` : ''}, {new Date(z.k.angelegt).toLocaleDateString('de-DE')} löschen</button>)}</div></details>}
        </main>
      )}
      {tour && <Rundgang rolle={tourRolle} ende={() => void tourEnde()} />}
      {auf?.was === 'neu' && <Editor namen={namen} zu={() => setAuf(null)} fertig={async (v, w, ort) => {
        let erste = '';
        await tue(async (b, s) => { const vv = { ...v, ausgeber: b.ausgeber.id }; for (const x of w.length ? w : ['']) { const [n, k] = await B.karteAnlegen(b, s, vv, x ? [{ id: nummer(6), name: x }] : [], Date.now()); b = n; erste ||= k.id; if (ort === 'handy') merkeGeteilt(k.id); } return b; });
        setAuf(w.length > 1 ? null : ort === 'papier' ? { was: 'drucken', id: erste } : { was: 'karte', id: erste, einladen: ort === 'handy' });
      }} />}
      {auf?.was === 'hilfe' && <Hilfe zu={() => setAuf(null)} rundgang={() => void rundgang()} los={() => { setE({ ...e, rolle: 'geben' }); setAuf({ was: 'neu' }); }} />}
      {auf?.was === 'mehr' && <Mehr inhalt={inhalt} e={e} setze={(x: Einstellungen) => setE(x)} zu={() => setAuf(null)} neu={(i) => void nimm(i)} umbenennen={(name) => tue((b, s) => G.umbenennen(b, s, name, Date.now()))} geraete={() => setAuf({ was: 'geraete' })} />}
      {auf?.was === 'geraete' && <Geraete buch={inhalt.buch} ich={inhalt.schluessel.id} tue={tue} start={auf.start} zu={() => setAuf(null)} />}
      {auf?.was === 'kasse' && <Kasse kasse={kasse} zu={() => setAuf(null)} sammeln={(t) => { setAuf(null); setLink(t); setE((x) => ({ ...x, rolle: 'sammeln' })); }} />}
      {auf?.was === 'selbst' && <Selbstscan vorlagen={inhalt.buch.vorlagen} zu={() => setAuf(null)} />}
      {auf?.was === 'karte' && jetzt && <Blick key={jetzt.k.id} karte={jetzt.k} v={jetzt.v} s={jetzt.s} buch={inhalt.buch} ich={inhalt.schluessel.id} abgleich={(start) => setAuf({ was: 'geraete', start })} tue={tue} zu={() => setAuf(null)} drucken={() => setAuf({ was: 'drucken', id: jetzt.k.id })} aendern={() => setAuf({ was: 'aendern', id: jetzt.k.id })} oeffne={(id, einladen) => setAuf({ was: 'karte', id, einladen })} start={auf.einladen ? 'geben' : ''} bon={auf.bon} naechste={auf.bon && (() => setAuf({ was: 'kasse' }))} />}
      {auf?.was === 'drucken' && jetzt && <Druck karte={jetzt.k.id} v={jetzt.v} s={jetzt.s} wer={inhalt.buch.ausgeber.name} tue={tue} zu={() => setAuf({ was: 'karte', id: jetzt.k.id })} />}
      {auf?.was === 'aendern' && jetzt && <Editor alt={jetzt.v} namen={namen} wer={jetzt.k.sammler[0]?.name} zu={() => setAuf({ was: 'karte', id: jetzt.k.id })} fertig={async (v) => { await tue((b, s) => B.vorlageAendern(b, s, v, Date.now())); setAuf({ was: 'karte', id: jetzt.k.id }); }} />}
      {auf?.was === 'loeschen' && jetzt && <Fenster titel="Karte löschen" klasse="fenster--klein" zu={() => setAuf(null)} kinder={<><p>„{jetzt.v.name}“ mit allen Stempeln endgültig löschen? Das lässt sich nicht rückgängig machen.</p><div className="leiste"><button type="button" onClick={() => setAuf(null)}>Behalten</button><button type="button" className="ist-rot" onClick={() => void tue(async (b) => B.loeschen(b, jetzt.k.id)).then(() => setAuf(null))}>Löschen</button></div></>} />}
    </>
  );
}
kornMalen(); messeBildschirm();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && !__VORSCHAU__ && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => undefined);
