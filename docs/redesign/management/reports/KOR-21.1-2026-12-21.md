# KOR-21.1 – Korrektur der Anleitungsseite

## Status

`REVIEW` – Korrektur umgesetzt, persönliche visuelle Freigabe steht aus.

## Ursachenanalyse

1. Die Landing-Navigation war ausschließlich über `body.landing-page .lp-nav` im freigegebenen Holz-/Pergamentdesign gestylt. Auf `/#/guide` fehlte diese Seitenklasse; dadurch griffen generische Legacy-Regeln mit grünem Hintergrund, Mintfarben und abweichenden Button-/Schriftwerten.
2. Die äußeren Guide-Container besaßen zwar die Pergamentgrafik, wurden aber durch ein `rgba(255, 243, 217, 0.89)`-Overlay nahezu vollständig ausgewaschen. Dadurch wirkten Hero, Inhaltsnavigation und Kapitelcontainer einfarbig.

## Umsetzung

- Die öffentliche Guide-Navigation erhält den vollständigen freigegebenen Landing-Vertrag: dunkle Holzstruktur, goldene Unterkante, Höhe `60px` Desktop / `68px` Mobil, Logo, Schrift, Buttonformen, Farben, Schatten und responsive Regeln.
- Die Landingpage selbst wurde nicht verändert.
- Die Overlay-Deckkraft der äußeren Guide-Container wurde auf `0.68` reduziert.
- Hero-Innenbox, Flow-Karten, Inhaltsnavigation, Kapitel, Schrittlisten und Routenlinks behalten sichtbare, dezent abgestufte Pergamenttexturen.
- Keine neuen Assets, keine Inhaltsänderungen, keine Änderungen an Hintergrundbild, Kampagnenübersicht oder Authentifizierungsseiten.

## Verwendete Sub-Agents

- Implementierung: `GPT-5.6 Luna Low` – Nash
- Unabhängige QA: `GPT-5.6 Luna Low` – Kepler, read-only Nachprüfung

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-21.1-2026-12-21.md`

Die bestehenden, unabhängigen Änderungen an `GuideView.js` und weiteren Dateien im Arbeitsbaum wurden nicht mitcommittet.

## Testergebnisse

- JavaScript-Syntaxprüfung – bestanden
- `tests/js/adventureCharacterViews.test.js` – 5/5 bestanden
- Öffentlicher Guide-Playwright-Test – 1/1 bestanden
- Landingpage-Regressionstest – bestanden
- Kampagnenübersicht-Responsive-Regressionstest – bestanden
- Browserprüfung bei identischer Breite und identischem Zoom:
  - Landing `/#/` Desktop 1440 × 900: Navigation 60px, Holzbild und goldene Unterkante bestätigt
  - Guide `/#/guide` Desktop 1440 × 900: gleiche Navigationswerte, keine grünen Legacy-Farben
  - Guide `/#/guide` Mobil 390 × 844: keine horizontale Überbreite oder Clippings
  - Fixture-Kampagnenübersicht `/#/campaigns`: Pergamentreferenz erfasst; Regressionstest bestanden
- Guide-Scrollprüfung bis zum letzten Kapitel: keine Überlappungen oder abgeschnittenen Inhalte festgestellt

Die unabhängige QA konnte die Kampagnenroute in ihrem separaten Lauf wegen einer nicht stabil verfügbaren Fixture-Session nicht erneut laden. Der eigene Fixture-Screenshotlauf und der bestehende Responsive-Regressionstest waren erfolgreich.

## Screenshot-Nachweise

- [Landing Desktop – Referenz A](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/landing-desktop.png)
- [Guide Desktop – korrigiert, vollständig](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/guide-desktop-top.png)
- [Guide Desktop – untere Kapitel](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/guide-desktop-lower.png)
- [Kampagnenübersicht Desktop – Referenz C](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/campaigns-desktop.png)
- [Guide Mobil – korrigiert](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/guide-mobile-top.png)
- [Guide Mobil – untere Kapitel](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/guide-mobile-lower.png)
- [Vorheriger KOR-21-Stand – Vergleich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21-2026-12-21/guide-desktop.png)

## Offene Punkte

- Persönliche visuelle Freigabe steht aus.
- Authentifizierte Live-Prüfung bleibt separat offen.
- Etappe C wurde nicht begonnen.
