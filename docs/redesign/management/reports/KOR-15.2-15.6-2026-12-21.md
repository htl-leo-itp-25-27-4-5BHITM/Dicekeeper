# KOR-15.2–KOR-15.6 – Charaktererstellung

Status: **REVIEW**
Branch: `codex/redesign/integration`
Datum: 2026-12-21

## Umfang

Die Anpassung ist ausschließlich auf `.character-create-page` begrenzt:

- äußerer Layout-Container strukturell transparent, eine sichtbare Pergament-Hauptbox;
- Hauptbox bei allen Wizard-Schritten zentriert, maximal 52 rem breit und mobil fluid;
- vorhandene lange goldene Eckornamente mit reserviertem Innenraum;
- dezente Pergamentflächen für Schritte, Auswahlkarten, Fähigkeitsboxen und Statusbereiche;
- helle Select-Felder und Optionsflächen mit dunkler Schrift;
- bordeauxrote Primäraktionen und helle sekundäre Aktionen;
- keine Änderung an Charakterauswahl, Navigation, Hintergrundbild oder Geschäftslogik.

Wiederverwendet wurden die vorhandenen Dicekeeper-Tokens und Assets (`--dk-asset-parchment`, `--dk-color-light-parchment`, `--dk-color-royal-gold`, `--dk-color-dragon-red`, `--dk-color-antique-brass`) sowie die bereits vorhandenen `dk-frame__corner`-Assets.

## Verwendete Sub-Agents

- Implementierung: GPT-5.6 Luna, Low Reasoning, Agent Dalton
- QA-Review: GPT-5.6 Luna, Low Reasoning, Agent Ramanujan
- Master/Koordination und Browser-QA: GPT-5.6 Luna Medium

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- dieser Bericht
- Screenshot-Nachweise unter `docs/redesign/management/reports/screenshots/KOR-15.2-15.6-2026-12-21/`

## Prüfung

- `node --check src/main/resources/META-INF/resources/app/views/CharacterCreateView.js`: erfolgreich.
- `git diff --check`: erfolgreich.
- Gezielt vorhandene Authenticated-Routes-Tests: 2/2 erfolgreich.
- Lokale Playwright-Fixture: 1/1 erfolgreich.
- Geprüfte Wizard-Schritte: Grunddaten, Klasse, Hintergrund, Fähigkeitswerte.
- Geprüft: leeres Formular, ausgefüllte Selects, geöffnete Select-Ansicht, Auswahlkarten, Fortschrittsanzeige, aktivierte/deaktivierte Aktionen, mobile Button-Stapelung.
- Viewports: 1920×900, 1366×900, 768×900, 390×900.
- Bounding-Client-Rects: linke und rechte Außenabstände der Hauptbox waren je Viewport gleich; Breite blieb bei maximal 832 px und erzeugte keine horizontale Überbreite. Pro Zustand wurde genau eine `.character-create-page .card` gefunden.

## Screenshot-Nachweise

Nachher-Nachweise liegen für alle vier Viewports, vier Wizard-Schritte und die geöffneten Selects vor, z. B.:

- [Schritt 1 – Desktop 1366](screenshots/KOR-15.2-15.6-2026-12-21/after-step1-1366.png)
- [Schritt 1 – geöffnete Auswahl 1366](screenshots/KOR-15.2-15.6-2026-12-21/after-step1-dropdown-1366.png)
- [Schritt 2 – Mobile 390](screenshots/KOR-15.2-15.6-2026-12-21/after-step2-390.png)
- [Schritt 3 – Tablet 768](screenshots/KOR-15.2-15.6-2026-12-21/after-step3-768.png)
- [Schritt 4 – Mobile 390](screenshots/KOR-15.2-15.6-2026-12-21/after-step4-390.png)

Als Vorher-Referenz dienen die vorhandenen Baseline-Screenshots unter [phase-7-full-baseline-2026-12-18](screenshots/phase-7-full-baseline-2026-12-18/).

## Offene Punkte

Die direkte authentifizierte Prüfung unter `http://localhost:8080/#/character/create?campaignId=51` war im verfügbaren Browser nicht möglich; die Route leitete auf den Login um. Dieser Punkt bleibt separat offen. Die lokale Fixture-Prüfung rendert die echte View und deckt die genannten Zustände und Viewports ab.

Keine weiteren Arbeitspakete begonnen. Etappe C bleibt auf **REVIEW** und wartet auf die persönliche visuelle Freigabe.
