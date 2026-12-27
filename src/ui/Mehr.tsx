import { useRef, useState } from 'react';
import { entsichern, sichern } from '../model/krypto';
import { fuerSicherung } from '../sicherung';
import { AlsApp, apfel } from './Installieren';
import { zurueckspielen, type Einstellungen, type Inhalt } from '../speicher';
import { Icon } from './deko';
import { Fenster, Rad, fehlerText } from './teile';

export function Mehr({ inhalt, e, setze, zu, neu, umbenennen, geraete }: { geraete: () => void; umbenennen: (name: string) => Promise<void>; inhalt: Inhalt; e: Einstellungen; setze: (e: Einstellungen) => void; zu: () => void; neu: (i: Inhalt) => void }) {
  const [pw, setPw] = useState('');
  const [name, setName] = useState(inhalt.buch.ausgeber.name);
  const [text, setText] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const datei = useRef<HTMLInputElement>(null);
  const mach = async (f: () => Promise<string>) => { setLaeuft(true); setText(''); try { setText(await f()); } catch (x) { setText(fehlerText(x)); } setLaeuft(false); };
  const speichern = () => mach(async () => {
    if (pw.length < 8) throw new Error('Bitte ein Passwort mit mindestens 8 Zeichen eingeben.');
    const name = `OneGood_Sicherung_${new Date().toLocaleDateString('sv-SE')}.json`;
    const f = new File([await sichern(await fuerSicherung(inhalt.buch, inhalt.sammlung), inhalt.schluessel, pw)], name, { type: 'application/json' });
    // F-75: iPhone und iPad zeigen sonst nur eine Vorschau mit irgendeiner App
    if (apfel() && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return 'Sicherung übergeben. Mit „In Dateien sichern“ liegt sie in der App „Dateien“.'; } catch (e) { if ((e as Error).name === 'AbortError') return 'Noch nichts gespeichert.'; }
    const u = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = u; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 20_000);
    return 'Sicherung erstellt. Ohne das Passwort lässt sie sich nicht öffnen.';
  });
  const laden = (f?: File) => f && mach(async () => { const i = await zurueckspielen(await entsichern(await f.text(), pw)); neu(i); return `Fertig: ${i.buch.karten.length + i.sammlung.karten.length} Karten sind da.`; });
  return (
    <Fenster titel="Einstellungen" zu={zu} klasse="fenster--schmal" kinder={<div className="mehr">
      <Rad e="licht" name="Darstellung" wert={e.licht} wahl={[['dunkel', 'dunkel'], ['hell', 'hell'], ['system', 'wie das Gerät']]} setze={(licht) => setze({ ...e, licht })} />
      <Rad e="ton" name="Ton" wert={e.ton ? 'an' : 'aus'} wahl={[['an', 'an'], ['aus', 'aus']]} setze={(t) => setze({ ...e, ton: t === 'an' })} />
      <Rad e="start" name="Beim Öffnen" wert={e.start} wahl={[['uebersicht', 'Übersicht'], ['scannen', 'Scannen']]} setze={(start) => setze({ ...e, start })} />
      <label className="eingabe" data-e="deinname">Dein Name als Ausgeber<input value={name} maxLength={40} onChange={(x) => setName(x.target.value)} onBlur={() => { const n = name.trim(); if (n && n !== inhalt.buch.ausgeber.name) void umbenennen(n); else setName(inhalt.buch.ausgeber.name); }} /></label>
      <p className="hinweis hinweis--eng">So sehen Sammler, von wem die Karte ist. Zum Beispiel „Mama und Papa“ oder der Name deines Ladens.</p>
      <section data-e="geraete"><h3>Mehrere Geräte</h3><p className="hinweis">Zum Beispiel Mama und Papa oder zwei Kassen: Alle stempeln dieselben Karten, ohne Internet.</p><button type="button" className="knopf knopf--luft" onClick={geraete}><Icon n="abgleich" g={20} />{inhalt.buch.ausgeber.geraete.length > 1 ? 'Geräte und Abgleich' : 'Geräte verbinden'}</button></section>
      {!__VORSCHAU__ && <AlsApp />}
      {__VORSCHAU__ ? <p className="hinweis">Das ist die Vorschau zum Ausprobieren. Sicherung und Start ohne Internet gibt es in der richtigen App. Lege hier nichts Wichtiges an.</p> : <><section data-e="sicherung"><h3>Sicherung</h3><p className="hinweis">Die Karten liegen nur auf diesem Gerät. Eine Sicherung schützt vor Verlust und bringt sie auf ein neues Gerät. Danach bitte nur dort weiterstempeln: Zwei Geräte mit derselben Sicherung wissen nichts voneinander.</p>
        <label className="eingabe">Passwort für die Sicherung<input type="password" autoComplete="new-password" value={pw} onChange={(x) => setPw(x.target.value)} /></label>
        <div className="leiste"><button type="button" disabled={laeuft} onClick={() => void speichern()}>Sichern</button><button type="button" disabled={laeuft || !pw} onClick={() => datei.current?.click()}>Wiederherstellen</button></div>
        <p className="hinweis hinweis--eng"><b>Sichern</b> speichert alle Karten in einer Datei. <b>Wiederherstellen</b> holt sie aus der Datei zurück. Vorhandene Karten bleiben.</p>
        <input ref={datei} hidden type="file" accept=".json,application/json" onChange={(x) => { void laden(x.target.files?.[0]); x.target.value = ''; }} />
        <p className="hinweis hinweis--stark" role="status">{laeuft ? 'Einen Moment …' : text}</p></section></>}
      <p className="hinweis">OneGood · Fassung {__FASSUNG__} · © 2026 Enrico Schulz, alle Rechte vorbehalten. Kein Konto, kein Server, keine Messung.</p>
    </div>} />
  );
}
