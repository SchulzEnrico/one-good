"""Schritt 3: zwei Handys mit getrennten Speichern. Codes gehen als Bild (jsQR), als Link und über eine echte (simulierte) Kamera."""
import io, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2916', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2916/one-good/'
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
        a, k = handy(), handy()
        a.goto(U); a.get_by_role('button', name='Erste Karte anlegen').last.click(); a.get_by_label('Name eintragen').fill('Mia'); a.get_by_role('button', name='Karte anlegen', exact=True).click()
        a.locator('.tasten button').first.click(); a.wait_for_function("!document.querySelector('.tasten [aria-disabled=true]')"); 
        a.get_by_role('button', name='Aufs Handy').click(); e = qr(a, '/tmp/og/q1.png'); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/30_einladung.png'); a.get_by_role('button', name='Fertig').click()
        k.goto(U); k.get_by_role('button', name='Ich möchte Stempel sammeln').click(); k.wait_for_timeout(300); k.screenshot(path='/tmp/og/31_sammler_leer.png')
        k.get_by_role('button', name='Scannen').click(); k.wait_for_timeout(500); k.screenshot(path='/tmp/og/32_scanner.png'); scanne(k, e)
        k.locator('.blick').wait_for(); k.wait_for_timeout(1300); ist('Karte ist auf dem zweiten Handy, mit 1 Stempel', k.locator('.fenster .abdruck').count() == 1); k.screenshot(path='/tmp/og/33_sammler_karte.png', full_page=True)
        c = qr(k, '/tmp/og/q2.png')
        a.get_by_role('button', name='Scannen').click(); scanne(a, c); a.locator('.tasten').wait_for(); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/34_kasse.png'); ist('Kasse erkennt die Karte', 'Handy verbunden' in a.locator('.bon').inner_text())
        a.locator('.tasten button').last.click(); q = qr(a, '/tmp/og/q3.png'); a.screenshot(path='/tmp/og/35_quittung.png')
        k.get_by_role('button', name='Stempel scannen').click(); scanne(k, q); k.locator('.blick').wait_for(); k.wait_for_timeout(2300); ist('Quittung bringt 6 Stempel', k.locator('.fenster .abdruck').count() == 6)
        a.get_by_role('button', name='Nächster').click(); scanne(a, c); a.get_by_text('gerade schon benutzt').or_(a.get_by_text('zu alt')).wait_for(); ist('Bildschirmfoto wird abgelehnt', True)
        a.locator('.scan input[type=file]').set_input_files(qr(k, '/tmp/og/q4.png')); a.locator('.tasten').wait_for(); a.locator('.tasten button').last.click(); a.locator('.qr__bild').wait_for(); a.get_by_role('button', name='Zur Karte').click()
        a.get_by_role('button', name='Einlösen', exact=True).click(force=True); a.get_by_role('button', name='Ja, einlösen').click(); a.get_by_text('Hab ich bekommen').wait_for(); a.wait_for_timeout(900); a.screenshot(path='/tmp/og/36a_ausgeber.png')
        # Voll wird die Karte beim Sammler erst durch den letzten Code. Hier hat er ihn verpasst: Der Ausweg „Aufs Handy“ bringt beides
        ist('F-73: ohne volle Karte kein „Hab ich bekommen“', k.get_by_role('button', name='Hab ich bekommen').count() == 0)
        a.get_by_role('button', name='Aufs Handy').click(); q = qr(a, '/tmp/og/q5.png')
        k.get_by_role('button', name='Stempel scannen').click(); scanne(k, q); k.locator('.schluss').wait_for(timeout=9000); k.wait_for_timeout(500); k.screenshot(path='/tmp/og/36_abschluss.png'); ist('F-13: Abschluss-Stempel beim Sammler', True)
        a.get_by_role('button', name='Zur Karte').click(); a.get_by_role('button', name='Neue Runde').click(); a.get_by_role('heading', name='aufs andere Handy').wait_for(); ist('Neue Runde zeigt gleich den Code für das Handy', True); a.keyboard.press('Escape')
        # Selbstscan, die Karte kommt über den Link der Kamera-App
        a.get_by_role('button', name='Stempel geben').click(); a.get_by_role('button', name='Der Code gibt').click(); a.locator('.qr__bild').wait_for(); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/37_selbstscan.png')
        a.evaluate("navigator.share=undefined;navigator.clipboard.writeText=async t=>{window.L=t}"); a.get_by_role('button', name='Per Nachricht schicken').click(); l = a.evaluate('window.L').split()[-1]
        ist('Link führt auf OneGood, Inhalt hinter #', l.startswith(U + '#og1e'), f'{len(l)} Zeichen')
        k.goto('about:blank'); k.goto(l); k.locator('.blick').wait_for(); ist('Link öffnet die Karte', '#og' in k.url)
        a.get_by_role('button', name='Der Code gibt').click(); a.wait_for_timeout(300); s1 = qr(a, '/tmp/og/q6.png'); a.get_by_role('button', name='Nächster Code').click(); a.wait_for_timeout(300); s2 = qr(a, '/tmp/og/q7.png'); a.screenshot(path='/tmp/og/38_selbst_stempel.png')
        for i, x in enumerate((s1, s2)):
            k.get_by_role('button', name='Stempel scannen').click(); scanne(k, x); k.locator('.blick').wait_for(); k.wait_for_timeout(1000)
        ist('zwei Selbstscans vorgemerkt', k.get_by_text('2 Stempel werden beim Einlösen geprüft').count() == 1 and k.locator('.fenster .abdruck').count() == 2); k.screenshot(path='/tmp/og/39_vorgemerkt.png')
        k.get_by_role('button', name='Stempel scannen').click(); scanne(k, s1); k.get_by_text('hast du schon').wait_for(); ist('derselbe Code zählt nicht zweimal', True); k.keyboard.press('Escape'); k.wait_for_timeout(300); k.screenshot(path='/tmp/og/40_sammler_heim.png', full_page=True)
        k.locator('.stapel .griff').first.click(); a.keyboard.press('Escape'); a.get_by_role('button', name='Scannen').click()
        a.get_by_role('button', name='Geht nicht mit der Kamera?').click()
        for _ in range(12):  # großer Code in mehreren Bildern
            a.locator('.scan input[type=file]').set_input_files(qr(k, '/tmp/og/q8.png')); a.wait_for_timeout(150)
            if a.locator('.tasten').count(): break
        a.locator('.tasten').wait_for(); ist('Kasse bucht den Selbstscan', '2 Stempel aus dem Selbstscan' in a.locator('.bon').inner_text())
        a.get_by_role('button', name='Aufs Handy').click(); q = qr(a, '/tmp/og/q9.png'); k.get_by_role('button', name='Stempel scannen').click(); scanne(k, q); k.locator('.blick').wait_for(); k.wait_for_timeout(500)
        ist('danach sind sie fest', k.get_by_text('beim Einlösen geprüft').count() == 0 and k.locator('.fenster .abdruck').count() == 2)
        a.keyboard.press('Escape'); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/41_ausgeber_heim.png', full_page=True)
        a.get_by_role('button', name='Einstellungen').click(); a.get_by_role('button', name='Auf ein weiteres Handy').click(); a.wait_for_timeout(400); a.screenshot(path='/tmp/og/42_mehr.png'); a.keyboard.press('Escape')
        # Breiten, jeweils mit offenen Fenstern
        for w in (320, 390, 768, 1360, 2560):
            u = []
            for s in (a, k): s.set_viewport_size({'width': w, 'height': 800})
            k.wait_for_timeout(150); u += ueber(k); k.keyboard.press('Escape'); k.wait_for_timeout(120); u += ueber(k); k.get_by_role('button', name='Scannen', exact=True).click(); k.wait_for_timeout(200); u += ueber(k); k.keyboard.press('Escape'); k.locator('.stapel .griff').first.click()
            a.wait_for_timeout(120); u += ueber(a); a.get_by_role('button', name='Stempel geben').click(); a.wait_for_timeout(250); u += ueber(a); a.keyboard.press('Escape')
            ist(f'nichts ragt heraus bei {w}', not u, str(u))
        k.set_viewport_size({'width': 1360, 'height': 900}); k.wait_for_timeout(300); k.screenshot(path='/tmp/og/43_sammler_breit.png'); b.close()
        # Echte Kamera: der Code als laufendes Kamerabild
        from PIL import Image
        bild = Image.new('L', (640, 480), 200); bild.paste(Image.open(e).convert('L').resize((330, 330)), (155, 75))
        with open('/tmp/og/kamera.y4m', 'wb') as f:
            f.write(b'YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420\n')
            for _ in range(10): f.write(b'FRAME\n' + bild.tobytes() + bytes([128]) * (640 * 480 // 2))
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=/tmp/og/kamera.y4m'])
        s = b.new_page(viewport={'width': 390, 'height': 844}); s.goto(U); s.get_by_role('button', name='Ich möchte Stempel sammeln').click(); s.get_by_role('button', name='Scannen').click()
        s.locator('.blick').wait_for(timeout=15000); ist('Kamera liest den Code von selbst', True)
        ist('keine Fehler in der Konsole', not log, str(log[:3])); b.close()
finally: srv.terminate()
sys.exit(1 if fehler else 0)
