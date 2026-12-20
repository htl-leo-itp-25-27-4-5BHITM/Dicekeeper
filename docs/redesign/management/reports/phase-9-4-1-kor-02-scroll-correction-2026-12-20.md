# Phase 9.4.1 – KOR-02 Scroll-Indikator-Korrektur

Stand: 2026-12-20
Status: `REVIEW` – persönliche Freigabe steht aus.

## Ursache

Die vorherige KOR-02-Regel hatte eine geringere CSS-Spezifität als die vorhandenen `body.landing-page .lp-hero`-Regeln. Dadurch wurde die flexible Hero-Mindesthöhe bei kurzen Viewports nicht zuverlässig angewendet. Zusätzlich war der Pfeil als nicht interaktives `div` gerendert.

## Korrektur

- Hero-Höhe wird mit einer priorisierten, flexiblen Regel `max(calc(100svh - var(--lp-nav-height)), 42rem)` berechnet.
- Die tatsächliche Navigationshöhe wird als scoped Variable für Desktop und mobile Viewports gesetzt.
- Der Scroll-Indikator bleibt als reguläres Flex-Kindelement im Dokumentfluss.
- Zwischen Buttongruppe und Pfeil liegen mindestens 24 px; der Layoutfluss reserviert 32 px am unteren Rand, damit die bestehende Bounce-Animation den sichtbaren Pfeil nicht in den Rand verschiebt.
- Der Pfeil ist jetzt ein zugänglicher 44×44-px-Button mit sichtbarem Fokuszustand und `aria-label`.
- Ein Klick scrollt zur direkt folgenden Inhaltssektion; bei Reduced Motion wird sofort statt animiert gescrollt.
- Keine absolute Positionierung, kein `z-index`-Workaround und keine feste Höhe pro Bildschirmauflösung wurden eingeführt.

## Browsernachweis

`scripts/verify-landing-scroll-flow.mjs` prüft echte Browserlayouts bei 1440×900, 1366×768, 1440×900 bei 125 % Zoom, 768×600, 768×600 bei 125 % Zoom, 390×844 und 390×844 bei 125 % Zoom.

Ergebnis: **7/7 bestanden**.

- Scroll-Position: `static`
- kleinster Abstand Buttongruppe → Pfeil: 28,99 px
- kleinster sichtbarer Abstand Pfeil → Hero-Rand: 26,05 px
- nächste Sektion beginnt exakt am Hero-Ende, ohne Überlagerung
- alle 7 Klicktests fokussieren den Button und scrollen die nächste Sektion an den oberen Viewportrand
- alle 7 Layouts ohne horizontalen Überlauf

Screenshots und Manifest: [`phase-9-4-1-landing-scroll-2026-12-20`](screenshots/phase-9-4-1-landing-scroll-2026-12-20/).

## Abgrenzung

Die bestehende Landing-Gestaltung, Hintergrundillustration, Titelbanner, Maskottchen, Buttons und Navigation wurden nicht grundlegend verändert. KOR-02 bleibt bis zur persönlichen visuellen Prüfung auf `REVIEW`.
