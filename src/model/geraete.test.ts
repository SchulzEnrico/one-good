import { beforeAll, describe, expect, it } from 'vitest';
import * as B from './buch';
import * as G from './geraete';
import { neuerSchluessel, unterschreibe, type Schluessel } from './krypto';
import { lies, schreibe, type Nachricht } from './nachricht';
import { annehmen, ansicht, leer, zeigeCode, type Sammlung } from './sammlung';
import type { Buchung, Stempelbuch, Vorlage } from './types';

const T = new Date(2026, 11, 26, 14, 0).getTime();
let t = T;
const uhr = () => (t += 1000);
let k: Schluessel[];
beforeAll(async () => { k = await Promise.all([0, 1, 2, 3].map(neuerSchluessel)); });
const v = (id: string, n = 3): Vorlage => ({ v: 1, id, ausgeber: 'a', stand: 1, name: 'Kaffee', symbol: 'stern', farbe: 'zitrone', regeln: [{ t: 'ziel', n }, { t: 'praemie', ab: n, text: 'Eis' }, { t: 'aufgabe', id: 'm', name: 'Kaffee', punkte: 1 }] });
const funk = <M extends Nachricht>(m: M): M['x'] => lies(schreibe(m)).x as M['x'];
/** Koppeln wie an zwei Handys: Code zeigen, beitreten, Antwort scannen, Abgleich zurück */
async function paar(a: Stempelbuch, sa: Schluessel, b: Stempelbuch, sb: Schluessel, name = 'Kasse 2'): Promise<[Stempelbuch, Stempelbuch]> {
  a = G.mitGeheim(a);
  b = await G.beitreten(b, sb, funk({ t: 'g', x: await G.kopplung(a, sa, uhr()) }), name, uhr());
  const antwort = funk({ t: 'a', x: await G.abgleich(b, sb, sa.id, uhr(), true) });
  await expect(G.aufnehmen(a, sa, antwort, uhr())).rejects.toThrow('noch nicht verbunden');
  [a] = await G.aufnehmen(a, sa, antwort, uhr(), true);
  [b] = await sync(a, sa, b, sb);
  return [a, b];
}
const sync = async (a: Stempelbuch, sa: Schluessel, b: Stempelbuch, sb: Schluessel) => G.aufnehmen(b, sb, funk({ t: 'a', x: await G.abgleich(a, sa, sb.id, uhr()) }), uhr());
const bild = async (b: Stempelbuch) => Promise.all(b.karten.map(async (x) => { const s = await B.standVon(b, x.id, t); return [x.id, s.punkte, s.einloeser, !!s.abgeschlossen]; }));
async function laden(n = 3) {
  const [a0, karte] = await B.karteAnlegen(B.neuesBuch(k[0], 'Laden'), k[0], v('v1', n), [{ id: 'mia', name: 'Mia' }], uhr());
  const [a, b] = await paar(a0, k[0], B.neuesBuch(k[1], 'Zuhause'), k[1]);
  return { a, b, id: karte.id };
}

describe('Koppeln und Abgleich', () => {
  it('Beide Geräte haben danach dasselbe Stempelbuch, eigene Karten kommen mit', async () => {
    const [a0] = await B.karteAnlegen(B.neuesBuch(k[0], 'Mama'), k[0], v('v1'), [{ id: 'mia', name: 'Mia' }], uhr());
    const [b0, kb] = await B.karteAnlegen(B.neuesBuch(k[1], 'Papa'), k[1], v('v2'), [], uhr());
    const [b1] = await B.stempeln(b0, k[1], kb.id, { punkte: 1 }, uhr());
    let [a, b] = await paar(a0, k[0], b1, k[1], 'Papas Handy');
    expect([a.karten.length, b.karten.length, b.ausgeber.name, b.karten[0].sammler[0].name]).toEqual([2, 2, 'Mama', 'Mia']);
    expect(await bild(a)).toEqual(await bild(b));
    expect(a.ausgeber.geraete.map((g) => g.name)).toContain('Papas Handy');
    // Nur Neues geht über den Code, und nichts verdoppelt sich
    [a] = await sync(b, k[1], a, k[0]);
    const leerCode = (await G.abgleich(a, k[0], k[1].id, uhr())).d.length;
    [a] = await B.stempeln(a, k[0], kb.id, { punkte: 1 }, uhr());
    [b] = await B.stempeln(b, k[1], a.karten[0].id, { punkte: 2 }, uhr());
    let e; [b, e] = await sync(a, k[0], b, k[1]); expect([e.buchungen, e.karten]).toEqual([1, 0]);
    [a, e] = await sync(b, k[1], a, k[0]); expect(e.buchungen).toBe(1);
    [a, e] = await sync(b, k[1], a, k[0]); expect(e.buchungen).toBe(0);
    expect(await bild(a)).toEqual(await bild(b));
    expect(leerCode).toBeLessThan(700);
    // Name und Einlösestelle wandern mit, das Löschen auch
    a = await G.umbenennen(a, k[0], 'Familie', uhr()); a = await G.einloesestelle(a, k[0], k[1].id, uhr()); a = B.loeschen(a, kb.id);
    [b] = await sync(a, k[0], b, k[1]);
    expect([b.ausgeber.name, b.ausgeber.einloesestelle, b.karten.length]).toEqual(['Familie', k[1].id, 1]);
  });
  it('Verschlüsselt, nur für das richtige Gerät, Fremde kommen nicht hinein', async () => {
    const { a, b } = await laden();
    const m = await G.abgleich(a, k[0], k[1].id, uhr());
    expect(atob(m.d.replace(/-/g, '+').replace(/_/g, '/'))).not.toContain('Mia');
    await expect(G.aufnehmen(B.neuesBuch(k[2], 'x'), k[2], m, t)).rejects.toThrow('anderes Gerät');
    await expect(G.aufnehmen(b, k[1], { ...m, d: m.d.slice(0, -4) + 'AAAA' }, t)).rejects.toThrow('nicht echt');
    // Kennt nur Nummern, nicht den Schlüssel aus dem ersten Code
    const fremd = await unterschreibe({ an: k[0].id, von: k[2].id, am: t, d: m.d.slice(0, 40), neu: { pub: k[2].pub, name: 'Dieb' } }, k[2]);
    await expect(G.aufnehmen(a, k[0], fremd, t, true)).rejects.toThrow('anderen Stempelbuch');
    // Ein Gerät, das sich selbst vorstellt, zählt nicht
    const selbst = await unterschreibe({ v: 1, id: 'x', art: 'geraet', karte: '', n: 0, am: t, geraet: k[2].id, daten: { id: k[2].id, name: 'Dieb', pub: k[2].pub } }, k[2]) as Buchung;
    expect((await G.ordne({ ...a, buchungen: [...a.buchungen, selbst] })).ausgeber.geraete.length).toBe(2);
  });
  it('Drittes Gerät: Das zweite kennt es nach dem Abgleich, ohne es selbst zu scannen', async () => {
    let { a, b, id } = await laden(), c: Stempelbuch;
    [a, c] = await paar(a, k[0], B.neuesBuch(k[2], 'neu'), k[2], 'Kasse 3');
    [c] = await B.stempeln(c, k[2], id, { punkte: 2 }, uhr());
    [a] = await sync(c, k[2], a, k[0]); [b] = await sync(a, k[0], b, k[1]);
    expect([b.ausgeber.geraete.length, (await B.standVon(b, id, t)).punkte]).toEqual([3, 2]);
    [b] = await sync(c, k[2], b, k[1]);
    expect(await bild(b)).toEqual(await bild(c));
  });
  it('Falsche Uhr und ein schon gemeinsames Gerät werden abgelehnt', async () => {
    const { a, b } = await laden(), g = await G.kopplung(a, k[0], t + 600_000);
    await expect(G.beitreten(B.neuesBuch(k[2], 'x'), k[2], g, 'x', t)).rejects.toThrow('Uhren');
    const x = await G.kopplung(G.mitGeheim(B.neuesBuch(k[3], 'Anderer')), k[3], t);
    await expect(G.beitreten(b, k[1], x, 'x', t)).rejects.toThrow('schon zu einem anderen');
  });
});

describe('Einlöserecht und entfernte Geräte', () => {
  it('Nur die Einlösestelle löst ein; nach dem Weitergeben nur noch das andere Gerät', async () => {
    let { a, b, id } = await laden(1);
    [b] = await B.stempeln(b, k[1], id, { punkte: 1 }, uhr());
    await expect(B.einloesen(b, k[1], id, 1, uhr())).rejects.toThrow('„Dieses Gerät“');
    [a] = await sync(b, k[1], a, k[0]);
    [a] = await B.weitergeben(a, k[0], id, k[1].id, uhr());
    await expect(B.einloesen(a, k[0], id, 1, uhr())).rejects.toThrow('„Kasse 2“');
    [b] = await sync(a, k[0], b, k[1]); [b] = await B.einloesen(b, k[1], id, 1, uhr());
    [a] = await sync(b, k[1], a, k[0]);
    expect((await bild(a))[0]).toEqual([id, 1, k[1].id, true]);
  });
  it('Entfernt: Abgleich und neue Stempel zählen nicht mehr, das Einlöserecht geht über', async () => {
    let { a, b, id } = await laden(2);
    [a] = await B.weitergeben(a, k[0], id, k[1].id, uhr()); [b] = await sync(a, k[0], b, k[1]);
    a = await G.entfernen(a, k[0], k[1].id, uhr());
    expect((await B.standVon(a, id, t)).einloeser).toBe(k[0].id);
    [b] = await B.stempeln(b, k[1], id, { punkte: 2 }, uhr());
    await expect(sync(b, k[1], a, k[0])).rejects.toThrow('entfernt');
    // Zurückdatiert und vom Sammler mitgebracht
    const [z] = await B.stempeln(b, k[1], id, { punkte: 2 }, T - 1e6), nein: { id: string; grund: string }[] = [];
    const [, n] = await G.uebernimm(a, id, z.buchungen.filter((x) => x.geraet === k[1].id && x.art === 'stempel'), nein);
    expect([n, nein.length]).toEqual([0, 2]);
    await expect(G.abgleich(a, k[0], k[1].id, t)).rejects.toThrow('nicht verbunden');
    await expect(G.entfernen(a, k[0], k[0].id, t)).rejects.toThrow('selbst');
  });
  it('Aus alter Sicherung: Einlösen erst nach einem Abgleich', async () => {
    let { a, b, id } = await laden(1);
    [b] = await sync(a, k[0], b, k[1]);
    [a] = await B.stempeln({ ...a, veraltet: true }, k[0], id, { punkte: 1 }, uhr());
    await expect(B.einloesen(a, k[0], id, 1, uhr())).rejects.toThrow('Sicherung');
    [a] = await sync(b, k[1], a, k[0]);
    expect((await B.einloesen(a, k[0], id, 1, uhr()))[1].art).toBe('einloesen');
  });
});

describe('Das Handy des Sammlers trägt die Stempel von Kasse zu Kasse (F-21)', () => {
  const kasse = async (b: Stempelbuch, s: Schluessel, h: Sammlung, punkte: number): Promise<[Stempelbuch, Sammlung, B.Kassenbon]> => {
    let bon: B.Kassenbon; [b, bon] = await B.kasse(b, s, funk({ t: 'k', x: await zeigeCode(h.karten[0], uhr()) }), t);
    if (punkte) [b] = await B.stempeln(b, s, bon.karte, { punkte }, uhr());
    return [b, (await annehmen(h, { t: 'q', x: funk({ t: 'q', x: await B.quittung(b, s, bon.karte, uhr(), bon.nein.map((x) => x.id)) }) }, t))[0], bon];
  };
  it('Zwei Kassen ohne Verbindung: Nichts geht verloren, eingelöst wird an der richtigen', async () => {
    let { a, b } = await laden(5), bon;
    let [h] = await annehmen(leer(), { t: 'e', x: await B.einladung(a, k[0], { vorlage: 'v1' }, uhr()) }, t);
    [a, h] = await kasse(a, k[0], h, 2);
    // Kasse 2 ist dem Handy neu: Die Quittung stellt sie vor
    [b, h, bon] = await kasse(b, k[1], h, 1);
    expect([bon.neu, bon.mit, ansicht(h.karten[0], t).punkte, h.karten[0].wo]).toEqual([true, 1, 3, 'Dieses Gerät']);
    [b, h, bon] = await kasse(b, k[1], h, 1); expect([bon.mit, ansicht(h.karten[0], t).punkte]).toEqual([0, 4]);
    [a, h, bon] = await kasse(a, k[0], h, 1); expect([bon.mit, ansicht(h.karten[0], t).voll]).toEqual([2, true]);
    await expect(B.einloesen(b, k[1], bon.karte, 5, t)).rejects.toThrow('eingelöst');
    [a] = await B.einloesen(a, k[0], bon.karte, 5, uhr());
    [h] = await annehmen(h, { t: 'q', x: funk({ t: 'q', x: await B.quittung(a, k[0], bon.karte, uhr()) }) }, t);
    expect([!!ansicht(h.karten[0], t).fertig, h.karten[0].mit]).toEqual([true, undefined]);
    // Eine spätere Quittung der anderen Kasse macht das Einlösen nicht rückgängig
    [h] = await annehmen(h, { t: 'q', x: funk({ t: 'q', x: await B.quittung(b, k[1], bon.karte, uhr()) }) }, t);
    expect(ansicht(h.karten[0], t).fertig).toBeTruthy();
    [b] = await sync(a, k[0], b, k[1]); [a] = await sync(b, k[1], a, k[0]);
    expect(await bild(a)).toEqual(await bild(b));
  });
  it('Quittung ohne Karten-Code davor: Der Sammler zählt richtig zusammen', async () => {
    let { a, b, id } = await laden(5);
    let [h] = await annehmen(leer(), { t: 'e', x: await B.einladung(a, k[0], { karte: id }, uhr()) }, t);
    [a, h] = await kasse(a, k[0], h, 2);
    [b] = await B.stempeln(b, k[1], id, { punkte: 1 }, uhr());
    [h] = await annehmen(h, { t: 'q', x: await B.quittung(b, k[1], id, uhr()) }, t);
    expect(ansicht(h.karten[0], t).punkte).toBe(3);
  });
  it('Nach dem Abgleich aller Geräte bleibt der Karten-Code klein', async () => {
    let { a, b, id } = await laden(9);
    let [h] = await annehmen(leer(), { t: 'e', x: await B.einladung(a, k[0], { karte: id }, uhr()) }, t);
    [a, h] = await kasse(a, k[0], h, 3);
    expect(h.karten[0].mit?.length).toBe(2);
    [b] = await sync(a, k[0], b, k[1]); [a] = await sync(b, k[1], a, k[0]); [b] = await sync(a, k[0], b, k[1]);
    [a, h] = await kasse(a, k[0], h, 0);
    expect([h.karten[0].mit, ansicht(h.karten[0], t).punkte]).toEqual([undefined, 3]);
    [b, h] = await kasse(b, k[1], h, 1);
    expect(ansicht(h.karten[0], t).punkte).toBe(4);
  });
  it('Gefälschte Buchungen im Karten-Code zählen nicht', async () => {
    const { a, b, id } = await laden(5);
    let [h] = await annehmen(leer(), { t: 'e', x: await B.einladung(a, k[0], { karte: id }, uhr()) }, t);
    const [x, st] = await B.stempeln(a, k[0], id, { punkte: 1 }, uhr());
    h = { ...h, karten: [{ ...h.karten[0], mit: [{ ...st, n: 5 }, { ...st, id: 'neu' }] }] };
    const [n, , bon] = await kasse(b, k[1], h, 0);
    expect([(await B.standVon(n, id, t)).punkte, bon.mit, bon.nein.length, x.karten.length]).toEqual([0, 0, 2, 1]);
  });
});
