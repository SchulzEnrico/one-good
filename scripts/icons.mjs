// Baut src/ui/icons.ts aus scripts/icons.txt und der Sammlung @mdi/js (Lizenz: src/vendor/icons/LICENSE.txt).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const mdi = createRequire(import.meta.url)(process.env.MDI ?? '@mdi/js');
const gruppen = []; const da = new Set(); const fehlt = [];
for (const z of readFileSync(new URL('./icons.txt', import.meta.url), 'utf8').split('\n')) {
  if (!z.trim() || z[0] === '#') continue;
  if (z[0] === '=') { gruppen.push([z.slice(2), []]); continue; }
  const [k, name, such] = z.split('|');
  const d = mdi['mdi' + k.split('-').map((x) => x[0].toUpperCase() + x.slice(1)).join('')];
  if (!d || da.has(k)) { fehlt.push(k); continue; }
  da.add(k); gruppen.at(-1)[1].push(`  '${k}': { name: '${name}', such: '${such}', d: '${d}' },`);
}
if (fehlt.length) { console.error('Fehlt oder doppelt:', fehlt.join(', ')); process.exit(1); }
writeFileSync(new URL('../src/ui/icons.ts', import.meta.url), `/** Erzeugt von scripts/icons.mjs, nicht von Hand ändern. Material Design Icons 7.4.47, Lizenz in src/vendor/icons. Die Schlüssel stehen in Karten und QR-Codes: nie umbenennen oder löschen. */
export interface Symbol { name: string; d: string; /** weitere Suchwörter */ such?: string }
export const BEREICHE: [string, Record<string, Symbol>][] = [
${gruppen.map(([g, l]) => `['${g}', {\n${l.join('\n')}\n}],`).join('\n')}
];
`);
console.log(da.size, 'Icons in', gruppen.length, 'Bereichen');
