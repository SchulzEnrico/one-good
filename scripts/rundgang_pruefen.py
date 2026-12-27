"""Prüft den Rundgang (F-42): alle Bereiche, Antippen löst nichts aus, Tafel verdeckt nichts, echte Karten bleiben unberührt. Bilder nach /tmp/og."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2919', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2919/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print(('ok   ' if gut else 'FEHLT'), was, mehr)
    if not gut: fehler.append(was)
STAND = "()=>new Promise(j=>{const q=indexedDB.open('one-good',1);q.onsuccess=()=>{const t=q.result.transaction('stand').objectStore('stand'),o={};for(const k of ['buch','sammlung']){const a=t.get(k);a.onsuccess=()=>{o[k]=a.result}}t.transaction.oncomplete=()=>j(JSON.stringify(o)+JSON.stringify(localStorage))}})"
# Liegt die Tafel über dem erklärten Teil? Anteil des Teils, der frei zu sehen ist
FREI = "()=>{const r=document.querySelector('.tour__rahmen').getBoundingClientRect(),t=document.querySelector('.tour__tafel').getBoundingClientRect();if(document.querySelector('.tour__rahmen').style.opacity!=='1')return 1;const o=Math.max(0,r.top),u=Math.min(innerHeight,r.bottom),h=u-o,v=Math.max(0,Math.min(u,t.bottom)-Math.max(o,t.top));return h<=0?0:(h-v)/Math.min(r.height,innerHeight*.5)}"
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for (w, h, touch) in ((320, 568, True), (390, 844, True), (820, 1180, True), (1360, 800, False)):
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, locale='de-DE', timezone_id='Europe/Berlin')
            s = c.new_page(); log = []
            s.on('pageerror', lambda e: log.append(str(e))); s.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
            s.goto(U); s.get_by_role('button', name='Erste Karte anlegen').last.click(); s.get_by_role('button', name='Karte anlegen', exact=True).click(); s.locator('.tasten').wait_for(); s.keyboard.press('Escape'); s.wait_for_timeout(300)
            vor = s.evaluate(STAND)
            s.get_by_role('button', name='So geht’s: Hilfe').click(); s.get_by_role('button', name='Rundgang durch die App').click(); s.locator('.tour__tafel').wait_for(); s.wait_for_timeout(700)
            weiter = s.locator('.tour__tafel .leiste button').last
            bereiche, schritte, schlecht = [], 0, []
            for _ in range(140):
                t = s.locator('.tour__tafel header p').inner_text(); name = s.locator('.tour__text h3').inner_text() if s.locator('.tour__text h3').count() else ''
                if 'Geschafft' in t: break
                if t not in bereiche:
                    bereiche.append(t); s.screenshot(path=f'/tmp/og/rund_{w}_{len(bereiche):02d}.png')
                if name:
                    schritte += 1; f = s.evaluate(FREI)
                    if f < .4: schlecht.append((t.split('\n')[0], name, round(f, 2)))
                    if schritte in (3, 14, 24, 31): s.screenshot(path=f'/tmp/og/rund_{w}_s{schritte}.png')
                r = s.evaluate("()=>{const t=document.querySelector('.tour__tafel').getBoundingClientRect();return [t.left,t.top,innerWidth-t.right,innerHeight-t.bottom]}")
                if min(r) < 0: schlecht.append(('Tafel ragt heraus', t, r))
                weiter.click(); s.wait_for_function("document.querySelector('.tour__tafel .leiste button:last-child')?.getAttribute('aria-disabled')!=='true'", timeout=9000); s.wait_for_timeout(50)
            ist(f'{w}: alle 12 Bereiche', len(bereiche) == 12, f'{len(bereiche)} Bereiche, {schritte} Schritte')
            ist(f'{w}: Erklärtes ist zu sehen', not schlecht, str(schlecht[:8]))
            weiter.click(); s.wait_for_timeout(500)
            ist(f'{w}: Ende räumt auf', s.locator('.tour, dialog[open]').count() == 0 and s.locator('.stapel > li').count() == 1)
            ist(f'{w}: echte Karten unberührt', s.evaluate(STAND) == vor)
            ist(f'{w}: keine Fehler', not log, str(log[:3])); c.close()
        # Antippen erklärt, statt auszulösen; „Ausprobieren“ stempelt nur die Übungskarte
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='de-DE'); s = c.new_page(); s.goto(U + '#rundgang'); s.locator('.tour__tafel').wait_for(); s.wait_for_timeout(700)
        T = lambda: s.locator('.tour__text').inner_text()
        s.locator('[data-e=mehr]').tap(); s.wait_for_timeout(200); ist('Antippen erklärt', 'Einstellungen' in T() and s.locator('dialog[open]').count() == 0, T()[:40])
        s.locator('[data-e=scannen]').tap(); s.wait_for_timeout(200); ist('Scannen startet keine Kamera', 'Kamera' in T() and s.locator('video').count() == 0)
        s.locator('.stapel li:not(.ist-voll) .griff').tap(); s.wait_for_timeout(200); s.locator('.tour__tu').tap(); s.wait_for_timeout(600); ist('Öffnen geht hinein', 'Stempeln' in s.locator('.tour__tafel header').inner_text() and s.locator('dialog[open]').count() == 1)
        s.locator('[data-e=aufgabe]').first.evaluate("e=>e.closest('.fenster__leib').scrollBy(0,e.getBoundingClientRect().top-120)"); s.locator('[data-e=aufgabe]').first.tap(); s.wait_for_timeout(200); v = s.locator('.fenster .abdruck').count(); ist('Aufgabe antippen stempelt nicht', v == 4 and 'geschafft' in T(), str(v))
        s.locator('.tour__tu').tap(); s.wait_for_timeout(1200); s.screenshot(path='/tmp/og/rund_stempel.png'); ist('Ausprobieren stempelt', s.locator('.fenster .abdruck').count() == 5)
        s.locator('.fenster__zu').tap(); s.wait_for_timeout(200); ist('X wird erklärt', 'Schließen' in T()); s.locator('.tour__tu').tap(); s.wait_for_timeout(500); ist('X schließt', s.locator('dialog[open]').count() == 0 and s.locator('.tour__tafel').count() == 1)
        # Einlösen ganz
        s.locator('.stapel .ist-voll .griff').tap(); s.locator('.tour__tu').tap(); s.wait_for_timeout(600); s.locator('[data-e=einloesen]').evaluate("e=>e.closest('.fenster__leib').scrollBy(0,e.getBoundingClientRect().top-120)"); s.locator('[data-e=einloesen]').tap(force=True); s.locator('.tour__tu').tap(); s.wait_for_timeout(600); ist('Einlösen führt zu „Ja, einlösen“', 'Ja, einlösen' in T(), T()[:40]); s.locator('.tour__tu').tap(); s.wait_for_timeout(1500); ist('Übungskarte eingelöst', s.locator('.schluss').count() >= 1)
        # Tastatur
        s.keyboard.press('Escape'); s.wait_for_timeout(500); ist('Escape beendet', s.locator('.tour').count() == 0 and s.get_by_role('button', name='Erste Karte anlegen').count() > 0)
        s.goto(U + 'favicon.svg'); s.goto(U + '#rundgang'); s.locator('.tour__tafel').wait_for(); s.wait_for_timeout(700)
        s.keyboard.press('ArrowRight'); a = T(); s.keyboard.press('ArrowRight'); s.wait_for_timeout(100); z = T(); s.keyboard.press('ArrowLeft'); s.wait_for_timeout(100); ist('Pfeiltasten', a != z and T() == a)
        s.locator('[data-e=neu]').focus(); s.keyboard.press('Enter'); s.wait_for_timeout(200); ist('Enter erklärt', 'Neue Karte' in T() and s.locator('dialog[open]').count() == 0)
        s.reload(); s.get_by_role('button', name='Erste Karte anlegen').last.wait_for(); ist('Neu laden beendet den Rundgang', s.locator('.tour').count() == 0)
        b.close()
finally: srv.terminate()
print('Fehler:', fehler or 'keine'); sys.exit(bool(fehler))
