# Master-Visual-/Responsive-Nachweis – 2026-12-15

## Umfang

Der reproduzierbare Lauf `npm run capture:redesign-visual` verwendet die bestehende statische Frontend-Shell mit kontrollierten API-Fixtures. Er erfasst acht repräsentative Routen bei allen sechs freigegebenen Breiten:

| Breiten | Routen |
|---|---|
| 320, 480, 768, 1024, 1440, 1920 px | Landing, Dashboard, Campaign Create, Character Select, Cockpit, GM, Player, Table |

Damit wurden 48 Screenshots erzeugt. Das Manifest enthält je Bild SHA-256, Seitenfehler und `scrollWidth`-/Viewport-Metriken. Die aktuelle Evidenz liegt lokal unter `test-results/redesign-visual-evidence-2026-12-15-final2/`.

## Ergebnis

- 48/48 Screenshots erzeugt.
- 0/48 `pageerror`-Meldungen.
- 48/48 Ansichten ohne horizontalen Layoutüberlauf (`html.scrollWidth` und `body.scrollWidth` jeweils höchstens Viewportbreite).
- Repräsentativ manuell geprüft: Landing 1440, Dashboard 320/1440, Campaign Create 1440, Character Select 320, GM 320/1440, Player 320 und Table 320/1440.
- Ein echter Responsive-Befund im Dashboard wurde gefunden und behoben: Die alte `display:flex`-Regel für `.campaigns-page` wurde durch die freigegebene Block-/Grid-Komposition überlagert; Aktionsbuttons und Formularbeschriftungen wurden ebenfalls korrigiert.

## Reproduzierbarkeit

```text
npm run capture-redesign-visual
```

Die Binär-Screenshots bleiben als temporäre Testartefakte unter `test-results/`; der Testlauf und dieses Ergebnisdokument sind versioniert. Die Ausführung verwendet keine Backend-Schreibzugriffe und keine echten Zugangsdaten.

## Gate-Grenzen

Dieser Nachweis belegt die kontrollierte Client-Komposition und das Reflow-Verhalten, nicht die echte Authentifizierung, Serverpersistenz, SSE-Recovery, Touchbedienung mit realen Daten oder den Live-Keycloak-Render. Q4 und Q5 bleiben deshalb `REVIEW`; Q2, Q3 und Q6 bleiben ebenfalls offen.
