# Dicekeeper – Frontend Audit

## Zweck und Prüfgrenze

Diese Bestandsaufnahme wurde am 2026-12-08 aus dem vorhandenen Repository erstellt. Sie beschreibt den tatsächlich auffindbaren Frontend-Code und trennt beobachtete Implementierung von Spezifikation, OpenSpec-Planung und unvollständigen Pfaden.

Nicht verändert wurden Anwendungs-, Backend-, Keycloak-, Build- oder Testdateien. Neu angelegt wurden ausschließlich die fünf Dateien unter `docs/redesign/`.

Geprüfte Hauptbereiche:

- SPA-Einstieg, Hash-Router und alle registrierten Routen in `src/main/resources/META-INF/resources/app/`.
- Views, Komponenten, Services, CSS, statische Assets und `index.html`.
- Frontend-Tests in `tests/js/` und `tests/e2e/`.
- Backend-Ressourcen, Authentifizierung und Medienpfad als Abhängigkeit der UI.
- `openspec/`, `specs/` und `.agents/` als Planungs- und Arbeitskontext.

## Ergebnis in Kürze

Dicekeeper ist eine modulare, aber nicht bundler-basierte ES-Modul-SPA. Das Rendering erfolgt überwiegend per `innerHTML`; Navigation erfolgt über einen Hash-Router. Die Produktoberfläche besteht aus Marketing-/Login-Seiten, Kampagnen- und Charakterverwaltung sowie drei Spielansichten für DM, Spieler und Tischdisplay.

Der aktuelle Frontend-Bestand ist funktional breit, visuell aber aus mehreren historischen UI-Schichten zusammengeführt. Die größten Redesign-relevanten Befunde sind:

1. `style.css` ist global, 3.564 Zeilen lang und enthält zusammengeführte Tokens aus mehreren früheren UIs. Es existieren parallele Tokenfamilien (`green-*`, `accent-*`, `glass-*`, `pv2-*`, `table-*`) sowie viele Inline-Styles.
2. `PlayerView` hat getrennte Desktop- und Mobile-Markups plus doppelte Handler für Abstimmungen, Würfel und Notizen.
3. Kampagnenkarten-, Würfel-, Spielerlisten- und Statusmuster werden in mehreren Views separat aufgebaut.
4. Die Oberfläche mischt Deutsch und Englisch, z. B. `Getting Started`, `Create Character`, `Back`, `Public`, `Notifications`, `Loading` neben deutschen Texten.
5. Authentifizierung, SSE-Reconnect und Account-Löschung sind bereits als wichtige technische UX-Flows implementiert und dürfen bei einem UI-Redesign nicht als reine Visualisierung behandelt werden.

## Frontend-Architektur

```text
index.html
└── app/main.js
    ├── services/theme.js
    ├── services/auth.js + Fetch-Interceptor
    ├── router.js (Hash-Routing)
    └── Views
        ├── öffentliche Flows: Landing, Guide, Login
        ├── Verwaltung: Profile, Campaigns, CampaignCreate, CampaignDetail
        ├── Charaktere: Select, Create, Review
        └── Spiel: Cockpit, GM, Player, Table
```

`main.js` importiert alle regulären Views statisch. Die KI-Testseite wird nur über `/dev/ki-test` dynamisch geladen. `router.js` entfernt vor jedem View-Wechsel `has-header`, scrollt nach oben und ruft die Cleanup-Funktion des vorherigen Views auf. Ein unbekannter Hash rendert einen einfachen Inline-404.

Die Authentifizierung wird beim Start über `installAuthFetchInterceptor()` installiert. Geschützte API-Aufrufe erhalten `X-Requested-With: JavaScript`; Status 499 und externe Redirects lösen einen zentralen Recovery-Zustand aus.

## Abdeckungs- und Statusmatrix

| Bereich | Tatsächlich implementiert | Unvollständig/auffällig | Nur geplant bzw. nicht als Produkt-UI belegt |
|---|---|---|---|
| Landing, Login, Guide | Ja | Sprachmix, eingeschränkte Navigation | keine wesentliche Lücke im aktuellen Scope |
| Kampagnen anlegen/listen/ansehen/editieren | Ja | mehrere getrennte Form-/Map-Implementierungen | Story-Presets und KI-Generierung sind laut Spezifikation nicht Bestandteil des Baselinescopes |
| Charakter anlegen/auswählen/reviewen | Ja | wiederverwendbare Auswahl-/Formbausteine fehlen; Englisch/Deutsch gemischt | Level-/Progressionsautomatisierung |
| DM-Cockpit und Karteneditor | Ja | sehr komplexer Zustand, doppelte Map-Toolbar-Pfade | taktische Erweiterungen außerhalb der aktuellen Map-Spezifikation |
| Live-DM-Spiel | Ja | viele inline erzeugte Teil-UIs; Fehlerbehandlung nicht überall sichtbar | Combat-Automation und Progression |
| Spieleransicht | Ja, Desktop und Mobile | doppelte Render-/Handlerlogik, UI und Datenlogik eng gekoppelt | serverpersistente Notizen sind nicht belegt; aktuell `localStorage` |
| Tischdisplay | Ja | Fullscreen ohne globale Navigation, geringer Fallback-Inhalt | keine zusätzliche Tischfunktion aus dem Quellcode ableitbar |
| Benachrichtigungen | Ja | Texte überwiegend Englisch; Polling an Header-Lebenszyklus gebunden | keine weitere Benachrichtigungs-UI belegt |
| Auth-Recovery/SSE-Recovery | Ja | muss visuell in allen Spielansichten konsistent bleiben | kein alternativer Auth-Provider im Frontend |
| KI-Playground | Dev-only implementiert | versteckte Route, separater CSS-/API-Pfad | kein Beleg für produktive KI-Integration |
| Audio, Discord, Regelhilfe, Session-Recaps, Kampagneninhalte, Combat-Automation | nein | nur mögliche Planungsartefakte | aktive OpenSpec-Änderungen, siehe unten |

## Funktionen, die bei einem Redesign erhalten bleiben müssen

- Keycloak-Login, Registrierung/Passwortflüsse im externen Provider, Logout und sicherer Rücksprung zur ursprünglich angeforderten Hash-Route.
- Auth-Recovery bei abgelaufener Sitzung: gecachter Player allein darf keinen Zugriff gewähren; parallele Expiry-Erkennung muss zu einem Recovery-Fluss zusammenlaufen.
- Kampagnen: öffentlich/private Sichtbarkeit, Kapazitätsgrenze, DM-only-Story, Kampagnenentwurf im Session Storage, Kartenverwaltung und Startvoraussetzungen.
- Mitgliedschaft: Beitreten, Verlassen, DM-Kick, Rollen und Character-Status `NONE/PENDING/APPROVED/REJECTED`.
- Charakterbibliothek: Referenzdaten, mehrstufige Erstellung, Ability-Scores, Kampagnenauswahl, Review und zustandsabhängige Editierbarkeit.
- Karten: bis zu fünf Karten, aktive Karte, Upload/Preview/Löschen, Marker, Markergruppen, Fog of War, Undo, Zoom/Pan/Reset und responsive Fallback-Bilder.
- Live-Spiel: SSE-Events für Turn, HP, Dice, Marker, Fog, Campaign-Updates und State-Reset; Reconnect, Snapshot-Reconciliation, stale/revoked/unavailable Zustände.
- DM-Funktionen: Spielerstatus, HP ändern, Turn weitergeben, Würfeln, Decisions erstellen/auflösen, Charakterdetails sowie Table-View öffnen.
- Player-Funktionen: Character-Übersicht, HP/Party/Turn, Würfel inklusive manueller Eingabe, Abstimmungen, Karte mit Fog of War und kampagnenbezogene lokale Notizen.
- Tischdisplay: immersive read-only Karte, Spielerreihenfolge, HP, aktiver Turn, letzte Würfelaktion und Live-Status.
- Profil: Avatar-Upload, Username/Anzeigename, Farbschema, Logout und explizite Account-Löschung mit sicherer Fehlermeldung/Retry.
- Notification-Panel: unread count, Polling, Mark-all-read, Referenznavigation und Cleanup beim View-Wechsel.
- Barriereärmere Farbvariante, sichtbare Live-Status-Texte und reduced-motion-Regeln.

## Wiederkehrende UI-Probleme

### Struktur und Konsistenz

- Globale CSS-Regeln sind nicht nach View isoliert; Selektoren wie `.player`, `.card`, `.btn`, `.container` und `.footer` werden von unterschiedlichen Screens mit unterschiedlichen Semantiken benutzt.
- `style.css` dokumentiert selbst, dass es CSS früherer Seiten zusammenführt. Dadurch bleiben alte Token und parallele Benennungen gleichzeitig aktiv.
- Views erzeugen Markup, Styles und Event-Handler in derselben Funktion. Das erschwert konsistente Zustände für Loading, Error, Empty und Success.
- Inline-Styles und `onclick`-Handler existieren neben zentralen Klassen und `addEventListener`.

### Sprache und Content

- Deutsch und Englisch sind nicht systematisch getrennt oder lokalisiert. Beispiele: `Create Character`, `Step 1`, `Back`, `Loading classes`, `Notifications`, `Mark all as read`, `Public`, `Pending`.
- Statuswerte aus Backend und UI werden teilweise direkt angezeigt (`DM`, `PLAYER`, `PENDING`, `APPROVED`) und teilweise übersetzt.
- Fehlermeldungen werden teils als Toast, teils als Inline-Text, teils als `alert`/Browserbestätigung behandelt.

### Interaktion und Accessibility

- Positiv: `liveStatus` nutzt `role=status`, `aria-live` und tastaturbedienbare Recovery-Buttons; Formulare verwenden teilweise Labels, Descriptions und `role=alert`; Modal-Cleanup berücksichtigt Escape.
- Uneinheitlich: Icon- und Emoji-Buttons haben oft nur `title`, nicht immer ein sichtbares oder auslesbares Label; der Header-Theme-Button hat ein `title`, die Landing-Variante ein Textlabel.
- Der globale Viewport setzt `user-scalable=no`; das erschwert Zoom für Nutzer mit Sehbeeinträchtigung.
- Canvas-Interaktion unterstützt Maus, Wheel und Touch, aber der Quellcode weist keinen gleichwertigen Tastaturpfad zum Verschieben von Markern aus.
- Focus-Management für Sidebar, Modals und Mobile Drawer ist nicht als durchgängiges Muster erkennbar.

### Responsive Verhalten

- Es gibt viele Breakpoints, aber keine zentrale responsive Designsystem-Regel. Hauptwerte sind 1280/1180/1100/980/900/768/700/680/640/600/480 px.
- `PlayerView` hat einen eigenen Mobile-Tab-/Drawer-Aufbau; `dmWorkspace` schaltet bei 700 px auf eine kompakte Layout-Preset-Variante. Andere Views nutzen primär CSS-Umbruch.
- Tablet ist kein klar benannter Zielzustand; es entsteht meist aus Desktop-CSS plus einem der Breakpoints.
- `TableView` und `GMView` sind auf immersive bzw. komplexe große Layouts ausgelegt; ein kleiner Viewport-Fallback ist vorhanden, aber nicht für jede Funktion gleichwertig.

## Backend-, Medien- und Authentifizierungsabhängigkeiten

Die UI ist nicht standalone. Nahezu jeder geschützte Screen hängt von `/api/auth/me` und einem lokalen `Player` ab. Wichtige API-Gruppen:

| UI-Bereich | Verwendete API-Gruppen |
|---|---|
| Auth/Recovery | `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`, 499-Expiry-Verhalten |
| Profil/Deletion | `/api/player/...`, `/api/player/.../upload-profile-picture`, `/api/account` |
| Kampagnen | `/api/campaign`, `/api/campaign/player/...`, `/api/campaign/public/all`, `/api/campaign-player/...` |
| Charaktere | `/api/character/...`, `/api/classes`, `/api/background/all`, `/api/ability/all`, `/api/character-ability/...` |
| Notifications | `/api/notification/player/...`, `/api/notification/:id/read` |
| Live Game | `/api/campaign/:id/game/state`, `/turn`, `/hp`, `/dice`, `/player-active`, `/decision`, `/vote` |
| Map/Fog | `/game/map-markers`, `/game/map-marker`, `/game/map-group`, `/game/fog-exploration`, `/selected-map`, `/upload-map` |
| Live transport | `/api/campaign/:id/sse` via `EventSource` |
| Medien | `/uploads/*`, optional `/img?...` Imagor; Original-Fallback bleibt erforderlich |

Die serverseitige Autorität und Rollenprüfung liegt im Backend. Ein UI-Redesign darf daher keine Client-only-Berechtigungsannahme einführen oder Status- und Reviewwerte als frei editierbar behandeln.

## OpenSpec-, specs- und Agentenbestand

- `openspec/specs/` enthält den akzeptierten aktuellen Baseline-Kontext für Account Access/Deletion, Campaign Management/Maps/Membership, Character Library/Review, Group Decisions, Live Play/Synchronization, Media Assets, Notifications, Player Profiles, Session Views und Entwicklung/Edge Routing.
- `openspec/changes/archive/2026-09-22-document-dicekeeper-baseline/` dokumentiert die Baseline-Erstellung; daraus stammen die für das Redesign relevanten Capability-Grenzen.
- Aktive oder offene Änderungsentwürfe betreffen `add-campaign-content-and-session-records`, `add-combat-automation-and-character-progression`, `add-ai-campaign-assistance-and-session-recaps`, `add-rule-assistance`, `add-audio-transcription`, `add-discord-integration` und `correct-character-library-boundaries`. Diese sind Planung bzw. Korrektur, nicht automatisch implementierte UI.
- `specs/live-session-recovery.plan.md` ist ein zusätzlicher Plan für Live-Session-Recovery.
- `.agents/skills/` enthält ausschließlich die OpenSpec-Arbeitsanweisungen `openspec-apply-change`, `openspec-archive-change`, `openspec-explore`, `openspec-propose`, `openspec-sync-specs` und `openspec-update-change`. Diese sind Prozesskontext und kein Beleg für eine vorhandene Produktfunktion.
- Unter `specs/` liegt zusätzlich nur `live-session-recovery.plan.md`; es ergänzt die Recovery-Testplanung, ist aber keine Frontend-Route oder UI-Implementierung.
- `src/main/resources/META-INF/resources/skills/dicekeeper-stories/SKILL.md` und `llms.txt` werden in Landing/Agent-Skills verlinkt; das ist ein statischer Agenten-Workflow, keine integrierte KI-Kampagnenfunktion.

## Schlussfolgerung für die nächste Redesign-Phase

Die nächste Phase sollte zunächst ein explizites UI-Inventar mit Zustandsmodellen für Auth, Kampagne, Review, Map und Live-Reconnect als Grundlage verwenden. Die Dokumente hier beschreiben Befunde und Erhaltungsanforderungen; sie legen weder visuelle Zielentscheidungen noch eine neue Informationsarchitektur fest.

