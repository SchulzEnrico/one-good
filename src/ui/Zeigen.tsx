/** Alles, was dieses Gerät als QR-Code zeigt. */
import { useEffect, useMemo, useState } from 'react';
import * as B from '../model/buch';
import { bilder, schreibe, type Nachricht } from '../model/nachricht';
import { qrPath } from '../model/qr';
import { laden, PLATZ } from '../speicher';
import type { Tue } from './Blick';
import { Icon } from './deko';
import { fehlerText, useMeldung } from './teile';

export const adresse = () => location.origin + location.pathname;
/** Karten-Codes und Codes zwischen eigenen Geräten nur als Text, alles andere als Link: So öffnet auch die Kamera-App One Good. */
export const alsText = (m: Nachricht) => ('kga'.includes(m.t) ? schreibe(m) : `${adresse()}#${schreibe(m)}`);
export const WERKBANK = 'onegood.werkbank.code.';

export function QrFolge({ text, name, hinweis, teilen }: { text: string; name: string; hinweis: string; teilen?: boolean }) {
  const teile = useMemo(() => bilder(text), [text]);
  const [i, setI] = useState(0);
  const [m, melde] = useMeldung();
  useEffect(() => { if (teile.length < 2) return; const t = setInterval(() => setI((x) => x + 1), 320); return () => clearInterval(t); }, [teile]);
  // Bildschirm bleibt an, solange ein Code zu sehen ist
  useEffect(() => { let w: { release: () => Promise<void> } | undefined, zu = false; void navigator.wakeLock?.request('screen').then((x) => { if (zu) void x.release(); else w = x; }).catch(() => undefined); return () => { zu = true; void w?.release().catch(() => undefined); }; }, []);
  useEffect(() => { if (!import.meta.env.DEV || !PLATZ) return; localStorage.setItem(WERKBANK + PLATZ, JSON.stringify([Date.now(), text])); return () => localStorage.removeItem(WERKBANK + PLATZ); }, [text]);
  const { d, n } = useMemo(() => qrPath(teile[i % teile.length], 4), [teile, i]);
  const weiter = async () => {
    try { if (navigator.share) await navigator.share({ title: 'One Good', url: text }); else { await navigator.clipboard.writeText(text); melde('Link kopiert'); } } catch (e) { if ((e as Error).name !== 'AbortError') melde('Teilen ging hier nicht.'); }
  };
  return (
    <div className="qr">
      <svg className="qr__bild" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={`QR-Code: ${name}`} shapeRendering="crispEdges"><rect width={n} height={n} fill="#fff" /><path d={d} fill="#000" /></svg>
      <p className="qr__hinweis">{hinweis}{teile.length > 1 && ' Der Code wechselt. Das andere Gerät einfach ruhig davorhalten.'}</p>
      {teilen && <><button type="button" className="knopf" onClick={() => void weiter()}><Icon n="teilen" g={20} />Link schicken</button><p className="meldung" role="status">{m}</p></>}
    </div>
  );
}
/** Code erst bauen (unterschreiben), dann zeigen; `alle` ms danach frisch. */
export function useCode(f: () => Promise<string>, von: unknown, alle = 0): [string, string] {
  const [text, setText] = useState(''), [fehler, setFehler] = useState('');
  useEffect(() => {
    let lebt = true;
    const mach = () => void f().then((t) => { if (lebt) { setText(t); setFehler(''); } }, (e) => lebt && setFehler(fehlerText(e)));
    mach();
    const t = alle ? setInterval(mach, alle) : 0;
    const da = () => { if (alle && !document.hidden) mach(); };
    document.addEventListener('visibilitychange', da);
    return () => { lebt = false; clearInterval(t); document.removeEventListener('visibilitychange', da); };
    // eslint-disable-next-line
  }, [von, alle]);
  return [text, fehler];
}
export function QuittungZeigen({ karte, nein }: { karte: string; nein?: string[] }) {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'q', x: await B.quittung(i.buch, i.schluessel, karte, Date.now(), nein) }); }, karte);
  return <><h3 className="qr__titel">Quittung</h3>{fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge text={text} name="Quittung" hinweis="Der Sammler scannt sie mit One Good. Dann sind die Stempel auf seinem Handy." />}</>;
}
export function Einladen({ karte, pubs, tue }: { karte: string; pubs: number; tue: Tue }) {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'e', x: await B.einladung(i.buch, i.schluessel, { karte }, Date.now()) }); }, pubs);
  if (pubs) return <><h3 className="qr__titel">Schon verbunden</h3><p className="hinweis">Diese Karte liegt schon auf einem Handy. Bei einem neuen Handy trennst du das alte zuerst. Die Stempel bleiben.</p><div className="leiste leiste--luft"><button type="button" onClick={() => void tue((b, s) => B.verbinden(b, s, karte, '', Date.now()))}><Icon n="handy" g={20} />Altes Handy trennen</button></div></>;
  return <><h3 className="qr__titel">Karte aufs Handy</h3>{fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge text={text} name="Karte aufs Handy" hinweis="Nur der Person zeigen, der die Karte gehört. Sie scannt den Code in One Good unter „Sammeln“." teilen />}</>;
}
