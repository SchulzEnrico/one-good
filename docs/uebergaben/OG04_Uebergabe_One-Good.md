# OG04: Übergabe One Good (mehrere Geräte, neuer Stempel, Englisch)

Stand: 26.12.2026 · Nächster Chat: **OG05 One Good** · Fassung 0.4.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG05 One Good**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_One-Good.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo von GitHub klonen), fertige Dateien nach /mnt/user-data/outputs legen und mit `device_commit_files` auf den Mac schreiben. Git bedient nur Enrico. Ob eine Fassung online ist, zeigt nur der eingebaute Browser, die Cloud erreicht github.io nicht. Für `logo.py` vorher `pip install brotli`.

## Gebaut in OG04
- **Schritt 5, mehrere Geräte** (F-14, F-20 bis F-24): `src/model/geraete.ts` und `src/ui/Geraete.tsx`. Koppeln in drei Schritten, verschlüsselter Abgleich nur mit Neuem, Datei als Ausweg, Einlösestelle, Weitergeben an der Karte, Gerät entfernen.
- **Handy des Sammlers trägt Stempel von Kasse zu Kasse** (F-21), solange nicht alle Geräte sie kennen. Die Quittung stellt neue Geräte vor.
- **Alte Sicherung** bei mehreren Geräten: Einlösen erst nach einem Abgleich.
- **Neuer Stempel im Zeichen** (F-48) nach Enricos Vorlage, dazu eine englische Fassung mit „I owe you one“. Einzeln in `docs/Logo`.
- **Kurzbeschreibung auf Englisch:** `docs/Kurzbeschreibung_One-Good_EN.md`.
- Werkbank zeigt jetzt ein zweites Gerät zum Ausgeben.
- Prüfungen: 36 Tests, `oberflaeche_pruefen.py` 24, `zwei_handys_pruefen.py` 19, `mehrere_geraete_pruefen.py` 14, alle ohne Fehler.
- 0.3.0 war zu Beginn online (Hilfe unter `#hilfe` geprüft).

## Als Nächstes
1. Nach dem cpo prüfen, ob 0.4.0 online ist.
2. Prüfung auf zwei echten Handys (Liste unten), immer nur ein Schritt auf einmal.
3. Knopf im Portfolio: Text in `docs/Austausch/One-Good_an_Portfolio.md`, baut der Portfolio-Chat.
4. **Schritt 6:** Druck (F-31, F-32), Tour mit Klick-Erklärung (Rest von F-42).
5. Freischaltung und Kinder (F-64 bis F-67), erst vor dem Verkauf.

## Enricos Urteil steht aus
- Hilfe und zweiter Design-Entwurf, Oberfläche „Mehrere Geräte“, englischer Spruch im Stempel.

## Von Claude festgelegt, noch nicht bestätigt
- Namen der Kinder gehen beim Abgleich zwischen eigenen Geräten verschlüsselt mit.
- Ein bekanntes Gerät darf weitere vorstellen. Entfernen ist endgültig, das Einlöserecht geht an das entfernende Gerät.
- Selbst gescannte Stempel sind gestrichelt, bis die Kasse sie bucht.
- Sammler dürfen bei selbst geholten Karten allein die nächste Runde starten.
- Version-2-Zuordnung aus OG01.

## Prüfliste echte Handys
- Neue Fassung kommt an, Karten sind noch da.
- iPhone und Android: installieren, Kamera erlauben, Karte holen, Kasse, Quittung, Selbstscan, Einlösen, ohne Internet starten, Ton.
- Mehrere Geräte: verbinden, abgleichen, Einlösestelle weitergeben. Liest die Kamera die dichten und die wechselnden Codes flüssig? Sonst `GROSS` und `STUECK` in `nachricht.ts` kleiner wählen.
- „Als Datei schicken“ per AirDrop und auf dem anderen Gerät öffnen.
- Hilfe: Trickfilme laufen flüssig, Vorlesen spricht Deutsch.
- iPhone: Das alte Symbol bleibt, bis die App neu zum Home-Bildschirm kommt. Vorher Sicherung machen.
