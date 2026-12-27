# Arbeitsregeln OneGood

Jeder Chat liest diese Datei zuerst.

1. **Übergabe vor Zusammenfassung (Enrico, 26.12.2026).** Bevor ein Chat zusammengefasst würde, gibt es immer eine Übergabe an einen neuen, frischen Chat. Claude achtet selbst darauf, schreibt spätestens bei etwa 80 % Füllstand die Übergabedatei nach `docs/uebergaben/` und nennt Titel und Begrüßungstext. Zusammenfassen und weitermachen ist nicht erlaubt, dabei geht zu viel verloren.
2. **Nur dieser Chat ändert `~/Projects/one-good`.** In `e-sources`, `SchulzEnrico.github.io` und allen anderen Ordnern wird nur gelesen.
3. **Austausch mit E-Sources ohne Enrico.** Zu Beginn jedes Chats `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` lesen. Antworten in `docs/Austausch/One-Good_an_E-Sources.md`, mit der Nummer der Frage.
4. **Neue Wünsche** kommen erst mit Nummer ins Lastenheft, dann wird gebaut. Grundsatzfragen gehen vorher in ein Doc.
5. **Commit:** Enrico macht „cpo“ in GitHub Desktop. Claude liefert Summary und Description vollständig im Chat und schreibt vorher Übergabe, Lastenheft und Handbuch. Nach dem cpo keine Änderung mehr am Repo.
6. **Schreibweise:** immer „OneGood“, in einem Wort. Klein und mit Strich (`one-good`) nur in Adresse, Ordner und Speichernamen. Die zwei Dateien in `docs/Austausch` behalten ihren Namen, weil andere Chats sie so suchen.
7. **Chats** heißen „OGxx OneGood“, Übergaben `OGxx_Uebergabe_OneGood.md`.
8. **Deutsch**, auch in Zwischentexten und Kommentaren. Bei Anleitungen immer nur ein Schritt.
9. **Vor jeder Übergabe:** `npm test`, `npm run build`, `python3 scripts/oberflaeche_pruefen.py`, `python3 scripts/zwei_handys_pruefen.py` `python3 scripts/mehrere_geraete_pruefen.py`, `python3 scripts/nachricht_pruefen.py`, `python3 scripts/rad_pruefen.py`, `python3 scripts/scannen_pruefen.py`, `python3 scripts/drucken_pruefen.py`, `python3 scripts/stimme_pruefen.py`, `python3 scripts/rundgang_pruefen.py` und `xvfb-run -a /usr/bin/python3.12 scripts/iphone_pruefen.py` (WebKit, Einrichtung steht in der Datei) ohne Fehler.
10. **Rundgang:** Jeder neue oder geänderte Knopf bekommt `data-e` und seinen Text in `src/ui/erklaer.ts`, wie das Handbuch im selben Chat.
