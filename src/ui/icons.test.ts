import { expect, test } from 'vitest';
import { AUSWAHL, SYMBOLE } from './deko';

test('F-46: über 300 Bilder, kein Schlüssel und kein Name doppelt', () => {
  const alle = AUSWAHL.flatMap(([, l]) => Object.entries(l));
  expect(alle.length).toBeGreaterThan(300);
  expect(Object.keys(SYMBOLE)).toHaveLength(alle.length);
  expect(new Set(alle.map(([, s]) => s.name)).size).toBe(alle.length);
});
test('Bilder aus alten Karten bleiben erhalten', () => {
  for (const k of ['stern', 'herz', 'smile', 'haken', 'krone', 'blitz', 'pfote', 'tasse', 'glas', 'schere', 'buch', 'blatt', 'mond', 'ball', 'daumen', 'haus']) expect(SYMBOLE[k]).toBeDefined();
});
