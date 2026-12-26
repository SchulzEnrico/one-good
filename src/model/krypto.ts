/** NF-03: digitale Unterschrift nur mit Web Crypto (ECDSA P-256, SHA-256), keine eigene Verschlüsselung. */
const EC = { name: 'ECDSA', namedCurve: 'P-256' } as const;
const SIG = { name: 'ECDSA', hash: 'SHA-256' } as const;
export interface Schluessel { id: string; pub: string; privat: CryptoKey }

export const b64 = (b: ArrayBuffer | Uint8Array): string => {
  let s = '';
  for (const x of b instanceof Uint8Array ? b : new Uint8Array(b)) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const nummer = (bytes = 12): string => b64(crypto.getRandomValues(new Uint8Array(bytes)));

/** Immer gleiche Schreibweise: Schlüssel sortiert, ohne `sig` und ohne undefined. */
export function fest(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(fest).join(',')}]`;
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    return `{${Object.keys(o).filter((k) => k !== 'sig' && o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${fest(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(x);
}
const bytes = (x: unknown) => new TextEncoder().encode(fest(x));

export async function geraeteNummer(pub: string): Promise<string> {
  return b64((await crypto.subtle.digest('SHA-256', unb64(pub))).slice(0, 12));
}
export async function neuerSchluessel(): Promise<Schluessel> {
  // exportierbar, weil die verschlüsselte Sicherung (F-40) den Schlüssel mitnehmen muss
  const k = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']);
  const pub = b64(await crypto.subtle.exportKey('raw', k.publicKey));
  return { id: await geraeteNummer(pub), pub, privat: k.privateKey };
}
export async function unterschreibe<T extends object>(x: T, s: Schluessel): Promise<T & { sig: string }> {
  return { ...x, sig: b64(await crypto.subtle.sign(SIG, s.privat, bytes(x))) };
}
export const alsJwk = async (s: Schluessel): Promise<{ pub: string; privat: JsonWebKey }> => ({ pub: s.pub, privat: await crypto.subtle.exportKey('jwk', s.privat) });
export const ausJwk = async (x: { pub: string; privat: JsonWebKey }): Promise<Schluessel> => ({ id: await geraeteNummer(x.pub), pub: x.pub, privat: await crypto.subtle.importKey('jwk', x.privat, EC, true, ['sign']) });
const offen = new Map<string, Promise<CryptoKey>>();
const pubKey = (p: string) => {
  let k = offen.get(p);
  if (!k) offen.set(p, (k = crypto.subtle.importKey('raw', unb64(p), EC, false, ['verify'])));
  return k;
};
export async function echt(x: { sig: string }, pub: string): Promise<boolean> {
  try {
    return await crypto.subtle.verify(SIG, await pubKey(pub), unb64(x.sig), bytes(x));
  } catch {
    return false;
  }
}

/* ---- Abgleich zwischen den eigenen Geräten (F-23): gepackt und mit AES-GCM verschlüsselt ---- */
export const neuerGeheim = (): string => nummer(32);
const aes = (geheim: string) => crypto.subtle.importKey('raw', unb64(geheim), 'AES-GCM', false, ['encrypt', 'decrypt']);
const durch = async (b: Uint8Array<ArrayBuffer>, s: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
export async function packe(x: unknown, geheim: string): Promise<string> {
  let d: Uint8Array<ArrayBuffer> = new TextEncoder().encode(JSON.stringify(x)), art = 0;
  if (typeof CompressionStream !== 'undefined') try { d = await durch(d, new CompressionStream('deflate-raw')); art = 1; } catch { /* alter Browser: ungepackt */ }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(geheim), d));
  const r = new Uint8Array(13 + c.length);
  r[0] = art; r.set(iv, 1); r.set(c, 13);
  return b64(r);
}
export async function entpacke(s: string, geheim: string): Promise<unknown> {
  const r = unb64(s);
  let d: Uint8Array<ArrayBuffer> = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(1, 13) }, await aes(geheim), r.slice(13)));
  if (r[0]) d = await durch(d, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(d));
}

/* ---- Sicherungsdatei (F-40): AES-GCM, Schlüssel aus dem Passwort per PBKDF2 ---- */
const RUNDEN = 600_000;
async function ausPasswort(pw: string, salz: Uint8Array<ArrayBuffer>, runden: number): Promise<CryptoKey> {
  const roh = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: runden }, roh, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function sichern(inhalt: unknown, s: Schluessel, pw: string): Promise<string> {
  const salz = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const klar = JSON.stringify({ inhalt, ...(await alsJwk(s)) });
  const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ausPasswort(pw, salz, RUNDEN), new TextEncoder().encode(klar));
  return JSON.stringify({ app: 'one-good', v: 1, runden: RUNDEN, salz: b64(salz), iv: b64(iv), daten: b64(d) });
}
export async function entsichern(datei: string, pw: string): Promise<{ inhalt: unknown; schluessel: Schluessel }> {
  let d: { app?: string; runden: number; salz: string; iv: string; daten: string };
  try { d = JSON.parse(datei); } catch { throw new Error('Das ist keine Sicherung von One Good.'); }
  if (d.app !== 'one-good' || !(d.runden > 0 && d.runden <= 5_000_000)) throw new Error('Das ist keine Sicherung von One Good.');
  let klar: ArrayBuffer;
  try {
    klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(d.iv) }, await ausPasswort(pw, unb64(d.salz), d.runden), unb64(d.daten));
  } catch { throw new Error('Das Passwort passt nicht, oder die Datei ist beschädigt.'); }
  const o = JSON.parse(new TextDecoder().decode(klar)) as { inhalt: unknown; pub: string; privat: JsonWebKey };
  return { inhalt: o.inhalt, schluessel: await ausJwk(o) };
}
