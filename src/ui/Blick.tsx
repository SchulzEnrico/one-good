import { useEffect, useMemo, useRef, useState } from 'react';
import * as B from '../model/buch';
import type { Schluessel } from '../model/krypto';
import { alle, besteAktion, hauptpraemie } from '../model/regeln';
import type { Stand } from '../model/stand';
import type { Karte, Stempelbuch, Vorlage } from '../model/types';
import { Bild, FARBEN, Handstempel, Icon, farbStil, farbe } from './deko';
import type { Ansicht as GeraeteAnsicht } from './Geraete';
import { Geben, istGeteilt } from './Zeigen';
import { fanfare, konfetti, ruhig, schlag, tonWecken, wumms } from './freude';
import { Stempelkarte, type Punkt } from './Stempelkarte';
import { Fenster, datum, fehlerText, useMeldung } from './teile';

export type Tue = (f: (b: Stempelbuch, s: Schluessel) => Promise<Stempelbuch>) => Promise<void>;
export const punkteVon = (s: Stand): Punkt[] => s.zeilen.filter((z) => z.zaehlt && z.b.art === 'stempel').flatMap((z) => Array.from({ length: Math.min(z.b.n, 200) }, (_, i) => ({ id: z.b.id, i })));
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
const GRUENDE = ['Vertippt', 'Doch nicht erledigt', 'Zurückgegeben'];

/** Eine Karte groß: Aufgabe antippen, der Stempel fliegt los. */
export function Blick({ karte, v, s, buch, ich, abgleich, tue, zu, drucken, aendern, oeffne, start = '', bon, naechste }: { karte: Karte; v: Vorlage; s: Stand; buch: Stempelbuch; /** Nummer dieses Geräts */ ich: string; abgleich: (start: GeraeteAnsicht) => void; tue: Tue; zu: () => void; drucken: () => void; aendern: () => void; oeffne: (id: string, einladen: boolean) => void; start?: '' | 'geben'; /** Gerade an der Kasse gescannt */ bon?: B.Kassenbon; naechste?: () => void }) {
  const feld = useRef<HTMLDivElement>(null);
  const griff = useRef<HTMLDivElement>(null);
  const tasten = useRef<HTMLDivElement>(null);
  const alleP = useMemo(() => punkteVon(s), [s]);
  const [sicht, setSicht] = useState(alleP.length);
  const [neuAb, setNeuAb] = useState(Infinity);
  const [arbeitet, setArbeitet] = useState(false);
  const [frage, setFrage] = useState<'' | 'einloesen' | 'zurueck' | 'stelle'>('');
  const [zeige, setZeige] = useState(start);
  const [verlauf, setVerlauf] = useState(false);
  const [meldung, melde] = useMeldung();
  const beschaeftigt = useRef(false);
  const lebt = useRef(true);
  const neueste = useRef(0);
  neueste.current = alleP.length;
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  // Änderungen aus einem anderen Fenster sofort zeigen, nur nicht mitten im Stempeln
  useEffect(() => { if (!beschaeftigt.current) setSicht(alleP.length); }, [alleP.length]);
  const wer = karte.sammler.map((x) => x.name).filter(Boolean).join(' · ') || (karte.sammler[0]?.pub ? `Karte ${karte.id.slice(0, 4)}` : '');
  const auf = alle(s.regeln, 'aufgabe');
  const aktion = besteAktion(s.regeln, Date.now());
  const letzter = s.zeilen.filter((z) => z.b.art === 'stempel' && z.zaehlt).at(-1)?.b;
  const f = farbe(v.farbe);
  const andere = B.aktive(buch).filter((g) => g.id !== ich), hier = s.einloeser === ich;
  const nameVon = (id: string) => buch.ausgeber.geraete.find((g) => g.id === id)?.name ?? 'einem anderen Gerät';
  const weitergeben = async (an: string) => { try { await tue(async (b, k) => (await B.weitergeben(b, k, karte.id, an, Date.now()))[0]); abgleich({ z: 'zeigen', an }); } catch (e) { melde(fehlerText(e)); } };
  const zeigP = alleP.slice(0, sicht);

  const hieb = async (platz: number) => {
    const g = griff.current, z = feld.current?.querySelector<HTMLElement>(`[data-feld="${Math.min(platz, s.ziel - 1)}"]`), k = feld.current?.querySelector<HTMLElement>('.karte');
    if (g && z && !ruhig()) {
      const a = g.getBoundingClientRect(), b = z.getBoundingClientRect();
      const x = b.left + b.width / 2 - (a.left + a.width / 2), y = b.top + b.height / 2 - a.bottom + a.height * 0.04;
      const gr = Math.min(1.15, Math.max(0.62, (b.width * 1.25) / a.width));
      g.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y - 74}px) rotate(-9deg) scale(${gr * 1.12})`, offset: 0.55, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: `translate(${x}px,${y}px) scale(${gr})`, offset: 0.78 }, { transform: `translate(${x}px,${y}px) scale(${gr * 1.05},${gr * 0.9})`, offset: 0.86 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,0,.2,1)' });
      await warte(560 * 0.78);
    }
    if (!lebt.current) return;
    schlag(platz, s.ziel);
    setNeuAb(platz); setSicht(platz + 1);
    if (!ruhig()) k?.animate([{ transform: 'none' }, { transform: `translateY(7px) rotate(${platz % 2 ? 0.9 : -0.9}deg) scale(.985)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  };
  // Liegt die Karte auch auf einem anderen Handy, folgt auf jede Buchung gleich der Code dafür
  const nachGeben = (ms: number) => void warte(ruhig() ? 200 : ms).then(() => { if (lebt.current && !beschaeftigt.current) setZeige('geben'); });
  const stempeln = async (a: { name: string; punkte: number }) => {
    if (beschaeftigt.current) return;
    beschaeftigt.current = true; setArbeitet(true); setFrage(''); tonWecken();
    const vorher = alleP.length;
    try {
      let n = 0;
      await tue(async (b, k) => { const [neu, x] = await B.stempeln(b, k, karte.id, a, Date.now()); n = x.n; return neu; });
      for (let i = 0; i < n && vorher + i < s.ziel; i++) { await hieb(vorher + i); await warte(ruhig() ? 60 : i < n - 1 ? 170 : 0); }
      setSicht(neueste.current);
      if (vorher < s.ziel && vorher + n >= s.ziel && lebt.current) { await warte(140); fanfare(); if (feld.current) konfetti(feld.current, [f.papier, f.tinte, ...Object.values(FARBEN).slice(0, 5).map((x) => x.papier)]); }
    } catch (e) { melde(fehlerText(e)); setSicht(neueste.current); }
    beschaeftigt.current = false; setArbeitet(false); setSicht(neueste.current); // Stempel aus einem zweiten Fenster nachziehen
    if (!bon?.papier && (bon || s.pubs.length || istGeteilt(karte.id))) nachGeben(900);
  };
  const einloesen = async () => {
    const p = s.bereit.at(-1);
    if (!p || beschaeftigt.current) return;
    beschaeftigt.current = true; setArbeitet(true); tonWecken();
    try { await tue(async (b, k) => (await B.einloesen(b, k, karte.id, p.ab, Date.now()))[0]); setFrage(''); await warte(ruhig() ? 0 : 230); wumms(); if (feld.current) konfetti(feld.current, [f.papier, f.tinte, '#fff']); } catch (e) { melde(fehlerText(e)); }
    beschaeftigt.current = false; setArbeitet(false);
  };
  const zurueck = async (grund: string) => {
    if (!letzter) return;
    try { await tue((b, k) => B.zuruecknehmen(b, k, karte.id, letzter.id, grund, Date.now())); setFrage(''); melde('Stempel zurückgenommen'); } catch (e) { melde(fehlerText(e)); }
  };
  const neueRunde = async () => {
    let id = '';
    try { await tue(async (b, k) => { const [neu, x] = await B.karteAnlegen(b, k, b.vorlagen.find((y) => y.id === v.id) ?? v, karte.sammler.map(({ pub: _, ...x }) => x), Date.now(), Math.max(0, s.punkte - s.ziel)); id = x.id; return B.ablegen(neu, k, karte.id, true, Date.now()); }); oeffne(id, s.pubs.length > 0); } catch (e) { melde(fehlerText(e)); }
  };
  const zeileBon = bon && <p className="bon" role="status">{[bon.papier && 'Gedruckte Karte erkannt.', bon.neu && 'Handy verbunden.', bon.gebucht > 0 && `${bon.gebucht} Stempel aus dem Selbstscan gebucht.`, bon.mit > 0 && `${bon.mit === 1 ? 'Eine Buchung' : `${bon.mit} Buchungen`} von anderen Geräten mitgebracht.`, bon.nein.length > 0 && `${bon.nein.length === 1 ? 'Ein Code zählt' : `${bon.nein.length} Codes zählen`} nicht: ${bon.nein[0].grund}`].filter(Boolean).join(' ')}</p>;
  const gehtNoch = !s.voll && !s.abgelaufen && !s.abgeschlossen && !s.neuereApp;
  return (
    <Fenster titel={wer || v.name} zu={zu} klasse="fenster--blick" kinder={
      <div className={`blick${zeige ? ' blick--code' : ''}`} style={farbStil(v.farbe)}>
        <div className="blick__karte" data-e="kartegross" ref={feld}><Stempelkarte v={v} n={s.ziel} punkte={zeigP} neuAb={neuAb} praemie={hauptpraemie(s.regeln)} wer={wer} fertig={s.abgeschlossen} bis={s.bis} abgelaufen={s.abgelaufen} /></div>
        {zeige ? <div className="blick__tun">{zeileBon}
          <div data-e="geben"><Geben karte={karte.id} titel={v.name} s={s} nein={bon?.nein.map((x) => x.id)} tue={tue} /></div>
          <div className="leiste"><button type="button" data-e="zurkarte" onClick={() => setZeige('')}>Zur Karte</button>{naechste ? <button type="button" className="ist-haupt" onClick={naechste}><Icon n="scan" g={20} />Nächster</button> : <button type="button" className="ist-haupt" onClick={zu}>Fertig</button>}</div>
        </div> : <div className="blick__tun">{zeileBon}
          <p className="sr" role="status">{arbeitet ? '' : `${Math.min(s.punkte, s.ziel)} von ${s.ziel} Stempeln`}</p>
          <div className="buehne">
            {gehtNoch || arbeitet ? <><div className="stempelplatz" data-e="handstempel" aria-hidden="true" onClick={() => { if (auf.length === 1) void stempeln(auf[0]); else if (!ruhig()) tasten.current?.querySelectorAll('button').forEach((x, i) => x.animate([{ transform: 'none' }, { transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 320, delay: i * 90 })); }}><div className="stempel" ref={griff}><Handstempel s={v.symbol} /></div><i className="kissen" /></div><p className="buehne__text">{aktion ? <b className="aktion">{aktion.name}!</b> : auf.length > 1 ? 'Tippe an, was geschafft ist.' : 'Geschafft? Dann drauf damit!'}</p></>
              : s.abgeschlossen ? <p className="jubel"><b>Erledigt.</b>{hauptpraemie(s.regeln)} ist eingelöst.{!bon?.papier && (s.pubs.length > 0 || istGeteilt(karte.id)) && <span className="jubel__klein">Auf dem anderen Handy „Hab ich bekommen“ antippen. Fehlt dort noch der letzte Stempel, hier „Aufs Handy“ wählen.</span>}</p>
              : s.abgelaufen ? <p className="jubel"><b>Zu spät.</b>Diese Karte war bis {datum(s.bis, true)} gültig.</p>
              : s.neuereApp ? <p className="jubel"><b>Bitte aktualisieren.</b>Diese Karte braucht eine neuere Fassung von OneGood.</p>
              : <p className="jubel"><b>Du hast einen gut!</b>{hauptpraemie(s.regeln)}</p>}
          </div>
          <p className="meldung" role="status">{meldung}</p>
          {frage === 'einloesen' ? <div className="frage"><p>Prämie jetzt übergeben? Die Karte ist danach ungültig.</p><div className="leiste"><button type="button" autoFocus onClick={() => setFrage('')}>Noch nicht</button><button type="button" className="ist-haupt" data-e="einloesenja" onClick={() => void einloesen()}>Ja, einlösen</button></div></div>
            : frage === 'zurueck' ? <div className="frage"><p>Warum zurücknehmen? ({String(letzter?.daten?.was ?? 'letzter Stempel')}, {letzter?.n})</p><div className="wahl">{GRUENDE.map((g) => <button type="button" key={g} onClick={() => void zurueck(g)}>{g}</button>)}<button type="button" onClick={() => setFrage('')}>Abbrechen</button></div></div>
            : frage === 'stelle' ? <div className="frage">{hier ? <><p>Diese Karte wird auf diesem Gerät eingelöst. An welches Gerät weitergeben? Danach geht es nur noch dort.</p><div className="wahl">{andere.map((g) => <button type="button" key={g.id} onClick={() => void weitergeben(g.id)}>{g.name}</button>)}<button type="button" onClick={() => setFrage('')}>Abbrechen</button></div></> : <><p>Diese Karte wird bei „{nameVon(s.einloeser)}“ eingelöst. Soll es hier gehen? Dann dort dieselbe Karte öffnen, „Einlösestelle“ antippen, dieses Gerät wählen und hier den Code scannen.</p><div className="leiste"><button type="button" onClick={() => setFrage('')}>Abbrechen</button><button type="button" className="ist-haupt" onClick={() => abgleich({ z: 'scannen' })}><Icon n="scan" g={20} />Code scannen</button></div></>}</div>
            : s.abgeschlossen ? <button type="button" className="los" data-e="neuerunde" onClick={() => void neueRunde()}>Neue Runde{s.punkte > s.ziel ? ` mit ${s.punkte - s.ziel} Stempel Vorsprung` : ''}</button>
            : s.voll && !arbeitet && s.bereit.length > 0 && !hier ? <p className="hinweis hinweis--mitte hinweis--eng">Einlösen bei: <b>{nameVon(s.einloeser)}</b></p>
            : s.voll && !arbeitet && s.bereit.length > 0 ? <button type="button" className="los los--jubel" data-e="einloesen" onClick={() => setFrage('einloesen')}>Einlösen</button>
            : (gehtNoch || arbeitet) && <div className="tasten" ref={tasten}>{auf.map((a) => <button type="button" key={a.id} data-e="aufgabe" aria-disabled={arbeitet} onClick={() => void stempeln(a)}><span>{a.name}</span><b aria-label={`${a.punkte * (aktion?.faktor ?? 1)} Stempel`}>{a.punkte * (aktion?.faktor ?? 1)}<Bild s={v.symbol} /></b></button>)}</div>}
          <div className="leiste leiste--handy"><button type="button" data-e="handy" disabled={arbeitet} onClick={() => setZeige('geben')}><Icon n="handy" g={20} />Aufs Handy</button>{!naechste && !s.abgeschlossen && <button type="button" data-e="drucken" disabled={arbeitet} onClick={drucken}><Icon n="drucker" g={20} />Drucken</button>}{andere.length > 0 && !s.abgeschlossen && <button type="button" data-e="stelle" disabled={arbeitet} aria-expanded={frage === 'stelle'} onClick={() => setFrage(frage === 'stelle' ? '' : 'stelle')}><Icon n="stelle" g={20} />Einlösestelle</button>}{naechste && <button type="button" disabled={arbeitet} onClick={naechste}><Icon n="scan" g={20} />Nächster</button>}</div>
          <div className="leiste leiste--neben">
            <button type="button" data-e="zurueck" disabled={!letzter || !!s.eingeloest.length || arbeitet} onClick={() => setFrage('zurueck')}><Icon n="zurueck" g={20} />Zurücknehmen</button>
            <button type="button" data-e="verlauf" aria-expanded={verlauf} onClick={() => setVerlauf(!verlauf)}><Icon n="liste" g={20} />Verlauf</button>
            <button type="button" data-e="aendern" onClick={aendern}><Icon n="stift" g={20} />Ändern</button>
            <button type="button" data-e="weglegen" onClick={() => void tue((b, k) => B.ablegen(b, k, karte.id, !s.abgelegt, Date.now())).then(zu, (e) => melde(fehlerText(e)))}><Icon n="kiste" g={20} />{s.abgelegt ? 'Zurückholen' : 'Weglegen'}</button>
          </div>
          {verlauf && <ol className="verlauf">{[...s.zeilen].reverse().filter((z) => z.b.art !== 'ablage').map((z) => <li key={z.b.sig} className={z.zaehlt ? '' : 'ist-aus'}><time>{datum(z.b.am, true)}</time><span>{({ stempel: String(z.b.daten?.was ?? 'Stempel'), zurueck: `Zurückgenommen: ${String(z.b.daten?.grund ?? '')}`, einloesen: `Eingelöst: ${String(z.b.daten?.praemie ?? '')}`, regel: z.b.daten?.frei ? 'Regeln geändert' : 'Regeln verbessert', weitergabe: `Einlösestelle ist jetzt „${nameVon(String(z.b.daten?.an))}“`, sperren: 'Gesperrt', druck: 'Code zum Drucken gemacht', verbinden: z.b.daten?.pub ? 'Mit einem Handy verbunden' : 'Handy getrennt' } as Record<string, string>)[z.b.art] ?? z.b.art}{buch.ausgeber.geraete.length > 1 ? `, ${nameVon(z.b.geraet)}` : ''}{z.grund ? ` (${z.grund})` : ''}</span><b>{z.b.art === 'stempel' ? `+${z.b.n}` : ''}</b></li>)}{!s.zeilen.length && <li><span>Noch kein Stempel.</span></li>}</ol>}
        </div>}
      </div>} />
  );
}
