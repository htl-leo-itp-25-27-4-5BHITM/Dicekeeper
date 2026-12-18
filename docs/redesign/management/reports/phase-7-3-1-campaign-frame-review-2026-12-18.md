# Dicekeeper – Phase 7.3.1 Formularrahmen Visual Review

Stand: 2026-12-18
Status: `REVIEW`

## Umfang

Der äußere Rahmen der Kampagnenerstellung `/#/campaign/new` wurde gezielt korrigiert. Die Kampagnenbearbeitung nutzt weiterhin dieselbe visuelle Formularfamilie. Landing, Dashboard, Login, APIs, Backend, Berechtigungen und Spiellogik wurden nicht verändert.

## Rahmenkorrektur

- Die vier vorhandenen Panel-Eckornamente werden als feste CSS-Ecken gerendert und nicht verzerrt.
- Horizontale und vertikale Kanten werden als nicht wiederholte, exakt zwischen den Ecken eingepasste Bildflächen verwendet.
- Die bisher sichtbaren separaten Edge-/Corner-Elemente der Kampagnenerstellung werden für diese Ansicht ausgeblendet; dadurch entstehen keine doppelten Übergänge oder rechteckigen Hintergrundreste.
- Eine kontinuierliche innere Goldlinie ergänzt die ornamentale Kante zu einem hochwertigen Doppelrahmen.
- Die Rahmenkomposition ist technisch an den freigegebenen Keycloak-Formularrahmen angelehnt, bleibt aber vollständig auf `.campaign-create-card` scoped.
- Der geschützte Inhaltsbereich berücksichtigt die Ornamentgröße dynamisch horizontal und vertikal; insbesondere der untere Innenabstand verhindert Überdeckungen durch die unteren Ecken.
- Inhaltsabstände, Textpositionen, Felder, Buttons und Animationen wurden nicht verändert.

## Wiederverwendbarkeit

Das Keycloak-Muster ist als CSS-Nine-Slice-Vertrag wiederverwendbar: vier feste Ecken plus vier zwischen den Ecken eingepasste Kanten. Für diese Phase bleibt die Anwendung bewusst scoped auf die Kampagnenerstellung, damit bereits freigegebene Seiten nicht unbeabsichtigt verändert werden. Eine spätere gemeinsame Frame-Komponente kann denselben Vertrag übernehmen.

## Tatsächlich ausgeführte Nachweise

```text
npm run test:js
node --check src/main/resources/META-INF/resources/app/views/CampaignCreateView.js
node node_modules/@playwright/test/cli.js test tests/e2e/redesign-campaign-create.spec.js tests/e2e/redesign-authenticated-routes.spec.js tests/e2e/redesign-pages.spec.js
CAMPAIGN_CREATE_VISUAL_OUTPUT=docs/redesign/management/reports/screenshots/phase-7-3-campaign-create-2026-12-18 node scripts/capture-campaign-create-visual-evidence.mjs
git diff --check
```

Ergebnisse:

- JavaScript: 18/18 Testdateien, 102/102 Tests bestanden.
- Browser: 14/14 Tests bestanden.
- Visual Capture: 13 Zustände erfolgreich erzeugt, einschließlich vier vergrößerter Eckaufnahmen.
- Viewports: Desktop 1440 px, Tablet 768 px und Smartphone 390 px sowie die vergrößerten Rahmen-/Zustandsnachweise.
- Keine API-, Backend- oder Produktionsdatenänderung.

## Screenshots

Nachweise liegen unter [`phase-7-3-campaign-create-2026-12-18`](screenshots/phase-7-3-campaign-create-2026-12-18/):

- [`campaign-create-desktop.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-desktop.png)
- [`campaign-create-frame-corner-top-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-top-left.png)
- [`campaign-create-frame-corner-top-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-top-right.png)
- [`campaign-create-frame-corner-bottom-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-bottom-left.png)
- [`campaign-create-frame-corner-bottom-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-bottom-right.png)
- [`campaign-create-upper.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-upper.png)
- [`campaign-create-map-upload-empty.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-map-upload-empty.png)
- [`campaign-create-filled-map.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-filled-map.png)
- [`campaign-create-visibility-public.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-visibility-public.png)
- [`campaign-create-visibility-private.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-visibility-private.png)
- [`campaign-create-validation-error.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-validation-error.png)
- [`campaign-create-tablet.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-tablet.png)
- [`campaign-create-smartphone.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-smartphone.png)
- [`manifest.json`](screenshots/phase-7-3-campaign-create-2026-12-18/manifest.json)

## Abnahmestatus

- Technischer Rahmen: `REVIEW`.
- Phase 7.3.1 persönliche visuelle Freigabe: `REVIEW`.
- Agent 04 und Phase 7.3 bleiben insgesamt `REVIEW`.
- Persönliche Freigabe ist noch erforderlich; weitere grundlegende Abenteuerverwaltungsänderungen starten nicht automatisch.
