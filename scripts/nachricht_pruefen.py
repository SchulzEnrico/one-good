"""F-68: Karte und Stempel nur per Nachricht, ohne Kasse und ohne Kamera. Dazu der Weg von Safari in die App auf dem iPhone. Bilder nach /tmp/og."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2918', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2918/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print('ok   ' if gut else 'FEHLT', was, mehr)
    if not gut: fehler.append(was)
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); log = []
        def handy(iphone=False, breite=390):
            c = b.new_context(viewport={'width': breite, 'height': 780}, device_scale_factor=2, locale='de-DE', timezone_id='Europe/Berlin', **({'user_agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'} if iphone else {}))
            # Teilen und Zwischenablage nachstellen
            c.add_init_script("navigator.share=async x=>{window.S=x};Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.L=t},readText:async()=>window.L??''}})")
            s = c.new_page(); s.on('pageerror', lambda e: log.append(str(e))); return s
        kn = lambda s, n, **x: s.get_by_role('button', name=n, **x)
        def schicke(s, was):
            s.evaluate('window.S=null'); kn(s, was).click(); s.wait_for_function('window.S'); x = s.evaluate('window.S'); return x['text'] + '\n' + x['url']
        def fuege(s, t): s.evaluate('t=>{window.L=t}', t); kn(s, 'Link einfügen').click()
        a, k = handy(), handy()
        a.goto(U); kn(a, 'Erste Karte anlegen').last.click(); a.get_by_label('Name eintragen').fill('Mia'); kn(a, 'Karte anlegen', exact=True).click()
        kn(a, 'Schicken', exact=True).click(); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/60_schicken_leer.png'); ist('leere Karte: nur „Karte schicken“', kn(a, 'Stempel schicken').count() == 0)
        t = schicke(a, 'Karte schicken'); url = t.split()[-1]; ist('Link ohne heikle Zeichen', not any(c in url.split('#')[1] for c in "'()*!; "), f'{len(url)} Zeichen'); ist('Kein Name im Text', 'Mia' not in t)
        k.goto(U); kn(k, 'Ich möchte Stempel sammeln').click(); k.wait_for_timeout(300); k.screenshot(path='/tmp/og/61_einfuegen.png')
        fuege(k, 'Hallo'); k.get_by_text('kein Code von OneGood').wait_for(); ist('Falscher Text wird erklärt', True)
        fuege(k, t + '\nBis morgen!'); k.locator('.blick').wait_for(); ist('Karte kommt per Nachricht an', k.locator('.fenster .abdruck').count() == 0); k.keyboard.press('Escape')
        kn(a, 'Zur Karte').click(); a.locator('.tasten button').nth(1).click(); a.wait_for_timeout(1800); kn(a, 'Schicken', exact=True).click(); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/62_schicken.png')
        t2 = schicke(a, 'Stempel schicken'); ist('Text nennt den Stand', '2 von 10' in t2, t2.split('\n')[0]); fuege(k, t2); k.locator('.blick').wait_for(); k.wait_for_timeout(1500); ist('Stempel kommen per Nachricht an', k.locator('.fenster .abdruck').count() == 2); k.keyboard.press('Escape')
        fuege(k, t2); k.locator('.blick').wait_for(); k.wait_for_timeout(800); ist('Doppelt öffnen zählt nicht doppelt', k.locator('.fenster .abdruck').count() == 2); k.keyboard.press('Escape'); k.wait_for_timeout(300); k.screenshot(path='/tmp/og/63_sammler.png')
        f = handy(); f.goto(U); kn(f, 'Ich möchte Stempel sammeln').click(); fuege(f, t2); f.get_by_text('nicht auf diesem Handy').wait_for(); ist('Fremdes Handy bekommt die Stempel nicht', True)
        kn(a, 'Zur Karte').click()
        for _ in range(2): a.locator('.tasten button').last.click(); a.wait_for_timeout(2600)
        kn(a, 'Einlösen', exact=True).click(force=True); kn(a, 'Ja, einlösen').click(); a.wait_for_timeout(900); kn(a, 'Schicken', exact=True).click(); fuege(k, schicke(a, 'Abschluss-Stempel')); k.locator('.schluss').wait_for(timeout=9000); ist('Einlösen kommt per Nachricht an', True)
        # iPhone: Der Link öffnet sich in Safari
        i = handy(True); i.goto(url); i.get_by_text('Für dich').wait_for(); i.wait_for_timeout(400); kn(i, 'Link für die App kopieren').click(); i.wait_for_timeout(300); i.screenshot(path='/tmp/og/64_safari.png'); l = i.evaluate('window.L')
        ist('Kopierter Link ist vollständig', l == url or l.startswith(U + '#og1e')); kn(i, 'hier in Safari').click(); i.locator('.blick').wait_for(); ist('Safari auf Wunsch', True)
        n = handy(); n.goto(U); kn(n, 'Ich möchte Stempel sammeln').click(); fuege(n, l); n.locator('.blick').wait_for(); ist('Kopierter Link öffnet die Karte in der App', True)
        for w in (320, 390, 1280):
            for s in (a, k): s.set_viewport_size({'width': w, 'height': 780}); s.wait_for_timeout(200); ist(f'passt in {w}', s.evaluate("[...document.querySelectorAll('dialog[open] button, main button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth+1)"))
        ist('keine Fehler in der Konsole', not log, str(log[:3]))
finally: srv.terminate()
print('\nAlles in Ordnung.' if not fehler else f'\n{len(fehler)} Fehler'); sys.exit(bool(fehler))
