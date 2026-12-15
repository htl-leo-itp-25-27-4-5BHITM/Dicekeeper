# Dicekeeper – Functional Requirements for Redesign

Dieses Dokument ist eine funktionale Erhaltungs- und Abgrenzungsliste für das UI/UX-Redesign. Es beschreibt, was die Oberfläche weiterhin ermöglichen oder sichtbar machen muss. Es ist keine neue Produkt-Spezifikation und fügt keine Funktionen hinzu.

## Statusbegriffe

- **Implementiert:** im Frontend-Code vorhanden und über View-/Service-Code nachvollziehbar.
- **Teilweise/unvollständig:** Pfad ist vorhanden, aber UI, Zustandsdarstellung, Konsistenz oder technische Abdeckung ist nicht vollständig.
- **Geplant:** nur in OpenSpec/Planungsartefakten belegt; nicht als aktuelle Frontend-Funktion behandeln.

## P0 – Authentifizierung und Schutzgrenzen

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| AUTH-01 | Gast kann Login starten; Keycloak bleibt externer Identity Provider. | Implementiert | `app/views/LoginView.js`, `app/services/auth.js`, `openspec/specs/account-access/spec.md` |
| AUTH-02 | Sichere `next`-Route wird sanitisiert und nach erfolgreichem Callback wiederhergestellt. | Implementiert | `app/services/auth.js`, `tests/js/authRecovery.test.js` |
| AUTH-03 | Authenticated Player wird nach `/api/auth/me` synchronisiert; lokaler Cache allein reicht nicht. | Implementiert | `app/services/auth.js`, Backend `security/AuthResource.java`, OpenSpec Account Access |
| AUTH-04 | API-Expiry/499 löst einen zentralen Recovery-Zustand aus; konkurrierende Erkennung startet nicht mehrere Logins. | Implementiert | `app/services/auth.js`, `tests/js/authRecovery.test.js` |
| AUTH-05 | Header-Polling stoppt bei abgelaufener Auth und startet erst nach bestätigter Auth wieder. | Implementiert | `app/components/header.js`, `tests/js/headerPolling.test.js` |
| AUTH-06 | Logout löscht lokalen Player und beendet Provider-Session. | Implementiert | `app/services/auth.js`, `CampaignsView`, `ProfileView` |
| AUTH-07 | Login zeigt Session-Expiry, Keycloak-Fehler, Sync-Fehler sowie Account-Deletion-Resume/Completed. | Implementiert, UI sprachlich/visuell vereinheitlichungsbedürftig | `LoginView.js`, `accountDeletion.js`, `tests/js/loginDeletionResume.test.js` |

## P0 – Kampagnen und Mitgliedschaft

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| CAMP-01 | Authenticated Player kann Kampagne mit Name, Beschreibung, DM-only-Story, Sichtbarkeit und Spielerlimit anlegen. | Implementiert | `CampaignCreateView.js`, `campaign-management/spec.md` |
| CAMP-02 | Ungesendeter Create-Entwurf wird browser-/spielerbezogen gespeichert und wiederhergestellt. | Implementiert | `CampaignCreateView.js`, `services/sessionDraft.js` |
| CAMP-03 | Eigene und öffentliche Kampagnen werden getrennt geladen und als leer/fehlerhaft verständlicher Zustand angezeigt. | Implementiert, Empty/Error UI knapp | `CampaignsView.js` |
| CAMP-04 | Nichtmitglied sieht nur zulässige Public Preview; Mitglied/DM erhält rollenabhängige Detailansicht. | Implementiert | `CampaignDetailView.js`, Campaign Management/Membership Specs |
| CAMP-05 | DM kann Kampagnendaten, Sichtbarkeit, Limit und Story bearbeiten; Startstatus wird nicht über normales Edit zurückgesetzt. | Implementiert | `CampaignDetailView.js`, `CampaignCreateView.js` |
| CAMP-06 | Player kann beitreten/verlassen; DM kann Player entfernen; Rollen und Capacity müssen sichtbar bleiben. | Implementiert | `CampaignDetailView.js`, Campaign Membership Spec |
| CAMP-07 | DM kann Kampagne löschen; explizite Bestätigung und Rückmeldung müssen erhalten bleiben. | Implementiert | `CampaignsView.js`, `CampaignDetailView.js` |
| CAMP-08 | Maps: Upload, Preview/Crop, bis zu fünf Karten, aktive Karte auswählen/löschen, Original-/processed Fallback. | Implementiert, doppelte UI-Pfade | `CampaignCreateView.js`, `CampaignDetailView.js`, `mapCropModal.js`, `utils.js` |

## P0 – Charaktere und Review

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| CHAR-01 | Mehrstufige Charaktererstellung mit Name, Race, Alignment, Class, Background und Ability Scores. | Implementiert | `CharacterCreateView.js`, Character Library Spec |
| CHAR-02 | Klassen, Backgrounds und Abilities werden aus Backend-Referenzdaten geladen. | Implementiert | `CharacterCreateView.js`, `/api/classes`, `/api/background/all`, `/api/ability/all` |
| CHAR-03 | Ability-Score-Validierung/Budget und Save-/Patch-Schritte bleiben sichtbar und verständlich. | Implementiert | `CharacterCreateView.js`, Character Library Spec |
| CHAR-04 | Bestehende Characters können kampagnenbezogen ausgewählt oder neu erstellt werden. | Implementiert | `CharacterSelectView.js` |
| CHAR-05 | Character submission erzeugt Pending-Zustand; DM kann Review approve/reject; Reject-Notiz und Resubmission bleiben möglich. | Implementiert | `CharacterSelectView.js`, `CharacterReviewView.js`, Character Review Spec |
| CHAR-06 | Reviewstatus `NONE/PENDING/APPROVED/REJECTED` und Edit-Locks müssen in den passenden Views erkennbar sein. | Implementiert, Darstellung inkonsistent | CampaignDetail, CharacterSelect, CharacterCreate, CharacterReview |
| CHAR-07 | Notification-Referenzen navigieren zu Review, Campaign oder Character Edit. | Implementiert | `header.js` |

## P0 – Live-Spiel und Karten

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| LIVE-01 | DM kann Kampagne nur bei erfüllten Startvoraussetzungen starten; Start setzt Game State passend zurück. | Implementiert | `CockpitView.js`, Campaign Management Spec |
| LIVE-02 | DM kann Map-Marker hinzufügen, verschieben, gruppieren/splitten, löschen und Undo ausführen; Markerarten bleiben erhalten. | Implementiert | `GMView.js`, `CockpitView.js`, `mapCanvas.js`, Campaign Maps Spec |
| LIVE-03 | Fog of War ist in DM editierbar, in Player/Table read-only sichtbar; Exploration und Map-Scope bleiben erhalten. | Implementiert, Viewer-Persistenzpfad besonders sensibel | `mapCanvas.js`, GM/Player/Table, Campaign Maps Spec |
| LIVE-04 | Live Events für Turn, HP, Dice, Player Active, Marker, Fog, Campaign Updates und State Reset werden sichtbar verarbeitet. | Implementiert | `campaignEvents.js`, GM/Player/Table |
| LIVE-05 | SSE-Zustände connecting/current/stale/reconnecting/reconciling/reauthenticating/revoked/unavailable/disposed bleiben sichtbar und handlungsfähig. | Implementiert | `liveStatus.js`, `campaignEvents.js`, Live Synchronization Spec |
| LIVE-06 | Bei Event-Gap, malformed/out-of-order Event oder Reconnect wird ein autoritativer Snapshot geladen und angewendet. | Implementiert | `campaignEvents.js`, `liveSnapshots.js`, Recovery-Tests |
| LIVE-07 | DM kann Spieler-HP, Active-Status und Turn ändern; Player/Table sehen die Projektion read-only. | Implementiert | `GMView.js`, `PlayerView.js`, `TableView.js` |
| LIVE-08 | DM und Player können d4/d6/d8/d10/d12/d20/d100 würfeln und ein manuelles gültiges Ergebnis setzen; Resultat wird live übertragen. | Implementiert | `GMView.js`, `PlayerView.js`, `diceIcons.js` |
| LIVE-09 | Group Decisions: DM erstellt, eligible Player stimmen einmal, Ergebnis/Progress wird angezeigt. | Implementiert, Lifecycle-/UI-Komplexität hoch | `GMView.js`, `PlayerView.js`, Group Decisions Spec |
| LIVE-10 | DM, Player und Table haben unterschiedliche Berechtigungs-/Darstellungssichten, dürfen aber denselben Live-Zustand nicht widersprüchlich anzeigen. | Implementiert | Session Views/Live Play Specs |

## P1 – Rollenbezogene Ansichten

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| VIEW-01 | DM-Cockpit zeigt Lobby, Roster/Reviewstatus, Map-Setup und Startaktion. | Implementiert | `CockpitView.js` |
| VIEW-02 | GM-View bietet Map, Decisions, Chat, Player Cards, Dice und Fullscreen Map. | Implementiert | `GMView.js` |
| VIEW-03 | DM Workspace erlaubt Panels zu docken, als Tabs zu gruppieren, zu floaten, zu resizen, zu schließen/wiederherzustellen und pro Spieler/Desktop/Mobile zu speichern. | Implementiert | `dmWorkspace.js`, `dmLayout.js`, `tests/e2e/dm-workspace.spec.js` |
| VIEW-04 | Player-View zeigt Character, HP, Stats, Skills, Party/Turn, Decisions, Dice, Map und Notes. | Implementiert, Desktop/Mobile doppelt | `PlayerView.js` |
| VIEW-05 | Player-Notes sind pro Campaign/Player lokal persistiert und werden beim Reload restauriert. | Implementiert, nur `localStorage` | `PlayerView.js`, `player-notes` Spec |
| VIEW-06 | Table-View ist immersive read-only Projektion mit LiveStatus und ohne App-Header. | Implementiert | `TableView.js` |
| VIEW-07 | Profile erlaubt Avatar, Username, Anzeigename, Theme, Logout und Account-Deletion. | Implementiert | `ProfileView.js`, account-deletion Spec |
| VIEW-08 | Landing/Guide/Agent Skills bleiben als öffentliche Einstiegshilfe erhalten. | Implementiert | `LandingView.js`, `GuideView.js`, `agentSkills.js` |

## P1 – Feedback, Fehler und Accessibility

| ID | Anforderung | Status | Quellen |
|---|---|---|---|
| UX-01 | Loading, Empty, Error und Success-Zustände müssen pro Route sichtbar bleiben. | Teilweise/unvollständig | mehrere Views; teils Inline-Text, teils Toast, teils leere Container |
| UX-02 | Mutationen dürfen bei Fehler nicht stillschweigend erfolgreich aussehen; retryable Aktionen müssen wieder aktivierbar sein. | Teilweise | `accountDeletion.js` gut gekapselt; viele View-Fetches catchen leer |
| UX-03 | Destruktive Kampagnen-, Map-, Leave-, Kick- und Account-Aktionen brauchen explizite Bestätigung und klaren Abschluss. | Teilweise | `CampaignDetailView`, `CampaignsView`, `ProfileView`, Map-Modals |
| UX-04 | Live-/Auth-Recovery muss als Text und Aktion erreichbar sein, nicht nur über Farbe. | Implementiert | `liveStatus.js`, Tests |
| UX-05 | Reduced motion, sichtbare Fokuszustände, zugängliche Buttonnamen und mobile Zoom-/Touch-Bedienung müssen erhalten/vereinheitlicht werden. | Teilweise | CSS/Components; `index.html` deaktiviert User-Zoom |

## Nur geplant / nicht als aktuelle Frontend-Funktion belegen

Die folgenden Bereiche erscheinen in OpenSpec-Changes oder Spezifikations-/Planungsdateien, sind aber nicht als produktive aktuelle View-Funktion im Frontend implementiert:

- Campaign Content und Session Records.
- Combat Automation und Character Progression.
- AI Campaign Assistance und Session Recaps.
- Rule Assistance.
- Audio Transcription.
- Discord Integration.
- Korrektur der Character-Library-Grenzen.

Ein vorhandener AI-Playground unter `/dev/ki-test` ist ein Dev-Testpfad mit `/api/dev/ai`; er ist kein Beleg für eine fertige KI-Funktion in Campaign Create, GM oder Player.

## Redesign-Verträge

Das neue UI darf die folgenden fachlichen Grenzen nicht verwischen:

1. Server-Auth und Backend-Rollen sind autoritativ.
2. DM-only-Daten, private Campaigns, Reviewdaten, Fog-of-War-Medien und Playerdaten benötigen getrennte Sichtbarkeiten.
3. Live-Zustand ist nicht nur Polling: SSE, Reconnect, Snapshot-Reconciliation und Session Recovery sind Teil der Funktion.
4. Map- und Canvas-Aktionen sind für DM editierbar, für Player/Table überwiegend read-only.
5. Account-Deletion muss bounded, localized und retry-safe bleiben.
6. Geplante OpenSpec-Funktionen dürfen im Redesign nicht als bereits vorhandene UI versprochen werden.

