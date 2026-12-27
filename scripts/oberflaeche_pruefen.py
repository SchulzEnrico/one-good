"""Prüft die gebaute App im Browser: Ablauf, zwei Fenster zugleich, schmale Fenster, ohne Internet, Bilder nach /tmp/og."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2915', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2915/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print(('ok   ' if gut else 'FEHLT'), was, mehr)
    if not gut: fehler.append(was)
def ueber(s): return s.evaluate("""()=>{const w=innerWidth;return [...document.querySelectorAll('dialog[open] *, body > #root > * *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('.schluss,details:not([open]),.stempel,.konfetti,.sr')&&getComputedStyle(e).visibility!=='hidden'}).slice(0,4).map(e=>e.className||e.tagName)}""")
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='de-DE', timezone_id='Europe/Berlin')
        s = c.new_page(); log = []
        s.on('pageerror', lambda e: log.append(str(e))); s.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
        s.goto(U); s.get_by_role('button', name='Erste Karte anlegen').last.wait_for(); s.wait_for_timeout(400); s.screenshot(path='/tmp/og/1_start.png')
        # So geht's (F-47): läuft von selbst, lässt sich anhalten, passt in jede Breite, endet beim Anlegen
        s.get_by_role('button', name='So geht’s', exact=True).click(); s.locator('.weiche').wait_for()
        # F-84: erst wählen, kein Film läuft von selbst los
        s.wait_for_timeout(4300); ist('Auswahl wartet, kein Film läuft von selbst', s.locator('.hilfe__satz').count() == 0 and s.locator('.weiche__knopf').count() == 2)
        for w in (320, 390, 768, 1360):
            s.set_viewport_size({'width': w, 'height': 844}); s.wait_for_timeout(150); s.screenshot(path=f'/tmp/og/weiche_{w}.png'); u = ueber(s); ist(f'Auswahl ragt nicht heraus bei {w}', not u, str(u))
        s.set_viewport_size({'width': 390, 'height': 844}); s.keyboard.press('Tab'); s.keyboard.press('Enter'); s.locator('.hilfe__satz').wait_for(); ist('Auswahl mit der Tastatur', True)
        s.get_by_role('button', name='Zur Auswahl').click(); ist('zurück zur Auswahl', s.locator('.weiche').count() == 1 and s.locator('dialog[open]').count() == 1)
        s.get_by_role('button', name='Trickfilme ansehen').click(); s.locator('.hilfe__satz').wait_for(); erster = s.locator('.hilfe__satz p').inner_text(); s.wait_for_timeout(4300)
        ist('Hilfe spielt von selbst weiter', s.locator('.hilfe__satz p').inner_text() != erster)
        s.get_by_role('button', name='Anhalten').click(); steht = s.locator('.hilfe__satz p').inner_text(); s.wait_for_timeout(4300); ist('Hilfe hält an', s.locator('.hilfe__satz p').inner_text() == steht)
        for w in (320, 390, 768, 1360):
            s.set_viewport_size({'width': w, 'height': 844}); u = []
            for k in range(5): s.locator('.hilfe__wahl button').nth(k).click(); s.wait_for_timeout(200); u += [x for x in ueber(s) if x != 'zeiger']
            ist(f'Hilfe ragt nicht heraus bei {w}', not u, str(u))
        s.set_viewport_size({'width': 390, 'height': 844})
        for _ in range(3): s.get_by_role('button', name='Weiter', exact=True).click()
        s.get_by_role('button', name='Selbst machen').click(); ist('Hilfe führt zum Anlegen', s.get_by_label('Name eintragen').count() == 1); s.keyboard.press('Escape'); s.wait_for_timeout(200)
        s.get_by_role('button', name='Erste Karte anlegen').last.click(); s.wait_for_timeout(400); s.screenshot(path='/tmp/og/2_editor.png')
        s.get_by_label('Name eintragen').fill('Mia'); s.keyboard.press('Enter'); s.get_by_label('Name eintragen').fill('Ben'); s.keyboard.press('Enter')
        s.get_by_role('button', name='2 Karten anlegen').click(); s.locator('.stapel').wait_for()
        ist('zwei Kinder, zwei Karten', s.locator('.stapel > li').count() == 2)
        s.locator('.stapel .griff').first.click(); s.locator('.tasten').wait_for(); s.wait_for_timeout(300); s.screenshot(path='/tmp/og/3_karte.png')
        s.get_by_role('button', name='Rasen mähen').click(); s.wait_for_timeout(560 * .78 + 30); s.screenshot(path='/tmp/og/4_schlag.png')
        s.wait_for_function("!document.querySelector('.tasten [aria-disabled=true]')", timeout=15000)
        ist('Rasen mähen gibt 5 Stempel', s.locator('.fenster .abdruck').count() == 5); s.screenshot(path='/tmp/og/5_fuenf.png')
        s.get_by_role('button', name='Zurücknehmen').click(); s.get_by_role('button', name='Vertippt').click(); s.wait_for_timeout(300)
        ist('Zurücknehmen', s.locator('.fenster .abdruck').count() == 0)
        for n in ('Rasen mähen', 'Rasen mähen'):
            s.get_by_role('button', name=n).focus(); s.keyboard.press('Enter'); s.wait_for_timeout(200); s.wait_for_function("!document.querySelector('.tasten [aria-disabled=true]')", timeout=15000)
        s.wait_for_timeout(350); s.screenshot(path='/tmp/og/6_voll.png')
        s.get_by_role('button', name='Einlösen', exact=True).click(force=True); s.get_by_role('button', name='Ja, einlösen').click(); s.wait_for_timeout(900); s.screenshot(path='/tmp/og/7_eingeloest.png')
        ist('Einlösen', s.locator('.schluss').count() >= 1)
        s.get_by_role('button', name='Verlauf').click(); s.wait_for_timeout(100); ist('Verlauf', s.locator('.verlauf li').count() == 5, str(s.locator('.verlauf li').count()))
        s.get_by_role('button', name='Neue Runde').click(); s.wait_for_timeout(500); ist('Neue Runde ist leer', s.locator('.fenster .abdruck').count() == 0)
        s.keyboard.press('Escape'); s.wait_for_timeout(300); ist('Escape schließt', s.locator('dialog[open]').count() == 0)
        # OG-1, Frage 3: zweimal zugleich offen, in iframes derselben Adresse
        r = c.new_page(); r.goto(U + 'favicon.svg'); r.goto(U)
        r.evaluate("u=>{document.body.innerHTML='<iframe src=\"'+u+'\" width=360 height=800></iframe><iframe src=\"'+u+'\" width=360 height=800></iframe>'}", U)
        r.wait_for_timeout(1500); fs = [f for f in r.frames if f != r.main_frame]
        for f in fs: f.locator('.stapel .griff').first.click(); f.locator('.tasten').wait_for()
        for _ in range(3):
            r.evaluate("()=>{for(const i of document.querySelectorAll('iframe'))[...i.contentDocument.querySelectorAll('.tasten button')].find(x=>x.textContent.includes('Müll')).click()}")
            r.wait_for_timeout(1500)
        z = [f.locator('.fenster .abdruck').count() for f in fs]
        ist('zwei Fenster zugleich: 6 Stempel in beiden, keiner verloren oder doppelt', z == [6, 6], str(z))
        g = r.evaluate("()=>new Promise(j=>{const q=indexedDB.open('one-good',1);q.onsuccess=()=>{const a=q.result.transaction('stand').objectStore('stand').get('buch');a.onsuccess=()=>j(a.result.buchungen.filter(x=>x.karte===a.result.karten.at(-1).id&&x.art==='stempel').length)}})")
        ist('gespeichert sind ebenfalls 6', g == 6, str(g)); r.close()
        s.reload(); s.locator('.stapel').first.wait_for(); s.wait_for_timeout(300); s.screenshot(path='/tmp/og/8_heim.png')
        s.evaluate('navigator.serviceWorker.ready.then(()=>1)'); s.wait_for_timeout(700); c.set_offline(True); s.reload(); s.locator('.stapel').first.wait_for(timeout=5000); ist('ohne Internet', True); c.set_offline(False)
        # Sicherung in einen anderen Speicher
        s.get_by_role('button', name='Einstellungen').click(); s.get_by_label('Passwort').fill('Eis am Stiel')
        with s.expect_download() as d: s.get_by_role('button', name='Sichern').click()
        d.value.save_as('/tmp/og/sicherung.json'); s.wait_for_timeout(300); s.screenshot(path='/tmp/og/9_mehr.png')
        c2 = b.new_context(viewport={'width': 1360, 'height': 900}, locale='de-DE'); t = c2.new_page(); t.goto(U); t.get_by_role('button', name='Einstellungen').click(); t.get_by_label('Passwort').fill('Eis am Stiel')
        t.locator('input[type=file]').set_input_files('/tmp/og/sicherung.json'); t.get_by_text('Fertig:').wait_for(timeout=8000); ist('Sicherung in anderem Browser', True)
        t.get_by_role('button', name='Darstellung').click(); t.keyboard.press('Escape'); t.wait_for_timeout(300)
        for f in range(4):
            t.get_by_role('button', name='Neue Karte').click(); t.locator('.muster button').nth(f + 2).click(); t.get_by_role('button', name='Karte anlegen').click(); t.locator('.tasten').wait_for(); t.locator('.tasten button').first.click(); t.wait_for_timeout(1000); t.keyboard.press('Escape')
        t.wait_for_timeout(300); t.screenshot(path='/tmp/og/10_breit_hell.png'); t.locator('.stapel .griff').first.click(); t.wait_for_timeout(500); t.screenshot(path='/tmp/og/11_blick_breit.png')
        t.get_by_role('button', name='Ändern').click(); t.wait_for_timeout(400); t.screenshot(path='/tmp/og/12_editor_breit.png')
        for w in (320, 390, 768, 1360, 2560):
            t.set_viewport_size({'width': w, 'height': 800}); t.wait_for_timeout(150); u = ueber(t)
            t.keyboard.press('Escape'); t.wait_for_timeout(120); u += ueber(t); t.keyboard.press('Escape'); t.wait_for_timeout(120); u += ueber(t)
            ist(f'nichts ragt heraus bei {w}', not u, str(u))
            t.locator('.stapel .griff').first.click(); t.get_by_role('button', name='Ändern').click(); t.wait_for_timeout(200)
        ist('keine Fehler in der Konsole', not log, str(log[:3])); b.close()
finally: srv.terminate()
sys.exit(1 if fehler else 0)
