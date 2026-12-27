/**
 * Datenmodell für alle Zielgruppen (Lastenheft 7a, NF-13).
 * - Buchungen werden nie geändert, nur ergänzt. Der Kartenstand wird daraus berechnet (stand.ts).
 * - Regeln sind Bausteine. Unbekannte Bausteine und Buchungsarten bleiben erhalten (neuere App-Fassung).
 */
export const FASSUNG = 1;

export type AusgeberArt = 'familie' | 'laden' | 'club' | 'online' | 'freunde';

export interface Geraet { id: string; name: string; pub: string; gesperrtAb?: number; /** Wer es entfernt hat, übernimmt sein Einlöserecht */ gesperrtVon?: string }
export interface Person { id: string; name: string; rechte: string[] }
export interface Ausgeber {
  v: number; id: string; art: AusgeberArt; name: string;
  geraete: Geraet[];
  /** Feste Einlösestelle für neue Karten (Geräte-Nummer) */
  einloesestelle: string;
  personal?: Person[];
  /** Gemeinsamer Schlüssel der eigenen Geräte: Der Abgleich ist damit verschlüsselt (F-23) */
  geheim?: string;
}

export type Gueltig =
  | { t: 'gueltig'; art: 'immer' }
  | { t: 'gueltig'; art: 'bis'; bis: number }
  | { t: 'gueltig'; art: 'tage'; tage: number }
  | { t: 'gueltig'; art: 'nacht'; stunde: number }
  | { t: 'gueltig'; art: 'zeitraum'; von: number; bis: number };
export interface Ziel { t: 'ziel'; n: number }
export interface Praemie { t: 'praemie'; ab: number; text: string }
export interface Aufgabe { t: 'aufgabe'; id: string; name: string; punkte: number }
export interface Aktion { t: 'aktion'; id: string; name: string; faktor: number; von?: number; bis?: number; tage?: number[]; abStunde?: number; bisStunde?: number }
export interface Startbonus { t: 'startbonus'; n: number }
export interface Alter { t: 'alter'; ab: number }
/** Stempel zählt erst nach x Tagen (Rückgabefrist) */
export interface Frist { t: 'frist'; tage: number }
export interface Hoechstzahl { t: 'hoechstzahl'; n: number; jeStunden: number }
export type BekannteRegel = Ziel | Praemie | Gueltig | Aufgabe | Aktion | Startbonus | Alter | Frist | Hoechstzahl;
export type Regel = BekannteRegel | { t: string; [k: string]: unknown };

export interface Vorlage { v: number; id: string; ausgeber: string; stand: number; name: string; symbol: string; farbe: string; regeln: Regel[] }

/** `name` steht nur auf diesem Gerät und nie in einem QR-Code (E1). */
export interface Sammler { id: string; name?: string; pub?: string }
export interface Karte { v: number; id: string; vorlage: string; ausgeber: string; regeln: Regel[]; sammler: Sammler[]; angelegt: number; einloeser: string }

export type BuchungsArt = 'stempel' | 'zurueck' | 'einloesen' | 'weitergabe' | 'sperren' | 'regel' | 'ablage' | 'verbinden'
  /** Fester Code für Papier und Uhr (F-31, F-32). Der letzte gilt */
  | 'druck'
  /** Ohne Karte (`karte` leer): Gerät vorstellen, Gerät entfernen, Name und Einlösestelle des Ausgebers */
  | 'geraet' | 'geraetweg' | 'ausgeber';
export interface Buchung {
  v: number;
  /** Seriennummer – zählt genau einmal */
  id: string;
  art: BuchungsArt | (string & {});
  karte: string;
  n: number;
  am: number;
  geraet: string;
  /** Bezug auf eine andere Seriennummer (zurückgenommener Stempel, eingelöster Einmal-Code) */
  bezug?: string;
  daten?: Record<string, unknown>;
  sig: string;
}
/** Einmal-Code für den Selbstscan: gehört noch zu keiner Karte. */
export interface EinmalCode { v: number; id: string; vorlage: string; n: number; am: number; geraet: string; sig: string }

export interface Stempelbuch {
  v: number; ausgeber: Ausgeber; vorlagen: Vorlage[]; karten: Karte[]; buchungen: Buchung[];
  /** Zuletzt benutzte Zeitmarke je Karten-Code (gegen Bildschirmfotos) */
  gesehen: Record<string, number>;
  geloescht: string[];
  /** Nur auf diesem Gerät: Was die anderen Geräte beim letzten Abgleich schon kannten */
  partner?: Record<string, { am: number; kennt: Kennt }>;
  /** Nur auf diesem Gerät: Aus einer Sicherung geholt und seitdem nicht abgeglichen */
  veraltet?: boolean;
}
/** Prüfsumme und jüngste Zeit, damit beim Abgleich nur Neues über den QR-Code geht */
export interface Kennt { b: Record<string, [string, number]>; k: [string, number]; v: string; g: string }
