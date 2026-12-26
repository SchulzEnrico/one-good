# OG03: Übergabe One Good (Design, 329 Bilder, Hilfe, Logo, Bezahlmodell)

Stand: 26.12.2026 · Nächster Chat: **OG04 One Good** · Fassung 0.3.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG04 One Good**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_One-Good.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo von GitHub klonen, nicht unter /mnt/user-data/outputs, dort scheitert `npm ci`), fertige Dateien auf den Mac schreiben. Dafür verlangt der Mac bei bestehenden Dateien, sie vorher einzulesen (`device_stage_files`) und deren `mtimeMs` mitzugeben. Git bedient nur Enrico.

## Gebaut in OG03
- **Zweiter Design-Entwurf** (NF-07): mehr Tiefe, Bild der Karte als Medaillon, rostrotes „voll!“, Räder neben ihrem Namen, feste Leiste unten am Handy.
- **Handstempel** statt „Gangknüppel“ (Enrico): geschwungener Griff mit graviertem Bild, steht auf einem Stempelkissen (`Handstempel` in `deko.tsx`).
- **329 Stempelbilder** (F-46) mit Suche und Bereichen: Liste `scripts/icons.txt`, erzeugt mit `scripts/icons.mjs` aus @mdi/js (Lizenz in `src/vendor/icons`). Schlüssel nie umbenennen, sie stehen in Karten und QR-Codes. Oberfläche `Bildwahl.tsx`.
- **Hilfe „So geht’s“** (F-47): `Hilfe.tsx`, fünf Trickfilme mit zeigender Hand, Vorlesen nur mit Stimmen auf dem Gerät, Antworten für Erwachsene. Adresse `#hilfe`.
- **Logo** (F-48): rote Münze mit weißer 1, darum ein runder schwarzer Stempelabdruck mit „GOOD“ oben und unten im Ring. Er berührt weder die 1 noch den Rand (Vorgabe Enrico). Vorher verworfen: weißes Schild, ganz rostroter Abdruck, schwarzes Rechteck quer über der 1. Erzeugt mit `scripts/logo.py`, danach `scripts/symbole.py`.
- **Neue Fassungen** kommen ohne die zehn Minuten Zwischenspeicher von GitHub an (`vite.config.ts`, Service Worker). Am echten Handy noch nicht geprüft.
- **Kurzbeschreibung:** `docs/Kurzbeschreibung_One-Good.md`.
- Prüfungen: 25 Tests, `oberflaeche_pruefen.py` 24, `zwei_handys_pruefen.py` 19, alle ohne Fehler.

## Bezahlmodell: entschieden am 26.12.2026
- Alle neun Fragen im Doc „One Good – Bezahlmodell“ (https://claude.ai/artifact/FZgMaVgSXZ93J3Pg8uoKBy) sind mit „io“ beantwortet. Im Lastenheft: **E13 bis E17** (ersetzen E8) und **F-64 bis F-67**.
- Noch nichts davon ist gebaut. Zuerst kommt der Test mit einigen Familien und zwei bis drei Läden, bis dahin bleibt alles kostenlos.
- Vor dem Verkauf: Gewerbe, Impressum, Widerruf, AGB und die „Goodys“ rechtlich prüfen lassen.

## Enricos Urteil steht aus
- Logo in der letzten Fassung, Hilfe, zweiter Design-Entwurf insgesamt.

## Als Nächstes
1. Nach dem cpo prüfen, ob die Fassung online ist, und Enricos Urteile einarbeiten.
2. Auf zwei echten Handys prüfen (Liste unten).
3. Knopf im Portfolio: Text in `docs/Austausch/One-Good_an_Portfolio.md`, baut der Portfolio-Chat.
4. **Schritt 5, mehrere Geräte:** Geräte koppeln, Abgleich, Einlöserecht weitergeben, Einlösestelle festlegen (F-14, F-20 bis F-23). Die Quittung muss den Sammlern neue Ausgeber-Geräte vorstellen: Bisher kennt eine Karte nur das Gerät, von dem sie geholt wurde. Auch Buchungen selbst mitnehmen (F-21) fehlt.
5. **Schritt 6:** Druck (F-31, F-32), Tour mit Klick-Erklärung (Rest von F-42).
6. Freischaltung und Kinder (F-64 bis F-67), erst vor dem Verkauf.
7. Warnung nach dem Zurückspielen einer alten Sicherung (Lastenheft Abschnitt 6).

## Von Claude festgelegt, noch nicht bestätigt
- Selbst gescannte Stempel sind gestrichelt, bis die Kasse sie bucht.
- Sammler dürfen bei selbst geholten Karten allein die nächste Runde starten.
- Version-2-Zuordnung aus OG01.

## Prüfliste echte Handys
- Neue Fassung kommt an, Karten sind noch da.
- iPhone und Android: installieren, Kamera erlauben, Karte holen, Kasse, Quittung, Selbstscan, Einlösen, ohne Internet starten, Ton.
- Hilfe: Trickfilme laufen flüssig, Vorlesen spricht Deutsch.
- iPhone: Das alte Symbol bleibt, bis die App neu zum Home-Bildschirm kommt. Vorher Sicherung machen.
