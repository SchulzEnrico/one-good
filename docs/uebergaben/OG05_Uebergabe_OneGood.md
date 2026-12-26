# OG05: Übergabe OneGood (Befunde vom iPhone, ein Code für alles)

Stand: 26.12.2026 · Nächster Chat: **OG06 OneGood** · Fassung 0.6.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG06 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo von GitHub klonen, `npm ci`), geänderte Dateien als tar mit `device_commit_files` nach `node_modules/` auf dem Mac und dort mit `tar xf … --overwrite` auspacken. Git bedient nur Enrico. Ob eine Fassung online ist, zeigt nur der eingebaute Browser: Adresse mit `?neu=<Zeit>`, sonst kommt bis zu 10 Minuten die alte Seite. Für WebKit einmal `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb`.

## Gebaut in OG05
- **0.5.0 (online seit 26.12.2026, 18:51 Uhr):** Schreibweise „OneGood“ (F-49). Fenster füllen am Handy den Bildschirm, App dahinter steht still (NF-16, `src/ui/bildschirm.ts`). Leere Karten übernehmen jede Änderung (F-05, Buchung `regel` mit `frei`). Verschicken per Nachricht (F-68).
- **0.6.0:** Umschalt-Rad wie in ES-zen (`src/ui/Rad.tsx`). **Ein Code für alles** (F-69): Die Einladung trägt mit `stand` den ganzen Stand der Karte, `Geben` in `Zeigen.tsx` ersetzt „Aufs Handy“, „Quittung“ und „Schicken“. „Stempel geben“ (früher Selbstscan) bringt mit `e` im Einmal-Code die Karte gleich mit. Links öffnen auf dem iPhone direkt in Safari, ohne Kopieren. Handstempel antippbar (F-70). Trickfilm „Im Laden“ auf einen Scan umgestellt.
- Die alte Quittung (`q`) wird weiter gelesen und in den Tests benutzt, die Oberfläche zeigt sie nicht mehr.
- `onegood.geteilt` (localStorage) merkt sich, welche Karten auf anderen Handys liegen. Nach dem Stempeln erscheint dort der Code von selbst.
- Prüfungen: 39 Tests, dazu `oberflaeche`, `zwei_handys`, `mehrere_geraete`, `nachricht`, `rad`, `iphone` (WebKit), alle ohne Fehler.

## Als Nächstes
1. Nach dem cpo prüfen, ob 0.6.0 online ist.
2. Prüfung auf zwei Handys weiter, immer nur ein Schritt (Liste unten).
3. **Schritt 6:** Druck (F-31, F-32), Tour mit Klick-Erklärung (Rest von F-42).
4. Knopf im Portfolio: Text in `docs/Austausch/One-Good_an_Portfolio.md`, baut der Portfolio-Chat.
5. Freischaltung und Kinder (F-64 bis F-67), erst vor dem Verkauf.

## Von Enrico entschieden
- „Doppelte Stempel“ entfernen geht, Einstellungen in Ordnung, Stempel per Nachricht kommen an.
- Ob zum Stempeln gescannt werden muss, ist zurückgestellt („vergessen wir das Doc erstmal“). Nicht von sich aus ansprechen.
- Kopieren und Einfügen eines Links und ein zweiter Scan nach dem Stempeln sind zu umständlich.

## Von Claude festgelegt, noch nicht bestätigt
- Auf dem iPhone sammelt man in Safari, die App vom Home-Bildschirm ist zum Ausgeben. Grund: Links öffnen dort nie die App.
- Stempel aus „Stempel geben“ sind sofort voll zu sehen und werden beim Einlösen geprüft.
- Namen der Kinder gehen beim Abgleich zwischen eigenen Geräten verschlüsselt mit. Ein bekanntes Gerät darf weitere vorstellen, Entfernen ist endgültig.
- Sammler dürfen bei selbst geholten Karten allein die nächste Runde starten.

## Prüfliste echte Handys
- Rad: rollt und rastet gut?
- Karte schicken: ein Tipp auf den Link genügt? Nach dem Stempeln erscheint der Code, ein Scan mit der Kamera genügt?
- „Stempel geben“: Liest die Kamera den dichten Code schnell? Sonst `LINK` in `nachricht.ts` kleiner wählen.
- Unterer Rand der geöffneten Karte, Ton, Flugmodus, Trickfilme und Vorlesen.
- Kasse und Einlösen. Geräte verbinden und abgleichen.
- iPhone: Das alte Symbol und der alte Name bleiben, bis die App neu zum Home-Bildschirm kommt. Vorher Sicherung machen.
