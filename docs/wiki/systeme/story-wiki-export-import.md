---
titel: Story-Wiki exportieren und importieren (JSON)
stand: 2026-12-22
code: [src/main/resources/META-INF/resources/app/services/storyWikiTransfer.js, src/main/resources/META-INF/resources/app/components/storyGenerator.js, src/main/resources/META-INF/resources/app/views/StoryWikiView.js]
quellen: [tests/js/storyWikiTransfer.test.js]
---
# Story-Wiki exportieren und importieren

Sicherung oder Übernahme in eine andere Kampagne. Nur für den DM. Knöpfe im Dialog „Story mit KI & Story-Wiki“ (Schritt 4) und auf der [Graph-Seite](story-wiki-graph.md). Läuft ganz im Frontend über die API des [Story-Wikis](story-generator.md), kein eigener Endpunkt.

## Format (Version 1)
```json
{
  "format": "dicekeeper-story-wiki",
  "version": 1,
  "exportedAt": "2026-12-22T10:00:00.000Z",
  "campaign": "Name, nur zur Info",
  "pages": [{ "category": "NSC", "title": "…", "content": "…", "source": "DM" }]
}
```
Ohne IDs und ohne Änderungsdatum. Die Datei enthält auch Geheimnisse, also nicht an Spieler geben. Dateiname: `story-wiki-<kampagne>-<datum>.json`.

## Import
- WENN Kategorie + Titel schon existieren (Groß/klein egal), DANN wird die Seite überschrieben. Neue Seiten kommen dazu. Gelöscht wird **nichts**.
- WENN der Inhalt gleich ist, DANN wird die Seite nicht neu gespeichert (Änderungsdatum bleibt).
- Vor dem Speichern kommt eine Rückfrage mit der Zahl neuer, überschriebener und unveränderter Seiten.
- WENN eine Seite ungültig oder doppelt ist, das Wiki über **200 Seiten** käme oder die Datei > **10 MB** ist, DANN wird nichts importiert.
- Gespeichert wird Seite für Seite. WENN der Server dabei ausfällt, DANN bleiben die bisherigen Seiten gespeichert; derselbe Import nochmals holt den Rest nach.

## Wo im Code
`services/storyWikiTransfer.js`: `exportWiki`, `parseWikiImport`, `planWikiImport`, `importWiki`. Die Grenzen (120/4000/200) stehen auch im Backend (`StoryWikiPage`), bei Änderung beide anpassen.
