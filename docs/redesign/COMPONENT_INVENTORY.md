# Dicekeeper – Component Inventory

## Wiederverwendbare UI-Komponenten

| Komponente | Datei | Aufgabe | Verwendet in | Zustand/Redesign-Relevanz |
|---|---|---|---|---|
| App Header | `app/components/header.js` | Logo, Profilkürzel/Avatar, Theme-Toggle, Notifications, Sidebar, Polling | Campaigns, CampaignCreate, CampaignDetail, Character*, Profile, Cockpit, GM, Player, Guide wenn eingeloggt, Dev Playground | zentrale authentifizierte Navigation; muss Auth-Recovery, Polling-Cleanup und Referenznavigation behalten |
| Toast | `app/components/toast.js` | temporäre Success/Error/Info/Warning-Meldungen mit Enter/Exit-Transition | mehrere CRUD-/Live-Views | globaler Singleton-Container; kein Queue-/Live-Region-Muster im Code erkennbar |
| Live Status | `app/components/liveStatus.js` | sichtbare Statusleiste für connecting/current/stale/reconnecting/reconciling/reauthenticating/revoked/unavailable/disposed | GM, Player, Table; Tests/Recovery-Fixture | wichtiger UX-Vertrag für Live-Recovery; Status wird nicht nur farblich codiert |
| Map Canvas | `app/components/mapCanvas.js` | Canvas-Karte, responsive Resize, Zoom, Pan, Marker, Gruppierung, Fog Memory, Touch/Maus | Cockpit, GM, Player, Table | fachlich zentral; nutzt Original-/Imagor-Fallbacks und muss read-only vs. editierbar unterscheiden |
| Map Crop Modal | `app/components/mapCropModal.js` | clientseitiges Bild-Cropping vor Upload | CampaignCreate/CampaignDetail über Uploadpfad | eigenständiges Modal mit Inline-CSS; responsive Maximalbreite aus `window.innerWidth` |
| DM Workspace | `app/components/dmWorkspace.js` | Docking, Tabs, Floating Panels, Resize, Presets, Compact-Layout, Persistenz | GM | hoher Interaktionsumfang; Panel-DOM bleibt verbunden, damit Live-Listener und Canvas nicht verloren gehen |
| Agent Skills Section | `app/components/agentSkills.js` | Prompt-Text, Copy fallback, Skill-Download, `llms.txt`-Link | Landing | funktional eigenständig; kein Beleg für AI-Integration in die Kampagnen-UI |

## Wiederverwendbare Services mit UI-Auswirkung

| Service | Datei | UI-Verantwortung |
|---|---|---|
| Router | `router.js` | Hash-Routen, View-Wechsel, Cleanup, 404 |
| Auth | `services/auth.js` | Cached Player, Keycloak Login/Logout, Redirect-Sanitizing, API-Interceptor, Recovery-Coordinator |
| Theme | `services/theme.js` | `default`/`accessible`, localStorage + Cookie, `theme:changed` Event |
| Campaign Events | `services/campaignEvents.js` | EventSource, Heartbeat, Sequenzprüfung, Reconnect, Snapshot-Reconciliation |
| Live Snapshots | `services/liveSnapshots.js` | Recovery-Lesen für GM/Player/Table |
| Session Draft | `services/sessionDraft.js` | JSON-Drafts, Blob/Data-URL-Hilfen |
| Campaign Validation | `services/campaignValidation.js` | Max-Player-Input/Fehlermeldung |
| Account Deletion | `services/accountDeletion.js` | bounded structured errors, localized mapping, retryable deletion flow |
| Utils/Media | `services/utils.js` | Escaping, Initials, Time Ago, Modifikatoren, responsive Picture, Imagor-/Map-/Avatar-URLs |
| Dice Icons | `services/diceIcons.js` | d4–d100-Labels, statische Würfelbilder und Markup |
| DM Layout | `services/dmLayout.js` | Paneldefinitionen, Layout-Presets, Validierung, Docking-/Pruning-Operationen |

## Wiederverwendbare CSS-/Markup-Muster

Diese Muster sind keine echten Komponenten, sondern global verwendete Klassen:

- `.card`, `.card-header`, `.card-title`, `.card-subtitle`
- `.form-group`, `.form-row`, `label`, `input`, `textarea`, `select`
- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-success`
- `.container`, `.footer`, `.back-link`, `.divider`
- `.player`, `.player-avatar`, `.player-role`, `.character-status`
- `.loading`, `.loading-spinner`, `.empty`, Inline-Loading/Error-Text
- `.modal`/`.dk-modal`/`.char-modal` und mehrere separate Overlay-Familien

Die gleiche visuelle Klasse kann in unterschiedlichen Domänen unterschiedliche Bedeutung haben. Das ist bei einer späteren Komponentenbildung zu berücksichtigen.

## Doppelte oder parallele Implementierungen

### Karten

- Upload/Preview/Active-Map-Auswahl: `CampaignCreateView` und `CampaignDetailView` haben eigene Manager.
- Karten-Toolbars: Cockpit, GM normal, GM fullscreen und Player/Table verwenden verschiedene Markups/IDs.
- Rendering ist zentral in `mapCanvas`, die Daten- und Event-Verkabelung bleibt pro View dupliziert.

### Würfel

- GM und Player besitzen eigene Würfelbereiche.
- `PlayerView` implementiert Desktop- und Mobile-Würfel separat (`pvDice...` und `pvMobDice...`).
- Table zeigt Würfelergebnisse noch einmal in eigener Darstellung.
- D4/D6/D8/D10/D12/D20/D100 erscheinen teils als Textchips, teils über `diceIcons.js`.

### Spieler-/Character-Karten

- CampaignDetail, Cockpit, GM, Player und Table rendern eigene Spielerlisten.
- Avatar ist im Header bildfähig via `renderAvatarPicture`, in vielen Listen aber nur Initialen/Emoji.
- HP-Farblogik (`green`/`gold`/`danger`) wird in mehreren Views selbst berechnet.

### Navigation/Status

- App Header, Landing Nav, Guide Topbar und Table Fullscreen haben eigene Navigation.
- Back-/Cancel-Aktionen sind teils Buttons, teils Links, teils Inline-`onclick`.
- Success/Error erscheint als Toast, Inline-Status oder Statusbar.

### Mobile

- `PlayerView` hat in einer Datei zwei fast vollständige UI-Renderpfade.
- `dmWorkspace` hat ein separates Compact-Layout bei 700 px.
- Andere Views verlassen sich auf globale CSS-Breakpoints, ohne gleichwertige mobile Komponentenzustände.

## Problematische Design- und Komponentenentscheidungen

- CSS ist global statt scoped; die Datei enthält viele historische Tokenfamilien und Kommentare wie “merged from all original pages”.
- Inline-Style-Strings in View-Markup verhindern eine einzelne Quelle für Spacing, Farben, Radius und Status.
- Emoji dienen als Icons, Statussymbole und Avatarersatz. Dadurch sind Größe, Baseline, Plattformdarstellung und Semantik uneinheitlich.
- `innerHTML` ist das primäre Renderwerkzeug. Escaping wird häufig über `esc()` gemacht, aber nicht jedes statische Inline-Markup nutzt ein gleiches Muster.
- Große Views enthalten Datenladen, Business-Entscheidungen, Markup und Event-Bindings gemeinsam; Austausch der visuellen Schicht ist dadurch riskanter als bei getrennten View-Models.
- Der DM Workspace bewahrt bewusst verbundenes DOM. Eine spätere Komponentisierung darf diese Eigenschaft für Map Canvas, Chat und Live-Listener nicht versehentlich entfernen.

## Beibehaltene technische Verträge

1. `renderHeader/initHeader/destroyHeader` müssen weiterhin exakt einen kontrollierten Lebenszyklus besitzen.
2. `createLiveStatus` muss weiterhin alle Recovery-Zustände als sichtbaren Text und als Aktion rendern können.
3. `createMapCanvas` muss editierbar/read-only, Zoom/Pan, Fog, Markerupdates und Map-Wechsel unterstützen.
4. `createDMWorkspace` darf beim Docking keine Live-DOM-Subtrees und Eventbindungen verlieren.
5. `agentSkills` muss Prompt-Escaping, Clipboard-Fallback und statische Downloadpfade erhalten.
6. Media-Helper in `utils.js` muss Imagor und Original-Fallback weiter kapseln.

