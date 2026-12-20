# Phase 9.4.1 – Visuelles Korrekturpaket

Stand: 2026-12-20
Status: `REVIEW` – keine persönliche Designfreigabe erteilt.

## Umfang

| Korrektur | Umsetzung | Status |
|---|---|---|
| KOR-01 Öffentlicher Abenteuerführer | Vorhandene Paket-G-Icons, sichtbare deutsche Linklabels, ruhige Bibliotheks-/Pergamentflächen, burgunderrote Status- und Aktionsfarben, aktive Kapitelmarkierung | `REVIEW` |
| KOR-02 Landing Hero | Scroll-Indikator im Hero-Fluss, mindestens 24 px Abstand, flexible `svh`-Höhe unterhalb der Navigation und klickbarer Sprung zur Folgesektion | `REVIEW` |
| KOR-03 Keycloak | Footertext und Rücksprung getrennt, einzelner „Zurück zu Dicekeeper“-Button, freigegebener CSS-Doppelrahmen mit transparenter Dekoration, responsive Innenabstände | `REVIEW` |
| KOR-04 Kampagnenübersicht | Ruhige Pergamentkarten, sichtbare Public-/Private-Badges, burgunderrote Löschaktion, einheitliche Karten-/News-Flächen und statischer Drache | `REVIEW` |

Bereits persönlich freigegebene Ansichten wurden nicht grundlegend neu gestaltet. Es wurden keine API-, Backend-, Spiel- oder Authentifizierungsverträge geändert.

## Geänderte technische Bereiche

- `src/main/resources/META-INF/resources/app/views/GuideView.js`
- `src/main/resources/META-INF/resources/app/views/CampaignsView.js`
- `src/main/resources/META-INF/resources/app/style.css` (scoped Phase-9.4.1-Block)
- `keycloak/themes/dicekeeper-email/login/template.ftl`
- `keycloak/themes/dicekeeper-email/login/messages/messages*.properties`
- `keycloak/themes/dicekeeper-email/login/resources/css/dicekeeper-login.css`
- `scripts/capture-phase-9-4-1-evidence.mjs`
- `scripts/verify-local-login-registration.mjs` (Cookie-/JSON-Prüfung für belastbare lokale Auth-Nachweise)

## Tatsächlich ausgeführte Nachweise

### JavaScript und Codehygiene

- `npm run test:js` über WSL: **18 Testdateien, 102 Tests bestanden**.
- `git diff --check`: bestanden.
- Die Windows-Ausführung aus dem UNC-Arbeitsverzeichnis ist nicht aussagekräftig, weil `CMD.EXE` UNC-Pfade nicht als Arbeitsverzeichnis unterstützt; der identische Test wurde deshalb im WSL-Projektpfad ausgeführt.

### Browser-/Responsive-Nachweis

`capture-phase-9-4-1-evidence.mjs` erzeugte für Guide und Kampagnenübersicht je sechs echte Browser-Screenshots bei 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 und 320×720.

- 12/12 Layoutnachweise mit `mainCount = 1`.
- 12/12 ohne horizontalen Überlauf.
- Guide: 18 sichtbare Paket-G-Icons pro Viewport.
- Die Dashboardbilder wurden mit einer verifizierten Keycloak-Sitzung erzeugt; `/api/auth/me` musste tatsächlich `application/json` liefern. HTML-Login-Fallbacks werden vom Script nun nicht mehr als Erfolg akzeptiert.

Nachweise: [`phase-9-4-1-app-2026-12-20`](screenshots/phase-9-4-1-app-2026-12-20/).

### Lokale Authentifizierung und Keycloak

Tatsächlich ausgeführt: interne Loginseite und Keycloak-Login, absichtlich ungültige Zugangsdaten, gültiger Login bis `http://localhost:8080/#/campaigns`, `/api/auth/me` mit HTTP 200 und JSON-Inhalt, Registrierung mit anschließendem Bereinigen des erzeugten Testkontos, Logout und abgelaufene Sitzung, Desktop-/Laptop-/Tablet-/Smartphone-Overflow-Prüfung, tatsächliche Font-Prüfung sowie Normal/Hover/Active/Focus/Reduced Motion des Registrierungsbuttons.

Ergebnis: Login-/Registrierungs- und Button-Verträge bestanden. Der Browser meldete bei den absichtlich getesteten falschen bzw. abgelaufenen Auth-Zuständen erwartete HTTP-400-/499-Signale; diese wurden nicht als fehlerfreie Produktivrequests gezählt.

Nachweise: [`phase-9-4-1-keycloak-2026-12-20`](screenshots/phase-9-4-1-keycloak-2026-12-20/).

### Laufende Dienste

- Quarkus/Frontend/SSE: `http://localhost:8080/` – Healthcheck HTTP 200
- Keycloak/OIDC: `http://localhost:8180/` – Discovery HTTP 200
- PostgreSQL: lokaler Container `postgres`, healthy
- Keycloak: lokaler Container `dicekeeper-local-keycloak`, running

## Review-Galerie und Vorher-Nachher-Material

- Zentrale Phase-9.4.1-Galerie: [`phase-9-4-1-visual-review.html`](phase-9-4-1-visual-review.html)
- Landing-Nachweise: [`phase-9-4-1-landing-2026-12-20`](screenshots/phase-9-4-1-landing-2026-12-20/)
- App-Nachweise: [`phase-9-4-1-app-2026-12-20`](screenshots/phase-9-4-1-app-2026-12-20/)
- Keycloak-Nachweise: [`phase-9-4-1-keycloak-2026-12-20`](screenshots/phase-9-4-1-keycloak-2026-12-20/)
- Historische Vorher-/Baseline-Screenshots bleiben unter `reports/screenshots/phase-7-full-baseline-2026-12-18/` unverändert.

## Offene Gates

- Persönliche visuelle Abnahme für KOR-01 bis KOR-04 steht aus; alle vier bleiben `REVIEW`.
- Manueller Screenreader-Test mit NVDA wurde nicht ausgeführt; der vorhandene Chromium-/DOM-/axe-Nachweis ersetzt ihn nicht.
- Live-Keycloak-, produktive OIDC-/SSE-/Multiplayer- und Deployment-Abnahme bleibt extern beziehungsweise autorisierungspflichtig.
- Unabhängige Dirty-Worktree-Änderungen wurden nicht überschrieben und nicht in diesen Nachweis einbezogen.
