/** Die Seite des Sammlers (F-30): alle Karten, ein Scanner für alles, der wechselnde Karten-Code. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { lies, type KartenCode, type PapierCode } from '../model/nachricht';
import { alle } from '../model/regeln';
import { annehmen, ansicht, bekommen, neueRunde, wegwerfen, zeigeCode, type Fund, type SammelKarte, type Sammlung } from '../model/sammlung';
import { Bild, FARBEN, Icon, farbStil, farbe } from './deko';
import { fanfare, konfetti, ruhig, schlag, tonWecken, wumms } from './freude';
import { alsApp, apfel } from './Installieren';
import { Scanner } from './Scanner';
import { Stempelkarte } from './Stempelkarte';
import { Marke } from './marke';
import { Fenster, datum, fehlerText } from './teile';
import { leereAdresse } from './adresse';
import { QrFolge, alsText, useCode } from './Zeigen';

export type Sammle = (f: (s: Sammlung) => Promise<Sammlung> | Sammlung) => Promise<void>;
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
const punkte = (k: SammelKarte, n: number) => Array.from({ length: Math.min(n, 200) }, (_, i) => ({ id: k.id, i }));
const wo = (k: SammelKarte) => (k.wo ? `${k.name}, ${k.wo}` : k.name);

export function Sammeln({ sammlung, sammle, uhr, link, linkWeg, scan, scanWeg, kasse }: { /** F-71: gleich mit dem Scanner beginnen */ scan: boolean; scanWeg: () => void; /** Karten-Code gescannt: Dann ist dieses Handy gerade die Kasse */ kasse: (c: KartenCode | PapierCode) => Promise<void>; sammlung: Sammlung; sammle: Sammle; uhr: number; /** Inhalt eines geöffneten Links */ link: string; linkWeg: () => void }) {
  const [auf, setAuf] = useState<{ was: 'scan' } | { was: 'karte'; fund: Fund } | null>(null);
  const [fehler, setFehler] = useState('');
  const nimm = useCallback(async (t: string) => {
    let fund!: Fund;
    const m = lies(t);
    if (m.t === 'p') leereAdresse();
    if (m.t === 'k' || m.t === 'p') return kasse(m.x);
    await sammle(async (s) => { const [n, f] = await annehmen(s, m, Date.now()); fund = f; return n; });
    setFehler(''); setAuf({ was: 'karte', fund });
  }, [sammle, kasse]);
  // F-69: Ein Link öffnet die Karte sofort, auf dem iPhone in Safari. Er bringt immer den ganzen Stand mit
  const oeffne = useCallback((t: string) => { setFehler(''); nimm(t).then(() => navigator.storage?.persist?.()).catch((e) => { leereAdresse(); setAuf(null); setFehler(fehlerText(e)); }); }, [nimm]);
  useEffect(() => { if (link) { linkWeg(); oeffne(link); } }, [link, linkWeg, oeffne]);
  useEffect(() => { if (scan) { scanWeg(); setAuf((x) => x ?? { was: 'scan' }); } }, [scan, scanWeg]);
  const einfuegen = async () => {
    tonWecken(); setFehler('');
    let t = '';
    try { t = await navigator.clipboard.readText(); } catch { setFehler('Einfügen ist hier nicht erlaubt. Unter „Scannen“ › „Geht nicht mit der Kamera?“ kannst du den Link eintragen.'); return; }
    if (t.trim()) oeffne(t); else setFehler('Es ist noch nichts kopiert. Zuerst den Link in der Nachricht kopieren.');
  };
  const zeig = sammlung.karten.map((k) => ({ k, a: ansicht(k, uhr) }));
  const rang = (a: ReturnType<typeof ansicht>) => (a.fertig || a.abgelaufen ? 2 : a.voll ? 0 : 1);
  const da = zeig.filter((z) => rang(z.a) < 2).sort((x, y) => rang(x.a) - rang(y.a) || y.k.angelegt - x.k.angelegt), alt = zeig.filter((z) => rang(z.a) === 2);
  const offen = auf?.was === 'karte' ? sammlung.karten.find((k) => k.id === auf.fund.id) : undefined;
  // Kein eigener Baustein: siehe main.tsx
  const liste = (l: typeof zeig) => <ul className="stapel">{l.map(({ k, a }) => <li key={k.id} className={a.voll && rang(a) === 0 ? 'ist-voll' : ''}><button type="button" className="griff" data-e="skarte" aria-label={`${k.titel} von ${k.name}: ${Math.min(a.punkte, a.ziel)} von ${a.ziel} Stempeln. Öffnen`} onClick={() => setAuf({ was: 'karte', fund: { id: k.id, was: 'da', vorher: a.punkte } })}><Stempelkarte v={{ name: k.titel, symbol: k.symbol, farbe: k.farbe }} n={a.ziel} punkte={punkte(k, a.punkte)} praemie={a.praemie} wer={k.name} fertig={a.fertig} abgelaufen={a.abgelaufen} bis={a.bis} /><span className="griff__wo">{a.fertig ? `Eingelöst am ${datum(a.fertig.am)}` : `Einlösen bei: ${wo(k)}`}</span></button></li>)}</ul>;
  return (
    <>
      <main className={zeig.length ? 'heim' : 'start'}>
        {!zeig.length && <><span className="marke marke--gross"><Marke /></span><p className="start__satz">Hol dir deine erste Karte.</p></>}
        <div className={zeig.length ? 'dock dock--scan' : 'start__scan'}><button type="button" className="los los--scan" data-e="sscannen" onClick={() => { tonWecken(); setAuf({ was: 'scan' }); }}><Icon n="scan" g={26} />Scannen</button><button type="button" className="knopf" data-e="einfuegen" onClick={() => void einfuegen()}><Icon n="einfuegen" g={20} />Link einfügen</button></div>
        <p className="fehler" role="alert">{fehler}</p>
        {!zeig.length && <p className="hinweis">Scanne den Code, den man dir zeigt, oder tippe auf den Link in deiner Nachricht. Ein Name wird nicht verlangt.</p>}
        {apfel() && alsApp() && <p className="hinweis hinweis--mitte hinweis--eng hinweis--luft">Mit „Scannen“ kommen Karten und Stempel in diese App. Links aus Nachrichten öffnen sich in Safari.</p>}
        {da.length > 0 && liste(da)}
        {alt.length > 0 && <details className="weg" open={!da.length}><summary>Eingelöst und abgelaufen ({alt.length})</summary>{liste(alt)}</details>}
      </main>
      {auf?.was === 'scan' && <Fenster titel="Scannen" zu={() => setAuf(null)} klasse="fenster--schmal" kinder={<Scanner hinweis="Karte oder Stempel: OneGood erkennt es von selbst." fund={nimm} />} />}
      {auf?.was === 'karte' && offen && <Karte key={`${offen.id} ${offen.stand.am} ${offen.codes.length}`} k={offen} fund={auf.fund} uhr={uhr} sammle={sammle} zu={() => { leereAdresse(); setAuf(null); }} scannen={() => { leereAdresse(); tonWecken(); setAuf({ was: 'scan' }); }} oeffne={(id) => setAuf({ was: 'karte', fund: { id, was: 'neu', vorher: 0 } })} />}
    </>
  );
}

function Karte({ k, fund, uhr, sammle, zu, scannen, oeffne }: { k: SammelKarte; fund: Fund; uhr: number; sammle: Sammle; zu: () => void; scannen: () => void; oeffne: (id: string) => void }) {
  const a = ansicht(k, uhr);
  const feld = useRef<HTMLDivElement>(null);
  const [sicht, setSicht] = useState(Math.min(fund.vorher, a.punkte));
  const [neuAb, setNeuAb] = useState(Infinity);
  const [schluss, setSchluss] = useState(!(a.fertig && fund.was === 'quittung'));
  const [frage, setFrage] = useState(false);
  const [fehler, setFehler] = useState('');
  useEffect(() => {
    let lebt = true;
    void (async () => {
      const f = farbe(k.farbe), farben = [f.papier, f.tinte, ...Object.values(FARBEN).slice(0, 5).map((x) => x.papier)];
      const von = Math.min(fund.vorher, a.punkte), bis = Math.min(a.punkte, a.ziel);
      if (von < bis) await warte(ruhig() ? 0 : 450);
      for (let i = von; i < bis && lebt; i++) {
        schlag(i, a.ziel); setNeuAb(i); setSicht(i + 1);
        if (!ruhig()) feld.current?.querySelector('.karte')?.animate([{ transform: 'none' }, { transform: `translateY(7px) rotate(${i % 2 ? 0.9 : -0.9}deg) scale(.985)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
        await warte(ruhig() ? 40 : 210);
      }
      if (!lebt) return;
      setSicht(a.punkte);
      if (!schluss) { await warte(ruhig() ? 0 : 350); if (!lebt) return; setSchluss(true); await warte(ruhig() ? 0 : 230); wumms(); if (lebt && feld.current) konfetti(feld.current, farben); }
      else if (von < a.ziel && a.voll && fund.was !== 'da') { await warte(140); fanfare(); if (lebt && feld.current) konfetti(feld.current, farben); }
    })();
    return () => { lebt = false; };
    // eslint-disable-next-line
  }, []);
  const abschliessen = async () => {
    tonWecken(); setFehler('');
    try { await sammle((s) => bekommen(s, k.id, true, Date.now())); await warte(ruhig() ? 0 : 230); wumms(); const f = farbe(k.farbe); if (feld.current) konfetti(feld.current, [f.papier, f.tinte, '#fff']); } catch (e) { setFehler(fehlerText(e)); }
  };
  const gilt = !a.fertig && !a.abgelaufen;
  const [code, codeFehler] = useCode(async () => (gilt ? alsText({ t: 'k', x: await zeigeCode(k, Date.now()) }) : ''), gilt, 15_000);
  const auf = alle(k.regeln, 'aufgabe');
  return (
    <Fenster titel={k.titel} zu={zu} klasse="fenster--blick" fuss={gilt && a.voll ? <div className="fuss--schluss"><button type="button" className="los" data-e="bekommen" onClick={() => void abschliessen()}><Bild s="haken" />Hab ich bekommen</button><p className="fuss__text">Erst antippen, wenn du deine Prämie hast.</p></div> : undefined} kinder={<div className={`blick${gilt && a.voll ? ' blick--voll' : ''}${!gilt ? '' : code.length > 500 ? ' blick--code' : ' blick--zeigen'}`} style={farbStil(k.farbe)}>
      <div className="blick__karte" data-e="skartegross" ref={feld}><Stempelkarte v={{ name: k.titel, symbol: k.symbol, farbe: k.farbe }} n={a.ziel} punkte={punkte(k, sicht)} neuAb={neuAb} praemie={a.praemie} wer={k.name} fertig={schluss ? a.fertig : undefined} abgelaufen={a.abgelaufen} bis={a.bis} />
        {gilt && <p className="hinweis hinweis--mitte hinweis--eng">Einlösen bei: <b>{wo(k)}</b></p>}
        {a.vorgemerkt > 0 && gilt && <p className="hinweis hinweis--mitte hinweis--eng">{a.vorgemerkt === 1 ? 'Ein Stempel wird' : `${a.vorgemerkt} Stempel werden`} beim Einlösen geprüft.</p>}
        {k.abgelehnt && <p className="hinweis hinweis--mitte hinweis--eng">{k.abgelehnt === 1 ? 'Ein Code war' : `${k.abgelehnt} Codes waren`} schon benutzt oder gehört zu einer anderen Karte.</p>}
      </div>
      <div className="blick__tun">
        <p className="sr" role="status">{Math.min(a.punkte, a.ziel)} von {a.ziel} Stempeln</p>
        {a.fertig ? <p className="jubel" style={{ visibility: schluss ? undefined : 'hidden' }}><b>Eingelöst!</b>{a.praemie}</p> : a.abgelaufen ? <p className="jubel"><b>Zu spät.</b>Diese Karte war bis {datum(a.bis, true)} gültig.</p> : <>
          {a.voll && <p className="jubel"><b>Du hast einen gut!</b></p>}
          {!a.voll && <h3 className="qr__titel">Dein Karten-Code</h3>}
          {codeFehler ? <p className="fehler">{codeFehler}</p> : code && <div data-e="kartencode"><QrFolge text={code} name="Dein Karten-Code" hinweis="Zeig ihn zum Einlösen. Er wechselt von selbst, ein Bildschirmfoto nützt niemandem." /></div>}
          {a.voll ? <button type="button" className="knopf knopf--still knopf--mitte" data-e="stempelholen" onClick={scannen}><Icon n="scan" g={20} />Stempel scannen</button>
            : <button type="button" className="los" data-e="stempelholen" onClick={scannen}><Icon n="scan" g={24} />Stempel scannen</button>}</>}
        {!gilt && k.geholt && <button type="button" className="los" onClick={() => { let id = ''; void sammle(async (s) => { const [n, x] = await neueRunde(s, k.id, Date.now()); id = x; return n; }).then(() => oeffne(id), (e) => setFehler(fehlerText(e))); }}>Neue Runde</button>}
        {!gilt && !k.geholt && <button type="button" className="los" onClick={scannen}><Icon n="scan" g={24} />Nächste Karte scannen</button>}
        {!!k.selbst && a.fertig && <button type="button" className="knopf knopf--still knopf--mitte" onClick={() => { setFehler(''); void sammle((s) => bekommen(s, k.id, false, Date.now())).catch((e) => setFehler(fehlerText(e))); }}><Icon n="zurueck" g={20} />Doch nicht bekommen</button>}
        <p className="fehler" role="alert">{fehler}</p>
        {gilt && auf.length > 0 && <section className="dafuer" data-e="dafuer"><h3>Dafür gibt es Stempel</h3><ul>{auf.map((x) => <li key={x.id}><span>{x.name}</span><b>{x.punkte}</b></li>)}</ul></section>}
        {frage ? <div className="frage"><p>{gilt ? 'Karte mit allen Stempeln von diesem Handy löschen?' : 'Karte von diesem Handy löschen?'} Das lässt sich nicht rückgängig machen.</p><div className="leiste"><button type="button" autoFocus onClick={() => setFrage(false)}>Behalten</button><button type="button" className="ist-rot" onClick={() => void sammle((s) => wegwerfen(s, k.id)).then(zu, (e) => setFehler(fehlerText(e)))}>Löschen</button></div></div>
          : <button type="button" className="knopf knopf--rot knopf--luft knopf--mitte" data-e="sloeschen" onClick={() => setFrage(true)}><Icon n="eimer" g={20} />Karte löschen</button>}
      </div>
    </div>} />
  );
}
