/**
 * Texte für den Rundgang (F-42). Jedes Teil der Oberfläche trägt `data-e` mit seinem Schlüssel, hier steht, was es tut.
 * `erklaer.test.ts` achtet darauf, dass kein Text und kein Teil fehlt. Neue Knöpfe bekommen hier gleich ihren Eintrag.
 */
export interface Erklaerung { name: string; text: string; /** Beschriftung, wenn man es im Rundgang wirklich antippen kann */ tu?: string }
const E = (name: string, text: string, tu?: string): Erklaerung => ({ name, text, tu });
export const ERKLAER: Record<string, Erklaerung> = {
  zu: E('Schließen', 'Macht dieses Fenster zu. Es sitzt überall oben links. Auf der Tastatur geht auch Escape.', 'Schließen'),
  // Kopf
  rolle: E('Ausgeben oder Sammeln', 'Ausgeben: Du vergibst Stempel. Sammeln: Du bekommst welche. Wischen oder antippen schaltet um. Beides geht auf demselben Gerät.'),
  hilfe: E('So geht’s', 'Hier wählst du: kurze Trickfilme oder diesen Rundgang. Darunter stehen Antworten auf häufige Fragen.'),
  mehr: E('Einstellungen', 'Aussehen, Ton, dein Name, weitere Geräte und die Sicherung.', 'Öffnen'),
  // Übersicht
  werfilter: E('Karten von', 'Zeigt nur die Karten einer Person. Das Rad erscheint, sobald es Karten für mehrere Namen gibt.'),
  scannen: E('Scannen', 'Öffnet die Kamera. OneGood erkennt selbst, was es sieht: eine Karte zum Einlösen, eine neue Karte oder einen Stempel.'),
  selbst: E('Stempel geben', 'Zeigt einen Code mit Stempeln. Der andere scannt ihn einmal. Wer noch keine Karte hat, bekommt sie gleich dazu. Gut für Laden und Club.', 'Öffnen'),
  abgleich: E('Abgleich', 'Bringt zwei verbundene Geräte auf denselben Stand, zum Beispiel Mamas und Papas Handy. Den Knopf gibt es nur mit mehreren Geräten.'),
  neu: E('Neue Karte', 'Legt eine Stempelkarte an. Vorlagen helfen beim Anfangen.', 'Öffnen'),
  karte: E('Eine Karte', 'Zeigt die Stempel, die Prämie und wie viele noch fehlen. Antippen öffnet sie zum Stempeln. Volle Karten stehen immer vorn.', 'Öffnen'),
  // Neue Karte
  vorschau: E('Vorschau', 'So sieht die Karte aus. Jede Änderung siehst du sofort.'),
  muster: E('Womit anfangen?', 'Fertige Vorlagen. Eine antippen füllt alles aus, danach kannst du jedes Feld ändern.'),
  kartenname: E('Name der Karte', 'Steht groß auf der Karte, auch beim Sammler.'),
  fuerwen: E('Für wen?', 'Trage Namen ein. Zwei Namen ergeben zwei Karten. Die Namen bleiben auf deinem Gerät und stehen in keinem Code für andere.'),
  ort: E('Die Karte liegt', 'Nur hier: Du führst sie allein. Auf einem Handy: Nach jedem Stempel erscheint von selbst der Code für das andere Handy. Auf Papier: Du kannst sie gleich drucken.'),
  ziel: E('Stempel und Prämie', 'Wie viele Stempel die Karte braucht und was es dafür gibt.'),
  aufgaben: E('Wofür gibt es Stempel?', 'Jede Aufgabe wird später ein Knopf. Schwere Aufgaben dürfen mehr Stempel geben.'),
  bildwahl: E('Bild', 'Das Bild auf den Stempeln. Es gibt über 300, die Suche hilft beim Finden.'),
  farbe: E('Farbe', 'Die Farbe der Stempel. Verschiedene Farben machen Karten leichter unterscheidbar.'),
  gueltig: E('Gültig', 'Wie lange die Karte gilt: unbegrenzt, einige Tage, bis zu einem Datum oder nur heute Nacht. Es zählt die Uhr des Ausgebers.'),
  aktion: E('Aktion', 'Doppelte oder dreifache Stempel, auf Wunsch nur an bestimmten Tagen und Uhrzeiten.'),
  anlegen: E('Karte anlegen', 'Speichert die Karte. Danach kannst du sofort stempeln.'),
  // Karte beim Ausgeber
  kartegross: E('Die Karte', 'Alle Stempel auf einen Blick. Die Zahl daneben sagt, wie viele noch fehlen.'),
  handstempel: E('Der Stempel', 'Er saust auf die Karte, sobald du unten eine Aufgabe antippst. Gibt es nur eine Aufgabe, kannst du auch ihn selbst antippen.'),
  aufgabe: E('Aufgabe geschafft', 'Ein Tipp, und der Stempel sitzt. Die Zahl zeigt, wie viele Stempel es gibt. Probier es, das ist nur eine Übungskarte.', 'Ausprobieren'),
  einloesen: E('Einlösen', 'Die Karte ist voll. Gib die Prämie her und bestätige, danach ist die Karte ungültig. So gibt es nichts doppelt.', 'Ausprobieren'),
  einloesenja: E('Ja, einlösen', 'Trägt die Prämie ins Stempelbuch ein und schließt die Karte ab. „Noch nicht“ ändert nichts.', 'Ausprobieren'),
  neuerunde: E('Neue Runde', 'Legt dieselbe Karte noch einmal leer an. Überzählige Stempel kommen mit.', 'Ausprobieren'),
  handy: E('Aufs Handy', 'Zeigt den Code, mit dem die Karte auf ein anderes Handy kommt. Per Nachricht geht es auch.', 'Öffnen'),
  drucken: E('Drucken', 'Karte auf Papier: groß, klein oder als Armband.', 'Öffnen'),
  stelle: E('Einlösestelle', 'Nur ein Gerät löst eine Karte ein. Hier gibst du das an ein anderes Gerät weiter. Den Knopf gibt es nur mit mehreren Geräten.'),
  zurueck: E('Zurücknehmen', 'Nimmt den letzten Stempel mit einem Grund zurück. Nach dem Einlösen geht das nicht mehr.'),
  verlauf: E('Verlauf', 'Jeder Stempel mit Datum und Uhrzeit, auch die zurückgenommenen.', 'Ausprobieren'),
  aendern: E('Ändern', 'Ändert Name, Bild, Stempel oder Prämie. Hat die Karte schon Stempel, gilt für sie nur, was besser für den Sammler ist.'),
  weglegen: E('Weglegen', 'Räumt die Karte aus der Übersicht. Unter „Weggelegt“ findest du sie wieder, erst dort lässt sie sich löschen.'),
  // Code fürs andere Handy
  geben: E('Der Code', 'Das andere Handy scannt ihn einmal mit der Kamera, und die Karte ist mit allen Stempeln da. „Per Nachricht schicken“ macht daraus einen Link zum Antippen.'),
  zurkarte: E('Zur Karte', 'Zurück zum Stempeln.'),
  // Drucken
  druckart: E('Was soll es sein?', 'Groß für den Kühlschrank, klein für die Geldbörse, als Armband oder als Bild für die Uhr.'),
  druckbild: E('Vorschau', 'So kommt es aus dem Drucker. Den Code scannst du zum Stempeln und Einlösen.'),
  druckstart: E('Drucken oder sichern', 'Schickt das Blatt an den Drucker oder speichert es als PDF. Bitte auf A4 und in voller Größe drucken.'),
  druckneu: E('Karte verloren?', 'Macht einen neuen Code. Alles, was mit dem alten gedruckt ist, gilt dann nicht mehr. Die Stempel bleiben.'),
  // Stempel geben
  selbstcode: E('Der Code', 'Er gilt genau einmal. Ein Foto davon bringt also keinen zweiten Stempel.'),
  naechster: E('Nächster Code', 'Macht einen frischen Code für den nächsten Gast.', 'Ausprobieren'),
  selbstkarte: E('Welche Karte?', 'Bei mehreren Karten wählst du hier, für welche der Stempel ist.'),
  selbstart: E('Der Code gibt', 'Stempel oder nur die leere Karte. Den Code für die leere Karte darfst du offen aushängen.'),
  selbstzahl: E('Wie viele Stempel?', 'So viele Stempel stecken in einem Code.'),
  // Sammeln
  sscannen: E('Scannen', 'Holt neue Karten und Stempel: Kamera auf den Code des anderen halten, fertig.'),
  einfuegen: E('Link einfügen', 'Für Links aus Nachrichten: dort kopieren, hier einfügen. Auf dem iPhone kommt die Karte so in die App.'),
  skarte: E('Deine Karte', 'Zeigt deine Stempel und wo du die Prämie bekommst. Antippen öffnet sie.', 'Öffnen'),
  skartegross: E('Die Karte', 'Deine Stempel, die Prämie und wo du sie einlösen kannst.'),
  kartencode: E('Dein Karten-Code', 'Den zeigst du zum Einlösen. Er wechselt ständig, darum nützt ein Bildschirmfoto niemandem.'),
  stempelholen: E('Stempel scannen', 'Holt den nächsten Stempel auf diese Karte.'),
  dafuer: E('Dafür gibt es Stempel', 'Die Aufgaben der Karte und wie viele Stempel sie bringen.'),
  sloeschen: E('Karte löschen', 'Entfernt die Karte von deinem Handy, nach einer Rückfrage. Das lässt sich nicht rückgängig machen.'),
  bekommen: E('Hab ich bekommen', 'Erst antippen, wenn du deine Prämie wirklich hast. Dann bekommt die Karte ihren Abschluss-Stempel.', 'Ausprobieren'),
  // Einstellungen
  licht: E('Darstellung', 'Dunkel, hell oder so, wie dein Gerät eingestellt ist.'),
  ton: E('Ton', 'Schaltet Klänge aus und ein. Steht er auf „aus“, bleibt auch die Stimme in „So geht’s“ still.'),
  start: E('Beim Öffnen', 'Was OneGood zuerst zeigt: die Übersicht oder gleich den Scanner.'),
  deinname: E('Dein Name', 'Sammler sehen ihn auf ihrer Karte. Zum Beispiel „Mama und Papa“ oder der Name deines Ladens.'),
  geraete: E('Mehrere Geräte', 'Verbindet zum Beispiel Mamas und Papas Handy. Danach stempeln beide dieselben Karten, ohne Internet.', 'Öffnen'),
  alsapp: E('OneGood als App', 'Bringt OneGood auf den Startbildschirm, hier und auf weitere Handys.'),
  sicherung: E('Sicherung', 'Speichert alle Karten in einer Datei mit Passwort und holt sie zurück. Wichtig, weil die Karten nur auf deinem Gerät liegen.'),
  // Geräte
  geraeteliste: E('Deine Geräte', 'Alle verbundenen Geräte. „Abgleichen“ zeigt den Code für das andere Gerät. Der rote Eimer entfernt ein Gerät, zum Beispiel ein verlorenes.'),
  geraetescan: E('Code scannen', 'Liest den Abgleich-Code des anderen Geräts. Am besten einmal am Tag, danach umgekehrt.'),
  geraetestelle: E('Neue Karten einlösen bei', 'Legt fest, welches Gerät neue Karten einlöst. Nur eines darf es, damit es keine Prämie doppelt gibt.'),
  geraetename: E('Name des Geräts', 'Gemeint ist das Gerät in deiner Hand, zum Beispiel „Mamas Handy“ oder „Kasse 1“.'),
  geraetneu: E('Gerät hinzufügen', 'Verbindet ein weiteres Gerät. Beide liegen dafür nebeneinander und scannen sich gegenseitig.'),
};

/** Ein Bereich des Rundgangs: Rolle, dann nacheinander antippen */
export interface Bereich { titel: string; text: string; rolle: 'geben' | 'sammeln'; klick: string[] }
const HALB = '.stapel li:not(.ist-voll) .griff', VOLL = '.stapel .ist-voll .griff', K = (e: string) => `[data-e="${e}"]`;
export const BEREICHE: Bereich[] = [
  { titel: 'Übersicht', text: 'Tippe an, was du wissen willst, oder geh mit „Weiter“ alles durch. Du siehst Übungskarten, deine echten Karten bleiben unberührt.', rolle: 'geben', klick: [] },
  { titel: 'Neue Karte', text: 'Hier entsteht eine Stempelkarte.', rolle: 'geben', klick: [K('neu')] },
  { titel: 'Stempeln', text: 'Eine geöffnete Karte. Hier vergibst du Stempel.', rolle: 'geben', klick: [HALB] },
  { titel: 'Einlösen', text: 'Diese Karte ist voll. Ben hat einen gut!', rolle: 'geben', klick: [VOLL] },
  { titel: 'Aufs Handy', text: 'So kommt die Karte auf ein anderes Handy.', rolle: 'geben', klick: [HALB, K('handy')] },
  { titel: 'Drucken', text: 'Für alle ohne Handy: die Karte auf Papier.', rolle: 'geben', klick: [HALB, K('drucken')] },
  { titel: 'Stempel geben', text: 'Für Laden, Club und Gäste: Der andere scannt, du musst keine Karte öffnen.', rolle: 'geben', klick: [K('selbst')] },
  { titel: 'Sammeln', text: 'Die andere Seite: Hier liegen Karten, die du von anderen bekommst.', rolle: 'sammeln', klick: [] },
  { titel: 'Deine Karte', text: 'So sieht eine Karte beim Sammler aus.', rolle: 'sammeln', klick: [HALB] },
  { titel: 'Prämie abholen', text: 'Deine Karte ist voll. Zeig den Code und hol dir deine Prämie.', rolle: 'sammeln', klick: [VOLL] },
  { titel: 'Einstellungen', text: 'Hier stellst du OneGood ein.', rolle: 'geben', klick: [K('mehr')] },
  { titel: 'Mehrere Geräte', text: 'Hier verwaltest du verbundene Geräte.', rolle: 'geben', klick: [K('mehr'), `${K('geraete')} button`] },
];
