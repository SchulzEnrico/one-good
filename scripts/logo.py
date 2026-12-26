"""Zeichnet das Zeichen (F-48): die rote Münze mit der 1, darauf ein runder schwarzer Stempelabdruck: zwei Ringe, dazwischen „DU HAST · EINEN GUT“,
in der Mitte „GOOD“ schräg über der 1. Stellenweise fehlt Farbe. Schrift: Libre Baskerville (OFL), im Zeichen nur als Umriss.
Aufruf im Hauptordner: python3 scripts/logo.py && python3 scripts/symbole.py  (braucht fonttools und brotli)"""
import math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = TTFont('scripts/logo-schrift.woff2')
G, C, E = F.getGlyphSet(), F.getBestCmap(), F['head'].unitsPerEm
CAP = F['OS/2'].sCapHeight or 1530
z = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
def bogen(t, hoch, sp, r, unten=False):
    """Schrift auf dem Kreis um 32/32; r ist der Radius der Buchstabenmitte."""
    s = hoch / CAP; b = [G[C[ord(c)]].width * s for c in t]; p = SVGPathPen(G, z); x = -(sum(b) + sp * (len(t) - 1)) / 2
    for c, br in zip(t, b):
        m = (x + br / 2) / r; a = -m if unten else m; ca, sa = math.cos(a), math.sin(a)
        mx, my = 32 + r * math.sin(m), 32 + (r if unten else -r) * math.cos(m); ox, oy = -br / 2, hoch / 2
        G[C[ord(c)]].draw(TransformPen(p, (s * ca, s * sa, s * sa, -s * ca, mx + ox * ca - oy * sa, my + ox * sa + oy * ca))); x += br + sp
    return p.getCommands()
def gerade(t, hoch, sp):
    s = hoch / CAP; b = [G[C[ord(c)]].width * s for c in t]; p = SVGPathPen(G, z); x = 32 - (sum(b) + sp * (len(t) - 1)) / 2
    for c, br in zip(t, b): G[C[ord(c)]].draw(TransformPen(p, (s, 0, 0, -s, x, 32 + hoch / 2))); x += br + sp
    return p.getCommands()
def flecken(n, gross, saat, r0=0):
    """Stellen ohne Farbe: unregelmäßige Splitter, in Nestern wie bei einem echten Abdruck."""
    q = random.Random(saat); o = ''; nester = [(q.uniform(0, 6.28), q.uniform(9, 30)) for _ in range(9)]
    for _ in range(n):
        if q.random() < .62: a, r = q.choice(nester); cx, cy = 32 + r * math.cos(a) + q.gauss(0, 3.4), 32 + r * math.sin(a) + q.gauss(0, 3.4)
        else: a, r = q.uniform(0, 6.28), 31 * math.sqrt(q.random()); cx, cy = 32 + r * math.cos(a), 32 + r * math.sin(a)
        g = gross * (.18 + q.random() ** 4); k = q.randint(4, 6); st = q.uniform(.5, 1.8); d = q.uniform(0, 3.1)
        pt = [(g * q.uniform(.5, 1.2) * math.cos(6.283 * i / k) * st, g * q.uniform(.5, 1.2) * math.sin(6.283 * i / k)) for i in range(k)]
        pt = [(cx + x * math.cos(d) - y * math.sin(d), cy + x * math.sin(d) + y * math.cos(d)) for x, y in pt]
        o += 'M' + 'L'.join(f'{z(round(x, 1))} {z(round(y, 1))}' for x, y in pt) + 'z'
    return o
EINS = 'M22.5 22.5L33.5 14H40v36h-9V25.8l-4.8 3.7z'
VERLAUF = lambda p: (f'<linearGradient id="{p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f8"/><stop offset=".45" stop-color="#8b9098"/><stop offset=".55" stop-color="#5d6168"/><stop offset="1" stop-color="#d5d9df"/></linearGradient>'
    f'<linearGradient id="{p}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8472a"/><stop offset="1" stop-color="#7d1f0b"/></linearGradient>')
# Die englische Fassung sagt dasselbe: „I owe you one“ heißt „Du hast einen gut“
TEXT = {'de': ('DU HAST', 'EINEN GUT'), 'en': ('I OWE', 'YOU ONE')}
def zeichen(p, sprache='de'):
    ring = lambda r, w: f'<circle cx="32" cy="32" r="{r}" fill="none" stroke-width="{w}"/>'
    return (f'<defs>{VERLAUF(p)}</defs><circle cx="32" cy="32" r="29" fill="url(#{p}r)" stroke="url(#{p}c)" stroke-width="3.5"/>'
        f'<path fill="#fff" transform="translate(32 32) scale(.74) translate(-31.4 -32)" d="{EINS}"/>'
        # Ungleicher Druck: rechts unten etwas schwächer, dazu Splitter ohne Farbe
        f'<linearGradient id="{p}d" gradientUnits="userSpaceOnUse" x1="10" y1="12" x2="54" y2="50"><stop offset="0" stop-color="#e6e6e6"/><stop offset=".7" stop-color="#ececec"/><stop offset="1" stop-color="#bcbcbc"/></linearGradient>'
        f'<mask id="{p}m" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><path fill="url(#{p}d)" d="M0 0h64v64H0z"/><path fill="#000" d="{flecken(300, 1, 17)}"/></mask>'
        f'<g mask="url(#{p}m)" fill="#050506" stroke="#050506"><g transform="rotate(-14 32 32)">{ring(25.4, 2)}{ring(17.2, 1.2)}<circle cx="10.8" cy="32" r="1.15" stroke="none"/><circle cx="53.2" cy="32" r="1.15" stroke="none"/>'
        f'<path stroke-width=".12" d="{bogen(TEXT[sprache][0], 3.9, .9, 21.2)}{bogen(TEXT[sprache][1], 3.9, .8, 21.2, True)}"/><path stroke-width=".5" stroke-linejoin="round" d="{gerade("GOOD", 6.1, .3)}"/></g></g>')
if __name__ == '__main__':
    os.makedirs('docs/Logo', exist_ok=True)
    for sprache, datei in (('de', 'public/favicon.svg'), ('de', 'docs/Logo/One-Good_Logo_DE.svg'), ('en', 'docs/Logo/One-Good_Logo_EN.svg')):
        open(datei, 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d47"/><stop offset="1" stop-color="#1c1d22"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#g)"/><g transform="translate(32 32) scale(.84) translate(-32 -32)">' + zeichen('a', sprache) + '</g></svg>\n')
    t = zeichen('og').replace('stroke-width', 'strokeWidth').replace('stroke-linejoin', 'strokeLinejoin').replace('stop-color', 'stopColor')
    open('src/ui/marke.tsx', 'w').write('/** Erzeugt von scripts/logo.py, nicht von Hand ändern. Das Zeichen (F-48): rote Münze mit der 1, darüber „GOOD“ als runder Stempelabdruck. */\nexport const Marke = () => <svg viewBox="0 0 64 64" aria-hidden="true">' + t + '</svg>;\n')
