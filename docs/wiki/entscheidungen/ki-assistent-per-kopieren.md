---
titel: "Entscheidung: Kampagnen-Assistent per Kopieren/Einfügen"
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/services/campaignAiPrompt.js, src/main/resources/META-INF/resources/llms.txt]
quellen: [docs/ki-kampagnen-assistent.md]
---
# Kampagnen-Assistent per Kopieren/Einfügen

**Entscheidung:** Die Kampagnenerstellung mit KI nutzt einen kopierbaren Prompt und ein Textformat zum Einfügen. Dicekeeper ruft dabei keine KI auf. Für Agenten gibt es dasselbe als `llms.txt` + Skill.

**Warum:** Kein API-Schlüssel und keine Kosten nötig. Funktioniert mit jeder KI (Claude, ChatGPT, Gemini …).

**Folgen:** Das Format (`=== DICEKEEPER KAMPAGNE ===`) ist eine Schnittstelle. Prompt, Parser und `SKILL.md` müssen zusammen geändert werden ([System](../systeme/ki-kampagnen-assistent.md)).
