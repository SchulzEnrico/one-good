/**
 * F-77: iPhone und iPad fragen bei Apps vom Home-Bildschirm vor jedem Start der Kamera neu. Darum bleibt der Strom
 * nach einem Scan bis zu 2 Minuten still bereit und wird wiederverwendet. Im Hintergrund geht die Kamera immer aus.
 */
import { apfel } from './Installieren';

const HALTEN = 120_000;
let bereit: MediaStream | undefined, uhr = 0;
const ende = (s?: MediaStream) => s?.getTracks().forEach((t) => t.stop());
export const kameraAus = () => { clearTimeout(uhr); ende(bereit); bereit = undefined; };
document.addEventListener('visibilitychange', () => { if (document.hidden) kameraAus(); });
export async function kameraAn(): Promise<MediaStream> {
  const s = bereit; bereit = undefined; clearTimeout(uhr);
  if (s?.getVideoTracks()[0]?.readyState === 'live') { s.getTracks().forEach((t) => { t.enabled = true; }); return s; }
  ende(s);
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
}
export function kameraFrei(s?: MediaStream) {
  if (!s) return;
  if (!apfel() || document.hidden || s.getVideoTracks()[0]?.readyState !== 'live') return ende(s);
  kameraAus(); s.getTracks().forEach((t) => { t.enabled = false; }); bereit = s; uhr = window.setTimeout(kameraAus, HALTEN);
}
