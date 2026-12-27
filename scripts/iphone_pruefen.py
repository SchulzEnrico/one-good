"""Prüft die gebaute App in WebKit, der Browser-Technik von iPhone und iPad: Fenster füllen das Handy, Inhalt scrollt, die App dahinter steht still.
Braucht einmal: apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb. Aufruf: xvfb-run -a /usr/bin/python3.12 scripts/iphone_pruefen.py. Bilder nach /tmp/og."""
import json, os, subprocess, sys, time
import gi
gi.require_foreign('cairo'); gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import GLib, Gtk, WebKit2
os.makedirs('/tmp/og', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '2916', '--strictPort'], stdout=subprocess.DEVNULL)
time.sleep(2.5)
fehler = []
def ist(was, gut, mehr=''):
    print('ok   ' if gut else 'FEHLT', was, mehr)
    if not gut: fehler.append(was)
w = Gtk.OffscreenWindow(); v = WebKit2.WebView.new_with_context(WebKit2.WebContext.new_ephemeral())
v.set_size_request(393, 790); w.set_default_size(393, 790); w.add(v); w.show_all()
def warte(ms):
    l = GLib.MainLoop(); GLib.timeout_add(ms, l.quit); l.run()
def js(code):
    l = GLib.MainLoop(); aus = {}
    def da(x, r):
        try: aus['w'] = json.loads(x.evaluate_javascript_finish(r).to_string())
        except Exception as e: aus['w'] = f'Fehler: {e}'
        l.quit()
    v.evaluate_javascript(f'JSON.stringify((()=>{{{code}}})()??null)', -1, None, None, None, da); l.run(); return aus['w']
def bild(name):
    l = GLib.MainLoop()
    def da(x, r): x.get_snapshot_finish(r).write_to_png(f'/tmp/og/iphone_{name}.png'); l.quit()
    v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, da); l.run()
def tippe(name):
    ok = js(f"const n={json.dumps(name)};const w=document.querySelector('dialog[open]')??document;const b=[...w.querySelectorAll('button')].filter(b=>((b.getAttribute('aria-label')??'')+' '+b.textContent).includes(n)&&!b.disabled).at(-1);b?.click();return !!b")
    if not ok: ist(f'Knopf „{name}“ gefunden', False)
    warte(700)
def fenster(name, klein=False):
    bild(name.replace(' ', '_'))
    m = js("const d=document.querySelector('dialog[open]');if(!d)return null;const l=d.querySelector('.fenster__leib');l.scrollTop=9999;const s=l.scrollTop;l.scrollTop=0;const y=scrollY;scrollTo(0,300);const h=scrollY;scrollTo(0,y);return {h:d.offsetHeight,v:innerHeight,l:l.clientHeight,i:l.scrollHeight,s,h2:h-y}")
    if not m: ist(f'{name}: Fenster ist offen', False); return
    ist(f'{name}: Inhalt zu sehen', m['l'] >= min(m['i'], 200) and (klein or m['h'] >= m['v'] - 1), f"Fenster {m['h']:.0f} von {m['v']}, Inhalt {m['l']} von {m['i']}")
    ist(f'{name}: Inhalt scrollt bis unten', m['s'] >= m['i'] - m['l'] - 1)
    ist(f'{name}: App dahinter steht still', abs(m['h2']) < 1, f"{m['h2']} px")
try:
    v.load_uri('http://localhost:2916/one-good/'); warte(2500)
    tippe('Einstellungen'); fenster('Einstellungen')
    rad = "const r=document.querySelector('dialog[open] .rad'),b=r.getBoundingClientRect(),w=r.innerText.trim();"
    def rolle(stufen):  # wie der Browser beim Wischen: Das Band rollt, der Wert folgt
        js("const b=document.querySelector('dialog[open] .rad__band');b.dispatchEvent(new Event('touchstart'));b.scrollTop+=b.clientHeight*%s" % stufen); warte(600)
        return js("const b=document.querySelector('dialog[open] .rad__band');return [b.children[Math.round(b.scrollTop/b.clientHeight)].textContent,document.querySelector('dialog[open] .rad').getAttribute('aria-label').split(': ')[1].split('.')[0]]")
    ist('Rad: Wischen schaltet weiter', rolle(1) == ['hell'] * 2); ist('Rad: rastet nach halbem Weg ein', rolle(0.7) == ['wie das Gerät'] * 2); ist('Rad: bis zum Anfang zurück', rolle(-2) == ['dunkel'] * 2)
    js(rad + 'r.click()'); warte(700); ist('Rad: Antippen schaltet weiter', rolle(0) == ['hell'] * 2); rolle(-1)
    # iPhone-App: Bildschirm 62 Punkte höher als gemeldet. Das Ende des Inhalts muss trotzdem im gemeldeten Teil liegen
    r = js("document.documentElement.style.setProperty('--fehlt','62px');const d=document.querySelector('dialog[open]'),l=d.querySelector('.fenster__leib');l.scrollTop=9999;const u=l.firstElementChild.getBoundingClientRect().bottom;const e=[d.offsetHeight-innerHeight,u-innerHeight];l.scrollTop=0;document.documentElement.style.setProperty('--fehlt','0px');return e")
    ist('Streifen unten gefüllt, Ende bleibt erreichbar', r[0] == 62 and r[1] <= 0, str(r))
    tippe('Geräte verbinden'); fenster('Mehrere Geräte'); tippe('Schließen')
    tippe('Hilfe'); fenster('Hilfe'); tippe('Trickfilme'); fenster('Trickfilme'); tippe('Schließen')
    for i in range(6):
        tippe('Karte anlegen' if not i else 'Neue Karte'); 
        if not i: fenster('Karte anlegen')
        js("const m=document.querySelector('dialog[open] .muster button');m?.click()"); warte(200)
        js("document.querySelector('dialog[open] .fenster__fuss .los')?.click()"); warte(900)
        if not i: fenster('Karte')
        tippe('Schließen')
    ist('App lässt sich ohne Fenster scrollen', js("scrollTo(0,300);return scrollY") > 100)
    vor = js('return scrollY'); tippe('Einstellungen'); tippe('Schließen'); nach = js('return scrollY'); ist('Nach dem Schließen an derselben Stelle', nach == vor, f'{vor} → {nach}')
    tippe('Scannen'); fenster('Scannen'); tippe('Schließen')
    tippe('Stempel geben'); fenster('Stempel geben'); tippe('Schließen')
    js("document.querySelector('.stapel .griff').click()"); warte(700); tippe('Weglegen')
    js("document.querySelector('.weg').open=true"); tippe('löschen'); fenster('Karte löschen', True); tippe('Behalten')
    # Rundgang (F-42): Tafel und Rahmen liegen auch in WebKit über dem offenen Fenster
    js("location.hash='#rundgang'"); warte(1500); s = 0; schlecht = []; bereiche = set()
    for _ in range(500):
        m = js("const t=document.querySelector('.tour__tafel');if(!t)return null;const r=t.getBoundingClientRect(),b=t.querySelector('.leiste button:last-child'),q=b.getBoundingClientRect(),o=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return {t:t.querySelector('header p').innerText,oben:b.contains(o),da:r.top>=0&&r.bottom<=innerHeight,zu:b.getAttribute('aria-disabled')==='true'}")
        if m and 'Geschafft' in m['t']: break
        if not m or m['zu']: warte(200); continue
        s += 1; bereiche.add(m['t'])
        if not (m['oben'] and m['da']): schlecht.append(m['t'])
        if s in (20, 36, 60): bild(f'Rundgang_{s}')
        js("document.querySelector('.tour__tafel .leiste button:last-child').click()"); warte(120)
    ist('Rundgang: alle Bereiche', len(bereiche) == 12, f'{len(bereiche)} Bereiche, {s} Schritte'); ist('Rundgang: Tafel liegt oben und ist antippbar', not schlecht, str(schlecht[:3]))
    js("document.querySelector('.tour__tafel .leiste button:last-child')?.click()"); warte(700); ist('Rundgang endet mit den echten Karten', js("return !document.querySelector('.tour')&&document.querySelectorAll('.stapel li').length") == 6)
finally:
    srv.terminate()
print('\nAlles in Ordnung.' if not fehler else f'\n{len(fehler)} Fehler'); sys.stdout.flush(); os._exit(bool(fehler))
