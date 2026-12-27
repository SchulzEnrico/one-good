"""F-68, F-69: Karte und Stempel nur per Nachricht, ohne Kasse und ohne Kamera. Der Empfänger tippt nur auf den Link (F-69). Bilder nach /tmp/og."""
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
        a, k = handy(), handy(True)
        def link(s): return schicke(s, 'Per Nachricht schicken').split()[-1]
        def tippe(s, l): s.goto('about:blank'); s.goto(l); s.locator('.blick').wait_for(); s.wait_for_timeout(1600)
        n = lambda s: s.locator('.fenster .abdruck').count()
        a.goto(U); kn(a, 'Erste Karte anlegen').last.click(); a.get_by_label('Name eintragen').fill('Mia'); kn(a, 'Karte anlegen', exact=True).click()
        kn(a, 'Aufs Handy').click(); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/60_geben.png')
        t = schicke(a, 'Per Nachricht schicken'); url = t.split()[-1]; ist('Link ohne heikle Zeichen', not any(c in url.split('#')[1] for c in "'()*!; "), f'{len(url)} Zeichen'); ist('Kein Name im Text', 'Mia' not in t)
        ist('Ein einziges QR-Bild, auch für die Kamera-App', 'Der Code wechselt' not in a.locator('.qr').inner_text())
        tippe(k, url); ist('iPhone: Link antippen genügt, die Karte ist offen', n(k) == 0 and k.get_by_role('button', name='Kopier').count() == 0); k.screenshot(path='/tmp/og/61_safari.png')
        kn(a, 'Zur Karte').click(); a.locator('.tasten button').nth(1).click(); kn(a, 'Per Nachricht schicken').wait_for(); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/62_nach_stempel.png'); ist('Nach dem Stempeln erscheint der Code von selbst', True)
        t2 = schicke(a, 'Per Nachricht schicken'); ist('Text nennt den Stand', '2 von 10' in t2, t2.split('\n')[0]); l2 = t2.split()[-1]; tippe(k, l2); ist('Stempel kommen mit einem Tipp an', n(k) == 2)
        tippe(k, l2); ist('Doppelt öffnen zählt nicht doppelt', n(k) == 2); tippe(k, url); ist('Älterer Link zeigt den neuen Stand', n(k) == 2); k.screenshot(path='/tmp/og/63_sammler.png')
        f = handy(); tippe(f, l2); ist('Leerer Speicher: Ein Link bringt alles zurück', n(f) == 2)
        f.keyboard.press('Escape'); f.evaluate('t=>{window.L=t}', 'Schau mal: ' + url + '\nBis morgen!'); kn(f, 'Link einfügen').click(); f.locator('.blick').wait_for(); ist('Einfügen geht weiterhin', True)
        for _ in range(2): kn(a, 'Zur Karte').click(); a.locator('.tasten button').last.click(); kn(a, 'Per Nachricht schicken').wait_for(timeout=9000); a.wait_for_timeout(400)
        # F-73: Prämie bekommen, ein Tipp statt eines zweiten Scans
        tippe(k, link(a)); k.wait_for_timeout(1500); k.screenshot(path='/tmp/og/67_voll.png'); r = k.locator('.qr__bild').bounding_box(); 
        for w, h in ((320, 568), (375, 667), (390, 780), (430, 932), (1024, 768), (768, 1024)):
            k.set_viewport_size({'width': w, 'height': h}); k.wait_for_timeout(250); r = k.locator('.qr__bild').bounding_box(); f = k.locator('.fenster__fuss').bounding_box()
            ist(f'volle Karte bei {w} × {h}: Code und Knopf ohne Scrollen', r['y'] >= 0 and r['y'] + r['height'] <= f['y'] + 1 and f['y'] + f['height'] <= h + 1, str((r, f))); k.screenshot(path=f'/tmp/og/67_{w}.png')
        k.set_viewport_size({'width': 390, 'height': 844})
        kn(a, 'Zur Karte').click(); kn(a, 'Einlösen', exact=True).click(force=True); kn(a, 'Ja, einlösen').click(); a.get_by_text('Hab ich bekommen').wait_for(); a.wait_for_timeout(1800); ist('Nach dem Einlösen kein zweiter Code', a.locator('.qr').count() == 0); a.screenshot(path='/tmp/og/68_ausgeber.png')
        kn(k, 'Hab ich bekommen').click(); k.locator('.fenster .schluss').wait_for(); k.wait_for_timeout(900); k.screenshot(path='/tmp/og/69_bekommen.png'); ist('F-73: ein Tipp schließt die Karte ab', k.locator('.qr').count() == 0)
        kn(k, 'Doch nicht bekommen').click(); k.locator('.qr__bild').wait_for(); ist('Versehen lässt sich zurücknehmen', k.locator('.fenster .schluss').count() == 0); kn(k, 'Hab ich bekommen').click(); k.wait_for_timeout(300); k.reload(); k.wait_for_timeout(1500); ist('bleibt nach dem Neuladen', k.locator('.schluss').count() >= 1)
        kn(a, 'Aufs Handy').click(); a.get_by_text('Abschluss-Stempel').wait_for(); a.wait_for_timeout(500); tippe(k, link(a)); k.locator('.fenster .schluss').wait_for(timeout=9000); ist('Ausweg über den Link geht weiter', True); k.wait_for_timeout(1500); ist('Vom Ausgeber bestätigt: kein Zurück mehr', kn(k, 'Doch nicht bekommen').count() == 0)
        # Laden: ein Code für Karte und Stempel
        a.keyboard.press('Escape'); kn(a, 'Stempel geben').click(); a.wait_for_timeout(600); a.screenshot(path='/tmp/og/64_stempel_geben.png'); ist('Stempel-Code ist ein einziges Bild', 'Der Code wechselt' not in a.locator('.qr').inner_text())
        l3 = link(a); g = handy(True); tippe(g, l3); ist('Neuer Kunde: ein Scan bringt Karte und Stempel', n(g) == 1); g.screenshot(path='/tmp/og/65_kunde.png')
        kn(a, 'Nächster Code').click(); a.wait_for_timeout(500); tippe(g, link(a)); ist('Zweiter Stempel landet auf derselben Karte', n(g) == 2)
        g.goto('about:blank'); g.goto(l3); g.get_by_text('hast du schon').wait_for(); ist('Derselbe Code zählt nicht zweimal', True)
        # Antippen des großen Stempels
        a.keyboard.press('Escape'); kn(a, 'Neue Karte').click(); kn(a, 'Kaffeekarte').click(); kn(a, 'Karte anlegen', exact=True).click(); a.locator('.stempelplatz').wait_for(); a.wait_for_timeout(400); a.locator('.stempelplatz').click(); a.wait_for_timeout(1500); ist('Großer Stempel stempelt bei einer Aufgabe', n(a) == 1); ist('Ohne anderes Handy kein Code', a.locator('.qr').count() == 0); a.screenshot(path='/tmp/og/66_karte.png')
        for w in (320, 390, 1280):
            for s in (a, k): s.set_viewport_size({'width': w, 'height': 780}); s.wait_for_timeout(200); ist(f'passt in {w}', s.evaluate("[...document.querySelectorAll('dialog[open] button, main button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth+1)"))
        ist('keine Fehler in der Konsole', not log, str(log[:3]))
finally: srv.terminate()
print('\nAlles in Ordnung.' if not fehler else f'\n{len(fehler)} Fehler'); sys.exit(bool(fehler))
