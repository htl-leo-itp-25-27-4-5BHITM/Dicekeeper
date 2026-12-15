# Dicekeeper – Current Design

## Visuelle Grundrichtung

Die aktuelle UI verfolgt überwiegend einen dunklen, atmosphärischen Fantasy-/Spieltisch-Look:

- Hintergrundbilder: `images/Background-green.png` als Standard, `Background-purple.png` im barriereärmeren Theme.
- Glasflächen: halbtransparente grün-/schwarzbasierte Cards, `backdrop-filter: blur(...)`, weiche Schatten und Glows.
- Akzentfarben: Grün/Mint für Standardaktionen, Lila/Purple in Teilen des DM-/Decision-Designs, Rot für Gefahr, Gold für kritische/geschwächte Zustände.
- Icons und Illustrationen: Würfel-SVGs, Würfel-PNGs, Emoji und textbasierte Symbole nebeneinander.
- Layout: Marketingseiten mit voller Hero-Höhe; Verwaltungsseiten mit zentralen Cards; Spielseiten mit Dashboard-/Canvas-Flächen.

## Farb- und Tokenbestand

`style.css` definiert Tokens in mehreren historischen Gruppen. Beispiele:

| Tokenfamilie | Beispiele | Beobachtung |
|---|---|---|
| Basis/Green | `--green-600`, `--green-700`, `--green-primary`, `--green-accent` | ähnliche Bedeutung, aber unterschiedliche Namenskonvention |
| Accent | `--accent-primary`, `--accent-green`, `--accent-purple`, `--accent-focus` | mehrere Akzentachsen gleichzeitig |
| Glass/Overlay | `--glass`, `--glass-dark`, `--glass-light`, `--bg-overlay-*`, `--overlay-*` | überlappende Transparenz-/Overlay-Tokens |
| Text | `--text`, `--text-primary`, `--text-secondary`, `--text-muted`, `--text-info`, `--text-label` | Status und Kontrast nicht zentral abgestimmt |
| Green cards/avatar | `--green-card-bg*`, `--green-input-bg`, `--green-avatar-*` | Duplikation zu allgemeinen Card/Avatar-Tokens |
| Theme-aware | `--gradient-*`, `--header-bg`, `--brand-color-*`, `--fog-*` | enthält Screen-/Domänen-spezifische Tokens im globalen Root |

Das Standard-Theme ist grün; `.theme-accessible` überschreibt die Haupttokens in Richtung Purple/Blue und Orange/Gold für Gefahr. Der Wechsel wird in localStorage und Cookie `dicekeeper-theme` persistiert und über `theme:changed` publiziert.

## Typografie

- Keine externe Schriftfamilie; global: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Text ist überwiegend weiß bzw. weiß mit Alpha; Sekundärtext wird häufig über `rgba(255,255,255,...)` direkt gesetzt.
- Größen reichen von 11–14 px für UI-Metadaten bis 52 px für Würfelergebnisse und große Hero-Titel.
- Letter spacing wird punktuell für Cards/Labels/Headlines eingesetzt.
- Keine erkennbare zentrale Typografie-Skala; View-spezifische Größen stehen direkt in CSS oder Inline-Styles.

## Abstände, Formen und Oberflächen

- Cards und Panels: meist 12–20 px Radius, Glas-/Dark-Background, dünne halbtransparente Borders.
- Buttons: parallel pillförmige `.btn`-Varianten und kantigere/individuelle Toolbars/Modal-Buttons.
- Spacing ist überwiegend 4/6/8/10/12/14/16/20/24 px, aber nicht als Spacing-Token modelliert.
- Formulare nutzen eine Mischung aus 4–16 px Abständen und Inline-Maximalbreiten.
- Statusanzeigen verwenden Badges, farbige Balken, Glows, Pulse und teilweise direkte Backend-Werte.

## Animationen und Bewegung

Belegt im CSS/Code:

- Landing: `lpScrollBounce`, `line-gradient-run`, smooth scrolling.
- Login: `loginAmbientDrift`, rotierender Würfel, Spinner.
- Header/Sidebar/Toast/Buttons: opacity/visibility/right/transform transitions.
- Campaign/Review: Pending-Pulse und Spinner.
- Würfel: `diceRoll`, Ergebnis-/Feedback-Transition.
- Modals: `dkModalBgIn`, `dkModalCardIn`.
- Player/Table: HP-/Vote-Balken-Transitions, Mobile Drawer, Turn-/Live-Pulses, Table-Glow.
- DM Workspace: Drag-/Resize-Zustände, Preview und Hover-Zustände.

`prefers-reduced-motion` ist für Landing und AI-Playground explizit berücksichtigt; nicht alle Animationen im globalen Stylesheet sind erkennbar reduziert.

## Responsive Bestand

### Desktop

- Kampagnen-/Formseiten zentrieren Cards und verwenden Flex/Grid.
- GM bietet ein mehrspaltiges Live-Dashboard und optional ein dockbares Workspace-Layout.
- Table ist eine full-screen Darstellung mit Sidebar und dominanter Map.

### Tablet

- Es gibt Breakpoints um 980/900/768/700 px, die Spalten reduzieren, Grids umbrechen oder DM-Panels kompakt machen.
- Ein explizites Tablet-Informationsmodell existiert nicht; Tablet fällt zwischen Desktop und Mobile-Pfade.
- Komplexe Werkzeugleisten, Map-Canvas und Modals bleiben funktional, aber die verfügbare Fläche wird eng.

### Mobil

- Landing, Login, Guide und Formseiten besitzen mehrere schmale Breakpoints.
- Player besitzt eine eigenständige Mobile Tab Bar, Drawer und mobile Character-/Map-/Decision-/Dice-/Party-/Notes-Renderfunktionen.
- DM Workspace wechselt bei 700 px auf eine kompakte, vertikale/scrollbare Struktur.
- Table/GM sind nicht als vollständig getrennte mobile Informationsarchitektur umgesetzt.

## Bekannte visuelle Inkonsistenzen

- Standardgrün und Purple/Blue-Theme werden durch weitere Purple- und Green-Spezialwerte überlagert.
- Englisch/deutsche Labels wechseln innerhalb derselben Journey.
- `Public`, `Private`, `DM`, `PLAYER`, `Pending`, `Approved`, `Rejected` werden nicht mit einer konsistenten Sprache/Statuskomponente präsentiert.
- Karten- und Würfel-Toolbars haben pro View andere Buttongrößen, Icons und Labels.
- Profil nutzt großes Avatar-Formular, Listen nutzen Initialen, Header nutzt responsive Bild-Picture; kein einheitlicher Avatarbaustein.
- Cards, Panels und Modal-Overlays verwenden unterschiedliche Transparenz, Schatten und Radiuswerte.
- App Header, Guide Topbar und Table-Header vermitteln unterschiedliche Produktnavigation.

## Accessibility-Befunde

Vorhandene positive Muster:

- `index.html` setzt `lang="de"`.
- Theme-Toggle verwendet teilweise `aria-pressed`/`role=switch`.
- Live-Status ist textlich und per `aria-live` sichtbar.
- Einige Dialoge verwenden `role=dialog`, `aria-modal`, `aria-labelledby`.
- Formfehler nutzen teilweise `role=alert` und `aria-describedby`.
- Canvas und Mobile unterstützen Pointer/Touch; reduced-motion ist teilweise vorhanden.

Risiken:

- `maximum-scale=1.0, user-scalable=no` im Viewport.
- Emoji-/Icon-Bedienelemente und `title` ersetzen nicht überall zugängliche Namen/Anweisungen.
- Kein konsistentes Focus-Trap-/Focus-Return-Muster für Sidebar, Modals und Drawer erkennbar.
- Canvas-Bedienung besitzt keinen ersichtlichen vollständigen Tastatur-Äquivalentpfad.
- Farbzustände wie HP, Danger, Turn und Vote werden stark farblich/visuell kommuniziert; Text ist teilweise vorhanden, aber nicht systematisch.

## Designsystem-Befund

Ein formales Designsystem mit zentraler Component API, Tokens, Varianten, Zustandsmatrix oder Dokumentationsseite ist im Repository nicht vorhanden. Es existiert jedoch ein implizites System aus globalen CSS-Klassen und wiederkehrenden Tokens. Für das Redesign ist dieses implizite System eine Bestandsquelle, aber keine verlässliche Single Source of Truth.

