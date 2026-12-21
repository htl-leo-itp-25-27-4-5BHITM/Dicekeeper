---
titel: KI-Kampagnen-Assistent
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/services/campaignAiPrompt.js, src/main/resources/META-INF/resources/app/components/campaignAiAssistant.js, src/main/resources/META-INF/resources/app/views/CampaignCreateView.js, src/main/resources/META-INF/resources/skills/dicekeeper-stories/SKILL.md]
quellen: [docs/ki-kampagnen-assistent.md]
---
# KI-Kampagnen-Assistent

Nur beim **Erstellen** einer Kampagne, nicht beim Bearbeiten. Dicekeeper ruft dabei keine KI auf ([Entscheidung](../entscheidungen/ki-assistent-per-kopieren.md)).

1. Der DM kopiert den Prompt in eine beliebige KI.
2. Die KI stellt **8 Fragen** nacheinander („Frage 3 von 8“): Spieleranzahl, Startstufe/Erfahrung, Thema, Stimmung, Umfang, Schwerpunkt, Tabus, Wünsche. „ok“ nimmt den Vorschlag, „passt“ nimmt alle restlichen, „zurück“ geht eine Frage zurück. Felder, die schon im Formular stehen, werden übersprungen.
3. Die Antwort kommt als Block zurück, der DM fügt sie ein, prüft die Vorschau und übernimmt. Gespeichert wird erst mit „Speichern“.

## Format
```
=== DICEKEEPER KAMPAGNE ===
Titel: ≤ 80 Zeichen
Max Spieler: Zahl
Beschreibung: ≤ 1000 Zeichen
Story: ≤ 5000 Zeichen
=== ENDE ===
```
## Parser-Regeln
- Mehrere Blöcke → der **letzte** gilt. Ohne `===`-Zeilen der Codeblock mit Feldern, sonst der ganze Text.
- Markdown-Varianten, englische Feldnamen und CRLF werden akzeptiert. Jedes Feld zählt nur beim ersten Vorkommen.
- „Max Spieler: 3–5“ → 5. Ohne lesbare Zahl bleibt das Feld unverändert.
- Zu lang → Warnung, Kürz-Anweisung für die KI oder Kürzen an einer Wortgrenze + „…“.
- Ein noch nicht übernommenes Ergebnis bleibt in `sessionStorage`.

Der Skill `dicekeeper-stories` nutzt dasselbe Format.
