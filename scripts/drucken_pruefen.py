"""F-31, F-32, F-74, F-75, F-76: drucken, Papier-Code lesen und scannen, Code ohne Umweg, Sicherung. Braucht pip install opencv-python-headless. Bilder nach /tmp/og."""
import base64, os, subprocess, sys, time
import cv2, numpy as np
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2920', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2920/one-good/'; fehler = []; log = []
def ist(was, gut, mehr=''):
    print('ok   ' if gut else 'FEHLT', was, mehr)
    if not gut: fehler.append(was)
IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        def neu(w=390, h=844, ip=False):
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, locale='de-DE', **({'user_agent': IP} if ip else {}))
            c.add_init_script("window.print=()=>{window.P=1};navigator.canShare=()=>true;navigator.share=async x=>{window.S=x.files?.[0]?.name??x.url}")
            s = c.new_page(); s.on('pageerror', lambda e: log.append(str(e))); return s
        a = neu(); kn = lambda n, s=a, **x: s.get_by_role('button', name=n, **x)
        def ort(was, s=a):
            r = s.get_by_role('button', name='Die Karte liegt:')
            for _ in range(3):
                if was in r.get_attribute('aria-label'): return
                r.click(); s.wait_for_timeout(500)
        a.goto(U); kn('Erste Karte anlegen').last.click(); ort('auf Papier'); a.wait_for_timeout(300); a.screenshot(path='/tmp/og/80_editor.png')
        kn('Karte anlegen', exact=True).click(); a.locator('.druckbild').wait_for(); a.wait_for_timeout(600); ist('Papier: Druckfenster öffnet sich nach dem Anlegen', True)
        links = {}
        for art, name in (('gross', 'A5'), ('karte', 'Karte'), ('band', 'Armband'), ('uhr', 'Bild für die Uhr')):
            a.locator(f'.druckbild--{art}').wait_for(); a.wait_for_timeout(400); a.screenshot(path=f'/tmp/og/81_{art}.png')
            roh = base64.b64decode(a.locator('.druckbild').get_attribute('src').split(',')[1]); open(f'/tmp/og/82_{art}.png', 'wb').write(roh)
            m = cv2.imdecode(np.frombuffer(roh, np.uint8), 1); links[art] = cv2.QRCodeDetector().detectAndDecode(m)[0]
            ist(f'{name}: Code auf dem Bild ist lesbar', '#og1p' in links[art], f'{m.shape[1]} × {m.shape[0]}, {len(links[art])} Zeichen')
            if art != 'uhr':
                with a.expect_download() as d: kn('PDF sichern').click()
                q = f'/tmp/og/88_{art}.pdf'; d.value.save_as(q); blatt = subprocess.run(['pdfinfo', q], capture_output=True, text=True); subprocess.run(['pdftoppm', '-r', '200', '-png', '-singlefile', q, q[:-4]]); z = cv2.imread(q[:-4] + '.png')
                ist(f'{name}: PDF in A4, Code lesbar', 'A4' in blatt.stdout and not blatt.stderr and cv2.QRCodeDetector().detectAndDecode(z)[0] == links[art], blatt.stderr[:80])
                if art == 'karte': g = np.argwhere(z.min(axis=2) < 200); m2 = (g.max(axis=0) - g.min(axis=0) + 1) / 200 * 25.4; ist('Karte im PDF: 85 × 55 mm', abs(m2[1] - 85) < .4 and abs(m2[0] - 55) < .4, f'{m2[1]:.1f} × {m2[0]:.1f}')
                kn('Drucken', exact=True).click(); a.wait_for_function('window.P'); a.evaluate('window.P=0'); pdf = a.pdf(prefer_css_page_size=True); open(f'/tmp/og/83_{art}.pdf', 'wb').write(pdf); ist(f'{name}: genau eine Seite', pdf.count(b'/Type /Page\n') + pdf.count(b'/Type /Page/') == 1)
                kn('Was soll es sein?').click()
        a.keyboard.press('Escape'); a.locator('.blick').wait_for(); a.wait_for_timeout(500); a.screenshot(path='/tmp/og/84_blick.png')
        ist('Drucken steht an der Karte', kn('Drucken', exact=True).count() == 1); a.keyboard.press('Escape')
        def lies(s, l): kn('Scannen', s).first.click(); kn('Geht nicht mit der Kamera?', s).click(); s.get_by_role('textbox', name='Link einfügen').fill(l); kn('Lesen', s).click()
        lies(a, links['karte']); a.get_by_text('Gedruckte Karte erkannt').wait_for(); a.locator('.tasten button').first.click(); a.wait_for_timeout(2500); ist('Papierkarte: stempeln, danach kein Code fürs Handy', a.locator('.qr').count() == 0 and a.locator('.fenster .abdruck').count() == 1); a.screenshot(path='/tmp/og/85_papier.png'); a.keyboard.press('Escape')
        f = neu(); f.goto(links['karte'].replace('http://localhost:2920', 'http://localhost:2920')); f.get_by_text('von jemand anderem').wait_for(); ist('Fremdes Handy bekommt einen klaren Hinweis', '#' not in f.url)
        # F-74
        kn('Neue Karte').click(); ort('auf einem Handy'); kn('Karte anlegen', exact=True).click(); a.locator('.qr__bild').wait_for(); ist('F-74: Code gleich nach dem Anlegen', True); kn('Zur Karte').click(); a.locator('.tasten button').first.click(); a.locator('.qr__bild').wait_for(timeout=6000); ist('F-74: Code nach dem ersten Stempel', True)
        # F-75, F-76
        i = neu(ip=True); i.goto(U); kn('Einstellungen', i).click(); i.get_by_label('Passwort').fill('12345678'); kn('Sichern', i, exact=True).click(); i.get_by_text('Sicherung übergeben').wait_for(); ist('F-75: iPhone öffnet das Teilen-Menü', 'Sicherung' in i.evaluate('window.S')); ist('F-76: Wiederherstellen', kn('Wiederherstellen', i).count() == 1); kn('Wiederherstellen', i).scroll_into_view_if_needed(); i.wait_for_timeout(300); i.screenshot(path='/tmp/og/86_sicherung.png')
        for w in (320, 390, 768, 1280):
            for n in (kn('Einstellungen'),): pass
            a.keyboard.press('Escape'); a.set_viewport_size({'width': w, 'height': 800}); a.locator('.stapel .griff').first.click(); a.wait_for_timeout(300)
            passt = "[...document.querySelectorAll('dialog[open] button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth+1)"
            ist(f'Karte passt in {w}', a.evaluate(passt)); kn('Drucken', exact=True).first.click(); a.locator('.druckbild').wait_for(); a.wait_for_timeout(300); ist(f'Drucken passt in {w}', a.evaluate(passt)); a.screenshot(path=f'/tmp/og/87_{w}.png'); a.keyboard.press('Escape')
        ist('keine Fehler in der Konsole', not log, str(log[:3]))
finally: srv.terminate()
print('\nAlles in Ordnung.' if not fehler else f'\n{len(fehler)} Fehler'); sys.exit(bool(fehler))
