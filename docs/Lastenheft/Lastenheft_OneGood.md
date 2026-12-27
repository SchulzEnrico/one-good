# Lastenheft OneGood

Untertitel: „Du hast einen gut“ · Stand: 27.12.2026 · Auftraggeber: Enrico Schulz
Arbeitsregeln: docs/REGELN.md
Grundlage: Entscheidungs-Docs „One Good – Konzept und Grundsatzfragen“ (https://claude.ai/artifact/CYQEKkspD8gYq5aYH9dTQV) und „One Good – Bezahlmodell“ (https://claude.ai/artifact/FZgMaVgSXZ93J3Pg8uoKBy)

Regel: Neue Wünsche kommen erst mit Nummer in diese Datei, dann wird gebaut.
Status: offen · teilweise · fertig. „Annahme“ heißt: von Claude festgelegt, von Enrico noch nicht bestätigt.

## 1. Ziel

OneGood ist eine digitale Stempelkarte ohne Server, ohne Konto und ohne Internet. Eine App deckt zwei Rollen ab:

- **Ausgeber** vergibt Stempel und löst Prämien ein (Eltern, Laden, Club, Freunde, Onlineshop).
- **Sammler** bekommt Stempel (Kind, Kunde, Gast).

Das Stempelbuch des Ausgebers entscheidet. Der Sammler sieht jederzeit eine Übersicht seiner Karten und Stempel.

## 2. Entscheidungen

| Nr. | Entschieden am 26.12.2026 |
| --- | --- |
| E1 | Das Stempelbuch liegt beim Ausgeber: Kartennummer, Stempel, Zeit. Keine Namen von Kunden |
| E2 | Mehrere Ausgeber-Geräte ab Version 1, ohne Internet per QR-Code gekoppelt. Alle stempeln, je Karte löst ein Gerät ein |
| E3 | Datenmodell von Anfang an für alle Zielgruppen, damit es später nicht ständig angefasst werden muss. Reihenfolge der Oberflächen: Familie, einzelner Laden, Club und Festival |
| E4 | Web-App über E-Sources wie ES-zen. Store-App mit Uhr und NFC später |
| E5 | Eine App mit zwei Rollen |
| E6 | Gedruckte Karte in Version 1, nur für kleine Prämien |
| E7 | Verlorenes Sammler-Handy: Sicherungsdatei |
| E8 | Ersetzt durch E13 bis E17. Bis nach dem Test mit einigen Familien und zwei bis drei Läden bleibt alles kostenlos |
| E9 | Name „OneGood“, überall in einem Wort (Enrico, 26.12.2026, vorher Arbeitstitel „One Good“). Untertitel „Du hast einen gut“ |
| E10 | Eigener Chat, eigener Ordner ~/Projects/one-good, eigenes Repo |
| E11 | Tabak und verschreibungspflichtige Arzneimittel sind generell ausgeschlossen |
| E12 | Kein Name und kein Geburtsdatum des Sammlers. Bei Alkohol höchstens „Alter geprüft“ |
| E13 | Privat: 1 € einmalig je Erwachsenem, der Karten ausgibt, als Einführungspreis. Später 2,99 € für neue Käufer, niemand zahlt nach. Die erste eigene Karte ist gratis, Sammeln immer |
| E14 | Kinder und Schüler zahlen nichts und dürfen selbst Karten ausgeben (geben und bekommen lernen). Eltern oder Großeltern fügen sie hinzu, bis zu 10 je bezahlter Freischaltung |
| E15 | „Goody“ privat: Zehnerkarte für 10 €, die elfte Freischaltung gratis. Nur als Zusatzangebot für Gruppen. Vereine und Schulen zahlen wie Privatanwender |
| E16 | Läden: 49 € im Jahr je Standort, bis zu 3 Geräte, 60 Tage gratis testen. Danach lassen sich volle Karten weiter einlösen, nur neue gehen nicht mehr |
| E17 | „Goody“ für Läden: Wer drei zahlende Läden bringt, bekommt sein nächstes Jahr gratis, der geworbene Laden 10 € Nachlass im ersten Jahr |

Entschieden am 27.12.2026 im Doc „OneGood – Links in der App und Doppelscannen“ (https://claude.ai/artifact/EryRXA5MEFEjmsy5YEFW2E):

| Nr. | Entscheidung |
| --- | --- |
| E18 | Der zweite Scan beim Einlösen entfällt. Der Sammler tippt auf „Hab ich bekommen“ (F-73) |
| E19 | Links öffnen auf dem iPhone vorerst weiter Safari. Nach dem Test mit Familien und Läden kommt die Store-App (F-63) |
| E20 | Keine Vermittlung über das Internet. „Ohne Server“ bleibt |
| E21 | Eine eigene Internetadresse kommt vor dem ersten Druck für einen Laden. Danach darf sie sich nicht mehr ändern |

## 3. Funktionen Version 1

### Ausgeben

| Nr. | Funktion | Fertig, wenn | Status |
| --- | --- | --- | --- |
| F-01 | Stempelkarte anlegen: Name, Anzahl, Prämie, Symbol, Farbe | Anzahl frei wählbar, Vorlagen für Haushalt, Schule, Laden, Getränke | fertig (OG01) |
| F-02 | Gültigkeit | Unbegrenzt, bis Datum, x Tage ab erstem Stempel, „heute Nacht bis 6 Uhr“, Festivalzeitraum. Es gilt die Uhr des Ausgebers | fertig (OG01) |
| F-03 | Aktionszeitraum mit mehrfachen Punkten | Datum, Wochentag und Uhrzeit einstellbar, Faktor wählbar | fertig (OG01) |
| F-04 | Punkte je Aufgabe | Zum Beispiel Müll 1, Rasenmähen 5 | fertig (OG01) |
| F-05 | Regeländerung | Laufende Karten behalten ihre Regeln. Änderungen zum Vorteil des Sammlers gelten auch für laufende Karten. Solange kein Stempel auf der Karte ist, gilt jede Änderung (Enrico, 26.12.2026: „Doppelte Stempel“ ließen sich nicht mehr entfernen) | fertig (OG01, leere Karten OG05) |
| F-06 | Stempel zurücknehmen | Mit Grund, im Protokoll sichtbar | fertig (OG01) |
| F-07 | Karten ohne Gerät des Kindes | Eltern legen an, stempeln per Antippen und lösen auf ihrem Handy ein | fertig (OG01) |

### Stempeln und Einlösen

| Nr. | Funktion | Fertig, wenn | Status |
| --- | --- | --- | --- |
| F-10 | Kassenmodus | Ausgeber scannt den wechselnden Karten-Code, bucht und zeigt eine Quittung als QR-Code | fertig (OG02) |
| F-11 | Selbstscan | Einmal-Code mit Seriennummer und Unterschrift. Jede Seriennummer zählt genau einmal | fertig (OG02). Heißt seit 0.6.0 „Stempel geben“. Beim Sammler sofort zu sehen, die Kasse prüft beim Einlösen |
| F-12 | Einlösen | Erst Eintrag ins Stempelbuch mit Kartennummer, Prämie und Uhrzeit, dann Prämie | fertig (OG02, mehrere Geräte OG04) |
| F-13 | Abschluss-Stempel | Sammler scannt den Einlöse-Code. Die Karte bekommt den Zusatzstempel (bei 10 den 11.) und wird ungültig | fertig (OG02) |
| F-14 | Einlösestelle | Der Ausgeber legt ein Gerät fest. Die Karte zeigt dem Sammler, wo er einlösen kann | fertig (OG04): für neue Karten unter „Mehrere Geräte“, für eine laufende Karte an der Karte unter „Einlösestelle“ |

### Mehrere Geräte ohne Internet

| Nr. | Funktion | Fertig, wenn | Status |
| --- | --- | --- | --- |
| F-20 | Geräte koppeln | Beide scannen sich gegenseitig. Danach erkennt jedes die Unterschrift des anderen | fertig (OG04). Weitere Geräte lernt jedes beim Abgleich kennen, weil ein bekanntes Gerät sie mit Unterschrift vorstellt. Eigene Karten des neuen Geräts kommen mit |
| F-21 | Quittungen mitnehmen | Das Handy des Sammlers bringt die Quittungen aller Geräte zur Einlösestelle | fertig (OG04): Die Buchungen reisen im Karten-Code mit, bis alle Geräte sie kennen |
| F-22 | Einlöserecht weitergeben | Per QR-Code, nur für das empfangende Gerät gültig. Erneutes Zeigen schadet nicht | fertig (OG04) |
| F-23 | Abgleich zweier Ausgeber-Geräte | Per QR-Codes, bei großen Mengen per Datei. Zusammenführen, nie ersetzen | fertig (OG04): verschlüsselt, nur Neues, Hinweis auf die Datei ab etwa 9.000 Zeichen |
| F-24 | Gerät entfernen, zum Beispiel verloren oder verkauft (OG04) | Neue Stempel von dort zählen nicht mehr. Das Einlöserecht geht an das Gerät, das entfernt hat | fertig (OG04) |

### Sammeln

| Nr. | Funktion | Fertig, wenn | Status |
| --- | --- | --- | --- |
| F-30 | Übersicht aller Karten | Stand, Prämie, Gültigkeit und Einlösestelle auf einen Blick | fertig (OG02) |
| F-31 | Gedruckte Karte | Druckseite mit QR-Code, auch als Papierarmband. Hinweis „kopierbar, nur für kleine Prämien“ Groß in A5 (F-82), als Scheckkarte (85 × 55 mm) oder Armband (25 × 250 mm, A4 quer). Fester Code, gültig ist nur der letzte: Bei Verlust macht „Neuen Code machen“ den alten ungültig | fertig (OG08), echter Druck offen |
| F-32 | Festes Code-Bild für die Uhr | Bild speichern, gleicher Hinweis wie F-31 | fertig (OG08). Kein Test auf der Uhr: Enrico will dort kein Bild, sondern eine App (F-83) |
| F-68 | Karte und Stempel per Nachricht schicken (Enrico, 26.12.2026) | An der Karte: „Aufs Handy“ › „Per Nachricht schicken“ über die Teilen-Funktion des Geräts. Der Empfänger tippt nur auf den Link, kein Kopieren und Einfügen | fertig (OG05), auf zwei Handys bestätigt, seit 0.6.0 vereinfacht |
| F-69 | Ein Code für alles, einmal scannen (Enrico, 26.12.2026: „umständlich und überhaupt nicht intuitiv“) | Karte, Stempel und Abschluss-Stempel stecken in einem Code. Keine getrennte Quittung mehr. „Stempel geben“ bringt neuen Kunden die Karte gleich mit | fertig (OG05), echte Handys offen |
| F-70 | Handstempel antippen (Enrico, 26.12.2026: „wie geht das Stempeln?“) | Eine Aufgabe: stempelt direkt. Mehrere: Die Aufgaben heben sich hervor. Text: „Tippe an, was geschafft ist.“ | fertig (OG05) |
| F-71 | Direkt scannen (Enrico, 27.12.2026: „weiterer Button und/oder ein Widget“) | Ein Knopf „Scannen“ in beiden Rollen an derselben Stelle. Er erkennt Karte, Stempel und Karten-Code (Kasse) von selbst. Einstellung „Beim Öffnen“: Übersicht oder Scannen. Android: „Scannen“ auch beim langen Druck auf das Symbol. Kein Widget und kein zweites Symbol auf dem iPhone, siehe bekannte Grenzen | fertig (OG06), echte Handys offen. Der Knopf „Kasse“ heißt jetzt „Scannen“ |
| F-72 | Karte beim Wechsel nach Safari behalten (Befund, 27.12.2026) | Der Code-Scanner des iPhones öffnet Links in einem eigenen Fenster. Solange die Karte offen ist, bleibt ihr Inhalt in der Adresse, damit sie beim Wechsel nach Safari mitkommt | fertig (OG06), iPhone offen |
| F-73 | „Hab ich bekommen“ statt zweitem Scan (E18, 27.12.2026) | Volle Karte: Der Ausgeber scannt und löst ein, der Sammler tippt einmal, der Abschluss-Stempel sitzt. „Doch nicht bekommen“ nimmt ein Versehen zurück, bis der Ausgeber die Einlösung bestätigt hat. Es ist nur eine Anzeige, das Stempelbuch entscheidet. Ausweg: „Aufs Handy“ beim Ausgeber bringt Abschluss und fehlende Stempel mit | fertig (OG07), auf iPhone und iPad bestätigt (OG08) |
| F-74 | Code ohne Umweg über „Aufs Handy“ (Enrico, 27.12.2026: „Das soll später dann aber nicht so sein“) | Der Code für das andere Handy erscheint auch beim ersten Mal von selbst, ohne extra Tipp. Heute geschieht das erst, wenn die Karte schon einmal übertragen wurde. Vorschlag von Claude, noch nicht bestätigt: Beim Anlegen wählt man „nur hier“ oder „auf einem anderen Handy“. So bekommen Eltern ohne Kinderhandy nicht nach jedem Stempel einen Code Gebaut: Beim Anlegen „Die Karte liegt“: nur hier, auf einem Handy, auf Papier. Die letzte Wahl gilt beim nächsten Mal | fertig (OG08), Code kommt auf dem iPhone von selbst (OG09), Wortlaut ist Annahme |

### Daten und Rahmen

| Nr. | Funktion | Fertig, wenn | Status |
| --- | --- | --- | --- |
| F-40 | Sicherungsdatei mit Passwort | Sichern und Zurückspielen für beide Rollen, verschlüsselt | fertig (OG01) |
| F-41 | Hinweis auf den Home-Bildschirm | iPhone-Nutzer sehen, wie es geht und warum es nötig ist | fertig (OG02): Einstellungen und Hinweis unter „Sammeln“ |
| F-42 | Tour und Hilfe mit Klick-Erklärung | Alle Bereiche abgedeckt. Gebaut: „Rundgang durch die App“ unter „So geht’s“ und über die Adresse mit #rundgang. 12 Bereiche in der echten Oberfläche, jedes Teil mit Rahmen und kurzem Text. „Weiter“ geht alles durch, Antippen erklärt statt auszulösen, „Ausprobieren“ und „Öffnen“ tun es wirklich. Läuft nur mit Übungskarten im Arbeitsspeicher, echte Karten bleiben unberührt. Neue Knöpfe brauchen einen Text in `src/ui/erklaer.ts`, sonst meldet es der Test | fertig (OG10), auf dem iPhone bestätigt (OG11). Trickfilme: F-47 |
| F-43 | Benutzerhandbuch | Von Claude bei jeder Funktion mitgepflegt | teilweise: für den gebauten Umfang fertig |
| F-44 | App über das Online-Portfolio aufs Handy (Enrico, 26.12.2026) | Mindestens zwei Smartphones holen OneGood über schulzenrico.github.io und legen es auf den Home-Bildschirm | teilweise: App ist vorbereitet, inklusive QR-Code für weitere Handys. Online seit 26.12.2026, auf dem iPhone installiert. Offen: zweites Handy, Knopf im Portfolio (Text in docs/Austausch/One-Good_an_Portfolio.md) |
| F-45 | Werkbank auf dem Mac (Enrico, 26.12.2026) | Per Doppelklick auf localhost: Ausgeber und Sammler nebeneinander, mit Beispielen, Größen, dunkel und hell, um am Design zu arbeiten | fertig (OG02) |
| F-47 | „So geht’s“: Hilfe mit Trickfilmen (Enrico, 26.12.2026) | Aufbau wie die Werkbank mit zwei Handys. Bewegte Bilder zeigen Anlegen, Stempeln, Karte aufs Handy, Laden und Einlösen. Auch kleine Kinder verstehen es: kurze Sätze, zeigende Hand, Vorlesen auf dem Gerät. Erreichbar über das Fragezeichen, die Startseite und die Adresse mit #hilfe | fertig (OG03). Vorlesen seit OG06 abgeschaltet: „Die Stimme ist eine Katastrophe“ (Enrico, 27.12.2026). Seit OG09 mit fertigen Aufnahmen wieder da, siehe F-79 |
| F-48 | Zeichen mit gestempeltem „GOOD“ (Enrico, 26.12.2026, neue Vorlage in OG04: klassischer runder Stempel) | Rote Münze mit Chromrand und weißer 1. Darauf ein schwarzer Stempelabdruck: dicker Außenring, dünner Innenring, dazwischen „DU HAST“ und „EINEN GUT“ in Serifenschrift mit zwei Punkten, in der Mitte „GOOD“ schräg über der 1, stellenweise ohne Farbe. Englische Fassung mit „I OWE“ und „YOU ONE“ (Enrico, 26.12.2026). Beide einzeln in docs/Logo | fertig (OG04), von Enrico mit „das ist gut“ bestätigt. Englisch: Wortwahl ist Annahme |
| F-49 | Schreibweise „OneGood“ überall (Enrico, 26.12.2026, OG05) | App, Name unter dem Symbol, Hilfe, Meldungen, Dateinamen und Unterlagen. Technische Namen bleiben, damit keine Karten verloren gehen: Adresse und Ordner `one-good`, Speichernamen (NF-05), Kennung der Sicherung | fertig (OG05) |
| F-75 | Sicherung auf dem iPhone verständlich speichern (Befund, 27.12.2026: „Warum steht da in GMX öffnen?“) | „Sichern“ öffnet auf iPhone und iPad gleich das Teilen-Menü mit „In Dateien sichern“, statt der Vorschau des iPhones mit „In GMX öffnen“ und „Mehr …“. Auf anderen Geräten weiter als Download | fertig (OG08), auf dem iPhone bestätigt (OG09) |
| F-76 | „Zurückspielen“ umbenennen (Enrico, 27.12.2026: „kurz, prägnant und einleuchtend“, sein Vorschlag „Aus Datei wiederherstellen“) | Knöpfe „Sichern“ und „Wiederherstellen“, darunter je ein kurzer Satz: „Speichert alle Karten in einer Datei.“ und „Holt alle Karten aus der Datei zurück. Vorhandene bleiben.“ Überall gleich: Einstellungen, Hilfe, Handbuch, Meldungen. Wortlaut ist Vorschlag von Claude | fertig (OG08) |
| F-77 | Kamera nicht bei jedem Scan neu erlauben (Enrico, 27.12.2026: „fragt immer wieder, ob die App die Kamera benutzen kann“) | Innerhalb einer Sitzung fragt das Gerät möglichst nur einmal: OneGood gibt die Kamera nach dem Scannen nicht sofort frei, sondern hält sie bis zu 2 Minuten still bereit, im Hintergrund nie. Folge: Der grüne Kamerapunkt des iPhones bleibt so lange an. In der Hilfe steht der Weg über die Safari-Einstellungen. Auf echten Geräten prüfen | fertig (OG08), auf iPhone und iPad bestätigt (OG09) |
| F-78 | Wechselnde Codes verständlich machen (Enrico, 27.12.2026: „der wechselt ewig“) | Unter dem Code steht klar, dass er in einer Schleife läuft und das andere Gerät die Teile einsammelt. Beim Scannen zeigt ein Balken, wie viel schon gelesen ist. Beim Verbinden steht deutlich, welcher Name gemeint ist: der Name des Geräts, das man in der Hand hält | fertig (OG08) |
| F-79 | Schönere Stimme für die Trickfilme in „So geht’s“ (Enrico, 27.12.2026, OG09) | Die 21 festen Sätze werden einmal vorab erzeugt oder aufgenommen und liegen als Tondateien in der App: auf jedem Gerät dieselbe Stimme, ohne Internet, ohne Dienst im Hintergrund. Ersetzt die Gerätestimmen aus F-47. Der Knopf „Vorlesen“ kommt damit zurück. Entschieden am 27.12.2026: natürliche Computerstimme, Stimme B aus zwei Hörproben (Qwen3-TTS, Apache 2.0, auch für den Verkauf). An, solange der Ton an ist, die Wahl bleibt gemerkt. Geprüft in Chrome, auch ohne Internet (`scripts/stimme_pruefen.py`). Ändert sich ein Satz, meldet der Test die fehlende Aufnahme | fertig (OG09), alle Sätze von Enrico mit „Stimme passt“ bestätigt (27.12.2026), echtes iPhone offen |
| F-80 | Ein einziges Bild als Code, auch mit verbundenen Geräten (Befund, 27.12.2026: „wieder der durchlaufende Code“) | Mit einem Gerät hat der Link einer neuen Karte 483 Zeichen und passt in ein Bild. Sind zwei Geräte verbunden, sind es 1.141 Zeichen, weil die Schlüssel aller Geräte und die noch nicht abgeglichenen Buchungen mitreisen. Ab 900 Zeichen läuft der Code in Teilen, und den liest nur der Scanner in OneGood, nicht die Kamera-App. Ziel: neue Karten immer in einem Bild, nach Stempeln so lange wie möglich. Gebaut: Jedes Gerät steht nur noch einmal im Code, lange Codes am Bildschirm nutzen Fehlerkorrektur L. Neue Karte mit zwei Geräten 954 Zeichen, ein Bild bis 1.170 Zeichen. Gemessen an 1.080 nachgestellten Kamerabildern: bis dahin so sicher lesbar wie vorher. Ab etwa zwei nicht abgeglichenen Stempeln läuft der Code wieder in Teilen, nach dem Abgleich nicht mehr. Geräte mit 0.9.0 lesen den neuen Code verbundener Geräte erst nach dem Aktualisieren | fertig (OG09), auf echten Geräten bestätigt (OG12): Das iPad liest den Code einer neuen Karte vom iPhone mit der normalen Kamera, er öffnet sich im Codescanner |
| F-81 | Druck vom iPhone in echter Größe (Befund, 27.12.2026: „nur etwas klein“) | Ohne gewählten Drucker schlägt das iPhone für Bilder Fotopapier 4 × 6 Zoll vor und verkleinert das A4-Blatt darauf. Die Karte wäre dann nur etwa 41 statt 85 mm breit. Ziel: OneGood gibt auf iPhone und iPad statt eines Bildes ein PDF in A4 weiter, damit Karte (85 × 55 mm) und Armband (250 mm) ihre Größe behalten. „Bild für die Uhr“ bleibt ein Bild | fertig (OG09), echter Druck offen |
| F-82 | Gedruckte Karte in A5 (Enrico, 27.12.2026: „sollte evtl eine A5 größe haben“) | Beim Drucken gibt es zusätzlich „Groß (A5)“, 210 × 148 mm quer, mit großen Feldern zum Abhaken und großem Code. Zu Hause ist „Groß (A5)“ vorgewählt, zum Beispiel für den Kühlschrank. Die kleine Karte (85 × 55 mm) bleibt für Geldbörse und Laden wählbar. Dass beide Größen bleiben, ist ein Vorschlag von Claude, noch nicht bestätigt | fertig (OG09), echter Druck offen |
| F-84 | „So geht’s“: erst wählen (Enrico, 27.12.2026: „Mann sollte an der Stelle auswählen können, ob man die Trickfilme sehen will, oder ob man den Rundgang ansehen möchte“) | Das Fragezeichen öffnet zwei gleich große Knöpfe: „Trickfilme ansehen“ und „Rundgang durch die App“, darunter die häufigen Fragen. Kein Film läuft von selbst los. Im Film führt „Zur Auswahl“ zurück. Gilt auch für „So geht’s“ auf der Startseite und #hilfe | fertig (OG11), auf dem iPhone bestätigt (OG12). Wortlaut ist Annahme |
| F-46 | Große Auswahl an Stempelbildern (Enrico, 26.12.2026: „Das müssen viel mehr sein“) | Über 300 Bilder für alle Zielgruppen, nach Bereichen und mit Suche, per Tastatur bedienbar, ohne Internet. Keine Bilder für Tabak und Arzneimittel (E11) | fertig (OG03): 329 Bilder in 13 Bereichen (Liste: scripts/icons.txt) |

## 4. Funktionen später

| Nr. | Funktion | Stufe |
| --- | --- | --- |
| F-50 | Zwischenprämien | Version 2 |
| F-51 | Startbonus | Version 2 |
| F-52 | Kind meldet „erledigt“, Eltern bestätigen | Version 2 |
| F-53 | Gemeinsame Karte für Familie oder Clique | Version 2 |
| F-54 | Volle Karte verschenken | Version 2 |
| F-55 | Auswertung nur auf dem Gerät | Version 2 |
| F-56 | Altersfreigabe je Karte: nur Kassenmodus, Ausweiskontrolle mit PIN bestätigen, alkoholfreie Prämie immer wählbar | Version 2 |
| F-57 | Personal: PIN je Person, Protokoll, Höchstzahl je Karte und Zeitraum | Version 2 (Annahme) |
| F-58 | Online: Einmal-Codes für Paket, Rechnung, Lieferschein und Bestellmail | Version 2 (Annahme) |
| F-59 | Retouren: Code beim Packen scannen, Stempel zählt nach der Rückgabefrist, Seriennummer sperrbar | Version 2 (Annahme) |
| F-60 | Mehrfachkarten zum Abstreichen und Gutschein von Mensch zu Mensch | Version 2 (Annahme) |
| F-61 | Englische Fassung mit Erklärung des Wortspiels. Kurzbeschreibung und Zeichen gibt es schon (OG04) | später |
| F-62 | Mehrere Läden mit einer Karte | später |
| F-63 | Store-App: Smartwatch mit wechselndem Code, NFC, sicherer Schlüsselspeicher | später |
| F-83 | App für die Apple Watch, die die QR-Codes aller Karten zeigt (Enrico, 27.12.2026: „Ich will dort kein Bild“) | wartet auf Enricos Entscheidung für den Store. Die Uhr öffnet keine Web-Apps, nötig ist eine echte App mit iPhone-Teil, also der erste Teil von F-63. Kostenlos nur zum Testen auf eigenen Geräten, je 7 Tage. Zum Verteilen 99 US-Dollar im Jahr. Doc dazu erst, wenn es so weit ist |
| F-64 | Freischaltung ohne Server: unterschriebener Code mit sichtbarem Namen, Prüfung auf dem Gerät, wandert mit der Sicherung | vor dem Verkauf |
| F-65 | „Kind hinzufügen“: Code von Eltern oder Großeltern, bis zu 10 Kinder. Karten tragen „Kinderkarte“ und den Namen aus der Freischaltung, ohne Kasse und ohne Code zum Aushängen. Keine Kaufaufforderung im Kinderbereich | vor dem Verkauf |
| F-66 | Grenzen für Erwachsene ohne Freischaltung (erste eigene Karte gratis), Laden-Freischaltung mit Laufzeit und Testzeit | vor dem Verkauf |
| F-67 | Hinweis für Sammler: „Selbst Stempel ausgeben“ | vor dem Verkauf |

## 5. Qualität und Sicherheit

| Nr. | Anforderung |
| --- | --- |
| NF-01 | Alles funktioniert ohne Internet, sobald die App einmal geladen ist |
| NF-02 | Kein Server, kein Konto, keine Messung, keine Verbindung zu Dritten |
| NF-03 | Digitale Unterschrift nach Standardverfahren des Browsers (Web Crypto), keine eigene Verschlüsselung |
| NF-04 | Geheime Schlüssel entstehen auf dem Gerät, stehen nie im Repo und verlassen das Gerät nur in der verschlüsselten Sicherung |
| NF-05 | Alle Speichernamen beginnen mit „onegood.“ oder „one-good-“. Andere Speichernamen werden nie angefasst |
| NF-06 | Vollständig per Tastatur bedienbar, Beschriftungen für Vorleseprogramme, ausreichender Kontrast |
| NF-07 | Neumorph-Stil wie ES-zen, dunkel als Standard, hell wählbar. Knöpfe stehen hervor, Werte sind eingesenkt. Seit 26.12.2026 (Enrico: „schön neumorph“): alles aus einer Fläche, Open Sans, Chromkanten und Rostrot wie Portfolio und E-Sources, Farbe nur in den Stempeln und im Bild der Karte, wichtigste Knöpfe am Handy unten. Zweiter Entwurf (OG03, Urteil von Enrico offen): mehr Tiefe, Bild der Karte als Medaillon, volle Karten mit rotem „voll!“, Umschalt-Räder neben ihrem Namen, Handstempel mit graviertem Bild auf Stempelkissen, Leiste unten als feste Platte |
| NF-08 | X zum Schließen oben links. Löschen immer rot. Umschalter als Umschalt-Rad wie in E-Sources. Am Handy auch durch Wischen, ohne dass sich die Seite bewegt. Gebaut wie in ES-zen: Die Werte rollen mit dem Finger, haben Schwung und rasten ein (Enrico, 26.12.2026) |
| NF-09 | Meldungen am Ort des Geschehens, höchstens 2 Sekunden |
| NF-10 | Keine Silbentrennung, gut lesbar auf iPhone, iPad, Laptop und großen Monitoren |
| NF-16 | Fenster am Handy (Enrico, 26.12.2026): Jedes Fenster füllt den Bildschirm bis unten, sein Inhalt scrollt, die App dahinter steht still. Nur kurze Rückfragen bleiben klein. Geprüft in WebKit, der Browser-Technik des iPhones (`scripts/iphone_pruefen.py`) |
| NF-17 | Scharfer oberer Rand als App (Enrico, 27.12.2026: „total verschwommen“). iOS und iPadOS ab 26 zeichnen dort weich. Die Seite beginnt jetzt unter der Statusleiste, dazu liegt oben eine feste, deckende Fläche. Wirkt vollständig erst, wenn die App neu zum Home-Bildschirm kommt. Ältere Installationen rücken den Kopf 40 Punkte tiefer |
| NF-18 | Ein Code ist ohne Scrollen ganz zu sehen (Enrico, 27.12.2026: „ein Handgriff zuviel“). Karte darüber kompakt, „Per Nachricht schicken“ darunter. Geprüft von 320 × 568 bis 1360 × 800 |
| NF-19 | Schatten und Schein laufen überall weich aus, nichts schneidet sie gerade ab (Enrico, 27.12.2026: „die Schatten sind eckig“). Ursache oben war die feste Fläche aus NF-17. Behoben in OG07, auch in den Fenstern |
| NF-20 | (von Enrico bestätigt in OG09) Genug Abstand zwischen Text und Knöpfen (Enrico, 27.12.2026, iPad: „Abstände der Buttons bei doch nicht bekommen ist zu klein“). Betrifft die eingelöste Karte beim Sammler: Prämie, „Nächste Karte scannen“, „Doch nicht bekommen“, „Karte löschen“. Gleiche Abstände, auch in den anderen Fenstern. Behoben in OG08 |
| NF-11 | Fachwörter werden sichtbar erklärt |
| NF-13 | Datenmodell nach Abschnitt 7a: Buchungen nur ergänzen, Stand berechnen, Regeln als Bausteine, Versionsnummer je Datensatz, Unbekanntes behalten |
| NF-14 | Oberfläche mit Spaß: Ein sichtbarer Stempel fliegt auf die Karte, jeder Abdruck ist anders, jeder Schlag spielt einen Ton der Leiter, volle Karten jubeln. Ton abschaltbar, bei „Bewegung reduzieren“ ohne Animation (Enrico, 26.12.2026) |
| NF-15 | Zwei offene Fenster zugleich (Slot und schwebendes Fenster): Kein Stempel geht verloren oder zählt doppelt (OG-1) |
| NF-12 | Automatische Tests für jeden Angriff aus Abschnitt 6 |

## 6. Angriffe, die Tests abdecken müssen

1. Erfundener oder veränderter Stempel wird abgelehnt.
2. Derselbe Einmal-Code zählt nur einmal, auch über zwei Karten.
3. Karte aus alter Sicherung wird nach dem Einlösen abgelehnt.
4. Ein Gerät ohne Einlöserecht kann nicht einlösen.
5. Ein weitergegebenes Einlöserecht gilt nur für das vorgesehene Gerät.
6. Ein alter Karten-Code (Bildschirmfoto) wird im Kassenmodus abgelehnt.
7. Abgelaufene Karten werden nach der Uhr des Ausgebers beurteilt.
8. Der Abgleich zweier Geräte verliert und verdoppelt nichts.
9. Kopierte Papierkarte bringt keine zweite Prämie, ein ersetzter Papier-Code gilt nicht mehr.

**Bekannte Grenzen**

- Absoluter Schutz ist nicht möglich.
- Gedruckte Karten sind kopierbar.
- Wer stempeln darf, kann es auch ohne Kauf.
- „Karte aufs Handy“ gehört dem Handy, das zuerst an der Kasse damit gescannt wird. Wer den Code vorher abfotografiert, könnte schneller sein. Dann „Altes Handy trennen“.
- Vorgemerkte Stempel aus dem Selbstscan sind bis zur Kasse vorläufig.
- Der Browser schützt Schlüssel schwächer als eine Store-App.
- Eine alte Sicherung der Einlösestelle kennt spätere Einlösungen nicht. Nach dem Zurückspielen warnt die App und verlangt erst einen Abgleich, falls weitere Geräte gekoppelt sind (gebaut in OG04).
- Zwei Kassen, die sich noch nicht abgeglichen haben, können denselben Einmal-Code je einmal annehmen. Nach dem Abgleich zählt nur die frühere Buchung.
- Wird die Einlösestelle geändert, gilt das auf dem anderen Gerät erst nach dem Abgleich.
- Mitgebrachte Stempel eines entfernten Geräts zählen nicht, auch ehrliche. Es könnte zurückdatieren.
- Ein entferntes Gerät kennt den gemeinsamen Schlüssel weiter. Es kann nichts mehr buchen, aber einen abgefilmten Abgleich lesen.
- Links und Kamera öffnen auf dem iPhone immer Safari, nie die App vom Home-Bildschirm. Das lässt sich ohne Store-App nicht ändern (F-63). Safari kann Daten nach etwa sieben Tagen ohne Besuch löschen. Darum bringt jeder Link den ganzen Stand mit.
- Widgets und ein Menü am Symbol gibt es auf dem iPhone nur für Apps aus dem Store. Ein zweites Symbol nur zum Scannen hätte einen eigenen, leeren Speicher. Die inoffizielle Adressart `webapp://` öffnet nach Berichten nur die Startseite und ist unzuverlässig (nachgesehen in OG06).
- iPhone und iPad merken sich die Kamera-Freigabe für Apps vom Home-Bildschirm nicht dauerhaft. Nach jedem neuen Start fragen sie wieder (nachgesehen in OG08, WebKit-Fehler 215884). Dauerhaft geht es nur mit der Store-App (F-63) oder mit der Safari-Einstellung für alle Webseiten.
- Web-Apps können auf iPhone und iPad keinen Ordner für die Sicherung vorgeben. Das geht erst mit der Store-App (F-63).
- Ohne Server erfährt ein Handy nichts von selbst. Einmal scannen oder einen Link antippen bleibt nötig.
- Links direkt in der App brauchen auf dem iPhone die Store-App (E19). Das doppelte Scannen ist seit OG07 gelöst (F-73).
- Tippt der Sammler nicht auf „Hab ich bekommen“, sieht seine Karte noch voll aus. Einlösen lässt sie sich trotzdem kein zweites Mal.
- Ob zum Stempeln gescannt werden muss, hat Enrico am 26.12.2026 zurückgestellt (Doc „OneGood – Muss zum Stempeln gescannt werden?“).

## 7. Umsetzung

- Ordner ~/Projects/one-good, Adresse https://schulzenrico.github.io/one-good/
- Technik wie ES-zen: React, TypeScript, Vite, Vitest, Service Worker (Annahme)
- Bausteine aus E-Sources (Symbole, QR-Code, Umschalt-Rad, Stil) werden kopiert, nicht eingebunden. E-Sources wird nie geändert.
- Der Aufruf in E-Sources kommt vom Anwendungs-Chat, sobald OneGood online ist.

**Baureihenfolge:** 1. Sicherheitskern mit Tests · 2. Eltern allein (F-01 bis F-07) · 3. Kassenmodus und Selbstscan · 4. Einlösen · 5. mehrere Geräte · 6. Druck, Sicherung, Tour und Hilfe

## 7a. Datenmodell

- **Ausgeber:** Art, Geräte, Einlösestelle, Personal mit Rechten.
- **Kartenvorlage:** Regeln als Bausteine (Ziel, Punkte, Gültigkeit, Aktion, Prämien, Altersgrenze, Rückgabefrist).
- **Karte:** zufällige Nummer, Stand der Regeln, ein oder mehrere Sammler.
- **Buchung:** Art, Menge, Zeit, Gerät, Seriennummer, Unterschrift. Arten: Stempeln, Zurücknehmen, Einlösen, Weitergeben, Sperren, Regel verbessern, Weglegen, Handy verbinden, Code zum Drucken. Ohne Karte: Gerät vorstellen, Gerät entfernen, Name und Einlösestelle des Ausgebers.
- **Geräteliste:** wird aus den unterschriebenen Buchungen abgeleitet (`ordne` in `geraete.ts`), darum auf jedem Gerät gleich.
- **Namen der Sammler** gehen nur beim Abgleich zwischen eigenen Geräten mit, verschlüsselt (Annahme, Auslegung von E1).
- **Sammlung** (Handy des Sammlers): je Karte ein eigener Schlüssel, die letzte Quittung und vorgemerkte Einmal-Codes.
- **Nachrichten** (QR-Codes, `nachricht.ts`): Einladung, Einmal-Code, Karten-Code, Quittung, Kopplung, Abgleich, Papier-Code. Alle unterschrieben, nur der Papier-Code nicht: Er enthält eine Zufallszahl, die im Stempelbuch stehen muss, Kopf „og1“ für die Fassung. Der Inhalt steht hinter „#“ und geht an keinen Server.
- **Kartennummer:** Bei selbst geholten Karten ist sie der Fingerabdruck des Sammler-Schlüssels. So legen auch zwei nicht verbundene Kassen dieselbe Karte an.

Alle Funktionen F-50 bis F-62 müssen sich mit neuen Buchungsarten oder Regelbausteinen abbilden lassen, ohne bestehende Daten umzubauen. Das wird vor dem Bau der Oberfläche mit Beispieldaten je Zielgruppe getestet.

## 8. Rechtlich offen

- [ ] Vor dem Verkauf: Gewerbe, Impressum, Widerruf, AGB, Umsatzsteuer
- [ ] „Goodys“ (E15, E17) prüfen lassen, vor allem § 16 Abs. 2 UWG
- [ ] Marke „OneGood“ bei DPMA und EUIPO
- [ ] Freigetränke mit Alkohol
- [ ] Bücher und Preisbindung (Idee: freier Versand statt Rabatt)
- [ ] Datenschutz: Verantwortung beim Ausgeber, was bleibt bei OneGood?
- [ ] Regeln der App Stores für Kinder-Apps
- [ ] Verbuchung der Gratis-Prämien
