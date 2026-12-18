# Dicekeeper – Phase 7.3.1 Formularrahmen Visual Review

Stand: 2026-12-18
Status: `APPROVED`

## Umfang

Der äußere Rahmen der Kampagnenerstellung `/#/campaign/new` wurde gezielt korrigiert. Die Kampagnenbearbeitung nutzt weiterhin dieselbe visuelle Formularfamilie. Landing, Dashboard, Login, APIs, Backend, Berechtigungen und Spiellogik wurden nicht verändert.

## Rahmenkorrektur

- Die frühere `dk-frame`-Konstruktion mit vier Kanten- und Panel-Eckgrafiken wurde aus dem Campaign-Create-Markup entfernt.
- Ein durchgehender CSS-Doppelrahmen (`3px double`) schließt alle vier Seiten selbstständig; keine Grafik bildet eine Rahmenlinie oder verbindet zwei Rahmenabschnitte.
- Die vier separaten Dialog-Eckornamente werden lediglich als dekorative, eingerückte Grafiken innerhalb des Rahmens gerendert und berühren die CSS-Rahmenlinien nicht.
- Die dynamische Inhalts-Safe-Area verhindert Überlappungen; der untere Innenabstand wurde gegenüber dem vorherigen Versuch reduziert.
- Die Rahmenkomposition ist technisch an den freigegebenen Keycloak-Formularrahmen angelehnt, bleibt aber vollständig auf `.campaign-create-card` scoped.
- Der geschützte Inhaltsbereich berücksichtigt die Ornamentgröße dynamisch horizontal und vertikal; insbesondere der untere Innenabstand verhindert Überdeckungen durch die unteren Ecken.
- Inhaltsabstände, Textpositionen, Felder, Buttons und Animationen wurden nicht verändert.

## Wiederverwendbarkeit

Die technische Lösung ist als wiederverwendbarer Vertrag für Formulare geeignet: kontinuierlicher CSS-Doppelrahmen plus vier unabhängig positionierte Dekorornamente und eine dynamische Inhalts-Safe-Area. Für diese Phase bleibt die Anwendung bewusst auf `.campaign-create-card` scoped, damit bereits freigegebene Seiten nicht unbeabsichtigt verändert werden. Eine spätere gemeinsame Frame-Komponente kann denselben Vertrag übernehmen.

## Tatsächlich ausgeführte Nachweise

```text
npm run test:js
node --check src/main/resources/META-INF/resources/app/views/CampaignCreateView.js
node --check scripts/capture-campaign-create-visual-evidence.mjs
node node_modules/@playwright/test/cli.js test tests/e2e/redesign-campaign-create.spec.js tests/e2e/redesign-authenticated-routes.spec.js tests/e2e/redesign-pages.spec.js
CAMPAIGN_CREATE_VISUAL_OUTPUT=docs/redesign/management/reports/screenshots/phase-7-3-campaign-create-2026-12-18 node scripts/capture-campaign-create-visual-evidence.mjs
git diff --check
```

Ergebnisse:

- JavaScript: 18/18 Testdateien, 102/102 Tests bestanden.
- Browser: 14/14 Tests bestanden.
- Visual Capture: 19 Zustände erfolgreich erzeugt, einschließlich vier Eckaufnahmen bei 100 % und vier Eckaufnahmen bei 200 %.
- Viewports: Desktop 1440 px, Tablet 768 px und Smartphone 390 px sowie vollständige Rahmenansichten bei 100 % und 200 % gerenderter Browser-Zoomdarstellung.
- Visuelle Prüfung: Alle acht Eckaufnahmen wurden tatsächlich gerendert und geprüft; die CSS-Rahmenlinien bleiben an allen vier Ecken geschlossen, während die Ornamente separat innerhalb des Rahmens liegen.
- Keine API-, Backend- oder Produktionsdatenänderung.

## Screenshots

Nachweise liegen unter [`phase-7-3-campaign-create-2026-12-18`](screenshots/phase-7-3-campaign-create-2026-12-18/):

- [`campaign-create-desktop.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-desktop.png)
- [`campaign-create-frame-zoom-100.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-zoom-100.png)
- [`campaign-create-frame-corner-100-top-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-100-top-left.png)
- [`campaign-create-frame-corner-100-top-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-100-top-right.png)
- [`campaign-create-frame-corner-100-bottom-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-100-bottom-left.png)
- [`campaign-create-frame-corner-100-bottom-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-100-bottom-right.png)
- [`campaign-create-frame-zoom-200.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-zoom-200.png)
- [`campaign-create-frame-corner-200-top-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-200-top-left.png)
- [`campaign-create-frame-corner-200-top-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-200-top-right.png)
- [`campaign-create-frame-corner-200-bottom-left.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-200-bottom-left.png)
- [`campaign-create-frame-corner-200-bottom-right.png`](screenshots/phase-7-3-campaign-create-2026-12-18/campaign-create-frame-corner-200-bottom-right.png)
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

- Technischer Rahmen: `APPROVED`.
- Phase 7.3.1 persönliche visuelle Freigabe: `APPROVED` am 2026-12-18.
- Agent 04 und Phase 7.3 bleiben insgesamt `REVIEW`.
- Die CSS-Doppelrahmen-/Safe-Area-Lösung ist verbindliche Referenz für vergleichbare zukünftige Formulare.
- Phase 7.3.2 Kampagnen-Detailansicht ist als nächster Abschnitt vorgemerkt; grundlegende Designänderungen starten erst nach persönlicher visueller Prüfung.
