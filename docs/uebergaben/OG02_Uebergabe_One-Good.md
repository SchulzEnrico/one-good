# OG02: Übergabe One Good (Kasse, Selbstscan, Sammler, Werkbank)

Stand: 26.12.2026 · Nächster Chat: **OG03 One Good** · Fassung 0.2.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG03 One Good**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_One-Good.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen, fertige Dateien einzeln auf den Mac schreiben. Git bedient nur Enrico.

## Stand online (F-44)
Am 26.12.2026 geprüft: https://schulzenrico.github.io/one-good/ meldet 404, das Repo hat nur einen lokalen Commit und ist nicht veröffentlicht. **Zuerst den Stand erfragen**, dann immer nur ein Schritt:
1. In GitHub Desktop committen und „Publish repository“ (öffentlich, Haken bei „Keep this code private“ weg).
2. Auf github.com die Datei `.github/workflows/pages.yml` mit dem Inhalt aus `docs/Online-Bau_pages.yml` anlegen (Claude darf sie auf dem Mac nicht schreiben).
3. Settings › Pages › Source „GitHub Actions“.
4. Lauf unter „Actions“ prüfen, in GitHub Desktop „Pull“.
5. Auf zwei Handys öffnen und auf den Home-Bildschirm legen.
6. Portfolio-Chat: `docs/Austausch/One-Good_an_Portfolio.md`. E-Sources-Chat: „One Good ist online“.

## Gebaut in OG02
- **Rad „Ausgeben | Sammeln“**, Sammler-Übersicht (F-30), ein Scanner für alles.
- **Kasse** (F-10): scannen, stempeln, Quittung erscheint von selbst. **Selbstscan** (F-11): Karte holen und Einmal-Codes. **Abschluss-Stempel** beim Sammler (F-13).
- **Nachrichten** (`nachricht.ts`), **Sammlung** (`sammlung.ts`), Kassenlogik (`kasse`, `quittung`, `einladung` in `buch.ts`), neue Buchungsart `verbinden`.
- Codes ab etwa 640 Zeichen gehen als Folge mehrerer Bilder. Das ist auch für den Abgleich (F-23) gedacht.
- Sicherung enthält beide Rollen, alte Sicherungen aus OG01 gehen weiter.
- **Werkbank** (F-45): Doppelklick auf „Werkbank starten.command“, Adresse http://localhost:2914/werkbank.html. Getrennte Speicher über `?geraet=a` und `?geraet=b`, nur im Dev-Betrieb.
- Prüfungen: 23 Tests, dazu `oberflaeche_pruefen.py` und `zwei_handys_pruefen.py`.

## Lehren
1. Über `http://192.168…` läuft One Good am Handy nicht: Der Browser sperrt dort Verschlüsselung und Kamera. Handys brauchen die Online-Adresse.
2. Auf dem iPhone haben Safari und die App vom Home-Bildschirm getrennte Speicher. Zuerst installieren, dann Karten holen.
3. Kommt ein Einmal-Code nach verpasster Quittung noch einmal an die Kasse, darf er nicht als „schon benutzt“ gelten.

## Als Nächstes
1. Online bringen und auf zwei echten Handys prüfen (Prüfliste unten).
2. Design mit Enrico an der Werkbank (Sammelmodus „>START“ … „<ENDE“).
3. **Schritt 5:** Geräte koppeln, Abgleich, Einlöserecht weitergeben, Einlösestelle festlegen (F-14, F-20 bis F-23). Dafür muss die Quittung den Sammlern neue Ausgeber-Geräte vorstellen: Bisher kennt eine Karte nur das Gerät, von dem sie geholt wurde. Auch Buchungen selbst mitnehmen (F-21) fehlt noch.
4. **Schritt 6:** Druck (F-31, F-32), Tour und Hilfe (F-42).
5. Warnung nach dem Zurückspielen einer alten Sicherung (Lastenheft Abschnitt 6).

## Von Claude festgelegt, noch nicht bestätigt
- Selbst gescannte Stempel sind blass, bis die Kasse sie bucht.
- Sammler dürfen bei selbst geholten Karten allein die nächste Runde starten.
- Aus OG01 offen: Akzentfarbe Zitrone (hell: Blau), Schriften, Logo, Version-2-Zuordnung.

## Prüfliste echte Handys
- iPhone und Android: installieren, Kamera erlauben, Karte holen, Kasse, Quittung, Selbstscan, Einlösen, ohne Internet starten, Ton.
