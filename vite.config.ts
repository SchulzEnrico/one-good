import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const FASSUNG = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15);
/** NF-01: nach dem ersten Laden ohne Internet nutzbar. Speichername beginnt mit „one-good-“ (NF-05). */
function offline(): Plugin {
  return {
    name: 'one-good-offline', apply: 'build',
    generateBundle(_o, bundle) {
      const f = ['./', 'favicon.svg', 'site.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...Object.keys(bundle).filter((x) => x !== 'index.html')];
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const C='one-good-${FASSUNG}',F=${JSON.stringify(f)};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('one-good-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
const c=()=>caches.open(C);
if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-cache'}).then(a=>{if(!a.ok)throw 0;return a}).catch(()=>c().then(x=>x.match('./'))));return}
e.respondWith(c().then(x=>x.match(r,{ignoreVary:true})).then(a=>a||fetch(r)))});
` });
    },
  };
}
/** Eine einzige HTML-Datei zum Ausprobieren (npm run vorschau → vorschau/index.html). */
function eineDatei(): Plugin {
  return {
    name: 'one-good-eine-datei', enforce: 'post',
    generateBundle(_o, bundle) {
      const h = bundle['index.html'];
      if (h?.type !== 'asset') return;
      let s = String(h.source);
      for (const [n, x] of Object.entries(bundle)) {
        if (x.type === 'chunk') { const code = x.code.replace(/<\/script/g, '<\\/script'); s = s.replace(/<script type="module"[^>]*><\/script>/, '').replace('</body>', () => `<script type="module">${code}</script></body>`); delete bundle[n]; }
        else if (n.endsWith('.css')) { s = s.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${String(x.source)}</style>`); delete bundle[n]; }
      }
      s = s.replace('</title>', '</title>\n    <meta name="claude:search" content="Vorschau der App OneGood: digitale Stempelkarten zum Ausprobieren. Bunte Karten anlegen, Aufgaben antippen, ein Stempel schlägt auf die Karte, volle Karten einlösen. Treuekarte, Bonuskarte, Belohnungsplan für Kinder." />');
      h.source = s.replace(/\s*<link rel="(icon|apple-touch-icon|manifest)"[^>]*>/g, '');
    },
  };
}
export default defineConfig(({ mode, command, isPreview }) => {
  const v = mode === 'vorschau';
  return {
    base: (command === 'build' || isPreview) && !v ? '/one-good/' : './',
    define: { __FASSUNG__: JSON.stringify(`${JSON.parse(readFileSync('package.json', 'utf8')).version} vom ${FASSUNG.slice(6, 8)}.${FASSUNG.slice(4, 6)}.${FASSUNG.slice(0, 4)}`), __VORSCHAU__: JSON.stringify(v) },
    plugins: [react(), ...(v ? [eineDatei()] : [offline()])],
    publicDir: v ? false : 'public',
    build: v ? { rollupOptions: { output: { inlineDynamicImports: true } }, outDir: 'vorschau', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false } : {},
    server: { port: 2914, strictPort: true },
  };
});
