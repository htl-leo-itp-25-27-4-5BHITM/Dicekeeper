---
titel: DM-Arbeitsbereich (Layout)
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/components/dmWorkspace.js, src/main/resources/META-INF/resources/app/services/dmLayout.js, src/main/resources/META-INF/resources/app/dmWorkspace.css, src/main/resources/META-INF/resources/app/views/GMView.js]
quellen: [docs/dm-workspace.md]
---
# DM-Arbeitsbereich (Layout)

Andockbare Panels in der GM-Ansicht, ohne Bibliothek gebaut ([Entscheidung](../entscheidungen/vanilla-js-ohne-framework.md)).

- **5 Panels**: Karte, Entscheidungen, Chat, Spieler, Würfel. Tabs, Teilungen, schwebende Fenster, ausblenden. Auch per Tastatur bedienbar.
- Vorlagen: Standard, Kampf, Erkundung (Karte **74 %** breit), Benutzerdefiniert (eigener Schnappschuss).
- WENN Breite < **700 px**, DANN kompaktes Layout (alle Panels als Tabs). Desktop und kompakt werden getrennt gespeichert.
- Speicher: `localStorage` `dicekeeper.dm.workspace.v1.<playerId>.<desktop|compact>.<last|custom>`. Gilt für alle Kampagnen. Gespeichert wird nur die Darstellung.
- Defekte oder veraltete Daten → Standardlayout. Ist localStorage voll oder gesperrt, läuft die Ansicht weiter und meldet das.
- Panel-DOM wird nur verschoben, nie neu gebaut. SSE, Karte und Eingaben bleiben erhalten. Kein zusätzlicher SSE-Stream.

Tests: `tests/js/dmLayout.test.js`, `dmWorkspace.test.js`, `tests/e2e/dm-workspace.spec.js`. Die Browsertests liefen laut Doku noch nie erfolgreich ([Stolperfalle](../stolperfallen/tests.md)).
