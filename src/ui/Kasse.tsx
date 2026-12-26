/** Ausgeben mit dem Handy des Sammlers: Kasse (F-10) und „Stempel geben“, früher Selbstscan (F-11). */
import { useState } from 'react';
import * as B from '../model/buch';
import { lies } from '../model/nachricht';
import { alle, besteAktion } from '../model/regeln';
import type { Vorlage } from '../model/types';
import { laden } from '../speicher';
import type { Tue } from './Blick';
import { Bild, farbStil } from './deko';
import { Scanner } from './Scanner';
import { Fenster, Rad, Zaehler } from './teile';
import { QrFolge, alsText, useCode } from './Zeigen';

export function Kasse({ tue, zu, fertig }: { tue: Tue; zu: () => void; fertig: (b: B.Kassenbon) => void }) {
  return <Fenster titel="Kasse" zu={zu} klasse="fenster--schmal" kinder={<Scanner hinweis="Zum Einlösen: Der Sammler öffnet seine Karte und zeigt dir seinen Code. Zum Stempeln genügt „Stempel geben“." fund={async (t) => {
    const m = lies(t);
    if (m.t !== 'k') throw new B.Abgelehnt('An der Kasse zählt nur der Karten-Code des Sammlers. Er steht unter seiner Karte.');
    let bon!: B.Kassenbon;
    await tue(async (b, s) => { const [n, x] = await B.kasse(b, s, m.x, Date.now()); bon = x; return n; });
    fertig(bon);
  }} />} />;
}

export function Selbstscan({ vorlagen, zu }: { vorlagen: Vorlage[]; zu: () => void }) {
  const [id, setId] = useState(vorlagen[0]?.id ?? '');
  const [was, setWas] = useState<'holen' | 'stempel'>('stempel');
  const [nr, setNr] = useState(1);
  const v = vorlagen.find((x) => x.id === id) ?? vorlagen[0];
  const auf = v ? alle(v.regeln, 'aufgabe') : [];
  const [punkte, setPunkte] = useState(auf[0]?.punkte ?? 1);
  const faktor = v ? (besteAktion(v.regeln, Date.now())?.faktor ?? 1) : 1;
  const [text, fehler] = useCode(async () => {
    const i = await laden();
    return alsText(was === 'holen' ? { t: 'e', x: await B.einladung(i.buch, i.schluessel, { vorlage: v.id }, Date.now()) } : { t: 'c', x: await B.einmalCode(i.buch, i.schluessel, v.id, punkte * faktor, Date.now()), e: await B.einladung(i.buch, i.schluessel, { vorlage: v.id }, Date.now()) });
  }, `${was} ${v?.id} ${was === 'stempel' ? `${punkte} ${nr}` : ''}`);
  return (
    <Fenster titel="Stempel geben" zu={zu} klasse="fenster--schmal" kinder={!v ? <p className="hinweis hinweis--mitte">Lege zuerst eine Karte an.</p> : <div className="selbst" style={farbStil(v.farbe)}>
      {vorlagen.length > 1 && <div className="muster" role="group" aria-label="Karte">{vorlagen.map((x) => <button type="button" key={x.id} aria-pressed={x.id === v.id} style={farbStil(x.farbe)} onClick={() => { setId(x.id); setPunkte(alle(x.regeln, 'aufgabe')[0]?.punkte ?? 1); }}><Bild s={x.symbol} />{x.name}</button>)}</div>}
      <Rad name="Der Code gibt" wert={was} wahl={[['stempel', 'Stempel'], ['holen', 'nur die Karte']]} setze={setWas} />
      {was === 'stempel' && <section><h3>Wie viele Stempel?</h3><Zaehler name="Stempel je Code" wert={punkte} von={1} bis={50} setze={setPunkte} />{faktor > 1 && <p className="hinweis">Gerade läuft eine Aktion: Der Code gibt {punkte * faktor} Stempel.</p>}</section>}
      {fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge key={text} text={text} name={was === 'holen' ? 'Karte holen' : 'Stempel'} teilen={was === 'holen' ? `Eine Stempelkarte für dich: „${v.name}“. Antippen und holen:` : `${punkte * faktor === 1 ? 'Ein Stempel' : `${punkte * faktor} Stempel`} für deine Karte „${v.name}“. Antippen und sammeln:`} hinweis={was === 'holen' ? 'Dieser Code darf offen aushängen. Jeder holt sich damit eine eigene, leere Karte.' : 'Einmal mit der Kamera scannen, und der Stempel ist da. Wer die Karte noch nicht hat, bekommt sie gleich dazu. Der Code gilt genau einmal.'} />}
      {was === 'stempel' && <button type="button" className="los" onClick={() => setNr(nr + 1)}>Nächster Code</button>}
      <p className="hinweis hinweis--mitte hinweis--eng">Karten mit Namen stempelst du direkt in der Karte.</p>
    </div>} />
  );
}
