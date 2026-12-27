/** Kamera liest QR-Codes live. Das Bild bleibt im Arbeitsspeicher, nichts wird gespeichert oder verschickt. Vorlage: LiveScan aus ES-zen. */
import { useEffect, useRef, useState } from 'react';
import { sammelBilder } from '../model/nachricht';
import { PLATZ } from '../speicher';
import { Icon } from './deko';
import { fehlerText } from './teile';
import { WERKBANK } from './Zeigen';
import { kameraAn, kameraFrei } from './kamera';

type Quelle = HTMLVideoElement | ImageBitmap;
type Leser = { detect: (x: ImageBitmapSource) => Promise<{ rawValue: string }[]> };
let eigen: Promise<Leser | null> | undefined;
const browserLeser = () => (eigen ??= (async () => {
  const D = (globalThis as { BarcodeDetector?: (new (o: { formats: string[] }) => Leser) & { getSupportedFormats: () => Promise<string[]> } }).BarcodeDetector;
  try { return D && (await D.getSupportedFormats()).includes('qr_code') ? new D({ formats: ['qr_code'] }) : null; } catch { return null; }
})());
async function lesen(q: Quelle, w: number, h: number, c: HTMLCanvasElement, runde: number): Promise<string | null> {
  const l = await browserLeser();
  if (l) try { const t = (await l.detect(q))[0]?.rawValue; if (t) return t; if (runde % 4) return null; } catch { /* dann der eigene Leser */ }
  const { default: jsQR } = await import('../vendor/qr/jsqr.esm.min.js');
  // Abwechselnd das mittlere Quadrat (scharf) und das ganze Bild
  const k = Math.min(w, h), mitte = runde % 3 !== 2, sw = mitte ? k : w, sh = mitte ? k : h, f = Math.min(1, 1000 / Math.max(sw, sh));
  c.width = Math.round(sw * f); c.height = Math.round(sh * f);
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(q, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, c.width, c.height);
  return jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' })?.data || null;
}
const KEINE = 'Hier ist keine Kamera erreichbar.';
/** `fund` wirft bei einem falschen Code: Dann steht der Grund da, und es wird weiter gescannt. */
export function Scanner({ hinweis, fund }: { hinweis: string; fund: (text: string) => Promise<void> }) {
  const video = useRef<HTMLVideoElement>(null);
  const datei = useRef<HTMLInputElement>(null);
  const [lage, setLage] = useState<'start' | 'an' | 'aus'>('start');
  const [text, setText] = useState('');
  const [teile, setTeile] = useState<[number, number]>();
  const [mehr, setMehr] = useState(false);
  const [einf, setEinf] = useState('');
  const [versuch, setVersuch] = useState(0);
  const ruf = useRef(fund); ruf.current = fund;
  const fertig = useRef(false);
  const sammler = useRef(sammelBilder());
  const nimm = async (roh: string) => {
    if (fertig.current) return;
    const r = sammler.current(roh);
    if (!r.text) { setTeile([r.da, r.von]); setText(`${r.da} von ${r.von} Teilen gelesen. Ruhig weiter davorhalten.`); return; }
    fertig.current = true;
    try { await ruf.current(r.text); try { navigator.vibrate?.(50); } catch { /* nicht überall */ } } catch (e) { fertig.current = false; setText(fehlerText(e)); throw e; }
  };
  const hand = useRef(nimm); hand.current = nimm;
  useEffect(() => {
    let strom: MediaStream | undefined, stopp = false, uhr = 0, runde = 0, letzter = '', wann = 0;
    const c = document.createElement('canvas'), t0 = Date.now();
    let tipp = false;
    const aus = () => { stopp = true; clearTimeout(uhr); kameraFrei(strom); strom = undefined; };
    const los = async () => {
      const v = video.current;
      if (!stopp && v && v.readyState >= 2 && !fertig.current) {
        try {
          const t = await lesen(v, v.videoWidth, v.videoHeight, c, runde++);
          if (stopp) return;
          // Derselbe falsche Code wird nicht ständig neu gemeldet
          if (t && (t !== letzter || Date.now() - wann > 3000)) { letzter = t; wann = Date.now(); await hand.current(t); }
          else if (!t && !tipp && Date.now() - t0 > 10_000) { tipp = true; setText('Noch nichts erkannt. Etwa 20 cm Abstand halten und den anderen Bildschirm heller stellen.'); }
        } catch { /* nächstes Bild */ }
      }
      if (!stopp) uhr = window.setTimeout(() => void los(), 70);
    };
    setLage('start');
    if (!navigator.mediaDevices?.getUserMedia) { setLage('aus'); setText(KEINE); return; }
    kameraAn().then((s) => {
      if (stopp) { kameraFrei(s); return; }
      strom = s; video.current!.srcObject = s; void video.current!.play().catch(() => undefined); setText(''); setLage('an'); void los();
    }, (e: Error) => { if (!stopp) { setLage('aus'); setText(e.name === 'NotAllowedError' ? 'Die Kamera ist für OneGood nicht erlaubt. Das lässt sich in den Einstellungen des Browsers ändern.' : KEINE); } });
    let war = false;
    const weg = () => { if (!document.hidden) { if (war) setVersuch((x) => x + 1); return; } war = true; { aus(); setLage('aus'); setText('Die Kamera ist aus, weil OneGood im Hintergrund war.'); } };
    document.addEventListener('visibilitychange', weg);
    return () => { aus(); document.removeEventListener('visibilitychange', weg); };
  }, [versuch]);
  const foto = async (f?: File) => {
    if (!f) return;
    try {
      const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), c = document.createElement('canvas');
      let t: string | null = null;
      for (let i = 0; i < 9 && !t; i += 2) t = await lesen(b, b.width, b.height, c, i * 2);
      b.close();
      if (t) await nimm(t); else setText('Auf diesem Bild ist kein QR-Code zu erkennen.');
    } catch (e) { setText(fehlerText(e)); }
  };
  const werkbank = () => {
    const l = Object.keys(localStorage).filter((k) => k.startsWith(WERKBANK) && k !== WERKBANK + PLATZ).map((k) => JSON.parse(localStorage.getItem(k)!) as [number, string]).sort((a, b) => b[0] - a[0])[0];
    if (l) void nimm(l[1]).catch(() => undefined); else setText('Auf dem anderen Handy ist gerade kein Code zu sehen.');
  };
  return (
    <div className="scan">
      <div className={`scan__bild ist-${lage}`}><video ref={video} autoPlay playsInline muted aria-label="Kamerabild" /><i className="scan__rahmen" aria-hidden="true" />
        {lage === 'aus' && navigator.mediaDevices && <button type="button" className="knopf" onClick={() => setVersuch(versuch + 1)}>Kamera starten</button>}</div>
      <p className="qr__hinweis">{hinweis}</p>
      {teile && <progress className="scan__teile" value={teile[0]} max={teile[1]} aria-label="Gelesene Teile" />}
      <p className="scan__text" role="status">{text || (lage === 'start' ? 'Kamera wird gestartet …' : '')}</p>
      {import.meta.env.DEV && PLATZ && <button type="button" className="knopf" onClick={werkbank}>Werkbank: Code vom anderen Handy nehmen</button>}
      <button type="button" className="knopf knopf--still" aria-expanded={mehr} onClick={() => setMehr(!mehr)}>Geht nicht mit der Kamera?</button>
      {mehr && <div className="scan__mehr"><button type="button" className="knopf" onClick={() => datei.current?.click()}><Icon n="bild" g={20} />Bild mit QR-Code wählen</button>
        <form className="zeile" onSubmit={(e) => { e.preventDefault(); void nimm(einf).catch(() => undefined); }}><input aria-label="Link einfügen" placeholder="Link einfügen" value={einf} onChange={(e) => setEinf(e.target.value)} /><button type="submit" className="knopf" disabled={!einf.trim()}>Lesen</button></form>
        <input ref={datei} hidden type="file" accept="image/*" onChange={(e) => { void foto(e.target.files?.[0]); e.target.value = ''; }} /></div>}
    </div>
  );
}
