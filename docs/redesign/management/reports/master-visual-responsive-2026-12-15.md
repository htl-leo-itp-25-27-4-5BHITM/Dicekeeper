# Master-Visual-/Responsive-Nachweis – 2026-12-15

## Umfang

Der reproduzierbare Lauf `npm run capture:redesign-visual` verwendet die bestehende statische Frontend-Shell mit kontrollierten API-Fixtures. Der finale Nachlauf `redesign-visual-evidence-2026-12-15-final-convergence` erfasst 13 repräsentative Routen bei allen sechs freigegebenen Breiten:

| Breiten | Routen |
|---|---|
| 320, 480, 768, 1024, 1440, 1920 px | Landing, Guide, Dashboard, Profile, Campaign Create/Detail, Character Create/Select/Review, Cockpit, GM, Player, Table |

Damit wurden 78 Screenshots erzeugt. Das Manifest enthält je Bild SHA-256, Seitenfehler und `scrollWidth`-/Viewport-Metriken. Die aktuelle Evidenz liegt lokal unter `test-results/redesign-visual-evidence-2026-12-15-final-convergence/`.

## Ergebnis

- 78/78 Screenshots erzeugt.
- 0/78 `pageerror`-Meldungen.
- 78/78 Ansichten ohne horizontalen Layoutüberlauf (`html.scrollWidth` und `body.scrollWidth` jeweils höchstens Viewportbreite).
- Repräsentativ manuell geprüft: Landing 1440, Dashboard 320/1440, Campaign Create 1440, Character Select 320, Guide 320, GM 320/1440, Player 320 und Table 320/1440.
- Echte Responsive-Befunde im Dashboard und Guide wurden gefunden und behoben: Die alte `display:flex`-Regel für `.campaigns-page`, die Aktionsbutton-Beschränkung, kontrastarme Formularbeschriftungen und die ungültige mobile Guide-Breite wurden durch die freigegebene Block-/Grid-/Token-Komposition korrigiert.
- Der CampaignDetail-Befund wurde auf 1440 px und 320 px nachgeprüft: Der `dk-loader`-Render-Mount bleibt nach dem Laden im Blockfluss; Spielerstatus, Rolle und Entfernen-Aktion werden mobil ohne abgeschnittene Inhalte zweizeilig dargestellt.
- Die anschließende Sichtprüfung fand legacy-violette Aktionen in Charaktererstellung und Profil sowie eine überlagerte Cockpit-Kopfzeile/Kartenwerkzeugleiste bei 320 px. Scoped Token-Regeln und Compact-Layouts wurden ergänzt und bei 320/1440 px erneut visuell geprüft.
- Im anschließenden Create-/Detail-Abgleich wurde der aktive Public-/Private-Schalter als weiterer Legacy-Purple-Fund identifiziert. Der Thumb folgt nun dem Gold-Aktionstoken; beide Routen werden im finalen Nachlauf erneut abgebildet.

## Reproduzierbarkeit

```text
npm run capture-redesign-visual
```

Die Binär-Screenshots bleiben als temporäre Testartefakte unter `test-results/`; der Testlauf und dieses Ergebnisdokument sind versioniert. Die Ausführung verwendet keine Backend-Schreibzugriffe und keine echten Zugangsdaten.

## Gate-Grenzen

Dieser Nachweis belegt die kontrollierte Client-Komposition und das Reflow-Verhalten, nicht die echte Authentifizierung, Serverpersistenz, SSE-Recovery, Touchbedienung mit realen Daten oder den Live-Keycloak-Render. Q4 und Q5 bleiben deshalb `REVIEW`; Q2, Q3 und Q6 bleiben ebenfalls offen.
