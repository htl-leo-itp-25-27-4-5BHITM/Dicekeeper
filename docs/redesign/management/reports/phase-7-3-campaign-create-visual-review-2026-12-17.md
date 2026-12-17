# Dicekeeper – Phase 7.3 Kampagnenerstellung Visual Review

Stand: 2026-12-17
Status: `REVIEW`

## Umfang

Die Route `/#/campaign/new` wurde innerhalb des bestehenden Agent-04-Scopes visuell an Mockup 03, die freigegebenen Dashboard-/Landing-/Login-Flächen und die verbindlichen Design-Tokens angenähert. Die Bearbeitungsroute `/#/campaign/:id/edit` nutzt weiterhin dieselben Feld- und Sichtbarkeitsverträge; die gemeinsamen Formularregeln wurden dort ebenfalls berücksichtigt.

Unverändert bleiben bestehende IDs, Routerpfade, Kampagnen-API, Validierungen, Draft-Speicherung, Kartenbeschränkung, Crop-Dialog, Public-/Private-Logik, Berechtigungen und Navigationsfunktionen.

## Umgesetzte Korrekturen

- Dominante Holzfläche durch die vorhandene warme Bibliotheksillustration `library-cozy.webp` mit dezenter Lesbarkeitsabdunkelung ersetzt.
- Zentrale Formularfläche als helles Pergamentpanel mit durchgehendem Goldrahmen, Nine-Slice-Eckornamenten, Innenrahmen und weichem Tiefenschatten umgesetzt.
- Seitentitel mit vorhandenem Buchstapel-Asset, Almendra-Typografie und goldenem Divider strukturiert.
- Titel, maximale Spieleranzahl, Beschreibung und private Story auf helle Pergamentfelder mit dunkelbrauner Schrift, Fokus-Ring, Hover- und Fehlerzuständen umgestellt.
- Private Story als vertraulicher DM-Bereich mit vorhandenem Schildsymbol und klar lesbarem Sichtbarkeitshinweis gestaltet.
- Karten-Upload mit vorhandenem Karten-Icon, eindeutigem Pluszeichen, Gold-Dashrahmen, Kartenanzahl und gefülltem Preview-Zustand gestaltet.
- Public-/Private-Schalter auf burgunderroten aktiven Zustand, Pergamentzustand, vorhandene Gruppen-/Schildsymbole und sichtbare Fokuszustände umgestellt; die bestehende Statuslogik bleibt erhalten.
- Speichern und Abbrechen verwenden die freigegebenen burgunderroten bzw. hellen Button-Zustände ohne springende oder skalierende Bewegung.
- Fehlende Pflichtfeldmeldung fokussiert das Titelfeld nach der Validierung für bessere Tastatur- und Screenreader-Nutzung.
- Mobile Darstellung stapelt Titel und maximale Spieleranzahl, ordnet Aktionen untereinander an und bleibt ohne horizontalen Überlauf.

## Tatsächlich ausgeführte Nachweise

```text
node --check src/main/resources/META-INF/resources/app/views/CampaignCreateView.js
node --check scripts/capture-campaign-create-visual-evidence.mjs
npm run test:js
node node_modules/@playwright/test/cli.js test tests/e2e/redesign-campaign-create.spec.js
node node_modules/@playwright/test/cli.js test tests/e2e/redesign-campaign-create.spec.js tests/e2e/redesign-authenticated-routes.spec.js tests/e2e/redesign-pages.spec.js
node scripts/capture-campaign-create-visual-evidence.mjs
```

Ergebnisse:

- JavaScript: 18/18 Testdateien, 102/102 Tests bestanden.
- Gezielter Phase-7.3-Browserlauf: 2/2 Tests bestanden.
- Bestehende Redesign-Routen einschließlich Kampagnenerstellung und Bearbeitung: 14/14 Tests bestanden.
- Visual-Nachweis: 9 Zustände wurden erfolgreich erzeugt; Desktop, Tablet, Smartphone, Leerzustand, gefülltes Kartenbuch, Public/Private und Validierungsfehler sind enthalten.
- Responsive-Überlaufprüfung: 320, 480, 768, 1024, 1440 und 1920 px bestanden.
- Karten-Upload wurde mit einer lokalen vorhandenen Bibliotheksgrafik als isolierte Testdatei durch Crop-Dialog und Preview geführt.
- Es wurden keine Produktions- oder Backenddaten verändert.

## Screenshots

Nachweise liegen unter [`phase-7-3-campaign-create-2026-12-17`](screenshots/phase-7-3-campaign-create-2026-12-17/):

- [`campaign-create-desktop.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-desktop.png)
- [`campaign-create-upper.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-upper.png)
- [`campaign-create-map-upload-empty.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-map-upload-empty.png)
- [`campaign-create-filled-map.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-filled-map.png)
- [`campaign-create-visibility-public.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-visibility-public.png)
- [`campaign-create-visibility-private.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-visibility-private.png)
- [`campaign-create-validation-error.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-validation-error.png)
- [`campaign-create-tablet.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-tablet.png)
- [`campaign-create-smartphone.png`](screenshots/phase-7-3-campaign-create-2026-12-17/campaign-create-smartphone.png)
- [`manifest.json`](screenshots/phase-7-3-campaign-create-2026-12-17/manifest.json)

## Abnahmestatus

- Technische Kampagnenerstellung: `REVIEW`.
- Agent 04: weiterhin `REVIEW`; Journey-/Visual-QA und persönliche Sichtprüfung der Abenteuerverwaltung sind offen.
- Phase 7.3 persönliche visuelle Freigabe: `REVIEW`.
- Freigegebene Landing-, Dashboard- und Login-Gestaltung: unverändert.
- API-, Backend-, Berechtigungs- und Spiellogik: unverändert.
