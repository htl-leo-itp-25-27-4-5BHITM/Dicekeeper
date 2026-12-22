---
titel: "Entscheidung: KI-Storys nur selbst erfunden, Prüfung per Websuche"
stand: 2026-12-18
code: [src/main/java/ai/AiPrompts.java, src/main/java/ai/story/OriginalityCheckService.java, src/main/java/ai/story/KnownWorks.java, src/main/resources/META-INF/resources/skills/dicekeeper-stories/SKILL.md, src/main/resources/META-INF/resources/app/services/campaignAiPrompt.js]
quellen: [src/main/java/ai/AiPrompts.java]
---
# KI-Storys nur selbst erfunden, Prüfung per Websuche

**Entscheidung:** Jede KI in Dicekeeper (Server-Generator, Skill für externe Agenten, Kopier-Prompt) muss Storys selbst erfinden und darf auf **gar keinen Fall** eine vorhandene Geschichte übernehmen, auch nicht teilweise, nacherzählt oder mit neuen Namen. Fordert der DM ein bestehendes Werk an, schreibt die KI eine eigene Geschichte im gleichen Genre und sagt das. Eigener Kanon der Kampagne (Story, Story-Wiki) darf verwendet werden.

**Durchsetzung:** Regel im Prompt (Vorrang vor jedem Wunsch) + Check nach jeder Generierung mit günstigem Modell und Websuche (≤ 3 Suchen) + kostenlose Namensliste. Urteil UEBERNOMMEN sperrt die Übernahme.

**Warum:** Urheberrecht und eigene Kreativität der Gruppe. Ein Prompt allein reicht nicht, Modelle reproduzieren bekannte Plots. Ein großes Modell für die Prüfung wäre zu teuer, ein kleines mit Websuche reicht für Namen und Kernhandlung.

**Folgen:** Die Regel steht an drei Stellen und muss zusammen geändert werden (der MCP-Server übernimmt die Zeile des Kopier-Prompts wortgleich in `mcp/CampaignCreationGuide`, ein Test prüft das). Websuche kostet den DM pro Suche. Der Check ist eine Hilfe, kein Beweis: Er kann Ähnlichkeiten übersehen oder falsch melden; der DM entscheidet bei AEHNLICH selbst ([System](../systeme/story-generator.md)).
