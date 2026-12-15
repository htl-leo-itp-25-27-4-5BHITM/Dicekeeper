# Master-Accessibility-Routen-Audit – 2026-12-15

## Umfang

`tests/e2e/redesign-accessibility.spec.js` prüft 13 repräsentative Frontend-Routen mit kontrollierten Session-/API-Fixtures:

- Landing und Dashboard
- Campaign Create
- Character Select
- Cockpit und GM-Docking
- Player und Table

Für jede Route werden genau ein sichtbares `main`-Landmark, Pageerrors, sichtbare interaktive Namen, explizite oder implizite Formularlabels, Bild-Alternativen und sichtbare Dialognamen geprüft. Zusätzlich wird über den Chromium DevTools Accessibility Tree geprüft, dass genau ein natives `main`-Landmark und benannte interaktive AX-Rollen (`button`, `link`, `textbox`, `combobox`, `switch` usw.) exponiert werden.

## Ergebnis

- 13/13 Routen bestanden.
- 0 Pageerrors.
- Keine unbenannten sichtbaren Controls.
- Keine unbeschrifteten sichtbaren Formularelemente.
- Keine sichtbaren Bilder ohne `alt`-Attribut.
- Keine sichtbaren Dialoge ohne zugänglichen Namen.
- Native AX-Prüfung: 13/13 Routen ohne unbenannte interaktive Rollen oder fehlendes `main`-Landmark.
- Gesamtregression: 101/101 JavaScript-Tests und 24/24 Browser-E2E grün.

## Grenzen

Der Audit ist ein browsernaher DOM-/Chromium-AX-Semantiktest und ersetzt keinen echten Screenreader-, axe- oder Live-Keycloak-Lauf. Q3 bleibt deshalb `REVIEW`, bis Seitenzustände, Keycloak-Flows und reale Authentifizierungsdaten zusätzlich geprüft sind.
