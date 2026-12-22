# Etappe D – KOR-23 Mockup-Follow-up

Status: **REVIEW**
Datum: 2026-12-21
Branch: `codex/redesign/integration`

## Umfang

Der Dungeon-Master-Cockpit wurde an das freigegebene Mockup angeglichen. Die Anpassungen sind ausschließlich auf `.campaign-management-page .cockpit-page` begrenzt:

- kompakter horizontaler Kampagnenkopf mit Titel/Beschreibung links;
- Rollen-/Sichtbarkeitsbadges oben rechts;
- Spieler-, Maximal- und Statusinformationen als kompakte Inline-Information;
- Aktionen rechts unterhalb der Statuszeile;
- Story-/Spielerbereich im Desktop-Layout mit 60:40-Verhältnis und 24px Abstand;
- Kartenbereich mit linksbündigem Titel und rechtsbündigen Kartensteuerungen;
- goldene Eckornamente an Story-, Spieler- und Kartenbox;
- responsive Stapelung und Umbruch für Tablet/Mobile.

Funktionalität, Daten, Rollen, Berechtigungen, Hintergrundbild und gemeinsame Navigation blieben unverändert.

## Agenten

- Master-Agent: GPT-5.6 Luna Medium (Koordination und Review)
- Implementierungs-Sub-Agent: Jason, GPT-5.6 Luna Low
- QA-Sub-Agent: Euclid, GPT-5.6 Luna Low

## Geänderte Artefakte

- `src/main/resources/META-INF/resources/app/style.css`
- dieser Bericht
- Screenshot-Nachweise unter `screenshots/KOR-23-mockup-followup-2026-12-21/`

## Nachweise

- [Vorher – Etappe-D-Cockpit](screenshots/KOR-23.1-23.10-2026-12-21/after-desktop.png)
- [Nachher – Desktop 1366px](screenshots/KOR-23-mockup-followup-2026-12-21/after-desktop.png)
- [Nachher – Tablet 768px](screenshots/KOR-23-mockup-followup-2026-12-21/after-tablet.png)
- [Nachher – Mobile 390px](screenshots/KOR-23-mockup-followup-2026-12-21/after-mobile.png)
- [Nachher – Punktdialog](screenshots/KOR-23-mockup-followup-2026-12-21/after-point-dialog-1366.png)

## Tests

- `node --check src/main/resources/META-INF/resources/app/views/CockpitView.js` – bestanden
- `tests/e2e/kor23-followup-visual-temp.spec.js` – 1 bestanden
- Cockpit-/Rollenregression in `tests/e2e/redesign-authenticated-routes.spec.js` – 2 bestanden
- QA-Sichtprüfung der vier Nachher-Screenshots – bestanden, kein Blocker
- `git diff --check` – bestanden

Geprüft wurden symmetrische Desktop-Ränder, die kompakte Headerhöhe, das 60:40-Layout, der 24px-Abstand, die volle Kartenbreite, die rechte Toolbar-Steuerung und fehlender horizontaler Überlauf bei 1366px, 768px und 390px.

## Offene Punkte

Die authentifizierte Live-Browserprüfung ist weiterhin separat offen, da für die lokale Anmeldung keine nutzbaren Zugangsdaten vorlagen und die Route ohne Authentifizierung zur Login-Seite umleitet. Die Nachher-Screenshots wurden mit der tatsächlichen CockpitView und deterministischen Testdaten erzeugt; es wurden keine Zugangsdaten oder Mockup-Inhalte in die Anwendung übernommen.

Etappe D bleibt daher auf **REVIEW** und wartet auf die persönliche visuelle Freigabe. Es wurde keine Etappe E begonnen.
