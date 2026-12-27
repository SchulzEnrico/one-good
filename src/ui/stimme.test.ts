import { expect, test } from 'vitest';
import saetze from '../stimme/saetze.json';
import quelle from './Hilfe.tsx?raw';
import { aufnahme } from './stimme';

test('F-79: Jeder Satz der Trickfilme hat seine Aufnahme mit genau diesem Wortlaut', () => {
  const film = quelle.split(/\{ kurz: '/).slice(1).map((k) => [...k.matchAll(/\{ text: '([^']+)'/g)].map((m) => m[1]));
  const alle = film.flatMap((k, a) => k.map((t, b) => [a, b, t] as const));
  expect(alle.length).toBeGreaterThan(20);
  for (const [a, b, t] of alle) expect(aufnahme(a, b), t).toBeTruthy();
  expect(Object.fromEntries(alle.map(([a, b, t]) => [`${a + 1}-${b + 1}`, t]))).toEqual(saetze);
});
