"""F-79: Spricht der Trickfilm jeden Satz, wartet er auf das Ende, geht es ohne Internet, bleibt die Wahl gemerkt?"""
import subprocess, sys, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2915', '--strictPort'], stdout=subprocess.DEVNULL)
U = 'http://localhost:2915/one-good/'
fehler = []
def ist(was, gut, mehr=''):
    print(('ok   ' if gut else 'FEHLT'), was, mehr)
    if not gut: fehler.append(was)
HOERER = """window.log=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const e={von:performance.now(),satz:document.querySelector('.hilfe__satz p')?.textContent,bis:0};window.log.push(e);window.ton=this;this.addEventListener('ended',()=>{e.bis||=performance.now();e.lang=this.duration},{once:true});return p.call(this)}"""
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE'); c.add_init_script(HOERER)
        s = c.new_page(); log = []; s.on('pageerror', lambda e: log.append(str(e))); s.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
        auf = lambda: (s.get_by_role('button', name='So geht’s', exact=True).click(), s.get_by_role('button', name='Trickfilme ansehen').click(), s.locator('.hilfe__satz').wait_for())
        s.goto(U); auf(); knopf = s.get_by_role('button', name='Vorlesen')
        ist('Vorlesen ist von Anfang an eingeschaltet', knopf.get_attribute('aria-pressed') == 'true')
        s.wait_for_timeout(20500); l = s.evaluate('log')
        ist('erster Film: 5 Sätze gesprochen', len(l) == 5 and len({x['satz'] for x in l}) == 5, str([x['satz'] for x in l]))
        ist('jeder Satz bis zum Ende, keiner überlappt', all(x['bis'] for x in l) and all(a['bis'] < z['von'] for a, z in zip(l, l[1:])), str([round(x.get('lang') or 0, 1) for x in l]))
        s.screenshot(path='/tmp/og/stimme.png')
        s.locator('.hilfe__wahl button').nth(1).click(); s.wait_for_timeout(400); knopf.click(); s.wait_for_timeout(100)
        ist('ausschalten macht sofort still', s.evaluate('ton.paused')); n = s.evaluate('log.length'); s.wait_for_timeout(4000); ist('bleibt still', s.evaluate('log.length') == n)
        s.reload(); auf(); ist('Wahl bleibt gemerkt', knopf.get_attribute('aria-pressed') == 'false'); knopf.click(); s.wait_for_timeout(300)
        s.evaluate('navigator.serviceWorker.ready.then(()=>1)'); s.wait_for_timeout(1500); c.set_offline(True); s.reload(); auf(); s.wait_for_timeout(9000); l = s.evaluate('log')
        ist('spricht ohne Internet', len(l) >= 2 and l[0]['bis'] > 0, str(len(l)))
        s.keyboard.press('Escape'); s.wait_for_timeout(200); ist('Schließen macht still', s.evaluate('ton.paused'))
        ist('keine Fehler in der Konsole', not log, str(log[:3])); b.close()
finally: srv.terminate()
sys.exit(bool(fehler))
