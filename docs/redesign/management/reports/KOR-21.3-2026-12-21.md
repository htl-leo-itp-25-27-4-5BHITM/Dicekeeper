# KOR-21.3 – Seitenweite farbliche Vereinheitlichung

## Status

`REVIEW` – Umsetzung abgeschlossen, persönliche visuelle Freigabe steht aus.

## Umsetzung

Die Guide-Farbabstimmung wurde über gemeinsame Guide-Komponentenregeln umgesetzt, nicht kapitelweise:

- `.guide-button`, Statistikflächen, Inhaltsverzeichnis-Einträge, Flow-Karten, Schrittflächen und Routenlinks verwenden jetzt eine gemeinsame helle Pergamentfamilie.
- Die vier Informationskarten, alle nummerierten Schrittflächen und alle Einstieg-/Verlinkungsbereiche wurden auf ruhige Beige-/Cremeabstufungen umgestellt.
- Der aktive Inhaltsverzeichnis-Eintrag bleibt durch goldenen Rahmen und bordeauxroten Akzent eindeutig.
- Bordeauxrote Schritt-Nummern, Fantasy-Icons, goldene Rahmen, Typografie, Inhalte, Layout, Abstände und Funktionalität blieben unverändert.
- Hover-Flächen wurden ebenfalls auf dezente Pergamenttextur statt intensive gelbe/orangefarbene Flächen abgestimmt.
- Navigation, Bibliothekshintergrund, Landingpage, Kampagnenübersicht und Authentifizierungsseiten wurden nicht verändert.

## Verwendete Sub-Agents

- Implementierung: `GPT-5.6 Luna Low` – Carson
- Unabhängige QA: `GPT-5.6 Luna Low` – Faraday; der Browserzugriff des Sub-Agents war in dieser Ausführung durch die URL-Policy blockiert. Die read-only QA konnte deshalb keine eigenen Browsermesswerte liefern.

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-21.3-2026-12-21.md`

## Browser- und Testnachweise

Eigene Browserprüfung mit identischem Zoom und den Viewports `1440 × 900` und `390 × 900`:

- 9 Guide-Kapitel vorhanden
- 41 nummerierte Schritt-Elemente gerendert; der bestehende Guide-Statistikwert berücksichtigt zusätzlich das einleitende Übersichtskapitel und zeigt 42 Schritte
- keine horizontale Überbreite (`scrollWidth` entspricht jeweils der Viewportbreite)
- äußere Container, Drachenbox, Inhaltsnavigation, TOC-Einträge, Flow-Karten, Kapitel, Schrittflächen, Funktionsbereiche und Routenlinks nutzen `parchment-light.webp`
- gemeinsame helle Overlay-Werte liegen bei `0.58–0.68`; keine intensiven gelben/orangefarbenen Flächen festgestellt
- Textfarbe und bordeauxrote Schrittmarker blieben erhalten

Technische Tests:

- JavaScript-Syntaxprüfung – bestanden
- `tests/js/adventureCharacterViews.test.js` – 5/5 bestanden
- Öffentlicher Guide-Playwright-Test – 1/1 bestanden

## Screenshot-Nachweise

- [Desktop – oberer Bereich und Inhaltsverzeichnis](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-desktop-overview.png)
- [Desktop – erste Kapitel](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-desktop-first-chapters.png)
- [Desktop – mittlerer Seitenbereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-desktop-middle-chapters.png)
- [Desktop – letzte Kapitel](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-desktop-last-chapters.png)
- [Mobil – oberer Bereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-mobile-overview.png)
- [Mobil – mittlerer Seitenbereich](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-mobile-middle-chapters.png)
- [Mobil – letzte Kapitel](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/kor-21.3-2026-12-21/guide-mobile-last-chapters.png)

## Offene Punkte

- Persönliche visuelle Freigabe steht aus.
- Der unabhängige QA-Sub-Agent konnte wegen der URL-Policy keine eigene Browsermessung abschließen; die technische Browserprüfung wurde lokal durch den Master-Agenten durchgeführt.
- Etappe C wurde nicht begonnen.
