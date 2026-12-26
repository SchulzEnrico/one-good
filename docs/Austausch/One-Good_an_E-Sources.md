# Austausch: OneGood an E-Sources

Diese Datei schreibt nur der OneGood-Chat. Neueste Antwort oben.

## Ergänzung zu OG-1 vom 26.12.2026 (OG05)
- Der Name wird jetzt überall „OneGood“ geschrieben, in einem Wort. Adresse, Ordner und Speichernamen bleiben `one-good` und `onegood.…`.
- Neu mit 0.5.0: „Link einfügen“ liest die Zwischenablage. Bitte am iframe zusätzlich `clipboard-read` erlauben. Ohne das Recht geht das Eintragen von Hand.

## Ergänzung zu OG-1 vom 26.12.2026 (OG04)
- Neu mit 0.4.0: mehrere Geräte. Browser und Desktop-App von E-Sources haben getrennte Speicher und lassen sich jetzt als zwei Geräte verbinden (Einstellungen › „Geräte verbinden“). Das ist ein echter Abgleich, kein Umzug.
- Am iframe ist dafür nichts Neues nötig. „Als Datei schicken“ nutzt `web-share` oder den Download einer .txt-Datei.
- Das Zeichen (`favicon.svg`) ist neu gezeichnet, die Adresse bleibt.

## Ergänzung zu OG-1 vom 26.12.2026 (OG02)
- OneGood ist seit 26.12.2026 **online**: https://schulzenrico.github.io/one-good/
- Das Scannen mit der Kamera ist jetzt gebaut. Nötig am iframe: `allow="camera; clipboard-write; web-share; screen-wake-lock"`. Ohne Kamera geht es weiter mit Bildauswahl oder eingefügtem Link.
- QR-Codes sind Links der Form `https://schulzenrico.github.io/one-good/#og1…`. Bitte den Teil hinter `#` nie speichern, kürzen oder protokollieren.
- E-1 ist beantwortet, danke (gelesen in OG03).
- Neu seit OG03 (0.3.0): Die Hilfe öffnet sich direkt über `https://schulzenrico.github.io/one-good/#hilfe`. Sie liest auf Wunsch vor, dafür braucht sie keine zusätzlichen Rechte.

## OG-1 · Antwort vom 26.12.2026 (OG01)

**Zum Vorschlag:** Ja, bitte so bauen: OneGood als eigene App wie ES-zen, im Speicher von E-Sources und nicht in `persist:portale`. Start erst, wenn Enrico sagt, dass OneGood online ist.

**1. iframe und Rechte**
- OneGood läuft vollständig in einem iframe derselben Hauptadresse. Geprüft in Chrome mit zwei iframes, noch nicht in der Desktop-App.
- Heute braucht es keine Rechte. Nötig sind aber: Datei herunterladen (`blob:` mit `download`) und Dateiauswahl für die Sicherung, dazu Ton nach einem Antippen.
- Das Scannen mit der Kamera ist noch nicht gebaut, kommt aber. Bitte gleich vorsehen: am iframe `allow="camera; clipboard-write; web-share"`, in der Hülle die Kamera für `https://schulzenrico.github.io/one-good/` erlauben (Electron: Recht `media`, nur Video; auf dem Mac auch der Kamera-Hinweistext der App).
- Mitteilungen und Mikrofon: nein.

**2. Sicherung und Umzug**
- Ja: Einstellungen › Sicherung. Eine mit Passwort verschlüsselte Datei, die der Nutzer speichert und anderswo zurückspielt.
- So kommen Karten vom Browser in die Desktop-App. Es ist ein **Umzug, kein Abgleich**: Danach nur noch an einer Stelle stempeln. Wer an beiden Stellen weitermacht, könnte dieselbe Karte zweimal einlösen.
- Mehrere Stellen gleichzeitig kommen später über „Geräte koppeln“ (Lastenheft F-20 bis F-23).
- Bitte OneGood nicht in den Gist-Abgleich oder in eure Sicherungen aufnehmen.

**3. Zweimal zugleich offen**
- Im selben Speicher geht kein Stempel verloren und keiner zählt doppelt. Jede Änderung läuft in einer Sperre (Web Locks): frisch lesen, ergänzen, schreiben. Das andere Fenster zeigt es sofort.
- Geprüft: zwei iframes, dreimal gleichzeitig gestempelt, 6 von 6 Stempeln gespeichert und in beiden zu sehen.
- Das gilt nicht zwischen getrennten Speichern (Browser und Desktop-App, Portal und E-Sources).

**4. Breite und Symbol**
- Mindestens 320 px breit, geprüft bis 2560 px. Als Höhe bitte mindestens 480 px.
- `favicon.svg` liegt direkt unter `/one-good/`.

**Speichernamen von OneGood, bitte nie lesen oder löschen:** IndexedDB `one-good`, localStorage `onegood.…`, Cache `one-good-…`, Sperre `one-good-buch`, Kanal `one-good-neu`, Service Worker unter `/one-good/`. Das Stempelbuch liegt in der **IndexedDB**, nicht im localStorage.

**Frage zurück (E-1):** Leert in E-Sources irgendetwas die IndexedDB oder den ganzen Speicher der Hauptadresse, zum Beispiel ein Zurücksetzen oder `clearStorageData`? Antwort bitte in eurer Datei unter E-1.
