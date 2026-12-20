# Dicekeeper – Decision Log

## D-001 – Planungsphase ohne Implementierung

- Datum: 2026-12-14
- Entscheidung: Dieser Auftrag erstellt ausschließlich Planung und Management-Dokumentation.
- Begründung: Der Nutzer hat ausdrücklich verlangt, noch nicht zu implementieren.
- Auswirkung: Produktionscode und Tests bleiben unverändert.

## D-002 – Quellenpriorität

- Datum: 2026-12-14
- Entscheidung: Tatsächliche technische Verträge haben Vorrang vor Mockup- oder Asset-Annahmen; Mockups bestimmen Komposition, nicht Funktion.
- Begründung: `DESIGN_SYSTEM.md` und `FRONTEND_AUDIT.md` definieren diese Reihenfolge.

## D-003 – Mockup-Pfad

- Datum: 2026-12-14
- Entscheidung: Der tatsächliche Pfad `docs/redesign/mockup/` wird verwendet.
- Befund: Die Anforderung nennt `mockups/` (Plural), das Repository enthält sieben vollständige Dateien unter `mockup/` (Singular). Es liegt kein Inhaltsverlust vor; keine Umbenennung in der Planungsphase.

## D-004 – Keine AGENTS.md

- Datum: 2026-12-14
- Befund: Es wurde keine `AGENTS.md` gefunden. `.agents/skills/` enthält nur OpenSpec-Arbeitsanweisungen.
- Entscheidung: `docs/redesign/management/` ist die gemeinsame Redesign-Planung, bis eine höher priorisierte Arbeitsanweisung hinzukommt.

## D-005 – Agent 01 Freigabe

- Datum: 2026-12-14
- Entscheidung: Agent 01 ist für den Design-System-Kern `READY`.
- Einschränkung: Assetabhängige Abschlussarbeiten für Mascot, sechs E-Varianten und fehlende SVG-Symbolsätze bleiben offen bzw. `BLOCKED`; Kernkomponenten dürfen mit dokumentiertem Fallback vorbereitet werden.

## D-006 – Worktree-Strategie

- Datum: 2026-12-14
- Entscheidung: Für die Umsetzung werden isolierte Branches/Worktrees pro Agent empfohlen; vorher muss der aktuell bereits veränderte Worktree-Eigentum geklärt werden.
- Verbot: kein destruktives Zurücksetzen und kein Überschreiben fremder Änderungen.

## D-007 – OpenSpec-Abgrenzung

- Datum: 2026-12-14
- Entscheidung: Aktive OpenSpec-Changes bleiben Planungs-/Abgrenzungskontext. Campaign Content, Session Records, Combat Automation, Character Progression, AI Assistance, Recaps, Rule Assistance, Audio Transcription und Discord werden nicht als vorhandene Redesign-Features dargestellt.

## D-008 – Sichere Asset-Promotion

- Datum: 2026-12-14
- Entscheidung: Die acht Paket-F-Maskottchen und sechs zusätzlichen Paket-E-Hintergründe wurden kollisionsfrei und hashgleich in den autorisierten Runtime-Pfad kopiert.
- Begründung: Die Zieldateien waren nicht vorhanden; die Staging-Quellen bleiben erhalten; keine bestehende Datei wurde überschrieben.

## D-009 – Agent-01-Freigabe und Agent-02/03-Sperre

- Datum: 2026-12-14
- Entscheidung: Agent 01 ist für seinen Scope `IN_PROGRESS` freigegeben. Agent 02 und Agent 03 bleiben `BLOCKED`.
- Begründung: Agent-01-Kernarbeit und Runtime-Assets sind vorhanden, aber Handover/QA fehlen. Agent 02 hat einen REVIEW-Beitrag mit Abhängigkeit auf Agent 01; Agent 03 hängt von beiden ab.

## D-010 – Kontrollierte Dirty-Baseline

- Datum: 2026-12-14
- Entscheidung: Der aktuelle `main`-Worktree wird als koordinierter Review-Snapshot dokumentiert, nicht als sauberer Git-Baseline-Commit.
- Begründung: Zahlreiche unabhängige Änderungen sind bereits vorhanden. Ohne Eigentümerbestätigung wären Stash, Reset, Commit oder Worktree-Erstellung mit Risiko verbunden.

## D-011 – Robuste Node-Testaufrufe

- Datum: 2026-12-15
- Entscheidung: Die npm-Testskripte verwenden direkte Node-Einstiege für Vitest und Playwright statt der unter WSL/UNC nicht ausführbaren `.bin`-Wrapper.
- Begründung: Die Abhängigkeiten sind repariert; dadurch bleibt der Testaufruf reproduzierbar, ohne Dateirechte im ignorierten `node_modules` vorauszusetzen.

## Offene Entscheidungen

- Zusammenführung historischer Breakpoints.
- Korrektur des Viewport-Meta-Tags.
- genaue Mobile-Informationsarchitektur für GM/Table.
- Umgang mit fehlendem Paket-A-Source-Archiv und den fehlenden SVG-Symbolsätzen; Paket E/F sind in Runtime verfügbar.

## D-012 – Kontrollierte Baseline freigegeben

- Datum: 2026-12-15
- Entscheidung: Der Redesign-Kern wird auf `codex/redesign/integration` weitergeführt; `a1c46fc` ist die kontrollierte Baseline. Unabhängige Dirty-Worktree-Dateien bleiben ausgeschlossen.
- Begründung: Die Baseline ist reproduzierbar versioniert, ohne fremde Änderungen zurückzusetzen oder zu überschreiben.

## D-013 – Agent 01 an Shared-UI-Review übergeben

- Datum: 2026-12-15
- Entscheidung: Agent 01 wechselt nach Implementierung und Contract-Tests auf `REVIEW`; Agent 02 und Agent 03 bleiben bis `APPROVED` gesperrt.
- Begründung: 93/93 Vitest-Tests, 1/1 Browser-Smoke und 12/12 Browser-E2E sind grün, aber manuelle Accessibility-/Responsive-/Visual-Gates fehlten zu diesem historischen Zeitpunkt noch.

## D-014 – Shared-UI-Gate und Agent-02-Freigabe

- Datum: 2026-12-15
- Entscheidung: Agent 01 ist nach bestandenem Shared-UI-/Responsive-Gate `APPROVED`; Agent 02 wird für seinen bestätigten Scope `IN_PROGRESS` freigegeben. Agent 03 bleibt bis Agent 02 `APPROVED` gesperrt.
- Begründung: Die Shared-UI-Matrix ist bei allen sechs Zielbreiten ohne Überlauf und mit mindestens 44 px interaktiver Zielhöhe; die globale Seitenabnahme bleibt offen.

## D-015 – Fallbacks für fehlende Paket-A-/SVG-Quellen

- Datum: 2026-12-15
- Entscheidung: Die fehlenden Paket-A-Originalquellen und SVG-Symbolsätze blockieren die Implementierung nicht. Es sind nachvollziehbare HTML-/CSS-/Text-Fallbacks zu verwenden und als Einschränkung zu dokumentieren.
- Begründung: Diese Vorgehensweise ist durch die autonome Freigabe autorisiert und erhält Barrierefreiheit sowie Runtime-Nutzbarkeit.

## D-016 – Agent-02-Shell-Review

- Datum: 2026-12-15
- Entscheidung: Agent 02 wechselt nach Shell-Contract-Tests und Browser-/Responsive-Prüfung auf `REVIEW`; Agent 03 bleibt bis Agent 02 `APPROVED` gesperrt.
- Begründung: Header, Drawer, Fokus-Rückgabe, Player-Workspace-Klassifikation, Browser-Zoom und Router-Cleanup sind nachgewiesen; vollständige authentifizierte Seitenabnahme bleibt offen.

## D-017 – Agent-03-Freigabe

- Datum: 2026-12-15
- Entscheidung: Agent 02 ist nach bestandenem Shell-Gate `APPROVED`; Agent 03 wird für Landing, Campaign-Dashboard, Profil und Agent-Skills-Anbindung `IN_PROGRESS` freigegeben.
- Begründung: Agent-03-Dateien sind disjunkt zu Shared UI/Shell und ihre Abhängigkeiten DS+SH sind erfüllt. Agent 04–07 bleiben bis zu ihren jeweiligen Verträgen gestaffelt.

## D-018 – Gemeinsame Touchziel-Nachschärfung

- Datum: 2026-12-15
- Entscheidung: Header-, Notification-, Profile- und Landing-Controls erhalten mindestens 44 px sichtbare Touchfläche; bestehende IDs, Navigation und API-Verträge bleiben unverändert.
- Begründung: Die sechsbreitige authentifizierte Seitenmatrix hat konkrete Untergrenzen gefunden. Die Korrektur ist rein semantisch/visuell und schließt keine Funktion ein.

## D-019 – QA-Nachtrag für Map-/Crop-/Shared-UI-Verträge

- Datum: 2026-12-15
- Entscheidung: Die späten Accessibility- und Responsive-Funde werden innerhalb der Agent-01-Dateihoheit behoben und vor der erneuten Freigabe mit gezielten Tests sowie der Gesamtregression geprüft.
- Ergebnis: Fokusfalle, Escape/Fokus-Rückgabe, Tastaturbedienung, semantische Canvas-Attribute, 44-px-Ziele, 320-px-Box-Sizing, Mascot-Alt-Fallback und Reduced-Motion-Toast-Regel sind umgesetzt; 93/93 JavaScript- und 12/12 Browser-Tests sind grün. Agent 01 und der bestätigte Agent-02-Scope bleiben `APPROVED`; Agent 03 bleibt `REVIEW`.

## D-020 – Welle-3-Handover auf REVIEW

- Datum: 2026-12-15
- Entscheidung: Agent 04–07 wechseln nach Implementierung und gezielten Tests auf `REVIEW`; Agent 08 bleibt für die Gesamt-QA auf `REVIEW`. Kein Welle-3-Agent wird vor abgeschlossener Journey-/Visual-/Accessibility-Prüfung auf `APPROVED` gesetzt.
- Nachweis: 18 Testdateien/99 JavaScript-Tests, 14/14 Browser-E2E und Keycloak-Theme-Validator grün; Handover-Berichte liegen unter `reports/agent-04-*` bis `reports/agent-07-*`.

## D-021 – Bestehende Player-Fog-Exploration bewahrt

- Datum: 2026-12-15
- Entscheidung: Der bestehende Player-Callback für `/api/campaign/:id/game/fog-exploration` mit `PUT` bleibt trotz read-only Map-Darstellung erhalten. Das Redesign darf keine bestehende Spielfunktion entfernen.

## D-022 – Dashboard-Komposition ohne neue Fachlogik

- Datum: 2026-12-15
- Entscheidung: Campaigns erhält eine Mockup-nahe Willkommens-, Abenteuer-, Schnellzugriff- und Nachrichtenkomposition. Die Schnellzugriffe verwenden ausschließlich bestehende Routen; es werden keine neuen Backend-/API-Funktionen eingeführt.

## D-023 – Q4 bleibt bis zur vollständigen Rollenmatrix auf REVIEW

- Datum: 2026-12-15
- Entscheidung: Der Responsive-Gate-Status Q4 wird von `APPROVED` auf `REVIEW` korrigiert.
- Begründung: Die vorhandenen 320/480/768/1024/1440/1920-Prüfungen decken Landing, Dashboard und DM-Docking ab, aber nicht alle authentifizierten GM-, Player-, Table- und Dialogzustände mit reproduzierbarer visueller Evidenz.
- Konsequenz: Kein Agent erhält dadurch eine zusätzliche Freigabe. Q4 wird erst nach vollständiger Rollen-/Dialog-Matrix und Visual-Nachweis wieder bewertet.

## D-024 – Live-Keycloak-Auslieferung als separater Gate-Nachweis

- Datum: 2026-12-15
- Entscheidung: Der erreichbare Live-Keycloak-Render wird separat von lokalen Theme-Validatoren bewertet.
- Begründung: Login-Formular und Felder sind live erreichbar, aber das ausgelieferte CSS unterscheidet sich vom aktuellen Repository-Theme; der lokale Docker-Smoke-Lauf ist in der Arbeitsumgebung nicht ausführbar.
- Konsequenz: Agent 07 bleibt `REVIEW`; B-11 bleibt aktiv, bis der aktuelle Theme-Stand ausgerollt und erneut live verifiziert wurde.

## D-025 – Route-Matrix ergänzt, aber Fixture-Grenze beibehalten

- Datum: 2026-12-15
- Entscheidung: Die kontrollierte Browser-Route-Matrix für Campaign, Character, Cockpit, GM, Player und Table wird als Q2-/Q4-Nachweis aufgenommen; sie hebt keinen Agentenstatus an.
- Begründung: 22/22 Browser-E2E und sechs Zielbreiten ohne Überlauf belegen Client-/Layout-Verträge, verwenden aber Session-/API-Fixtures und ersetzen daher keine echte Server-, SSE- oder visuelle Abnahme.
- Konsequenz: Q2–Q5 bleiben `REVIEW`; Q6 bleibt `PLANNED`.

## D-026 – Welle-3-Flächen über finale Token-Schicht konvergiert

- Datum: 2026-12-15
- Entscheidung: Eine nachgelagerte, gescopte CSS-Schicht in `app/style.css` vereinheitlicht Campaign-, Character-, Cockpit-, GM-, Player- und Table-Flächen mit den freigegebenen Holz-, Pergament-, Leder-, Typografie-, Fokus- und Touch-Tokens.
- Begründung: Die bestehende Funktionalität und die View-/API-Verträge bleiben unverändert; die Maßnahme reduziert die dokumentierte Legacy-Neon-/Inline-Visualabweichung ohne neue Produktlogik.
- Konsequenz: Relevante Browser-/Responsive-Tests bleiben grün. Q5 bleibt `REVIEW`, bis reproduzierbare Screenshots/Mockup-Abgleiche und die vollständige Asset-/A11y-Prüfung vorliegen.

## D-027 – Dashboard-Legacy-Flexregel durch Responsive-Grid ersetzen

- Datum: 2026-12-15
- Befund: Der reproduzierbare Screenshot-Lauf zeigte bei 320 px eine abgeschnittene Dashboard-Komposition, obwohl die bisherige `scrollWidth`-Prüfung keinen Überlauf meldete. Ursache war die alte globale `display:flex`-Regel für `.campaigns-page` sowie die historische 46-px-Beschränkung der Aktionsbuttons.
- Entscheidung: Die freigegebene Token-/Grid-Schicht setzt `.campaigns-page` auf Blockfluss, begrenzt das Dashboard-Grid explizit und gibt den bestehenden Buttons ihre semantische Mindestbreite zurück. Formularbeschriftungen bleiben auf der Pergamentfläche kontrastreich.
- Nachweis: 78/78 Screenshot-Routen bei sechs Breiten ohne Pageerrors oder `html`-/`body`-Überlauf; 101/101 JavaScript- und 23/23 Browser-Tests grün.
- Konsequenz: QA-03 wechselt auf `REVIEW`; Q4 bleibt wegen offener Touch-/Dialog-/Echtserver-Prüfungen offen. Es wurden keine API-, DOM- oder Spiellogikverträge geändert.

## D-028 – Browsernaher Accessibility-Audit als zusätzlicher Q3-Nachweis

- Datum: 2026-12-15
- Entscheidung: Ein eigener Playwright-Audit prüft die acht repräsentativen Routen auf sichtbare Landmarks, benannte Controls, explizite/implizite Formularlabels, `alt`-Attribute, Dialognamen und Pageerrors.
- Begründung: Der Audit stärkt Q3 innerhalb der lokalen Fixture-Grenze, ohne einen nicht vorhandenen Screenreader-/axe-/Live-Keycloak-Nachweis zu behaupten.
- Nachweis: 8/8 Routen grün; die Gesamt-Browser-Suite umfasst 23/23 Tests.
- Konsequenz: QA-02 wechselt auf `REVIEW`; Q3 bleibt bis zur Prüfung realer Zustände und externer Auth-Flows offen.

## D-029 – CampaignDetail-Render-Mount und Mobile-Spielerblock

- Datum: 2026-12-15
- Befund: `CampaignDetailView` verwendete nach dem asynchronen Laden weiterhin die `dk-loader`-`inline-flex`-Layoutregeln am Render-Mount. Dadurch wurden die Detailfelder bei 1440 px horizontal zusammengedrängt; bei 320 px war der Spielerstatus innerhalb der Zeile abgeschnitten.
- Entscheidung: Die finale scoped CSS-Schicht setzt `#cdContent` nach dem Laden auf Blockfluss, begrenzt Detailfelder auf die verfügbare Breite und stapelt Spielerstatus/Rollen auf kleinen Viewports. Bestehende IDs, Navigation, API-/Upload-/Map-/Review-Verträge und Spiellogik bleiben unverändert.
- Nachweis: 78/78 Visual-Fixture-Screenshots, 0 Pageerrors, 0/78 Overflow-Befunde; 101/101 JavaScript-Tests, 23/23 Browser-E2E, Keycloak-Validator und Theme-Contract grün.
- Konsequenz: Der konkrete CampaignDetail-Visualbefund ist geschlossen; QA-02–QA-04 und Q2–Q5 bleiben wegen ihrer ausdrücklich dokumentierten externen/realen Zustandsgrenzen auf `REVIEW`.

## D-030 – Compact-Visual-Convergence für Charakter, Profil und Cockpit

- Datum: 2026-12-15
- Befund: Die vollständige Sichtprüfung der 78er Matrix zeigte verbleibende legacy-violette Primäraktionen in Charaktererstellung und Profil sowie eine überlagerte Cockpit-Kopfzeile und zu enge Kartenwerkzeuge bei 320 px. Die Character-Review-Aktionen waren auf kleinen Breiten unnötig zusammengedrängt.
- Entscheidung: Die scoped Design-System-Schicht überschreibt ausschließlich die betroffenen `dk-button`-Tokenregeln, stapelt Cockpit-Header/Aktionen, rastert Kartenwerkzeuge und stapelt Review-Aktionen mobil. Bestehende IDs, Navigation, API-/SSE-/Auth-Verträge und Spiellogik bleiben unverändert.
- Nachweis: 78/78 Visual-Fixture-Screenshots, 0 Pageerrors, 0/78 Overflow-Befunde; 101/101 JavaScript-Tests, 24/24 Browser-E2E, gezielter Compact-Token-Vertrag, Keycloak-Validator und Theme-Contract grün.
- Konsequenz: Die konkreten lokalen Visualbefunde sind geschlossen; Q2–Q5 und Agent 03–08 bleiben wegen authentifizierter Realjourneys, Screenreader/axe, Live-Keycloak und vollständigem Mockup-/Overlay-Abgleich auf `REVIEW`.

## D-031 – Dependency-Audit ohne Lockfile-Überschreibung

- Datum: 2026-12-15
- Befund: `npm audit --omit=dev` ist sauber. Der vollständige Audit meldet zwei moderate Advisories für Vitest/`@vitest/mocker` sowie ein transitive `ws`-High-Risiko im Dev-/Test-Graph.
- Entscheidung: Keine automatische `npm audit fix`- oder Lockfile-Reparatur im Integrationsworktree, weil `package-lock.json` bereits als unabhängige Änderung vorliegt. Die Produktionsabhängigkeiten bleiben unverändert; die gezielte Dependency-Aktualisierung wird dem Dependency-Owner als B-12 übergeben.
- Nachweis: Audit-Ausgaben wurden read-only erfasst; die Frontend- und Theme-Regression bleibt mit 101/101 JavaScript- und 24/24 Browser-Tests grün.

## D-032 – Kampagnen-Sichtbarkeit im Medieval-Token-System

- Datum: 2026-12-15
- Befund: Der aktive Public-/Private-Schalter in Campaign Create und Campaign Detail verwendete trotz `dk-button`-Konvergenz weiterhin den globalen Legacy-`--accent-primary`-Wert und erschien violett.
- Entscheidung: Der Schalter-Thumb wird für beide Kampagnenansichten scoped auf `--dk-action-primary` gesetzt. Rollen-/DM-Akzente außerhalb des Sichtbarkeitsschalters bleiben unverändert, weil sie im bestehenden Domänenvertrag verwendet werden.
- Nachweis: Der gezielte Compact-Token-Test und die vollständige 24/24-Browser-Suite sind grün; die nächste 78er Visual-Matrix prüft Create und Detail erneut bei sechs Breiten.

## D-033 – Native Chromium-Accessibility-Tree als Q3-Nachweis

- Datum: 2026-12-15
- Entscheidung: Der bestehende browsernahe DOM-Audit wird um `Accessibility.getFullAXTree` erweitert. Für jede der 13 Fixture-Routen werden genau ein natives `main`-Landmark sowie benannte interaktive AX-Rollen geprüft.
- Begründung: Der zusätzliche Nachweis prüft die tatsächliche Browser-Accessibility-Exposition stärker als reine HTML-Attributsuche, ohne einen echten Screenreader-Lauf zu behaupten.
- Nachweis: 13/13 Routen bestanden den erweiterten Audit; die gezielte Accessibility-Suite ist grün. Q3 bleibt `REVIEW`, bis Screenreader, axe, Live-Keycloak und reale Auth-/Datenzustände geprüft sind.

## D-034 – Backend-Regression über Repository-Maven-Wrapper

- Datum: 2026-12-15
- Entscheidung: `./mvnw test` wird als zusätzlicher Q2-Nachweis in die Integrationsmatrix aufgenommen.
- Nachweis: Java 21, Quarkus-Testprofil/H2, 50/50 Tests bestanden, 0 Fehler/Failures/Skips. Geprüft wurden unter anderem Account-Deletion, Campaign-Validierung/Game-State, Security-Guards, Keycloak-Admin- und Player-Services.
- Grenze: Der Lauf ersetzt keine authentifizierte Produktionsjourney, echte Datenbank-/SSE-Recovery oder Live-Keycloak-Abnahme; B-11 bleibt aktiv.

## D-035 – Lokaler Quarkus-HTTP-Smoke über echten Webroot

- Datum: 2026-12-15
- Entscheidung: Der Q2-Nachweis umfasst zusätzlich einen kurzlebigen Quarkus-Testprofil-Smoke gegen den tatsächlich ausgelieferten Root-Webroot.
- Nachweis: `/q/health` HTTP 200/UP, `/` HTTP 200 mit Dicekeeper-Shell/Titel und Landing-Asset HTTP 200. Der interne Source-Pfad wurde als nicht öffentlicher Webroot mit erwarteter 404-Antwort dokumentiert.
- Grenze: Der Smoke prüft keine Keycloak-Authentifizierung und keinen realen SSE-Client; diese Teile bleiben B-11.

## D-036 – Technischer Asset-Audit nach Wiederaufnahme

- Datum: 2026-12-16
- Entscheidung: Der Master-Integrationsstand erhält einen reproduzierbaren, read-only Asset-Nachweis für den autorisierten Runtime-Pfad und die E-/F-Staging-Kopien.
- Nachweis: 154 Runtime-WebP-Dateien mit gültigem `RIFF`-/`WEBP`-Header, 14/14 SHA-256-hashgleiche Staging-Kopien und 14/14 vorhandene verbindliche Redesign-Dokumente.
- Grenze: Der Audit bestätigt Container-/Pfadintegrität, aber nicht den vollständigen Mockup-/Overlay-Abgleich, die semantischen SVG-Symbolsätze, echte Touch-/Dialogzustände oder den Live-Keycloak-Render. Q5 bleibt daher `REVIEW`; B-02 und B-05 bleiben bestehen.

## D-037 – Fixture-Server als QA-Dateizuständigkeit

- Datum: 2026-12-16
- Befund: Der Ownership-Audit fand `scripts/serve-client.mjs` als einzige Redesign-Diff-Datei außerhalb des zuvor explizit katalogisierten Agentenbereichs.
- Entscheidung: Die Datei wird als QA-Fixture-/Testserver dem Agent-08-Scope und der testbezogenen Konfiguration zugeordnet. Sie darf nur statische Fixture-Auslieferung, MIME-Typen und Testpfad-Sicherheit betreffen; Produktionsrouting, API- und Auth-Verträge bleiben ausgeschlossen.
- Nachweis: Der Audit hat danach keine weiteren nicht zugeordneten Produktionsdateien gefunden; `app/style.css` bleibt die dokumentierte 01/02-Überlappung mit Agent 01 als finalem Owner.

## D-038 – Live-Keycloak liefert noch nicht den geprüften Theme-Stand

- Datum: 2026-12-16
- Nachweis: Read-only Login-Check gegen `auth.dicekeeper.net` liefert HTTP 200, Login-Formular, Benutzername-/Passwortfelder und 0 Browserfehler. Das ausgelieferte CSS antwortet mit HTTP 200, referenziert aber nicht `login-daylight.webp`; der Verifikator schlägt ausschließlich an dieser Abweichung fehl.
- Entscheidung: Keine Deployment-, Realm- oder Theme-Änderung durch den Master-Agent. Agent 07 und Q5 bleiben `REVIEW`, bis der autorisierte Betreiber das geprüfte Artefakt veröffentlicht und Login-, Recovery- und Email-Flows erneut rendert.

## D-039 – Lokale Infrastruktur bleibt für echte Abnahme unzugänglich (historischer Befund)

- Datum: 2026-12-16
- Nachweis: Docker CLI ist vorhanden, aber der Docker-Desktop-Linux-Daemon antwortet nicht. Der aktive Kubernetes-Kontext `leocloud` ist erreichbar, verweigert jedoch die clusterweite Podliste wegen fehlender RBAC-Berechtigung.
- Entscheidung: Keine Infrastruktur-, Deployment- oder Clusteränderung. Der fehlende WSL-Socket wurde durch einen isolierten Docker-Desktop-Lauf über die Windows-CLI überbrückt; die Cluster-RBAC-Grenze und die fehlende echte Backend-/SSE-Sichtbarkeit bleiben bestehen. Q2–Q5 bleiben `REVIEW`.

## D-040 – Lokaler Abnahmestack wird isoliert gestartet

- Datum: 2026-12-16
- Entscheidung: Für die lokale technische Abnahme wird ein isolierter Keycloak-26.8.1-Container mit dem aktuellen Theme zusammen mit Quarkus Dev verwendet. Realm-, Client- und Testbenutzerwerte bleiben außerhalb des Repositories.
- Nachweis: Theme-Smoke, Theme-Validator, Theme-Contract, lokale Login-/Logout-Reise, `/api/auth/me`, Campaigns/Profile/Guide und Logout sind grün. Produktions- und Clusterumgebungen wurden nicht verändert.
- Konsequenz: Der lokale Kernnachweis ist nicht mehr durch fehlenden Docker-Daemon blockiert. B-11 bleibt wegen echter SSE-/Spieldatenzustände und Live-Keycloak aktiv.

## D-041 – Plattformstabile Icon-Fallbacks

- Datum: 2026-12-16
- Befund: Linux-Chromium zeigte auf kritischen Rollenflächen nicht unterstützte Emoji-Glyphen als leere Kästchen.
- Entscheidung: Dekorative und statusbezogene Symbole in Landing, Shell, Cockpit, GM, Player und Table verwenden plattformstabile Text-/CSS-Fallbacks; IDs, API-Verträge, Navigation und Spiellogik bleiben unverändert.
- Nachweis: 25/25 Browser-E2E, einschließlich eines dedizierten Vertrags gegen nicht unterstützte Emoji-Glyphen in Cockpit/GM/Player/Table, sowie 78 fehlerfreie Visual-/Responsive-Screenshots.

## D-042 – Lokale technische Abnahme mit Restabhängigkeiten

- Datum: 2026-12-16
- Entscheidung: Der lokale Integrationsstand wird als technisch bestanden mit dokumentierten Restabhängigkeiten bewertet. Agent 01/02 bleiben `APPROVED`; Agent 03–08 bleiben `REVIEW`; Q2–Q5 bleiben `REVIEW` und Q6 `PLANNED`.
- Nachweis: 101/101 JavaScript-, 25/25 Browser-, 50/50 Maven-Tests, lokale Auth-Reise, Theme-Verträge, 78 Screenshots ohne Pageerrors/Überlauf und Asset-Audit.
- Restabhängigkeiten: autorisierte Live-Keycloak-Veröffentlichung, echte Player-/GM-/Table-SSE-Journey, vollständiger Mockup-/Overlay-/A11y-Abgleich, Paket-A-Quellen/SVG-Sätze und B-12-Dependency-Update.

## D-043 – Lokale echte Multiplayer-Reise als Q2-Nachweis

- Datum: 2026-12-16
- Entscheidung: Die lokale Zwei-Benutzer-/SSE-Reise wird als echter Q2-Nachweis aufgenommen, ohne dadurch Agent 06 oder Q6 freizugeben.
- Nachweis: Zwei isolierte Keycloak-Browserkontexte bestanden Kampagnenanlage, Beitritt, Charakterfreigabe, Start, Turn, HP, Würfel, Table-Ansicht und absichtlich ausgelöste Wiederverbindung; 2 `connected`, 1 `turn`, 1 `hp`, 1 `dice`, SSE-Quelle 1→2; Testdaten bereinigt.
- Grenze: Das ersetzt keine Produktionsdaten-/Cluster-/Live-Keycloak-Abnahme und enthielt keine dauerhaft gespeicherte Multiplayer-Kampagne.

## D-044 – Dependency-Update bleibt isolierter Owner-Schritt

- Datum: 2026-12-16
- Nachweis: Produktionsaudit `npm audit --omit=dev` ist sauber. Vollständiger Audit meldet Vitest/`@vitest/mocker` moderat und `ws` transitive hoch; npm bietet Vitest 4.1.12 außerhalb der bisherigen Range als Fix an.
- Entscheidung: Kein `npm audit fix --force` im Integrationsworktree, weil `package-lock.json` unabhängige Änderungen enthält. Das Update wird nur in einem isolierten Dependency-Branch mit wiederholter Testmatrix durchgeführt.

## D-045 – Deployment nur über autorisierte Triggerbranches

- Datum: 2026-12-16
- Nachweis: `.github/workflows/deploy.yml` baut/pusht Images und wendet Kubernetes-Manifeste nur für `main`/`develop` an; es benötigt GHCR-, Kubernetes- und Repository-Secrets. Der Integrationsbranch ist nicht deploymentwirksam.
- Entscheidung: Kein Push/Merge nach `main` oder `develop` und kein manueller Kubernetes-Aufruf ohne explizit verfügbare Branch-/Clusterberechtigung. Der finale Stand bleibt auf `codex/redesign/integration`.

## D-046 – Kern-Tokenkontrast nachweisen, Bildflächen offen halten

- Datum: 2026-12-16
- Entscheidung: Die sieben vorgesehenen Design-Token-Paare werden mit reproduzierbaren WCAG-Luminanzwerten dokumentiert. Sechs Paare erfüllen AA für normalen Text; Antique Brass mit 3,91:1 bleibt auf Kanten und Ornamente beschränkt.
- Begründung: Der Nachweis stärkt Q3 ohne Bild-/Overlayflächen oder einen nicht ausgeführten Screenreader-/axe-Lauf zu überbewerten.
- Konsequenz: `contrast-audit-2026-12-16.md` ist Bestandteil der Abnahme. Q3 bleibt `REVIEW`, bis die verbleibenden manuellen/externalen Nachweise vorliegen.

## D-047 – Landing Phase 7.1 auf freigegebene Fantasy-Komposition nachschärfen

- Datum: 2026-12-16
- Entscheidung: Die Startseite erhält die vorhandenen Holz-, Pergament-, Wappen-, Rahmen-, Ornament- und Maskottchen-Assets in einer spürbar ornamentaleren Komposition. Bestehende IDs, Navigation und Handler bleiben unverändert.
- Nachweis: `phase-7-1-landing-acceptance-2026-12-16.md`, Desktop-/Hero-/Tablet-/Smartphone-Screenshots sowie 101/101 JavaScript- und 25/25 Browser-Tests.
- Konsequenz: Die technische Abnahme bleibt `REVIEW`, bis die persönliche Sichtprüfung der Auftraggeberin erfolgt.

## D-048 – Landing-Typografie tatsächlich laden und prüfen

- Datum: 2026-12-16
- Entscheidung: Die freigegebenen Familien werden explizit über die Google-Fonts-CSS-Quelle geladen; lokale Fallbacks bleiben für blockierte externe Fontauslieferung bestehen.
- Nachweis: `document.fonts` enthält geladene FontFace-Einträge für `Cinzel Decorative`, `Almendra` und `Alegreya`; `npm run verify:landing-visual` besteht bei 1440, 768 und 390 px.
- Konsequenz: Die typografische Umsetzung ist technisch nachgewiesen; die persönliche visuelle Endfreigabe bleibt unabhängig davon `REVIEW`.

## D-049 – Landing-Hero folgt der tatsächlichen Navigation

- Datum: 2026-12-16
- Befund: Die `fixed`-Navigation begann außerhalb des Dokumentflusses; dadurch endete der Hero vor der sichtbaren Bildschirmkante und die nächste Sektion erschien zu früh. Die Landing-Drachenanimation war ebenfalls noch aktiv.
- Entscheidung: Die Landing-Navigation wird als `sticky`-Element im Dokumentfluss mit responsiver Höhe geführt. Der Hero erhält `100svh` abzüglich dieser Nav-Höhe; nur die Landing-Drachenanimation wird deaktiviert. Keine DOM-, API- oder Spiellogikänderung.
- Nachweis: Fünf Viewports bestehen Hero-/Nav-Geometrie, Mittelachsen-, Ornament- und Statikprüfung; 101/101 JavaScript- und 25/25 Browser-Tests bestehen.
- Konsequenz: Technischer Layoutstatus `REVIEW`; die persönliche visuelle Endfreigabe bleibt offen.

## D-050 – Persönliche visuelle Freigabe für Phase 7.1

- Datum: 2026-12-16
- Entscheidung: Die Auftraggeberin gibt den Landing-Hero der Phase 7.1 persönlich frei. Titelbanner, Typografie, Positionierung, Abstände, Farbgebung, Hintergrundillustration, statischer Drache, Navigation, Buttons und Ornamente entsprechen den gestalterischen Vorstellungen.
- Status: Phase 7.1 Landing-Teilabnahme `APPROVED`; B-13 und QA-05 sind damit abgeschlossen. Agent 03 bleibt insgesamt `REVIEW`, da Dashboard und Profil nicht durch diese Freigabe abgedeckt sind.
- Konsequenz: Keine weiteren grundlegenden Hero-Designänderungen. Die allgemeine technische Qualitätssicherung und die spätere seitenübergreifende Responsive-Abnahme bleiben offen. Phase 7.2 Dashboard wartet auf die persönliche visuelle Überprüfung, bevor grundlegende Designänderungen begonnen werden.

## D-051 – Lokaler Entwicklungsstack reproduzierbar gestartet

- Datum: 2026-12-17
- Entscheidung: Für die lokale Entwicklung wird die erfolgreiche Abnahmekonfiguration vom 2026-12-16 wiederverwendet: isolierter Keycloak-26.8.1-Container auf Port 8180, PostgreSQL-Container, Quarkus Dev mit H2 auf Port 8080 sowie integrierte Frontend-/SSE-Auslieferung.
- Nachweis: `scripts/start-local-stack.ps1` startet bzw. prüft die Container und Quarkus; Health, Root, OIDC Discovery, Login, `/api/auth/me`, `/campaigns`, `/profile`, `/guide` und Logout bestanden ohne Browser-/HTTP-Fehler.
- Konsequenz: Kein separater Keycloak-Proxy und kein separater SSE-Prozess erforderlich. Keine Design-, API- oder Spiellogikänderung.

## D-052 – Phase 7.8 vor Phase 7.2 technisch abnehmen

- Datum: 2026-12-17
- Entscheidung: Login und Registrierung werden vor dem Dashboard weitergeführt, weil der Auth-Einstieg funktional und visuell blockiert war. Die persönliche Landing-Freigabe bleibt unberührt; Phase 7.2 bleibt bis zur persönlichen Dashboard-Sichtprüfung gesperrt.
- Nachweis: `scripts/verify-local-login-registration.mjs` besteht lokal für interne Login-Route, Keycloak-Login, deutsche Registrierung, falsche Zugangsdaten, gültigen Login, `/api/auth/me`, Dashboard und Logout. Responsive Screenshots für Desktop, Tablet und Smartphone sowie der Registrierungszustand wurden erzeugt.
- Grenze: Das lokale Realm wurde isoliert konfiguriert. Produktionsrealm, Produktions-Registrierungspolitik, Live-Keycloak und persönliche visuelle Login-/Registrierungsfreigabe sind nicht bestätigt; Agent 07/08 bleiben `REVIEW`.

## D-053 – Lokale Keycloak-Schriftdateien und verbundener CSS-Rahmen

- Datum: 2026-12-17
- Entscheidung: Für die zweite visuelle Phase-7.8-Prüfung werden Cinzel Decorative, Almendra und Alegreya als lokale TTF-Dateien im Keycloak-Theme gebündelt. Externe Fontimports bleiben ausgeschlossen.
- Entscheidung: Der bisher aus Einzelbildern zusammengesetzte Dialograhmen wird durch einen durchgehenden CSS-Doppelrahmen mit transparenten Eckornamenten ersetzt. Die bestehenden Ornament-Assets bleiben dekorativ nutzbar, ohne Inhalte zu überdecken.
- Nachweis: Browser-`document.fonts`, Theme-Validator, 1920/1440/1366/Tablet/Smartphone-Screenshots und stabile Button-Geometrie bei Normal/Hover/Fokus sind grün. Interne Loginseite und Landing wurden nicht verändert.

## D-054 – Registrierungsbutton bleibt hell und geometrisch stabil

- Datum: 2026-12-17
- Entscheidung: Der Keycloak-Registrierungslink erhält einen eigenen, spezifischen Zustandsvertrag. Normal bleibt er auf hellem Pergament mit dunkelbrauner Schrift; Hover und Active werden nur leicht dunkler; Fokus nutzt einen goldenen Ring. Keine Bewegung, Skalierung oder Pseudoelement-Verzierung.
- Nachweis: Browsermessung nach Abschluss der 170-ms-Transition bestätigt Normal/Hover/Active/Focus/Reduced Motion, stabile Maße, `transform: none`, versteckte Pseudoelemente und erfolgreiche Registrierung.

## D-055 – Persönliche visuelle Freigabe Phase 7.8 und Entsperrung von Phase 7.2

- Datum: 2026-12-17
- Entscheidung: Die Auftraggeberin gibt die interne Loginseite und die lokal geprüfte Keycloak-Anmeldeseite gestalterisch frei. Dies umfasst Rahmen, Ornamente, Typografie, Farbgebung, Drachenwappen, Maskottchen, Anmeldebutton, Registrierungsbutton sowie die geprüften Button-Zustände und Hover-Effekte.
- Status: AUTH-01 `APPROVED`. Agent 07, AUTH-02, AUTH-03 und Agent 08 bleiben `REVIEW`, weil Live-Keycloak-Auslieferung, nicht persönlich geprüfte Registrierungs-/Recovery-/Verify-/Email-Ansichten sowie Screenreader-/axe-Gates offen sind.
- Konsequenz: Die anmeldungsbedingte Sperre für Phase 7.2 ist aufgehoben. Das Dashboard bleibt bis zur persönlichen visuellen Prüfung auf `READY`; grundlegende Dashboard-Designänderungen beginnen nicht automatisch.

## D-056 – Dashboard als kompakte Chronik auf `REVIEW`

- Datum: 2026-12-17
- Entscheidung: Phase 7.2 wird innerhalb des bestehenden Kampagnen-/Router-/API-Scopes visuell an Mockup 02 angenähert. Navigation, Begrüßungsbereich, Chronik, Kampagnenkarten, Empty States, Schnellzugriff und Neuigkeiten nutzen vorhandene Design-System-Tokens und Assets; Landing und Login bleiben unverändert.
- Nachweis: 102/102 JavaScript-Tests, 4/4 Redesign-E2E-Tests und 10/10 isolierte Dashboard-Visualzustände ohne Pageerrors oder horizontalen Überlauf.
- Status: Phase 7.2 und Agent 03 bleiben `REVIEW`, bis die Auftraggeberin die persönliche Dashboard-Sichtprüfung erteilt. Es wird keine `APPROVED`- oder `INTEGRATED`-Setzung vorweggenommen.

## D-057 – Dashboard-Navigation und Banner mit optischen Sicherheitszonen

- Datum: 2026-12-17
- Entscheidung: Die Dashboard-Navigation verwendet ausschließlich vorhandene, tatsächlich erreichbare Paket-G-Icons: D20 für Kampagnen, Buch für Abenteuerbuch und Person für Profil. Einheitliche 24-px-Boxen, vertikale Zentrierung und kontrastierende Schatten sichern die Erkennbarkeit.
- Entscheidung: Das Begrüßungsbanner trennt freie Holzfläche, rote Titelbannerfläche und den Bereich unterhalb der unteren Verzierung. Die Hauptüberschrift wird unabhängig vom Drachen innerhalb der roten Fläche zentriert; die Beschreibung bleibt vollständig unterhalb der Goldverzierung.
- Nachweis: Vergrößerte Browser-Screenshots für Navigation und Banner sowie Desktop-, Tablet- und Smartphone-Aufnahmen; 102/102 JavaScript- und 4/4 Redesign-E2E-Tests grün.
- Status: Phase 7.2 bleibt `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-058 – Finale Safe Area für die Dashboard-Begrüßungsüberschrift

- Datum: 2026-12-17
- Entscheidung: Die Dashboard-Hauptüberschrift wird nicht mehr nur über den gesamten Bannercontainer positioniert, sondern in einer separaten Safe Area innerhalb der sichtbaren roten Bannerfläche gerendert. Almendra wird nochmals verkleinert und enger gesetzt; oberer Eyebrow, Beschreibung und Drache bleiben außerhalb dieser Text-Safe-Area.
- Nachweis: Vergrößerter Browser-Screenshot des Begrüßungsbanners sowie Desktop-, Tablet- und Smartphone-Nachweise zeigen keinen Kontakt zwischen Buchstaben und Goldornamenten. 102/102 JavaScript- und 4/4 Redesign-E2E-Tests bleiben grün.
- Status: Phase 7.2 bleibt `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-059 – Einzeilige Dashboard-Überschrift auf Desktop

- Datum: 2026-12-17
- Entscheidung: Ab 1024 px wird „Willkommen zurück, Abenteurerin!“ als einzeiliger Almendra-Schriftzug innerhalb der roten Banner-Safe-Area gerendert. Der vorhandene kontrollierte Umbruch bleibt für Tablet und Smartphone erhalten.
- Nachweis: Vergrößerter Browser-Crop des Desktop-Banners sowie Tablet-/Smartphone-Aufnahmen; kein Buchstabe berührt oder verdeckt Goldornamente.
- Status: Phase 7.2 bleibt `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-060 – Persönliche visuelle Freigabe Phase 7.2 Dashboard

- Datum: 2026-12-17
- Entscheidung: Die Auftraggeberin gibt die zuletzt überarbeitete Dashboard-Gestaltung persönlich frei. Die Freigabe umfasst Navigation, Icons, Begrüßungsbanner, Safe-Area-Typografie, Holz-/Pergamentflächen, Farbpalette, Ornamente, statisches Drachenmaskottchen, Chronik, Schnellzugriff, Neuigkeiten und die geprüfte responsive Darstellung.
- Nachweis: 102/102 JavaScript-Tests, 4/4 Redesign-E2E-Tests, 12/12 isolierte Visualzustände und vergrößerte Browsernachweise für Navigation und Begrüßungsbanner sind grün; die persönliche visuelle Prüfung wurde am 2026-12-17 erteilt.
- Status: Phase 7.2 und B-17 `APPROVED`. Agent 03 bleibt insgesamt `REVIEW`, da die Profilabnahme offen ist. Phase 7.3 Abenteuerverwaltung wird vorgemerkt; grundlegende Designänderungen starten erst nach der persönlichen visuellen Prüfung.

## D-061 – Phase 7.3 Kampagnenerstellung bleibt bis zur Sichtprüfung auf `REVIEW`

- Datum: 2026-12-17
- Entscheidung: Die Kampagnenerstellung wird innerhalb des bestehenden Create/Edit-, API- und Upload-Scope visuell an Mockup 03 angenähert. Die persönlich freigegebenen Landing-, Dashboard- und Login-Flächen bleiben unverändert. Weitere grundlegende Abenteuerverwaltungsänderungen starten erst nach persönlicher visueller Prüfung.
- Nachweis: Bibliotheks-/Pergament-/Rahmen-/Icon-Assets, 102/102 JavaScript-Tests, 2/2 gezielte Browser-Tests, 14/14 bestehende Redesign-Routen und 9 isolierte Visualzustände über sechs Responsive-Breiten sind grün.
- Status: Phase 7.3 und Agent 04 bleiben `REVIEW`; persönliche visuelle Freigabe sowie vollständige Journey-/Visual-QA stehen aus.

## D-062 – Phase 7.3.1 verwendet den Keycloak-inspirierten Nine-Slice-Formularrahmen

- Datum: 2026-12-18
- Entscheidung: Der äußere Rahmen der Kampagnenerstellung wird mit vier festen Eckornamenten und vier nicht wiederholten, exakt zwischen den Ecken eingepassten Kanten gerendert. Das Muster bleibt auf `.campaign-create-card` scoped, damit freigegebene Seiten unverändert bleiben.
- Nachweis: Vergrößerte Desktop-, Tablet- und Smartphone-Screenshots zeigen durchgängige Rahmenlinien ohne sichtbare Übergangsnähte oder rechteckige Restflächen. Der dynamische untere Innenabstand hält Schalter und Buttons aus dem Ornamentbereich. 102/102 JavaScript- und 14/14 Browser-Tests bestehen; 13 Visualzustände einschließlich vier Eck-Nahaufnahmen wurden erzeugt.
- Status: Phase 7.3.1, B-19 und Agent 04 bleiben `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-064 – Phase 7.3.1 baut den Formularrahmen vollständig als CSS-Rahmen neu auf

- Datum: 2026-12-18
- Entscheidung: Die vorherige Rastergrafik-/Kantenkonstruktion wird verworfen. Im Campaign-Create-Markup bleiben keine `dk-frame__edge`-Elemente und kein `dk-frame`-Wrapper zurück. Der Rahmen besteht ausschließlich aus einem geschlossenen CSS-Doppelrahmen; vier eingerückte Dialog-Eckornamente werden unabhängig davon als Dekoration gerendert.
- Begründung: Rahmenlinien dürfen nicht von transparenten Rastergrafiken, Schnittkanten oder freistehenden Linienenden abhängen. Die Dekorornamente berühren die Rahmenlinien nicht und können daher keine Verbindungen vortäuschen oder Inhalte überdecken.
- Nachweis: Vollständige Desktop-, Tablet- und Smartphone-Screenshots sowie vier Eck-Nahaufnahmen bei 100 % und 200 %. Sichtprüfung bestätigt geschlossene CSS-Rahmenlinien und keine Überlappung mit Titel, Sichtbarkeitsschalter oder Buttons. 102/102 JavaScript- und 14/14 Browser-Tests bleiben bestehen.
- Status: Phase 7.3.1, B-19 und Agent 04 bleiben `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-063 – Phase 7.3.1 ersetzt die segmentierten Kanten durch einen durchgehenden CSS-Doppelrahmen

- Datum: 2026-12-18
- Entscheidung: Die segmentierten Edge-Bilder aus D-062 werden für die Kampagnenerstellung nicht mehr gerendert. Ein durchgehender `3px double`-CSS-Rahmen läuft unter den vier unverzerrten, transparenten Eckornamenten; die dynamische Safe-Area schützt Formularinhalte vor den Ornamenten.
- Begründung: Die neue Konstruktion beseitigt das im Detailnachweis sichtbare Risiko von Schnittkanten, Lücken und freistehenden Linienenden, ohne freigegebene Ansichten oder die bestehende Funktionalität zu verändern.
- Nachweis: Tatsächlich gerenderte Browser-Screenshots aller vier Ecken bei 100 % und 200 % sowie vollständige Desktop-/Tablet-/Smartphone-Nachweise. 102/102 JavaScript- und 14/14 Browser-Tests bestehen; 19 Visualzustände wurden erzeugt.
- Status: Phase 7.3.1, B-19 und Agent 04 bleiben `REVIEW`; persönliche visuelle Freigabe steht aus.

## D-065 – Persönliche visuelle Freigabe Phase 7.3.1 und verbindliche Rahmenreferenz

- Datum: 2026-12-18
- Entscheidung: Die Auftraggeberin gibt die Kampagnenerstellung und insbesondere die neue CSS-Doppelrahmenkonstruktion persönlich frei. Für vergleichbare zukünftige Formulare gilt verbindlich: geschlossener CSS-Doppelrahmen, unabhängig eingerückte Dekorornamente, dynamische Inhalts-Safe-Area und keine Rastergrafiken als Rahmenverbindungen.
- Abgrenzung: Landing, Dashboard, Login und alle bereits freigegebenen Seiten bleiben unverändert. Agent 04 und Phase 7.3 insgesamt bleiben `REVIEW`, weil weitere Abenteuerverwaltungs-/Journey-Abnahmen offen sind.
- Nachweis: Persönliche visuelle Prüfung am 2026-12-18; technische Nachweise 102/102 JavaScript, 14/14 Browser und 19 gerenderte Visualzustände bleiben gültig.
- Status: Phase 7.3.1 und B-19 `APPROVED`; Phase 7.3.2 ist als nächster Abschnitt vorgemerkt und wartet vor grundlegenden Designänderungen auf persönliche visuelle Prüfung.

## D-066 – Phase 7.3.2 übernimmt den freigegebenen Formularrahmen scoped für die Detailansicht

- Datum: 2026-12-18
- Entscheidung: Die Kampagnen-Detailansicht und das Bearbeitungsformular verwenden den verbindlichen Phase-7.3.1-Rahmenvertrag: geschlossener CSS-Doppelrahmen, unabhängig eingerückte Dekor-Eckornamente und dynamische Safe-Areas. Rollen-, Formular-, Karten- und Aktionsbereiche wurden visuell vereinheitlicht, ohne API-, Navigations- oder Funktionsverträge zu ändern.
- Abgrenzung: Die Kampagnenerstellung, Landing, Dashboard, Login und alle bereits persönlich freigegebenen Ansichten bleiben unverändert. Die Detailansicht wird nicht als persönlich freigegeben behandelt.
- Nachweis: 102/102 JavaScript, 3/3 gezielte Detail-E2E, 17/17 kombinierte Redesign-E2E, sechs responsive Breiten und 17 gerenderte Visualzustände einschließlich 100-%-/200-%-Rahmenecken.
- Status: Phase 7.3.2, B-20 und Agent 04 bleiben `REVIEW`; persönliche visuelle Prüfung sowie Live-/produktive Datenzustände stehen aus.

## D-067 – Phase 7.3.2 übernimmt die Phase-7.3.1-Safe-Area für Kopfzeilenaktionen

- Datum: 2026-12-18
- Entscheidung: Der zunächst sichtbare kleine UI-Rest wurde als `#cdStatus` mit überschriebenem `[hidden]`-Verhalten identifiziert und nicht als Dekoration entfernt. Die Statusfläche wird bei verborgenem Zustand zuverlässig aus dem Layout genommen. `#cdBackTop` und das Rollenbadge bleiben funktional und werden unterhalb der oberen Eckornamente angeordnet.
- Rahmenvertrag: Der Detailrahmen bleibt exakt auf die persönlich freigegebene Phase-7.3.1-CSS-Doppelrahmenlösung scoped; die Kampagnenerstellung wird nicht verändert.
- Nachweis: 3/3 Detail-E2E mit Überlappungsassertion, aktualisierte 17 Visualzustände sowie Desktop-, Tablet-, Smartphone- und 100-%-/200-%-Eckprüfungen.
- Status: Phase 7.3.2, B-20 und Agent 04 bleiben `REVIEW`.

## D-068 – Phase 7.3.2–7.3.5 werden gesammelt zur visuellen Abnahme übergeben

- Datum: 2026-12-18
- Entscheidung: Die noch offenen Bereiche der Phase 7.3 werden gesammelt bearbeitet. Die Detailansicht enthält bereits die Bearbeitungsfunktionen; es wird keine doppelte Editieransicht angelegt. Spieler-, Rollen-, Einladungs-/Anfrage-, Dialog- und Review-Anpassungen werden ausschließlich für tatsächlich vorhandene UI-Zustände umgesetzt.
- Verbindliche Referenzen: Phase 7.3.1 bleibt unverändert `APPROVED`; ihr geschlossener CSS-Doppelrahmen und die Safe-Area gelten für die Detail- und Formularansichten. Gemeinsame Dialog-, Button- und Icon-Muster werden bevorzugt.
- Nachweis: 102/102 JavaScript, 2/2 gezielte Management-E2E, 19/19 kombinierte Redesign-E2E, responsive Overflow-Matrix und 11 gerenderte Visualzustände.
- Abgrenzung: Keine neue API, Spiellogik, Route oder nicht vorhandene Funktion wurde erfunden. Live-Keycloak/SSE/produktive Daten sind nicht als bestanden behauptet. Phase 7.4 wurde nicht begonnen.
- Status: Phase 7.3.2–7.3.5, B-20 und Agent 04 bleiben `REVIEW`; Phase 7.3.6 ist ausschließlich persönliche Endabnahme.

## D-069 – Phase 7 wird technisch gesammelt bis zur persönlichen Endabnahme umgesetzt

- Datum: 2026-12-18
- Entscheidung: Die verbleibenden technisch lösbaren Phase-7-Bereiche 7.3.2–7.9 werden ohne Zwischenstopp zwischen Unterphasen bearbeitet. Die bereits persönlich freigegebenen Bereiche 7.1, 7.2, 7.3.1 und 7.8 bleiben geschützt; neue Styles sind über Routenklassen begrenzt.
- Nachweis: 102/102 JavaScript, 19/19 relevante Browser-/Accessibility-/Docking-Prüfungen, Maven-Testlauf, Recovery-/Realm-Validatoren, 78 gerenderte Visualzustände ohne Pageerrors/Überläufe und zentrale Review-Galerie.
- Abgrenzung: Keine neue Produktfunktion, API-, Backend-, Auth-, SSE- oder Spiellogik wurde eingeführt. Die Galerie enthält keine Zugangsdaten. Live-Deployment und produktive Abnahme wurden nicht als erledigt behauptet.
- Status: Neu bearbeitete Bereiche bleiben `REVIEW`; Phase 7.10 ist ausschließlich persönliche Endabnahme.

## D-070 – Phase 8 Quality-Workflow und Release-Build-Property

- Datum: 2026-12-19
- Entscheidung: Die CI erhält einen nicht deployenden Quality-Workflow für Frontend, Browser, Keycloak-Theme, Maven, Produktionspaket und Container-Builds. Der Dockerfile-Produktionsbuild setzt das PostgreSQL-Datasource-Kind explizit, damit unabhängige lokale Maven-Profiländerungen den Release-Build nicht brechen.
- Begründung: Der Produktionsbuild scheiterte ohne diese Property nach einer unabhängigen Entfernung der gemeinsamen Datasource-Kind-Konfiguration. Die Konfigurationsänderung selbst wurde nicht überschrieben; URLs und Secrets bleiben Laufzeitkonfiguration.
- Nachweis: Maven-Test und Produktionspaket bestanden; Browser 32/32 seriell; Docker lokal wegen fehlendem Daemon nicht ausführbar und daher nur im CI-Gate vorbereitet.
- Status: Technisch vorbereitet, kein produktives Deployment, keine persönliche Gesamtfreigabe.

## D-071 – Entfernung der globalen Legacy-Hintergrundanforderung

- Datum: 2026-12-19
- Entscheidung: `body` lädt nicht mehr global `app/images/Background-green.png`. Migrated routes own their visual background through scoped design-system rules; accessible purple theme and approved route backgrounds remain available through their higher-specificity selectors.
- Nachweis: Statische Browsermessung für `/`, `/guide` und `/campaigns` ohne Pageerrors; Dashboard dekodierte Ressourcen sanken von ca. 7,77 MB auf ca. 3,33 MB, und `Background-green.png` wird nicht mehr angefordert.
- Status: Technisch umgesetzt; persönliche visuelle Freigaben bleiben unverändert.

## D-072 – Phase 9.5 kontrolliertes Dependency-Update

- Datum: 2026-12-19
- Entscheidung: Die dokumentierten Dev-/Test-Risiken werden kontrolliert über `vitest` 4.1.12, Vite 8.4.4 und `ws` 8.23.4 aktualisiert. Unabhängige Lockfile-Änderungen bleiben erhalten.
- Nachweis: `npm ci`, `npm audit` und `npm audit --omit=dev` melden 0 Schwachstellen; JS- und Browserregression bestanden.
- Status: Technisch umgesetzt und durch Remote-Run 50485433178 vollständig bestätigt; finale persönliche/live Abnahme offen.

## D-073 – Axe als reproduzierbarer Quality-Gate-Schritt

- Datum: 2026-12-19
- Entscheidung: `axe-core 4.14.1` wird über `npm run audit:axe` auf 13 kontrollierten Routen ausgeführt und in CI eingebunden.
- Nachweis: 13/13 Routen, 0 Violations. Manuelle Screenreader-Prüfung bleibt separat und wird nicht durch axe ersetzt.
- Status: Technisch umgesetzt; Gate bleibt `REVIEW`.

## D-074 – CI-Backend ohne Dev-Portforwarding

- Datum: 2026-12-19
- Entscheidung: Der Quality-Workflow ruft Backend-Tests mit `-P '!dev'` auf, weil das lokale Dev-Profil in CI unautorisiert `kubectl port-forward svc/postgres` startete.
- Nachweis: Der frühere Lauf `50456845927` scheiterte genau an dieser Portweiterleitung; lokaler Nicht-Dev-Maven-Test ist bestanden. Neuer Remote-Lauf folgt nach Push.
- Status: Korrigiert; Remote-Run 50485433178 bestätigt Backend, Produktionspaket und Container-Builds.

## D-075 – Kein produktiver Deployment-Versuch ohne Autorisierung

- Datum: 2026-12-19
- Entscheidung: LeoCloud/Kubernetes wurden ausschließlich read-only beziehungsweise per Client-Dry-Run geprüft. Es wurde kein produktiver Deploy, kein Rollout und kein Branch-Schutz umgangen.
- Begründung: Docker-Daemon, Cluster-Credentials und autorisierte OIDC-Laufzeitparameter fehlen; zusätzlich bleiben Keycloak-Probes, Image-Pinning, Beispiel-Secret und Rollback-Härtung offen.
- Status: Release-Vorbereitung `REVIEW`; Blocker B-24/B-25/B-27/B-28 aktiv.

## D-076 – Dependabot-Branch-Differenz transparent halten

- Datum: 2026-12-19
- Entscheidung: Die drei von GitHub gemeldeten Warnungen des Default-Branches werden nicht als gelöst behauptet. Der Integrationsbranch ist mit lokalem und Remote-Production-Audit sauber; der Default-Branch wird erst nach autorisiertem Merge separat aktualisiert und geprüft.
- Status: Integrationsbranch `APPROVED` für den Dependency-Gate; Default-Branch-Refresh bleibt B-30 `REVIEW`.

## D-077 – Deployment-Härtung ohne Live-Rollout

- Datum: 2026-12-19
- Entscheidung: Keycloak-Probes, digest-gepinntes Imagor, placeholder-only Secret-Beispiele, statische Manifestvalidierung und ein bestätigungspflichtiger Rollback-Helper werden im Integrationsbranch vorbereitet.
- Nachweis: `npm run verify:deployment-manifests` bestanden; Keycloak-Probes und Imagor-Pin sind in den Produktions-/Dev-Manifests enthalten.
- Abgrenzung: Ohne autorisierten Clusterzugriff werden keine Rollouts, Probe-Abnahmen oder Rollbacks ausgeführt.
- Status: Technisch vorbereitet, Release-Gate bleibt `REVIEW`.

## D-078 – Finaler Remote-Nachweis der Deployment-Härtung

- Datum: 2026-12-19
- Entscheidung: Der Quality-Workflow bleibt clusterunabhängig für statische Manifestprüfungen; serverseitige Kubernetes-Validierung wird weiterhin nur im autorisierten Deployment-Workflow ausgeführt.
- Nachweis: Remote-Run `50489997227` besteht Frontend, Backend, axe, Audits, Manifestvalidierung und beide Container-Builds.
- Status: Technische CI-Gates bestanden; Live-Rollout und persönliche Gesamtabnahme bleiben `REVIEW`.

## D-079 – Phase 9.4.1 scoped visual corrections

- Datum: 2026-12-20
- Entscheidung: KOR-01 bis KOR-04 werden ausschließlich über scoped View-/CSS-/Theme-Regeln und vorhandene Assets nachgeschärft. Bereits persönlich freigegebene Grundgestaltungen bleiben geschützt.
- Nachweis: 18/18 JavaScript-Dateien mit 102/102 Tests, 12 authentifizierte Guide-/Dashboard-Layouts ohne horizontalen Überlauf, lokale Keycloak-Login-/Registrierungsreise mit Font-, Fokus-, Reduced-Motion- und Button-Geometrieprüfung.
- Authentifizierungsregel: Ein HTTP-200-HTML-Fallback gilt nicht als Login. Der Nachweis verlangt bei `/api/auth/me` HTTP 200 und JSON-Inhalt.
- Status: Technisch umgesetzt; KOR-01 bis KOR-04 bleiben bis zur persönlichen visuellen Endabnahme `REVIEW`.

## D-080 – Lokale Regression nach Phase 9.4.1

- Datum: 2026-12-20
- Entscheidung: Die Phase-9.4.1-Korrekturen werden gegen den laufenden lokalen Stack erneut mit Axe und der vollständigen Playwright-Suite geprüft.
- Nachweis: Axe 13/13 Routen ohne Violations; Playwright 32/32 bestanden. Die `incomplete`-Axe-Befunde und der manuelle Screenreader-Test bleiben ausdrücklich separat offen.
- Status: Lokale technische Gates nachgewiesen; persönliche visuelle, manuelle Screenreader-, Live-OIDC/SSE- und Deployment-Gates bleiben `REVIEW`.

## D-081 – KOR-02 Scroll-Indikator im Layoutfluss

- Datum: 2026-12-20
- Entscheidung: Der Scroll-Indikator bleibt als Flex-Kind im Hero und erhält einen zugänglichen Button mit einer direkten Scrollaktion zur Folgesektion. Die Hero-Höhe wächst bei Platzmangel automatisch.
- Nachweis: 7/7 Browser-/Zoomzustände ohne Clipping oder horizontalen Überlauf; minimale gemessene Abstände 28,99 px zur Buttongruppe und 26,05 px zum Hero-Rand; 7/7 Klickinteraktionen erfolgreich.
- Status: Technisch umgesetzt; KOR-02 bleibt bis zur persönlichen Sichtprüfung `REVIEW`.
