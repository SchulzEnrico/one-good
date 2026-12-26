# OG01: Übergabe One Good (Sicherheitskern, Eltern allein, Stempel-Oberfläche)

Stand: 26.12.2026 · Nächster Chat: **OG02 One Good** · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG02 One Good**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_One-Good.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf neue Fragen und die Antwort zu E-1 prüfen. Möglichst selbstständig arbeiten. Nur `~/Projects/one-good` ändern. Danach Schritt 3 bauen: Kassenmodus, Selbstscan und die Seite des Sammlers.

**Arbeitsumgebung:** in der Cloud bauen (`npm ci`, `npm test`, `npm run build`, `python3 scripts/oberflaeche_pruefen.py` braucht Playwright und Chrome). Ist das Repo online, von GitHub klonen, sonst die Dateien vom Mac holen. Fertige Dateien einzeln auf den Mac schreiben. Git bedient nur Enrico.

## Wie es dazu kam
Entscheidungs-Doc: https://claude.ai/artifact/CYQEKkspD8gYq5aYH9dTQV (alle zehn Fragen beantwortet). Die wichtigsten Sätze von Enrico:
- „Bau das so, dass alles möglich ist und wir nicht ewig die Datenmodelle anfassen müssen.“
- „Wir brauchen eine coole und einprägsame Oberfläche. Das muss Spaß machen, das Ding zu benutzen.“
- Mehrere Geräte ohne Internet müssen ab Version 1 gehen (Eltern zu zweit). Karten ohne Gerät des Kindes auch.
- Übergabe an einen frischen Chat, bevor irgendetwas zusammengefasst wird.

Im Doc warten noch zwei Vorschläge auf Annahme: Abschluss-Stempel und Altersfreigabe bei Alkohol. Beide stehen im Lastenheft.

## Gebaut in OG01
- **Datenmodell** (`src/model/types.ts`): Buchungen werden nur ergänzt, der Stand wird berechnet (`stand.ts`), Regeln sind Bausteine (`regeln.ts`), Unbekanntes bleibt erhalten.
- **Kern** (`buch.ts`, `krypto.ts`): stempeln, zurücknehmen, einlösen, Einlöserecht weitergeben, Einmal-Codes, Karten-Code, koppeln, zusammenführen, Sicherung. 15 Tests, darunter alle acht Angriffe.
- **Speicher** (`src/speicher.ts`): IndexedDB `one-good`, Änderungen in einer Sperre.
- **Oberfläche:** Übersicht, Karte anlegen und ändern, Stempeln, Einlösen, Neue Runde, Verlauf, Weglegen, Löschen, Einstellungen, Sicherung. Dunkel und hell, 320 bis 2560 px, ohne Internet.
- App-Symbole, Handbuch, Antwort OG-1 an E-Sources.

## Fehlt noch: Online-Bau
`.github/workflows/pages.yml` darf Claude auf dem Mac nicht schreiben (geschützte Datei). Der Inhalt liegt in `docs/Online-Bau_pages.yml`. **Mit Enrico, immer nur ein Schritt:** Repo in GitHub Desktop anlegen und veröffentlichen (öffentlich) → auf github.com die Datei `.github/workflows/pages.yml` mit diesem Inhalt anlegen → Settings › Pages › Source „GitHub Actions“ → Lauf prüfen → in GitHub Desktop „Pull“ → dem E-Sources-Chat „One Good ist online“ sagen. Den Stand zuerst erfragen, vielleicht ist ein Teil schon erledigt.

Vorschau zum Ausprobieren (privat, getrennte Daten): https://claude.ai/artifact/9gVB6BSPyAVnuw5WT5QRGL, gebaut mit `npm run vorschau`.

## Lehren
1. Regelverbesserungen zweier Geräte dürfen nicht von der Reihenfolge abhängen. `stand.ts` nimmt aus jeder nur das Bessere.
2. Nach dem Stempeln den neuesten Stand nachziehen (`neueste` in `Blick.tsx`), sonst fehlt der Stempel aus einem zweiten Fenster in der Anzeige.
3. Im Service Worker mit `ignoreVary` suchen, sonst startet die App ohne Internet nicht.
4. `vite preview` gilt als „serve“: Die Adresse `/one-good/` braucht dort `isPreview`.

## Als Nächstes
1. **Schritt 3:** Umschalt-Rad „Ausgeben | Sammeln“, Sammler-Übersicht (F-30), Kamera-Scan (Vorlage: `es-zen/src/ui/LiveScan.tsx`, `scan.ts`, `vendor/qr` in E-Sources), Kassenmodus (F-10), Selbstscan (F-11), Quittung und Abschluss-Stempel beim Sammler (F-13). `src/model/qr.ts` liegt schon bereit.
2. **Schritt 4 und 5:** Einlösestelle (F-14), Geräte koppeln, Abgleich, Einlöserecht weitergeben (F-20 bis F-23).
3. **Schritt 6:** Druck (F-31, F-32), Tour und Hilfe (F-42).
4. Warnung nach dem Zurückspielen einer alten Sicherung (Lastenheft Abschnitt 6, Grenzen).

## Von Claude festgelegt, noch nicht bestätigt
- Akzentfarbe Zitrone, im hellen Design Blau. Schriften Lilita One und Nunito. Logo: Eins im Stempelring.
- „Neue Runde“ nimmt überzählige Stempel mit.
- Online-Codes, Retouren und Personal-PIN kommen in Version 2.

## Noch nicht geprüft
- Echtes iPhone und iPad (Klang, Home-Bildschirm, Safari). Desktop-App von E-Sources.
