import { beforeAll, describe, expect, it } from 'vitest';
import * as B from './buch';
import { entsichern, neuerSchluessel, sichern, unterschreibe, type Schluessel } from './krypto';
import { aktionLaeuft, alle, besteAktion, bessereRegeln, gueltigBis } from './regeln';
import type { Buchung, Regel, Stempelbuch, Vorlage } from './types';

const T = new Date(2026, 11, 26, 14, 0).getTime();
const MIN = 60_000, STD = 60 * MIN, TAG = 24 * STD;
let mama: Schluessel, papa: Schluessel, dieb: Schluessel, kind: Schluessel;
beforeAll(async () => { [mama, papa, dieb, kind] = await Promise.all([1, 2, 3, 4].map(neuerSchluessel)); });
const vorlage = (regeln: Regel[] = [], n = 3): Vorlage => ({ v: 1, id: 'v1', ausgeber: 'a', stand: 1, name: 'Müll', symbol: 'stern', farbe: 'zitrone', regeln: [{ t: 'ziel', n }, { t: 'praemie', ab: n, text: 'Eis' }, ...regeln] });
async function start(regeln: Regel[] = [], n = 3) {
  const [b, k] = await B.karteAnlegen(B.neuesBuch(mama, 'Familie'), mama, vorlage(regeln, n), [{ id: 'mia', name: 'Mia', pub: kind.pub }], T);
  return { b: B.koppeln(b, { id: papa.id, name: 'Papa', pub: papa.pub }), k: k.id };
}
const voll = async (b: Stempelbuch, k: string, n = 3, s = mama) => { for (let i = 0; i < n; i++) [b] = await B.stempeln(b, s, k, { punkte: 1 }, T + i * MIN); return b; };

describe('Angriffe aus Lastenheft Abschnitt 6', () => {
  it('1: erfundener oder veränderter Stempel zählt nicht', async () => {
    let { b, k } = await start();
    [b] = await B.stempeln(b, mama, k, { punkte: 1 }, T);
    const echtB = b.buchungen[0];
    const falsch = (await unterschreibe({ v: 1, id: 'x', art: 'stempel', karte: k, n: 9, am: T, geraet: mama.id }, dieb)) as Buchung;
    expect((await B.standVon({ ...b, buchungen: [echtB, falsch] }, k, T)).punkte).toBe(1);
    expect((await B.standVon({ ...b, buchungen: [{ ...echtB, n: 9 }] }, k, T)).punkte).toBe(0);
    await expect(B.stempeln(b, dieb, k, { punkte: 1 }, T)).rejects.toThrow('gehört nicht');
  });
  it('2: ein Einmal-Code zählt nur einmal, auch über zwei Karten und zwei Geräte', async () => {
    let { b, k } = await start();
    const [b2, k2] = await B.karteAnlegen(b, mama, b.vorlagen[0], [{ id: 'ben' }], T);
    const c = await B.einmalCode(b2, papa, 'v1', 2, T);
    const [beiMama] = await B.codeAnnehmen(b2, mama, k, c, T + 1);
    await expect(B.codeAnnehmen(beiMama, mama, k2.id, c, T + 2)).rejects.toThrow('schon benutzt');
    await expect(B.codeAnnehmen(b2, mama, k, { ...c, n: 50 }, T)).rejects.toThrow('nicht echt');
    const [beiPapa] = await B.codeAnnehmen(b2, papa, k2.id, c, T + 2);
    for (const z of [B.zusammenfuehren(beiMama, beiPapa), B.zusammenfuehren(beiPapa, beiMama)]) {
      expect((await B.standVon(z, k, T + 9)).punkte).toBe(2);
      expect((await B.standVon(z, k2.id, T + 9)).punkte).toBe(0);
    }
  });
  it('3: eingelöste Karte bleibt ungültig, auch wenn eine alte Sicherung des Sammlers dazukommt', async () => {
    const { b, k } = await start();
    const alt = await voll(b, k);
    const [neu] = await B.einloesen(alt, mama, k, 3, T + STD);
    const z = B.zusammenfuehren(neu, alt);
    expect((await B.standVon(z, k, T + STD)).abgeschlossen).toBeTruthy();
    await expect(B.einloesen(z, mama, k, 3, T + STD)).rejects.toThrow('schon eingelöst');
    await expect(B.stempeln(z, mama, k, { punkte: 1 }, T + STD)).rejects.toThrow('schon eingelöst');
  });
  it('4 und 5: nur das Gerät mit Einlöserecht löst ein; Weitergabe gilt nur für das Zielgerät', async () => {
    const { b, k } = await start();
    const v = await voll(b, k, 3, papa);
    await expect(B.einloesen(v, papa, k, 3, T + STD)).rejects.toThrow('Diese Karte wird bei');
    await expect(B.weitergeben(v, papa, k, mama.id, T + STD)).rejects.toThrow('nicht');
    await expect(B.weitergeben(v, mama, k, dieb.id, T + STD)).rejects.toThrow('nicht gekoppelt');
    const [w] = await B.weitergeben(v, mama, k, papa.id, T + STD);
    await expect(B.einloesen(w, mama, k, 3, T + STD)).rejects.toThrow('Diese Karte wird bei');
    const [e] = await B.einloesen(w, papa, k, 3, T + STD);
    expect((await B.standVon(e, k, T + STD)).abgeschlossen?.geraet).toBe(papa.id);
    // selbst unterschriebene Einlösung ohne Recht wird beim Zusammenführen nicht anerkannt
    const frech = (await unterschreibe({ v: 1, id: 'f', art: 'einloesen', karte: k, n: 0, am: T + STD, geraet: papa.id, daten: { ab: 3, folge: 0, schluss: true } }, papa)) as Buchung;
    expect((await B.standVon({ ...v, buchungen: [...v.buchungen, frech] }, k, T + STD)).abgeschlossen).toBeUndefined();
  });
  it('6: altes oder schon benutztes Bildschirmfoto des Karten-Codes wird abgelehnt', async () => {
    const { b, k } = await start();
    const c = await B.kartenCode(k, kind, T);
    const nach = await B.codePruefen(b, c, T + 10_000);
    await expect(B.codePruefen(nach, c, T + 20_000)).rejects.toThrow('schon benutzt');
    await expect(B.codePruefen(b, c, T + 5 * MIN)).rejects.toThrow('zu alt');
    await expect(B.codePruefen(b, await B.kartenCode(k, dieb, T), T)).rejects.toThrow('anderen Handy');
  });
  it('7: abgelaufen wird nach der Uhr des Ausgebers beurteilt', async () => {
    const { b, k } = await start([{ t: 'gueltig', art: 'nacht', stunde: 6 }]);
    const v = await voll(b, k);
    expect((await B.standVon(v, k, T + 15 * STD)).abgelaufen).toBe(false);
    expect((await B.standVon(v, k, T + 17 * STD)).abgelaufen).toBe(true);
    await expect(B.einloesen(v, mama, k, 3, T + 17 * STD)).rejects.toThrow('abgelaufen');
  });
  it('8: Zusammenführen verliert und verdoppelt nichts, egal in welcher Reihenfolge', async () => {
    const { b, k } = await start([], 10);
    const m = await voll(b, k, 3, mama);
    const p = await voll(b, k, 4, papa);
    const mp = B.zusammenfuehren(m, p), pm = B.zusammenfuehren(p, m);
    for (const z of [mp, pm, B.zusammenfuehren(mp, pm), B.zusammenfuehren(mp, m)]) expect((await B.standVon(z, k, T + STD)).punkte).toBe(7);
    expect(() => B.zusammenfuehren(m, B.neuesBuch(dieb, 'Fremd'))).toThrow('verschiedenen');
  });
});

describe('Regeln', () => {
  it('Zurücknehmen mit Grund, nicht nach dem Einlösen', async () => {
    let { b, k } = await start();
    b = await voll(b, k);
    const id = b.buchungen[0].id;
    const z = await B.zuruecknehmen(b, mama, k, id, 'Vertippt', T + STD);
    expect((await B.standVon(z, k, T + STD)).punkte).toBe(2);
    await expect(B.zuruecknehmen(z, mama, k, id, 'x', T + STD)).rejects.toThrow('schon');
    const [e] = await B.einloesen(b, mama, k, 3, T + STD);
    await expect(B.zuruecknehmen(e, mama, k, id, 'x', T + STD)).rejects.toThrow('Nach dem Einlösen');
  });
  it('Aktion: doppelte Punkte dienstags, über Mitternacht, nicht malgenommen', async () => {
    const di = new Date(2026, 11, 29, 23, 0).getTime();
    const a = { t: 'aktion' as const, id: 'a', name: 'Happy Hour', faktor: 2, tage: [2], abStunde: 22, bisStunde: 3 };
    expect([di, di + 3 * STD, di + 5 * STD, di + TAG].map((x) => aktionLaeuft(a, x))).toEqual([true, true, false, false]);
    expect(besteAktion([a, { ...a, id: 'b', faktor: 3 }], di)?.faktor).toBe(3);
    const { b, k } = await start([a], 10);
    const [n] = await B.stempeln(b, mama, k, { punkte: 2 }, di);
    expect((await B.standVon(n, k, di)).punkte).toBe(4);
  });
  it('Regeländerung: nur Verbesserungen kommen auf laufende Karten', async () => {
    let { b, k } = await start([{ t: 'aufgabe', id: 'm', name: 'Müll', punkte: 1 }], 10);
    b = await voll(b, k, 5);
    const r = (n: number, p: number): Regel[] => [{ t: 'ziel', n }, { t: 'praemie', ab: n, text: 'Kino' }, { t: 'aufgabe', id: 'm', name: 'Müll', punkte: p }];
    let z = await B.vorlageAendern(b, mama, { ...b.vorlagen[0], regeln: r(20, 3) }, T + STD);
    let s = await B.standVon(z, k, T + STD);
    expect([s.ziel, alle(s.regeln, 'aufgabe')[0].punkte]).toEqual([10, 3]);
    z = await B.vorlageAendern(z, mama, { ...z.vorlagen[0], regeln: r(5, 1) }, T + STD);
    s = await B.standVon(z, k, T + STD);
    expect([s.ziel, s.voll, s.bereit[0]?.text]).toEqual([5, true, 'Eis']);
    const gleich = await B.vorlageAendern(z, mama, z.vorlagen[0], T + STD);
    expect(gleich.buchungen.length).toBe(z.buchungen.length);
    expect(bessereRegeln([{ t: 'gueltig', art: 'tage', tage: 5 }], [{ t: 'gueltig', art: 'tage', tage: 9 }])).toContainEqual({ t: 'gueltig', art: 'tage', tage: 9 });
  });
  it('Regeländerung: Vor dem ersten Stempel gilt alles, auch das Entfernen einer Aktion', async () => {
    const doppelt = { t: 'aktion' as const, id: 'a', name: 'Doppelte Stempel', faktor: 2, tage: [] };
    const { b, k } = await start([doppelt], 10);
    const ohne = b.vorlagen[0].regeln.filter((x) => x.t !== 'aktion' && x.t !== 'ziel');
    const neu = { ...b.vorlagen[0], regeln: [{ t: 'ziel' as const, n: 12 }, ...ohne] };
    const z = await B.vorlageAendern(b, mama, neu, T + STD);
    let s = await B.standVon(z, k, T + STD);
    expect([s.ziel, besteAktion(s.regeln, T + STD)]).toEqual([12, undefined]);
    // Kein doppelter Eintrag, wenn sich nichts ändert
    expect((await B.vorlageAendern(z, mama, z.vorlagen[0], T + 2 * STD)).buchungen.length).toBe(z.buchungen.length);
    // Hat ein anderes Gerät vorher schon gestempelt, gilt der Schutz: Aktion und Ziel bleiben
    const [frueher] = await B.stempeln(b, mama, k, { punkte: 1 }, T + STD / 2);
    s = await B.standVon(B.zusammenfuehren(z, frueher), k, T + 2 * STD);
    expect([s.ziel, besteAktion(s.regeln, T + STD)?.faktor]).toEqual([10, 2]);
    // Mit Stempel lässt sich die Aktion nicht mehr wegnehmen, nach dem Zurücknehmen schon
    let x = await B.vorlageAendern(frueher, mama, neu, T + STD);
    expect(besteAktion((await B.standVon(x, k, T + STD)).regeln, T + STD)?.faktor).toBe(2);
    x = await B.zuruecknehmen(x, mama, k, frueher.buchungen.at(-1)!.id, 'Vertippt', T + 2 * STD);
    x = await B.vorlageAendern(x, mama, neu, T + 3 * STD);
    expect(besteAktion((await B.standVon(x, k, T + 3 * STD)).regeln, T + 3 * STD)).toBeUndefined();
  });
  it('Gültigkeit', () => {
    expect(gueltigBis({ t: 'gueltig', art: 'nacht', stunde: 6 }, new Date(2026, 0, 1, 2).getTime())).toBe(new Date(2026, 0, 1, 6).getTime());
    expect(gueltigBis({ t: 'gueltig', art: 'tage', tage: 30 }, undefined)).toBe(Infinity);
  });
});

describe('Datenmodell trägt spätere Funktionen ohne Umbau (NF-13)', () => {
  it('Laden: Zwischenprämie, Startbonus und Rückgabefrist', async () => {
    let { b, k } = await start([{ t: 'praemie', ab: 1, text: 'Kaffee' }, { t: 'startbonus', n: 1 }]);
    [b] = await B.einloesen(b, mama, k, 1, T);
    let s = await B.standVon(b, k, T);
    expect([s.punkte, s.eingeloest, s.abgeschlossen]).toEqual([1, [1], undefined]);
    b = await voll(b, k, 2);
    [b] = await B.einloesen(b, mama, k, 3, T + STD);
    s = await B.standVon(b, k, T + STD);
    expect(s.abgeschlossen).toBeTruthy();
    const f = await start([{ t: 'frist', tage: 14 }]);
    const [fb] = await B.stempeln(f.b, mama, f.k, { punkte: 1 }, T);
    expect([(await B.standVon(fb, f.k, T + TAG)).punkte, (await B.standVon(fb, f.k, T + 15 * TAG)).punkte]).toEqual([0, 1]);
  });
  it('Club: Höchstzahl je Zeitraum', async () => {
    const { b, k } = await start([{ t: 'hoechstzahl', n: 2, jeStunden: 1 }]);
    const v = await voll(b, k, 2);
    await expect(B.stempeln(v, mama, k, { punkte: 1 }, T + 5 * MIN)).rejects.toThrow('Höchstzahl');
    await B.stempeln(v, mama, k, { punkte: 1 }, T + 2 * STD);
  });
  it('Unbekanntes aus einer neueren Fassung bleibt erhalten und wird gemeldet', async () => {
    const { b, k } = await start([{ t: 'hologramm', x: 1 }]);
    const s = await B.standVon(b, k, T);
    expect([s.neuereApp, s.regeln.some((r) => r.t === 'hologramm')]).toEqual([true, true]);
    await expect(B.stempeln(b, mama, k, { punkte: 1 }, T)).rejects.toThrow('neuere Fassung');
  });
});

it('Sicherung: nur mit Passwort lesbar, Schlüssel kommt mit', async () => {
  let { b, k } = await start();
  const d = await sichern(b, mama, 'Eis am Stiel');
  expect(d).not.toContain('Mia');
  await expect(entsichern(d, 'falsch')).rejects.toThrow('Passwort');
  await expect(entsichern('{}', 'x')).rejects.toThrow('keine Sicherung');
  const r = await entsichern(d, 'Eis am Stiel');
  expect(r.schluessel.id).toBe(mama.id);
  [b] = await B.stempeln(r.inhalt as Stempelbuch, r.schluessel, k, { punkte: 1 }, T);
  expect((await B.standVon(b, k, T)).punkte).toBe(1);
});
