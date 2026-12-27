import { useState } from 'react';
import { nummer } from '../model/krypto';
import { alle, eine, hauptpraemie, ziel } from '../model/regeln';
import { FASSUNG, type Aktion, type Aufgabe, type Gueltig, type Regel, type Vorlage } from '../model/types';
import { Bildwahl } from './Bildwahl';
import { Bild, FARBEN, Icon } from './deko';
import { Stempelkarte } from './Stempelkarte';
import { Fenster, Rad, Zaehler, fehlerText } from './teile';

const A = (name: string, punkte = 1): Aufgabe => ({ t: 'aufgabe', id: nummer(6), name, punkte });
const MUSTER: { name: string; symbol: string; farbe: string; n: number; praemie: string; auf: () => Aufgabe[] }[] = [
  { name: 'Haushaltsheld', symbol: 'haus', farbe: 'zitrone', n: 10, praemie: 'Kinoabend', auf: () => [A('Müll rausbringen'), A('Abwasch', 2), A('Rasen mähen', 5)] },
  { name: 'Hausaufgaben', symbol: 'buch', farbe: 'himmel', n: 10, praemie: 'Freibad', auf: () => [A('Schularbeiten fertig'), A('Eine halbe Stunde gelesen')] },
  { name: 'Zimmer-Profi', symbol: 'stern', farbe: 'flieder', n: 5, praemie: 'Lieblingsessen', auf: () => [A('Zimmer aufgeräumt')] },
  { name: 'Kaffeekarte', symbol: 'tasse', farbe: 'koralle', n: 10, praemie: '1 Kaffee gratis', auf: () => [A('Kaffee gekauft')] },
  { name: 'Haarschnitt', symbol: 'schere', farbe: 'himbeere', n: 8, praemie: '1 Schnitt gratis', auf: () => [A('Haarschnitt')] },
  { name: 'Einen gut', symbol: 'daumen', farbe: 'limette', n: 3, praemie: 'Du hast einen gut', auf: () => [A('Geholfen')] },
];
const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const tag = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const vonTag = (s: string, ende = false) => { const [j, m, d] = s.split('-').map(Number); return ende ? new Date(j, m - 1, d, 23, 59, 59, 999).getTime() : new Date(j, m - 1, d).getTime(); };

/** F-74: Wo liegt die Karte? Auf einem anderen Handy erscheint der Code dafür von selbst. Die letzte Wahl gilt weiter */
export type Ort = 'hier' | 'handy' | 'papier';
const ORT = 'onegood.ort';
const letzterOrt = (): Ort => { try { const o = localStorage.getItem(ORT); return o === 'handy' || o === 'papier' ? o : 'hier'; } catch { return 'hier'; } };

export function Editor({ alt, namen, wer: werAlt, zu, fertig }: { alt?: Vorlage; namen: string[]; wer?: string; zu: () => void; fertig: (v: Vorlage, wer: string[], ort: Ort) => Promise<void> }) {
  const r0 = alt?.regeln ?? [];
  const [name, setName] = useState(alt?.name ?? MUSTER[0].name);
  const [symbol, setSymbol] = useState(alt?.symbol ?? MUSTER[0].symbol);
  const [farbe, setFarbe] = useState(alt?.farbe ?? MUSTER[0].farbe);
  const [n, setN] = useState(alt ? ziel(r0) : MUSTER[0].n);
  const [praemie, setPraemie] = useState(alt ? hauptpraemie(r0) : MUSTER[0].praemie);
  const [auf, setAuf] = useState<Aufgabe[]>(() => (alt ? alle(r0, 'aufgabe') : MUSTER[0].auf()));
  const g0 = eine(r0, 'gueltig');
  const [art, setArt] = useState<Gueltig['art']>(g0?.art ?? 'immer');
  const [tage, setTage] = useState(g0?.art === 'tage' ? g0.tage : 30);
  const [von, setVon] = useState(tag(g0?.art === 'zeitraum' ? g0.von : Date.now()));
  const [bis, setBis] = useState(tag(g0 && 'bis' in g0 ? g0.bis : Date.now() + 30 * 864e5));
  const [aktion, setAktion] = useState<Aktion | undefined>(() => eine(r0, 'aktion'));
  const [wer, setWer] = useState<string[]>([]);
  const [ort, setOrt] = useState(letzterOrt);
  const [neuer, setNeuer] = useState('');
  const [muster, setMuster] = useState(alt ? -1 : 0);
  const [fehler, setFehler] = useState('');
  const [laeuft, setLaeuft] = useState(false);

  const nimm = (i: number) => { const m = MUSTER[i]; setMuster(i); setName(m.name); setSymbol(m.symbol); setFarbe(m.farbe); setN(m.n); setPraemie(m.praemie); setAuf(m.auf()); };
  const alleNamen = [...new Set([...namen, ...wer])];
  const dazu = () => { const x = neuer.trim(); if (x) { setWer([...new Set([...wer, x])]); setNeuer(''); } };
  const speichern = async () => {
    const aufg = auf.map((a) => ({ ...a, name: a.name.trim() })).filter((a) => a.name);
    if (!name.trim()) return setFehler('Die Karte braucht noch einen Namen.');
    if (!praemie.trim()) return setFehler('Was gibt es, wenn die Karte voll ist? Bitte die Prämie eintragen.');
    if (!aufg.length) return setFehler('Wofür gibt es Stempel? Bitte mindestens eine Aufgabe eintragen.');
    if (art === 'zeitraum' && von > bis) return setFehler('Beim Zeitraum liegt das Ende vor dem Anfang.');
    if ((art === 'bis' || art === 'zeitraum') && (!bis || vonTag(bis, true) < Date.now())) return setFehler('Das Enddatum liegt in der Vergangenheit.');
    const g: Gueltig = art === 'tage' ? { t: 'gueltig', art, tage } : art === 'nacht' ? { t: 'gueltig', art, stunde: 6 } : art === 'bis' ? { t: 'gueltig', art, bis: vonTag(bis, true) } : art === 'zeitraum' ? { t: 'gueltig', art, von: vonTag(von), bis: vonTag(bis, true) } : { t: 'gueltig', art: 'immer' };
    // Bausteine, die dieses Fenster nicht zeigt, bleiben unverändert erhalten
    const rest = r0.filter((x) => !['ziel', 'gueltig', 'aufgabe', 'aktion', 'praemie'].includes(x.t));
    const zwischen = alle(r0, 'praemie').filter((p) => p.ab < ziel(r0) && p.ab < n);
    const regeln: Regel[] = [{ t: 'ziel', n }, ...zwischen, { t: 'praemie', ab: n, text: praemie.trim() }, g, ...aufg, ...(aktion ? [aktion] : []), ...rest];
    const mit = [...new Set([...wer, ...(neuer.trim() ? [neuer.trim()] : [])])];
    setLaeuft(true); setFehler('');
    try { if (!alt) localStorage.setItem(ORT, ort); } catch { /* dann ohne Merken */ }
    try { await fertig({ v: FASSUNG, id: alt?.id ?? nummer(), ausgeber: alt?.ausgeber ?? '', stand: alt?.stand ?? 1, name: name.trim(), symbol, farbe, regeln }, mit, ort); } catch (e) { setFehler(fehlerText(e)); setLaeuft(false); }
  };
  const setzA = (i: number, x: Partial<Aufgabe>) => setAuf(auf.map((a, j) => (j === i ? { ...a, ...x } : a)));
  const beispiel = Array.from({ length: Math.min(3, n - 1) }, (_, i) => ({ id: `vorschau${symbol}`, i }));

  return (
    <Fenster titel={alt ? 'Karte ändern' : 'Neue Karte'} zu={zu} klasse="fenster--editor"
      fuss={<><p className="fehler" role="alert">{fehler}</p><button type="button" className="los" data-e="anlegen" disabled={laeuft} onClick={() => void speichern()}>{alt ? 'Änderungen speichern' : wer.length > 1 ? `${wer.length} Karten anlegen` : 'Karte anlegen'}</button></>}
      kinder={<div className="editor">
        <div className="editor__karte" data-e="vorschau"><Stempelkarte v={{ name, symbol, farbe }} n={n} punkte={beispiel} praemie={praemie} wer={wer.join(' · ') || werAlt} /></div>
        <div className="editor__form">
          {!alt && <section data-e="muster"><h3>Womit anfangen?</h3><div className="muster">{MUSTER.map((m, i) => <button type="button" key={m.name} aria-pressed={muster === i} style={{ '--papier': FARBEN[m.farbe].papier, '--schrift': FARBEN[m.farbe].schrift } as React.CSSProperties} onClick={() => nimm(i)}><Bild s={m.symbol} />{m.name}</button>)}</div></section>}
          {alt && <p className="hinweis">Solange noch kein Stempel auf der Karte ist, gilt jede Änderung sofort. Danach bekommt sie nur, was für den Sammler besser ist, zum Beispiel weniger Stempel oder mehr Punkte. Name, Bild und Farbe gelten sofort.</p>}
          <label className="eingabe" data-e="kartenname">Name der Karte<input value={name} maxLength={28} onChange={(e) => setName(e.target.value)} /></label>
          {!alt && <section data-e="fuerwen"><h3>Für wen?</h3>
            {alleNamen.length > 0 && <div className="wahl">{alleNamen.map((x) => <button type="button" key={x} aria-pressed={wer.includes(x)} onClick={() => setWer(wer.includes(x) ? wer.filter((y) => y !== x) : [...wer, x])}>{x}</button>)}</div>}
            <div className="zeile"><input aria-label="Name eintragen" placeholder="Name eintragen" value={neuer} maxLength={24} onChange={(e) => setNeuer(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); dazu(); } }} /><button type="button" className="rund" aria-label="Name hinzufügen" onClick={dazu}><Icon n="plus" /></button></div>
            <p className="hinweis">Mehrere Namen ergeben je eine eigene Karte. Namen bleiben auf diesem Gerät.</p></section>}
          {!alt && <section data-e="ort"><Rad name="Die Karte liegt" wert={ort} setze={setOrt} wahl={[['hier', 'nur hier'], ['handy', 'auf einem Handy'], ['papier', 'auf Papier']]} />
            <p className="hinweis">{{ hier: 'Du führst sie auf diesem Gerät.', handy: 'Nach dem Anlegen und nach jedem Stempel erscheint von selbst der Code für das andere Handy.', papier: 'Nach dem Anlegen kannst du sie gleich drucken.' }[ort]}</p></section>}
          <section className="paar" data-e="ziel"><div><h3>Stempel bis zur Prämie</h3><Zaehler name="Stempel bis zur Prämie" wert={n} von={1} bis={50} setze={setN} /></div>
            <label className="eingabe">Das gibt es dafür<input value={praemie} maxLength={40} onChange={(e) => setPraemie(e.target.value)} /></label></section>
          <section data-e="aufgaben"><h3>Wofür gibt es Stempel?</h3>
            <ul className="aufgaben">{auf.map((a, i) => <li key={a.id}><input aria-label={`Aufgabe ${i + 1}`} value={a.name} maxLength={40} onChange={(e) => setzA(i, { name: e.target.value })} /><Zaehler name={`Stempel für ${a.name || 'diese Aufgabe'}`} wert={a.punkte} von={1} bis={20} setze={(punkte) => setzA(i, { punkte })} /><button type="button" className="rund rund--rot" aria-label={`${a.name || 'Aufgabe'} löschen`} disabled={auf.length < 2} onClick={() => setAuf(auf.filter((_, j) => j !== i))}><Icon n="eimer" g={20} /></button></li>)}</ul>
            <button type="button" className="knopf" onClick={() => setAuf([...auf, A('')])}><Icon n="plus" g={20} />Aufgabe hinzufügen</button></section>
          <Bildwahl wert={symbol} setze={setSymbol} />
          <section data-e="farbe"><h3>Farbe</h3><div className="farben">{Object.entries(FARBEN).map(([k, f]) => <button type="button" key={k} aria-label={f.name} title={f.name} aria-pressed={farbe === k} style={{ background: f.papier, color: f.tinte }} onClick={() => setFarbe(k)}><i style={{ background: f.tinte }} /></button>)}</div></section>
          <section data-e="gueltig"><Rad name="Gültig" wert={art} setze={setArt} wahl={[['immer', 'unbegrenzt'], ['tage', 'Tage ab 1. Stempel'], ['bis', 'bis zu einem Tag'], ['nacht', 'nur heute Nacht'], ['zeitraum', 'von … bis']]} />
            {art === 'tage' && <Zaehler name="Tage gültig" wert={tage} von={1} bis={730} setze={setTage} />}
            {art === 'nacht' && <p className="hinweis">Ab dem ersten Stempel bis 6 Uhr morgens.</p>}
            {(art === 'bis' || art === 'zeitraum') && <div className="paar">{art === 'zeitraum' && <label className="eingabe">Von<input type="date" value={von} onChange={(e) => e.target.value && setVon(e.target.value)} /></label>}<label className="eingabe">{art === 'bis' ? 'Letzter Tag' : 'Bis'}<input type="date" value={bis} onChange={(e) => e.target.value && setBis(e.target.value)} /></label></div>}</section>
          <section data-e="aktion"><Rad name="Aktion" wert={String(aktion?.faktor ?? 1)} wahl={[['1', 'keine'], ['2', 'doppelte Stempel'], ['3', 'dreifache Stempel']]} setze={(f) => setAktion(f === '1' ? undefined : { ...(aktion ?? { t: 'aktion', id: nummer(6), tage: [] }), name: f === '2' ? 'Doppelte Stempel' : 'Dreifache Stempel', faktor: Number(f) })} />
            {aktion && <><div className="wahl wahl--tage" role="group" aria-label="An diesen Tagen">{[1, 2, 3, 4, 5, 6, 0].map((d) => <button type="button" key={d} aria-pressed={!!aktion.tage?.includes(d)} onClick={() => setAktion({ ...aktion, tage: aktion.tage?.includes(d) ? aktion.tage.filter((x) => x !== d) : [...(aktion.tage ?? []), d] })}>{TAGE[d]}</button>)}</div>
              <div className="paar">{(['abStunde', 'bisStunde'] as const).map((k) => <label className="eingabe" key={k}>{k === 'abStunde' ? 'Ab' : 'Bis'}<select value={aktion[k] ?? (k === 'abStunde' ? 0 : 24)} onChange={(e) => setAktion({ ...aktion, [k]: Number(e.target.value) })}>{Array.from({ length: 25 }, (_, h) => <option key={h} value={h}>{h} Uhr</option>)}</select></label>)}</div>
              <p className="hinweis">{aktion.tage?.length ? 'Gilt an den gewählten Tagen.' : 'Ohne gewählten Tag gilt die Aktion jeden Tag.'}</p></>}</section>
        </div>
      </div>} />
  );
}
