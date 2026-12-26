/** Alles, was dieses Gerät als QR-Code zeigt. */
import { useEffect, useMemo, useState } from 'react';
import * as B from '../model/buch';
import { bilder, fuerNachricht, schreibe, type Nachricht } from '../model/nachricht';
import { qrPath } from '../model/qr';
import type { Stand } from '../model/stand';
import { laden, PLATZ } from '../speicher';
import type { Tue } from './Blick';
import { Icon } from './deko';
import { fehlerText, useMeldung } from './teile';

export const adresse = () => location.origin + location.pathname;
/** Karten-Codes und Codes zwischen eigenen Geräten nur als Text, alles andere als Link: So öffnet auch die Kamera-App OneGood. */
export const alsText = (m: Nachricht) => ('kga'.includes(m.t) ? schreibe(m) : `${adresse()}#${schreibe(m)}`);
export const WERKBANK = 'onegood.werkbank.code.';

/** F-68: über die Teilen-Funktion des Geräts, zum Beispiel WhatsApp oder SMS. Sonst in die Zwischenablage. */
async function sende(gruss: string, link: string, melde: (s: string) => void) {
  const url = fuerNachricht(link);
  try { if (navigator.share) await navigator.share({ title: 'OneGood', text: gruss, url }); else { await navigator.clipboard.writeText(`${gruss}\n${url}`); melde('Kopiert. Jetzt in eine Nachricht einfügen.'); } } catch (e) { if ((e as Error).name !== 'AbortError') melde('Schicken ging hier nicht.'); }
}
export function QrFolge({ text, name, hinweis, teilen }: { text: string; name: string; hinweis: string; /** Text der Nachricht. Ohne ihn lässt sich der Code nicht verschicken */ teilen?: string }) {
  const teile = useMemo(() => bilder(text), [text]);
  const [i, setI] = useState(0);
  const [m, melde] = useMeldung();
  useEffect(() => { if (teile.length < 2) return; const t = setInterval(() => setI((x) => x + 1), 320); return () => clearInterval(t); }, [teile]);
  // Bildschirm bleibt an, solange ein Code zu sehen ist
  useEffect(() => { let w: { release: () => Promise<void> } | undefined, zu = false; void navigator.wakeLock?.request('screen').then((x) => { if (zu) void x.release(); else w = x; }).catch(() => undefined); return () => { zu = true; void w?.release().catch(() => undefined); }; }, []);
  useEffect(() => { if (!import.meta.env.DEV || !PLATZ) return; localStorage.setItem(WERKBANK + PLATZ, JSON.stringify([Date.now(), text])); return () => localStorage.removeItem(WERKBANK + PLATZ); }, [text]);
  const { d, n } = useMemo(() => qrPath(teile[i % teile.length], 4), [teile, i]);
  return (
    <div className="qr">
      <svg className="qr__bild" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={`QR-Code: ${name}`} shapeRendering="crispEdges"><rect width={n} height={n} fill="#fff" /><path d={d} fill="#000" /></svg>
      <p className="qr__hinweis">{hinweis}{teile.length > 1 && ' Der Code wechselt. Das andere Gerät einfach ruhig davorhalten.'}</p>
      {teilen && <><button type="button" className="knopf" onClick={() => void sende(teilen, text, melde)}><Icon n="teilen" g={20} />Per Nachricht schicken</button><p className="meldung" role="status">{m}</p></>}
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
  return <><h3 className="qr__titel">Quittung</h3>{fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge text={text} name="Quittung" hinweis="Der Sammler scannt sie mit OneGood. Dann sind die Stempel auf seinem Handy." />}</>;
}
export function Einladen({ karte, pubs, tue }: { karte: string; pubs: number; tue: Tue }) {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'e', x: await B.einladung(i.buch, i.schluessel, { karte }, Date.now()) }); }, pubs);
  if (pubs) return <><h3 className="qr__titel">Schon verbunden</h3><p className="hinweis">Diese Karte liegt schon auf einem Handy. Bei einem neuen Handy trennst du das alte zuerst. Die Stempel bleiben.</p><div className="leiste leiste--luft"><button type="button" onClick={() => void tue((b, s) => B.verbinden(b, s, karte, '', Date.now()))}><Icon n="handy" g={20} />Altes Handy trennen</button></div></>;
  return <><h3 className="qr__titel">Karte aufs Handy</h3>{fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge text={text} name="Karte aufs Handy" hinweis="Nur der Person zeigen, der die Karte gehört. Sie scannt den Code in OneGood unter „Sammeln“." teilen="Eine Stempelkarte für dich. Antippen und holen:" />}</>;
}
/** F-68: Karte oder Stempel per Nachricht. Die Quittung zählt nur auf dem Handy, das diese Karte hat. */
export function Schicken({ karte, titel, s, zurKarte }: { karte: string; titel: string; s: Stand; zurKarte: () => void }) {
  const [m, melde] = useMeldung();
  const weg = s.pubs.length > 0 || !!s.abgeschlossen, stempel = s.punkte > 0 || !!s.abgeschlossen;
  const [einl, f1] = useCode(async () => { const i = await laden(); return weg ? '' : alsText({ t: 'e', x: await B.einladung(i.buch, i.schluessel, { karte }, Date.now()) }); }, `${karte} ${s.punkte} ${weg}`);
  const [quit, f2] = useCode(async () => { const i = await laden(); return alsText({ t: 'q', x: await B.quittung(i.buch, i.schluessel, karte, Date.now()) }); }, `${karte} ${s.punkte} ${!!s.abgeschlossen}`);
  const stand = s.abgeschlossen ? `Deine Karte „${titel}“ ist eingelöst.` : s.voll ? `Deine Karte „${titel}“ ist voll. Du hast einen gut!` : `Neue Stempel für „${titel}“: Du hast jetzt ${s.punkte} von ${s.ziel}.`;
  return <><h3 className="qr__titel">Per Nachricht schicken</h3>
    <div className="tasten schicken">
      {!weg && <button type="button" disabled={!einl} onClick={() => void sende(`Eine Stempelkarte für dich: „${titel}“. Antippen und holen:`, einl, melde)}><span>Karte schicken<small>{s.punkte ? 'Zum ersten Mal, mit allen Stempeln darauf' : 'Zum ersten Mal, zum Beispiel über WhatsApp'}</small></span><Icon n="handy" /></button>}
      {stempel && <button type="button" disabled={!quit} onClick={() => void sende(stand, quit, melde)}><span>{s.abgeschlossen ? 'Abschluss-Stempel schicken' : 'Stempel schicken'}<small>Die Karte ist schon auf dem anderen Handy</small></span><Icon n="teilen" /></button>}
    </div>
    <p className="fehler">{f1 || f2}</p><p className="meldung" role="status">{m}</p>
    {!weg && <p className="hinweis hinweis--mitte hinweis--eng">Nur an die Person schicken, der die Karte gehört. Wer den Link hat, kann die Karte holen.</p>}
    <div className="leiste"><button type="button" onClick={zurKarte}>Zur Karte</button></div></>;
}
