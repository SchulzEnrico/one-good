/** Übungskarten für den Rundgang (F-42). Sie leben nur im Arbeitsspeicher, die echten Karten bleiben unberührt. */
import * as B from '../model/buch';
import { neuerSchluessel, nummer, type Schluessel } from '../model/krypto';
import { annehmen, leer } from '../model/sammlung';
import { FASSUNG, type Stempelbuch, type Vorlage } from '../model/types';
import type { Inhalt } from '../speicher';

const vorlage = (ausgeber: string, name: string, symbol: string, farbe: string, n: number, praemie: string, auf: [string, number][]): Vorlage => ({
  v: FASSUNG, id: nummer(), ausgeber, stand: 1, name, symbol, farbe,
  regeln: [{ t: 'ziel', n }, { t: 'praemie', ab: n, text: praemie }, { t: 'gueltig', art: 'immer' }, ...auf.map(([a, punkte]) => ({ t: 'aufgabe', id: nummer(6), name: a, punkte }))],
});
async function karte(b: Stempelbuch, s: Schluessel, v: Vorlage, wer: string, stempel: [string, number][], am: number): Promise<[Stempelbuch, string]> {
  const [n, k] = await B.karteAnlegen(b, s, v, wer ? [{ id: nummer(6), name: wer }] : [], am);
  let x = n;
  for (const [i, [name, punkte]] of stempel.entries()) [x] = await B.stempeln(x, s, k.id, { name, punkte }, am + (i + 1) * 60_000);
  return [x, k.id];
}
export async function uebungsdaten(jetzt = Date.now()): Promise<Inhalt> {
  const s = await neuerSchluessel(), papa = await neuerSchluessel(), laden = await neuerSchluessel(), am = jetzt - 864e5;
  let buch = B.koppeln(B.neuesBuch(s, 'Übung', 'familie', 'Mamas Handy'), { id: papa.id, name: 'Papas Handy', pub: papa.pub });
  const a = buch.ausgeber.id;
  [buch] = await karte(buch, s, vorlage(a, 'Zimmer-Profi', 'stern', 'flieder', 5, 'Lieblingsessen', [['Zimmer aufgeräumt', 1]]), 'Ben', Array.from({ length: 5 }, () => ['Zimmer aufgeräumt', 1]), am);
  [buch] = await karte(buch, s, vorlage(a, 'Haushaltsheld', 'haus', 'zitrone', 10, 'Kinoabend', [['Müll rausbringen', 1], ['Abwasch', 2]]), 'Mia', [['Müll rausbringen', 1], ['Abwasch', 2], ['Müll rausbringen', 1]], am + 1);
  let eis = B.neuesBuch(laden, 'Eisdiele (Übung)', 'laden'), sammlung = leer();
  for (const [v, n] of [[vorlage(eis.ausgeber.id, 'Eis-Karte', 'ice-cream', 'himbeere', 6, '1 Kugel', [['Eis gekauft', 1]]), 3], [vorlage(eis.ausgeber.id, 'Kakao-Karte', 'tasse', 'koralle', 4, '1 Kakao', [['Kakao gekauft', 1]]), 4]] as [Vorlage, number][]) {
    let id: string;
    [eis, id] = await karte(eis, laden, v, '', Array.from({ length: n }, () => [v.name, 1]), am);
    [sammlung] = await annehmen(sammlung, { t: 'e', x: await B.einladung(eis, laden, { karte: id }, jetzt) }, jetzt);
  }
  return { buch, schluessel: s, sammlung };
}
