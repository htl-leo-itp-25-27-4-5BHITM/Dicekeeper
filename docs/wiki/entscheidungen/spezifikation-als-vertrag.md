---
titel: "Entscheidung: OpenSpec ist Soll, Code ist Ist"
stand: 2026-12-18
code: [openspec]
quellen: [docs/specification/decisions.md, docs/specification/overview.md]
---
# OpenSpec ist Soll, Code ist Ist (DEC-001–003, 033)

**Entscheidung:** `openspec/specs/` beschreibt das gewollte Verhalten (Stand 2026-09-28: 15 Specs, 108 Requirements, 464 Szenarien). Der Code ist nur Beleg für den Ist-Stand. Zukunftsfunktionen liegen getrennt in `openspec/changes/`.

**Warum:** Ist, Soll und Zukunft sollen nicht vermischt werden. Notion-Notizen und Backlogs sind nur Kandidaten.

**Folgen:**
- Bei der Veröffentlichung waren **49 Abweichungen** (DEV-*) zwischen Spec und Code bekannt. Sie gelten nicht als Ausnahme vom Vertrag.
- Fürs Wiki gilt trotzdem: Es beschreibt den **Code** (Ist). Wo die Spec etwas anderes will, steht das als Stolperfalle oder offener Punkt.
- Ablauf für neue Funktionen: OpenSpec-Skills `openspec-propose` → `openspec-apply-change` → `openspec-archive-change`.
