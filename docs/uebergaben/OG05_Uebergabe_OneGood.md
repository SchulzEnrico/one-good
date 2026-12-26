# OG05: Übergabe OneGood (Schreibweise, Prüfung auf zwei Handys)

Stand: 26.12.2026 · Fassung 0.5.0 · ein Repo: `one-good` · Zwischenstand, der Chat läuft noch

## Gebaut in OG05
- **Schreibweise „OneGood“ überall** (F-49, E9): App, Name unter dem Symbol, Hilfe, Meldungen, Dateinamen, Unterlagen. Adresse, Ordner, Speichernamen und die Kennung der Sicherung bleiben `one-good`, alte Sicherungen gehen weiter.
- 0.4.0 war am 26.12.2026 ab 17:53 Uhr online (im eingebauten Browser geprüft). Er zeigt nach dem Hochladen bis zu 10 Minuten die alte Seite. Mit `?neu=1` an der Adresse kommt sofort die neue.

- **Befunde vom iPhone behoben:** Einstellungen fielen in WebKit auf 114 Punkte zusammen, die App dahinter scrollte (NF-16, `src/ui/bildschirm.ts`). Unten blieb ein Streifen in Höhe der Statusleiste frei (`--fehlt`). Umschalt-Rad reagiert auf Wischen (NF-08). Leere Karten übernehmen jede Änderung (F-05, Buchung `regel` mit `frei`).
- **Per Nachricht schicken** (F-68): `Schicken` in `Zeigen.tsx`, „Link einfügen“ und das Fenster „Für dich“ in `Sammeln.tsx`. „Karte schicken“ ist die Einladung, „Stempel schicken“ die Quittung, beide unverändert unterschrieben.
- **Neu:** `scripts/iphone_pruefen.py` prüft in WebKit statt nur in Chrome.

## Als Nächstes
1. Prüfung auf zwei echten Handys, immer nur ein Schritt (Prüfliste in OG04). 0.4.0 lief auf Enricos iPhone, daraus kamen die Befunde oben. Weiter mit: 0.5.0 kommt an, Einstellungen scrollen, Rad wischen, Testkarte (Aktion weg nach erneutem Speichern), Karte und Stempel per Nachricht.
2. Schritt 6: Druck (F-31, F-32), Tour mit Klick-Erklärung (Rest von F-42).
3. Offen: Die Claude Docs „One Good – …“ heißen noch in zwei Wörtern.
4. Offene Punkte und Festlegungen ohne Bestätigung: siehe OG04.
