# Agent 01 – Implementierungsfreigabe

## Freigabe

Agent 01 erhält hiermit die ausdrückliche Freigabe, die Implementierung des Design-Systems und der gemeinsamen UI-Komponenten zu beginnen bzw. die bereits begonnenen Änderungen kontrolliert fortzuführen.

Historischer Startstatus: `IN_PROGRESS`. Reviewstatus 2026-12-15: `APPROVED`.

## Verbindlicher Arbeitsbereich

Agent 01 ist finaler Owner für:

- `src/main/resources/META-INF/resources/app/style.css`
- `src/main/resources/META-INF/resources/app/components/toast.js`
- `src/main/resources/META-INF/resources/app/components/liveStatus.js`
- `src/main/resources/META-INF/resources/app/components/mapCanvas.js`
- `src/main/resources/META-INF/resources/app/components/mapCropModal.js`
- `src/main/resources/META-INF/resources/app/services/diceIcons.js` für Markup-/Icon-Verträge
- `src/main/resources/META-INF/resources/app/components/ui/**`

In `style.css` liegen bereits Shell-Anteile von Agent 02. Diese dürfen nicht blind entfernt werden; Agent 01 muss sie bei der Shared-CSS-Review erhalten, integrieren oder als konkreten Konflikt an den Master-Agent melden.

## Erfüllte Voraussetzungen

- Design-System-, Token-, Komponenten-, Animations-, Responsive- und Mascot-Dokumentation vorhanden.
- Paket-E-Varianten und Paket-F-Maskottchen hashgleich in den autorisierten Runtime-Pfad kopiert.
- Runtime-Pfade und Mockup-Zuordnung dokumentiert.
- Dateizuständigkeit bestätigt.

## Offene Einschränkungen

- Paket-A-Originalarchiv fehlt weiterhin.
- Semantische SVG-Symbolsätze fehlen weiterhin; bis dahin müssen zugängliche Text-/HTML-Fallbacks bestehen bleiben.
- Arbeitskopie ist nicht sauber. Keine destruktiven Git-Befehle, kein Stash und kein Überschreiben fremder Änderungen.

## Nicht erlaubt

- Änderungen an `index.html`, `router.js`, `main.js` oder `header.js` außer nach Master-Entscheidung.
- Änderungen an Views, Backend, APIs, Auth-, SSE-, Snapshot- oder Spiellogik.
- Neue Produktfunktionen aus Mockups, Assets oder OpenSpec-Changes ableiten.
- Agent-02-Änderungen in `style.css` ohne Review entfernen.

## Mindestübergabe

Vor einer Freigabe nach `REVIEW` muss Agent 01 liefern:

1. aktualisierten Handover-Bericht nach `HANDOVER_TEMPLATE.md`;
2. `git diff --name-only` gegen diesen Scope;
3. `node --check` für alle geänderten JavaScript-Dateien;
4. `git diff --check`;
5. Unit-/Contract-Test-Ergebnis oder reproduzierbare Blocker;
6. dokumentierte Prüfung von Fokus, Live-Status, Dialogen, Reduced Motion, 44-px-Zielen und 320-px-Reflow.

`APPROVED` darf erst nach erfolgreicher Prüfung durch Master-Agent/Agent 08 gesetzt werden.

## Review-Ergebnis 2026-12-15

Agent 01 wurde nach erfolgreicher Prüfung durch den Master-Agent auf `APPROVED` gesetzt. Nachweise: 93/93 Vitest-Tests, 1/1 Browser-Smoke, 12/12 Browser-E2E, `node --check` für die betroffenen Shared-JavaScript-Dateien, `git diff --check`, Responsive-Matrix 320/480/768/1024/1440/1920 ohne Überlauf, keine sichtbaren interaktiven Ziele unter 44 px und Reduced-Motion-Prüfung ohne laufende Animationen. Der zuvor gefundene 36-px-Compact-Button wurde auf das verbindliche 44-px-Touchziel korrigiert.

## QA-Nachtrag 2026-12-15

Die nachgelagerte QA-Prüfung hatte P1-Funde an MapCrop/MapCanvas gemeldet. Diese wurden innerhalb der Agent-01-Dateihoheit behoben: Dialog-Fokusfalle mit Escape und Fokus-Rückgabe, Tastaturbedienung für Crop/Map, semantische Canvas-Attribute, 44-px-Ziele für Crop-Aktionen/Slider, 320-px-Box-Sizing, dekorativer Mascot-Alt-Fallback und Reduced-Motion-Toast-Regel. Der gezielte Nachweis umfasst drei zusätzliche Tests; die Gesamtregression ist grün.

