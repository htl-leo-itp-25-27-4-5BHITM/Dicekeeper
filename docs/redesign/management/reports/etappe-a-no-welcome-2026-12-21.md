# Kampagnenübersicht – Begrüßungsbereich entfernt

Status: `APPROVED` bleibt bestehen; gezielte Nachkorrektur dokumentiert.

## Änderung

Der gesamte Begrüßungsbereich oberhalb des Kampagnen-Grids wurde entfernt:

- Begrüßungsüberschrift
- kleine Drachenillustration
- Trennornament
- Begrüßungscontainer einschließlich eigener Margins und Paddings

Es wurde keine neue Begrüßung, kein Banner und keine zusätzliche Überschrift eingeführt.

Unverändert bleiben Gridbreite, 70:30-Spalten, 24-px-Abstand, Zentrierung, Pergamentflächen, Rahmen, Eckornamente, Kampagnenkarten, Bordeauxstreifen, Hintergrund, Navigation, Buttons und Schriftfamilien.

## Browserprüfung

- Fixture-Screenshot: [Kampagnenübersicht ohne Begrüßung](screenshots/etappe-a-no-welcome-2026-12-21/campaigns-desktop-filled.png)
- Playwright responsive Dashboard: 1/1 bestanden.
- Die DOM-Prüfung bestätigt, dass `.campaigns-welcome` nicht mehr existiert und `.campaigns-dashboard-grid` direkt gerendert wird.
- Der unabhängige Landing-Testfehler `#lpThemeToggle` bleibt außerhalb dieses Scopes bestehen.

Etappe B bleibt `REVIEW`; Etappe C wurde nicht begonnen.
