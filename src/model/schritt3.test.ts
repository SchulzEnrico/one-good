import { beforeAll, describe, expect, it } from 'vitest';
import * as B from './buch';
import { entsichern, neuerSchluessel, sichern, type Schluessel } from './krypto';
import { bilder, lies, sammelBilder, schreibe, type Nachricht } from './nachricht';
import { annehmen, ansicht, bekommen, leer, neueRunde, vereine, zeigeCode, type Sammlung } from './sammlung';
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
    expect(() => lies('https://example.org')).toThrow('kein Code von OneGood');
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
    await expect(B.kasse(b, mama, await zeigeCode(dieb.karten[0], T + 30), T + 30)).rejects.toThrow('anderen Handy');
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
  it('F-69: Ein Code bringt Karte und Stempel, auch mehrmals und auf ein leeres Handy', async () => {
    let { b, k } = await start();
    const post = async (t: number) => funk({ t: 'e', x: await B.einladung(b, mama, { karte: k }, t) });
    [b] = await B.stempeln(b, mama, k, { punkte: 2 }, T);
    let [s] = await annehmen(leer(), await post(T + 1), T + 1);
    expect(ansicht(s.karten[0], T + 1).punkte).toBe(2);
    const alt = await post(T + 2);
    [b] = await B.stempeln(b, mama, k, { punkte: 1 }, T + 3);
    let f;
    [s, f] = await annehmen(s, await post(T + 4), T + 4);
    expect([f.was, f.vorher, ansicht(s.karten[0], T + 4).punkte, s.karten.length]).toEqual(['quittung', 2, 3, 1]);
    // Der ältere Link aus der Nachricht darunter ändert nichts und meldet keinen Fehler
    [s, f] = await annehmen(s, alt, T + 5);
    expect([f.was, ansicht(s.karten[0], T + 5).punkte]).toEqual(['da', 3]);
    while (!(await B.standVon(b, k, T + 6)).voll) [b] = await B.stempeln(b, mama, k, { punkte: 1 }, T + 6);
    const st = await B.standVon(b, k, T + 7);
    [b] = await B.einloesen(b, mama, k, st.ziel, T + 7);
    [s] = await annehmen(s, await post(T + 8), T + 8);
    expect(ansicht(s.karten[0], T + 8).fertig?.am).toBe(T + 7);
    // Speicher geleert: Derselbe Link bringt alles zurück, auch dass sie eingelöst ist
    const [leeres] = await annehmen(leer(), await post(T + 9), T + 9);
    expect(ansicht(leeres.karten[0], T + 9).fertig?.am).toBe(T + 7);
    // Verändert: abgelehnt
    const m = await post(T + 10);
    await expect(annehmen(s, m.t === 'e' ? { t: 'e', x: { ...m.x, stand: { ...m.x.stand!, fertig: 0 } } } : m, T + 10)).rejects.toThrow('nicht echt');
  });
  it('F-69: Ein Stempel-Code bringt die Karte gleich mit, volle Karten beginnen eine neue', async () => {
    const { b } = await start();
    const code = async (n: number, t: number) => funk({ t: 'c', x: await B.einmalCode(b, mama, 'v1', n, t), e: await B.einladung(b, mama, { vorlage: 'v1' }, t) });
    let [s] = await annehmen(leer(), await code(1, T), T);
    expect([s.karten.length, ansicht(s.karten[0], T).punkte]).toEqual([1, 1]);
    [s] = await annehmen(s, await code(100, T + 1), T + 1);
    expect([s.karten.length, ansicht(s.karten[0], T + 1).voll]).toEqual([1, true]);
    [s] = await annehmen(s, await code(1, T + 2), T + 2);
    expect(s.karten.map((x) => ansicht(x, T + 2).punkte)).toEqual([1, 101]);
  });
  it('F-73: „Hab ich bekommen“ schließt nur die Anzeige ab, das Stempelbuch entscheidet', async () => {
    let { b } = await start();
    [b] = await B.karteAnlegen(b, mama, b.vorlagen[0], [], T, 0, 'karte73');
    const post = async (t: number) => funk({ t: 'e', x: await B.einladung(b, mama, { karte: 'karte73' }, t) });
    let [s] = await annehmen(leer(), await post(T + 1), T + 1);
    expect(() => bekommen(s, 'karte73', true, T + 2)).toThrow('fehlen noch');
    while (!(await B.standVon(b, 'karte73', T + 3)).voll) [b] = await B.stempeln(b, mama, 'karte73', { punkte: 1 }, T + 3);
    const alt = await post(T + 4);
    [s] = await annehmen(s, alt, T + 4);
    s = bekommen(s, 'karte73', true, T + 10);
    expect(ansicht(s.karten[0], T + 10).fertig).toEqual({ am: T + 10 });
    // Beim Ausgeber ist damit nichts eingelöst, und ein alter Link öffnet die Karte nicht wieder
    expect((await B.standVon(b, 'karte73', T + 10)).abgeschlossen).toBeUndefined();
    [s] = await annehmen(s, alt, T + 11);
    expect(ansicht(s.karten[0], T + 11).fertig).toBeTruthy();
    s = bekommen(s, 'karte73', false, T + 12);
    expect(ansicht(s.karten[0], T + 12).fertig).toBeUndefined();
    // Neuerer Stand ohne Einlösung: Der Ausgeber hat recht
    s = bekommen(s, 'karte73', true, T + 13);
    [s] = await annehmen(s, await post(T + 14), T + 14);
    expect(ansicht(s.karten[0], T + 14).fertig).toBeUndefined();
    [b] = await B.einloesen(b, mama, 'karte73', (await B.standVon(b, 'karte73', T + 15)).ziel, T + 15);
    await expect(B.einloesen(b, mama, 'karte73', 3, T + 16)).rejects.toThrow('schon eingelöst');
    [s] = await annehmen(s, await post(T + 17), T + 17);
    expect(() => bekommen(s, 'karte73', false, T + 18)).toThrow('schon als eingelöst');
  });
});

describe('Papier und Uhr (F-31, F-32)', () => {
  const papier = async (b: Stempelbuch, k: string) => { const m = funk({ t: 'p', x: { karte: k, papier: (await B.standVon(b, k, T + 9e6)).papier } }); if (m.t !== 'p') throw 0; return m.x; };
  it('Fester Code findet die Karte, ein neuer macht den alten ungültig', async () => {
    let { b, k } = await start();
    await expect(B.papierPruefen(b, { karte: k, papier: '' }, T)).rejects.toThrow('gilt nicht mehr');
    b = await B.drucken(b, mama, k, T); const alt = await papier(b, k);
    expect(await B.papierPruefen(b, alt, T)).toMatchObject({ karte: k, papier: true });
    b = await B.drucken(b, mama, k, T + 1);
    await expect(B.papierPruefen(b, alt, T + 2)).rejects.toThrow('gilt nicht mehr');
    expect(await B.papierPruefen(b, await papier(b, k), T + 2)).toMatchObject({ karte: k });
    expect((await B.standVon(b, k, T + 2)).neuereApp).toBe(false);
    expect(schreibe({ t: 'p', x: alt }).length).toBeLessThan(60);
  });
  it('Kopie einer eingelösten Karte bringt keine zweite Prämie, fremde und erfundene Codes nichts', async () => {
    let { b, k } = await start();
    b = await B.drucken(b, mama, k, T); const c = await papier(b, k);
    [b] = await B.stempeln(b, mama, k, { name: 'x', punkte: 3 }, T + 1); [b] = await B.einloesen(b, mama, k, 3, T + 2);
    expect((await B.standVon(b, (await B.papierPruefen(b, c, T + 3)).karte, T + 3)).bereit).toEqual([]);
    await expect(B.einloesen(b, mama, k, 3, T + 4)).rejects.toThrow();
    await expect(B.papierPruefen(B.neuesBuch(papa, 'Laden'), c, T)).rejects.toThrow('von jemand anderem');
    await expect(B.papierPruefen(b, { karte: k, papier: 'erfunden' }, T)).rejects.toThrow('gilt nicht mehr');
  });
});
