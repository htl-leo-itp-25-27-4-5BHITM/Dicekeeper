# Dicekeeper – Blockers

## Aktive Blocker und Abhängigkeiten

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-01 | READY | Worktree enthält weiterhin unabhängige Änderungen außerhalb der Planung; kontrollierte Redesign-Baseline ist versioniert | alle | Integrationsbranch `codex/redesign/integration` mit Commit `a1c46fc`; ungestaged Fremdänderungen weder anfassen noch integrieren |
| B-02 | READY | Paket A: acht Originalquellen fehlen im Source-Archiv | 03–07, 08 | eingeschränkte Nachvollziehbarkeit gemäß autonomer Freigabe akzeptiert; Runtime-Assets verwendbar |
| B-03 | READY | Paket F: acht Maskottchen waren nur im Staging | 01, 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; QA prüft Pfad/Rendering |
| B-04 | READY | Paket E: sechs Varianten waren nur im Staging-Pfad | 03, 04, 07, 08 | hashgleich in Runtime gespiegelt; View-Nutzung bleibt Entscheidung |
| B-05 | READY | Semantische SVG-Symbolsätze fehlen; HTML/CSS-Fallbacks sind erforderlich | 02, 03–08 | barrierefreie Text-/HTML-/CSS-Fallbacks gemäß D-014 verwenden; WebP nicht als alleinige A11y-Lösung |
| B-06 | READY | Historische Breakpoints und GM/Table-Mobile-IA mussten gegen freigegebene Richtlinien vereinheitlicht werden | 02, 05, 06, 08 | DESIGN_TOKENS/RESPONSIVE_GUIDELINES als verbindliche Matrix verwenden |
| B-07 | READY | `index.html` blockierte Browser-Zoom mit `maximum-scale=1.0, user-scalable=no` | 02, 08 | Shell-Patch entfernt die Einschränkung; QA muss Reflow prüfen |
| B-08 | READY | Komponenten-/View-Duplikation und globale `style.css` erhöhten Konfliktrisiko | 01–06 | Agent 01 finaler CSS-Owner; Shell-Anteil, Übergaberegel und Agent-02-Abnahme geprüft |
| B-09 | READY | Vitest konnte im vorhandenen `node_modules` nicht starten: `.bin/vitest` war nicht ausführbar und die optionale Rolldown-Native-Bindung fehlte | 01, 02, 08 | optionale Abhängigkeiten kontrolliert installiert; npm-Testskripte verwenden direkte Node-Einstiege; 101/101 Unit-Tests grün |
| B-10 | READY | Späte QA-Funde an MapCrop/MapCanvas, Touch-Zielen, 320-px-Reflow, Mascot-Alttext und Reduced Motion | 01, 08 | Fokusfalle/Escape/Fokus-Rückgabe, Tastaturbedienung, semantische Canvas-Attribute, Touch-Mindestgrößen, Box-Sizing, Alt-Fallback und Reduced-Motion-Regel ergänzt; 3 gezielte Tests plus Gesamtregression grün |
| B-11 | IN_PROGRESS | Welle-3-Implementierungen liegen als REVIEW-fähige Patches vor, aber vollständige authentifizierte Journey-/Visual-/Keycloak-QA fehlt | 03–08 | Docker Desktop, lokaler Keycloak und Quarkus sind für den lokalen Nachweis verfügbar; 78 Screenshot-/Responsive-Nachweise, 13/13 browsernahe Accessibility-Routen, 25/25 Browser-E2E, 50/50 Maven-Tests, lokale Auth-Reise und echte lokale Zwei-Benutzer-/SSE-Reise sind grün. Kern-Tokenkontrast ist geprüft; vollständiger Mockup-/Overlay-Abgleich, Screenreader-/axe-Lauf und Live-Keycloak-Auslieferung bleiben offen. `kubectl`-Podliste wird im Kontext `leocloud` wegen RBAC verweigert. |
| B-12 | REVIEW | Der lokale vollständige npm-Audit meldet zwei moderate Vitest-/`@vitest/mocker`-Risiken und ein transitive `ws`-High-Risiko im Test-/Dev-Stack | Master / Dependency-Owner | `npm audit --omit=dev` ist sauber; der Fix würde Vitest auf 4.1.12 außerhalb der bisher festgeschriebenen Range und `ws` auf >=8.23.0 bringen. `package-lock.json` enthält unabhängige Änderungen und wurde deshalb nicht automatisch überschrieben. Dependency-Owner muss das Update in einem isolierten Dependency-Branch durchführen und danach die komplette Testmatrix wiederholen |
| B-13 | APPROVED | Persönliche visuelle Endfreigabe der Landing-Seite für Phase 7.1 | Auftraggeber | Am 2026-12-16 persönlich freigegeben; technische Qualitätssicherung und seitenübergreifende Responsive-Abnahme bleiben als separate Gates bestehen |

## Keine Blocker

- Die sieben Mockups sind vollständig vorhanden; nur der Singular/Plural-Pfadname weicht von der Anforderung ab.
- Die vierzehn geforderten Redesign-Dokumente sind vorhanden.
- Die bestehenden B/C/D/E/F/G-Laufzeitassets sind technisch verwendbar; Paket E/F wurden zusätzlich aus Staging in Runtime gespiegelt.
- OpenSpec-Changes blockieren das Redesign nicht, solange sie nicht als Implementierungsbeleg verwendet werden.

## Phase-7.8-Nachtrag

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-14 | REVIEW | Login-/Registrierungsansichten technisch aktualisiert; die persönlich geprüfte Anmeldeseite und der Registrierungsbutton sind freigegeben, vollständige technische Theme-Abnahme und autorisierte Live-Keycloak-Auslieferung fehlen | 07, 08 | Lokaler Browser-/Theme-Nachweis ist grün; Live-Deployment, weitere Registrierungs-/Recovery-/Email-Ansichten und globale Accessibility-Gates bleiben offen |
| B-15 | REVIEW | Öffentliche Registrierung im lokalen Realm ist aktiviert, die Produktionsrealm-Policy konnte nicht verifiziert werden | Master, 07 | Keine Produktionsänderung vorgenommen. Betreiber muss die gewünschte Produktionspolicy bestätigen und das geprüfte Theme autorisiert veröffentlichen |
| B-16 | APPROVED | Lokale Keycloak-Fontdateien für Cinzel Decorative, Almendra und Alegreya fehlten | 07, 08 | Sechs lokal gebündelte TTF-Dateien plus Quellen-/Lizenzhinweis ergänzt; Browser lädt und rendert alle drei Familien, Theme-Validator bleibt grün |
| B-17 | APPROVED | Persönliche visuelle Endfreigabe der Phase 7.2 Dashboard | 03, 08 | Mockup-Abgleich, 102/102 JavaScript, 4/4 Redesign-E2E und 12/12 isolierte Visualzustände einschließlich vergrößertem Navigations-/Bannervergleich sind grün; persönlich am 2026-12-17 freigegeben |

Der bisherige B-11-Blocker wird durch den lokalen Nachweis teilweise reduziert: lokaler Quarkus-/Keycloak-Render, Registration-Flow, Login-/Logout-Flow und Dashboard-Weiterleitung sind grün. B-11 bleibt wegen Live-Keycloak, Screenreader/axe, vollständiger seitenübergreifender QA und echten produktionsnahen Datenzuständen aktiv.

## Persönliche Freigabe Phase 7.8 – 2026-12-17

Die Auftraggeberin hat die interne Loginseite sowie die lokal sichtgeprüfte Keycloak-Anmeldeseite einschließlich Registrierungsbutton persönlich freigegeben. Diese Freigabe löst die anmeldungsbedingte Sperre für Phase 7.2. Sie schließt weder das Live-Deployment noch die technische Abnahme nicht persönlich geprüfter Registrierungs-, Recovery-, Verify- und Email-Ansichten.

## Persönliche Freigabe Phase 7.2 – 2026-12-17

Die Auftraggeberin hat die zuletzt überarbeitete Dashboard-Gestaltung persönlich freigegeben. Die Freigabe umfasst Navigation und Icons, Begrüßungsbanner, Safe-Area-Typografie, Holz-/Pergamentflächen, Farbpalette, Ornamente, statisches Drachenmaskottchen, Chronik, Schnellzugriff, Neuigkeiten sowie die responsive Darstellung der geprüften Ansichten.

B-17 ist damit `APPROVED`. Agent 03 bleibt insgesamt `REVIEW`, weil die Profilansicht noch nicht persönlich abgenommen ist. Phase 7.3 Abenteuerverwaltung ist als nächster Arbeitsabschnitt vorgemerkt; grundlegende Designänderungen beginnen erst nach der persönlichen visuellen Überprüfung der Abenteuerverwaltung.

## Phase 7.3 – Folgeabhängigkeit

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-18 | REVIEW | Phase 7.3 Abenteuerverwaltung wartet auf persönliche visuelle Überprüfung | 04, 08 | Keine grundlegenden Designänderungen vor der Auftraggeberprüfung; zunächst Scope-, Journey- und Visual-Nachweis vorbereiten |
| B-19 | APPROVED | Phase 7.3.1 äußerer Formularrahmen | 04, 08 | Frühere Rasterrahmenkonstruktion aus dem Markup entfernt; geschlossener CSS-Doppelrahmen mit eingerückten, rein dekorativen Dialog-Eckornamenten und dynamischem Inhalts-Safe-Area umgesetzt; 102/102 JavaScript, 14/14 Browser und 19 Visualzustände einschließlich vier Eck-Nahaufnahmen bei 100 % und 200 % grün; persönliche visuelle Freigabe am 2026-12-18 erteilt |
| B-20 | REVIEW | Persönliche visuelle Sammelabnahme der Phase 7.3.2–7.3.5 steht aus | 04, 08 | Verdecktes `#cdStatus`-Element behoben, freigegebener Rahmen wiederverwendet, vorhandene Kampagnen-/Cockpit-/Review-Zustände gesammelt nachgewiesen; Management-E2E 2/2, kombinierte Redesign-E2E 19/19, JavaScript 102/102, Overflow-Matrix und 11 Visualzustände grün; persönliche Sichtprüfung sowie Live-/produktive Datenzustände bleiben offen |

## Phase-7-Nachtrag 2026-12-18

| ID | Status | Thema | Betroffene Agenten | Auflösung/Gate |
|---|---|---|---|---|
| B-21 | REVIEW | Zentrale persönliche Endabnahme für die neu bearbeiteten Phase-7.3.2–7.9-Ansichten steht aus | 03–08 | Technische Umsetzung, 78 Visualzustände, 19/19 relevante Browserprüfungen und lokale Regression sind nachgewiesen; Auftraggeberin prüft die Galerie und setzt keine technische Vorabfreigabe voraus |
| B-22 | REVIEW | Live-Keycloak-, produktive SSE-/Multiplayer- und Deployment-Abnahme ist nicht lokal autorisiert | 05–08 | Lokale Nachweise bleiben gültig. Für eine Live-Abnahme sind autorisierte Testzugänge, veröffentlichter Theme-Stand und Zugriff auf den vorgesehenen Deployment-Trigger erforderlich; keine Schutzregeln wurden umgangen |
| B-23 | REVIEW | Dependency-Update B-12 bleibt offen | Master / Dependency-Owner | Produktionsaudit ohne Dev-Abhängigkeiten ist sauber. Vollständiger Audit meldet weiterhin `@vitest/mocker`, `vite` und `ws`; Update bleibt wegen unabhängiger `package-lock.json`-Änderungen in einem isolierten Dependency-Branch |

| B-24 | REVIEW | Produktiver OIDC-Grenztest benötigt freigegebene Laufzeitparameter und Testzugang | Master, 08 | Der Test verweigert fehlende `DICEKEEPER_BOUNDARY_TOKEN_LIFETIME_SECONDS`-Konfiguration korrekt; mit autorisierter lokaler Konfiguration erneut ausführen |
| B-25 | REVIEW | Lokaler Docker-Daemon ist nicht erreichbar | Master, 08 | Maven-Produktionspaket ist bestanden; Docker-/Keycloak-Image-Build bleibt im neuen CI-Workflow als nicht pushender Quality Gate |
| B-26 | REVIEW | Phase-8 technische Nachweise ersetzen nicht die persönliche Gesamtprüfung | Auftraggeberin | 32/32 Browser, 102/102 JavaScript, Maven, Performance und Theme-Validatoren sind dokumentiert; Phase 7 REVIEW und Phase 9 persönliche Abnahme bleiben bestehen |

Die neuen Nachweise reduzieren B-11 technisch, schließen ihn aber nicht: Screenreader/axe, Live-Keycloak, produktionsnahe Datenzustände und autorisiertes Deployment bleiben externe bzw. persönliche Gates. Keine neue Funktion und keine Änderung an Auth-/Backend-/API-Verträgen wurde als Umgehung eingesetzt.

## Review-Hinweis

Asset-Nachtrag 2026-12-16: Der read-only Runtime-Audit bestätigt 154 gültige WebP-Dateien, 14/14 hashgleiche E-/F-Staging-Kopien und die Vollständigkeit der 14 verbindlichen Redesign-Dokumente. Der erneute Live-Keycloak-Check ist erreichbar und fehlerfrei, liefert aber weiterhin CSS ohne `login-daylight.webp`; B-02 und B-05 bleiben unverändert offen und die Live-Theme-Abnahme bleibt Teil von B-11.

Konkreter externer Anschluss: Für Q2–Q5 muss entweder der geprüfte Theme-/Anwendungsstand autorisiert veröffentlicht und gegen echte Testdaten geprüft werden oder eine lokale/zugängliche Keycloak-/Backend-/SSE-Umgebung bereitgestellt werden. Dafür benötigt der Master-Agent einen laufenden Docker-Daemon oder lesenden Zugriff auf die relevanten Kubernetes-Workloads sowie gültige, nicht im Repository gespeicherte Testzugänge.

Agent 01 steht nach der QA-Nachprüfung auf `APPROVED`. Der aktuelle technische Stand ist 101/101 JavaScript-Tests, 25/25 Browser-E2E, 50/50 Maven-Tests, ein grüner lokaler Keycloak-Theme-Validator und eine grüne lokale Login-/Logout-Reise. Der Live-Render liefert aber noch ein älteres Theme-CSS aus; B-11 bleibt aktiv, bis die Welle-3-Scopes, echte Player-/GM-/Table-SSE-Zustände und die visuellen Agent-03-Abweichungen vollständig geprüft sind. B-02 und B-05 bleiben als dokumentierte Asset-Einschränkungen bestehen.

## Umgang

`BLOCKED` bedeutet klärungsbedürftig oder nicht abnahmereif. `READY` bedeutet, dass die technische Vorbedingung erfüllt ist, nicht dass die Implementierung abgeschlossen ist. Ein Agent wird nur dann `BLOCKED`, wenn sein konkreter Scope ohne die Abhängigkeit nicht korrekt oder nicht abnahmereif umgesetzt werden kann. Blocker werden nicht stillschweigend durch neue Funktion oder Designentscheidung umgangen.

## Phase 9.5 – Technischer QA-Nachtrag 2026-12-19

| ID | Status | Thema | Auflösung/Gate |
|---|---|---|---|
| B-12 | APPROVED | Dependency-Update im Dev-/Test-Stack | `vitest` 4.1.12, Vite 8.4.4 und `ws` 8.23.4 sind aktualisiert; lokale Audits und Remote-Quality-Lauf `50485433178` melden 0 Schwachstellen und bestehen. Produktions-/Dependabot-Beobachtung bleibt separat. |
| B-24 | BLOCKED | OIDC-Grenztest | Autorisierte Laufzeitvariable `DICEKEEPER_BOUNDARY_TOKEN_LIFETIME_SECONDS` und Testzugang fehlen; keine Werte wurden erfunden. |
| B-25 | BLOCKED | Docker-/Keycloak-Image-Build lokal | Docker-Daemon `dockerDesktopLinuxEngine` nicht erreichbar; CI-Build bleibt vorbereitet. |
| B-27 | BLOCKED | Live-LeoCloud/Kubernetes-Abnahme | Keine autorisierten Cluster-Credentials/Serververbindung; kein produktiver Rollout ausgeführt. |
| B-28 | REVIEW | Release-Härtung | Keycloak-Probes, Imagor-Pinning, Secret-Platzhalter und bestätigungspflichtiger Rollback-Helper sind statisch umgesetzt; Live-Rollout/Probe-/Rollback-Test bleibt vor Release offen. |
| B-29 | REVIEW | Manueller Screenreader-Test | NVDA/JAWS/VoiceOver ist in der verfügbaren Umgebung nicht ausführbar; axe und Chromium-AX ersetzen diesen manuellen Nachweis nicht. |
| B-30 | REVIEW | Dependabot-Banner des Default-Branches | GitHub meldet drei Warnungen auf dem Default-Branch, während der Integrationsbranch lokal und im CI 0 npm-Schwachstellen meldet; Alert-Details/Default-Branch-Refresh nach autorisiertem Merge erforderlich. |

Die technischen lokalen Blocker wurden soweit sicher möglich gelöst. Persönliche visuelle Endabnahme, Live-SSE/OIDC und produktives Deployment bleiben ausdrücklich offen.

## Phase-9.4.1-Nachtrag 2026-12-20

| ID | Status | Thema | Auflösung/Gate |
|---|---|---|---|
| B-31 | REVIEW | Persönliche visuelle Abnahme KOR-01 bis KOR-04 | 12 authentifizierte App-Screenshots, Landing-/Keycloak-Nachweise und 102/102 JavaScript-Tests liegen vor; Auftraggeberin muss die Galerie persönlich prüfen |
| B-32 | REVIEW | Manueller Screenreader-Nachweis | NVDA ist in der verfügbaren Umgebung nicht ausführbar; DOM-/Chromium-/axe-Nachweise ersetzen keinen manuellen Screenreader-Test |
| B-33 | REVIEW | Live-/Produktionsabnahme | Lokale App, Keycloak und PostgreSQL laufen; Live-Keycloak, produktive SSE/OIDC und Deployment benötigen weiterhin autorisierte Umgebung und Zugänge |

KOR-02-Nachtrag: Der abgeschnittene Scroll-Indikator ist technisch behoben und in sieben echten Browser-/Zoomzuständen inklusive Klickinteraktion nachgewiesen. Die persönliche visuelle Freigabe bleibt ausdrücklich offen.

