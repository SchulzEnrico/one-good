import type { Aktion, Aufgabe, BekannteRegel, Gueltig, Regel } from './types';

type Art = BekannteRegel['t'];
const BEKANNT: readonly string[] = ['ziel', 'praemie', 'gueltig', 'aufgabe', 'aktion', 'startbonus', 'alter', 'frist', 'hoechstzahl'];
export const alle = <A extends Art>(r: Regel[], t: A) => r.filter((x) => x.t === t) as Extract<BekannteRegel, { t: A }>[];
export const eine = <A extends Art>(r: Regel[], t: A) => alle(r, t)[0] as Extract<BekannteRegel, { t: A }> | undefined;
export const ziel = (r: Regel[]): number => eine(r, 'ziel')?.n ?? 10;
export const praemien = (r: Regel[]) => alle(r, 'praemie').sort((a, b) => a.ab - b.ab);
export const hauptpraemie = (r: Regel[]): string => praemien(r).at(-1)?.text ?? '';
/** Kennt diese App-Fassung alle Bausteine? Unbekannte bleiben erhalten, die App bittet um ein Update. */
export const kenntAlles = (r: Regel[]): boolean => r.every((x) => BEKANNT.includes(x.t));

export function aktionLaeuft(a: Aktion, am: number): boolean {
  if ((a.von !== undefined && am < a.von) || (a.bis !== undefined && am > a.bis)) return false;
  const d = new Date(am);
  const h = d.getHours() + d.getMinutes() / 60;
  const ab = a.abStunde ?? 0;
  const bis = a.bisStunde ?? 24;
  const ueberNacht = ab > bis;
  if (ueberNacht ? h < ab && h >= bis : h < ab || h >= bis) return false;
  // Nach Mitternacht zählt bei „22 bis 3 Uhr“ noch der Wochentag, an dem die Aktion begann
  const tag = ueberNacht && h < bis ? (d.getDay() + 6) % 7 : d.getDay();
  return !a.tage?.length || a.tage.includes(tag);
}
/** Mehrere Aktionen zugleich: die beste gilt, sie werden nicht miteinander malgenommen. */
export const besteAktion = (r: Regel[], am: number): Aktion | undefined =>
  alle(r, 'aktion').filter((a) => a.faktor > 1 && aktionLaeuft(a, am)).sort((a, b) => b.faktor - a.faktor)[0];

/** Letzter gültiger Zeitpunkt; Infinity = unbegrenzt. `erster` = Zeit des ersten Stempels. */
export function gueltigBis(g: Gueltig | undefined, erster: number | undefined): number {
  if (!g || g.art === 'immer') return Infinity;
  if (g.art === 'bis' || g.art === 'zeitraum') return g.bis;
  if (erster === undefined) return Infinity;
  const d = new Date(erster);
  if (g.art === 'tage') { d.setDate(d.getDate() + g.tage); return d.getTime(); }
  d.setHours(g.stunde, 0, 0, 0);
  if (d.getTime() <= erster) d.setDate(d.getDate() + 1);
  return d.getTime();
}

/** F-05: Laufende Karten behalten ihre Regeln; übernommen wird nur, was für den Sammler besser ist. */
export function bessereRegeln(alt: Regel[], neu: Regel[]): Regel[] {
  const za = ziel(alt);
  const zn = Math.min(za, ziel(neu));
  const ga = eine(alt, 'gueltig');
  const gn = eine(neu, 'gueltig');
  const laenger = (): Gueltig | undefined => {
    if (!ga || ga.art === 'immer') return ga;
    if (!gn || gn.art === 'immer') return { t: 'gueltig', art: 'immer' };
    if (ga.art === 'tage' && gn.art === 'tage') return gn.tage > ga.tage ? gn : ga;
    if ('bis' in ga && 'bis' in gn) {
      const bis = Math.max(ga.bis, gn.bis);
      return ga.art === 'zeitraum' ? { ...ga, bis } : { ...ga, bis };
    }
    return ga; // nicht vergleichbar → bleibt, wie es war
  };
  const auf = new Map<string, Aufgabe>(alle(alt, 'aufgabe').map((a) => [a.id, a]));
  for (const a of alle(neu, 'aufgabe')) {
    const v = auf.get(a.id);
    auf.set(a.id, v ? { ...a, punkte: Math.max(v.punkte, a.punkte) } : a);
  }
  const akt = new Map<string, Aktion>(alle(alt, 'aktion').map((a) => [a.id, a]));
  for (const a of alle(neu, 'aktion')) if (!akt.has(a.id)) akt.set(a.id, a);
  const rest = alt.filter((r) => !['ziel', 'praemie', 'gueltig', 'aufgabe', 'aktion'].includes(r.t));
  const g = laenger();
  return [
    { t: 'ziel', n: zn },
    ...praemien(alt).map((p) => ({ ...p, ab: p.ab === za ? zn : Math.min(p.ab, zn) })),
    ...(g ? [g] : []), ...auf.values(), ...akt.values(), ...rest,
  ];
}
