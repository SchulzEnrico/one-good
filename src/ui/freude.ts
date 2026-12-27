/** Klang, Vibration, Konfetti. Alles wird im Browser erzeugt, keine Dateien. */
let ctx: AudioContext | null = null;
let an = true;
export const tonAn = (x: boolean) => { an = x; };
export const tonIstAn = () => an;
export const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio = () => { if (!an) return null; try { ctx ??= new AudioContext(); void ctx.resume(); return ctx; } catch { return null; } };
export const tonWecken = () => void audio();
function klang(c: AudioContext, f: number, t: number, laut: number, lang: number, art: OscillatorType = 'triangle') {
  const o = c.createOscillator(), g = c.createGain();
  o.type = art; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + lang);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + lang + 0.02);
}
const LEITER = [0, 2, 4, 7, 9];
export const hoehe = (i: number) => 261.63 * 2 ** ((LEITER[i % 5] + 12 * Math.floor(i / 5)) / 12);
/** Dumpfer Schlag plus ein Ton der Leiter: Eine volle Karte ergibt eine kleine Melodie. */
export function schlag(platz: number, von: number) {
  navigator.vibrate?.(18);
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.11);
  g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.2);
  const n = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const q = c.createBufferSource(), f = c.createBiquadFilter(), h = c.createGain();
  q.buffer = n; f.type = 'lowpass'; f.frequency.value = 1500; h.gain.value = 0.35;
  q.connect(f).connect(h).connect(c.destination); q.start(t);
  // Lange Karten bleiben im gut hörbaren Bereich: höchstens drei Oktaven
  klang(c, hoehe(von <= 15 ? platz : Math.round((platz / Math.max(1, von - 1)) * 14)), t + 0.01, 0.16, 0.5);
}
export function fanfare() {
  navigator.vibrate?.([30, 50, 30, 50, 90]);
  const c = audio();
  if (c) [0, 2, 4, 5, 7].forEach((s, i) => { klang(c, hoehe(s) * 2, c.currentTime + 0.16 + i * 0.085, 0.14, 0.7); klang(c, hoehe(s), c.currentTime + 0.16 + i * 0.085, 0.08, 0.5, 'sine'); });
}
export function wumms() {
  navigator.vibrate?.(60);
  const c = audio();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.3);
  g.gain.setValueAtTime(0.95, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.45);
  [0, 4, 7, 12].forEach((h) => klang(c, 261.63 * 2 ** (h / 12), t + 0.06, 0.1, 1.2));
}
/** Papierschnipsel in den Kartenfarben, aus der Karte heraus. */
export function konfetti(ort: HTMLElement, farben: string[]) {
  if (ruhig()) return;
  const wo = ort.getBoundingClientRect();
  const wirt = ort.closest('dialog') ?? document.body;
  const feld = document.createElement('div');
  feld.className = 'konfetti'; feld.setAttribute('aria-hidden', 'true');
  wirt.append(feld);
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    const w = Math.random() * Math.PI * 2, k = 120 + Math.random() * 320;
    s.style.cssText = `left:${wo.left + wo.width / 2}px;top:${wo.top + wo.height / 2}px;background:${farben[i % farben.length]};width:${7 + Math.random() * 8}px;height:${5 + Math.random() * 12}px;border-radius:${i % 3 ? 2 : 50}px`;
    feld.append(s);
    s.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(w) * k}px,${Math.sin(w) * k - 140}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.4,0,.9,.6)' },
      { transform: `translate(${Math.cos(w) * k * 1.3}px,${innerHeight}px) rotate(${Math.random() * 1400}deg)`, opacity: 1 },
    ], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' });
  }
  setTimeout(() => feld.remove(), 2500);
}
