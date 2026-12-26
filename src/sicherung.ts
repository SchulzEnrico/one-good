/** Inhalt der Sicherungsdatei (F-40): Stempelbuch und Sammlung. Schlüssel reisen nur in der verschlüsselten Datei. */
import { ausJwk, alsJwk } from './model/krypto';
import { leer, type SammelKarte, type Sammlung } from './model/sammlung';
import type { Stempelbuch } from './model/types';

export async function fuerSicherung(buch: Stempelbuch, s: Sammlung) {
  return { buch, sammlung: { ...s, karten: await Promise.all(s.karten.map(async (k) => ({ ...k, schluessel: await alsJwk(k.schluessel) }))) } };
}
export async function ausSicherung(x: unknown): Promise<{ buch?: Stempelbuch; sammlung: Sammlung }> {
  const o = x as { ausgeber?: unknown; buch?: Stempelbuch; sammlung?: { v: number; karten: (Omit<SammelKarte, 'schluessel'> & { schluessel: Awaited<ReturnType<typeof alsJwk>> })[] } };
  const buch = (o?.ausgeber ? o : o?.buch) as Stempelbuch | undefined; // OG01: nur das Stempelbuch
  if (!buch?.ausgeber?.id || !Array.isArray(buch.buchungen)) throw new Error('In dieser Datei ist kein Stempelbuch.');
  return { buch, sammlung: o.sammlung ? { v: o.sammlung.v, karten: await Promise.all(o.sammlung.karten.map(async (k) => ({ ...k, schluessel: await ausJwk(k.schluessel) }))) } : leer() };
}
