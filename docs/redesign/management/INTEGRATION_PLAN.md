# Dicekeeper – Integration Plan

## Ziel

Die Integration bringt acht isolierte Agentenbeiträge in die bestehende Dicekeeper-Anwendung, ohne fremde Änderungen, Funktionalität oder Spiellogik zu überschreiben.

## Vorbereitungsphase

1. Aktuellen Worktree-Eigentümer klären: `git status --short` zeigt bereits Änderungen außerhalb dieser Planung.
2. Baseline-Commit oder dokumentierten Patch-Stand festhalten; keine bestehende Änderung verwerfen.
3. Agenten-Branches/Worktrees aus derselben Baseline anlegen; Branchnamen stehen in `FILE_OWNERSHIP.md`.
4. Jeden Worktree mit dem zugehörigen Agenten und dieser Dokumentation verknüpfen.
5. Vor jedem Start prüfen: exklusive Dateien, Abhängigkeiten, offene Asset-Gates.

## Merge-Reihenfolge

1. Agent 01: Design System und shared components.
2. Agent 02: Shell/Header/Router/Layout.
3. Agenten 03, 04, 05, 06 und 07 einzeln oder nach diff-freien Bereichen parallel integrieren.
4. Agent 08: QA-Fixes und Gate-Bericht; Produktionsfixes bleiben beim jeweiligen Owner oder werden als Master-Patch explizit entschieden.
5. Master-Agent: Full regression, visual review, final acceptance.

## Review je Agentenbeitrag

- Diff enthält ausschließlich erlaubte Dateien.
- Keine API-, Backend-, Datenmodell- oder Spiellogikänderung.
- Bestehende Tests und relevante neue Tests laufen.
- Contract-Checks für Auth, Header-Lifecycle, Map, LiveStatus, Docking und Table-Ausnahme sind grün.
- Mockup-Komposition wird getroffen, ohne neue Funktion zu versprechen.
- Assets kommen ausschließlich aus `src/main/resources/META-INF/resources/assets/dicekeeper/` oder einem dokumentierten Fallback.
- Accessibility: sichtbarer Fokus, zugängliche Namen, Live-Regionen, Zoom/Reflow, Reduced Motion.

## Konfliktbehandlung

1. Merge stoppen, wenn zwei Agenten dieselbe exklusive Datei verändert haben.
2. Konflikt anhand `FILE_OWNERSHIP.md` und `DECISION_LOG.md` auflösen.
3. Funktionale Teile priorisieren; visuelle Zusammenführung anschließend durch den Owner.
4. Keine Konfliktauflösung durch blindes Überschreiben oder destruktive Git-Befehle.
5. Nach jeder Auflösung: gezielte Tests plus betroffene Route manuell prüfen.

## Integrations-Gates

| Gate | Voraussetzung | Ergebnis |
|---|---|---|
| I0 Baseline | Worktree-Eigentum und Ausgangsstand dokumentiert | Branches sicher erzeugbar |
| I1 Shared Contract | Agent 01 APPROVED | gemeinsame Tokens/Komponenten stabil |
| I2 Shell | Agent 02 APPROVED | Header/Router/Cleanup stabil |
| I3 Page Integration | Agent 03–07 APPROVED | `REVIEW`: lokale Implementierungen und Contract-Tests grün, authentifizierte Journeys und Visual-QA offen |
| I4 Quality | Agent 08 APPROVED | `REVIEW`: 101/101 JavaScript-, 50/50 Maven-Backend- und 24/24 Browser-Tests grün, browsernaher Accessibility-/Responsive-Nachweis vorhanden, vollständige Screenreader-/Live-Theme-Evidenz offen |
| I5 Release | Master-Agent final | Full suite, Smoke, E2E, visual sign-off |

## Abnahmebericht

Der finale Bericht muss enthalten: integrierte Branches, geänderte Dateien, Testbefehle und Ergebnisse, bekannte Restabweichungen, Asset-Status, Accessibility-/Responsive-Ergebnis, offene technische Schulden und die Entscheidung `APPROVED`/`BLOCKED`.

## Phase-7-Nachtrag 2026-12-18

Die technische Sammelintegration der offenen Phase-7-Ansichten wurde auf dem geschützten Branch vorbereitet und mit dem zentralen Report sowie der lokalen HTML-Galerie übergeben. Neue View- und Styleänderungen bleiben auf den tatsächlichen Routenklassen begrenzt; unabhängige Dirty-Dateien wurden nicht gestaged. Der Integrationsstatus bleibt `REVIEW`, weil Q3/Q5, Live-Keycloak, produktive SSE-/Deployment-Abnahme und die persönliche Phase-7.10-Sichtprüfung noch nicht erfüllt sind.

