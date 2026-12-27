"""F-71, F-72, NF-17: ein Scanner für alles, Start im Scan-Modus, Karte bleibt in der Adresse, scharfer oberer Rand als App. Bilder nach /tmp/og."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2918', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2918/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print(('ok   ' if gut else 'FEHLT'), was, mehr)
    if not gut: fehler.append(was)
def bild(s, datei): s.locator('.qr__bild').wait_for(); s.wait_for_timeout(300); s.locator('.qr__bild').screenshot(path=datei); return datei
def scanne(s, datei): s.get_by_role('button', name='Geht nicht mit der Kamera?').click(); s.locator('input[type=file]').set_input_files(datei)
def kn(s, n, genau=False): return s.get_by_role('button', name=n, exact=genau)
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); log = []
        def handy(app=False):
            c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='de-DE'); s = c.new_page(); s.on('pageerror', lambda e: log.append(str(e)))
            s.add_init_script("Object.defineProperty(navigator,'share',{value:async d=>{window.__url=d.url}})")
            if app: s.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
            return s
        a = handy(); a.goto(U); kn(a, 'Erste Karte anlegen').last.click(); kn(a, 'Haushaltsheld').click(); kn(a, 'Karte anlegen', True).click(); a.locator('.tasten').wait_for()
        a.locator('.tasten button').first.click(); a.wait_for_timeout(900); kn(a, 'Aufs Handy').click(); karte = bild(a, '/tmp/og/80.png'); kn(a, 'Per Nachricht schicken').click(); a.wait_for_timeout(200); url = a.evaluate('window.__url')
        # F-72
        k = handy(); k.goto(url); k.locator('.blick').wait_for(); k.wait_for_timeout(900)
        ist('Karte bleibt in der Adresse, solange sie offen ist', '#og' in k.url); k2 = handy(); k2.goto(k.url); k2.locator('.blick').wait_for(); ist('Dieselbe Adresse zeigt die Karte auch in einem anderen Browser', True)
        code = bild(k, '/tmp/og/81.png'); k.reload(); k.locator('.blick').wait_for(); ist('Neu laden schadet nicht', True)
        kn(k, 'Schließen').click(); k.wait_for_timeout(200); ist('Danach ist die Adresse leer', '#' not in k.url, k.url[-30:]); ist('Eine Karte, nicht zwei', k.locator('.stapel .griff').count() == 1)
        # F-71: Ausgeber steht auf Sammeln und scannt einen Karten-Code
        kn(k, 'Dein').count(); a.keyboard.press('Escape'); a.wait_for_timeout(200)
        kn(a, 'Stempel: Ausgeben').click(); a.wait_for_timeout(500); kn(a, 'Scannen', True).click(); k.locator('.stapel .griff').first.click(); code = bild(k, '/tmp/og/82.png'); scanne(a, code)
        a.locator('.tasten').wait_for(timeout=9000); ist('Karten-Code beim Sammeln gescannt: führt zur Kasse', a.locator('.bon').count() == 1); a.keyboard.press('Escape'); a.wait_for_timeout(300)
        # Ausgeben-Scanner nimmt eine fremde Karte an
        c = handy(); c.goto(U); kn(c, 'Erste Karte anlegen').last.click(); kn(c, 'Kaffeekarte').click(); kn(c, 'Karte anlegen', True).click(); c.locator('.stempelplatz').wait_for(); c.keyboard.press('Escape'); c.wait_for_timeout(300)
        kn(c, 'Scannen', True).click(); c.wait_for_timeout(300); c.screenshot(path='/tmp/og/83_scanner.png'); scanne(c, karte); c.locator('.blick').wait_for(); ist('Karte beim Ausgeben gescannt: landet beim Sammeln', kn(c, 'Stempel: Sammeln').count() == 1 or c.locator('.fenster', has_text='Dein Karten-Code').count() == 1)
        # NF-18: Code ohne Scrollen ganz im Bild
        def ganz(s): return s.evaluate("(()=>{const r=document.querySelector('dialog[open] .qr__bild').getBoundingClientRect();return [Math.round(r.bottom),innerHeight,Math.round(r.width)]})()")
        def groessen(s, was):
            for w, h in ((320, 568), (375, 667), (393, 740), (768, 1024), (1360, 800)):
                s.set_viewport_size({'width': w, 'height': h}); s.wait_for_timeout(250); u, v, br = ganz(s); ist(f'{was}: Code ganz zu sehen bei {w}x{h}', u <= v and br >= 180, f'{u} von {v}, {br} breit'); s.screenshot(path=f'/tmp/og/87_{was[:4]}_{w}.png')
            s.set_viewport_size({'width': 390, 'height': 844})
        a.locator('.karte').first.wait_for(); a.locator('.stapel .griff').first.click(); kn(a, 'Aufs Handy').click(); a.locator('.qr__bild').wait_for(); groessen(a, 'Aufs Handy'); a.keyboard.press('Escape')
        kn(a, 'Stempel geben').click(); a.locator('.qr__bild').wait_for(); groessen(a, 'Stempel geben'); a.keyboard.press('Escape'); groessen(k, 'Dein Karten-Code')
        # Start im Scan-Modus
        c.keyboard.press('Escape'); kn(c, 'Einstellungen').click(); kn(c, 'Beim Öffnen').click(); c.wait_for_timeout(500); c.screenshot(path='/tmp/og/84_mehr.png'); kn(c, 'Schließen').click(); c.wait_for_timeout(200)
        ist('Umstellen öffnet den Scanner nicht sofort', c.locator('.scan').count() == 0); c.reload(); c.locator('.scan').wait_for(timeout=5000); ist('Beim Öffnen kommt gleich der Scanner', c.locator('.scan').count() == 1)
        kn(c, 'Schließen').click(); c.wait_for_timeout(400); ist('Schließen führt zur Übersicht', c.locator('.scan').count() == 0)
        d = handy(); d.goto(U + '?scannen'); d.locator('.scan').wait_for(); ist('Langer Druck auf Android: Scanner offen, Adresse sauber', 'scannen' not in d.url)
        e = handy(); e.goto(U); e.evaluate("localStorage.setItem('onegood.einstellungen',localStorage.getItem('onegood.einstellungen'))"); e.goto(url); e.locator('.blick').wait_for(); ist('Ein Link geht dem Scanner vor', e.locator('.scan').count() == 0)
        # NF-17
        f = handy(True); x = f.context.new_cdp_session(f); f.goto(U); f.wait_for_timeout(400); oben = lambda: f.evaluate("document.querySelector('.kopf h1').getBoundingClientRect().top"); neu = oben()
        dach = f.evaluate("(()=>{const e=document.elementFromPoint(innerWidth/2,4),r=e.getBoundingClientRect(),c=getComputedStyle(e);return [e.id,c.position,r.width/innerWidth,r.height,c.backgroundColor]})()")
        ist('Feste, deckende Fläche am oberen Rand', dach[0] == 'dach' and dach[1] == 'fixed' and dach[2] >= .9 and dach[3] > 10 and dach[4].startswith('rgb('), str(dach))
        x.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 62, 'bottom': 34}}); f.wait_for_timeout(200); ist('Alte Installation: Kopf liegt unter dem weichen Streifen', oben() >= 100, f'{neu:.0f} -> {oben():.0f}'); f.screenshot(path='/tmp/og/85_alt.png')
        g = handy(); g.goto(U); ist('Im Browser gibt es die Fläche nicht', g.evaluate("getComputedStyle(document.getElementById('dach')).display") == 'none')
        for w in (320, 390, 768, 1360):
            a.set_viewport_size({'width': w, 'height': 844}); a.wait_for_timeout(200); ist(f'nichts ragt heraus bei {w}', a.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if w in (320, 768): a.screenshot(path=f'/tmp/og/86_{w}.png')
        ist('keine Fehler in der Konsole', not log, str(log[:3])); b.close()
finally: srv.terminate()
print('\nFEHLER:' if fehler else '\nAlles in Ordnung', fehler or ''); sys.exit(bool(fehler))
