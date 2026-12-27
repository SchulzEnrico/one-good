import { expect, test } from 'vitest';
import * as B from './buch';
import * as G from './geraete';
import { echt, neuerSchluessel } from './krypto';
import { bilder, lies, schreibe } from './nachricht';
import { annehmen, ansicht, leer } from './sammlung';
import type { Vorlage } from './types';
import { qrMatrix } from './qr';
import jsQR from '../vendor/qr/jsqr.esm.min.js';

const v: Vorlage = { v: 1, id: 'abcdefghijkl', ausgeber: 'a', stand: 1, name: 'Zimmer-Profi', symbol: 'stern', farbe: 'flieder', regeln: [{ t: 'ziel', n: 10 }, { t: 'praemie', ab: 10, text: 'Such dir was aus' }, { t: 'gueltig', art: 'immer' }, { t: 'aufgabe', id: 'aaaaaa', name: 'Müll rausbringen', punkte: 1 }, { t: 'aufgabe', id: 'bbbbbb', name: 'Zimmer aufräumen', punkte: 2 }, { t: 'aufgabe', id: 'cccccc', name: 'Rasen mähen', punkte: 5 }] };
test('F-80: Mit zwei verbundenen Geräten passt eine Karte in ein einziges Bild und kommt unverändert an', async () => {
  const [a, b] = [await neuerSchluessel(), await neuerSchluessel()];
  let t = 1.79e12;
  const uhr = () => (t += 61_000);
  let x = G.mitGeheim(B.neuesBuch(a, 'Zuhause')), k;
  let y = await G.beitreten(B.neuesBuch(b, 'iPad'), b, await G.kopplung(x, a, uhr()), 'Papas iPad', uhr());
  [x] = await G.aufnehmen(x, a, await G.abgleich(y, b, a.id, uhr(), true), uhr(), true);
  [y] = await G.aufnehmen(y, b, await G.abgleich(x, a, b.id, uhr()), uhr());
  [x, k] = await B.karteAnlegen(x, a, v, [], uhr());
  let s = leer();
  const laengen: number[] = [];
  for (let i = 0; i < 9; i++) {
    const e = await B.einladung(x, a, { karte: k.id }, uhr()), link = `https://schulzenrico.github.io/one-good/#${schreibe({ t: 'e', x: e })}`;
    const m = lies(link);
    if (m.t !== 'e') throw new Error();
    expect(m.x).toEqual(e);
    for (const z of [...m.x.stand!.geraete!]) expect(await echt(z, x.ausgeber.geraete.find((g) => g.id === z.geraet)!.pub)).toBe(true);
    laengen.push(link.length);
    if (i < 2) expect(bilder(link), `${i} Stempel: ${link.length}`).toHaveLength(1);
    [s] = await annehmen(s, m, t);
    expect([ansicht(s.karten[0], t).punkte, Object.keys(s.karten[0].geraete).sort()]).toEqual([i, [a.id, b.id].sort()]);
    [x] = await B.stempeln(x, a, k.id, { punkte: 1, was: 'Müll rausbringen' } as never, uhr());
  }
});
test('F-80: Lange Codes mit Fehlerkorrektur L sind lesbar', () => {
  for (const l of [650, 954, 1050, 1170]) {
    const t = 'https://schulzenrico.github.io/one-good/#og1e'.padEnd(l, 'Ab3-_z'), m = qrMatrix(t, undefined, true), k = 4, n = (m.length + 8) * k, d = new Uint8ClampedArray(n * n * 4).fill(255);
    m.forEach((z, y) => z.forEach((an, x) => { if (an) for (let i = 0; i < k * k; i++) d.set([0, 0, 0], (((y + 4) * k + Math.floor(i / k)) * n + (x + 4) * k + (i % k)) * 4); }));
    expect(jsQR(d, n, n)?.data, String(l)).toBe(t);
    expect(m.length).toBeLessThanOrEqual(113);
  }
});
