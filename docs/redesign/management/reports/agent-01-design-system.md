# Agent 01 – Handover Design System

Stand: 2026-12-15 19:06 Europe/Vienna
Status: `APPROVED`
Owner: Agent 01 / Master-Agent-Review

## Ergebnis

- Design Tokens und semantische Shared-CSS-Grundlage in `app/style.css` ergänzt.
- Frameworkfreie Shared UI unter `app/components/ui/` bereitgestellt: Buttons, Panels, Fields, Selects, Status, Badges, Loader, Empty State, Divider, Tooltip, Mascot, Tabs und Dialog.
- Tabs besitzen ARIA-Markup, Pfeiltasten-/Home-/End-Navigation und einen aufräumbaren Lifecycle.
- Tooltip-IDs sind unabhängig vom sichtbaren Label und damit bei Leerzeichen bzw. gleichen Labels stabil.
- Toast-, LiveStatus- und MapCrop-Verträge bleiben erhalten; die Anpassungen bleiben präsentations-/accessibilitybezogen.

## Erlaubter Diff-Scope

- `src/main/resources/META-INF/resources/app/style.css`
- `src/main/resources/META-INF/resources/app/components/{toast,liveStatus,mapCanvas,mapCropModal}.js`
- `src/main/resources/META-INF/resources/app/services/diceIcons.js`
- `src/main/resources/META-INF/resources/app/components/ui/**`
- `tests/js/sharedUi.test.js` als Contract-Test

## Prüfnachweise

- `npm run test:js`: 13 Testdateien, 79 Tests bestanden.
- `npm run test:browser:smoke`: 1/1 bestanden.
- `npm run test:browser`: 12/12 bestanden.
- `node --check`: 7 Shared-JavaScript-Dateien erfolgreich geprüft (`index.js`, `componentGallery.js`, `toast.js`, `liveStatus.js`, `mapCanvas.js`, `mapCropModal.js`, `diceIcons.js`).
- `git diff --check`: erfolgreich; unabhängige Dirty-Worktree-Dateien bleiben ungestaged.
- Responsive Galerie-Matrix bei 320/480/768/1024/1440/1920 px: kein horizontales Überlaufen, keine interaktiven Ziele unter 44 px.
- `prefers-reduced-motion: reduce`: Galerieprüfung meldet 0 s Animationsdauer für die geprüften Loader-/Mascot-/Dialog-Animationen.

## Offene Gates

- Q1 Shared UI: `APPROVED`.
- Q3 Accessibility: vollständige Seiten-/Keycloak-Prüfung bleibt offen; Shared-UI-Verträge sind geprüft.
- Q4 Responsive: Shared-UI-Matrix `APPROVED`; die geprüfte Seitenmatrix ist für die bereits umgesetzten Landing-/Dashboard-/Profilbereiche grün, globale Seiten-/Keycloak-Abnahme bleibt offen.
- Paket-A-Originalarchiv und semantische SVG-Symbolsätze bleiben externe Abhängigkeiten.

## Nicht enthalten

Keine View-, Router-, Header-, API-, Auth-, SSE-, Backend- oder Spiellogikänderung. QA-Nachtrag: MapCrop/MapCanvas wurden ausschließlich um semantische, Tastatur-, Fokus- und Responsive-Verträge ergänzt; die Spiellogik blieb unverändert. Gesamtstand nach Nachtrag: 16 Testdateien/93 JavaScript-Tests und 12/12 Browser-E2E grün.
