import { beforeAll, describe, expect, it } from 'vitest';
import * as B from './buch';
import { entsichern, neuerSchluessel, sichern, type Schluessel } from './krypto';
import { bilder, lies, sammelBilder, schreibe, type Nachricht } from './nachricht';
import { annehmen, ansicht, leer, neueRunde, vereine, zeigeCode, type Sammlung } from './sammlung';
import { ausSicherung, fuerSicherung } from '../sicherung';
import type { Stempelbuch, Vorlage } from './types';

const T = new Date(2026, 11, 26, 14, 0).getTime();
let mama: Schluessel, papa: Schluessel;
beforeAll(async () => { [mama, papa] = await Promise.all([neuerSchluessel(), neuerSchluessel()]); });
const v: Vorlage = { v: 1, id: 'v1', ausgeber: 'a', stand: 1, name: 'Grüße (süß) & "mehr"!', symbol: 'stern', farbe: 'zitrone', regeln: [{ t: 'ziel', n: 3 }, { t: 'praemie', ab: 3, text: 'Eis + Käse' }, { t: 'aufgabe', id: 'm', name: 'Müll raus', punkte: 1 }] };
/** Jede Nachricht geht wie in echt durch den QR-Text. */
const funk = (m: Nachricht) => lies(`https://example.org/one-good/#${schreibe(m)}`);
async function start(): Promise<{ b: Stempelbuch; k: string }> { const [b, k] = await B.karteAnlegen(B.neuesBuch(mama, 'Zuhause'), mama, v, [{ id: 'mia', name: 'Mia' }], T); return { b, k: k.id }; }

describe('Nachrichten', () => {
  it('Sonderzeichen überstehen den Weg, nur linktaugliche Zeichen, kein Name eines Sammlers', async () => {
    const { b, k } = await start();
    const e = await B.einladung(b, mama, { karte: k }, T);
    const s = schreibe({ t: 'e', x: e });
    expect(s).toMatch(/^[\w\-.~%!*'(),:+/;@=]+z$/);
    expect(s).not.toContain('Mia');
    const r = funk({ t: 'e', x: e });
    expect(r.t === 'e' && [r.x.titel, r.x.karte]).toEqual([v.name, k]);
    expect(s.length).toBeLessThan(600);
  });
  it('Fremdes, Beschädigtes und Neueres wird verständlich abgelehnt', () => {
    expect(() => lies('https://example.org')).toThrow('kein Code von One Good');
    expect(() => lies('og1e*kaputtz')).toThrow('beschädigt');
    expect(() => lies('og1q*!z')).toThrow('beschädigt');
    expect(() => lies('https://x.de/#og2eabc')).toThrow('neuere Fassung');
  });
  it('Große Codes gehen in mehreren Bildern, in beliebiger Reihenfolge und doppelt', () => {
    const t = 'og1k' + 'äbc'.repeat(700), p = bilder(t), f = sammelBilder();
    expect(p.length).toBeGreaterThan(3);
    let r = f(p[2]);
    expect(r.text).toBeUndefined();
    for (const x of [p[2], ...p].reverse()) r = f(x);
    expect(r.text).toBe(t);
  });
});

describe('Kasse, Selbstscan und Sammler zusammen', () => {
  it('Eltern: aufs Handy, Kasse, Quittung, Einlösen mit Abschluss-Stempel', async () => {
    let { b, k } = await start();
    [b] = await B.stempeln(b, mama, k, { punkte: 1 }, T);
    let s = leer(), f;
    [s, f] = await annehmen(s, funk({ t: 'e', x: await B.einladung(b, mama, { karte: k }, T + 1) }), T + 1);
    expect([f.was, ansicht(s.karten[0], T).punkte]).toEqual(['neu', 1]);
    const c = funk({ t: 'k', x: await zeigeCode(s.karten[0], T + 10) });
    if (c.t !== 'k') throw 0;
    let bon; [b, bon] = await B.kasse(b, mama, c.x, T + 10);
    expect([bon.karte, bon.neu]).toEqual([k, true]);
    // Bildschirmfoto desselben Codes
    await expect(B.kasse(b, mama, c.x, T + 20)).rejects.toThrow('schon benutzt');
    // Ein zweites Handy mit derselben Einladung kommt nach dem Verbinden nicht mehr dran
    const [dieb] = await annehmen(leer(), funk({ t: 'e', x: await B.einladung(b, mama, { karte: k }, T + 1) }), T + 1);
    await expect(B.kasse(b, mama, await zeigeCode(dieb.karten[0], T + 30), T + 30)).rejects.toThrow('nicht echt');
    [b] = await B.stempeln(b, mama, k, { punkte: 2 }, T + 40);
    [s, f] = await annehmen(s, funk({ t: 'q', x: await B.quittung(b, mama, k, T + 50) }), T + 50);
    expect([f.was, f.vorher, ansicht(s.karten[0], T).voll]).toEqual(['quittung', 1, true]);
    [b] = await B.einloesen(b, mama, k, 3, T + 60);
    const q = funk({ t: 'q', x: await B.quittung(b, mama, k, T + 70) });
    if (q.t !== 'q') throw 0;
    await expect(annehmen(s, { t: 'q', x: { ...q.x, punkte: 99 } }, T)).rejects.toThrow('nicht echt');
    [s] = await annehmen(s, q, T + 70);
    expect(ansicht(s.karten[0], T).fertig).toEqual({ am: T + 60 });
    await expect(annehmen(s, funk({ t: 'q', x: await B.quittung(b, mama, k, T + 5) }), T + 80)).rejects.toThrow('älter');
    // Neues Handy: trennen, danach darf ein anderes
    b = await B.verbinden(b, mama, k, '', T + 90);
    [b] = await B.kasse(b, mama, await zeigeCode(dieb.karten[0], T + 100), T + 100);
    expect((await B.standVon(b, k, T + 100)).pubs).toEqual([dieb.karten[0].schluessel.pub]);
  });
  it('Laden: Karte holen, Stempel selbst scannen, an der Kasse buchen; jeder Code zählt einmal', async () => {
    let { b } = await start();
    const holen = funk({ t: 'e', x: await B.einladung(b, mama, { vorlage: 'v1' }, T) });
    let [a] = await annehmen(leer(), holen, T), [d] = await annehmen(leer(), holen, T);
    expect(a.karten[0].id).not.toBe(d.karten[0].id);
    expect((await annehmen(a, holen, T))[1].was).toBe('da');
    const code = funk({ t: 'c', x: await B.einmalCode(b, mama, 'v1', 2, T) });
    [a] = await annehmen(a, code, T); [d] = await annehmen(d, code, T);
    await expect(annehmen(a, code, T)).rejects.toThrow('schon');
    await expect(annehmen(leer(), code, T)).rejects.toThrow('Karte holen');
    if (code.t !== 'c') throw 0;
    await expect(annehmen(a, { t: 'c', x: { ...code.x, id: 'neu', n: 9 } }, T)).rejects.toThrow('nicht echt');
    expect([ansicht(a.karten[0], T).punkte, ansicht(a.karten[0], T).vorgemerkt]).toEqual([2, 2]);
    let bon; [b, bon] = await B.kasse(b, mama, await zeigeCode(a.karten[0], T + 5), T + 5);
    expect([bon.neu, bon.gebucht]).toEqual([true, 2]);
    // Quittung verpasst: Derselbe Code kommt noch einmal mit, zählt aber nicht doppelt und gilt nicht als abgelehnt
    [b, bon] = await B.kasse(b, mama, await zeigeCode(a.karten[0], T + 6), T + 6);
    expect([bon.gebucht, bon.nein.length, (await B.standVon(b, bon.karte, T + 6)).punkte]).toEqual([0, 0, 2]);
    [a] = await annehmen(a, funk({ t: 'q', x: await B.quittung(b, mama, bon.karte, T + 7) }), T + 7);
    expect([ansicht(a.karten[0], T).punkte, a.karten[0].codes.length]).toEqual([2, 0]);
    [b, bon] = await B.kasse(b, mama, await zeigeCode(d.karten[0], T + 8), T + 8);
    expect(bon.nein[0].grund).toContain('schon benutzt');
    [d] = await annehmen(d, funk({ t: 'q', x: await B.quittung(b, mama, bon.karte, T + 9, bon.nein.map((x) => x.id)) }), T + 9);
    expect([ansicht(d.karten[0], T).punkte, d.karten[0].abgelehnt]).toEqual([0, 1]);
    const [n, id] = await neueRunde(a, a.karten[0].id, T);
    expect([n.karten.length, n.karten[0].id === id, n.karten[0].stand.punkte]).toEqual([2, true, 0]);
  });
  it('Fremde Karten und erfundene Nummern kommen nicht ins Stempelbuch', async () => {
    const { b, k } = await start();
    const [s] = await annehmen(leer(), { t: 'e', x: await B.einladung(b, mama, { vorlage: 'v1' }, T) }, T);
    await expect(B.kasse(B.neuesBuch(papa, 'Laden'), papa, await zeigeCode(s.karten[0], T), T)).rejects.toThrow('anderen Stempelbuch');
    await expect(B.kasse(b, mama, await zeigeCode({ ...s.karten[0], id: 'ausgedacht' }, T), T)).rejects.toThrow('gibt es hier nicht');
    await expect(B.kasse(B.loeschen(b, k), mama, await zeigeCode({ ...s.karten[0], id: k }, T), T)).rejects.toThrow('gelöscht');
  });
  it('Zwei Kassen ohne Verbindung legen dieselbe Karte an, der Startbonus zählt einmal', async () => {
    const [x] = await B.karteAnlegen(B.neuesBuch(mama, 'Laden'), mama, { ...v, regeln: [...v.regeln, { t: 'startbonus', n: 1 }] }, [], T);
    const b = B.koppeln(x, { id: papa.id, name: 'Kasse 2', pub: papa.pub });
    const [s] = await annehmen(leer(), { t: 'e', x: await B.einladung(b, mama, { vorlage: 'v1' }, T) }, T);
    const [b1, bon] = await B.kasse(b, mama, await zeigeCode(s.karten[0], T + 1), T + 1);
    const [b2] = await B.kasse(b, papa, await zeigeCode(s.karten[0], T + 2), T + 2);
    for (const z of [B.zusammenfuehren(b1, b2), B.zusammenfuehren(b2, b1)]) expect([z.karten.length, (await B.standVon(z, bon.karte, T + 3)).punkte]).toEqual([2, 1]);
  });
  it('Sicherung enthält beide Rollen, die Sammler-Karte funktioniert danach weiter', async () => {
    const { b } = await start();
    let [s] = await annehmen(leer(), { t: 'e', x: await B.einladung(b, mama, { vorlage: 'v1' }, T) }, T);
    const d = await entsichern(await sichern(await fuerSicherung(b, s), mama, 'Eis am Stiel'), 'Eis am Stiel');
    const r = await ausSicherung(d.inhalt);
    s = vereine(leer(), r.sammlung) as Sammlung;
    expect((await B.kasse(r.buch!, d.schluessel, await zeigeCode(s.karten[0], T + 1), T + 1))[1].neu).toBe(true);
    // Sicherungen aus OG01 enthielten nur das Stempelbuch
    expect((await ausSicherung(JSON.parse(JSON.stringify(b)))).buch?.karten.length).toBe(1);
  });
});
