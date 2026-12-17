# Dicekeeper – Phase 7.8 Login und Registrierung

Stand: 2026-12-17  
Status: `REVIEW`

## Umfang

Die Authentifizierung wurde vorgezogen, damit die lokale Anmeldung und Registrierung vor der Dashboard-Überarbeitung belastbar funktionieren. Die Landing-Freigabe Phase 7.1, vorhandene Navigation, Auth-Architektur, API-Verträge und Spiellogik wurden nicht verändert.

## Implementierte Korrekturen

- Interne Route `/#/login`: Fantasy-Komposition aus Holz, Pergament, Wappen, Gold, Burgunder und freigegebenen Schriftfamilien.
- Bestehende Login-ID `loginBtn`, Statusfläche und Keycloak-Weiterleitung erhalten.
- Keycloak-Theme: offizielles Drachenwappen statt D20-Platzhalter, statischer Drache mit reserviertem Layoutslot, hellere Tageshintergrundillustration und kompaktere responsive Auth-Karte.
- Dialograhmen: Ecken und Kanten werden nicht mehr als wiederholte Kacheln gerendert; Text und Maskottchen bleiben innerhalb eigener Flächen.
- Registrierungslink ist bei aktivierter Realm-Registrierung exakt `Noch kein Konto? Jetzt registrieren`.
- Keine Produktionsrealm- oder Backendänderung.

## Direkter Mockup-Abgleich

Verbindliche Referenz: [Mockup 07 – Login](../../mockup/07-login.png).

| Kriterium | Mockup | Lokaler Nachweis | Ergebnis |
|---|---|---|---|
| Fantasy-Atmosphäre | Tor-/Burgszene, warme Gold-/Pergamentflächen | lokale Login- und Keycloak-Screenshots | PASS, Komposition als responsive Split-Ansicht umgesetzt |
| Typografie | dekorative Titel, gut lesbarer Fließtext | Interne Login-Ansicht: `document.fonts` nach Laden bestätigt Cinzel Decorative, Almendra, Alegreya. Keycloak: dieselben Familien im CSS-Vertrag, lokale Fallbacks wegen des verbindlichen No-External-Resources-Validators | REVIEW |
| Wappen/Maskottchen | Drachenmotiv | offizielles Wappen und statischer Drache | PASS |
| Auth-Funktion | Login, Fehler, Registrierung | lokaler Playwright-Lauf | PASS |
| Ornamentrahmen | goldener, nicht überlappender Rahmen | Keycloak Desktop/Tablet/Smartphone | PASS, verbleibende Asset-Transparenzen sind dekorativ |
| Responsive Verhalten | zentrale Karte | drei Viewports | PASS |

Die Referenz nutzt eine zentrale Einzelkarte; der geprüfte Implementierungsstand nutzt wegen der bestehenden Auth-Informationsarchitektur eine zweigeteilte Ansicht. Diese Abweichung ist funktional neutral und bleibt bis zur persönlichen visuellen Freigabe auf `REVIEW`.

## Tatsächlich ausgeführte Tests

Ausgeführt:

```text
npm run verify:local-login-registration
```

Ergebnis des Browserlaufs:

- interne Loginseite: PASS
- Keycloak-Loginseite: PASS
- exakter deutscher Registrierungslink: PASS
- Registrierungsformular und Testregistrierung: PASS; Testkonto anschließend per lokalem Admin-API-Aufruf bereinigt
- absichtlich falsches Passwort mit sichtbarer Fehlermeldung: PASS
- gültiger Login, `/api/auth/me` und Dashboard `/campaigns`: PASS
- Logout: PASS
- interne Schriftprüfung nach `document.fonts.ready`: PASS; Keycloak-Schriftfamilien und Fallback-Verhalten: PASS, exakte lokale Fontdateien fehlen noch
- Tablet- und Smartphone-Ansichten ohne horizontalen Überlauf: 4/4 PASS
- Pageerrors: 0
- HTTP-Fehler ab Status 500: 0

Produktions-Keycloak und Produktionsregistrierung wurden nicht angerührt.

## Screenshots

Alle Nachweise liegen unter [`reports/screenshots/phase-7-8-login-2026-12-17/`](screenshots/phase-7-8-login-2026-12-17/):

- `internal-login-desktop.png`, `internal-login-tablet.png`, `internal-login-smartphone.png`
- `keycloak-login-desktop.png`, `keycloak-login-tablet.png`, `keycloak-login-smartphone.png`
- `keycloak-login-invalid-credentials.png`
- `keycloak-registration-desktop.png`
- `dashboard-after-login-desktop.png`

## Offene Freigaben

- Persönliche visuelle Freigabe für Login/Registrierung: `REVIEW`.
- Agent 07 und Agent 08: `REVIEW`; kein voreiliges `APPROVED`.
- Produktionsrealm-Registrierungspolitik und autorisierte Live-Theme-Veröffentlichung: offen.
- Exakte lokale Fontdateien für den Keycloak-Theme-Render: offen (`B-16`).
- Phase 7.2 Dashboard: weiterhin gesperrt, bis die persönliche visuelle Prüfung beauftragt und durchgeführt wurde.
