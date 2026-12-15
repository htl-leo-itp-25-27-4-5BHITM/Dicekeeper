# Dicekeeper – Component Specification

## Zweck

Diese Spezifikation definiert die zentralen, wiederverwendbaren Fantasy-Komponenten für Phase 5. Sie erweitert die vorhandenen Muster (`.btn`, `.card`, Formfelder, Header, Toast, LiveStatus, Map Canvas und DM Workspace) konzeptionell und ersetzt sie nicht durch unabhängige parallele Systeme.

Alle Komponenten müssen Zustände verständlich beschriften, Fokus sichtbar halten und ohne dekorative Assets funktionieren. Die Server- und View-Logik bleibt außerhalb der visuellen Komponente.

## Gemeinsamer Komponentenvertrag

Jede Komponente definiert:

- Zweck und semantisches HTML;
- sichtbare Varianten und Zustände;
- Tastatur-, Fokus- und Screenreader-Verhalten;
- responsive Veränderung;
- Daten-/Event-Grenze zu bestehender View und bestehendem Service.

Gemeinsame Zustände: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, `error`, `success`. Live-/Auth-Kontexte ergänzen `stale`, `reconnecting`, `reconciling`, `reauthenticating`, `revoked`, `unavailable` und `disposed`.

## Komponentenmatrix

| Komponente | Varianten und Funktion | Zustände | Verbindliches Verhalten |
|---|---|---|---|
| Button | primary, secondary, quiet, danger, success, icon, link-like | default, hover, pressed, focus, disabled, busy | `button` mit Name; Busy-Zustand deaktiviert nur während der laufenden Mutation; Fehler aktiviert Retry wieder |
| Panel | parchment, leather, wood, framed, plain | default, loading, empty, error, disabled | semantischer `section`/`article`; Titel und Status sind getrennt von Ornament; Inhalt bleibt ohne Bild lesbar |
| Input | text, number, search, textarea, file | default, focus, invalid, valid, disabled, readonly, loading | Label ist programmatisch verknüpft; Fehler neben Feld und über `aria-describedby`; vorhandene Validierungsregeln bleiben unverändert |
| Select | native Select, kompakt, filter | default, open, focus, invalid, disabled | native Tastaturbedienung bevorzugen; Werte und Backend-Enums nicht umbenennen |
| Tabs | Header-, Player-Mobile-, Dock-Tabs | selected, hover, focus, disabled, loading | `tablist`/`tab`/`tabpanel`, Pfeiltasten im Tabset; selected ist textlich/semantisch erkennbar |
| Dialog | Bestätigung, Review, Map Crop, Auth/Recovery | opening, open, busy, error, success, closing | `role=dialog`, `aria-modal`, labelled/description; Fokusfalle und Fokus-Rückgabe; Escape nur wenn fachlich sicher |
| Toast | success, error, info, warning | entering, visible, exiting | globaler Singleton bleibt; kurze Hinweise als `aria-live`, Fehler nicht nur automatisch ausblenden; Aktion bei Retry |
| Navigation | App Header, Public Nav, Guide Topbar, Mobile Nav, Table Header | current, collapsed, open, loading, auth-recovery | Landmarks und sichtbarer aktueller Weg; Table behält headerlose Projektion; Keycloak-/Profile-/Notification-Flows bleiben |
| Tabelle | roster, review, status, compact | loading, empty, error, selected, stale | Tabellenkopf, responsive Overflow oder Stack; Statuswert plus Text; keine kritischen Werte nur farblich |
| Tooltip | hint, keyboard-help, status-explanation | hidden, visible, focus-visible | ergänzende Information, kein notwendiger Inhalt; Tastatur erreichbar; `title` allein genügt nicht |
| Badge | role, review, live, count, danger | default, active, muted, error, success | kurze semantische Kennzeichnung; Backendwerte werden verständlich lokalisiert |
| Loader | inline, panel, page, map | loading, stalled, unavailable | Fortschritt oder Aktivität textlich benennen; keine endlose Bewegung bei Reduced Motion |
| Empty State | no campaigns, no characters, no map, no notifications | empty, retryable, unavailable | erklärt Ursache und nächste Aktion; Drache optional, niemals Ersatz für Text/Aktion |
| Divider | ornate, gold, plain | default, compact | dekorativ `aria-hidden`; semantische Überschrift/Section bleibt separat |
| Docking-Panel | docked, tabbed, floating, compact | active, hidden, focused, resizing, dragging | bestehende `createDMWorkspace`-Operationen bleiben: dock, tab, float, resize, close, restore, preset, persist |

## Zustands- und Variantenregeln

### Buttons und Mutationen

Primäraktionen nutzen `Royal Gold` mit `Dark Ink`. Gefahr-Aktionen nutzen `Dragon Red`, benötigen aber weiterhin eine eindeutige Textaktion wie „Kampagne löschen“. Bei laufender Anfrage werden Label und Busy-Hinweis beibehalten. Ein Fehler lässt die Aktion nicht in einem scheinbar erfolgreichen Zustand zurück.

### Panels und Dialoge

Ein Panel hat höchstens eine klare Titelzone, eine Inhaltszone und optional eine Aktionszone. Rahmenornamente sind `aria-hidden`, `pointer-events: none` und blockieren keine Karten- oder Formularinteraktion. Variable Dialoge verwenden die abgeleiteten Kanten-/Ecken-Assets, nicht die unkontrolliert gestreckte Gesamtgrafik.

### Forms, Review und Status

Labels, Help-Text, Fehler, gespeicherter Zustand und Serverstatus sind getrennte Textbereiche. `NONE`, `PENDING`, `APPROVED` und `REJECTED` werden über eine zentrale Statusdarstellung lokalisiert; der fachliche Wert bleibt unverändert. Edit-Locks und Ablehnungsnotiz bleiben sichtbar.

### Navigation und Notifications

Der Header behält Theme-Toggle, Profil, Notification-Sidebar, Polling-Cleanup und Benachrichtigungsnavigation. Icon- und Emoji-Schaltflächen bekommen zugängliche Namen; ein `title` allein ersetzt weder `aria-label` noch sichtbaren Kontext. Mobile Navigation wird als Drawer oder Bottom Navigation priorisiert, nicht als unbedienbare verkleinerte Desktop-Leiste.

### Tabelle und Spielerlisten

Roster, HP, Turn, Role, Active, Reviewstatus und Vote-Progress erscheinen als strukturierte Daten. Farbsemantik wird durch Text und Icon ergänzt. Bei schmaler Breite darf eine Tabelle in beschriftete Zeilen oder Karten wechseln, solange Reihenfolge, Werte und Aktionen erhalten bleiben.

### Map Canvas

`createMapCanvas` bleibt der zentrale Renderer. Die visuelle Toolbar darf vereinheitlicht werden, aber Zoom, Pan, Marker, Gruppierung/Split, Delete, Undo, Fog of War, Map-Wechsel, Resize, Touch/Maus und Original-/processed-Media-Fallback bleiben erhalten. DM ist editierbar; Player und Table bleiben read-only, soweit der aktuelle Vertrag dies vorsieht. Ein vollständiger Tastaturpfad für Canvas-Aktionen ist als bestehender Accessibility-Gap zu verifizieren und darf nicht durch Dekoration verschlechtert werden.

### Live Status

`createLiveStatus` bleibt die sichtbare Fassung des SSE-/Snapshot-Lifecycles. Die Zustände `connecting`, `current`, `stale`, `reconnecting`, `reconciling`, `reauthenticating`, `revoked`, `unavailable` und `disposed` erhalten jeweils Label, optionale Aktion und `aria-live`-Verhalten. Ein Pulse oder Spinner ist nur Zusatzinformation.

### DM-Docking

Der DM-Workspace bleibt eine funktionale Arbeitsoberfläche. Tabs, Docking, Floating, Resize, Close/Restore, Presets und Persistenz pro Spieler/Desktop/Mobile werden nicht entfernt. Das verbundene DOM der Panelinhalte bleibt bestehen, damit Live-Listener und Canvas nicht durch ein rein visuelles Re-Render verloren gehen. Auf Tablet wird die Navigation einklappbar; auf Smartphone wird auf einen erreichbaren Panel-/Tab-Fallback gewechselt.

## Responsive Mindestregeln

- Primäre Touchziele mindestens 44 × 44 px.
- Kein Text darf wegen Ornament, `nowrap` oder dekorativer Schrift abgeschnitten werden.
- Dialoge und Drawer bleiben bei Zoom und kleinen Viewports erreichbar.
- Table-Projektion bleibt auch ohne globale Navigation verständlich.
- Karten- und Würfelaktionen erhalten mobile Alternativen, nicht nur kleinere Controls.

## Wiederverwendung statt Neuentwicklung

Die spätere Umsetzung soll vorhandene Komponenten erweitern: `header.js`, `liveStatus.js`, `mapCanvas.js`, `mapCropModal.js`, `toast.js` und `dmWorkspace.js`. View-spezifische Duplikate in Campaign, Character, GM, Player und Table werden schrittweise auf gemeinsame visuelle Muster ausrichten; ihre Daten- und Berechtigungslogik bleibt in den bestehenden Views/Services.

