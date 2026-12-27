# OG08: Übergabe OneGood (Prüfliste fertig, Befunde, Drucken)

Stand: 27.12.2026 · Nächster Chat: **OG09 OneGood** · Fassung 0.9.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG09 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo klonen, `npm ci`), geänderte Dateien als tar nach `node_modules/` auf dem Mac, dort auspacken, Git nur Enrico. Ob eine Fassung online ist, zeigt der eingebaute Browser erst nach **zweimaligem** Laden. Für WebKit einmal `apt-get update` und `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb`, für den Druck `pip install opencv-python-headless`. Der allererste WebKit-Lauf ist zu langsam und meldet Fehler, dann einfach noch einmal starten.

## Von Enrico geprüft (iPhone und iPad, 0.8.0): alles erledigt
Schatten rund, kein Streifen unten, „Hab ich bekommen“ mit Rückweg, Sicherung und iPhone neu installiert, Karten-Code ohne Scrollen, „Beim Öffnen“ auf „Scannen“, Flugmodus, Geräte verbinden und abgleichen. iPhone und iPad sind jetzt als „iPhone“ und „iPad“ verbunden. Android hat Enrico nicht.

## Gebaut in OG08 (0.9.0)
- **F-74** „Die Karte liegt“ im Editor (`Ort`, Speichername `onegood.ort`), Code ohne Umweg über „Aufs Handy“.
- **F-31, F-32** `src/ui/Druck.tsx`: Karte, Armband, Bild für die Uhr, als Canvas in 300 dpi. Neue Buchungsart `druck` mit Zufallszahl `papier`, Nachricht `p`, `papierPruefen` in `buch.ts`. Der letzte Code gilt.
- **F-75** Sicherung über das Teilen-Menü, **F-76** „Wiederherstellen“, **F-77** `src/ui/kamera.ts` hält die Kamera 2 Minuten bereit (nur iPhone und iPad), **F-78** Balken und Hinweis bei wechselnden Codes, **NF-20** Abstände.
- 42 Tests, neue Prüfung `scripts/drucken_pruefen.py`. Alle Prüfungen ohne Fehler.
- Ein verbundenes Gerät mit 0.8.0 zeigt bei gedruckten Karten „Bitte aktualisieren“, bis es 0.9.0 hat.

## Prüfliste echte Geräte (0.9.0)
- Kamera: Fragt das iPad bei mehreren Scans hintereinander nur noch einmal? (F-77, in WebKit nicht prüfbar)
- „Sichern“ auf dem iPhone: kommt gleich das Teilen-Menü mit „In Dateien sichern“?
- Neue Karte mit „auf einem Handy“: Code kommt von selbst?
- Karte drucken, aus der App und vom Mac: Größe 85 × 55 mm, Code lesbar? Armband. Bild auf der Uhr, falls eine da ist.
- Abstände auf der eingelösten Karte.

## Von Claude festgelegt, noch nicht bestätigt
- Wortlaut „Die Karte liegt: nur hier, auf einem Handy, auf Papier“ und „Sichern“ / „Wiederherstellen“.
- Je Karte ein Druck. Viele leere Karten auf einem Blatt für Läden gibt es noch nicht, für Läden erst mit eigener Adresse (E21).

## Als Nächstes
1. Prüfen, ob 0.9.0 online ist, Prüfliste oben, immer nur ein Schritt.
2. **Tour mit Klick-Erklärung** (Rest von F-42): führt durch die echte Oberfläche und erklärt jeden Bereich beim Antippen.
3. Knopf im Portfolio, baut der Portfolio-Chat. Freischaltung und Kinder (F-64 bis F-67) vor dem Verkauf.
