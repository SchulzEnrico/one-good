/**
 * „So geht’s“ (F-47): zwei Handys wie an der Werkbank, darauf kleine Trickfilme aus den echten Bauteilen der App.
 * Für Kinder gemacht: ein Bild, ein kurzer Satz, eine Hand, die zeigt, wohin man tippt..
 * Nichts davon berührt echte Karten.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { qrPath } from '../model/qr';
import { Bild, FARBEN, Geschenk, Handstempel, Icon, farbStil, farbe } from './deko';
import { fanfare, konfetti, ruhig, schlag, tonIstAn, tonWecken, wumms } from './freude';
import { bereite, merkeHoeren, redet, sprich, still, willHoeren } from './stimme';
import { Stempelkarte } from './Stempelkarte';
import { Fenster } from './teile';

interface Schritt { text: string; /** wohin die Hand tippt (data-z) */ hand?: string; /** Platz, auf den der Stempel schlägt */ stempel?: number; ton?: 'fanfare' | 'wumms'; ms?: number }
interface Kapitel { kurz: string; titel: string; zeichen: ReactNode; handys: string[]; schritte: Schritt[]; /** `da`: Die Hand hat getippt, der Stempel ist gelandet */ zeig: (i: number, da: boolean) => ReactNode[] }
const N = 6;
const HAND = 'M14,3V13L17.2,11.31L17.42,11.28C17.71,11.28 17.97,11.4 18.16,11.6L18.9,12.37L14,16.57C13.74,16.84 13.39,17 13,17H6.5C5.73,17 5,16.3 5,15.5V11.14C5,10.53 5.35,10 5.85,9.8L10.79,7.6L12,7.47V3A1,1 0 0,1 13,2A1,1 0 0,1 14,3M5,19H13V22H5V19Z';
const P = (n: number) => Array.from({ length: n }, (_, i) => ({ id: 'hilfe', i }));
const Karte = ({ n, name = 'Zimmer-Profi', bild = 'stern', f = 'flieder', preis = '1 Eis', neu, fertig }: { n: number; name?: string; bild?: string; f?: string; preis?: string; neu?: number; fertig?: boolean }) =>
  <Stempelkarte v={{ name, symbol: bild, farbe: f }} n={N} punkte={P(n)} neuAb={neu} praemie={preis} fertig={fertig ? { am: Date.now() } : undefined} />;
const Code = () => { const { d, n } = useMemo(() => qrPath('https://schulzenrico.github.io/one-good/', 3), []); return <svg className="mini__qr" viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges"><rect width={n} height={n} fill="#fff" /><path d={d} fill="#000" /></svg>; };
const Sucher = ({ sieht }: { sieht: boolean }) => <div className={`mini__sucher${sieht ? ' ist-da' : ''}`}>{sieht && <Code />}<span className="scan__rahmen" /><i /></div>;
const Knopf = ({ z, kinder }: { z?: string; kinder: ReactNode }) => <span className="los" data-z={z}>{kinder}</span>;
const Stempel = ({ s }: { s: string }) => <div className="stempelplatz"><div className="stempel" data-z="stempel"><Handstempel s={s} /></div><i className="kissen" /></div>;
const Aufgabe = ({ s, bild, text }: { s: string; bild: string; text: string }) => <div className="tasten"><span data-z="aufgabe"><Bild s={bild} />{text}<b>1<Bild s={s} /></b></span></div>;
const EIS = { name: 'Eis-Karte', bild: 'ice-cream', f: 'himbeere', preis: '1 Kugel' };

const KAPITEL: Kapitel[] = [
  { kurz: 'Anlegen', titel: 'Eine Karte machen', zeichen: <Icon n="plus" />, handys: ['Mama'],
    schritte: [
      { text: 'Such ein Bild aus.', hand: 'bild' },
      { text: 'Such eine Farbe aus.', hand: 'farbe' },
      { text: 'Wie viele Stempel sollen es sein?', hand: 'mehr' },
      { text: 'Was gibt es, wenn die Karte voll ist?', hand: 'preis' },
      { text: 'Fertig! Das ist deine Karte.', ton: 'fanfare' },
    ],
    zeig: (i, da) => {
      const ab = (n: number) => i > n || (i === n && da);
      const v = { name: ab(0) ? 'Zimmer-Profi' : 'Neue Karte', symbol: ab(0) ? 'stern' : 'haus', farbe: ab(1) ? 'flieder' : 'papier' };
      return [<>
        <div className={i === 4 ? 'mini__auf' : ''}><Stempelkarte v={v} n={ab(2) ? 6 : 5} punkte={[]} praemie={ab(3) ? '1 Eis' : '?'} /></div>
        {i === 0 && <div className="mini__wahl">{['herz', 'pfote', 'stern', 'pizza', 'soccer', 'rocket'].map((s) => <span key={s} data-z={s === 'stern' ? 'bild' : undefined} className={s === 'stern' && da ? 'ist-an' : ''}><Bild s={s} /></span>)}</div>}
        {i === 1 && <div className="mini__wahl">{['koralle', 'zitrone', 'limette', 'himmel', 'flieder', 'himbeere'].map((f) => <span key={f} data-z={f === 'flieder' ? 'farbe' : undefined} className={f === 'flieder' && da ? 'ist-an' : ''} style={{ background: FARBEN[f].papier }} />)}</div>}
        {i === 2 && <div className="mini__zahl"><span><Icon n="minus" /></span><b>{da ? 6 : 5}</b><span data-z="mehr"><Icon n="plus" /></span></div>}
        {i === 3 && <div className="mini__wahl mini__wahl--gross">{['ice-cream', 'movie-open'].map((s) => <span key={s} data-z={s === 'ice-cream' ? 'preis' : undefined} className={s === 'ice-cream' && da ? 'ist-an' : ''}><Bild s={s} /></span>)}</div>}
      </>];
    } },
  { kurz: 'Stempeln', titel: 'Einen Stempel bekommen', zeichen: <Bild s="stern" />, handys: ['Mama'],
    schritte: [
      { text: 'Mia hat ihr Zimmer aufgeräumt.' },
      { text: 'Mama tippt auf „Aufräumen“.', hand: 'aufgabe' },
      { text: 'Zack! Ein Stempel.', stempel: 2 },
      { text: 'Noch 3 Stempel, dann gibt es ein Eis.' },
    ],
    zeig: (i, da) => [i === 0 ? <div className="mini__gross"><Bild s="broom" /><i><Bild s="haken" /></i></div>
      : <><Karte n={i > 2 || (i === 2 && da) ? 3 : 2} neu={2} /><Stempel s="stern" /><Aufgabe s="stern" bild="broom" text="Aufräumen" /></>] },
  { kurz: 'Aufs Handy', titel: 'Die Karte aufs andere Handy holen', zeichen: <Icon n="handy" />, handys: ['Mama', 'Mia'],
    schritte: [
      { text: 'Mama tippt auf „Aufs Handy“.', hand: 'zeigen' },
      { text: 'Mia tippt auf „Scannen“.', hand: 'scannen' },
      { text: 'Mia hält ihr Handy vor das Muster.', ms: 4200 },
      { text: 'Jetzt hat Mia die Karte auch.', ton: 'fanfare' },
    ],
    zeig: (i, da) => [
      i > 0 || da ? <div className="mini__mitte"><Code /></div> : <><Karte n={3} /><Knopf z="zeigen" kinder={<><Icon n="handy" />Aufs Handy</>} /></>,
      i < 2 ? <div className="mini__mitte"><Bild s="stern" /><Knopf z="scannen" kinder={<><Icon n="scan" />Scannen</>} /></div> : i === 2 ? <Sucher sieht={da} /> : <div className="mini__auf"><Karte n={3} /></div>,
    ] },
  { kurz: 'Im Laden', titel: 'Stempel im Laden bekommen', zeichen: <Bild s="store" />, handys: ['Laden', 'Mia'],
    schritte: [
      { text: 'Mia kauft ein Eis.' },
      { text: 'Der Laden tippt auf „Stempel geben“.', hand: 'geben' },
      { text: 'Ein Muster erscheint. Mia scannt es.', ms: 4600 },
      { text: 'Zack! Der Stempel ist da.', stempel: 3 },
    ],
    zeig: (i, da) => [
      i === 0 ? <div className="mini__mitte"><Bild s="ice-cream" /></div> : i === 1 && !da ? <div className="mini__mitte"><Bild s="store" /><Knopf z="geben" kinder={<><Icon n="qr" />Stempel geben</>} /></div> : <div className="mini__mitte"><Code /></div>,
      i < 2 ? <Karte {...EIS} n={3} /> : i === 2 ? <Sucher sieht={da} /> : <Karte {...EIS} n={da ? 4 : 3} neu={3} />,
    ] },
  { kurz: 'Einlösen', titel: 'Die Belohnung abholen', zeichen: <Geschenk />, handys: ['Mama'],
    schritte: [
      { text: 'Hurra, die Karte ist voll!', ton: 'fanfare' },
      { text: 'Mama tippt auf „Einlösen“.', hand: 'einloesen' },
      { text: 'Rumms! Die Karte ist fertig.', ton: 'wumms' },
      { text: 'Mia bekommt ihr Eis.', ton: 'fanfare' },
    ],
    zeig: (i, da) => [i === 3 ? <div className="mini__gross mini__auf"><Bild s="ice-cream" /></div>
      : <><Karte n={6} fertig={i === 2 && da} /><p className="mini__jubel">{i === 2 && da ? 'Eingelöst!' : 'Du hast einen gut!'}</p>{i < 2 && <Knopf z="einloesen" kinder="Einlösen" />}</>] },
];

/** F-84: erst wählen, dann läuft der Film oder der Rundgang. */
export function Hilfe({ zu, los, rundgang }: { zu: () => void; /** F-42 */ rundgang: () => void; /** Gleich selbst eine Karte anlegen */ los: () => void }) {
  const [film, setFilm] = useState(false);
  if (film) return <Film zu={zu} los={los} auswahl={() => { still(); setFilm(false); }} />;
  return (
    <Fenster key="wahl" titel="So geht’s" zu={zu} klasse="fenster--editor fenster--hilfe"
      kinder={<div className="hilfe">
        <div className="weiche" role="group" aria-label="Was möchtest du sehen?">
          <button type="button" className="knopf weiche__knopf" onClick={() => { tonWecken(); setFilm(true); }}><span className="weiche__bild"><Icon n="spiel" /></span><span className="weiche__text"><b>Trickfilme ansehen</b><span>Fünf kurze Filme zum Zuschauen, auch für Kinder.</span></span></button>
          <button type="button" className="knopf weiche__knopf" onClick={() => { tonWecken(); rundgang(); }}><span className="weiche__bild"><Icon n="frage" /></span><span className="weiche__text"><b>Rundgang durch die App</b><span>Antippen und lesen, was jeder Knopf macht.</span></span></button>
        </div>
        <section className="hilfe__gross"><h3>Für Große: gut zu wissen</h3>
          {FRAGEN.map(([f, a]) => <details key={f}><summary>{f}</summary><p>{a}</p></details>)}</section>
      </div>} />
  );
}
function Film({ zu, los, auswahl }: { zu: () => void; los: () => void; auswahl: () => void }) {
  const [ort, setOrt] = useState({ k: 0, i: 0, mal: 0 });
  const [da, setDa] = useState(false);
  const [laeuft, setLaeuft] = useState(!ruhig());
  const [ende, setEnde] = useState(false);
  /** F-79: an, solange der Ton an ist. Die Wahl bleibt gemerkt */
  const [lesen, setLesen] = useState(() => tonIstAn() && willHoeren());
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const buehne = useRef<HTMLDivElement>(null);
  const kap = KAPITEL[ort.k], s = kap.schritte[ort.i], letzter = ort.i === kap.schritte.length - 1;
  const zuende = letzter && ort.k === KAPITEL.length - 1;
  const geh = useCallback((k: number, i: number, weiter = true) => { setDa(false); setEnde(false); if (weiter && !ruhig()) setLaeuft(true); setOrt((o) => ({ k, i, mal: o.mal + 1 })); }, []);

  useEffect(() => { bereite(); return still; }, []);
  useEffect(() => { if (lesen) void sprich(ort.k, ort.i); else still(); }, [ort, lesen]);

  // Die Hand wandert zu ihrem Ziel; ohne Ziel verschwindet sie
  const richte = useCallback(() => {
    const b = buehne.current, z = s.hand && b?.querySelector<HTMLElement>(`[data-z="${s.hand}"]`);
    if (!b) return;
    if (!z) { if (!s.hand) setHand(null); return; }
    const a = b.getBoundingClientRect(), r = z.getBoundingClientRect();
    setHand({ x: r.left - a.left + r.width * 0.55, y: r.top - a.top + r.height * 0.6 });
  }, [s]);
  useLayoutEffect(() => { richte(); addEventListener('resize', richte); return () => removeEventListener('resize', richte); }, [richte, ort]);

  // Ein Schritt: erst schauen, dann tippt die Hand oder schlägt der Stempel
  useEffect(() => {
    let lebt = true;
    const uhren: number[] = [];
    const dann = (ms: number, f: () => void) => uhren.push(window.setTimeout(() => lebt && f(), ms));
    const klang = () => { if (s.ton === 'wumms') wumms(); if (s.ton === 'fanfare') { fanfare(); const h = [...(buehne.current?.querySelectorAll<HTMLElement>('.mini__handy') ?? [])].at(-1); if (h) konfetti(h, Object.values(FARBEN).slice(0, 6).map((f) => f.papier)); } };
    if (s.stempel !== undefined && !ruhig()) dann(700, () => {
      const g = buehne.current?.querySelector<HTMLElement>('[data-z=stempel]'), h = g?.closest('.mini__innen'), z = h?.querySelector<HTMLElement>(`[data-feld="${s.stempel}"]`);
      if (g && z) {
        const a = g.getBoundingClientRect(), b = z.getBoundingClientRect(), m = a.width / g.offsetWidth; // das Handy ist verkleinert
        const x = (b.left + b.width / 2 - a.left - a.width / 2) / m, y = (b.top + b.height / 2 - a.bottom) / m, gr = 0.72;
        g.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y - 60}px) rotate(-9deg) scale(${gr * 1.15})`, offset: 0.55, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: `translate(${x}px,${y}px) scale(${gr})`, offset: 0.72 }, { transform: `translate(${x}px,${y}px) scale(${gr * 1.06},${gr * 0.88})`, offset: 0.8 }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.3,0,.2,1)' });
      }
      dann(1100 * 0.72, () => { schlag(s.stempel!, N); setDa(true); });
    });
    else dann(ruhig() ? 0 : s.hand ? 1500 : 650, () => { setDa(true); klang(); });
    return () => { lebt = false; uhren.forEach(clearTimeout); };
  }, [ort, s]);
  // Weiter geht es erst, wenn der Satz zu Ende gelesen ist
  useEffect(() => {
    if (!laeuft || ende) return;
    const t0 = Date.now(), ms = s.ms ?? 3600;
    const t = setInterval(() => {
      if (Date.now() - t0 < ms || (lesen && redet())) return;
      if (letzter) { setEnde(true); setLaeuft(false); } else geh(ort.k, ort.i + 1);
    }, 150);
    return () => clearInterval(t);
  }, [ort, laeuft, ende, lesen, letzter, s, geh]);

  const weiter = () => { tonWecken(); if (zuende) los(); else if (letzter) geh(ort.k + 1, 0); else geh(ort.k, ort.i + 1, laeuft); };
  const zurueck = () => { if (ort.i) geh(ort.k, ort.i - 1, laeuft); else if (ort.k) geh(ort.k - 1, 0); else geh(0, 0, laeuft); };
  const bilder = kap.zeig(ort.i, da);
  const karteFarbe = farbe(ort.k === 3 ? EIS.f : 'flieder');
  return (
    <Fenster key="film" titel="Trickfilme" zu={zu} klasse="fenster--editor fenster--hilfe"
      fuss={<div className="leiste leiste--film">
        <button type="button" disabled={!ort.k && !ort.i} onClick={zurueck}><Icon n="links" />Zurück</button>
        <button type="button" onClick={() => { tonWecken(); if (ende) geh(ort.k, 0); else setLaeuft(!laeuft); }}><Icon n={ende ? 'zurueck' : laeuft ? 'pause' : 'spiel'} />{ende ? 'Nochmal' : laeuft ? 'Anhalten' : 'Abspielen'}</button>
        <button type="button" className={ende ? 'ist-haupt' : ''} onClick={weiter}><Icon n="rechts" />{zuende ? 'Selbst machen' : 'Weiter'}</button>
      </div>}
      kinder={<div className="hilfe">
        <div className="leiste hilfe__wahl" role="group" aria-label="Was möchtest du sehen?">{KAPITEL.map((x, k) => <button type="button" key={x.kurz} aria-pressed={k === ort.k} aria-label={x.titel} onClick={() => { tonWecken(); geh(k, 0); }}>{x.zeichen}<span>{x.kurz}</span></button>)}</div>
        <div className={`buehne2 buehne2--${kap.handys.length}`} ref={buehne} aria-hidden="true">
          {kap.handys.map((name, h) => <div className="mini" key={`${ort.k} ${name}`}><p className="mini__name">{name}</p><div className="mini__handy"><div className="mini__innen" style={farbStil(ort.k === 3 ? EIS.f : 'flieder')}>{bilder[h]}</div></div></div>)}
          {hand && <span className={`zeiger${da ? ' tippt' : ''}`} style={{ transform: `translate(${hand.x}px,${hand.y}px)` }}><i style={{ borderColor: karteFarbe.papier }} /><svg viewBox="0 0 24 24"><path d={HAND} /></svg></span>}
        </div>
        <div className="hilfe__satz"><p aria-live="polite">{s.text}</p>
          <button type="button" className="rund" aria-pressed={lesen} aria-label="Vorlesen" title="Vorlesen" onClick={() => { merkeHoeren(!lesen); setLesen(!lesen); }}><Icon n="laut" /></button></div>
        <p className="hilfe__punkte" aria-hidden="true">{kap.schritte.map((x, j) => <i key={x.text} className={j === ort.i ? 'ist-an' : j < ort.i ? 'war' : ''} />)}</p>
        <button type="button" className="knopf knopf--mitte" onClick={auswahl}><Icon n="links" g={20} />Zur Auswahl</button>
      </div>} />
  );
}
const FRAGEN: [string, string][] = [
  ['Braucht mein Kind ein eigenes Handy?', 'Nein. Du kannst die Karte auf deinem Handy führen, stempeln und einlösen. „Aufs Handy“ ist freiwillig. Oder du druckst die Karte aus.'],
  ['Brauchen wir Internet?', 'Nur beim ersten Laden. Danach läuft alles ohne Internet, ohne Konto und ohne Server.'],
  ['Was ist das Muster?', 'Ein QR-Code, also ein Bild, das ein anderes Handy mit der Kamera liest. Darin stehen die Karte und ihre Stempel.'],
  ['Kann ich Karten und Stempel per Nachricht schicken?', 'Ja. Karte öffnen, „Aufs Handy“ und dann „Per Nachricht schicken“. Der andere tippt nur auf den Link. Seine Karte öffnet sich mit allen Stempeln. Liegt die Karte schon auf einem anderen Handy, erscheint das nach jedem Stempel von selbst.'],
  ['Ich habe ein iPhone und die App. Warum öffnet sich der Link in Safari?', 'Das legt das iPhone so fest. Soll die Karte in die App, öffne die App und tippe auf „Scannen“. Sonst sammelst du einfach in Safari, dort ist die Karte genauso vollständig. Karten in Safari und in der App sind getrennt. Safari kann Daten löschen, wenn du die Seite länger nicht öffnest. Dann einfach den letzten Link noch einmal antippen.'],
  ['Muss ich nach jedem Stempel scannen?', 'Nur wenn die Stempel auch auf einem anderen Handy erscheinen sollen, und dann genau einmal. Verpasst? Der nächste Code oder Link bringt alles mit.'],
  ['Wie geht das im Laden?', '„Stempel geben“ zeigt einen Code, der Kunde scannt ihn einmal. Wer noch keine Karte hat, bekommt sie gleich dazu. Zum Einlösen scannt der Laden mit „Scannen“ die Karte des Kunden. Danach tippt der Kunde auf „Hab ich bekommen“, ein zweiter Scan ist nicht nötig.'],
  ['Wie komme ich am schnellsten zum Scannen?', '„Scannen“ gibt es beim Ausgeben und beim Sammeln. Es erkennt von selbst, ob es eine Karte, ein Stempel oder ein Code zum Einlösen ist. Unter „Einstellungen“ › „Beim Öffnen“ startet OneGood auf Wunsch gleich damit.'],
  ['Aus Versehen „Hab ich bekommen“ angetippt?', 'Karte öffnen und „Doch nicht bekommen“ antippen. Ob eine Karte wirklich eingelöst ist, entscheidet immer das Stempelbuch des Ausgebers.'],
  ['Kann ich eine Karte drucken?', 'Ja. Karte öffnen und „Drucken“ antippen: groß in A5 für den Kühlschrank, klein für die Geldbörse, als Papierarmband oder als Bild für die Uhr. Zum Stempeln und Einlösen scannst du den Code. Er ist kopierbar, darum nur für kleine Prämien. Eingelöst wird jede Karte trotzdem nur einmal.'],
  ['Warum fragt das iPhone immer wieder nach der Kamera?', 'Apps vom Home-Bildschirm merkt sich das iPhone diese Erlaubnis nicht dauerhaft. OneGood hält die Kamera nach dem Scannen darum kurz bereit, dann fragt es bei mehreren Scans hintereinander seltener. Der grüne Punkt leuchtet so lange weiter. Aufgenommen wird dabei nichts.'],
  ['Falsch gestempelt?', 'Karte öffnen und „Zurücknehmen“ antippen. Nach dem Einlösen geht das nicht mehr.'],
  ['Die Kamera geht nicht?', 'Unter dem Kamerabild auf „Geht nicht mit der Kamera?“ tippen. Dort kannst du ein Bild auswählen oder einen Link einfügen.'],
  ['Mama und Papa, oder zwei Kassen?', 'Unter „Einstellungen“ › „Geräte verbinden“ scannen sich beide Geräte gegenseitig. Danach stempeln beide dieselben Karten. Einmal am Tag abgleichen genügt, das geht ohne Internet.'],
  ['Neues Handy?', 'Unter „Einstellungen“ eine Sicherung mit Passwort anlegen und auf dem neuen Handy „Wiederherstellen“ antippen. Danach nur noch dort stempeln.'],
];
