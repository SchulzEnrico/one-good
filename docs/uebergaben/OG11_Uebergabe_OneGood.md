# OG11: Übergabe OneGood (Auswahl in „So geht’s“)

Stand: 27.12.2026 · Nächster Chat: **OG12 OneGood** · Fassung 0.12.0 · ein Repo: `one-good`

## Startanweisung für den neuen Chat
> Das ist Chat **OG12 OneGood**. Zuerst `docs/REGELN.md`, diese Datei und `docs/Lastenheft/Lastenheft_OneGood.md` lesen, dann `~/Projects/Claude outputs/One Good Austausch/E-Sources_an_One-Good.md` auf Neues prüfen. Nur `~/Projects/one-good` ändern.

**Arbeitsumgebung:** in der Cloud bauen (Repo klonen, `npm ci`), geänderte Dateien als tar nach `node_modules/` auf dem Mac, dort auspacken, Git nur Enrico. Online-Fassung im eingebauten Browser prüfen: Der Bau bei GitHub braucht etwa eine Minute, Stand unter `api.github.com/repos/SchulzEnrico/one-good/actions/runs`. #rundgang nur mit einem frischen Aufruf prüfen, Neuladen entfernt die Adresse. Für WebKit einmal `apt-get update` und `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb`, für den Druck `pip install opencv-python-headless`. Der allererste WebKit-Lauf meldet Fehler, dann einfach noch einmal starten.

## Von Enrico geprüft (0.11.0, 27.12.2026)
iPhone hat 0.11.0, der Rundgang funktioniert dort. Beim iPad nimmt er dasselbe an, nachgesehen ist es nicht. E-Sources: nichts Neues.

## Gebaut in OG11 (0.12.0)
- **F-84 Auswahl in „So geht’s“:** `Hilfe` in `src/ui/Hilfe.tsx` zeigt zuerst zwei Knöpfe und die Fragen, die Trickfilme stecken in `Film`. Stil `.weiche` in `one-good.css`. Prüfungen angepasst.

## Prüfliste echte Geräte
- Auswahl in „So geht’s“ auf dem iPhone ansehen (0.12.0).
- Den stehenden Code einer neuen Karte mit der normalen Kamera-App lesen.
- **Drucken, ab 28.12.:** vom iPhone „Groß (A5)“ und „Klein“ (85 × 55 mm) auf A4, danach vom Mac, danach Armband.
- Entfällt: Bild für die Uhr. Enrico will dort eine App (F-83), das wartet auf seine Entscheidung für den Store. Kein Doc dazu, bis er es möchte.

## Von Claude festgelegt, noch nicht bestätigt
- Wortlaut der Auswahl: „Trickfilme ansehen“, „Rundgang durch die App“ und je ein Satz darunter.
- „Groß (A5)“ und „Klein“ nebeneinander, A5 vorgewählt.
- Die Stimme spricht von Anfang an, solange der Ton an ist.
- Wortlaut „Die Karte liegt: nur hier, auf einem Handy, auf Papier“ und „Sichern“ / „Wiederherstellen“.
- Name „Rundgang durch die App“ und alle Erklärtexte. Der Rundgang hat keine Stimme.

## Als Nächstes
1. Prüfen, ob 0.12.0 online ist, dann die Prüfliste, immer nur ein Schritt.
2. Knopf im Portfolio, baut der Portfolio-Chat.
3. Freischaltung und Kinder (F-64 bis F-67) vor dem Verkauf.
