/** Alles, was dieses Gerät als QR-Code zeigt. */
import { useEffect, useMemo, useState } from 'react';
import * as B from '../model/buch';
import { bilder, fuerNachricht, schreibe, type Nachricht } from '../model/nachricht';
import { qrPath } from '../model/qr';
import type { Stand } from '../model/stand';
import { laden, PLATZ, uebt } from '../speicher';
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
  const { d, n } = useMemo(() => { const x = teile[i % teile.length]; return qrPath(x, 4, x.length > 640); }, [teile, i]);
  return (
    <div className="qr">
      <svg className="qr__bild" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={`QR-Code: ${name}`} shapeRendering="crispEdges"><rect width={n} height={n} fill="#fff" /><path d={d} fill="#000" /></svg>
      {teilen && <><button type="button" className="los qr__senden" onClick={() => void sende(teilen, text, melde)}><Icon n="teilen" g={20} />Per Nachricht schicken</button><p className="meldung" role="status">{m}</p></>}
      <p className="qr__hinweis">{hinweis}{teile.length > 1 && ' Der Code läuft in einer Schleife. Das andere Gerät ruhig davorhalten, bis es alle Teile gesammelt hat.'}</p>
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
const GETEILT = 'onegood.geteilt';
const geteilte = (): string[] => { try { return JSON.parse(localStorage.getItem(GETEILT) ?? '[]') as string[]; } catch { return []; } };
/** Liegt die Karte auch auf einem anderen Handy? Dann erscheint nach jedem Stempel gleich der Code. Nur auf diesem Gerät gemerkt. */
export const istGeteilt = (karte: string) => geteilte().includes(karte);
export const merkeGeteilt = (karte: string) => { try { if (!uebt() && !istGeteilt(karte)) localStorage.setItem(GETEILT, JSON.stringify([...geteilte(), karte].slice(-500))); } catch { /* ohne Speicher geht es auch */ } };
/** F-69: ein Code für alles. Einmal scannen oder den Link antippen, und die Karte ist mit allen Stempeln da. */
export function Geben({ karte, titel, s, nein, tue }: { karte: string; titel: string; s: Stand; nein?: string[]; tue: Tue }) {
  const [text, fehler] = useCode(async () => { const i = await laden(); return alsText({ t: 'e', x: await B.einladung(i.buch, i.schluessel, { karte }, Date.now(), nein) }); }, `${karte} ${s.punkte} ${!!s.abgeschlossen} ${s.pubs.length}`);
  useEffect(() => merkeGeteilt(karte), [karte]);
  const nachricht = s.abgeschlossen ? `Deine Karte „${titel}“ ist eingelöst.` : s.voll ? `Deine Karte „${titel}“ ist voll. Du hast einen gut!` : s.punkte ? `Deine Karte „${titel}“ hat jetzt ${s.punkte} von ${s.ziel} Stempeln. Antippen und ansehen:` : `Eine Stempelkarte für dich: „${titel}“. Antippen und holen:`;
  return <><h3 className="qr__titel">{s.abgeschlossen ? 'Abschluss-Stempel mitgeben' : s.punkte ? 'Stempel aufs andere Handy' : 'Karte aufs andere Handy'}</h3>
    {fehler ? <p className="fehler">{fehler}</p> : text && <QrFolge text={text} name="Aufs andere Handy" hinweis="Einmal mit der Kamera scannen oder schicken. Die Karte kommt mit allen Stempeln an." teilen={nachricht} />}
    {s.pubs.length > 0 && !s.abgeschlossen && <button type="button" className="knopf knopf--still knopf--mitte" onClick={() => void tue((b, k) => B.verbinden(b, k, karte, '', Date.now()))}>Neues Handy? Altes Handy trennen</button>}</>;
}
