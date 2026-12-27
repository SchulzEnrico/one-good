"""Schritt 5: zwei Ausgeber-Geräte und ein Sammler-Handy, jedes mit eigenem Speicher. Codes gehen als Bild (jsQR) hin und her."""
import io, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2917', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2917/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print(('ok   ' if gut else 'FEHLT'), was, mehr)
    if not gut: fehler.append(was)
def qr(s, datei):
    s.locator('.qr__bild').wait_for(); s.wait_for_timeout(250); s.locator('.qr__bild').screenshot(path=datei); return datei
def scanne(s, datei):
    s.get_by_role('button', name='Geht nicht mit der Kamera?').click(); s.locator('.scan input[type=file]').set_input_files(datei)
def ueber(s): return s.evaluate("""()=>{const w=innerWidth;return [...document.querySelectorAll('dialog[open] *, body > #root > * *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('.schluss,details:not([open]),.stempel,.konfetti,.sr,.scan__bild')}).slice(0,4).map(e=>e.className||e.tagName)}""")
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-fake-ui-for-media-stream'])
        log = []
        def handy():
            c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='de-DE', timezone_id='Europe/Berlin'); s = c.new_page()
            s.on('pageerror', lambda e: log.append(str(e))); s.on('console', lambda m: log.append(m.text) if m.type == 'error' else None); return s
        a, p2, k = handy(), handy(), handy()
        def knopf(s, name, exakt=False): return s.get_by_role('button', name=name, exact=exakt)
        def lies(von, nach, fertig):
            """Große Codes wechseln: Bilder nehmen, bis das andere Gerät weiter ist."""
            nach.locator('.scan').wait_for()
            if nach.locator('.scan input[type=file]').count() == 0: knopf(nach, 'Geht nicht mit der Kamera?').click()
            for _ in range(60):
                bild = qr(von, '/tmp/og/m.png')
                if fertig.count(): return
                try: nach.locator('.scan input[type=file]').set_input_files(bild, timeout=1500)
                except Exception: pass
                nach.wait_for_timeout(60)
            fertig.wait_for(timeout=2000)
        a.goto(U); knopf(a, 'Erste Karte anlegen').last.click(); a.get_by_label('Name eintragen').fill('Mia'); knopf(a, 'Karte anlegen', True).click()
        a.locator('.tasten button').first.click(); a.wait_for_function("!document.querySelector('.tasten [aria-disabled=true]')"); a.keyboard.press('Escape')
        # Koppeln
        knopf(a, 'Einstellungen').click(); knopf(a, 'Geräte verbinden').click(); knopf(a, 'Gerät hinzufügen').click(); a.get_by_text('Bitte gib diesem Gerät').wait_for(); ist('ohne Namen geht es nicht weiter', True)
        a.screenshot(path='/tmp/og/50_allein.png'); a.get_by_label('Name des Geräts in deiner Hand').fill('Mamas Handy'); knopf(a, 'Gerät hinzufügen').click(); a.locator('.qr__bild').wait_for(); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/51_koppeln.png')
        p2.goto(U); knopf(p2, 'Einstellungen').click(); knopf(p2, 'Geräte verbinden').click(); knopf(p2, 'Bei einem anderen Gerät').click()
        lies(a, p2, p2.get_by_text('Gemeinsam stempeln mit')); p2.get_by_label('Name des Geräts in deiner Hand').fill('Papas Handy'); p2.screenshot(path='/tmp/og/52_frage.png'); knopf(p2, 'Verbinden', True).click()
        p2.locator('.qr__bild').wait_for(); p2.wait_for_timeout(300); p2.screenshot(path='/tmp/og/53_antwort.png'); knopf(a, 'Antwort scannen').click(); lies(p2, a, knopf(a, 'Als Datei schicken')); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/54_zurueck.png')
        knopf(p2, 'Weiter: Code scannen').click(); lies(a, p2, p2.get_by_text('Alles auf einem Stand')); p2.screenshot(path='/tmp/og/55_fertig.png'); knopf(p2, 'Fertig').click(); knopf(a, 'Fertig').click()
        ist('Papa sieht die Karte von Mia mit 1 Stempel', p2.get_by_role('button', name='von Mia: 1 von').count() == 1)
        # Papa stempelt voll, darf aber nicht einlösen
        p2.locator('.stapel .griff').first.click()
        for _ in range(2): p2.locator('.tasten button').last.click(); p2.wait_for_timeout(300); p2.wait_for_function("!document.querySelector('.tasten [aria-disabled=true]')", timeout=15000)
        p2.get_by_text('Einlösen bei:').wait_for(); ist('Einlösen nur bei Mama', 'Mamas Handy' in p2.locator('.blick__tun').inner_text() and knopf(p2, 'Einlösen', True).count() == 0)
        knopf(p2, 'Einlösestelle').click(); p2.wait_for_timeout(300); p2.screenshot(path='/tmp/og/56_stelle.png', full_page=True)
        # Mama gibt das Einlöserecht weiter
        a.locator('.stapel .griff').first.click(); knopf(a, 'Einlösestelle').click(); a.wait_for_timeout(200); a.screenshot(path='/tmp/og/57_weitergeben.png'); knopf(a, 'Papas Handy', True).click(); a.locator('.qr__bild').wait_for()
        knopf(p2, 'Code scannen').click(); lies(a, p2, knopf(p2, 'Als Datei schicken')); knopf(a, 'Danach dessen Code scannen').click(); lies(p2, a, a.get_by_text('Alles auf einem Stand')); ist('Abgleich in beide Richtungen', '2-mal gestempelt' in a.locator('.jubel').inner_text()); knopf(a, 'Fertig').click(); knopf(p2, 'Fertig').click()
        p2.locator('.stapel .griff').first.click(); knopf(p2, 'Einlösen', True).click(force=True); knopf(p2, 'Ja, einlösen').click(); p2.get_by_text('ist eingelöst').wait_for(); ist('Papa löst nach der Weitergabe ein', True); p2.keyboard.press('Escape')
        # Selbst geholte Karte: Das Handy des Kunden trägt die Stempel von Gerät zu Gerät
        knopf(a, 'Stempel geben').click(); knopf(a, 'Der Code gibt').click(); a.wait_for_timeout(400); e = qr(a, '/tmp/og/m1.png'); a.keyboard.press('Escape')
        k.goto(U); knopf(k, 'Ich möchte Stempel sammeln').click(); knopf(k, 'Scannen').click(); scanne(k, e); k.locator('.blick').wait_for()
        def besuch(s, was):
            knopf(s, 'Scannen').click(); lies(k, s, s.locator('.tasten')); b1 = s.locator('.bon').inner_text(); s.locator('.tasten button').first.click(); s.locator('.qr__bild').wait_for()
            if was: s.wait_for_timeout(300); s.screenshot(path=f'/tmp/og/{was}.png')
            knopf(k, 'Stempel scannen').click(); lies(s, k, k.locator('.blick')); k.wait_for_timeout(1500); s.keyboard.press('Escape'); return b1
        besuch(a, ''); t = besuch(p2, '58_quittung'); ist('Papas Handy bekommt den Stempel vom Kunden', 'von anderen Geräten mitgebracht' in t, t); besuch(a, '')
        ist('Der Kunde hat alle 3 Stempel', k.locator('.fenster .abdruck').count() == 3); k.screenshot(path='/tmp/og/59_kunde.png')
        # Entfernen
        for w in (320, 390, 768, 1360, 2560):
            u = []
            a.set_viewport_size({'width': w, 'height': 800}); a.wait_for_timeout(150); u += ueber(a); knopf(a, 'Abgleich', True).click(); a.wait_for_timeout(200); u += ueber(a)
            if w in (390, 1360): a.screenshot(path=f'/tmp/og/60_geraete_{w}.png')
            a.keyboard.press('Escape'); ist(f'nichts ragt heraus bei {w}', not u, str(u))
        a.set_viewport_size({'width': 390, 'height': 844}); a.wait_for_timeout(200); a.screenshot(path='/tmp/og/61_heim.png'); knopf(a, 'Abgleich', True).click(); knopf(a, 'Papas Handy entfernen').click(); knopf(a, 'Entfernen', True).click(); a.get_by_text('Mehrere Geräte stempeln dieselben').wait_for(); a.wait_for_timeout(200); a.screenshot(path='/tmp/og/62_entfernt.png'); a.keyboard.press('Escape')
        knopf(p2, 'Abgleich', True).click(); knopf(p2, 'Abgleichen').click(); knopf(a, 'Einstellungen').click(); knopf(a, 'Geräte und Abgleich').click()
        ist('entferntes Gerät steht nicht mehr da', a.get_by_text('Papas Handy').count() == 0)
        ist('keine Fehler in der Konsole', not log, str(log[:3])); b.close()
finally: srv.terminate()
sys.exit(1 if fehler else 0)
