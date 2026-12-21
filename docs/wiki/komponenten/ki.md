---
titel: KI-Anbindung
stand: 2026-12-18
code: [src/main/java/ai, src/main/java/ai/story, src/main/resources/META-INF/resources/app/dev, src/main/resources/META-INF/resources/llms.txt, src/main/resources/META-INF/resources/skills, src/main/resources/META-INF/resources/app/components/agentSkills.js]
quellen: [docs/ki-testseite.md, docs/ki-kampagnen-assistent.md, src/main/resources/application.properties]
---
# KI-Anbindung

Vier getrennte Wege:

1. **KI-Kampagnen-Assistent**: Prompt zum Kopieren in eine fremde KI, Ergebnis wieder einfügen. Kein Serveraufruf, kein Schlüssel. → [System](../systeme/ki-kampagnen-assistent.md)
2. **`/llms.txt` + `/skills/dicekeeper-stories/SKILL.md`**: statische Dateien für externe Agenten. Die Startseite verlinkt sie (`components/agentSkills.js`). Gleiches Austauschformat wie 1.
3. **Server-KI (BYOK)** auf der Testseite `#/dev/ki-test` ([Entscheidung](../entscheidungen/ki-eigener-schluessel.md)).
4. **Story-Generator mit Story-Wiki** (BYOK, produktiv, auch LeoCloud): Kampagnenansicht des DM. → [System](../systeme/story-generator.md)

## Server-KI (`src/main/java/ai`)
| Teil | Aufgabe |
|---|---|
| `AiGateway` | einziger Weg zu KI-Aufrufen; prüft Grenzen, wählt Prompt und Anbieter |
| `provider/AnthropicProviderClient`, `OpenAiProviderClient` | offizielle SDKs, Streaming, `maxRetries(1)` |
| `AiPrompts`, `AiAssistantMode` | Modi `GENERAL`, `CAMPAIGN_CREATION`, `SESSION_HELP`, `STORY_GENERATION`; Originalitätsregel `ORIGINALITY_RULES`; Regelbasis D&D 5e 2024 |
| `AiCredentialStore` | Schlüssel nur im Arbeitsspeicher |
| `playground/AiPlaygroundResource` | `/api/dev/ai/status|connect|models/{p}|chat` (nur Testseite) |
| `AiConnectionResource` | `/api/ai/status|connect|models/{p}`, produktiv, aus mit `AI_ENABLED=false` |
| `provider/AnthropicWebSearch`, `OpenAiWebSearch` | Websuche per HTTP (`web_search_20250305` bzw. Responses-API `web_search`) |
| `story/*` | Story-Generator, Story-Wiki, Originalitäts-Check |

## Grenzen (Konfig, Standard)
| Schlüssel | Standard |
|---|---|
| `dicekeeper.ai.key-ttl` (`AI_KEY_TTL`) | `PT12H` |
| `dicekeeper.ai.max-output-tokens` | 16000 |
| `dicekeeper.ai.max-messages` | 60 |
| `dicekeeper.ai.max-message-chars` | 12000 |
| `dicekeeper.ai.max-conversation-chars` | 120000 |
| `dicekeeper.ai-playground.enabled` | dev `true`, sonst `false` (`AI_PLAYGROUND_ENABLED`) |
| `dicekeeper.ai.enabled` (`AI_ENABLED`) | `true` |
| `dicekeeper.ai.story.max-prompt-chars` | 60000 |
| `dicekeeper.ai.story.check-model.anthropic` / `.openai` | `claude-haiku-5-5` / `gpt-5-mini` |
| `dicekeeper.ai.story.check-max-searches` | 3 |

WENN Testseite aus, DANN antworten alle `/api/dev/ai/*` mit 404. Bevorzugtes Claude-Modell: `claude-opus-5-5`, dann Sonnet, Haiku. OpenAI: neuestes Chat-Modell (`gpt-*`, `o<n>`, `chatgpt-*`) des Schlüssels.

Geplante KI-Funktionen (Recaps, Regelhilfe) sind noch nicht gebaut: [Offene Punkte](../offene-punkte.md).
