# KOR-21.4 – Doppelte Navigation entfernen

## Status

`REVIEW` – Umsetzung abgeschlossen, persönliche Freigabe steht aus.

## Änderung

Die zusätzliche authentifizierte `guide-topbar` mit „Zur Kampagnenübersicht“, Dicekeeper-Schriftzug und braunem Hintergrund wurde vollständig aus `GuideView.js` entfernt. Der zugehörige Handler wurde ebenfalls entfernt.

Die reguläre `renderHeader()`-Navigation bleibt erhalten. Die öffentliche `lp-nav`-Ansicht bleibt unverändert.

## Prüfung

- Nicht angemeldet: `app-header = 0`, öffentliche Navigation = `1`, zusätzliche Guide-Navigation = `0`
- Angemeldet: `app-header = 1`, öffentliche Navigation = `0`, zusätzliche Guide-Navigation = `0`
- Authentifizierter Guide-Inhalt beginnt direkt unter der regulären Navigation.
- Beide Zustände bei 1440 × 900 geprüft; keine horizontale Überbreite.
- Syntaxprüfung bestanden
- `adventureCharacterViews.test.js`: 5/5 bestanden
- Öffentlicher Guide-Playwright-Test: 1/1 bestanden

## Screenshot-Nachweise

- [Öffentliche Ansicht](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.4-2026-12-21/guide-public.png)
- [Angemeldete Ansicht](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.4-2026-12-21/guide-authenticated.png)

## Geänderte Datei

- `src/main/resources/META-INF/resources/app/views/GuideView.js`

Etappe C wurde nicht begonnen.
