# Dicekeeper – Blockers

## Aktive Blocker und Abhängigkeiten

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-01 | READY | Worktree enthält weiterhin unabhängige Änderungen außerhalb der Planung; kontrollierte Redesign-Baseline ist versioniert | alle | Integrationsbranch `codex/redesign/integration` mit Commit `a1c46fc`; ungestaged Fremdänderungen weder anfassen noch integrieren |
| B-02 | BLOCKED | Paket A: acht Originalquellen fehlen im Source-Archiv | 01, 03–07, 08 | nachliefern oder bewusst als eingeschränkt nachvollziehbar akzeptieren |
| B-03 | READY | Paket F: acht Maskottchen waren nur im Staging | 01, 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; QA prüft Pfad/Rendering |
| B-04 | READY | Paket E: sechs Varianten waren nur im Staging-Pfad | 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; View-Nutzung bleibt Entscheidung |
| B-05 | BLOCKED | Semantische SVG-Symbolsätze fehlen für kritische Controls | 01, 05, 06, 08 | Symbolsatz spezifizieren/liefern; WebP nicht als alleinige A11y-Lösung verwenden |
| B-06 | BLOCKED | Historische Breakpoints und GM/Table-Mobile-IA sind nicht final entschieden | 02, 05, 06, 08 | Decision Request vor deren Implementierung |
| B-07 | READY | `index.html` blockierte Browser-Zoom mit `maximum-scale=1.0, user-scalable=no` | 02, 08 | Shell-Patch entfernt die Einschränkung; QA muss Reflow prüfen |
| B-08 | BLOCKED | Komponenten-/View-Duplikation und globale `style.css` erhöhen Konfliktrisiko | 01–06 | Agent 01 finaler CSS-Owner; Shell-Anteil bleibt bis Review markiert |
| B-09 | READY | Vitest konnte im vorhandenen `node_modules` nicht starten: `.bin/vitest` war nicht ausführbar und die optionale Rolldown-Native-Bindung fehlte | 01, 02, 08 | optionale Abhängigkeiten kontrolliert installiert; npm-Testskripte verwenden direkte Node-Einstiege; 79/79 Unit-Tests grün |

## Keine Blocker

- Die sieben Mockups sind vollständig vorhanden; nur der Singular/Plural-Pfadname weicht von der Anforderung ab.
- Die vierzehn geforderten Redesign-Dokumente sind vorhanden.
- Die bestehenden B/C/D/E/F/G-Laufzeitassets sind technisch verwendbar; Paket E/F wurden zusätzlich aus Staging in Runtime gespiegelt.
- OpenSpec-Changes blockieren das Redesign nicht, solange sie nicht als Implementierungsbeleg verwendet werden.

## Review-Hinweis

Agent 01 steht nach Implementierung und Contract-Tests auf `REVIEW`. 79/79 Vitest-Tests, 1/1 Browser-Smoke und 12/12 Browser-E2E sind erfolgreich; das manuelle Visual-/Responsive-/Accessibility-Gate bleibt offen.

## Umgang

`BLOCKED` bedeutet klärungsbedürftig oder nicht abnahmereif. `READY` bedeutet, dass die technische Vorbedingung erfüllt ist, nicht dass die Implementierung abgeschlossen ist. Ein Agent wird nur dann `BLOCKED`, wenn sein konkreter Scope ohne die Abhängigkeit nicht korrekt oder nicht abnahmereif umgesetzt werden kann. Blocker werden nicht stillschweigend durch neue Funktion oder Designentscheidung umgangen.

