# Master-Agent – Route- und Responsive-Nachweis

**Stand:** 2026-12-15
**Prüfmodus:** kontrollierte Browser-E2E-Fixtures, keine Produktionsänderung

## Nachweis

- `npm run test:js`: 18 Testdateien, 101/101 bestanden.
- `npm run test:browser`: 22/22 bestanden.
- `tests/e2e/redesign-authenticated-routes.spec.js` rendert Campaign Create/Detail, Character Select/Review, Cockpit, GM, Player und Table mit kontrollierten Session-/API-Fixtures.
- Die fünf zentralen Rollenrouten wurden bei 320, 480, 768, 1024, 1440 und 1920 px geprüft; `document.documentElement.scrollWidth <= window.innerWidth` blieb überall erfüllt.
- Public Landing, Dashboard, Profil und Guide bleiben durch `redesign-pages.spec.js` abgedeckt.

## Geltungsgrenze

Die Route-Matrix belegt DOM-/Layout- und Client-Verträge, nicht Serverautorisierung, echte Datenpersistenz, SSE-Recovery oder Keycloak-Login. Deshalb bleiben Q2–Q5 auf `REVIEW`, Q6 auf `PLANNED` und Agent 03–08 ungeprüft freigabefähig.
