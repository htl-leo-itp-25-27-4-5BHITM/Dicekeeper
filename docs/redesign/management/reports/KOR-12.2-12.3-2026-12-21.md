# Etappe B – KOR-12.2 und KOR-12.3

## Status

`REVIEW` – Umsetzung und technische Prüfung abgeschlossen; persönliche visuelle Freigabe steht aus.

## Umsetzung

Die Kampagnenerstellung (`/campaign/new`) wurde ausschließlich über seitenspezifische Regeln in `style.css` harmonisiert:

- Hauptcontainer verwendet jetzt dieselbe Pergament-Asset-/Overlay-Familie wie die freigegebene Kampagnenübersicht.
- Private Story und Karten-Vorschau sind als zurückhaltende Unterflächen derselben Pergamentfamilie abgestimmt.
- Formularfelder, Karten-Upload und Sichtbarkeitsschalter bleiben funktionale, helle Eingabeflächen.
- Die vier vorhandenen länglichen goldenen Eckornamente wurden unverändert beibehalten.
- Keine Geschäftslogik, keine globalen Styles und keine anderen Seiten wurden geändert.
- Das Bibliotheks-Hintergrundbild bleibt unverändert.

## Verwendete Agents

- Implementierungs-Sub-Agent: `gpt-5.6-luna`, Low Reasoning (Franklin)
- QA: Haupt-Agent mit vorhandenen Low-Reasoning-Testläufen; keine teureren Modelle verwendet

## Prüfung

- Browserprüfung auf dem laufenden lokalen Server bei 1440 × 900 und 390 × 844.
- Kampagnenübersicht als visuelle Referenz geöffnet.
- Kampagnenerstellung vollständig vom Titelbereich bis zu den Aktionsbuttons geprüft.
- Desktop: `scrollWidth = 1440`, Viewport = `1440`.
- Mobile: `scrollWidth = 390`, Viewport = `390`.
- Genau ein Hauptcontainer und vier Eckornamente im DOM.
- Syntaxprüfung für `CampaignCreateView.js` bestanden.
- `campaignEvents.test.js`: 11/11 bestanden.
- `redesign-campaign-create.spec.js`: 2/2 bestanden.
- Relevante authentifizierte Routen-/Responsive-Prüfung: 2/2 bestanden.

Die Browserprüfung verwendete für die geschützte Route eine lokale Session-Fixture; eine separate authentifizierte Live-Backend-Sichtprüfung bleibt daher als offener persönlicher Prüfpunkt dokumentiert.

## Screenshot-Nachweise

Vorher-Nachweis:

- [Vorher – bestehender Etappe-B-Baseline-Screenshot](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/phase-7-full-baseline-2026-12-18/campaign-create-1440.png)

Nachher:

- [Kampagnenübersicht Referenz – Desktop](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaigns-reference-desktop.png)
- [Kampagnenerstellung – Desktop vollständig](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaign-create-after-desktop.png)
- [Kampagnenerstellung – oberer Bereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaign-create-after-upper.png)
- [Kampagnenerstellung – mittlerer Bereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaign-create-after-middle.png)
- [Kampagnenerstellung – unterer Bereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaign-create-after-lower.png)
- [Kampagnenerstellung – Mobile vollständig](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/campaign-create-after-mobile.png)

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-12.2-12.3-2026-12-21.md`
- Screenshot-Nachweise unter `docs/redesign/management/reports/screenshots/KOR-12.2-12.3-2026-12-21/`

Unabhängige Arbeitsbaumänderungen wurden nicht überschrieben.

Etappe C wurde nicht begonnen.
