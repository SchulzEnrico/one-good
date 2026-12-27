# OG06: Übergabe OneGood (Scannen überall, scharfer Rand, Code sofort ganz zu sehen)

Stand: 27.12.2026 · Nächster Chat: **OG07 OneGood** · Fassung 0.7.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG07 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** wie in OG05 beschrieben (in der Cloud bauen, als tar nach `node_modules/`, auf dem Mac auspacken, Git nur Enrico). Ob eine Fassung online ist, zeigt nur der eingebaute Browser mit frischem `?neu=<Zeit>`.

## Gebaut in OG06 (0.7.0)
- **F-71:** ein Scanner für alles in beiden Rollen, Einstellung „Beim Öffnen“ (gilt auch nach mehr als 60 Sekunden im Hintergrund), Android-Kurzbefehl `?scannen`. „Kasse“ heißt „Scannen“.
- **F-72:** Karten-Link bleibt in der Adresse, solange die Karte offen ist (`src/ui/adresse.ts`).
- **NF-17:** Statusleiste `default` statt `black-translucent`, feste Fläche `#dach`. `--fehlt` gilt nur noch für alte Installationen.
- **NF-18:** Code steht oben und ist ohne Scrollen ganz zu sehen.
- Vorlesen abgeschaltet (`VORLESEN` in `Hilfe.tsx`).
- Neue Prüfung `scripts/scannen_pruefen.py`. 39 Tests und alle Prüfungen ohne Fehler.

## Geprüft von Enrico (iPhone gibt aus, iPad sammelt)
- Geht: Karte und Stempel per Code, Scannen in der App, Nachricht, Ton, Trickfilme, Rad und Einlösen weitgehend.
- Stört: AirDrop, Links und Kamera öffnen Safari statt der App. Doppeltes Scannen beim Einlösen und die Quittung.
- Offen: neue Installation wegen NF-17 (iPhone nur mit Sicherung vorher), Geräte verbinden, unterer Rand, Flugmodus. Android hat Enrico nicht.

## Als Nächstes
1. Prüfen, ob 0.7.0 online ist. Dann iPad: App löschen und neu zum Home-Bildschirm. Ist der obere Rand scharf, der Streifen unten weg?
2. Entscheidung zu Links in der App und zum doppelten Scannen: Store-App, Vermittlung über das Internet oder so lassen. Grundsatzfrage, gehört in ein Doc.
3. **Schritt 6:** Druck (F-31, F-32), Tour mit Klick-Erklärung (Rest von F-42).
4. Knopf im Portfolio, baut der Portfolio-Chat. Freischaltung und Kinder (F-64 bis F-67) vor dem Verkauf.
