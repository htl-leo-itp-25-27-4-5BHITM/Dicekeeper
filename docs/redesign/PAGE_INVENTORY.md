# Dicekeeper – Page Inventory

Alle Routen stammen aus `src/main/resources/META-INF/resources/app/main.js`. Der Router ist hash-basiert; die URL-Form lautet daher `/#/...`. `:id` und `:cpId` sind dynamische Pfadsegmente.

## Öffentliche und Auth-Seiten

| Route | Datei | Layout/Komponenten | Funktionalität | UI-Befunde |
|---|---|---|---|---|
| `/` | `views/LandingView.js` | Marketing-Landingpage, eigene `lp-*` Klassen, `agentSkills` | Hero, Feature-Karten, Ablauf, KI-Skills-Prompt kopieren, Skill herunterladen, `llms.txt` öffnen, Guide/Login, Farbschema | Eigenständige visuelle Welt neben App-Header; viele Marketingtexte, teils Englisch; smooth scrolling/Animationen; Authenticated User wird direkt nach `/campaigns` umgeleitet |
| `/guide` | `views/GuideView.js` | optionaler App-Header, eigener Guide-Topbar, Inhaltsverzeichnis, `guideContent.js` | Kapitel/Schritte/Funktionen aus Datenquelle rendern, Stats, Quicklinks und Scroll-Navigation | Doppelte Navigationsleiste bei eingeloggten Nutzern; Guide nutzt eigene Layoutlogik und eigene Begriffe |
| `/login` | `views/LoginView.js` | Login-Card, eigene Login-Illustration/Animation | Keycloak-Weiterleitung, Callback-Synchronisierung, Logout-/Keycloak-Fehler, Session-Expiry, Account-Deletion-Resume | Fehlermeldungsdetail kann technisch wirken; eigene visuelle Tokens; Login ist bewusst ohne App-Header |

## Profil und Kampagnenverwaltung

| Route | Datei | Layout/Komponenten | Funktionalität | UI-Befunde |
|---|---|---|---|---|
| `/profile` | `views/ProfileView.js` | App-Header, zentrierte Card, Avatar-Upload, Theme Toggle, Danger Zone | Player laden, Avatar hochladen, Username/Anzeigename speichern, Theme umschalten, Logout, Account mit `LÖSCHEN`-Bestätigung löschen | Viele Inline-Styles; Account-Löschung und normale Aktionen visuell dicht beieinander; Avatar-Änderung ist klickbarer Kreis statt sichtbarem Formularcontrol |
| `/campaigns` | `views/CampaignsView.js` | App-Header, Container, persönliche/public Campaign Cards, Add-Button | eigene Kampagnen und öffentliche Kampagnen laden, Status/Role ableiten, öffnen, neue Kampagne, DM-Löschen, Logout | Topbar enthält Logout statt Profilnavigation; Kartenklick und Delete-Button müssen sauber getrennt bleiben; leerer Zustand nur als kurze Meldung |
| `/campaign/new` | `views/CampaignCreateView.js` | App-Header, Form-Card, Map-Upload/Preview, Public/Private Switch | Name, Beschreibung, DM-only Story, Spielerlimit, Sichtbarkeit, mehrere Karten, Preview/Crop, Draft speichern/laden, Kampagne anlegen | Form und Upload teilen sich eine enge Card; viele Inline-Styles; Textsprache überwiegend Deutsch, Werte `Public/Private` englisch |
| `/campaign/:id/edit` | `views/CampaignCreateView.js` | gleiche Datei/gleiches Layout wie Create, editabhängige Daten | Kampagnendaten laden, Änderungen dirty erkennen, Karten hochladen/auswählen, speichern | Create/Edit teilen Logik, aber `id`- und Draft-Zustände erhöhen Komplexität; kein klarer visueller Unterschied zwischen Neu und Bearbeiten |
| `/campaign/:id` | `views/CampaignDetailView.js` | App-Header, Card; unterschiedliche Member/Nonmember/DM-Subansichten | öffentliche Vorschau, Beitreten, Charakterauswahl weiterleiten, als Player verlassen, als DM editieren/löschen, Roster, Review-Navigation, Map-Manager | Drei Rollenansichten in einer View; Status-/Rollenwerte direkt sichtbar; destruktive Map-/Campaign-Aktionen teilweise unterschiedlich bestätigt |

## Charakter- und Review-Flows

| Route | Datei | Layout/Komponenten | Funktionalität | UI-Befunde |
|---|---|---|---|---|
| `/character/create` | `views/CharacterCreateView.js` | App-Header, mehrstufige Card, Steps, Selection Grids | Charaktername/Race/Alignment, Klasse, Background, Ability Scores, laden/speichern, Abbruch, Draft/Context | Vier Schritte mit englischen Labels; Step-Navigation und Validierung sind View-intern; Daten- und Anzeigezustand stark gekoppelt |
| `/character/edit/:id` | `views/CharacterCreateView.js` | gleiches Layout wie Create | bestehende Figur laden und abhängig von Reviewstatus bearbeiten/speichern | Create/Edit werden über dieselbe View und Query-Context unterschieden; bei gesperrten Zuständen muss Backend-Regel verständlich dargestellt werden |
| `/campaign/:id/select-character` | `views/CharacterSelectView.js` | App-Header, Campaign Context Card, Character-Liste, Create-New-Button | Kampagne/DM laden, eigene Characters laden, vorhandene Figur auswählen, neue Figur anlegen, Submit Character, Status anzeigen | Ownership-/Reviewzustand müssen sichtbar bleiben; Auswahl- und Submit-Aktion sind unterschiedliche Schritte |
| `/campaign/:id/review/:cpId` | `views/CharacterReviewView.js` | App-Header, Review Card | Campaign/Membership/Player/Character laden, Character-Details prüfen, genehmigen oder mit Notiz ablehnen | `Back`/`Approve`/`Reject` teilweise englisch; Inline `onclick`-Navigation neben Event-Listenern; Review-Entscheidung ist destruktiv/irreversibel genug für klare Bestätigung und Statusfeedback |

## Spielansichten

| Route | Datei | Layout/Komponenten | Funktionalität | UI-Befunde |
|---|---|---|---|---|
| `/campaign/:id/cockpit` | `views/CockpitView.js` | App-Header, Cockpit-Card/Layout, Map-Canvas, Player-/Markerlisten | Lobby vor dem Start, Spieler/Character-Status, Map-Auswahl, Startvoraussetzungen, Marker vorbereiten/löschen/verschieben, Map-Tools | Übergang zwischen Lobby, Map-Editor und Startaktion; viele knappe Icon-Buttons; `createMapCanvas` wiederverwendet, aber Toolbar separat aufgebaut |
| `/campaign/:id/gm` | `views/GMView.js` | App-Header, `gm-page`, optional `dmWorkspace`, Map-/Decision-/Chat-/Player-/Dice-Panels, Modals | Live-DM: SSE, Map/Fog/Marker/Groups/Split/Undo, Entscheidungen und Votes, Chat/Notizen, Spieler-Details, HP/Active/Turn, Würfel, Table-View, Map-Fullscreen | Größter und komplexester Screen; statisches Panel-Markup plus dockbares Workspace-Layout; sechs große Funktionsbereiche konkurrieren um Raum; Desktop-first; viele Modal- und Toolbar-Varianten |
| `/campaign/:id/play` | `views/PlayerView.js` | App-Header, Desktop-Layout und eigene Mobile-Tab-/Drawer-Ansicht, Map-Canvas, Character/Party/Decision/Dice/Notes | Live Player State, Character-/HP-/Stats-/Skills-Anzeige, Party/Turn, Read-only Fog Map, Abstimmungen, Würfel normal/manuell, lokale Notizen, SSE-Recovery | Desktop- und Mobile-Markup/Handler sind doppelt; CSS-Klassen `pv2-*` parallel zu älteren allgemeinen Klassen; lokale Notizen nicht serverseitig belegt; Map-Komponente schreibt Fog-Exploration im Viewer-Pfad zurück |
| `/campaign/:id/table` | `views/TableView.js` | Fullscreen-Table-Layout ohne App-Header, Sidebar + große Map, LiveStatus | read-only Tischscreen, Spielerreihenfolge/HP/Turn, letzte Würfelaktion, Fog Map, SSE-Reconnect/Snapshot-Recovery | Immersive Ansicht ist bewusst ohne globale Navigation; Fehler-/No-map-Zustand sehr reduziert; separater visueller Stil gegenüber GM/Player |

## Dev-only Route

| Route | Datei | Layout/Komponenten | Funktionalität | Status |
|---|---|---|---|---|
| `/dev/ki-test` | `dev/AiPlaygroundView.js` | eigener AI Playground, `aiPlayground.css`, Markdown-Renderer | Providerstatus, Provider verbinden/trennen, Modelle listen, AI-Chat/Test, Markdown rendern | versteckt als Dev-only markiert; nicht als reguläre Produktseite behandeln; dynamisch importiert |

## Gemeinsame Seitenelemente

- Authentifizierte Views außer `TableView` verwenden `renderHeader()` und `initHeader()`; Cleanup ruft `destroyHeader()`.
- `TableView` entfernt `has-header` und setzt `table-view-active`; `LandingView` und `LoginView` nutzen ebenfalls keinen App-Header.
- `GuideView` verwendet bei Authentifizierung zusätzlich zum Header eine eigene Guide-Topbar.
- Fehlermeldungen und Mutationsfeedback nutzen eine Mischung aus `showToast`, Inline-Statusfeldern und deaktivierten Buttons.
- Kartenansichten nutzen `createMapCanvas`, aber jeweils eigene Toolbars und eigene Datenlade-/Save-Callbacks.

