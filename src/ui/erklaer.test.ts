import { describe, expect, it } from 'vitest';
import { BEREICHE, ERKLAER } from './erklaer';
import { uebungsdaten } from './uebung';
import { ansicht } from '../model/sammlung';

const quelle = Object.entries(import.meta.glob<string>(['../main.tsx', './*.tsx'], { query: '?raw', import: 'default', eager: true })).filter(([p]) => !p.endsWith('Rundgang.tsx')).map((x) => x[1]).join('\n');
const benutzt = new Set([...quelle.matchAll(/(?:data-e|\be)="([a-z]+)"/g)].map((m) => m[1]));
describe('Rundgang (F-42)', () => {
  it('jedes Teil hat einen Text und jeder Text ein Teil', () => { expect([...benutzt].sort()).toEqual(Object.keys(ERKLAER).sort()); });
  it('Texte sind kurz genug für die Tafel', () => { for (const [k, x] of Object.entries(ERKLAER)) expect(x.text.length, k).toBeLessThan(200); });
  it('jeder Bereich tippt nur auf Teile, die es gibt', () => { for (const b of BEREICHE) for (const k of b.klick) { const e = /data-e="(\w+)"/.exec(k)?.[1]; if (e) expect(benutzt.has(e), k).toBe(true); } });
  it('Übungskarten: je eine volle und eine halbe zum Ausgeben und Sammeln', async () => {
    const i = await uebungsdaten();
    expect(i.buch.karten).toHaveLength(2);
    expect(i.sammlung.karten.map((k) => ansicht(k, Date.now()).voll).sort()).toEqual([false, true]);
  });
});
