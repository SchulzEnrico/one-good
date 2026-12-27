/** Papier und Uhr (F-31, F-32): ein fester Code je Karte. Ein neuer Code macht den alten ungültig, das Stempelbuch entscheidet. */
import { useEffect, useMemo, useState } from 'react';
import * as B from '../model/buch';
import { qrMatrix } from '../model/qr';
import { hauptpraemie } from '../model/regeln';
import type { Stand } from '../model/stand';
import type { Vorlage } from '../model/types';
import type { Tue } from './Blick';
import { Icon, SYMBOLE, farbe } from './deko';
import { alsApp, apfel } from './Installieren';
import { Fenster, Rad, fehlerText, useMeldung } from './teile';
import { alsText } from './Zeigen';

type Art = 'gross' | 'karte' | 'band' | 'uhr';
type Blatt = Exclude<Art, 'uhr'>;
const PX = 300 / 25.4; // Bildpunkte je Millimeter
/** Größe in Millimetern, das Bild für die Uhr in Bildpunkten */
const MASS = { gross: [210, 148.5], karte: [85, 55], band: [250, 25] } as const;
const schrift = (g: number, fett = 700) => `${fett} ${g}px "Open Sans", sans-serif`;

function qr(x: CanvasRenderingContext2D, text: string, l: number, o: number, g: number) {
  const m = qrMatrix(text), n = m.length, k = Math.floor(g / n), r = Math.floor((g - k * n) / 2);
  x.fillStyle = '#000';
  m.forEach((z, j) => z.forEach((an, i) => { if (an) x.fillRect(l + r + i * k, o + r + j * k, k, k); }));
}
function bild(x: CanvasRenderingContext2D, d: string, l: number, o: number, g: number, f: string) { x.save(); x.translate(l, o); x.scale(g / 24, g / 24); x.fillStyle = f; x.fill(new Path2D(d), 'evenodd'); x.restore(); }
/** Schrift schrumpft bis `klein`, danach wird am Ende gekürzt. Nie getrennt (NF-10) */
function zeile(x: CanvasRenderingContext2D, t: string, l: number, o: number, breit: number, g: number, klein: number, f: string, fett = 700) {
  x.fillStyle = f; x.textBaseline = 'alphabetic';
  for (x.font = schrift(g, fett); g > klein && x.measureText(t).width > breit; x.font = schrift(g, fett)) g -= 1;
  let s = t;
  while (s.length > 1 && x.measureText(s === t ? s : `${s}…`).width > breit) s = s.slice(0, -1).trimEnd();
  x.fillText(s === t ? t : `${s}…`, l, o);
}
export interface Papier { titel: string; name: string; praemie: string; symbol: string; farbe: string; ziel: number; punkte: number; text: string }
export function male(p: Papier, art: Art): HTMLCanvasElement {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, f = farbe(p.farbe), d = (SYMBOLE[p.symbol] ?? SYMBOLE.stern).d, mm = (n: number) => Math.round(n * PX);
  if (art === 'uhr') {
    c.width = 416; c.height = 496; x.fillStyle = '#000'; x.fillRect(0, 0, 416, 496);
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(18, 58, 380, 380, 20); x.fill(); qr(x, p.text, 42, 82, 332);
    x.textAlign = 'center'; zeile(x, p.titel, 208, 480, 330, 30, 20, '#fff'); return c;
  }
  const [b, h] = MASS[art], gross = art === 'gross'; c.width = mm(b); c.height = mm(h);
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#9a9aa2'; x.lineWidth = 2; x.setLineDash([12, 10]);
  if (gross) { x.beginPath(); x.moveTo(0, c.height - 1); x.lineTo(c.width, c.height - 1); x.stroke(); } else x.strokeRect(1, 1, c.width - 2, c.height - 2);
  x.setLineDash([]);
  if (art === 'band') {
    qr(x, p.text, mm(5), mm(2), mm(21));
    bild(x, d, mm(31), mm(5.5), mm(14), f.tinte);
    zeile(x, p.titel, mm(50), mm(12), mm(130), mm(6.5), mm(3.4), '#111'); zeile(x, `${p.praemie} · ${p.name}`, mm(50), mm(18.5), mm(130), mm(4), mm(2.6), '#444', 500);
    x.setLineDash([12, 10]); x.beginPath(); x.moveTo(mm(222), 0); x.lineTo(mm(222), c.height); x.stroke();
    x.textAlign = 'center'; zeile(x, 'Hier kleben', mm(236), mm(13.8), mm(24), mm(3.6), mm(2.4), '#666', 500); return c;
  }
  // Links Name, Felder zum Ankreuzen und Prämie, rechts der Code
  if (gross) {
    bild(x, d, mm(12), mm(11), mm(22), f.tinte);
    zeile(x, p.titel, mm(40), mm(23.5), mm(158), mm(13), mm(7), '#111'); zeile(x, p.name, mm(40), mm(32), mm(158), mm(6), mm(4), '#555', 500);
  } else {
    bild(x, d, mm(5), mm(5), mm(8), f.tinte);
    zeile(x, p.titel, mm(15), mm(9.4), mm(31), mm(4.6), mm(2.7), '#111'); zeile(x, p.name, mm(15), mm(13.2), mm(31), mm(2.8), mm(2.2), '#555', 500);
  }
  const n = p.ziel, B0 = gross ? 118 : 41, H0 = gross ? 70 : 24; let sp = 5;
  if (n <= 5) sp = n; else for (sp = 5; Math.ceil(n / sp) * (B0 / sp) > H0; ) sp++;
  const k = Math.min(B0 / sp, H0 / Math.ceil(n / sp), gross ? 34 : 11), l0 = gross ? 12 : 5, o0 = gross ? 42 + (H0 - k * Math.ceil(n / sp)) / 2 : 16.5;
  for (let i = 0; i < n; i++) {
    const cx = mm(l0 + (i % sp) * k + k / 2), cy = mm(o0 + Math.floor(i / sp) * k + k / 2), r = mm(k * 0.42), voll = i < p.punkte;
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.lineWidth = mm(gross ? 0.7 : 0.3); x.strokeStyle = f.tinte;
    if (voll) { x.fillStyle = f.tinte; x.fill(); bild(x, d, cx - r * 0.6, cy - r * 0.6, r * 1.2, f.schrift); } else { x.stroke(); if (k > 3.4) { x.textAlign = 'center'; zeile(x, String(i + 1), cx, cy + mm(k * 0.12), r * 1.6, mm(k * 0.34), 10, '#8a8a92', 500); x.textAlign = 'left'; } }
  }
  if (gross) {
    zeile(x, `Voll? Dann gibt es: ${p.praemie}`, mm(12), mm(129), mm(186), mm(9), mm(5), '#111');
    zeile(x, 'Du hast einen gut · OneGood', mm(12), mm(138), mm(186), mm(4.4), mm(3), '#777', 500);
    qr(x, p.text, mm(140), mm(42), mm(58));
    x.textAlign = 'center'; zeile(x, 'Zum Stempeln zeigen', mm(169), mm(108), mm(58), mm(5), mm(3.4), '#444', 500);
    return c;
  }
  zeile(x, `Voll? Dann gibt es: ${p.praemie}`, mm(5), mm(47), mm(42), mm(3.2), mm(2.3), '#111');
  zeile(x, 'Du hast einen gut · OneGood', mm(5), mm(51), mm(42), mm(2.2), mm(2), '#777', 500);
  qr(x, p.text, mm(49), mm(6.5), mm(32));
  x.textAlign = 'center'; zeile(x, 'Zum Stempeln zeigen', mm(65), mm(45), mm(32), mm(3), mm(2.2), '#444', 500);
  return c;
}
/** F-81: ein A4-Blatt als PDF. Ein Bild würde das iPhone auf das gewählte Papier schrumpfen, im PDF bleibt die Größe in Millimetern erhalten. */
async function alsPdf(c: HTMLCanvasElement, art: Blatt): Promise<Blob> {
  const jpg = await new Promise<Blob>((ja, nein) => c.toBlob((b) => (b ? ja(b) : nein(new Error('Bild'))), 'image/jpeg', 0.95));
  const pt = (mm: number) => +(mm * 72 / 25.4).toFixed(3), quer = art === 'band', [bl, ho] = quer ? [297, 210] : [210, 297], [b, h] = MASS[art], rand = art === 'gross' ? 0 : 20;
  const inhalt = `q ${pt(b)} 0 0 ${pt(h)} ${pt(rand)} ${pt(ho - rand - h)} cm /B Do Q`;
  const teile: BlobPart[] = [], stellen: number[] = []; let ort = 0;
  const dazu = (x: string | Blob) => { teile.push(x); ort += typeof x === 'string' ? x.length : x.size; }; // nur ASCII, darum stimmt die Länge
  const objekt = (kopf: string, strom?: string | Blob) => { stellen.push(ort); dazu(`${stellen.length} 0 obj\n${kopf}\n`); if (strom !== undefined) { dazu('stream\n'); dazu(strom); dazu('\nendstream\n'); } dazu('endobj\n'); };
  dazu('%PDF-1.4\n');
  objekt('<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
  objekt('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  objekt(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(bl)} ${pt(ho)}] /Contents 4 0 R /Resources << /XObject << /B 5 0 R >> >> >>`);
  objekt(`<< /Length ${inhalt.length} >>`, inhalt);
  objekt(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.size} >>`, jpg);
  const xref = ort;
  dazu(`xref\n0 6\n0000000000 65535 f \n${stellen.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(teile, { type: 'application/pdf' });
}
function drucke(url: string, art: Blatt) {
  document.querySelector('.druck')?.remove();
  const el = document.createElement('div'), b = document.createElement('img'), st = document.createElement('style');
  el.className = 'druck'; el.setAttribute('aria-hidden', 'true'); b.alt = ''; b.src = url; b.style.width = `${MASS[art][0]}mm`;
  st.textContent = `@page{size:A4 ${art === 'band' ? 'landscape' : 'portrait'};margin:${art === 'gross' ? 0 : '15mm'}}`; el.append(st, b); document.body.append(el);
  void b.decode().catch(() => undefined).then(() => print());
}

export function Druck({ karte, v, s, wer, tue, zu }: { karte: string; v: Vorlage; s: Stand; /** Name des Ausgebers */ wer: string; tue: Tue; zu: () => void }) {
  const [art, setArt] = useState<Art>('gross');
  const [fehler, setFehler] = useState('');
  const [frage, setFrage] = useState(false);
  const [m, melde] = useMeldung();
  const [schriftDa, setSchriftDa] = useState(false);
  const neu = () => tue((b, k) => B.drucken(b, k, karte, Date.now())).catch((e) => setFehler(fehlerText(e)));
  useEffect(() => { if (!s.papier) void neu(); void Promise.all([document.fonts.load('700 20px "Open Sans"'), document.fonts.load('500 20px "Open Sans"')]).catch(() => undefined).then(() => setSchriftDa(true)); /* eslint-disable-next-line */ }, []);
  const [bildUrl, fertig] = useMemo(() => {
    if (!s.papier || !schriftDa) return ['', undefined] as const;
    const c = male({ titel: v.name, name: wer, praemie: hauptpraemie(s.regeln), symbol: v.symbol, farbe: v.farbe, ziel: s.ziel, punkte: s.punkte, text: alsText({ t: 'p', x: { karte, papier: s.papier } }) }, art);
    return [c.toDataURL('image/png'), c] as const;
  }, [s.papier, s.punkte, s.ziel, s.regeln, v, wer, art, karte, schriftDa]);
  // Die Datei liegt schon bereit: Das Teilen-Menü öffnet sich nur direkt nach dem Antippen
  const [datei, setDatei] = useState<File>();
  useEffect(() => {
    let lebt = true; setDatei(undefined);
    const name = `OneGood_${{ gross: 'A5', karte: 'Karte', band: 'Armband', uhr: 'Uhr' }[art]}_${v.name.replace(/[^\p{L}\p{N}]+/gu, '_')}`;
    if (fertig && art === 'uhr') fertig.toBlob((b) => { if (b && lebt) setDatei(new File([b], `${name}.png`, { type: 'image/png' })); });
    else if (fertig && art !== 'uhr') void alsPdf(fertig, art).then((b) => { if (lebt) setDatei(new File([b], `${name}.pdf`, { type: 'application/pdf' })); }, () => undefined);
    return () => { lebt = false; };
  }, [fertig, art, v.name]);
  const teilen = async () => {
    if (!datei) return;
    try {
      if (apfel() && navigator.canShare?.({ files: [datei] })) { await navigator.share({ files: [datei] }); return; }
      const u = URL.createObjectURL(datei), a = document.createElement('a'); a.href = u; a.download = datei.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20_000); melde(art === 'uhr' ? 'Bild gespeichert' : 'PDF gespeichert');
    } catch (e) { if ((e as Error).name !== 'AbortError') melde('Das ging hier nicht.'); }
  };
  const app = apfel() && alsApp();
  return <Fenster titel="Drucken" zu={zu} klasse="fenster--schmal" kinder={<div className="druckfeld">
    <Rad e="druckart" name="Was soll es sein?" wert={art} wahl={[['gross', 'Groß (A5)'], ['karte', 'Klein'], ['band', 'Armband'], ['uhr', 'Bild für die Uhr']]} setze={setArt} />
    {bildUrl && <img data-e="druckbild" className={`druckbild druckbild--${art}`} src={bildUrl} alt={`Vorschau: ${v.name}`} />}
    <p className="hinweis hinweis--mitte hinweis--eng">{{ gross: 'Ein halbes A4-Blatt, zum Beispiel für den Kühlschrank. An der Linie durchschneiden. Die Felder kannst du von Hand abhaken.', karte: 'So groß wie eine Scheckkarte, für die Geldbörse. An der Linie ausschneiden. Die Felder kannst du von Hand abhaken.', band: '25 cm lang, auf A4 quer. Ausschneiden und am Ende zusammenkleben.', uhr: 'Als Bild speichern und auf der Uhr als Foto zeigen.' }[art]}</p>
    {app || art === 'uhr' ? <button type="button" className="los" data-e="druckstart" disabled={!datei} onClick={() => void teilen()}><Icon n={art === 'uhr' ? 'bild' : 'drucker'} g={20} />{art === 'uhr' ? 'Bild sichern' : 'Drucken oder sichern'}</button>
      : <div className="leiste" data-e="druckstart"><button type="button" className="ist-haupt" disabled={!bildUrl} onClick={() => drucke(bildUrl, art)}><Icon n="drucker" g={20} />Drucken</button><button type="button" disabled={!datei} onClick={() => void teilen()}><Icon n="bild" g={20} />PDF sichern</button></div>}
    <p className="meldung" role="status">{m}</p>
    <p className="hinweis"><b>Kopierbar, nur für kleine Prämien.</b> Wer ein Foto davon hat, kann die Karte zeigen. Eingelöst wird sie trotzdem nur einmal.</p>
    <p className="hinweis">Zum Stempeln und Einlösen tippst du auf „Scannen“ und hältst dein Handy vor den Code.</p>
    {frage ? <div className="frage"><p>Neuen Code machen? Alles, was mit dem alten Code gedruckt ist, gilt dann nicht mehr. Die Stempel bleiben.</p><div className="leiste"><button type="button" autoFocus onClick={() => setFrage(false)}>Abbrechen</button><button type="button" className="ist-haupt" onClick={() => void neu().then(() => { setFrage(false); melde('Neuer Code ist da'); })}>Neuer Code</button></div></div>
      : <button type="button" className="knopf knopf--still knopf--mitte" data-e="druckneu" onClick={() => setFrage(true)}>Karte verloren? Neuen Code machen</button>}
    <p className="fehler" role="alert">{fehler}</p>
  </div>} />;
}
