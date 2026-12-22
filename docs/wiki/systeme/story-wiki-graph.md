---
titel: Story-Wiki als Graph (versteckte Seite)
stand: 2026-12-22
code: [src/main/resources/META-INF/resources/app/views/StoryWikiView.js, src/main/resources/META-INF/resources/app/services/storyWikiGraph.js, src/main/resources/META-INF/resources/app/main.js]
quellen: [tests/js/storyWikiGraph.test.js, tests/js/storyWikiTransfer.test.js]
---
# Story-Wiki als Graph

Versteckte Seite **`#/campaign/<id>/wiki`**. Nirgends verlinkt, nur per URL. Daten und Rechte wie das [Story-Wiki](story-generator.md): Nur der DM der Kampagne sieht etwas, alle anderen bekommen die Meldung des Servers (403).

## Darstellung
- Knoten = Wiki-Seite. Farbe = Kategorie, Größe = Zahl der Verbindungen (Radius 10–26 px).
- WENN der Inhalt einer Seite den Titel einer anderen nennt (ganzes Wort, Groß/klein egal, Titel ≥ 3 Zeichen), DANN gibt es eine Linie. Nennen sich beide gegenseitig, ist die Linie dicker.
- Bei NSCs zählt auch das letzte Wort des Titels („Hafenmeisterin Ysolde“ → „Ysolde“), wenn es ≥ 4 Zeichen hat und in keinem anderen Titel vorkommt.
- Layout: eigene Kräftesimulation ohne Bibliothek (Abstoßung, Federn, Sektor je Kategorie). Nach dem Speichern behalten Knoten ihren Platz.

## Bedienung
- Klick auf Knoten: Seite rechts mit „Erwähnt“ und „Erwähnt von“; die anderen Knoten werden blass.
- Ziehen verschiebt einen Knoten, Hintergrund ziehen verschiebt die Ansicht, Mausrad oder +/− zoomt (0,25–3×).
- Suche hebt passende Seiten hervor (Titel und Inhalt). Kategorie-Chips blenden Kategorien aus.
- Überblick zeigt die 5 am stärksten verbundenen Seiten und **Seiten ohne Verbindung** (Hinweis auf vergessene Bezüge).
- Bearbeiten, Löschen (mit Rückfrage) und „+ Neue Seite“ nutzen dieselbe API wie der Story-KI-Dialog.
- „Als JSON exportieren“ und „JSON importieren“ oben rechts, gleich beschriftet wie im Story-KI-Dialog ([Export/Import](story-wiki-export-import.md)). WENN das Wiki leer ist, DANN ist Export gesperrt; während des Imports steht „Importiere …“.
- Kein Knopf „Einpassen“ (entfernt 2026-12-22): Die Ansicht passt sich beim Laden selbst ein, sonst „Neu anordnen“ oder +/−.
- Unter dem Graphen gibt es alle Seiten als Liste (für Tastatur und Screenreader; Knoten sind auch per Tab und Enter bedienbar).

## Wo im Code
Route lazy geladen in `main.js`. Ansicht `views/StoryWikiView.js`, Graph-Logik `services/storyWikiGraph.js` (reine Funktionen, getestet in `tests/js/storyWikiGraph.test.js`). CSS-Präfix `.sw-`.
