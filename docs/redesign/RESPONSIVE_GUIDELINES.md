# Dicekeeper – Responsive Guidelines

## Ziel und Architekturabgleich

Das responsive System beschreibt gleichwertige Nutzungssituationen, nicht nur schrumpfende Desktop-Cards. Die bestehende SPA ist eine nicht bundler-basierte ES-Modul-Anwendung mit globalem `style.css`, view-spezifischen Markups, einer separaten `dmWorkspace.css` und mehreren bereits vorhandenen Desktop-/Mobile-Pfaden.

Die verbindlichen Zielbereiche sind:

| Bereich | Breite | Layoutmodell |
|---|---:|---|
| Kompaktes Smartphone | `<480px` | einspaltig, vertikale Inhalte, mobile Navigation, minimale Dekoration |
| Großes Smartphone | `480–767px` | einspaltig mit priorisierten Tabs/Drawern |
| Tablet | `768–1023px` | einklappbare Navigation, kompakte Panels, selektive Zwei-Spalten-Layouts |
| Laptop | `1024–1439px` | vollständige Arbeitsoberfläche mit reduzierten Abständen |
| Desktop | `1440–1919px` | vollständige Komposition und DM-Docking |
| Großer Bildschirm | `≥1920px` | begrenzte Inhaltsbreite, mehr Arbeitsraum ohne überlange Textzeilen |

## Bestehender Breakpoint-Bestand

Im aktuellen CSS sind unter anderem `480`, `600`, `640`, `680`, `700`, `768`, `900`, `980`, `1100`, `1180` und `1280` px sowie höhenabhängige Regeln belegt. `PlayerView` besitzt einen eigenen Mobile-Renderpfad um 900 px; der DM-Workspace schaltet um 700 px auf ein Kompaktlayout. Damit sind die Zielbereiche technisch anschlussfähig, aber noch nicht als einheitliches Informationsmodell umgesetzt.

### Dokumentierte Kompatibilitäts-Gaps

- Die aktuellen Breakpoints sind historisch granularer als die verbindlichen sechs Produktbereiche.
- Tablet ist bisher kein durchgängiges Informationsmodell; mehrere Ansichten fallen zwischen Desktop und Mobile.
- GM, Table und Teile des DM-Workspaces haben keinen gleichwertig beschriebenen Smartphone-Fallback.
- `index.html` setzt aktuell `maximum-scale=1.0, user-scalable=no`. Das widerspricht dem Vorrang von Browser-Zoom und muss vor einer Implementierung als technische Korrektur entschieden werden.
- Der bestehende DM-Workspace nutzt bei 700 px eine Compact-Regel; das ist keine fachliche Aufhebung des Docking-Systems. Docking, Tabben, Floating, Resize, Close/Restore und Persistenz bleiben der Vertrag.

## Layoutregeln

### Desktop und Laptop

- Desktop erhält die vollständige Arbeitsoberfläche mit Docking-System.
- Panels dürfen nebeneinander liegen, werden aber auf Mindestbreiten und lesbare Textzeilen begrenzt.
- Floating-Panels bleiben innerhalb des Workspace und dürfen zentrale Map-/Live-Information nicht dauerhaft verdecken.
- Header, Sidebar, Toolbar und Hauptinhalt behalten klare Landmarks.
- Bei Laptop-Breite werden Abstände und Ornament reduziert, nicht die fachliche Funktion.

### Tablet

- Navigation ist einklappbar und erhält sichtbaren Toggle, Fokusfalle und Fokus-Rückgabe.
- Panels werden kompakter; sekundäre Bereiche dürfen als Tabs oder Drawer erscheinen.
- Map-Toolbar wird in eine erreichbare Aktionsgruppe überführt; Editier-/read-only-Rechte bleiben sichtbar.
- DM-Workspace zeigt weiterhin Panelgruppen und kann nicht durch ein statisches Dashboard ersetzt werden.
- Tabellen dürfen horizontal scrollen oder in beschriftete Zeilen wechseln, ohne Werte oder Aktionen zu verlieren.

### Smartphone

- Inhalte werden vertikal priorisiert: Status und Hauptaktion vor Sekundärdaten und Dekoration.
- Mobile Navigation verwendet Drawer, Bottom Tab Bar oder klar beschriftete Abschnittswechsel.
- Interaktive Ziele sind mindestens 44 × 44 px groß; Icon-only-Ziele tragen zugängliche Namen.
- Panels werden einspaltig; komplexe Bereiche erhalten Tabs, Disclosure oder fokussierte Vollbild-Dialoge.
- Karten erhalten eine kompakte Toolbar und bleiben per Touch bedienbar; dekorative Rahmen dürfen die Karte nicht verkleinern.
- Deko, große Hintergrunddetails und parallele Card-Ebenen werden reduziert, nicht der Inhalt.

## Rollenbezogene Priorisierung

| Ansicht | Primär | Sekundär | Mobile Fallback |
|---|---|---|---|
| DM/GM | Live-Status, Map, Turn/HP, Decisions | Chat, Roster, Dice, weitere Panels | Tabs/Drawer, kein Verlust von Edit-/Live-Funktion |
| Player | eigener Charakter, HP, Turn, Decisions | Dice, Party, Map, Notes | bestehende Mobile-Tabs als gemeinsame visuelle Basis |
| Table | Map, Reihenfolge, HP, Turn, letzter Würfelwurf, Live-Status | minimale Zusatzinformation | read-only Vollbild mit einblendbarer Sidebar |
| Campaign/Character | aktueller Schritt, Validierung, primäre Aktion | Hilfe, Vorschau, sekundäre Aktionen | vertikale Steps, sticky oder am Ende erreichbare Aktion |
| Login/Profile | Formular, Status, nächste Aktion | Illustration und Marke | ruhiger Hintergrund, keine überdeckende Dekoration |

## Technische Prüfregeln für Phase 5

- Bei 320 px Inhaltsbreite müssen keine horizontalen Fachfunktionen verloren gehen; wenn Scroll notwendig ist, wird er sichtbar und zielgerichtet verwendet.
- Browser-Zoom und Reflow bleiben möglich.
- Fokusreihenfolge bleibt nach Drawer-, Dialog- und Tab-Wechsel logisch.
- `resize`- und `ResizeObserver`-Verhalten von Map Canvas und Workspace bleibt erhalten.
- Desktop-/Mobile-Duplikate in `PlayerView` dürfen nicht widersprüchliche Zustände rendern.
- Table behält seine headerlose Projektion; kein globaler App-Header wird nur aus Layoutgründen hinzugefügt.
- Responsive Änderungen dürfen keine Auth-, SSE-, Snapshot-, Upload-, Fog-, Review- oder Account-Deletion-Pfade entfernen.

## Offene Entscheidungen

Die Zusammenführung der historischen Breakpoints, die Korrektur des Zoom-Meta-Tags und die genaue Mobile-Informationsarchitektur für GM/Table sind technische Entscheidungen für die Implementierung. Diese Phase dokumentiert sie, entscheidet sie nicht eigenständig.

