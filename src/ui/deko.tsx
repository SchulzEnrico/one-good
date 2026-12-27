import type { CSSProperties } from 'react';
import { BEREICHE, type Symbol } from './icons';

/* ---- Emaille: Die Farbe einer Karte steckt nur in ihren Stempeln. `schrift` ist das Bild darauf. ---- */
export const FARBEN: Record<string, { name: string; papier: string; schrift: string; tinte: string }> = Object.fromEntries(([
  ['koralle', 'Rostrot', '#d04a26', '#fff'], ['zitrone', 'Bernstein', '#e0a22c', '#241800'], ['limette', 'Grün', '#4f8f38', '#fff'], ['himmel', 'Blau', '#2f7cc9', '#fff'],
  ['flieder', 'Violett', '#7f5fd0', '#fff'], ['himbeere', 'Himbeere', '#c93a68', '#fff'], ['papier', 'Silber', '#b9c0ca', '#17191d'], ['nacht', 'Nachtblau', '#4558b5', '#fff'],
] as const).map(([k, name, f, schrift]) => [k, { name, papier: f, schrift, tinte: f }]));
export const farbe = (f: string) => FARBEN[f] ?? FARBEN.koralle;
export const farbStil = (f: string): CSSProperties => { const x = farbe(f); return { '--papier': x.papier, '--schrift': x.schrift, '--tinte': x.tinte } as CSSProperties; };

/* ---- Stempelbilder: gefüllte Formen auf 24 × 24, Aussparungen über evenodd ---- */
export const EIGENE: Record<string, Symbol> = {
  stern: { name: 'Stern', such: 'sterne punkt', d: 'M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z' },
  herz: { name: 'Herz', such: 'liebe', d: 'M12 21.3C4.6 15.6 1.6 12 1.6 7.9 1.6 4.8 4 2.6 6.8 2.6c2.1 0 4 1.100 5.200 3 1.200-1.900 3.100-3 5.200-3 2.800 0 5.200 2.200 5.200 5.300 0 4.100-3 7.700-10.400 13.400z' },
  smile: { name: 'Lachen', such: 'smiley freude gesicht', d: 'M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM8.300 7.200a1.700 2.200 0 1 1 0 4.400 1.700 2.200 0 0 1 0-4.400zM15.700 7.200a1.700 2.200 0 1 1 0 4.400 1.700 2.200 0 0 1 0-4.400zM5.800 13.600h12.400a6.200 5.600 0 0 1-12.400 0z' },
  haken: { name: 'Haken', such: 'erledigt geschafft fertig', d: 'M9.300 20.600L1.700 13l3.500-3.500 4.100 4.100L18.800 4l3.500 3.500z' },
  krone: { name: 'Krone', such: 'könig prinzessin', d: 'M1.800 5.500l5.200 4.700L12 2.500l5 7.700 5.200-4.700-1.700 11.500h-17zM3.600 18.700h16.800v2.800H3.600z' },
  blitz: { name: 'Blitz', such: 'strom schnell energie', d: 'M14.200 1L3.600 13.800h6.600L8.600 23 20.400 9.400h-7.200z' },
  pfote: { name: 'Pfote', such: 'hund katze tier hundesalon', d: 'M12 11.200c3.500 0 6.700 4 6.700 7.300 0 2.200-1.500 3.200-3.200 3.200-1.300 0-2.200-.8-3.500-.8s-2.200.8-3.500.8c-1.700 0-3.200-1-3.200-3.200 0-3.300 3.200-7.300 6.700-7.300zM8.600 2.200a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400zM15.400 2.200a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400zM3.600 7.600a2.100 2.900 0 1 1 0 5.800 2.100 2.900 0 0 1 0-5.800zM20.400 7.600a2.100 2.900 0 1 1 0 5.800 2.100 2.900 0 0 1 0-5.800z' },
  tasse: { name: 'Tasse', such: 'kaffee tee café', d: 'M2.500 8.500h14.700v1.300h1.300a3.700 3.700 0 0 1 0 7.400h-1.900A6.800 6.800 0 0 1 10 21.300a7.200 7.200 0 0 1-7.500-7.200zM17.200 12.200v2.600h1.200a1.300 1.300 0 0 0 0-2.600zM6 2.200h2v4.300H6zM11.300 2.200h2v4.300h-2z' },
  glas: { name: 'Glas', such: 'cocktail bar getränk', d: 'M1.800 3h20.400l-8.700 9.700v6.500h4v2.500h-11v-2.500h4v-6.500zM7 5.600l2 2.200h6l2-2.200z' },
  schere: { name: 'Schere', such: 'friseur haarschnitt basteln', d: 'M5.300 14.200a4 4 0 1 0 3.900 4.900l2.800-4.700 2.800 4.700a4 4 0 1 0 2.300-4.500L14 10.900 18.500 2l-2.700-.6L12 8 8.200 1.400 5.500 2 10 10.900l-3 3.700a4 4 0 0 0-1.700-.4zM5.300 16.700a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM18.700 16.700a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z' },
  buch: { name: 'Buch', such: 'lesen lernen schule', d: 'M1.500 4c4-1.300 7.300-1 9.700.8v16c-2.400-1.700-5.700-2-9.700-.8zM22.500 4c-4-1.300-7.300-1-9.700.8v16c2.400-1.700 5.700-2 9.700-.8z' },
  blatt: { name: 'Blatt', such: 'natur garten pflanze', d: 'M21.800 2.200C9 1.500 2.300 6.500 2.900 14.200c.1 1.300.5 2.500 1 3.500C7 13 10.600 10 15.200 8 10.700 11.300 7.300 15 4.500 21.800l2.600.4c.5-1.200 1-2.300 1.500-3.300 8.800 1.300 13.500-5 13.200-16.700z' },
  mond: { name: 'Mond', such: 'nacht schlafen', d: 'M14.500 1.700A10.500 10.500 0 1 0 22.300 15 8.700 8.700 0 0 1 14.500 1.700z' },
  ball: { name: 'Ball', such: 'fußball sport', d: 'M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM12 7l4.600 3.300-1.800 5.400H9.200l-1.800-5.400zM11 3.800v1.800L6.800 8.700 5 8.100A8.300 8.300 0 0 1 11 3.800zM13 3.800A8.300 8.300 0 0 1 19 8.100l-1.800.6L13 5.600zM3.700 11l1.800.6 1.600 4.900L6 18a8.300 8.300 0 0 1-2.300-7zM20.300 11A8.300 8.300 0 0 1 18 18l-1.100-1.500 1.600-4.900zM9.300 18h5.400l1.100 1.600a8.400 8.400 0 0 1-7.600 0z' },
  daumen: { name: 'Daumen hoch', such: 'gut super gefällt', d: 'M1.800 10h4.600v11.500H1.800zM8.200 10.300L12.500 1.700c1.900 0 3 1.300 3 3.100l-.6 4h5c1.600 0 2.700 1.400 2.300 3l-1.900 7.700a2.600 2.600 0 0 1-2.500 2H8.200z' },
  haus: { name: 'Haus', such: 'zuhause haushalt', d: 'M12 1.800L1 11.500l1.800 2 1.700-1.500v9.700h5.500v-6h4v6h5.500V12l1.700 1.500 1.800-2-3.500-3.100V3.500h-3v2.300z' },
};
/** Alles, was zur Auswahl steht: zuerst die eigenen Zeichnungen, dann die Sammlung nach Bereichen */
export const AUSWAHL: [string, Record<string, Symbol>][] = [['Beliebt', EIGENE], ...BEREICHE];
export const SYMBOLE: Record<string, Symbol> = Object.assign({}, ...AUSWAHL.map((x) => x[1]));
const I = { drucker: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 13h10v8H7z', einfuegen: 'M9 5H6v16h12V5h-3M9 3h6v4H9zM12 10v7M9 14l3 3 3-3', abgleich: 'M4 9h13l-3.500-3.500M20 15H7l3.500 3.500', stelle: 'M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', frage: 'M8.500 8.800a3.600 3.600 0 1 1 5.200 3.200c-1.200.6-1.700 1.200-1.700 2.500M12 18.800h.01', links: 'M15 5l-7 7 7 7', rechts: 'M9 5l7 7-7 7', spiel: 'M7 4.500l12 7.500-12 7.500z', pause: 'M8 5v14M16 5v14', laut: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400', scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM19 14h1M14 19h1M18.5 18.500h1.500v1.500h-1.500z', handy: 'M7 2.500h10v19H7zM11 18.500h2', teilen: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', bild: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', x: 'M5 5l14 14M19 5L5 19', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', zurueck: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', rad: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M10 14.500v5', stift: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', liste: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', kiste: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4', eimer: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5' };
export const Icon = ({ n, g = 22 }: { n: keyof typeof I; g?: number }) => <svg width={g} height={g} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[n]} /></svg>;
export const Geschenk = () => <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d="M2 7.500h9v4.300H2zM13 7.500h9v4.300h-9zM3.300 13.300H11V22H3.300zM13 13.300h7.700V22H13zM11.300 6.500C6 6.500 5 5 5 3.700 5 2.500 6 1.500 7.300 1.500c2.200 0 3.600 2.200 4 5zM12.700 6.500C18 6.500 19 5 19 3.700c0-1.200-1-2.200-2.300-2.200-2.200 0-3.600 2.200-4 5z" /></svg>;
export const Bild = ({ s }: { s: string }) => <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={(SYMBOLE[s] ?? SYMBOLE.stern).d} /></svg>;

/** Der Stempel zum Draufhauen: gedrechselter Griff in der Farbe der Karte, Chromring, schwarzer Fuß, Gummi. Das Bild der Karte ist in den Griff graviert. */
export const Handstempel = ({ s }: { s: string }) => { const d = (SYMBOLE[s] ?? SYMBOLE.stern).d; return (
  <svg viewBox="0 0 92 122" width="92" height="122" aria-hidden="true">
    <defs>
      <linearGradient id="hsGriff"><stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset=".2" stopColor="#000" stopOpacity=".06" /><stop offset=".34" stopColor="#fff" stopOpacity=".5" /><stop offset=".48" stopColor="#fff" stopOpacity="0" /><stop offset=".74" stopColor="#000" stopOpacity=".16" /><stop offset="1" stopColor="#000" stopOpacity=".58" /></linearGradient>
      <linearGradient id="hsChrom"><stop offset="0" stopColor="#4a4e54" /><stop offset=".3" stopColor="#f6f8fa" /><stop offset=".55" stopColor="#8b9098" /><stop offset=".8" stopColor="#d5d9df" /><stop offset="1" stopColor="#3a3d42" /></linearGradient>
      <linearGradient id="hsFuss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62656e" /><stop offset=".16" stopColor="#33353c" /><stop offset="1" stopColor="#121316" /></linearGradient>
    </defs>
    {[ 'var(--papier)', 'url(#hsGriff)' ].map((x) => <path key={x} fill={x} d="M46 1C64 1 74 12 74 27C74 43 59 49 58 61C57.300 70 64 76 75 80V84H17V80C28 76 34.700 70 34 61C33 49 18 43 18 27C18 12 28 1 46 1Z" />)}
    <g transform="translate(32 14) scale(1.167)" fillRule="evenodd">
      <clipPath id="hsBild"><path d={d} clipRule="evenodd" /></clipPath>
      <path d={d} fill="#fff" opacity=".6" transform="translate(.7 .8)" />
      <path d={d} fill="color-mix(in srgb, var(--papier) 58%, #000)" />
      <g clipPath="url(#hsBild)" fill="#000">{[[0.5, 0.6], [1, 1.2], [1.6, 1.9]].map(([x, y]) => <path key={x} opacity=".3" d={`M-9-9H33V33H-9z${d}`} transform={`translate(${x} ${y})`} />)}</g>
    </g>
    <rect x="14" y="83" width="64" height="6" rx="3" fill="url(#hsChrom)" />
    <rect x="3" y="89" width="86" height="22" rx="7" fill="url(#hsFuss)" /><path d="M9 90.200H83" stroke="#fff" strokeOpacity=".35" strokeWidth="1.200" strokeLinecap="round" />
    <path d="M6 111H86V116.500Q86 120 82.500 120H9.500Q6 120 6 116.500Z" fill="var(--tinte)" /><path d="M6 111H86V113.500H6Z" fill="#000" opacity=".35" />
  </svg>
); };
/** Fester „Zufall“ je Stempel: gleiche Drehung bei jedem Öffnen. */
export const wurf = (s: string, i = 0): number => { let h = 2166136261 ^ i; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; return ((Math.imul(h, 1274126177) >>> 0) % 1000) / 1000; };
/** Ein Abdruck: Ring mit Bild, leicht verdreht, mit fehlender Farbe wie bei einem echten Gummistempel. */
export function Abdruck({ s, id, i = 0, neu, blass }: { blass?: boolean; s: string; id: string; i?: number; neu?: boolean }) {
  const a = wurf(id, i), b = wurf(id, i + 7), c = wurf(id, i + 19);
  return (
    <span className={`abdruck${neu ? ' ist-neu' : ''}${blass ? ' ist-blass' : ''}`} style={{ '--dreh': `${(a - 0.5) * 44}deg`, '--x': `${(b - 0.5) * 9}%`, '--y': `${(c - 0.5) * 9}%`, '--korn': `${Math.round(a * 240)}px ${Math.round(b * 240)}px` } as CSSProperties}>
      <Bild s={s} />
    </span>
  );
}
/** Papier- und Farbkorn einmal beim Start malen und als Maske für alle Abdrücke nutzen. */
export function kornMalen() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  if (!x) return;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'destination-out';
  let z = 7;
  const r = () => ((z = Math.imul(z, 48271) % 2147483647) >>> 0) / 4294967296;
  for (let i = 0; i < 1500; i++) { x.globalAlpha = 0.25 + r() * 0.75; const g = r() ** 6 * 5 + 0.4; x.beginPath(); x.ellipse(r() * 256, r() * 256, g, g * (0.5 + r()), r() * 3, 0, 7); x.fill(); }
  document.documentElement.style.setProperty('--koernung', `url(${c.toDataURL()})`);
}
