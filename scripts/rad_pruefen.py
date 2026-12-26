"""Umschalt-Rad mit echten Fingerbewegungen (Chrome, Touch): folgt dem Finger, rastet ein, die Seite bleibt stehen. Bilder nach /tmp/og."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2919', '--strictPort'], stdout=subprocess.DEVNULL)
fehler = []
def ist(was, gut, mehr=''):
    print('ok   ' if gut else 'FEHLT', was, mehr)
    if not gut: fehler.append(was)
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True, device_scale_factor=2, locale='de-DE')
        s = c.new_page(); log = []; s.on('pageerror', lambda e: log.append(str(e))); s.goto('http://localhost:2919/one-good/'); f = c.new_cdp_session(s)
        s.get_by_role('button', name='Erste Karte anlegen').last.click(); s.wait_for_timeout(500)
        r = s.locator('dialog .rad', has_text='nur heute Nacht'); r.scroll_into_view_if_needed(); s.wait_for_timeout(200)
        leib = lambda: s.evaluate("document.querySelector('.fenster__leib').scrollTop")
        wert = lambda: (s.wait_for_timeout(700), r.get_attribute('aria-label').split(': ')[1].split('. Weiter')[0], r.evaluate("r=>{const b=r.querySelector('.rad__band');const x=b.scrollTop/b.clientHeight;return Math.abs(x-Math.round(x))<.03&&b.children[Math.round(x)].textContent}"))[1:]
        def wisch(dy, ms=16):
            k = r.bounding_box(); x, y = k['x'] + k['width'] / 2, k['y'] + k['height'] / 2; t = lambda a, y: f.send('Input.dispatchTouchEvent', {'type': a, 'touchPoints': [] if a == 'touchEnd' else [{'x': x, 'y': y}]})
            t('touchStart', y)
            for i in range(1, 13): t('touchMove', y + dy * i / 12); s.wait_for_timeout(ms)
            t('touchEnd', y)
        vor = leib(); wisch(-50, 40); w = wert(); ist('langsam eine Stufe', w == ('Tage ab 1. Stempel',) * 2, str(w)); vor = leib()
        k = r.bounding_box(); f.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': k['x'] + 60, 'y': k['y'] + 30}]})
        for i in range(1, 9): f.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': k['x'] + 60, 'y': k['y'] + 30 - i * 4}]}); s.wait_for_timeout(30)
        ist('Wert rollt sichtbar unter dem Finger mit', r.evaluate("r=>{const b=r.querySelector('.rad__band'),x=b.scrollTop/b.clientHeight;return Math.abs(x-Math.round(x))}") > .1); s.screenshot(path='/tmp/og/70_rad_halb.png'); f.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); w = wert(); ist('rastet nach dem Loslassen ein', w[0] == w[1], str(w))
        wisch(400, 12); w = wert(); ist('ganz zurück, über den Anfang hinaus', w == ('unbegrenzt',) * 2, str(w)); wisch(-140, 6); w = wert(); ist('mit Schwung mehrere Stufen', w[0] == w[1] and w[0] in ('bis zu einem Tag', 'nur heute Nacht', 'von … bis'), str(w))
        ist('Seite dahinter bewegt sich nicht', abs(leib() - vor) < 1, f'{vor} → {leib()}')
        wisch(400, 12); wert(); r.tap(); w = wert(); ist('Antippen: eins weiter', w == ('Tage ab 1. Stempel',) * 2, str(w))
        r.focus(); s.keyboard.press('End'); w = wert(); ist('Taste Ende', w == ('von … bis',) * 2, str(w)); s.keyboard.press('Enter'); w = wert(); ist('Eingabetaste: wieder zum Anfang', w == ('unbegrenzt',) * 2, str(w))
        s.screenshot(path='/tmp/og/71_rad.png'); ist('keine Fehler in der Konsole', not log, str(log[:3]))
finally: srv.terminate()
print('\nAlles in Ordnung.' if not fehler else f'\n{len(fehler)} Fehler'); sys.exit(bool(fehler))
