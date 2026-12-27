/** Ausgeben mit dem Handy des Sammlers: Kasse (F-10) und „Stempel geben“, früher Selbstscan (F-11). */
import { useState } from 'react';
import * as B from '../model/buch';
import { lies, type KartenCode, type PapierCode } from '../model/nachricht';
import { alle, besteAktion } from '../model/regeln';
import type { Vorlage } from '../model/types';
import { laden } from '../speicher';
import { Bild, farbStil } from './deko';
import { Scanner } from './Scanner';
import { Fenster, Rad, Zaehler } from './teile';
import { QrFolge, alsText, useCode } from './Zeigen';

/** F-71: ein Scanner für alles. Karten-Code bucht an der Kasse, Karte und Stempel gehen zum Sammeln. */
export function Kasse({ kasse, zu, sammeln }: { kasse: (c: KartenCode | PapierCode) => Promise<void>; zu: () => void; sammeln: (text: string) => void }) {
  return <Fenster titel="Scannen" zu={zu} klasse="fenster--schmal" kinder={<Scanner hinweis="Zum Einlösen: den Code unter der Karte des Sammlers oder auf Papier. Auch Karten und Stempel für dich erkennt OneGood von selbst." fund={async (t) => {
    const m = lies(t);
    if (m.t === 'k' || m.t === 'p') return kasse(m.x);
    if (m.t === 'g' || m.t === 'a') throw new B.Abgelehnt('Dieser Code verbindet Geräte zum Ausgeben. Er gehört in die Einstellungen unter „Mehrere Geräte“.');
    sammeln(t);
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
      <div data-e="selbstcode"><h3 className="qr__titel">{v.name}: {was === 'holen' ? 'die Karte' : punkte * faktor === 1 ? '1 Stempel' : `${punkte * faktor} Stempel`}</h3>
      {fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge key={text} text={text} name={was === 'holen' ? 'Karte holen' : 'Stempel'} teilen={was === 'holen' ? `Eine Stempelkarte für dich: „${v.name}“. Antippen und holen:` : `${punkte * faktor === 1 ? 'Ein Stempel' : `${punkte * faktor} Stempel`} für deine Karte „${v.name}“. Antippen und sammeln:`} hinweis={was === 'holen' ? 'Dieser Code darf offen aushängen. Jeder holt sich damit eine eigene, leere Karte.' : 'Einmal mit der Kamera scannen, und der Stempel ist da. Wer die Karte noch nicht hat, bekommt sie gleich dazu. Der Code gilt genau einmal.'} />}
      </div>
      {was === 'stempel' && <button type="button" className="los" data-e="naechster" onClick={() => setNr(nr + 1)}>Nächster Code</button>}
      {vorlagen.length > 1 && <div className="muster" data-e="selbstkarte" role="group" aria-label="Karte">{vorlagen.map((x) => <button type="button" key={x.id} aria-pressed={x.id === v.id} style={farbStil(x.farbe)} onClick={() => { setId(x.id); setPunkte(alle(x.regeln, 'aufgabe')[0]?.punkte ?? 1); }}><Bild s={x.symbol} />{x.name}</button>)}</div>}
      <Rad e="selbstart" name="Der Code gibt" wert={was} wahl={[['stempel', 'Stempel'], ['holen', 'nur die Karte']]} setze={setWas} />
      {was === 'stempel' && <section data-e="selbstzahl"><h3>Wie viele Stempel?</h3><Zaehler name="Stempel je Code" wert={punkte} von={1} bis={50} setze={setPunkte} />{faktor > 1 && <p className="hinweis">Gerade läuft eine Aktion: Der Code gibt {punkte * faktor} Stempel.</p>}</section>}
      <p className="hinweis hinweis--mitte hinweis--eng">Karten mit Namen stempelst du direkt in der Karte.</p>
    </div>} />
  );
}
