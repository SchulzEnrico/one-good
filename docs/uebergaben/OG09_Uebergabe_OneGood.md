# OG09: Übergabe OneGood (Stimme, A5, stehender Code)

Stand: 27.12.2026 · Nächster Chat: **OG10 OneGood** · Fassung 0.10.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG10 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo klonen, `npm ci`), geänderte Dateien als tar nach `node_modules/` auf dem Mac, dort auspacken, Git nur Enrico. Ob eine Fassung online ist, zeigt der eingebaute Browser erst nach **zweimaligem** Laden. Für WebKit einmal `apt-get update` und `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb`, für den Druck `pip install opencv-python-headless`. Der allererste WebKit-Lauf meldet Fehler, dann einfach noch einmal starten. huggingface.co ist für Claude seit OG09 freigegeben.

## Von Enrico geprüft (0.9.0, iPhone und iPad): Prüfliste erledigt
Kamera fragt nur noch einmal, „Sichern“ öffnet das Teilen-Menü, Code nach dem Anlegen kommt von selbst, gedruckter Code ist lesbar, Abstände auf der eingelösten Karte sind gut. Der echte Druck ist auf 0.10.0 verschoben. E-Sources: nichts Neues.

## Gebaut in OG09 (0.10.0)
- **F-79 Stimme:** 21 Sätze als m4a in `src/stimme`, `src/ui/stimme.ts`. Stimme B, von Enrico bestätigt („Stimme passt“). Vorlage und Skript für neue Sätze in `docs/Stimme`, danach `scripts/stimme_einbauen.py`. Ändert sich ein Satz in `Hilfe.tsx`, schlägt `stimme.test.ts` an.
- **F-80 Stehender Code:** `nachricht.ts` (`tafelVon`, `buEng`, `buWeit`), `qr.ts` mit Fehlerkorrektur L (Version 23-L wird übersprungen, jsQR liest sie nicht), Grenze 1.170 Zeichen. Test `eng.test.ts`.
- **F-81 PDF statt Bild**, **F-82 „Groß (A5)“** vorgewählt: `Druck.tsx` (`alsPdf`).
- 45 Tests, neue Prüfung `scripts/stimme_pruefen.py`. Alle Prüfungen ohne Fehler, auch WebKit.

## Prüfliste echte Geräte (0.10.0)
- iPad und iPhone haben 0.10.0 (beide aktualisieren, sonst liest das alte Gerät neue Codes nicht).
- Stimme in „So geht’s“ auf dem iPhone, Lautsprecher aus und ein.
- Neue Karte „auf einem Handy“: Code steht still, die normale Kamera-App liest ihn.
- Drucken vom iPhone: Papier A4, „Groß (A5)“ und „Klein“ (85 × 55 mm). Danach vom Mac. Armband, Bild für die Uhr, falls eine da ist.

## Von Claude festgelegt, noch nicht bestätigt
- „Groß (A5)“ und „Klein“ nebeneinander, A5 vorgewählt.
- Die Stimme spricht von Anfang an, solange der Ton an ist.
- Wortlaut „Die Karte liegt: nur hier, auf einem Handy, auf Papier“ und „Sichern“ / „Wiederherstellen“.

## Als Nächstes
1. Prüfen, ob 0.10.0 online ist, Prüfliste oben, immer nur ein Schritt.
2. **Tour mit Klick-Erklärung** (Rest von F-42): führt durch die echte Oberfläche und erklärt jeden Bereich beim Antippen. In OG09 nicht begonnen.
3. Knopf im Portfolio, baut der Portfolio-Chat. Freischaltung und Kinder (F-64 bis F-67) vor dem Verkauf.
