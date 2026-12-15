# Dicekeeper – Blockers

## Aktive Blocker und Abhängigkeiten

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-01 | READY | Worktree enthält weiterhin unabhängige Änderungen außerhalb der Planung; kontrollierte Redesign-Baseline ist versioniert | alle | Integrationsbranch `codex/redesign/integration` mit Commit `a1c46fc`; ungestaged Fremdänderungen weder anfassen noch integrieren |
| B-02 | READY | Paket A: acht Originalquellen fehlen im Source-Archiv | 03–07, 08 | eingeschränkte Nachvollziehbarkeit gemäß autonomer Freigabe akzeptiert; Runtime-Assets verwendbar |
| B-03 | READY | Paket F: acht Maskottchen waren nur im Staging | 01, 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; QA prüft Pfad/Rendering |
| B-04 | READY | Paket E: sechs Varianten waren nur im Staging-Pfad | 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; View-Nutzung bleibt Entscheidung |
| B-05 | READY | Semantische SVG-Symbolsätze fehlen; HTML/CSS-Fallbacks sind erforderlich | 02, 03–08 | barrierefreie Text-/HTML-/CSS-Fallbacks gemäß D-014 verwenden; WebP nicht als alleinige A11y-Lösung |
| B-06 | READY | Historische Breakpoints und GM/Table-Mobile-IA mussten gegen freigegebene Richtlinien vereinheitlicht werden | 02, 05, 06, 08 | DESIGN_TOKENS/RESPONSIVE_GUIDELINES als verbindliche Matrix verwenden |
| B-07 | READY | `index.html` blockierte Browser-Zoom mit `maximum-scale=1.0, user-scalable=no` | 02, 08 | Shell-Patch entfernt die Einschränkung; QA muss Reflow prüfen |
| B-08 | READY | Komponenten-/View-Duplikation und globale `style.css` erhöhten Konfliktrisiko | 01–06 | Agent 01 finaler CSS-Owner; Shell-Anteil und Übergaberegel geprüft, finale Agent-02-Abnahme offen |
| B-09 | READY | Vitest konnte im vorhandenen `node_modules` nicht starten: `.bin/vitest` war nicht ausführbar und die optionale Rolldown-Native-Bindung fehlte | 01, 02, 08 | optionale Abhängigkeiten kontrolliert installiert; npm-Testskripte verwenden direkte Node-Einstiege; 93/93 Unit-Tests grün |
| B-10 | READY | Späte QA-Funde an MapCrop/MapCanvas, Touch-Zielen, 320-px-Reflow, Mascot-Alttext und Reduced Motion | 01, 08 | Fokusfalle/Escape/Fokus-Rückgabe, Tastaturbedienung, semantische Canvas-Attribute, Touch-Mindestgrößen, Box-Sizing, Alt-Fallback und Reduced-Motion-Regel ergänzt; 3 gezielte Tests plus Gesamtregression grün |

## Keine Blocker

- Die sieben Mockups sind vollständig vorhanden; nur der Singular/Plural-Pfadname weicht von der Anforderung ab.
- Die vierzehn geforderten Redesign-Dokumente sind vorhanden.
- Die bestehenden B/C/D/E/F/G-Laufzeitassets sind technisch verwendbar; Paket E/F wurden zusätzlich aus Staging in Runtime gespiegelt.
- OpenSpec-Changes blockieren das Redesign nicht, solange sie nicht als Implementierungsbeleg verwendet werden.

## Review-Hinweis

Agent 01 steht nach der QA-Nachprüfung auf `APPROVED`. 93/93 Vitest-Tests, 1/1 Browser-Smoke, 12/12 Browser-E2E, Syntaxprüfungen und die responsive Matrix sind erfolgreich. B-08 ist für den bestätigten Shell-Scope aufgelöst; B-02 und B-05 bleiben als dokumentierte Asset-Einschränkungen bestehen.

## Umgang

`BLOCKED` bedeutet klärungsbedürftig oder nicht abnahmereif. `READY` bedeutet, dass die technische Vorbedingung erfüllt ist, nicht dass die Implementierung abgeschlossen ist. Ein Agent wird nur dann `BLOCKED`, wenn sein konkreter Scope ohne die Abhängigkeit nicht korrekt oder nicht abnahmereif umgesetzt werden kann. Blocker werden nicht stillschweigend durch neue Funktion oder Designentscheidung umgangen.

