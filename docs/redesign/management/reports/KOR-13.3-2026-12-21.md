# KOR-13.3 – Kampagnendetail und -bearbeitung harmonisieren

## Status

`REVIEW` – Umsetzung und technische Prüfung abgeschlossen; persönliche visuelle Freigabe steht aus.

Die anschließende KOR-13.4-Nachschärfung ist ebenfalls enthalten: Der Detail-Hauptcontainer nutzt nun exakt das helle Kampagnen-Pergament-Overlay, der starke Schlagschatten wurde entfernt und der untere Ornamentbereich ist über echten `padding-bottom`-Layoutabstand reserviert.

## Umsetzung

Die Kampagnendetail-/Bearbeitungsroute (`/campaign/:id`) wurde ausschließlich über seitenspezifische Regeln in `style.css` an die freigegebene Pergamentfamilie von `/campaigns` und `/campaign/new` angeglichen.

- Vorschau, Formularfelder, private Story, Kartenbereich, Spielerbereiche und Aktionsflächen verwenden ruhige Pergamentflächen mit dezenten Helligkeitsunterschieden.
- Die vorhandene Bibliotheksillustration bleibt unverändert.
- Die vier vorhandenen länglichen goldenen Eckornamente bleiben erhalten.
- Rollen, Berechtigungen, Navigation, Geschäftslogik und Funktionalität wurden nicht verändert.
- Keine globalen CSS-Regeln und keine bereits freigegebenen Seiten wurden geändert.

## Verwendete Agents

- Implementierungs-Sub-Agent: `gpt-5.6-luna`, Low Reasoning (Hubble)
- QA: Haupt-Agent mit gezielten Low-Reasoning-Testläufen
- Keine teureren Modelle verwendet

## Browser- und Testergebnisse

- Kampagnenübersicht, Kampagnenerstellung und Kampagnendetail im laufenden lokalen Browser verglichen.
- Dungeon-Master-, Spieler- und Nicht-beigetreten-Ansicht geprüft.
- Desktop 1440 × 900: keine horizontale Überbreite.
- Mobile 390 × 844: keine horizontale Überbreite.
- Detail-Hauptrahmen: vier Eckornamente im DOM.
- `CampaignDetailView.js`: Syntaxprüfung bestanden.
- `campaignEvents.test.js`: 11/11 bestanden.
- Relevante authentifizierte Routen-/Responsive-E2E-Prüfung: 2/2 bestanden.
- Finale Browserprüfung nach der KOR-13.4-Nachschärfung: DM, Spieler und Nicht-beigetreten bei 1440 px sowie DM bei 390 px ohne horizontale Überbreite; jeweils vier Ornamente vorhanden.

Die geschützte Browserprüfung verwendete eine lokale Session-Fixture. Eine separate authentifizierte Live-Backend-Sichtprüfung bleibt als persönlicher Prüfpunkt offen.

## Screenshot-Nachweise

Vorher:

- [Vorher – bestehender Detail-Baseline-Screenshot](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/etappe-b-2026-12-21/campaign-detail-dm/campaign-detail-desktop.png)

Nachher:

- [Kampagnenübersicht – Referenz](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaigns-reference-1440.png)
- [Kampagnenerstellung – Referenz](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaign-create-reference-1440.png)
- [Detail – Dungeon Master](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaign-detail-dm-after-1440.png)
- [Detail – beigetretener Spieler](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaign-detail-player-after-1440.png)
- [Detail – nicht beigetretener Benutzer](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaign-detail-not-joined-after-1440.png)
- [Detail – Mobile Dungeon Master](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/campaign-detail-dm-after-390.png)

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-13.3-2026-12-21.md`
- Screenshot-Nachweise unter `docs/redesign/management/reports/screenshots/KOR-13.3-2026-12-21/`

Unabhängige Arbeitsbaumänderungen wurden nicht überschrieben.

Etappe C wurde nicht begonnen.
