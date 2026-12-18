# Phase 7.3.2 – Kampagnen-Detailansicht und Bearbeitungsformular

**Stand:** 2026-12-18

**Status:** `REVIEW`

**Owner:** Agent 04 / Master-Agent
**Persönliche visuelle Freigabe:** ausstehend

## Umfang

Die Kampagnen-Detailansicht und das Bearbeitungsformular wurden innerhalb des bestehenden Route-, API- und Berechtigungsumfangs an die freigegebene Phase-7.3.1-Referenz angenähert. Die Ansicht verwendet:

- den Bibliotheks-Hintergrund und die Pergamentoberfläche,
- den geschlossenen CSS-Doppelrahmen aus Phase 7.3.1,
- unabhängig eingerückte, rein dekorative Dialog-Eckornamente,
- Safe-Areas für Formular-, Karten-, Spieler- und Aktionsinhalte,
- die vorhandenen Icons und freigegebenen Farb-/Typografie-Tokens.

Die bestehenden IDs, API-Pfade, Rollenansichten, Sichtbarkeitsschaltung, Karten-Upload/-Löschung, Spielerprüfung, Spielerentfernung, Cockpit-Navigation und Aktualisierung wurden erhalten. Die freigegebene Kampagnenerstellung und andere persönlich freigegebene Seiten wurden nicht verändert.

## Nachgewiesene Funktionalität

- Dungeon-Master-Bearbeitung: Titel, Beschreibung, private Story, maximale Spielerzahl und Sichtbarkeit.
- Sichtbarkeitsschalter mit Tastaturbedienung und synchronisiertem Status.
- Karten-Upload mit Crop-Bestätigung, Kartenlöschung und leerem Zustand.
- Spieler-/Rollenliste einschließlich Charakterstatus, Prüfung und Entfernen.
- Zurück, Löschen, Cockpit und Aktualisieren mit vorhandenen Navigationen und Verträgen.
- Spieleransicht und Nicht-beigetreten-Ansicht mit verständlichen Rollen-/Statusdarstellungen.
- Keine dokumentierten JavaScript-Seitenfehler in der gezielten Detailprüfung.

## Browser- und Codeprüfungen

| Prüfung | Ergebnis |
|---|---:|
| JavaScript/Vitest | **102/102 bestanden** |
| Gezielte Campaign-Detail-E2E | **3/3 bestanden** |
| Bestehende Redesign-E2E plus Detailregression | **17/17 bestanden** |
| View-/Capture-Syntaxprüfung | **bestanden** |
| Responsive Overflow-Matrix 320/480/768/1024/1440/1920 | **bestanden** |
| Gerenderte Visualzustände | **17 erzeugt** |

Die Detail-E2E deckt Editieren, Sichtbarkeit, Aktualisierung, Karten-Upload/-Löschung, Rollenansichten und die Overflow-Matrix ab. Die visuelle Prüfung umfasst Desktop, Tablet, Smartphone, Header/Formular/Karten-/Spieler-/Aktions-Nahaufnahmen sowie vier Rahmenecken bei 100 % und 200 %.

## Visuelle Nachweise

Alle Nachweise liegen unter [phase-7-3-2-campaign-detail-2026-12-18](screenshots/phase-7-3-2-campaign-detail-2026-12-18/).

- [Manifest mit Zuständen und Zoomverfahren](screenshots/phase-7-3-2-campaign-detail-2026-12-18/manifest.json)
- [Desktop – vollständige Ansicht](screenshots/phase-7-3-2-campaign-detail-2026-12-18/campaign-detail-desktop.png)
- [Tablet](screenshots/phase-7-3-2-campaign-detail-2026-12-18/campaign-detail-tablet.png)
- [Smartphone](screenshots/phase-7-3-2-campaign-detail-2026-12-18/campaign-detail-smartphone.png)
- [Rahmen bei 200 % CSS-Zoom](screenshots/phase-7-3-2-campaign-detail-2026-12-18/campaign-detail-frame-zoom-200.png)
- [Spielerbereich als Nahaufnahme](screenshots/phase-7-3-2-campaign-detail-2026-12-18/campaign-detail-players.png)

Die vier 100-%- und vier 200-%-Eckaufnahmen sind im Manifest und im Screenshot-Verzeichnis einzeln aufgeführt. Die letzte Smartphone-Aufnahme bestätigt, dass Rollenbadge und Spieleraktion innerhalb des Kartenrahmens angeordnet sind.

## Offene Gates

- Die persönliche visuelle Prüfung der Phase 7.3.2 steht aus; deshalb bleibt der Status `REVIEW`.
- Live-Backend-/Keycloak-/SSE-Abnahme und produktionsnahe Datenzustände sind nicht Bestandteil dieses lokalen Nachweises.
- Agent 04 und Phase 7.3 bleiben insgesamt `REVIEW`, bis die weiteren Abenteuerverwaltungs- und Journey-Gates abgeschlossen sind.

## Abgrenzung

Es wurden keine bestehenden Spielfunktionen, API-Verträge, Navigationen oder freigegebenen Landing-, Dashboard-, Login- oder Phase-7.3.1-Ansichten geändert. Unabhängige Arbeitsbaumänderungen bleiben außerhalb dieses Nachweises.
