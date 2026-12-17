# Dicekeeper – Phase 7.8 Login und Registrierung

Stand: 2026-12-17  
Status: `REVIEW`

## Umfang

Die Authentifizierung wurde vorgezogen, damit die lokale Anmeldung und Registrierung vor der Dashboard-Überarbeitung belastbar funktionieren. Die Landing-Freigabe Phase 7.1, vorhandene Navigation, Auth-Architektur, API-Verträge und Spiellogik wurden nicht verändert.

Die zweite persönliche Sichtprüfung gibt die interne Loginseite frei. Die Keycloak-Anmeldeseite wurde anschließend ebenfalls persönlich visuell freigegeben; die technische Gesamtfreigabe des vollständigen Themes bleibt wegen der unten dokumentierten offenen Gates auf `REVIEW`.

Finaler CTA-Nachtrag: Der Registrierungsbutton verwendet in Normal-, Hover-, Active- und Fokuszustand ausschließlich helle Pergamentflächen, dunkelbraune Schrift und einen goldenen Rahmen. Globale Keycloak-Styles sowie `::before`-/`::after`-Pseudoelemente werden für diesen Link ausdrücklich neutralisiert.

## Implementierte Korrekturen

- Interne Route `/#/login`: Fantasy-Komposition aus Holz, Pergament, Wappen, Gold, Burgunder und freigegebenen Schriftfamilien.
- Bestehende Login-ID `loginBtn`, Statusfläche und Keycloak-Weiterleitung erhalten.
- Keycloak-Theme: offizielles Drachenwappen statt D20-Platzhalter, statischer Drache mit reserviertem Layoutslot, hellere Tageshintergrundillustration und kompaktere responsive Auth-Karte.
- Dialograhmen: Ecken und Kanten werden nicht mehr als wiederholte Kacheln gerendert; Text und Maskottchen bleiben innerhalb eigener Flächen.
- Registrierungslink ist bei aktivierter Realm-Registrierung exakt `Noch kein Konto? Jetzt registrieren`.
- Keycloak-Navigation nutzt nun die gleiche lokale Holztextur, die goldene Trennlinie, das Wappen und die lokale Typografie wie die interne Auth-Fläche.
- Button-Animationen sind auf 170-ms-Farb-/Schattenübergänge begrenzt; Transform, Skalierung, Springen, Rotation und Pulsieren sind deaktiviert. Reduced Motion setzt Übergänge vollständig aus.
- Keine Produktionsrealm- oder Backendänderung.

## Direkter Mockup-Abgleich

Verbindliche Referenz: [Mockup 07 – Login](../../mockup/07-login.png).

| Kriterium | Mockup | Lokaler Nachweis | Ergebnis |
|---|---|---|---|
| Fantasy-Atmosphäre | Tor-/Burgszene, warme Gold-/Pergamentflächen | lokale Login- und Keycloak-Screenshots | PASS, Komposition als responsive Split-Ansicht umgesetzt |
| Typografie | dekorative Titel, gut lesbarer Fließtext | Interne Login- und lokale Keycloak-Ansicht: `document.fonts` nach Laden bestätigt Cinzel Decorative, Almendra, Alegreya aus sechs gebündelten TTF-Dateien | PASS |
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
- interne und Keycloak-Schriftprüfung nach `document.fonts.ready`: PASS; alle drei freigegebenen Familien werden lokal geladen
- Tablet- und Smartphone-Ansichten ohne horizontalen Überlauf: 4/4 PASS
- Zielbreiten 1920, 1440, 1366, Tablet und Smartphone: PASS
- Login- und Registrierungsbutton Normal/Hover/Fokus: 2/2 geometrisch stabil, `transform: none`, 170-ms-Transition
- Interne abgelaufene Anmeldung (`kc_expired=1`) zeigt weiterhin die sichtbare Fehlermeldung: PASS
- Registrierungsbutton Normal/Hover/Active/Focus/Reduced Motion: PASS; Normal `rgb(245,225,183)`, Hover `rgb(232,207,155)`, Active `rgb(221,187,130)`, Schrift `rgb(56,35,25)`, 170 ms, `transform: none`
- Pageerrors: 0
- HTTP-Fehler ab Status 500: 0

Produktions-Keycloak und Produktionsregistrierung wurden nicht angerührt.

## Screenshots

Alle Nachweise liegen unter [`reports/screenshots/phase-7-8-login-2026-12-17/`](screenshots/phase-7-8-login-2026-12-17/):

- `internal-login-wide-desktop.png`, `internal-login-desktop.png`, `internal-login-laptop.png`, `internal-login-tablet.png`, `internal-login-smartphone.png`
- `keycloak-login-wide-desktop.png`, `keycloak-login-desktop.png`, `keycloak-login-laptop.png`, `keycloak-login-tablet.png`, `keycloak-login-smartphone.png`
- `keycloak-form-frame-closeup.png`, `keycloak-login-invalid-credentials.png`, `internal-login-expired-session.png`
- `registration-button-normal.png`, `registration-button-hover.png`
- `keycloak-registration-desktop.png`
- `dashboard-after-login-desktop.png`

## Persönliche visuelle Freigabe – 2026-12-17

Die Auftraggeberin hat die interne Loginseite und die lokal geprüfte Keycloak-Anmeldeseite persönlich visuell freigegeben. Freigegeben sind insbesondere Rahmen und Ornamente, Typografie und Farbgebung, Drachenwappen und Maskottchen, Anmeldebutton, Registrierungsbutton sowie die geprüften Button-Zustände und Hover-Effekte.

Die Freigabe gilt für die persönlich betrachteten Ansichten. Sie ersetzt nicht die technische Gesamtfreigabe des vollständigen Keycloak-Themes: Live-Deployment, weitere Registrierungs-/Recovery-/Verify-/Email-Ansichten sowie die offenen Accessibility-Gates bleiben `REVIEW`.

## Phase 7.2

Die anmeldungsbedingte Sperre für Phase 7.2 ist aufgehoben. Die Dashboard-Implementierung bleibt bis zur persönlichen visuellen Prüfung auf `READY`; grundlegende Dashboard-Designänderungen werden bis dahin nicht begonnen.

## Offene Freigaben

- Persönliche visuelle Freigabe für die geprüfte Login-/Keycloak-Ansicht: `APPROVED`.
- Agent 07 und Agent 08: `REVIEW`; kein voreiliges `APPROVED`.
- Produktionsrealm-Registrierungspolitik und autorisierte Live-Theme-Veröffentlichung: offen.
- Exakte lokale Fontdateien für den Keycloak-Theme-Render: umgesetzt; sechs gebündelte TTF-Dateien werden im Browser geladen und geprüft (`B-16 APPROVED`).
- Phase 7.2 Dashboard: technisch entsperrt; persönliche visuelle Prüfung vor grundlegenden Designänderungen weiterhin erforderlich.
