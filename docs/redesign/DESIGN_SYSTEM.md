# Dicekeeper – Design System „The Living Chronicle"

## Zweck und Geltungsbereich

Dieses Dokument ist die verbindliche visuelle und interaktionelle Leitplanke für Phase 5. Es beschreibt, wie die freigegebene Designvision, die sieben Mockups, das Asset-Manifest und der tatsächliche Frontend-Bestand in ein zusammenhängendes System überführt werden. Es startet keine Implementierung und erweitert keine Produktfunktion.

Die bestehende Funktionalität bleibt maßgeblich. Das Redesign verändert die Darstellung, nicht den fachlichen Vertrag. Insbesondere bleiben Keycloak-Authentifizierung, Hash-Routing, Live-SSE mit Recovery, Karten/Fog of War, Rollenprojektionen, Würfel, Reviewstatus, lokale Notizen und das DM-Docking-System erhalten.

## Verbindliche Quellen und Priorität

Bei widersprüchlichen Einzelbeobachtungen gilt folgende Reihenfolge:

1. tatsächliche Funktion und technische Verträge aus `FRONTEND_AUDIT.md`, `FUNCTIONAL_REQUIREMENTS.md` und `COMPONENT_INVENTORY.md`;
2. freigegebene Mockups unter `docs/redesign/mockup/` für Komposition, Stimmung und Priorisierung;
3. `DESIGN_VISION.md` für visuelle Richtung und Gestaltungsprinzipien;
4. `ASSET_MANIFEST.md` und `ASSET_VALIDATION.md` für Asset-Zuordnung und technische Verwendbarkeit.

Ein Mockup ist kein Beleg für eine neue Funktion. Bereiche wie Campaign Content, Session Records, Combat Automation, Character Progression, AI Campaign Assistance, Session Recaps, Rule Assistance, Audio Transcription und Discord Integration werden nicht als vorhandene Produkt-UI dargestellt.

## Gestaltungsprinzipien

- **Abenteuerbuch zuerst:** Inhalte werden als lesbare Kapitel, Abschnitte und Seiten organisiert.
- **Drachenkönigreich als Identität:** Wappen, Siegel, Banner und der Dicekeeper-Drache markieren Marke, Rolle und Zustandswechsel sparsam.
- **Taverne als Wärme:** Holz, Leder, Messing und dezente Lichtakzente geben der Oberfläche Tiefe.
- **Lesbarkeit vor Ornament:** Dekoration darf keine Beschriftung, kein Fokusziel und keine Karte überdecken.
- **Funktion vor Illusion:** Loading, Empty, Error, Success und Live-Recovery bleiben verständlich, auch wenn Bilder fehlen.
- **Rolle sichtbar, Berechtigung unverändert:** DM, Player und Table erhalten unterschiedliche Projektionen desselben Zustands; die Gestaltung darf keinen Zugriff vortäuschen.
- **Ein Muster, mehrere Kontexte:** Bestehende Komponenten werden erweitert und vereinheitlicht, statt parallele Spezialvarianten zu vermehren.

## Visuelle Grammatik

### Flächen und Material

Pergament ist die primäre Lesefläche. Holz und Leder strukturieren Navigation, Spieltisch und Werkzeugbereiche. Messing markiert aktive Wege, Tabs und wertige Interaktionspunkte. Dragon Red ist für Danger, offizielle Bestätigung und gezielte Markenakzente reserviert. Große Illustrationen bleiben Hintergrund oder Kontext; Arbeitsflächen erhalten eine ruhige Kontrastfläche.

Transparenz, Blur, starke Glows und flächige Farbverläufe sind keine tragenden Informationsmittel. Ein Panel muss ohne Bildasset und ohne Bewegung verständlich bleiben.

### Typografie

- `Cinzel Decorative`: Logo und wenige besondere Titel.
- `Almendra`: Überschriften, Kapitel- und Paneltitel.
- `Alegreya`: Fließtext, Navigation, Formulare, Status- und Hilfetexte.

Die dekorative Schrift wird nicht für lange Statuswerte, Formulare, Tabellenzellen oder Fehlermeldungen verwendet. Lange Titel dürfen umbrechen. Alle Schriftrollen sind in `DESIGN_TOKENS.md` definiert.

### Form und Hierarchie

Rahmen, Ecken, Banner, Siegel und Trennlinien strukturieren Kapitel und ausgewählte Schwerpunktflächen. Nicht jedes Element erhält einen Vollrahmen. Eine funktionale Gruppe ist bevorzugt ein klarer Abschnitt statt einer tiefen Card-in-Card-Verschachtelung.

Die visuelle Hierarchie lautet grundsätzlich:

1. Seiten- oder Spielkontext;
2. Hauptaufgabe und aktueller Status;
3. primäre Aktion;
4. unterstützende Daten und sekundäre Aktionen;
5. Ornament.

## Seiten- und Rollenmodell

| Bereich | Visueller Charakter | Priorität | Erhaltenspflicht |
|---|---|---|---|
| Landing, Guide, Login | Ankunft, Erklärung, ruhige Illustration | Einstieg, Login, Fehler-/Recovery-Hinweis | öffentliche Navigation, Keycloak-Flow, sichere `next`-Route |
| Kampagnen und Profil | Abenteuerbuch mit klaren Abschnitten | Kampagne, Mitgliedschaft, Status, Profilaktionen | CRUD, Draft-Recovery, Theme, Logout, Account-Löschung |
| Charakter und Review | zeremoniell, aber fokussiert | Schritte, Validierung, Reviewstatus, Edit-Lock | Referenzdaten, Save/Patch, Approve/Reject, Resubmission |
| DM-Cockpit und GM | vorbereiteter Spieltisch, ruhig und scanbar | Lobby, Roster, Map, Decisions, Live-Status | DM-Berechtigungen, Map-Tools, Chat, Würfel, Workspace |
| Player | schnelle Orientierung im laufenden Spiel | eigener Charakter, HP, Turn, Decisions, Dice, Map, Notes | read-only Projektionen, lokale Notes, Mobile-Tabs |
| Table | immersive read-only Projektion | Karte, Reihenfolge, HP, Turn, letzte Würfelaktion, Live-Status | kein globaler App-Header, keine Editieraktionen |

## Zustandsmodell

Jede wiederverwendbare Komponente erhält eine sichtbare Darstellung für `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, `error` und `success`, soweit der Kontext sie zulässt. Live- und Auth-Komponenten müssen zusätzlich `stale`, `reconnecting`, `reconciling`, `reauthenticating`, `revoked`, `unavailable` und `disposed` abbilden können.

Status wird immer mindestens durch zwei Kanäle vermittelt: Text plus Farbe, Icon, Form oder Position. Farbe allein und Bewegung allein sind unzulässig. Destruktive Aktionen benötigen Bestätigung, klare Konsequenz und einen verständlichen Fehler-/Retry-Pfad.

## Technische Erhaltungsverträge

- `renderHeader()`, `initHeader()` und `destroyHeader()` behalten ihren kontrollierten Lebenszyklus und ihr Polling-/Auth-Recovery-Verhalten.
- `createLiveStatus()` rendert alle Recovery-Zustände als sichtbaren Text und eine mögliche Aktion.
- `createMapCanvas()` behält Editierbarkeit/read-only, Zoom, Pan, Marker, Gruppierung, Fog Memory, Map-Wechsel und Media-Fallbacks.
- `createDMWorkspace()` bewahrt verbundene DOM-Subtrees, Live-Listener und Canvas-Instanzen beim Docken, Tabben, Floating, Resizen, Schließen und Wiederherstellen.
- Der Table-Header bleibt ohne globale App-Navigation.
- Media-Helper kapseln weiterhin autorisierte `/uploads/*`-, Imagor- und Original-Fallbacks.
- Neue visuelle Komponenten dürfen Datenladen, Berechtigungslogik, Router-Cleanup, SSE-Lifecycle oder Serverautorisierung nicht übernehmen oder duplizieren.

## Nicht in dieser Phase

Es werden keine Views, CSS-Regeln, JavaScript-Komponenten, Routerpfade, Backend-Schnittstellen, Datenstrukturen oder Abhängigkeiten geändert. Widersprüche, fehlende Assets und Architektur-Gaps sind in `RESPONSIVE_GUIDELINES.md` und `ASSET_VALIDATION.md` dokumentiert und werden nicht stillschweigend entschieden.

## Referenzen

- [`DESIGN_VISION.md`](DESIGN_VISION.md)
- [`DESIGN_TOKENS.md`](DESIGN_TOKENS.md)
- [`COMPONENT_SPECIFICATION.md`](COMPONENT_SPECIFICATION.md)
- [`ANIMATION_GUIDELINES.md`](ANIMATION_GUIDELINES.md)
- [`RESPONSIVE_GUIDELINES.md`](RESPONSIVE_GUIDELINES.md)
- [`MASCOT_GUIDELINES.md`](MASCOT_GUIDELINES.md)
- [`ASSET_VALIDATION.md`](ASSET_VALIDATION.md)

