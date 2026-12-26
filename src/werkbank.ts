/** Werkbank (F-45): Handys nebeneinander mit Beispielen, um am Design zu arbeiten. Läuft nur mit „npm run dev“. */
import './one-good.css';
import * as B from './model/buch';
import { neuerSchluessel } from './model/krypto';
import { annehmen, leer, zeigeCode } from './model/sammlung';
import type { Regel, Stempelbuch, Vorlage } from './model/types';

const GERAETE = [['a', 'Ausgeber', 'geben'], ['b', 'Sammler', 'sammeln'], ['c', 'Zweites Gerät zum Ausgeben', 'geben']] as const;
const GROESSEN: Record<string, [number, number]> = { 'Klein': [320, 600], 'iPhone': [390, 780], 'iPad': [768, 960], 'Laptop': [1180, 760] };
const merk = (k: string, v: string): string => localStorage.getItem(`onegood.werkbank.${k}`) ?? v;
let groesse = merk('groesse', 'iPhone'), licht = merk('licht', 'dunkel');

const schreib = (g: string, x: Record<string, unknown>) => new Promise<void>((ja, nein) => {
  const r = indexedDB.open(`one-good-${g}`, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('stand');
  r.onerror = () => nein(r.error);
  r.onsuccess = () => { const t = r.result.transaction('stand', 'readwrite'), s = t.objectStore('stand'); s.clear(); for (const [k, v] of Object.entries(x)) s.put(v, k); t.oncomplete = () => { r.result.close(); ja(); }; t.onerror = () => nein(t.error); };
});
async function beispiele() {
  const s = await neuerSchluessel(), jetzt = Date.now(), TAG = 864e5;
  const V = (id: string, name: string, symbol: string, farbe: string, n: number, praemie: string, auf: [string, number][], mehr: Regel[] = []): Vorlage => ({ v: 1, id, ausgeber: '', stand: 1, name, symbol, farbe, regeln: [{ t: 'ziel', n }, { t: 'praemie', ab: n, text: praemie }, ...auf.map(([a, punkte], i): Regel => ({ t: 'aufgabe', id: `${id}${i}`, name: a, punkte })), ...mehr] });
  let b: Stempelbuch = B.neuesBuch(s, 'Mama und Papa'), k;
  const mal = async (id: string, ...p: [string, number][]) => { for (const [i, [name, punkte]] of p.entries()) [b] = await B.stempeln(b, s, id, { name, punkte }, jetzt - (p.length - i) * TAG / 2); };
  const haus = V('haus', 'Haushaltsheld', 'haus', 'zitrone', 10, 'Kinoabend', [['Müll rausbringen', 1], ['Abwasch', 2], ['Rasen mähen', 5]]);
  const zimmer = V('zimmer', 'Zimmer-Profi', 'stern', 'flieder', 5, 'Lieblingsessen', [['Zimmer aufgeräumt', 1]]);
  const kaffee = V('kaffee', 'Kaffeekarte', 'tasse', 'koralle', 10, '1 Kaffee gratis', [['Kaffee gekauft', 1]], [{ t: 'gueltig', art: 'tage', tage: 90 }]);
  const los = jetzt - 9 * TAG;
  [b, k] = await B.karteAnlegen(b, s, haus, [{ id: 'mia', name: 'Mia' }], los); const mia = k.id;
  await mal(mia, ['Müll rausbringen', 1], ['Abwasch', 2], ['Müll rausbringen', 1]);
  [b, k] = await B.karteAnlegen(b, s, haus, [{ id: 'ben', name: 'Ben' }], los);
  await mal(k.id, ['Rasen mähen', 5], ['Rasen mähen', 5]);
  [b, k] = await B.karteAnlegen(b, s, zimmer, [{ id: 'mia', name: 'Mia' }], los); const profi = k.id;
  await mal(profi, ...Array.from({ length: 5 }, (): [string, number] => ['Zimmer aufgeräumt', 1]));
  [b, k] = await B.karteAnlegen(b, s, kaffee, [], los);
  b = await B.ablegen(b, s, k.id, true, los);
  let m = leer(), f;
  const hol = async (von: Parameters<typeof B.einladung>[2], am: number) => { [m, f] = await annehmen(m, { t: 'e', x: await B.einladung(b, s, von, am) }, am); return f.id; };
  await hol({ karte: profi }, jetzt - TAG);
  await hol({ karte: mia }, jetzt - TAG);
  const kunde = await hol({ vorlage: 'kaffee' }, los);
  [b] = await B.kasse(b, s, await zeigeCode(m.karten.find((x) => x.id === kunde)!, los), los);
  await mal(kunde, ...Array.from({ length: 6 }, (): [string, number] => ['Kaffee gekauft', 1]));
  [b] = await B.einloesen(b, s, profi, 5, jetzt - 1000);
  for (const id of [kunde, profi]) [m] = await annehmen(m, { t: 'q', x: await B.quittung(b, s, id, jetzt) }, jetzt);
  [m] = await annehmen(m, { t: 'c', x: await B.einmalCode(b, s, 'kaffee', 1, jetzt) }, jetzt);
  await schreib('a', { buch: b, schluessel: s });
  await schreib('b', { sammlung: m });
  await schreib('c', {});
}
function zeichne() {
  localStorage.setItem('onegood.werkbank.groesse', groesse); localStorage.setItem('onegood.werkbank.licht', licht);
  document.documentElement.dataset.licht = licht;
  const reihe = (id: string, werte: string[], ist: string, setze: (x: string) => void) => document.getElementById(id)!.replaceChildren(...werte.map((w) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w === 'dunkel' ? 'Dunkel' : w === 'hell' ? 'Hell' : w; b.setAttribute('aria-pressed', String(w === ist)); b.onclick = () => { setze(w); zeichne(); }; return b; }));
  reihe('groesse', Object.keys(GROESSEN), groesse, (x) => (groesse = x));
  reihe('licht', ['dunkel', 'hell'], licht, (x) => (licht = x));
  const [w, h] = GROESSEN[groesse] ?? GROESSEN.iPhone;
  document.getElementById('geraete')!.replaceChildren(...GERAETE.map(([g, name, rolle]) => {
    const n = `onegood.einstellungen-${g}`;
    localStorage.setItem(n, JSON.stringify({ rolle, ...JSON.parse(localStorage.getItem(n) ?? '{}'), licht }));
    const d = document.createElement('div'), t = document.createElement('h2'), i = document.createElement('iframe');
    d.className = 'geraet'; t.textContent = name; i.title = name; i.src = `/?geraet=${g}`; i.onload = () => { if (w < 800) i.contentDocument?.head.append(Object.assign(document.createElement('style'), { textContent: '* { scrollbar-width: none; }' })); }; i.allow = 'camera; clipboard-write; web-share'; i.width = String(w + 20); i.height = String(h + 20);
    d.append(t, i);
    return d;
  }));
}
const neu = async (f: () => Promise<unknown>) => { document.getElementById('geraete')!.replaceChildren(); await f(); GERAETE.forEach(([g]) => localStorage.removeItem(`onegood.einstellungen-${g}`)); localStorage.setItem('onegood.werkbank.voll', '1'); zeichne(); };
document.getElementById('beispiel')!.onclick = () => void neu(beispiele);
document.getElementById('leer')!.onclick = () => void neu(() => Promise.all(GERAETE.map(([g]) => schreib(g, {}))));
if (localStorage.getItem('onegood.werkbank.voll')) zeichne(); else void neu(beispiele);
