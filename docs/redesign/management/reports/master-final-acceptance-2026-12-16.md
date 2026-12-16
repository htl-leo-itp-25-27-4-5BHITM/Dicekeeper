# Dicekeeper – Lokale technische Abnahme

Stand: 2026-12-16
Branch: `codex/redesign/integration`
Abnahmetyp: lokaler Integrations- und QA-Nachweis; keine Produktionsänderung

## Ergebnis

Der aktuelle lokale Redesign-Stand ist für die weitere Integration technisch belastbar, aber noch nicht als finale Gesamtfreigabe (`INTEGRATED`) abgenommen. Die lokale Authentifizierungsreise, die Theme-Verträge, die Backend-Regression und die reproduzierbare Visual-/Responsive-Matrix sind grün. Die Freigabegrenzen bleiben bei echten SSE-/Spieldatenzuständen, dem extern ausgelieferten Keycloak-Theme, offenen Asset-Quellen und dem vollständigen Mockup-/Overlay-Abgleich bestehen.

## Lokale Umgebung

| Bereich | Ergebnis |
|---|---|
| Docker Desktop | gestartet; Windows-Docker-CLI meldet Server 29.9.2 |
| Keycloak | lokaler, isolierter Container `dicekeeper-local-keycloak`, Keycloak 26.8.1, Port 8180 |
| Realm/Client | lokaler Realm `dicekeeper`, Client `dicekeeper-web`, PKCE S256; Konfiguration nicht in Git gespeichert |
| Quarkus | Dev-Profil auf Port 8080, H2-Entwicklungsdatenbank, `/q/health` HTTP 200 |
| Produktionssysteme | nicht verändert; kein Deployment, keine Realm- oder Clusteränderung |

Der Linux-WSL-Docker-Socket bleibt gegenüber der Windows-Docker-CLI nicht verbunden. Für den Nachweis wurde daher ausschließlich die laufende Docker-Desktop-CLI verwendet. Der Kubernetes-Kontext `leocloud` bleibt wegen fehlender RBAC-Rechte nur eingeschränkt lesbar.

## Ausgeführte Prüfungen

| Prüfung | Ergebnis | Nachweis |
|---|---:|---|
| JavaScript-Tests | 101/101 | `npm run test:js` |
| Browser-E2E | 25/25 | `npm run test:browser` |
| Backend/Maven | 50/50 | `./mvnw test` |
| Keycloak-Theme-Validator | bestanden | `node keycloak/themes/dicekeeper-email/tests/theme-validator.mjs` |
| Keycloak-Theme-Contract | 1/1 | `node --test keycloak/themes/dicekeeper-email/tests/theme-contract.test.mjs` |
| Lokaler Keycloak-Smoke | bestanden | `node scripts/smoke-keycloak-theme.mjs` |
| Lokale Auth-Reise | bestanden | `npm run verify:local-auth` |
| Visual-/Responsive-Matrix | 78 Screenshots, 0 Pageerrors, 0 Überläufe | `2026-12-16-final-local-stack-v2/manifest.json` |

Die lokale Auth-Reise deckt App-Login, Keycloak-Login, `/api/auth/me`, `/campaigns`, `/profile`, `/guide` und Logout ab. Die fünf Screenshots liegen unter [`2026-12-16-local-auth`](./screenshots/2026-12-16-local-auth/). Die vollständige 13-Routen-Matrix umfasst die Breiten 320, 480, 768, 1024, 1440 und 1920 Pixel; der Manifest-Nachweis liegt unter [`manifest.json`](./screenshots/2026-12-16-final-local-stack-v2/manifest.json).

## Visuelle und technische Befunde

- Die reale Quarkus-Webroot-Matrix verwendet die implementierte SPA und kontrollierte Testdaten; sie ist deshalb aussagekräftiger als eine reine HTML-Fixture, ersetzt aber keine echte Multiplayer-/SSE-Session.
- Nicht portable Emoji-Glyphen wurden auf den kritischen Landing-, Shell-, DM-, Player- und Table-Flächen durch plattformstabile Textsymbole bzw. semantische Fallbacks ersetzt. Die bestehende Navigation, API-Anbindung und Spiellogik blieben unverändert.
- Der neue Browservertrag prüft die vier kritischen Rollensichten gegen nicht unterstützte Emoji-Glyphen.
- Die Mockups wurden als Kompositionsreferenz gegen die 13-Routen-Matrix geprüft. Ein vollständiger pixelgenauer Overlay-Abgleich aller Zustände ist weiterhin offen und hält Q5 auf `REVIEW`.
- Die technische Asset-Prüfung bestätigt 154 gültige Runtime-WebP-Dateien und 14/14 hashgleiche E-/F-Staging-Kopien. Paket-A-Originalquellen und semantische SVG-Symbolsätze fehlen weiterhin.

Der ergänzende lokale Mehrfachbrowser-Nachweis ist unter [`local-multiplayer-journey-2026-12-16.md`](./local-multiplayer-journey-2026-12-16.md) dokumentiert. Die direkte Sieben-Mockup-Übersicht liegt unter [`visual-handover-2026-12-16.md`](./visual-handover-2026-12-16.md).

## Agenten- und Gate-Status

| Bereich | Status | Begründung |
|---|---|---|
| Agent 01 | APPROVED | Design-System-Scope und Nachprüfung abgeschlossen |
| Agent 02 | APPROVED | Shell-/Navigation-Scope und Regression abgeschlossen |
| Agent 03 | REVIEW | lokale Matrix grün; vollständiges Handover/Realjourney offen |
| Agent 04 | REVIEW | lokale Implementierung/Contracts grün; Journey-/Visual-QA offen |
| Agent 05 | REVIEW | DM-Regression grün; echte Live-/Docking-Zustände offen |
| Agent 06 | REVIEW | Player/Table-Contracts grün; echte Spielsession/SSE offen |
| Agent 07 | REVIEW | lokaler Theme-Stack grün; externe Auslieferung weicht ab |
| Agent 08 | REVIEW | umfangreiche lokale QA grün; Screenreader/axe/Realzustände offen |

Q0 und Q1 sind `APPROVED`. Q2–Q6 sind nach dem lokalen Nachweis `REVIEW`; kein Agent 03–08 wird aufgrund dieses lokalen Nachweises auf `APPROVED` oder `INTEGRATED` gesetzt.

## Offene Voraussetzungen für die finale Abnahme

1. Das geprüfte Keycloak-Theme muss durch den autorisierten Betreiber veröffentlicht und live für Login, Recovery, Registrierung, Verifizierung und Email-Templates erneut geprüft werden. Der aktuelle Live-Render liefert weiterhin älteres CSS ohne `login-daylight.webp`.
2. Für Player-/GM-/Table-Flows wird eine autorisierte echte Testsession mit Datenbank- und SSE-Recovery benötigt.
3. Paket-A-Originalquellen und semantische SVG-Symbolsätze müssen nachgereicht oder als bewusste Produktentscheidung abgenommen werden.
4. Der vollständige Mockup-/Overlay-, Screenreader-/axe- und manuelle Touch-/Dialog-Abgleich muss als QA-Handover ergänzt werden.
5. Die Dev-/Test-Abhängigkeiten aus B-12 müssen vom Dependency-Owner aktualisiert werden; `npm audit --omit=dev` ist bereits sauber.

## Lokales Öffnen

Bei laufendem Docker Desktop und Quarkus-Dev-Prozess:

- Anwendung: `http://localhost:8080`
- lokales Keycloak: `http://localhost:8180`
- lokaler Testbenutzer: `redesign-test`

Das lokale Passwort wurde nur als Prozess-/Containerkonfiguration verwendet und nicht in Repository-Dateien oder diesem Bericht gespeichert.

## Abnahmeentscheidung

**Lokale technische Abnahme: bestanden mit dokumentierten Restabhängigkeiten.**
**Finale Gesamtfreigabe: ausstehend (`REVIEW`/`PLANNED`).**
