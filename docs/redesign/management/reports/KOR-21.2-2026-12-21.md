# KOR-21.2 – Pergamentkontrast

Status: `REVIEW` – Umsetzung abgeschlossen, persönliche visuelle Freigabe steht aus.

## Änderung

Nur die verschachtelte Drachenfläche auf `/#/guide` wurde farblich angepasst:

- `.guide-hero-visual` verwendet nun dieselbe helle `parchment-light`-Texturfamilie wie die äußere Guide-Box mit einem neutralen Creme-Overlay (`rgba(255, 243, 217, 0.60)`).
- Der Rahmen nutzt `--dk-color-antique-brass` als feinen goldbraunen Kontrast.
- Die vier `.guide-flow-card`-Informationskarten wurden mit einem leicht stärker strukturierten, aber weiterhin hellen Creme-Overlay (`0.52`) harmonisiert.

Unverändert blieben äußere `.guide-hero`-Box, Layout, Abstände, Drachenbild, Navigation, Typografie, Buttons, Texte, Hintergrundbild und Funktionalität.

## Tests

- CSS-Änderung auf die genannten Guide-Selektoren begrenzt.
- JavaScript-Dateien und andere Seiten nicht geändert.
- Öffentlicher Guide-Playwright-Test: 1/1 bestanden.
- JavaScript-Syntaxprüfung: bestanden.
- Browserprüfung bei 1440px und 390px: keine horizontale Überbreite, Layout und Drachenbild unverändert.
- Computed-Style-Prüfung bestätigt gemeinsame `parchment-light.webp`-Textur, helles Overlay `0.60` für die Drachenbox und `0.52` für die Informationskarten.

## Screenshot-Nachweise

- [Vorher – KOR-21.1 Guide Desktop](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.1-2026-12-21/guide-desktop-top.png)
- [Nachher – KOR-21.2 Guide Desktop](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.2-2026-12-21/guide-desktop-after.png)
- [Nachher – KOR-21.2 Guide Mobil](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.2-2026-12-21/guide-mobile-after.png)

## Offen

- Persönliche visuelle Freigabe steht aus.
- Etappe C wurde nicht begonnen.
