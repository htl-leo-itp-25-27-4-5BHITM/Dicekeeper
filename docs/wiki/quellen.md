---
titel: Quellen außerhalb des Wikis
stand: 2026-12-18
code: [README.md, docs/specification, docs/operations, openspec/specs, openspec/changes]
quellen: [docs, openspec]
---
# Quellen außerhalb des Wikis

Rohquellen. Werden nicht umgeschrieben. Nur lesen, wenn das Wiki nicht reicht.

| Quelle | Lesen, wenn … |
|---|---|
| `README.md` | du die Projektbeschreibung für Schule/Auftraggeber brauchst. Achtung: Toolstack teils veraltet ([Stolperfalle](stolperfallen/doku-und-openspec.md)). |
| `openspec/specs/<capability>/spec.md` (17 Stück) | du den genauen Soll-Vertrag (Requirements/Szenarien) einer Fähigkeit brauchst. Die Spezifikation ist Vertrag, nicht Ist-Stand. |
| `openspec/changes/<name>/` | du eine geplante Änderung umsetzt (proposal, design, tasks, specs). Liste in [Offene Punkte](offene-punkte.md). |
| `openspec/changes/archive/` | du wissen willst, wie eine erledigte Änderung begründet wurde. |
| `docs/specification/overview.md` | du die Roadmap und Reihenfolge der Zukunftsänderungen im Original brauchst. |
| `docs/specification/decisions.md` | du eine Entscheidung DEC-001…067 im Wortlaut brauchst. Zusammenfassung: [entscheidungen/](index.md#entscheidungen). |
| `docs/specification/permissions.md` | du Rechte künftiger Funktionen (Kampf, KI, Regeln, Audio, Discord) brauchst. |
| `docs/specification/coverage.md` | du einen Use Case aus dem Diagramm einer Fähigkeit oder Abweichung DEV-* zuordnen willst. |
| `docs/specification/glossary.md` | du einen Spezifikationsbegriff oder deutschen Originalbegriff suchst. Kurzform: [Glossar](glossar.md). |
| `docs/specification/runbook.md`, `handoff.md` | du am Spezifikationsprozess selbst weiterarbeitest. |
| `docs/specification/evidence.md` | du die Nachweise zur Live-Session-Wiederherstellung (Okt. 2026) brauchst. Die alte DEV-Abweichungsliste: `git show 4aad22a:docs/specification/evidence.md`. |
| `docs/operations/account-deletion.md` | du Kontolöschung in Betrieb nimmst oder eine hängende Löschung reparierst (Schritt für Schritt). |
| `docs/operations/account-deletion-evidence.md` | du den Rollout-Nachweis der Kontolöschung brauchst. |
| `docs/operations/password-recovery.md` | du „Passwort vergessen“ in Keycloak einschaltest oder prüfst. |
| `docs/operations/edge-routing.md` | du DNS/VPS/Ingress fürs öffentliche Routing änderst. |
| `docs/development-box.md` | du die DevBox im Cluster aufsetzt oder reparierst. |
| `docs/dm-workspace.md` | du die Bedienung des DM-Arbeitsbereichs im Detail brauchst. |
| `docs/ki-kampagnen-assistent.md` | du das Austauschformat des KI-Assistenten im Original brauchst. |
| `docs/ki-testseite.md` | du die KI-Testseite entfernen willst (Löschschritte). |
| `docs/usecase-*.puml` | du die Use-Case-Diagramme brauchst. Die `.puml` sind maßgeblich, `.dot/.svg/.md` sind Kopien. |
| `docs/sprints/sprint-planning-llm-integration.md` | du die Sprintplanung zur LLM-Integration brauchst. |
| `specs/live-session-recovery.plan.md` | du die E2E-Tests zur Sitzungswiederherstellung erweiterst. |
| `keycloak/themes/dicekeeper-email/README.md` | du das Keycloak-Theme änderst. |
| `src/main/resources/META-INF/resources/llms.txt`, `skills/dicekeeper-stories/SKILL.md` | du Inhalte für externe KI-Agenten änderst. |
| `.claude/`, `.github/`, `.gemini/`, `.agents/` (Skills, Prompts) | OpenSpec-Werkzeug, viermal gleich. Keine Projektdoku. |
| `git log` | du Geschichte brauchst, die nicht in [log.md](log.md) steht. |
