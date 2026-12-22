---
titel: Story-Generator mit Story-Wiki
stand: 2026-12-22
code: [src/main/java/ai/story, src/main/java/ai/AiConnectionResource.java, src/main/java/ai/AiPrompts.java, src/main/java/ai/provider/AnthropicWebSearch.java, src/main/java/ai/provider/OpenAiWebSearch.java, src/main/resources/META-INF/resources/app/components/storyGenerator.js, src/main/resources/META-INF/resources/app/services/storyAiFormat.js, src/main/resources/META-INF/resources/app/services/storyAiApi.js]
quellen: [src/main/resources/application.properties, src/test/java/ai/story/StoryAiResourceTest.java, tests/js/storyGenerator.test.js]
---
# Story-Generator mit Story-Wiki

Nur für den DM, in der Kampagnenansicht (Knopf „✨ Story mit KI & Story-Wiki“ unter dem Story-Feld). Läuft mit dem **eigenen Schlüssel** des DM (BYOK, [Entscheidung](../entscheidungen/ki-eigener-schluessel.md)), auch auf der LeoCloud (nicht an die Testseite gebunden).

## Ablauf
1. Verbinden: `POST /api/ai/connect` (Claude oder OpenAI). Schlüssel nur im Speicher, TTL 12 h.
2. Auftrag: Art + Wunsch (≤ 2000 Zeichen). Server baut den Prompt aus Titel, Beschreibung, Story und **Story-Wiki** und streamt den Entwurf (`POST /api/campaign/{id}/story-ai/generate`, SSE).
3. Danach automatisch **Originalitäts-Check** (`.../story-ai/check`, SSE): günstiges Modell mit Websuche + lokale Namensliste.
4. Übernehmen: Story-Teil ins Formular (gespeichert erst mit „Aktualisieren“), Wiki-Vorschläge per Häkchen ins Wiki.

## Arten (`StoryKind`)
| Art | STORY-Teil | Wirkung |
|---|---|---|
| KAMPAGNE | ≤ 5000 | ersetzt die Story |
| KAPITEL, NSC, ORT, BEGEGNUNG, FREI | ≤ 1500 | wird angehängt (gesamt ≤ 5000, sonst Fehlermeldung) |

## Story-Wiki (LLM-Wiki-Muster)
- Tabelle `story_wiki_page`: Kategorie `HANDLUNG, GEHEIMNIS, NSC, FRAKTION, ORT, GEGENSTAND, SONSTIGES`, Titel ≤ 120, Inhalt ≤ 4000, Quelle `DM`/`KI`. Max. **200 Seiten** pro Kampagne.
- WENN `POST /story-wiki` mit gleicher Kategorie + Titel (Groß/klein egal), DANN wird die Seite aktualisiert (Upsert).
- Kontext: **Index aller Seiten immer** (Vorschau 100 Zeichen), dann ganze Seiten bis zum Budget `max-prompt-chars − 1000` (Standard 59 000). Reihenfolge: im Wunsch genannte Titel → Kategorie-Reihenfolge oben → neueste zuerst.
- Die KI liefert Wiki-Vorschläge im Format `=== WIKI | KATEGORIE | Titel ===`. Gespeichert wird nur, was der DM übernimmt.
- Kampagne löschen löscht ihr Wiki (`CampaignDeletionService`).
- Externe KIs lesen und schreiben das Wiki über den MCP-Server (`list_wiki_pages`, `get_wiki_page`, `save_wiki_page`, `delete_wiki_page`, Quelle `KI`, sofort gespeichert); gemeinsame Logik in `StoryWikiService`.
- Im Dialog (Schritt 4) ist die Liste zugeklappt; „Alle Wiki-Seiten (n)“ zeigt alle Kategorien und Seiten.
- Als JSON sichern oder in eine andere Kampagne übernehmen: [Export/Import](story-wiki-export-import.md).
- Als Netzwerk-Graph ansehen und bearbeiten: versteckte Seite `#/campaign/<id>/wiki` ([Graph](story-wiki-graph.md)).

## Originalität
Regel steht wortgleich im System-Prompt (`AiPrompts.ORIGINALITY_RULES`), im Skill `dicekeeper-stories` und im Kopier-Prompt ([Entscheidung](../entscheidungen/story-originalitaet.md)).

| Urteil | Bedeutung | Übernehmen |
|---|---|---|
| ORIGINAL | nur Genre-Motive | ja |
| AEHNLICH | einzelne Namen/Teile gleichen einem Werk, oder lokaler Namens-Treffer | nach Rückfrage |
| UEBERNOMMEN | Handlung oder mehrere Namen aus einem Werk | **gesperrt**, nur „Neu generieren ohne diese Elemente“ |
| UNKLAR / Fehler | Antwort nicht lesbar / Prüfung fehlgeschlagen | nach Rückfrage |

- Prüfmodell: `claude-haiku-5-5` bzw. `gpt-5-mini`, höchstens **3 Websuchen** (Anbieter rechnen ca. 10 $ pro 1000 Suchen + Tokens). Text wird auf 8000 Zeichen gekürzt.
- `KnownWorks`: ~100 markante Namen (Barovia, Waterdeep, Mordor …), ganzes Wort, kostenlos. Treffer → mindestens AEHNLICH.
- Neu generieren schickt die Treffer als `avoid` (≤ 12 Einträge à 200 Zeichen) mit.
- Suchergebnisse fließen **nie** in die Generierung ein, nur ins Urteil.

## Grenzen und Schutz
- Pro Nutzer gleichzeitig höchstens **1 Generierung und 1 Check**, sonst Fehler-Ereignis.
- Check sendet alle **10 s** ein `wait`-Ereignis (Cloudflare bricht stille Antworten nach 100 s ab).
- `AI_ENABLED=false` → `/api/ai/*` und `story-ai/*` antworten 404.

## Konfiguration
`dicekeeper.ai.enabled` (`AI_ENABLED`, true), `dicekeeper.ai.story.max-prompt-chars` (60000), `...check-model.anthropic` (`AI_CHECK_MODEL_ANTHROPIC`), `...check-model.openai` (`AI_CHECK_MODEL_OPENAI`), `...check-max-searches` (`AI_CHECK_MAX_SEARCHES`, 3).

## Wo im Code
Backend `ai/story/` (`StoryAiResource`, `StoryWikiResource`, `StoryPromptBuilder`, `OriginalityCheckService`, `KnownWorks`), Websuche `ai/provider/*WebSearch.java` (reines HTTP, kein SDK). Frontend `components/storyGenerator.js`, Parser `services/storyAiFormat.js`.
