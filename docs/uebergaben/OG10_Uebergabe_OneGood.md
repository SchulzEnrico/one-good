# OG10: Übergabe OneGood (Rundgang)

Stand: 27.12.2026 · Nächster Chat: **OG11 OneGood** · Fassung 0.11.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG11 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo klonen, `npm ci`), geänderte Dateien als tar nach `node_modules/` auf dem Mac, dort auspacken, Git nur Enrico. Online-Fassung im eingebauten Browser prüfen: nach dem Laden kann bis zu 10 Minuten noch die alte erscheinen, sicher ist ein `fetch` mit `cache: 'reload'`. Für WebKit einmal `apt-get update` und `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb`, für den Druck `pip install opencv-python-headless`. Der allererste WebKit-Lauf meldet Fehler, dann einfach noch einmal starten.

## Von Enrico geprüft (0.10.0, 27.12.2026)
Fassung 0.10.0 ist da, Stimme ist gut, der Code einer neuen Karte steht still. E-Sources: nichts Neues.

## Gebaut in OG10 (0.11.0)
- **F-42 Rundgang:** `src/ui/Rundgang.tsx` (Tafel, Rahmen, Abfangen), `src/ui/erklaer.ts` (Texte und 12 Bereiche), `src/ui/uebung.ts` (Übungskarten), `uebungAn`/`uebungAus` in `speicher.ts`. Teile der Oberfläche tragen `data-e`, beim Rad `e`.
- Test `erklaer.test.ts` meldet fehlende Texte. Neue Prüfung `scripts/rundgang_pruefen.py`, dazu ein Teil in `iphone_pruefen.py`.
- Der Scanner öffnet sich im Rundgang nie, damit das Handy nicht nach der Kamera fragt.

## Prüfliste echte Geräte
- iPad auf die neue Fassung bringen.
- Den stehenden Code einer neuen Karte mit der normalen Kamera-App lesen.
- Rundgang auf dem iPhone: „So geht’s“ › „Rundgang durch die App“.
- **Drucken, ab 28.12.:** vom iPhone „Groß (A5)“ und „Klein“ (85 × 55 mm) auf A4, danach vom Mac, danach Armband.
- Entfällt: Bild für die Uhr. Enrico will dort eine App (F-83), das wartet auf seine Entscheidung für den Store. Kein Doc dazu, bis er es möchte.

## Von Claude festgelegt, noch nicht bestätigt
- „Groß (A5)“ und „Klein“ nebeneinander, A5 vorgewählt.
- Die Stimme spricht von Anfang an, solange der Ton an ist.
- Wortlaut „Die Karte liegt: nur hier, auf einem Handy, auf Papier“ und „Sichern“ / „Wiederherstellen“.
- Name „Rundgang durch die App“ und alle Erklärtexte. Der Rundgang hat keine Stimme.

## Als Nächstes
1. Prüfen, ob 0.11.0 online ist, dann die Prüfliste, immer nur ein Schritt.
2. Knopf im Portfolio, baut der Portfolio-Chat.
3. Freischaltung und Kinder (F-64 bis F-67) vor dem Verkauf.
