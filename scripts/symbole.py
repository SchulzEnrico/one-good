"""Malt die App-Symbole aus public/favicon.svg (Aufruf im Hauptordner: python3 scripts/symbole.py)."""
import re
from playwright.sync_api import sync_playwright
svg = open('public/favicon.svg').read()
voll = re.sub(r' rx="15"', '', svg)  # iPhone und Android runden selbst ab
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name, g in (('apple-touch-icon', 180), ('icon-192', 192), ('icon-512', 512)):
        s = b.new_page(viewport={'width': g, 'height': g})
        s.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{g}px}}</style>{voll}')
        s.screenshot(path=f'public/{name}.png')
    for l in ('DE', 'EN'):  # einzeln zum Weitergeben, mit runden Ecken
        s = b.new_page(viewport={'width': 1024, 'height': 1024})
        s.set_content('<style>body{margin:0;background:transparent}svg{display:block;width:1024px}</style>' + open(f'docs/Logo/One-Good_Logo_{l}.svg').read())
        s.screenshot(path=f'docs/Logo/One-Good_Logo_{l}.png', omit_background=True)
    b.close()
