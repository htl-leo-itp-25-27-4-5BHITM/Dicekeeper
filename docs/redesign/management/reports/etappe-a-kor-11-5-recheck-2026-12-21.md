# Etappe A – KOR-11.5 Nachbesserung

Status: `REVIEW` – persönliche Freigabe und authentifizierte Live-Prüfung stehen aus.

## Ursache

Der deklarierte Grid-Gap von 24 px war nicht der sichtbare Abstand. Die linke Pergamentbox blieb durch `margin-inline: auto` innerhalb ihrer 812-px-Grid-Spur schmaler und wurde zentriert. Dadurch entstanden bei 1440 px 116,875 px sichtbarer Abstand.

Vorherige Messung:

- 1440×1000: Grid 1184 px; linke Box 626,25 px; Quick-Box 348 px; sichtbarer Abstand 116,875 px.
- 1920×1080: gleiche Boxbreiten; sichtbarer Abstand 116,875 px.

## Nachbesserung

- Gemeinsamer Desktop-Container: `82vw`, zentriert, `box-sizing: border-box`.
- Grid: `7fr 3fr`, sichtbarer `gap: 24px`.
- Beide direkten Pergamentboxen füllen ihre Grid-Spur; `margin: 0`, `min-width: 0`.
- Mobile bis 900 px: einspaltig, `width: 100%`, `max-width: 100%`, kein Overflow.
- Bibliothekshintergrund, Navigation, Funktionalität, Begrüßung und Kartenstil unverändert bewahrt.

## Unabhängige QA-Messung

Lokales Playwright-Fixture, nicht authentifizierter Live-Browser:

| Viewport | Gridbreite | Linke Box | Quick-Box | sichtbarer Abstand | Overflow |
|---|---:|---:|---:|---:|---|
| 1440×1000 | 1180,80 px | 809,75 px | 347,05 px | 24 px | nein |
| 1920×1080 | 1574,39 px | 1085,27 px | 465,13 px | 24 px | nein |
| 390×844 | 374 px | einspaltig | darunter | 16 px | nein |

Das Verhältnis der Desktop-Spalten beträgt jeweils rund 70:30; die gemessene Außenrandsymmetrie beträgt 0,016 px. Die Kampagnenkarte besitzt einen 4-px-Bordeauxstreifen. Die Kampagnennavigation und die Enter-Navigation zu einer Kampagne funktionieren im Fixture.

## Tests und Nachweise

- Relevante Playwright-Suite: 2/2 bestanden.
- `node --check CampaignsView.js`: bestanden.
- `git diff --check`: bestanden.
- Vollständige lokale Nachweise: [Etappe-A-Recheck-Screenshots](screenshots/etappe-a-kor-11-5-recheck-2026-12-21/)
- [Gefüllte Kampagnenübersicht](screenshots/etappe-a-kor-11-5-recheck-2026-12-21/campaigns-desktop-filled.png)

Authentifizierte Live-Prüfung bei 1280×720, 1366×768, 390×844 und Zoom 80/100 % wurde nicht durchgeführt, weil `LOCAL_TEST_PASSWORD` fehlt. Fixture-Nachweise werden nicht als persönliche Freigabe ausgegeben.

## Agenten

- Ursachenanalyse: `gpt-5.6-luna`, Reasoning `low`, read-only; tatsächliche Rects und CSS-Kaskade.
- Implementierung: `gpt-5.6-luna`, Reasoning `low`; ausschließlich scoped Kampagnen-CSS.
- Unabhängige QA: `gpt-5.6-luna`, Reasoning `low`; vollständiger Fixture-Screenshot und Rect-/Overflow-Messungen.

Etappe B bleibt geschlossen.
