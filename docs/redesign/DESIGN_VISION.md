# Dicekeeper – The Living Chronicle

## Design Vision v0.1

Dicekeeper ist eine interaktive mittelalterliche Fantasy-Welt zur Verwaltung und Durchführung von Rollenspielabenteuern.

Die Benutzeroberfläche verbindet die Atmosphäre eines illustrierten Abenteuerbuches mit der Gemütlichkeit einer mittelalterlichen Taverne und der Symbolik eines Drachenkönigreichs.

Dieses Dokument ist die visuelle Grundlage für die folgenden Redesign-Phasen. Es beschreibt eine Zielrichtung, keine neue Produkt- oder Funktionsspezifikation. Die bestehende Funktionalität bleibt maßgeblich.

## Ausgangslage aus dem Frontend-Audit

Das Redesign baut auf dem tatsächlichen Frontend-Bestand auf, wie er in [`FRONTEND_AUDIT.md`](FRONTEND_AUDIT.md), [`CURRENT_DESIGN.md`](CURRENT_DESIGN.md), [`PAGE_INVENTORY.md`](PAGE_INVENTORY.md), [`COMPONENT_INVENTORY.md`](COMPONENT_INVENTORY.md) und [`FUNCTIONAL_REQUIREMENTS.md`](FUNCTIONAL_REQUIREMENTS.md) dokumentiert ist.

Die wichtigsten Konsequenzen für die Gestaltung sind:

- Dicekeeper ist eine modulare, nicht bundler-basierte ES-Modul-SPA mit Hash-Routing und mehreren öffentlichen, verwaltenden und spielbezogenen Ansichten.
- Die aktuelle Oberfläche ist historisch gewachsen: globale CSS-Regeln, parallele Tokenfamilien, Inline-Styles und view-spezifische Varianten erzeugen visuelle Inkonsistenzen.
- Wiederkehrende Muster wie Header, Karten, Spielerlisten, Würfel, Statusanzeigen, Toolbars und Modals werden an mehreren Stellen separat aufgebaut.
- DM, Player und Table sind unterschiedliche Sichtweisen auf denselben Live-Zustand. Ihre Berechtigungen und Projektionen dürfen visuell nicht verwechselt werden.
- Authentifizierung, Session-Recovery, SSE-Reconnect, Snapshot-Reconciliation, Karten/Fog of War, Reviewzustände und Account-Löschung sind zentrale UX-Bestandteile und nicht bloß dekorative Oberflächen.
- Die neue Gestaltung muss Loading-, Empty-, Error-, Success-, Stale-, Reconnecting-, Reauthenticating-, Revoked- und Unavailable-Zustände verständlich und konsistent ausdrücken.
- Die bestehende Mischung aus deutscher und englischer UI-Sprache, uneinheitlichen Statuswerten sowie unterschiedlichen Navigations- und Feedbackmustern soll in einer späteren Umsetzungsphase zu einer klaren, konsistenten Sprache zusammengeführt werden.

## Gestalterische Gewichtung

- Abenteuerbuch: **44 %**
- Drachenkönigreich: **26 %**
- Taverne: **30 %**
- Verzierungsgrad: **83/100**
- Helligkeit: **76/100**

Die Gewichtung ist eine kreative Orientierung für Entscheidungen über Farbe, Material, Illustration und Ornament. Sie ersetzt keine Kontrast-, Lesbarkeits- oder Usability-Prüfung.

## Designprinzipien

- Warme und überwiegend helle Farbgestaltung.
- Pergament, Holz, Leder, Messing und Siegelwachs als zentrale Materialreferenzen.
- Mittelalterliche, ornamentale und verspielte Gestaltung.
- Handgezeichnete Fantasy-Illustrationen.
- Ein wiederkehrender Dicekeeper-Drache als Teil der Markenidentität.
- Verzierte Rahmen, Banner, Wappen und dekorative Trennlinien.
- Charaktervolle Überschriften bei gut lesbaren Bedienungselementen.
- Liebevolle, funktionale und dezente Animationen.
- Einheitliche Designsprache über sämtliche Seiten hinweg.
- Barrierefreiheit, Lesbarkeit und Benutzerfreundlichkeit haben Vorrang vor Dekoration.

## Visuelle Sprache

### Farbe und Helligkeit

Die visuelle Basis ist warm, hell und materialbezogen. Pergamenttöne bilden die ruhige Lesefläche; Holz- und Lederfarben strukturieren Bereiche und Navigation. Messing und gedämpftes Gold markieren wichtige Aktionen, Wege und wertvolle Informationen. Siegelwachs-Rot bleibt für Bestätigung, Warnung und destruktive Aktionen reserviert.

Grün, Violett und Blau dürfen als semantische oder zugängliche Varianten weiterbestehen, sollen aber nicht mehr als unverbundene historische Akzentachsen auftreten. Farben müssen eine klare Bedeutung haben und immer durch Text, Icon, Form oder Position unterstützt werden.

Die hellere Gestaltung darf die Atmosphäre nicht durch flächige Überladung verlieren. Große Flächen bleiben ruhig; Ornament konzentriert sich auf Rahmen, Übergänge, Titelbereiche und ausgewählte Schwerpunktflächen.

### Materialien und Oberflächen

- Pergament ist die primäre Lesefläche für Inhalte, Formulare, Charakterdaten und Regel-/Hilfetexte.
- Holz, Leder und dunklere Einfassungen schaffen Tiefe für Navigation, Werkzeugbereiche und Spieltisch-Elemente.
- Messing wirkt als ruhiger Metallakzent für Interaktionspunkte, Tabs, Rahmen und wichtige Statusmarkierungen.
- Siegelwachs erscheint sparsam bei bestätigenden, offiziellen oder destruktiven Entscheidungen.
- Transparenz, Blur und starke Glows sind keine tragenden Gestaltungsmittel. Oberflächen sollen auch ohne sie verständlich bleiben.

### Typografie

Überschriften dürfen erzählerisch, charaktervoll und leicht ornamental sein. Bedienungstexte, Formulare, Statusmeldungen, Fehler und Live-Informationen bleiben deutlich, robust und auf allen Zielgrößen lesbar.

Eine spätere Typografie-Skala soll Rollen statt Einzelwerte definieren, zum Beispiel Titel, Abschnitt, UI-Label, Fließtext, Metadaten und Live-Status. Lange Titel und Statuswerte dürfen nicht durch dekorative Schrift unlesbar oder unnötig breit werden.

### Formen und Ornament

Rahmen, Banner, Wappen, Ecken, Siegel und Trennlinien geben Seiten eine erzählerische Struktur. Sie sollen Hierarchie unterstützen und nicht jede Fläche dekorativ einfassen.

Die Oberfläche verwendet bevorzugt charaktervolle, leicht kantige oder handwerklich anmutende Formen. Stark abgerundete Standard-Cards, beliebige Pill-Elemente und rein dekorative Container-Verschachtelungen sind zu vermeiden. Wo eine Gruppe funktional zusammengehört, soll sie als klar lesbarer Bereich statt als weitere Card-in-Card-Ebene erscheinen.

### Illustration und Drache

Illustrationen folgen einem einheitlichen, handgezeichneten Fantasy-Stil. Der Dicekeeper-Drache ist ein wiederkehrendes Markenelement und kann als Wegweiser, Siegel, leiser Begleiter oder Zustandsillustration auftreten.

Der Drache darf nicht jede Fehlermeldung oder jeden leeren Zustand dominieren. Illustrationen unterstützen Inhalt, Orientierung und Stimmung; sie ersetzen keine Erklärung, Aktion oder zugängliche Beschriftung.

## Informations- und Seitenerlebnis

Die visuelle Identität gilt für alle Bereiche, ohne ihre Aufgaben zu verwischen:

- Öffentliche Seiten wie Landing, Guide und Login eröffnen die Welt und erklären den Einstieg.
- Kampagnen- und Profilseiten fühlen sich wie gut organisierte Seiten eines Abenteuerbuches an: klare Abschnitte, nachvollziehbare nächste Schritte und sichtbare Konsequenzen.
- Charaktererstellung und Review erhalten eine zeremonielle, aber fokussierte Dramaturgie. Schritte, Validierung, Reviewstatus und Editierbarkeit bleiben jederzeit verständlich.
- Das DM-Cockpit und die GM-Ansicht dürfen wie ein vorbereiteter Spieltisch wirken, müssen bei hoher Informationsdichte aber ruhig, scanbar und priorisiert bleiben.
- Die Player-Ansicht richtet sich auf schnelle Orientierung während des Spiels: eigener Charakter, HP, Party, Turn, Entscheidungen, Würfel, Karte und lokale Notizen.
- Die Table-Ansicht bleibt eine immersive, read-only Projektion ohne globale App-Navigation. Ihre Hauptaufgabe ist die gemeinsame Sichtbarkeit von Karte, Reihenfolge, HP, Turn, letzter Würfelaktion und Live-Status.

Navigation, Header, Zurück-/Abbrechen-Aktionen, Feedback und Statusdarstellung sollen sich über diese Bereiche hinweg wie Teile derselben Chronik anfühlen. Rollen- und Berechtigungsgrenzen bleiben dabei sichtbar und eindeutig.

## Zustands- und Interaktionssprache

Jede zentrale Ansicht und Mutation braucht eine erkennbare, konsistente Darstellung für Loading, Empty, Error und Success. Fehler sollen erklären, ob ein erneuter Versuch möglich ist und welche Aktion als Nächstes erwartet wird.

Live- und Auth-Zustände werden nicht nur über Farbe oder Bewegung vermittelt. Der sichtbare Text und die verfügbare Aktion müssen mindestens folgende Situationen abbilden können:

- Verbindung wird hergestellt oder ist aktuell.
- Daten sind möglicherweise veraltet oder werden erneut abgeglichen.
- Reconnect oder Re-Authentifizierung ist erforderlich.
- Zugriff wurde widerrufen oder der Live-Kanal ist nicht verfügbar.
- Die Ansicht wurde sauber beendet.

Destruktive Aktionen wie Kampagne löschen, Karte löschen, Kampagne verlassen, Player entfernen, Review ablehnen oder Account löschen erhalten eine klare Bestätigung, eine eindeutige Rückmeldung und bei möglichen Fehlern einen sicheren Retry-Pfad. Normale Aktionen und Danger-Zone-Aktionen werden nicht nur durch ihre Position in derselben Card unterschieden.

Backend-Statuswerte wie `NONE`, `PENDING`, `APPROVED` und `REJECTED` sowie Rollen wie DM und Player werden in einer konsistenten, verständlichen Statussprache dargestellt. Die serverseitige Autorität und die tatsächlichen Sichtbarkeitsregeln bleiben unverändert.

## Responsive und barrierearme Leitplanken

- Desktop, Tablet und Mobile sind gleichwertige Nutzungssituationen mit bewusst priorisierten Inhalten, nicht nur unterschiedliche CSS-Breakpoints.
- Player-, DM- und Table-Erlebnisse dürfen unterschiedliche Layouts haben, müssen aber denselben Zustand widerspruchsfrei anzeigen.
- Komplexe Karten-, Workspace- und Toolbar-Funktionen brauchen auf kleinen Flächen eine verständliche Priorisierung und einen erreichbaren Fallback.
- Browser-Zoom darf nicht künstlich eingeschränkt werden. Reflow, ausreichende Touch-Ziele und lesbare Textgrößen haben Vorrang vor einer pixelgenauen Komposition.
- Fokuszustände, Fokusfalle und Fokus-Rückgabe für Header, Sidebar, Drawer und Dialoge werden als zusammenhängendes Muster gedacht.
- Icon- und Emoji-Schaltflächen erhalten zugängliche Namen und gegebenenfalls sichtbare Hinweise. Ein `title` allein ist kein ausreichender Ersatz.
- Status, HP, Turn, Vote, Gefahr und Live-Recovery werden zusätzlich zu Farbe und Bewegung durch Text, Icon, Form oder Position vermittelt.
- `prefers-reduced-motion` gilt für alle neuen Animationen. Bewegung unterstützt Orientierung und Feedback, ist aber niemals Voraussetzung für das Verständnis.
- Kontraste, Lesbarkeit und Tastaturbedienung haben Vorrang vor Ornament und Materialeffekten.

## Animation und Atmosphäre

Bewegung ist liebevoll, funktional und dezent. Geeignet sind beispielsweise ein kurzer Siegel- oder Banner-Impuls bei einer bestätigten Aktion, ein ruhiger Übergang beim Wechsel einer Chronikseite oder eine nachvollziehbare Würfelbewegung.

Animation darf weder Live-Recovery, Fehler, Statusänderungen noch Bedienziele verdecken. Wiederholte Pulse, starke Glows und dauerhafte Bewegung werden sparsam eingesetzt. Jede neue Bewegung braucht einen reduzierten oder statischen Zustand für Nutzer mit aktivierter Bewegungsreduktion.

## Designsystem-Richtung für spätere Phasen

Die aktuelle globale CSS-Struktur und ihre parallelen Tokenfamilien dienen nur als Bestandsaufnahme. Für die spätere Umsetzung soll daraus schrittweise ein explizites System entstehen:

- zentrale Farb-, Material-, Typografie-, Abstands-, Radius-, Schatten- und Bewegungs-Tokens;
- semantische Varianten für Standard, zugänglich, aktiv, deaktiviert, Warnung, Gefahr, Erfolg, Live und Recovery;
- wiederverwendbare Muster für Header, Navigation, Banner, Section, Form, Button, Status, Toast, Modal, Spielerkarte, Würfelaktion und Map-Toolbar;
- Zustandsmatrizen für Auth, Kampagne, Character Review, Map/Fog of War und Live-Reconnect;
- klare Trennung zwischen visueller Darstellung, Daten-/Berechtigungslogik und Event-Lifecycle;
- einheitliche Muster trotz unterschiedlicher Rollenprojektionen und responsiver Layouts.

Besondere technische Verträge aus dem Audit bleiben dabei erhalten: `renderHeader/initHeader/destroyHeader`, `createLiveStatus`, `createMapCanvas`, der verbundene DM-Workspace-DOM, Medien-Fallbacks und die Auth-/Recovery-Services dürfen durch eine spätere visuelle Komponentisierung nicht funktional eingeschränkt werden.

## Nicht erwünscht

- Generische SaaS-Dashboards.
- Übermäßig dunkle Benutzeroberflächen.
- Neonfarben und futuristische Gestaltung.
- Glassmorphism und übermäßige Farbverläufe.
- Beliebige Standard-Cards mit stark abgerundeten Ecken.
- Unnötige Verschachtelung von Komponenten.
- Inkonsistente Illustrationsstile.
- Rein farbliche oder rein dekorative Statuskommunikation.
- Das Versprechen von OpenSpec-geplanten Funktionen als bereits vorhandene Produkt-UI.

## Technische Grundregel

Die bestehende Funktionalität, Spiellogik, Authentifizierung, Schnittstellen und Datenstrukturen müssen beim Redesign erhalten bleiben. Gestalterische Änderungen dürfen nicht zu funktionalen Einschränkungen führen.

Insbesondere bleiben erhalten:

- Keycloak-Login, Logout, sichere Rücksprünge und Auth-Recovery;
- Kampagnen, Mitgliedschaft, Sichtbarkeit, Kapazitätsgrenzen und Entwürfe;
- Charakterbibliothek, mehrstufige Erstellung, Reviewstatus und Edit-Locks;
- Karten, Marker, Gruppen, Fog of War, Zoom, Pan, Undo und Fallback-Medien;
- Live-SSE, Reconnect, Snapshot-Reconciliation und sichtbare Recovery-Zustände;
- DM-, Player- und Table-Projektionen mit ihren jeweiligen Berechtigungen;
- Würfel, manuelle Ergebnisse, Decisions, Votes, HP, Turn und lokale Player-Notizen;
- Notifications, Profil, Theme-Variante und bounded/retry-safe Account-Löschung.

Nicht implementiert oder erweitert werden in dieser Dokumentationsphase: CSS, Komponenten, Views, Backend, Schnittstellen, Datenstrukturen oder Abhängigkeiten.

## Geltungsbereich dieser Phase

Dieses Dokument speichert ausschließlich die Designvision für das Redesign. Es verändert keine bestehende Implementierung und macht keine Aussage, dass geplante Bereiche wie Campaign Content, Session Records, Combat Automation, Character Progression, AI Campaign Assistance, Session Recaps, Rule Assistance, Audio Transcription oder Discord Integration bereits als Produkt-UI vorhanden sind.

## Referenzen

- [`FRONTEND_AUDIT.md`](FRONTEND_AUDIT.md) – Befunde zum tatsächlichen Frontend-Bestand
- [`CURRENT_DESIGN.md`](CURRENT_DESIGN.md) – aktuelle visuelle Ausgangslage
- [`PAGE_INVENTORY.md`](PAGE_INVENTORY.md) – vorhandene Seiten und Routen
- [`COMPONENT_INVENTORY.md`](COMPONENT_INVENTORY.md) – Komponenten, Services und technische Verträge
- [`FUNCTIONAL_REQUIREMENTS.md`](FUNCTIONAL_REQUIREMENTS.md) – funktionale Erhaltungs- und Abgrenzungsliste
