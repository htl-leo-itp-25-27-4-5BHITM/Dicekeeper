# KOR-13.5 – Pergamentkontraste der Kampagnendetailseite

Status: **REVIEW**

## Änderung

Die untergeordneten Flächen der Kampagnendetailseite verwenden jetzt eine gemeinsame, helle Pergamentfamilie:

- Private Story und vertrauliche Notizen
- Karten-Upload, Kartenbuch und Karten-Vorschau-Rahmen
- Spielerzeilen, Dungeon-Master-Eintrag, Rollen- und Statusflächen
- Spieleransicht, Rollenbadge, Sichtbarkeitsumschalter und weitere Preview-Untercontainer

Die Ursache waren spätere Detailregeln mit `--dk-surface-chapter`, `--dk-asset-parchment-aged` sowie einer dunklen Lederfläche im Kartenrahmen. Diese werden nur innerhalb von `.campaign-detail-page #cdCard` für die Untercontainer überschrieben. Das eigentliche Kartenbild erhält weder Filter noch Bildregeländerung.

Wiederverwendet wurden `--dk-surface-panel`, `--dk-asset-parchment`, `--dk-color-dark-ink`, `--dk-color-antique-brass` und die vorhandenen goldbraunen Rahmen-Tokens.

## Agenten

- Implementierung: GPT-5.6 Luna, Low Reasoning, Agent Carver
- QA-Review: GPT-5.6 Luna, Low Reasoning, Agent Zeno
- Koordination und Browser-QA: Master-Agent GPT-5.6 Luna Medium

## Prüfung

- `node --check src/main/resources/META-INF/resources/app/views/CampaignDetailView.js`: erfolgreich.
- Lokaler Playwright-Fixture-Test: 3/3 erfolgreich.
- Dungeon-Master-, beigetretener Spieler- und nicht beigetretener Benutzeransicht geprüft.
- Story, Kartenrahmen, Spielerzeilen und vollständiger Seitenbereich geprüft.
- Kartenbildquelle blieb unverändert.
- Layout, Rollen, Berechtigungen und Funktionen wurden nicht geändert.

## Screenshot-Nachweise

Vorher-Referenzen:

- [Vorher – vollständige Detailseite](screenshots/phase-7-full-baseline-2026-12-18/campaign-detail-1440.png)
- [Vorher – KOR-13.3 DM](screenshots/KOR-13.3-2026-12-21/campaign-detail-dm-after-1440.png)

Nachher:

- [Vollständig – Dungeon Master](screenshots/KOR-13.5-2026-12-21/after-dm-detail-1366.png)
- [Private Story](screenshots/KOR-13.5-2026-12-21/after-private-story-1366.png)
- [Karten-Vorschau-Rahmen](screenshots/KOR-13.5-2026-12-21/after-map-preview-1366.png)
- [Beigetretene Spieler](screenshots/KOR-13.5-2026-12-21/after-players-1366.png)
- [Spieleransicht](screenshots/KOR-13.5-2026-12-21/after-player-detail-1366.png)
- [Nicht beigetretene Ansicht](screenshots/KOR-13.5-2026-12-21/after-not-joined-detail-1366.png)

Die direkte authentifizierte Live-Browserprüfung unter `localhost:8080` bleibt offen, da die Route im verfügbaren Browser zum Login umgeleitet wurde. Der lokale Fixture-Test rendert die echte Kampagnendetail-View und deckt die drei Rollenansichten ab.
