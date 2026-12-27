/** Mehrere Geräte zum Ausgeben (F-14, F-20 bis F-23): verbinden, abgleichen, Einlösestelle, entfernen. */
import { useRef, useState, type ReactNode } from 'react';
import * as B from '../model/buch';
import { halt } from '../model/fehler';
import * as G from '../model/geraete';
import { geraeteNummer } from '../model/krypto';
import { lies, type Kopplung } from '../model/nachricht';
import type { Stempelbuch } from '../model/types';
import { laden } from '../speicher';
import type { Tue } from './Blick';
import { Icon } from './deko';
import { Scanner } from './Scanner';
import { Fenster, Rad, datum, fehlerText, useMeldung } from './teile';
import { QrFolge, alsText, useCode } from './Zeigen';

export type Ansicht = { z: 'liste' } | { z: 'einladen' } | { z: 'antwort' } | { z: 'beitreten' } | { z: 'frage'; k: Kopplung }
  /** `neu`: Antwort beim Koppeln. `zweiter`: Das andere Gerät hat schon gezeigt, danach ist Schluss */
  | { z: 'zeigen'; an: string; neu?: boolean; zweiter?: boolean } | { z: 'scannen'; gezeigt?: boolean } | { z: 'fertig'; e: G.Ergebnis } | { z: 'weg'; id: string };
/** Ab so vielen Zeichen dauert der wechselnde Code zu lange */
const VIEL = 9000;

function Zeige({ an, neu, titel, hinweis }: { an: string; neu?: boolean; titel: string; hinweis: string }) {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'a', x: await G.abgleich(i.buch, i.schluessel, an, Date.now(), neu) }); }, `${an} ${neu}`);
  const [m, melde] = useMeldung();
  const datei = async () => {
    const f = new File([text], `OneGood_Abgleich_${new Date().toLocaleDateString('sv-SE')}.txt`, { type: 'text/plain' });
    try {
      if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: 'OneGood Abgleich' }); return; }
      const u = URL.createObjectURL(f), a = document.createElement('a');
      a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20_000); melde('Datei gespeichert');
    } catch (e) { if ((e as Error).name !== 'AbortError') melde('Das ging hier nicht.'); }
  };
  return <><h3 className="qr__titel">{titel}</h3>{fehler ? <p className="fehler">{fehler}</p> : text && <><QrFolge key={text} text={text} name={titel} hinweis={hinweis} />
    {text.length > VIEL && <p className="hinweis hinweis--mitte hinweis--eng">Das sind viele Daten. Als Datei geht es schneller, zum Beispiel per AirDrop.</p>}
    <button type="button" className="knopf knopf--mitte" onClick={() => void datei()}><Icon n="teilen" g={20} />Als Datei schicken</button><p className="meldung" role="status">{m}</p></>}</>;
}

export function Geraete({ buch, ich, tue, zu, start }: { buch: Stempelbuch; ich: string; tue: Tue; zu: () => void; start?: Ansicht }) {
  const [a, setA] = useState<Ansicht>(start ?? { z: 'liste' });
  const [name, setName] = useState(() => { const n = buch.ausgeber.geraete.find((g) => g.id === ich)?.name ?? ''; return n === 'Dieses Gerät' ? '' : n; });
  const [fehler, setFehler] = useState('');
  const datei = useRef<HTMLInputElement>(null);
  const alle = buch.ausgeber.geraete, da = B.aktive(buch), andere = da.filter((g) => g.id !== ich);
  const nameVon = (id: string) => alle.find((g) => g.id === id)?.name ?? 'das andere Gerät';
  const mach = async (f: () => Promise<void>) => { setFehler(''); try { await f(); } catch (e) { setFehler(fehlerText(e)); } };
  const geh = (x: Ansicht) => { setFehler(''); setA(x); };
  const benenne = () => { const n = name.trim(); return n ? tue((b, s) => G.geraetName(b, s, n, Date.now())) : Promise.resolve(); };
  const pflicht = () => name.trim() || halt('Bitte gib diesem Gerät einen Namen, zum Beispiel „Mamas Handy“ oder „Kasse 1“.');
  const nimm = (koppelt: boolean, dann: (e: G.Ergebnis) => Ansicht) => async (t: string) => {
    const m = lies(t);
    if (m.t !== 'a') throw new B.Abgelehnt(m.t === 'g' ? 'Dieser Code verbindet ein neues Gerät. Hier zählt der Code aus „Abgleichen“.' : 'Hier zählt nur der Code des anderen Geräts aus „Mehrere Geräte“.');
    let e!: G.Ergebnis;
    await tue(async (b, s) => { const [n, x] = await G.aufnehmen(b, s, m.x, Date.now(), koppelt); e = x; return n; });
    geh(dann(e));
  };
  const nameFeld = <label className="eingabe" data-e="geraetename">Name des Geräts in deiner Hand<input value={name} maxLength={30} placeholder="Zum Beispiel Mamas Handy" onChange={(x) => setName(x.target.value)} onBlur={() => { if (a.z === 'liste' && andere.length) void mach(benenne); }} /></label>;
  const zurueck = (x: Ansicht = { z: 'liste' }, was = 'Zurück') => <button type="button" onClick={() => geh(x)}>{was}</button>;
  const Schritt = ({ n, k }: { n: number; k: ReactNode }) => <p className="hinweis hinweis--mitte hinweis--eng"><b>Schritt {n} von 3.</b> {k}</p>;

  let titel = 'Mehrere Geräte', kinder: ReactNode;
  if (a.z === 'einladen') {
    titel = 'Gerät hinzufügen';
    kinder = <><Schritt n={1} k="Auf dem anderen Gerät: OneGood öffnen, Einstellungen › „Geräte verbinden“ › „Bei einem anderen Gerät mitmachen“." /><KopplungZeigen /><div className="leiste">{zurueck()}<button type="button" className="ist-haupt" onClick={() => geh({ z: 'antwort' })}><Icon n="scan" g={20} />Antwort scannen</button></div></>;
  } else if (a.z === 'antwort') {
    titel = 'Gerät hinzufügen';
    kinder = <><Schritt n={2} k="Das andere Gerät zeigt jetzt seine Antwort." /><Scanner hinweis="Die Antwort des anderen Geräts scannen." fund={nimm(true, (e) => ({ z: 'zeigen', an: e.von.id, neu: false, zweiter: true }))} /><div className="leiste">{zurueck({ z: 'einladen' })}</div></>;
  } else if (a.z === 'beitreten') {
    titel = 'Mitmachen';
    kinder = <><Scanner hinweis="Auf dem anderen Gerät „Gerät hinzufügen“ öffnen und den Code dort scannen." fund={async (t) => { const m = lies(t); if (m.t !== 'g') throw new B.Abgelehnt('Das ist nicht der Code aus „Gerät hinzufügen“.'); geh({ z: 'frage', k: m.x }); }} /><div className="leiste">{zurueck()}</div></>;
  } else if (a.z === 'frage') {
    titel = 'Mitmachen';
    const n = buch.karten.length;
    kinder = <><p>Gemeinsam stempeln mit <b>„{a.k.name}“</b> ({a.k.geraet})?</p><p className="hinweis hinweis--eng">{n ? `${n === 1 ? 'Deine Karte kommt' : `Deine ${n} Karten kommen`} mit ins gemeinsame Stempelbuch. ` : ''}Beide Geräte sehen danach alle Karten, Stempel und Namen. Das lässt sich nicht zurückdrehen.</p>
      <label className="eingabe">Name des Geräts in deiner Hand<input value={name} maxLength={30} placeholder="Zum Beispiel Papas Handy" onChange={(x) => setName(x.target.value)} /></label>
      <div className="leiste">{zurueck({ z: 'liste' }, 'Abbrechen')}<button type="button" className="ist-haupt" onClick={() => void mach(async () => { const w = pflicht(); await tue((b, s) => G.beitreten(b, s, a.k, w, Date.now())); geh({ z: 'zeigen', an: await geraeteNummer(a.k.pub), neu: true }); })}>Verbinden</button></div></>;
  } else if (a.z === 'zeigen') {
    const w = nameVon(a.an);
    titel = a.neu || a.zweiter ? 'Code zeigen' : 'Abgleichen';
    kinder = <><Zeige key={a.an} an={a.an} neu={a.neu} titel={a.neu ? 'Deine Antwort' : `Für „${w}“`} hinweis={a.neu ? `Schritt 2 von 3. Auf „${w}“ jetzt „Antwort scannen“ antippen.` : a.zweiter ? `Jetzt scannt „${w}“ diesen Code. Danach sind beide auf demselben Stand.` : `Auf „${w}“: „Abgleich“ öffnen, „Code scannen“ antippen.`} />
      <div className="leiste">{a.zweiter ? <button type="button" className="ist-haupt" onClick={zu}>Fertig</button> : <>{!a.neu && zurueck()}<button type="button" className="ist-haupt" onClick={() => geh({ z: 'scannen', gezeigt: true })}><Icon n="scan" g={20} />{a.neu ? 'Weiter: Code scannen' : 'Danach dessen Code scannen'}</button></>}</div></>;
  } else if (a.z === 'scannen') {
    titel = 'Abgleichen';
    const nehmen = nimm(false, (e) => (a.gezeigt ? { z: 'fertig', e } : { z: 'zeigen', an: e.von.id, zweiter: true }));
    kinder = <><Scanner hinweis="Den Code auf dem anderen Gerät scannen." fund={nehmen} />
      <button type="button" className="knopf knopf--mitte" onClick={() => datei.current?.click()}><Icon n="bild" g={20} />Datei vom anderen Gerät öffnen</button>
      <input ref={datei} hidden type="file" accept=".txt,text/plain" onChange={(x) => { const f = x.target.files?.[0]; x.target.value = ''; if (f) void mach(async () => nehmen(await f.text())); }} />
      <div className="leiste">{zurueck()}</div></>;
  } else if (a.z === 'fertig') {
    titel = 'Abgleichen';
    kinder = <><p className="jubel"><b>Alles auf einem Stand.</b>{a.e.buchungen || a.e.karten ? `Neu von „${a.e.von.name}“: ${[a.e.karten && `${a.e.karten} ${a.e.karten === 1 ? 'Karte' : 'Karten'}`, a.e.buchungen && `${a.e.buchungen}-mal gestempelt`].filter(Boolean).join(', ')}.` : `„${a.e.von.name}“ hatte nichts Neues.`}</p><div className="leiste"><button type="button" className="ist-haupt" onClick={zu}>Fertig</button></div></>;
  } else if (a.z === 'weg') {
    titel = 'Gerät entfernen';
    kinder = <><p>„{nameVon(a.id)}“ entfernen? Neue Stempel von dort zählen dann nicht mehr. Karten, die dort eingelöst wurden, löst ab jetzt dieses Gerät ein.</p><p className="hinweis hinweis--eng">Vorher möglichst noch einmal abgleichen. Sonst fehlen Stempel, die nur dort gebucht sind. Das lässt sich nicht rückgängig machen.</p><div className="leiste"><button type="button" autoFocus onClick={() => geh({ z: 'liste' })}>Behalten</button><button type="button" className="ist-rot" onClick={() => void mach(async () => { await tue((b, s) => G.entfernen(b, s, a.id, Date.now())); geh({ z: 'liste' }); })}>Entfernen</button></div></>;
  } else if (!da.some((g) => g.id === ich)) kinder = <p className="fehler">Dieses Gerät wurde von einem anderen entfernt. Es kann hier nicht mehr stempeln.</p>;
  else kinder = <>
    {andere.length > 0 ? <>
      <ul className="geraeteliste" data-e="geraeteliste">{da.map((g) => <li key={g.id}><span><b>{g.name}</b><small>{g.id === ich ? 'Dieses Gerät' : buch.partner?.[g.id] ? `Zuletzt abgeglichen: ${datum(buch.partner[g.id].am, true)}` : 'Noch nicht abgeglichen'}</small></span>{g.id !== ich && <div className="leiste"><button type="button" aria-label={`Mit ${g.name} abgleichen`} onClick={() => geh({ z: 'zeigen', an: g.id })}><Icon n="abgleich" g={20} />Abgleichen</button><button type="button" className="ist-rot" aria-label={`${g.name} entfernen`} onClick={() => geh({ z: 'weg', id: g.id })}><Icon n="eimer" g={20} /></button></div>}</li>)}</ul>
      <button type="button" className="los" data-e="geraetescan" onClick={() => geh({ z: 'scannen' })}><Icon n="scan" g={24} />Code scannen</button>
      <p className="hinweis hinweis--eng">Abgleichen: Ein Gerät tippt „Abgleichen“ an und zeigt den Code, das andere „Code scannen“. Dann umgekehrt. Am besten einmal am Tag. Dazwischen bringen die Handys der Sammler ihre Stempel mit.</p>
      <Rad e="geraetestelle" name="Neue Karten einlösen bei" wert={buch.ausgeber.einloesestelle} wahl={da.map((g): [string, string] => [g.id, g.name])} setze={(id) => void mach(() => tue((b, s) => G.einloesestelle(b, s, id, Date.now())))} />
      <p className="hinweis hinweis--eng">Nur ein Gerät löst eine Karte ein. So gibt es keine Prämie doppelt. Bei einer laufenden Karte: Karte öffnen, „Einlösestelle“.</p>
    </> : <p className="hinweis">Mehrere Geräte stempeln dieselben Karten. Zum Verbinden scannen sich beide gegenseitig, Internet braucht es nicht. Beide müssen dafür nebeneinanderliegen.</p>}
    {nameFeld}
    <button type="button" data-e="geraetneu" className={andere.length ? 'knopf' : 'los'} onClick={() => void mach(async () => { pflicht(); await benenne(); await tue(async (b) => G.mitGeheim(b)); geh({ z: 'einladen' }); })}><Icon n="plus" g={20} />Gerät hinzufügen</button>
    {alle.length < 2 && <button type="button" className="knopf" onClick={() => geh({ z: 'beitreten' })}><Icon n="scan" g={20} />Bei einem anderen Gerät mitmachen</button>}
  </>;
  return <Fenster titel={titel} zu={zu} klasse="fenster--schmal" kinder={<div className="geraete-feld" key={a.z}>{kinder}<p className="fehler" role="alert">{fehler}</p></div>} />;
}
function KopplungZeigen() {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'g', x: await G.kopplung(i.buch, i.schluessel, Date.now()) }); }, 0);
  return fehler ? <p className="fehler">{fehler}</p> : text ? <QrFolge text={text} name="Gerät hinzufügen" hinweis="Nur deinem eigenen zweiten Gerät zeigen. Der Code enthält den gemeinsamen Schlüssel." /> : null;
}
