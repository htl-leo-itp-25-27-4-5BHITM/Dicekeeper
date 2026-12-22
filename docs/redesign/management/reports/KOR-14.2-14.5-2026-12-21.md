# Etappe C – KOR-14.2 bis KOR-14.5 Charakterauswahl harmonisieren

## Status

`REVIEW` – Umsetzung und technische Prüfung abgeschlossen; persönliche visuelle Freigabe steht aus.

## Umsetzung

- Äußerer sichtbarer Pergament-Wrapper bleibt rein strukturell ohne Hintergrund, Rahmen oder Schatten.
- Eine einzige verzierte Hauptbox bleibt sichtbar und ist responsiv zentriert.
- Hauptbox nutzt die helle Pergament-Asset-/Overlay-Familie der freigegebenen Kampagnenübersicht und Kampagnenerstellung.
- Hauptboxbreite beträgt auf großen Viewports 832 px (52 rem) und passt sich kleineren Viewports an.
- Vier vorhandene längliche goldene Eckornamente bleiben vollständig erhalten.
- „Neuen Charakter erstellen“ ist als primäre bordeauxrote Aktion gestaltet; Abbrechen und deaktiviertes Einreichen bleiben sekundär bzw. klar deaktiviert.
- Kampagnenkarte, Charakterkarten, Auswahlzustände und leerer Zustand bleiben funktional erhalten.
- Bibliotheks-Hintergrundbild, Navigation, Rollen, Berechtigungen und Geschäftslogik wurden nicht verändert.
- `CharacterCreateView` wurde nicht geändert.

## Verwendeter Sub-Agent

- Implementierungs-Sub-Agent: `gpt-5.6-luna`, Low Reasoning (Erdos)
- QA: Haupt-Agent mit gezielten Browser- und Low-Reasoning-Testläufen
- Keine teureren Modelle verwendet

## Browser- und Testergebnisse

| Viewport | Box links/rechts | Boxbreite | Ornamente | Zustand |
| ---: | ---: | ---: | ---: | --- |
| 1920 px | 544 / 544 px | 832 px | 4 | leer und mehrere Charaktere |
| 1366 px | 267 / 267 px | 832 px | 4 | leer und mehrere Charaktere |
| 768 px | 0 / 0 px | 768 px | 4 | leer und mehrere Charaktere |
| 390 px | 12 / 12 px | 366 px | 4 | leer und mehrere Charaktere |

Zusätzlich geprüft:

- Wrapper: kein eigener Hintergrund und kein eigener Rahmen.
- Pergament-Hintergrund: `linear-gradient(rgba(255, 243, 217, 0.52), ...), parchment-light.webp`.
- Leerer Zustand ohne Charaktere sichtbar und kompakt.
- Mehrere Charaktere und langer Charaktername sichtbar.
- Kein Charakter ausgewählt: Einreichen deaktiviert.
- Charakter ausgewählt: Einreichen aktiviert.
- Keine horizontale Überbreite.
- `CharacterSelectView.js`: Syntaxprüfung bestanden.
- Relevante Charakterauswahl-/Responsive-E2E-Prüfung: 2/2 bestanden.

Die geschützte Browserprüfung verwendete eine lokale Session-Fixture. Eine separate authentifizierte Live-Backend-Sichtprüfung bleibt als persönlicher Prüfpunkt offen.

## Screenshot-Nachweise

Vorher:

- [Vorher – bestehender Charakterauswahl-Baseline-Screenshot](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/phase-7-full-baseline-2026-12-18/character-select-1440.png)

Nachher:

- [Leer – 1920 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-empty-1920.png)
- [Mehrere Charaktere – 1920 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-multiple-1920.png)
- [Leer – 1366 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-empty-1366.png)
- [Mehrere Charaktere – 1366 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-multiple-1366.png)
- [Leer – 768 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-empty-768.png)
- [Mehrere Charaktere – 768 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-multiple-768.png)
- [Leer – 390 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-empty-390.png)
- [Mehrere Charaktere – 390 px](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/character-select-multiple-390.png)

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-14.2-14.5-2026-12-21.md`
- Screenshot-Nachweise unter `docs/redesign/management/reports/screenshots/KOR-14.2-14.5-2026-12-21/`

Unabhängige Arbeitsbaumänderungen wurden nicht überschrieben.

Etappe C bleibt auf `REVIEW`; die Charaktererstellung wurde nicht begonnen.
