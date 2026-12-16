# Dicekeeper – Asset Manifest

## Zweck und Geltungsbereich

Dieses Manifest beschreibt die zentrale Asset-Struktur für das mittelalterliche Dicekeeper-Redesign. Es enthält sowohl geplante, noch separat zu erstellende Design-Assets als auch bereits gelieferte und geprüfte Dateien aus Asset-Paket A bis G. Die Runtime-Bibliothek ist vorbereitet; ausgewählte Hintergründe, Rahmen, Texturen, Heraldik, Ornamente und Maskottchen werden bereits von den Redesign-Flächen verwendet. Die vollständige Mockup-/View-Zuordnung bleibt Bestandteil der laufenden Integrations- und Abnahmephase.

Die Asset-Bibliothek verändert keine Routing-, Medien-, API- oder Spiellogik. Jede weitere View-Integration muss über die freigegebenen CSS-/HTML-Fallbacks erfolgen und die Zuständigkeiten sowie Quality Gates einhalten.

## Speicherortentscheidung

Die Frontend-Architektur ist eine statische, nicht bundler-basierte ES-Modul-SPA. `index.html` und `app/main.js` werden aus `src/main/resources/META-INF/resources/` ausgeliefert; bestehende statische Bilder liegen unter `src/main/resources/META-INF/resources/images/`.

Die neuen Redesign-Assets liegen deshalb zentral unter:

```text
src/main/resources/META-INF/resources/assets/dicekeeper/
```

Damit werden sie künftig relativ zur Frontend-Wurzel unter `/assets/dicekeeper/...` erreichbar, ohne den bestehenden Legacy-Ordner `images/` umzubenennen oder bestehende Referenzen zu brechen. Die Ordner `.gitkeep` sind nur strukturelle Marker und keine Platzhaltergrafiken.

Runtime-Medien wie Profilbilder und Kampagnenkarten gehören nicht in diese Struktur. Sie bleiben an die bestehenden autorisierten Upload-/Medienpfade (`/uploads/*`, Imagor-/Original-Fallback) gebunden.

## Verzeichnisstruktur

```text
src/main/resources/META-INF/resources/assets/dicekeeper/
├── backgrounds/   # großflächige, ruhige Seiten- und Spielhintergründe
├── decorations/   # Banner, Siegel und situative Schmuckelemente
├── frames/        # wiederverwendbare Rahmen für Panels, Portraits und Karten
├── heraldry/      # Wappen, Rollen- und Markenheraldik
├── icons/         # funktionale UI- und illustrierte Würfel-Icons
├── mascot/        # Dicekeeper-Drache und freigestellte Varianten
├── ornaments/     # Trennlinien, Ecken, Siegelringe und Flächenornamente
└── textures/      # nahtlos kachelbare Materialoberflächen
```

## Statuslegende

- **Struktur angelegt – Asset ausstehend:** Zielpfad existiert; die eigentliche Datei wird separat erstellt und geprüft.
- **Geplant – noch nicht erstellt:** Asset ist für die Zielgestaltung vorgesehen, aber noch nicht geliefert.
- **Prüfung nach Lieferung:** Nach Bereitstellung sind Dateiformat, Auflösung, Transparenz, Lesbarkeit und Einsatz im Mockup zu verifizieren.
- **Geliefert – WebP konvertiert und geprüft:** Datei liegt im Zielpfad, wurde aus dem bereitgestellten Original neu encodiert und visuell/technisch geprüft; eine Integration in die Anwendung ist noch nicht erfolgt.

## Asset-Paket A – Texturen (geliefert)

Die acht gelieferten Dateien lagen im Quellordner unter der Endung `.webp`, hatten aber eine PNG-Dateisignatur (`89 50 4E 47`). Sie wurden deshalb aus den unveränderten Originaldaten als echte WebP-Dateien mit Qualitätsstufe 0,95 erzeugt. Alle Dateien sind RGB und vollständig opak.

Die Wiederholbarkeitsprüfung vergleicht die gegenüberliegenden Außenkanten pixelweise. Die angegebenen Werte sind die mittleren absoluten RGB-Abweichungen je Kanal; `0` wäre eine exakte Kantenübereinstimmung. Eine niedrige Abweichung ist nur eine technische Indikation und ersetzt die visuelle Prüfung bei der späteren Einbindung nicht.

| Dateiname | Dateiformat | Speicherpfad | Auflösung | Dateigröße | Verwendungszweck | Transparenz | Eignung zur nahtlosen Wiederholung | Bearbeitungsstatus |
|---|---|---|---:|---:|---|---|---|---|
| `parchment-light.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/parchment-light.webp` | 1254 × 1254 px | 425.266 B (415,3 KiB) | Helle, ruhige Pergament-Lesefläche für öffentliche und administrative Bereiche | Keine; vollständig opak | Bedingt geeignet: Kantenabweichung horizontal 5,55 / vertikal 5,29; bei kleiner Skalierung visuell unauffällig, nicht mathematisch nahtlos | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `parchment-aged.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/parchment-aged.webp` | 1254 × 1254 px | 704.798 B (688,3 KiB) | Gealtertes, kontrastreicheres Pergament für Kapitel-, Abenteuer- und Fokusflächen | Keine; vollständig opak | Nicht nahtlos: sichtbare Randabweichung, horizontal 17,60 / vertikal 15,51; als `cover`/Einzelfläche verwenden | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `parchment-dark.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/parchment-dark.webp` | 1254 × 1254 px | 717.228 B (700,4 KiB) | Dunkles Pergament für kontrastierende Buch-/Tavernenbereiche und sekundäre Flächen | Keine; vollständig opak | Bedingt geeignet: Kantenabweichung horizontal 6,06 / vertikal 5,26; nicht als garantiert nahtlos freigeben | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `parchment-texture.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/parchment-texture.webp` | 1254 × 1254 px | 611.454 B (597,1 KiB) | Feinkörnige, zurückhaltende Pergamentstruktur für großflächige Lesebereiche | Keine; vollständig opak | Bedingt geeignet: Kantenabweichung horizontal 11,27 / vertikal 11,86; nur nach visueller Tile-Prüfung wiederholen | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `oak-wood.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/oak-wood.webp` | 1254 × 1254 px | 820.974 B (801,7 KiB) | Helle Eichenbretter für Navigation, Werkzeugbereiche und Spieltisch-Akzente | Keine; vollständig opak | Nicht nahtlos: horizontale Bretter und Kantenabweichung 13,96 / 15,90; als gerichtete Holzfläche verwenden | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `dark-wood.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/dark-wood.webp` | 1254 × 1254 px | 604.892 B (590,7 KiB) | Dunkle Holzoberfläche für Header-, DM- und Spieltisch-Kontexte | Keine; vollständig opak | Nicht nahtlos: horizontale Bretter und starke vertikale Kantenabweichung 5,50 / 17,40; als gerichtete Holzfläche verwenden | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `leather-red.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/leather-red.webp` | 1254 × 1254 px | 771.200 B (753,1 KiB) | Rotes Leder für zeremonielle, offizielle oder Siegel-/Danger-Zone-Flächen | Keine; vollständig opak | Nicht nahtlos: sichtbarer genähter Rahmen, vertikale Abweichung 5,77 / 20,99; als gerahmte Einzelfläche verwenden | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |
| `leather-brown.webp` | Echtes WebP, RGB, q=0,95 | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/leather-brown.webp` | 1254 × 1254 px | 807.164 B (788,2 KiB) | Braunes Leder für Buchdeckel, sekundäre Container und Tavernenelemente | Keine; vollständig opak | Nicht nahtlos: sichtbarer genähter Rahmen, Kantenabweichung 9,90 / 10,87; als gerahmte Einzelfläche verwenden | Geliefert – WebP konvertiert und geprüft; noch nicht integriert |

Für Paket A wurden keine zusätzlichen Tile-Varianten angelegt. Die Originale enthalten bei Holz und Leder bewusst richtungs- bzw. rahmengebende Motive; eine automatische Seamless-Bearbeitung würde den freigegebenen visuellen Stil verändern. Die bedingt geeigneten Pergamente können in einer späteren Integrationsphase mit kontrollierter Größe als Einzelfläche getestet werden.

## Asset-Paket B – Ornamente und Rahmen (geliefert)

Die acht Quelldateien wurden aus `C:\Users\tanja\Downloads\Dicekeeper-Assets\Paket-B` übernommen. Die Dateien hatten trotz `.webp`-Endung eine PNG-Dateisignatur (`89 50 4E 47`) und wurden deshalb nicht einfach kopiert, sondern aus den unveränderten Quelldaten als echte, verlustfreie WebP-Dateien mit RGBA-Alphakanal neu encodiert. Die unveränderten Originalbytes liegen zusätzlich unter [`source-assets/paket-b/`](source-assets/paket-b/).

Bei der Aufbereitung wurden nur RGB-Werte vollständig transparenter Pixel vor dem Export neutralisiert. Dadurch bleiben die sichtbaren Gold-, Rot- und Messingfarben unverändert; die Randwirkung wurde zusätzlich auf hellem Pergament und dunklem Holz kontrolliert. Halbtransparente Antialiasing-Pixel wurden nicht pauschal entfernt, damit feine Konturen und die plastische Metallwirkung erhalten bleiben.

### Visuelle Zuordnung und technische Prüfung

| Datei | Zuordnung und geeigneter Einsatz | Format / Auflösung | Dateigröße | Transparenzprüfung | Bearbeitungsstatus |
|---|---|---:|---:|---|---|
| `divider-ornate.webp` | Große, symmetrische goldene Schmucktrennlinie für Kapitel-, Abschnitts- und Chronikübergänge | Echtes WebP, RGBA, 2172 × 724 px | 462.184 B | Alpha vorhanden; Hintergrund vollständig transparent; keine Innenfläche | Geliefert – verlustfrei neu encodiert und auf hell/dunkel geprüft |
| `divider-gold.webp` | Ruhigere goldene Trennlinie für sekundäre Abschnittswechsel, Toolbar-/Statusübergänge und kompakte Titelbereiche | Echtes WebP, RGBA, 2172 × 724 px | 354.538 B | Alpha vorhanden; Hintergrund vollständig transparent; keine Innenfläche | Geliefert – verlustfrei neu encodiert und auf hell/dunkel geprüft |
| `corner-gold-left.webp` | Oberes linkes Eckenornament für ausgewählte Titel-, Panel- und Buchseitenrahmen | Echtes WebP, RGBA, 1254 × 1254 px | 550.094 B | Alpha vorhanden; Innenraum und Außenraum transparent | Geliefert – verlustfrei neu encodiert; Originalfarbgebung erhalten |
| `corner-gold-right.webp` | Oberes rechtes Eckenornament; spiegelverkehrtes Gegenstück zum linken oberen Eck | Echtes WebP, RGBA, 1254 × 1254 px | 541.686 B | Alpha vorhanden; Innenraum und Außenraum transparent | Geliefert – verlustfrei neu encodiert; Originalfarbgebung erhalten |
| `panel-frame.webp` | Rechteckiger, goldener Panelrahmen mit roten Eckfeldern für Dashboard-, Review- und Inhaltsbereiche | Echtes WebP, RGBA, 1448 × 1086 px | 544.150 B | Alpha vorhanden; zentrale Panelöffnung transparent; rote Eckfelder sind beabsichtigte Motivfläche | Geliefert – verlustfrei neu encodiert; nicht als alleinige fluid gestreckte Border-Image-Quelle freigegeben |
| `title-frame-red.webp` | Zeremonieller horizontaler Titel-/Bannerrahmen mit roter Siegelwachsfläche und Drachenmotiv | Echtes WebP, RGBA, 2172 × 724 px | 1.303.176 B | Außenbereich transparent; rote Innenfläche ist absichtlich opak; kein Text eingebrannt | Geliefert – verlustfrei neu encodiert; proportional skalieren |
| `dialog-frame.webp` | Goldener rechteckiger Dialograhmen für Bestätigungen, Review-Schritte und zeremonielle Dialoge | Echtes WebP, RGBA, 1254 × 1254 px | 799.428 B | Alpha vorhanden; Dialogöffnung vollständig transparent; keine Füllung der Inhaltsfläche | Geliefert – verlustfrei neu encodiert; für variable Größen über Teilstücke verwenden |
| `portrait-frame.webp` | Rund/oval wirkender Portrait- und Rollenrahmen mit Wappen, für Charakter-, Avatar- und Rollenansichten | Echtes WebP, RGBA, 1254 × 1254 px | 862.144 B | Alpha vorhanden; Portraitöffnung vollständig transparent | Geliefert – verlustfrei neu encodiert; Seitenverhältnis und Ornament nicht verzerren |

Die Laufzeitdateien liegen unter `src/main/resources/META-INF/resources/assets/dicekeeper/ornaments/` bzw. `.../frames/`. Keine dieser Grafiken enthält eingebauten UI-Text. Die dekorativen Grafiken sind für spätere Einbindung als `aria-hidden`/leeres `alt` und mit `pointer-events: none` vorgesehen, damit sie keine Bedienziele, Fokusreihenfolge oder Karteninteraktionen blockieren.

### Abgeleitete Varianten für skalierbare Rahmen

Die oberen Eckornamente wurden vertikal gespiegelt. Die Varianten sind eigenständige WebP-Dateien und benötigen später keine CSS-Transformation:

| Datei | Zweck | Format / Auflösung |
|---|---|---:|
| `corner-gold-left-bottom.webp` | Unteres linkes Eck, aus `corner-gold-left.webp` vertikal gespiegelt | Echtes WebP, RGBA, 1254 × 1254 px |
| `corner-gold-right-bottom.webp` | Unteres rechtes Eck, aus `corner-gold-right.webp` vertikal gespiegelt | Echtes WebP, RGBA, 1254 × 1254 px |

Für `panel-frame` und `dialog-frame` wurden außerdem kleine, ornamentfreie Kantenmittelstücke erzeugt. Sie enthalten keine Eckranken und keine zentralen Medaillons und können als wiederholte Kanten zwischen separaten Eckelementen dienen:

| Datei | Zweck | Auflösung |
|---|---|---:|
| `panel-frame-corner-top-left.webp` / `-top-right.webp` / `-bottom-left.webp` / `-bottom-right.webp` | Vier feste Ecken für ein fluides Panel | jeweils 230 × 230 px |
| `panel-frame-edge-horizontal.webp` | Gerade horizontale Kante; `repeat-x` oder proportional skalieren | 160 × 118 px |
| `panel-frame-edge-vertical.webp` | Gerade vertikale Kante; `repeat-y` oder proportional skalieren | 80 × 180 px |
| `dialog-frame-corner-top-left.webp` / `-top-right.webp` / `-bottom-left.webp` / `-bottom-right.webp` | Vier feste Ecken für variable Dialoggrößen | jeweils 230 × 230 px |
| `dialog-frame-edge-horizontal.webp` | Gerade horizontale Kante ohne Mittelornament | 100 × 60 px |
| `dialog-frame-edge-vertical.webp` | Gerade vertikale Kante ohne Seitenmedaillon | 85 × 80 px |

Empfohlene spätere CSS-Struktur:

```css
.asset-frame {
  position: relative;
  isolation: isolate;
  padding: var(--frame-padding);
}

.asset-frame::before,
.asset-frame::after,
.asset-frame > .frame-corner {
  pointer-events: none;
}

/* Ecken bleiben mit width/height bzw. background-size unverändert. */
/* Horizontale/vertikale Kanten werden nur in ihrer geraden Achse wiederholt. */
```

Die vier Ecken sollten als separate, absolut positionierte, nicht interaktive Elemente erhalten bleiben; horizontale und vertikale Kanten werden zwischen ihnen als `background-repeat: repeat-x/repeat-y` oder als eigene dekorative Elemente eingesetzt. Die Inhaltsfläche bleibt ein separates DOM-Element und erhält ihren eigenen Hintergrund. Dadurch werden weder Eckranken noch Medaillons beim Vergrößern eines Panels verzerrt.

`panel-frame.webp` und `dialog-frame.webp` sind als visuelle Referenz oder für feste/proportionale Kompositionen geeignet. Eine direkte Verwendung der kompletten Datei mit `border-image: stretch` wird für fluid variable Panels nicht empfohlen, weil die zentralen bzw. seitlichen Schmuckmedaillons dabei mitgestreckt würden. Ein späteres echtes CSS-Nine-Slice kann auf den abgeleiteten Teilstücken aufbauen; die separaten Eck-/Kanten-Assets sind für diese Phase die sichere Variante.

`title-frame-red.webp` und `portrait-frame.webp` sind keine generischen Nine-Slice-Quellen: Beim Titelrahmen muss die rote Fläche ihre Proportionen wahren, beim Portraitrahmen die runde Öffnung. Beide daher nur proportional über `aspect-ratio`, `object-fit: contain` oder feste Ornamentbereiche skalieren. Die Trennlinien dürfen proportional in der Breite verkleinert/vergrößert werden; starke nichtproportionale Dehnung der Mittelmotive ist zu vermeiden.

### Paket-B-Prüfprotokoll

- Alle acht gelieferten Originale sind bytegenau unter `docs/redesign/source-assets/paket-b/` erhalten; die Dateien im Download-Ordner wurden nicht verändert.
- Alle Laufzeitvarianten sind echte WebP-Dateien mit RGBA-Alphakanal; die ursprüngliche `.webp`-Endung der Quellen war technisch irreführend.
- Transparente Innenflächen der `panel-frame`-, `dialog-frame`- und `portrait-frame`-Varianten bleiben transparent.
- Kein Text wurde in die Grafiken eingebrannt; `title-frame-red` enthält ausschließlich das ursprüngliche Wappen-/Drachenmotiv.
- Es wurden keine SVG-Hüllen erzeugt. Die gelieferten Rastermotive werden nicht als Vektorgrafiken deklariert.
- Es wurden keine Views, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert.

## Asset-Paket C – Heraldik (geliefert)

Die sechs gelieferten Quelldateien lagen unter `C:\Users\tanja\Downloads\Dicekeeper-Assets\Paket-C`. Die Dateinamen der Quellen waren zyklisch verschoben: Die visuelle Zuordnung wurde deshalb anhand der Motive geprüft und beim Export korrigiert. Die unveränderten Originalbytes liegen zusätzlich unter [`source-assets/paket-c/`](source-assets/paket-c/); die Dateien im Download-Ordner wurden nicht verändert.

Die Quellen trugen zwar die Endung `.webp`, hatten aber eine PNG-Dateisignatur (`89 50 4E 47`). Sie wurden aus den erhaltenen Originaldaten als echte WebP-Dateien mit RGBA-Alphakanal neu encodiert. Bei allen sechs Motiven wurden schwach opake Hintergrund-/Halo-Pixel unterhalb der geprüften Alpha-Schwelle entfernt, vollständig transparente RGB-Werte auf `0` neutralisiert und die Vordergrundmaske auf deckend/transparent vereinheitlicht. Die goldenen Verzierungen und die übrige sichtbare Farbgebung wurden nicht umgefärbt; es wurde kein Text ergänzt.

### Visuelle Zuordnung und Laufzeitdateien

| Laufzeitdatei | Quelle | Format / Auflösung | Dateigröße | Vorgesehener Verwendungszweck | Transparenz / Prüfung | Bearbeitungsstatus |
|---|---|---:|---:|---|---|---|
| `banner-red.webp` | `wax-seal-dragon.webp` | Echtes WebP, RGBA, 1024 × 1536 px, q≈0,93 | 364.212 B (355,7 KiB) | Rote Markenidentität, Hauptnavigation, Kapitel- und Hauptbereiche | Alpha vorhanden; Hintergrundfläche und Außen-Halo entfernt; visuell auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `banner-blue.webp` | `banner-red.webp` | Echtes WebP, RGBA, 1024 × 1536 px, q≈0,93 | 367.642 B (359,0 KiB) | Alternative Kampagnen- und Charakterkennzeichnung, sekundäre Navigation | Alpha vorhanden; Hintergrundfläche und Außen-Halo entfernt; visuell auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `dragon-crest-red.webp` | `banner-blue.webp` | Echtes WebP, RGBA, 1209 × 1300 px, q≈0,93 | 377.880 B (369,0 KiB) | Rote Kampagnen- und Charakterzuordnung, dekorative Markenbestandteile | Alpha vorhanden; rote Außenreste entfernt; vollständig transparente RGB-Werte neutralisiert | Geliefert – WebP konvertiert und geprüft |
| `dragon-crest-blue.webp` | `wax-seal-royal.webp` | Echtes WebP, RGBA, 1226 × 1283 px, q≈0,93 | 443.022 B (432,6 KiB) | Blaue Kampagnen- und Charakterzuordnung, alternative Markenbestandteile | Alpha vorhanden; Außenkante bereinigt; vollständig transparente RGB-Werte neutralisiert | Geliefert – WebP konvertiert und geprüft |
| `wax-seal-dragon.webp` | `dragon-crest-red.webp` | Echtes WebP, RGBA, 1312 × 1199 px, q≈0,93 | 352.108 B (343,9 KiB) | Einladungen, Bestätigungen und abgeschlossene Aktionen mit Drachenmotiv | Alpha vorhanden; Siegelkontur freigestellt; keine rechteckige Hintergrundfläche | Geliefert – WebP konvertiert und geprüft |
| `wax-seal-royal.webp` | `dragon-crest-blue.webp` | Echtes WebP, RGBA, 1312 × 1199 px, q≈0,93 | 307.290 B (300,1 KiB) | Offizielle Einladungen, Bestätigungen und abgeschlossene Aktionen mit königlichem Motiv | Alpha vorhanden; Siegelkontur freigestellt; keine rechteckige Hintergrundfläche | Geliefert – WebP konvertiert und geprüft |

Die beiden Banner wurden besonders gegen die vorhandenen dunklen/Gold-Verläufe geprüft. Diese Hintergrundflächen sind nicht Teil des Banner-Motivs und wurden entfernt; die Stäbe, Stoffflächen, Drachen- und Goldornamente bleiben erhalten. Die Assets sind für spätere Einbindung als dekorative, nicht interaktive Elemente vorgesehen. Für die spätere UI-Integration müssen sichtbare Beschriftungen weiterhin separat als HTML/Text erfolgen.

### Kleine Web-Varianten

Für häufige kleine Einsatzorte wurden sechs abgeleitete Varianten mit identischer transparenter Maske erzeugt. Die großen Pflichtdateien bleiben die Referenz für zeremonielle Kompositionen; die Varianten reduzieren unnötige Übertragung großer Rasterflächen.

| Datei | Auflösung | Dateigröße | Vorgesehener Einsatz |
|---|---:|---:|---|
| `banner-red-nav.webp` | 427 × 640 px | 74.854 B (73,1 KiB) | Rote Banner in Navigation, kompakten Headern und Hauptbereichsmarken |
| `banner-blue-nav.webp` | 427 × 640 px | 72.842 B (71,1 KiB) | Blaue Banner in alternativer Navigation und Kampagnenkennzeichnung |
| `dragon-crest-red-character.webp` | 357 × 384 px | 50.654 B (49,5 KiB) | Rote Charakterzuordnung, Listen und kompakte Kampagnenkarten |
| `dragon-crest-blue-character.webp` | 367 × 384 px | 61.432 B (60,0 KiB) | Blaue Charakterzuordnung, Listen und kompakte Kampagnenkarten |
| `wax-seal-dragon-status.webp` | 256 × 234 px | 19.622 B (19,2 KiB) | Drachen-Siegel für Status, Erfolg und abgeschlossene Aktionen |
| `wax-seal-royal-status.webp` | 256 × 234 px | 20.194 B (19,7 KiB) | Königliches Siegel für offizielle Bestätigungen und Statusanzeigen |

### Paket-C-Prüfprotokoll

- Alle sechs gelieferten Originale sind bytegenau unter `docs/redesign/source-assets/paket-c/` erhalten.
- Alle Pflichtdateien und Varianten beginnen mit einer echten WebP-Signatur (`RIFF`/`WEBP`) und dekodieren mit Alphakanal.
- Die sechs Pflichtdateien verwenden eine bereinigte Binärmaske mit Alpha `0` oder `255`; die kleinen Varianten dürfen durch hochwertige Verkleinerung zusätzliche Antialiasing-Alphawerte enthalten. Vollständig transparente Pixel enthalten in allen Ausgaben keine farbigen RGB-Reste.
- Es wurden keine externen Grafiken heruntergeladen, keine Texte eingebrannt und keine goldenen Verzierungen verändert.
- Die Quellen wurden visuell den Motiven zugeordnet; die ursprünglichen, zyklisch verschobenen Quelldateinamen wurden nicht überschrieben.
- Es wurden keine Views, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert.

## Asset-Paket D – Dekorative Einzelgrafiken (geliefert)

Die beiden gelieferten PNG-Grafikbögen `Fantasy-RPG-Asset-Sammlung-2.png` und `Fantasy-RPG-Inventar-Set-1.png` wurden unverändert unter [`source-assets/paket-d/`](source-assets/paket-d/) archiviert. Die Dateien im Download-Ordner wurden nicht verändert. Aus den Bögen wurden die sauber separierbaren Motive ausgeschnitten, von den farbigen Bogenhintergründen und sichtbaren Rand-Halos freigestellt und als optimierte WebP-Dateien mit RGBA-Alphakanal exportiert.

### Laufzeitdateien

| Laufzeitdatei | Auflösung | Dateigröße | Vorgesehener Verwendungszweck | Transparenz / Prüfung | Bearbeitungsstatus |
|---|---:|---:|---|---|---|
| `book-stack.webp` | 380 × 329 px | 44.212 B | Buchstapel für Abenteuer-, Bibliotheks- und Inhaltskontexte | RGBA; Hintergrund entfernt; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `book-blue.webp` | 217 × 342 px | 32.042 B | Einzelbuch für Karten, Inventar und dekorative Buchseiten | RGBA; Hintergrund entfernt; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `candle.webp` | 165 × 361 px | 18.004 B | Zeremonielle Lichtquelle für Login-, Buch- und Kapitelbereiche | RGBA; Flamme und Metallfuß erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `lantern.webp` | 220 × 366 px | 29.652 B | Laterne für Spieltisch-, Dungeon- und Statuskompositionen | RGBA; Außen-Halo entfernt; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `ivy.webp` | 267 × 371 px | 32.690 B | Efeu für Karten-, Rahmen- und Kapitelornamente | RGBA; schwache Randpixel zusätzlich bereinigt; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `potion-red.webp` | 189 × 338 px | 23.680 B | Roter Trank für Inventar, Beute und Warn-/Questakzente | RGBA; Glas, Flüssigkeit und Siegel erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `potion-blue.webp` | 188 × 336 px | 24.864 B | Blauer Trank für Inventar, Beute und alternative Zustände | RGBA; Glas, Flüssigkeit und Siegel erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `sealed-scroll.webp` | 244 × 277 px | 21.746 B | Versiegelte Nachricht, Quest- oder Bestätigungsrolle | RGBA; Siegel und Bänder erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `quill-and-ink.webp` | 236 × 351 px | 21.398 B | Schreibfeder und Tintenfass für Abenteuerbuch-/Editor-Kontexte | RGBA; Feder und Tintenfass als Einheit; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `treasure-chest.webp` | 334 × 285 px | 40.644 B | Beute-, Inventar- und Belohnungskompositionen | RGBA; Schloss, Metallbeschläge und Korpus erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `d20-red.webp` | 162 × 177 px | 11.740 B | Roter D20 für Würfel-, Risiko- und Kampagnenakzente | RGBA; Würfelzahlen erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `d20-blue.webp` | 158 × 177 px | 11.628 B | Blauer D20 für alternative Kampagnen- oder Rollenkennzeichnung | RGBA; Würfelzahlen erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `d6-ivory.webp` | 161 × 163 px | 11.438 B | Heller D6 für Würfel- und Inventarkompositionen | RGBA; Hintergrund entfernt; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `crown.webp` | 260 × 204 px | 24.138 B | Rang-, Belohnungs- und zeremonielle Statusdarstellung | RGBA; Gold- und Edelsteindetails erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `coin-pouch.webp` | 235 × 286 px | 29.344 B | Währung, Beute und Inventar | RGBA; Münzen und Schnürung erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |
| `crystal-cluster.webp` | 232 × 267 px | 23.914 B | Magische Orte, Beute und atmosphärische Akzente | RGBA; Kristalle und Steinbasis erhalten; auf hell/dunkel geprüft | Geliefert – WebP konvertiert, freigestellt und geprüft |

### Paket-D-Prüfprotokoll

- Beide gelieferten Original-PNGs liegen bytegenau unter `docs/redesign/source-assets/paket-d/`; die Downloads wurden nicht überschrieben.
- Alle 16 Laufzeitdateien beginnen mit einer echten WebP-Signatur (`RIFF`/`WEBP`) und dekodieren mit RGBA-Alphakanal.
- Vollständig transparente Pixel enthalten keine farbigen RGB-Reste; schwache, vom Generator-Hintergrund stammende Randpixel wurden entfernt.
- Die priorisierten Motive Bücher, Kerze, Laterne, Efeu, rote/blaue Tränke, versiegelte Rolle, Feder/Tinte, Schatztruhe und roter D20 sind enthalten. Zusätzlich wurden sauber separierbare Würfel-, Krone-, Beutel- und Kristallmotive aufgenommen.
- Die Ausgaben wurden auf hellem Pergament und dunklem Holz visuell geprüft. Es wurden keine Ansichten, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert.

## Asset-Paket E – Hintergrundillustrationen (geliefert)

Die sechzehn bereitgestellten Original-PNGs liegen bytegenau unter [`source-assets/paket-e/`](source-assets/paket-e/); die Dateien im Downloads-Ordner wurden nicht verändert. Die vier älteren Originale bleiben dort als Referenz erhalten. Die frühere Vierer-Collage `Vier Szenen einer mittelalterlichen Fantasiewelt-1.png` wurde ohne Skalierung an der exakten Quellteilung bei `x = 836 px` und `y = 470 px` in vier RGB-Zuschnitte geteilt; diese Zuschnitte werden nach der Paket-E-Erweiterung nicht mehr als Laufzeit-Hintergründe verwendet.

Alle dreizehn Laufzeitdateien sind echte, vollständig opake WebP-Dateien (RGB, Qualitätsstufe 0,90, Encoder-Methode 6). Die sechs zusätzlichen Varianten wurden am 2026-12-14 hashgleich aus dem vorhandenen Staging-Pfad in den autorisierten Runtime-Pfad kopiert. Es wurden keine Texte oder UI-Elemente ergänzt, keine Seitenverhältnisse verändert und keine künstlichen Hochskalierungen vorgenommen.

### Laufzeitdateien

| Laufzeitdatei | Auflösung | Dateigröße | Vorgesehener Verwendungszweck | Qualitätsstatus |
|---|---:|---:|---|---|
| `landing.webp` | 1672 × 941 px | 398.502 B (389,2 KiB) | Heller, einladender Landing-Hintergrund mit Königreich, Wasserfall und Burgtor | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `tavern.webp` | 1672 × 941 px | 354.084 B (345,8 KiB) | Warmer Tavernenhintergrund für atmosphärische öffentliche oder soziale Bereiche | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `library.webp` | 1672 × 941 px | 451.220 B (440,6 KiB) | Primärer Bibliotheks-/Abenteuerbuchhintergrund mit ruhiger Lesestimmung | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `library-alternative.webp` | 1672 × 941 px | 426.574 B (416,6 KiB) | Alternative Bibliotheksansicht mit Drachenbibliothek und Tageslicht | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `login.webp` | 1672 × 941 px | 394.606 B (385,4 KiB) | Heller Burgtor-/Ankunftshintergrund für Login und Authentifizierung | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `kingdom-night.webp` | 1672 × 941 px | 499.180 B (487,5 KiB) | Nächtlicher Burghof für immersive Spiel- und Königreichkontexte | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |
| `enchanted-forest.webp` | 1672 × 941 px | 424.966 B (415,0 KiB) | Ruhiger, heller Hintergrund für Wald-, Abenteuer- und Kapitelkontexte | Geliefert – eigenständige Illustration, WebP konvertiert und geprüft |

### Ersetzte Laufzeitgrafiken

Die neuen Einzelillustrationen ersetzen die bisherigen Collage-Ausschnitte und die älteren Einzelmotive dort, wo sie denselben Zielpfad bedienen. `kingdom-night.webp` bleibt unverändert, weil dafür keine neue Einzelgrafik geliefert wurde.

| Laufzeitdatei | Bisherige Quelle | Neue Quelle | Entscheidung |
|---|---|---|---|
| `landing.webp` | `Vier Szenen einer mittelalterlichen Fantasiewelt-1.png`, Ausschnitt oben links (836 × 470 px) | `Burgtor mit Schatzblick ins Tal-1.png` | Ersetzt: eigenständiges 1672 × 941 px Motiv, bessere Detail- und Skalierungsreserve |
| `tavern.webp` | `Vier Szenen einer mittelalterlichen Fantasiewelt-1.png`, Ausschnitt oben rechts (836 × 470 px) | `Gemütliche Fantasy-Taverne im Kerzenschein-2.png` | Ersetzt: eigenständiges 1672 × 941 px Motiv |
| `library.webp` | `Mittelalterliche Fantasy-Bibliothek bei Kerzenschein-2.png` | `Mittelalterliche Bibliothek im Sonnenlicht-5.png` | Ersetzt: eigenständige Bibliothek mit höherer Tageslicht-/Leseflächenqualität |
| `library-alternative.webp` | `Vier Szenen einer mittelalterlichen Fantasiewelt-1.png`, Ausschnitt unten links (836 × 471 px) | `Mittelalterliche Drachenbibliothek im Kerzenschein-4.png` | Ersetzt: eigenständiges 1672 × 941 px Motiv |
| `login.webp` | `Vier Szenen einer mittelalterlichen Fantasiewelt-1.png`, Ausschnitt unten rechts (836 × 471 px) | `Mittelalterliches Burgtor im Abendlicht-6.png` | Ersetzt: eigenständiges 1672 × 941 px Motiv |
| `enchanted-forest.webp` | `Verzauberte Waldlichtung mit Ruinen-4.png` | `Verzauberter Wald mit fernem Schloss-3.png` | Ersetzt: eigenständiges Motiv mit klarerer Tiefenführung und höherem Kontrast |

### Responsive Verwendung und Positionierung

Es wurden keine separaten Desktop-, Tablet- oder Smartphone-Dateien angelegt: Alle sechs neuen Quellen und die unveränderte Nachtansicht liegen bereits in 1672 × 941 px und werden ohne Verzerrung per `background-size: cover` eingesetzt. Zusätzliche responsive Rastervarianten wären für diese Phase eine unnötige Duplizierung. Die folgenden Positionen sind empfohlene CSS-Ausgangswerte und noch nicht in bestehende Styles integriert.

| Asset | Desktop (≥ 1200 px) | Tablet (768–1199 px) | Smartphone (< 768 px) |
|---|---|---|---|
| `landing.webp` | `50% 46%` | `52% 45%` | `56% 48%` |
| `tavern.webp` | `50% 50%` | `56% 48%` | `64% 46%` |
| `library.webp` | `52% 48%` | `55% 46%` | `58% 43%` |
| `library-alternative.webp` | `52% 48%` | `54% 46%` | `58% 43%` |
| `login.webp` | `50% 48%` | `50% 46%` | `50% 43%` |
| `kingdom-night.webp` | `62% 45%` | `64% 43%` | `66% 40%` |
| `enchanted-forest.webp` | `50% 44%` | `54% 43%` | `58% 40%` |

Für DM-, Player- und Table-Arbeitsflächen bleiben ruhige Pergamentflächen die bevorzugte Lesefläche; diese Illustrationen sind keine Vorgabe, intensive Arbeitsoberflächen flächig damit zu belegen. Bei der späteren Integration müssen Kontrastflächen, Lesbarkeit und komponentenspezifische Überlagerungen Vorrang vor der Motivposition haben.

### Paket-E-Prüfprotokoll

- Alle sechzehn Original-PNGs sind im Repository archiviert und bleiben im Downloads-Ordner unverändert.
- Alle sieben Ausgaben beginnen mit einer echten WebP-Signatur (`RIFF`/`WEBP`), dekodieren als RGB und behalten das jeweilige Quell-Seitenverhältnis bei.
- Die sechs neuen Laufzeitdateien wurden aus den unabhängigen 1672 × 941 px PNGs als WebP mit q=0,90 und Encoder-Methode 6 neu encodiert; dadurch sinkt die Größe von ca. 3,0–3,5 MB je PNG auf ca. 346–441 KiB je WebP.
- Die alte Collage und die ersetzten Einzelmotive bleiben ausschließlich als unveränderte Originale im Archiv; im produktiven Hintergrundordner liegen keine Collage-Zuschnitte mehr.
- Die sechs Zuordnungen und Ersetzungen wurden visuell geprüft. Es wurden keine Views, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert.

### Zusätzliche Hintergrundvarianten

Die sechs zusätzlichen Illustrationen sind als eigenständige Alternativen sowohl unter `assets/dicekeeper/backgrounds/` als auch hashgleich unter `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` vorhanden. Sie ersetzen keine vorhandene Laufzeitgrafik und werden nicht automatisch in Views, CSS oder Anwendungslogik eingebunden. Die PNG-Originale bleiben zusätzlich bytegenau unter [`source-assets/paket-e/`](source-assets/paket-e/) erhalten.

| Laufzeitdatei | Originalquelle | Motivzuordnung | Format / Auflösung | Dateigröße |
|---|---|---|---|---:|
| `enchanted-forest-v2.webp` | `Verzauberter Waldweg zur Sonnenburg-6.png` | Waldweg mit ferner Sonnenburg; zweite Waldvariante | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 499.888 B (488,2 KiB) |
| `library-cozy.webp` | `Warme mittelalterliche Drachenbibliothek-4.png` | Warme, gemütliche Drachenbibliothek | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 405.600 B (396,1 KiB) |
| `library-grand.webp` | `Magische Bibliothek im goldenen Kerzenschein-3.png` | Große, repräsentative Bibliothek im Goldlicht | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 394.892 B (385,6 KiB) |
| `tavern-daylight.webp` | `Mittelalterliche Taverne im Kerzenschein-2.png` | Alternative Tavernen-Innenansicht | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 439.594 B (429,3 KiB) |
| `login-daylight.webp` | `Mittelalterliches Burgtor im Goldlicht-5.png` | Helles Burgtor für Ankunft/Login | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 522.036 B (509,8 KiB) |
| `landing-village.webp` | `Märchenhafte Flussstadt unter der Drachenburg-1.png` | Helle Flussstadt mit Burg, Wasserfall und Marktplatz | WebP RGB, 1672 × 941 px, q=0,90, Methode 6 | 493.042 B (481,5 KiB) |

Die sechs neuen Motive sind gegenüber den vorhandenen `landing.webp`, `tavern.webp`, `library.webp`, `library-alternative.webp`, `login.webp`, `kingdom-night.webp` und `enchanted-forest.webp` eigenständige Varianten. Die technisch vorhandenen RGBA-Quellen wurden für die opaken Hintergrund-WebPs ohne Seitenverhältnisänderung als RGB encodiert; dadurch werden keine transparenten Rand-/Alpha-Artefakte in den späteren Hintergrundflächen weitergereicht.

## Asset-Paket G – Mittelalterliche Icons (geliefert)

Der bereitgestellte PNG-Grafikbogen `Mittelalterliche RPG-Icon-Sammlung auf Pergament.png` wurde unverändert unter [`source-assets/paket-g/`](source-assets/paket-g/) archiviert. Die Datei im Downloads-Ordner wurde nicht überschrieben. Der Bogen enthält 25 Motive in vier Reihen (6 / 6 / 6 / 7); die Reihenfolge wurde gemäß der verbindlichen Zuordnung übernommen.

### Laufzeitdateien und Zuordnung

Alle Pflichtdateien liegen unter `src/main/resources/META-INF/resources/assets/dicekeeper/icons/`. Jede Datei ist ein echtes WebP mit RGBA-Alphakanal und 256 × 256 px. Die Icons behalten ihre ursprünglichen Proportionen und erhalten einen einheitlichen transparenten Außenabstand.

| Reihe | Laufzeitdateien in Quellreihenfolge |
|---|---|
| 1 | `home.webp`, `combat.webp`, `shield.webp`, `book.webp`, `map.webp`, `gold.webp` |
| 2 | `group.webp`, `user.webp`, `settings.webp`, `calendar.webp`, `hourglass.webp`, `notification.webp` |
| 3 | `dice-d20.webp`, `inventory.webp`, `trophy.webp`, `achievement.webp`, `notes.webp`, `chat.webp` |
| 4 | `search.webp`, `filter.webp`, `refresh.webp`, `login.webp`, `logout.webp`, `delete.webp`, `info.webp` |

Für kompakte Darstellungen wurden zusätzlich alle 25 Motive als `64 × 64 px` unter `icons/64/` und `32 × 32 px` unter `icons/32/` ausgegeben. Die Kleinvarianten sind für illustrative, nicht-kritische Kontexte gedacht; bei häufigen oder sicherheitsrelevanten Bedienelementen bleibt ein klarer SVG-Fallback vorzusehen.

### Freistellung und Prüfprotokoll

- Die Einzelmotive wurden aus dem 1536 × 1024 px großen Originalbogen zugeschnitten; keine Quelle wurde inhaltlich verändert oder verzerrt, die Laufzeitgrößen wurden anschließend einheitlich standardisiert.
- Pergament, Seitenrahmen, Randornamente, Hintergrundreste und störende Farbränder wurden entfernt; die Alphakanäle sind vollständig transparent außerhalb der Motive und vor dem WebP-Export wurden transparente RGB-Werte neutralisiert.
- Die Exporte verwenden verlustfreie WebP-Kompression mit Encoder-Methode 6; sichtbare Braun-, Gold-, Rot- und Blautöne sowie die ursprünglichen Proportionen blieben erhalten.
- Die Ausgabe wurde auf hellem Pergament und dunklem Holz visuell geprüft. Die 32-px-Varianten wurden zusätzlich auf Silhouetten- und Motivlesbarkeit kontrolliert.
- Keine der 25 Freistellungen ist aktuell als technisch nicht sauber freistellbar markiert. Bei 32 px verlieren detailreiche Illustrationen erwartungsgemäß an Eindeutigkeit; für funktionale Bedienziele sind die folgenden SVG-Ergänzungen vorgesehen.
- Es wurden keine Views, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert. Eine Frontend-Integration ist ausdrücklich noch nicht erfolgt.

### Fehlende funktionale Icons und empfohlene SVG-Ergänzungen

Paket G deckt die verbindlich benannten Motive ab, enthält aber keinen vollständigen monochromen Funktionssatz. Für kleine, häufig verwendete oder statuskritische Ziele sollten deshalb eigenständige SVG-Symbolsätze ergänzt werden:

| SVG-Symbolsatz | Empfohlene Ergänzungen | Zielgröße |
|---|---|---:|
| `navigation-symbols.svg` | Menü, Zurück, Vor, Schließen, Chevron, Teilen, Home-Outline | 32 × 32 viewBox |
| `status-symbols.svg` | Live, Loading, Success, Warning, Error, Stale, Reconnect, Unavailable, Lock | 32 × 32 viewBox |
| `map-tool-symbols.svg` | Zoom-in, Zoom-out, Pan, Marker, Gruppe, Fog, Reset, Ebenen | 32 × 32 viewBox |
| `dice-set.svg` | d4, d6, d8, d10, d12, d20, d100 als klare Würfelsilhouetten | 64 × 64 viewBox |
| `action-symbols.svg` | Neu, Bearbeiten, Speichern, Kopieren, Upload, Download, Play, Pause, Sichtbarkeit | 32 × 32 viewBox |

Diese Ergänzungen sollen als einfache, semantisch einfärbbare SVGs ohne externe Ressourcen umgesetzt werden. Die illustrierten Paket-G-Icons bleiben für Navigation, Kapitel-, Rollen-, Inventar- und Abenteuerbuch-Kontexte verfügbar; sie ersetzen keine zugänglichen Namen, Status-Texte oder Tastatur-/Fokuszustände.

## Asset-Paket F – Drachen-Maskottchen (geliefert)

Der bereitgestellte Grafikbogen `Niedliche rote Drachensticker im Fantasy-Stil.png` wurde bytegenau unter [`source-assets/paket-f/`](source-assets/paket-f/) archiviert; die Datei im Downloads-Ordner blieb unverändert. Die acht Motive wurden in der vorgegebenen 4×2-Reihenfolge als separate WebP-Dateien ausgegeben.

### Laufzeitdateien und Zuordnung

Alle Pflichtdateien liegen hashgleich unter `assets/dicekeeper/mascot/` und `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/`. Sie verwenden ein einheitliches 512 × 512 px RGBA-Format mit transparentem Außenabstand; die ursprünglichen Proportionen wurden nicht verzerrt und die Quelle wurde nicht hochskaliert.

| Reihe | Laufzeitdateien in Quellreihenfolge |
|---|---|
| 1 | `dragon-default.webp`, `dragon-sleeping.webp`, `dragon-success.webp`, `dragon-confused.webp` |
| 2 | `dragon-reading.webp`, `dragon-error.webp`, `dragon-dice.webp`, `dragon-ai.webp` |

| Laufzeitdatei | Auflösung | Dateigröße | Transparenz / Qualitätsstatus |
|---|---:|---:|---|
| `dragon-default.webp` | 512 × 512 px | 142.302 B | RGBA; freigestellt, Rand bereinigt, hell/dunkel geprüft |
| `dragon-sleeping.webp` | 512 × 512 px | 119.418 B | RGBA; freigestellt, Rand bereinigt, hell/dunkel geprüft |
| `dragon-success.webp` | 512 × 512 px | 148.698 B | RGBA; goldene Effekte erhalten, hell/dunkel geprüft |
| `dragon-confused.webp` | 512 × 512 px | 138.826 B | RGBA; Fragezeichen-Effekt erhalten, hell/dunkel geprüft |
| `dragon-reading.webp` | 512 × 512 px | 154.874 B | RGBA; Buch- und Umhangdetails erhalten, hell/dunkel geprüft |
| `dragon-error.webp` | 512 × 512 px | 132.358 B | RGBA; freigestellt, Rand bereinigt, hell/dunkel geprüft |
| `dragon-dice.webp` | 512 × 512 px | 153.840 B | RGBA; Würfel und goldene Effekte erhalten, hell/dunkel geprüft |
| `dragon-ai.webp` | 512 × 512 px | 190.112 B | RGBA; Zauberstab, Aura und Funken erhalten, hell/dunkel geprüft |

### Freistellung und Prüfprotokoll

- Der vorhandene Alphakanal des Originalbogens wurde als verbindliche Maske verwendet; rote Schuppen, goldene Hörner, brauner Umhang, Flügel, Schwänze, Bücher, Würfel und magische Effekte blieben unverändert.
- Vollständig transparente Pixel enthalten keine farbigen RGB-Reste. Schwache Randpixel aus dem Collage-Raster wurden entfernt, ohne die sichtbaren Konturen zu beschneiden.
- Die Ausgaben sind hochwertige, verlustfreie WebP-Dateien mit Alphakanal und Encoder-Methode 6. Alle acht Dateien dekodieren als 512 × 512 px RGBA.
- Die Ergebnisse wurden auf hellem Pergament und dunklem Holz visuell geprüft. Keine Variante musste als „überarbeitungsbedürftig“ markiert werden.
- Es wurden keine externen Grafiken heruntergeladen, keine Texte ergänzt und keine Views, CSS-Regeln, Routing-, Medien- oder Anwendungslogik geändert. Eine Frontend-Integration ist ausdrücklich noch nicht erfolgt.

## Asset-Tabelle – weitere geplante Assets

| Dateiname | Dateiformat | Verwendungszweck | Speicherort | Empfohlene Auflösung | Transparenzanforderungen | Bearbeitungsstatus |
|---|---|---|---|---|---|---|
| `brass-patina.webp` | WebP, RGB | Gedämpfte Messingstruktur für ausgewählte Rahmen, Tabs und wertige Interaktionspunkte | `src/main/resources/META-INF/resources/assets/dicekeeper/textures/` | 1024 × 1024 px, nahtlos kachelbar | Opaque; keine Transparenz nötig | Geplant – noch nicht erstellt |
| `vine-divider.svg` | SVG | Wiederverwendbare handgezeichnete Trennlinie für Abschnittswechsel und Chronikseiten | `src/main/resources/META-INF/resources/assets/dicekeeper/ornaments/` | 1200 × 72 viewBox; skalierbar | Hintergrund transparent; Linien vollständig deckend | Geplant – noch nicht erstellt |
| `corner-ornament.svg` | SVG | Dezentes Eckenornament für ausgewählte Titel- und Rahmenbereiche | `src/main/resources/META-INF/resources/assets/dicekeeper/ornaments/` | 256 × 256 viewBox; skalierbar | Hintergrund transparent | Geplant – noch nicht erstellt |
| `seal-ring.svg` | SVG | Ornamentaler Ring um Wappen, Statussiegel oder wichtige Abschnittsmarken | `src/main/resources/META-INF/resources/assets/dicekeeper/ornaments/` | 320 × 320 viewBox; skalierbar | Hintergrund transparent; keine rechteckige Fläche | Geplant – noch nicht erstellt |
| `parchment-panel-frame.svg` | SVG | Wiederverwendbarer Rahmen für Inhalts-, Formular- und Review-Bereiche | `src/main/resources/META-INF/resources/assets/dicekeeper/frames/` | 1600 × 1000 viewBox; für 9-Slice-/Hintergrundnutzung vorbereitet | Außenbereich transparent; Innenfläche darf nicht ungewollt abdunkeln | Geplant – noch nicht erstellt |
| `portrait-frame.svg` | SVG | Rahmen für Charakter-, Avatar- und Rollenportraits | `src/main/resources/META-INF/resources/assets/dicekeeper/frames/` | 360 × 440 viewBox | Portraitöffnung transparent; Rahmen deckend | Geplant – noch nicht erstellt |
| `map-frame.svg` | SVG | Dekorativer, aber platzsparender Rahmen für Kartenansichten in DM-, Player- und Table-Projektion | `src/main/resources/META-INF/resources/assets/dicekeeper/frames/` | 1920 × 1080 viewBox | Kartenöffnung transparent; keine Überdeckung interaktiver Kartenbereiche | Geplant – noch nicht erstellt |
| `dialog-frame.svg` | SVG | Rahmenvariante für Dialoge, Bestätigungen und zeremonielle Review-Schritte | `src/main/resources/META-INF/resources/assets/dicekeeper/frames/` | 1200 × 800 viewBox | Außenbereich transparent; Schatten/Glows nicht als notwendige Leseträger | Geplant – noch nicht erstellt |
| `dicekeeper-crest.svg` | SVG | Zentrales Dicekeeper-Wappen für Marke, Landing und offizielle Zustände | `src/main/resources/META-INF/resources/assets/dicekeeper/heraldry/` | 512 × 512 viewBox | Hintergrund transparent; klare Silhouette für helle und dunkle Kontexte | Geplant – noch nicht erstellt |
| `dm-shield.svg` | SVG | Rollenheraldik für DM-/GM-Kontext, ohne Berechtigungen clientseitig neu zu definieren | `src/main/resources/META-INF/resources/assets/dicekeeper/heraldry/` | 256 × 256 viewBox | Hintergrund transparent | Geplant – noch nicht erstellt |
| `player-shield.svg` | SVG | Rollenheraldik für Player-Kontext | `src/main/resources/META-INF/resources/assets/dicekeeper/heraldry/` | 256 × 256 viewBox | Hintergrund transparent | Geplant – noch nicht erstellt |
| `table-shield.svg` | SVG | Rollenheraldik für die read-only Table-Projektion | `src/main/resources/META-INF/resources/assets/dicekeeper/heraldry/` | 256 × 256 viewBox | Hintergrund transparent | Geplant – noch nicht erstellt |
| `hanging-banner.svg` | SVG | Situativer Banner für Landing, Kampagnenkopf oder wichtige Kapitelübergänge | `src/main/resources/META-INF/resources/assets/dicekeeper/decorations/` | 1200 × 320 viewBox | Hintergrund transparent; Text wird nicht in die Grafik eingebrannt | Geplant – noch nicht erstellt |
| `wax-seal.svg` | SVG | Sparsam eingesetztes Siegel für bestätigende/offizielle Aktionen und ausgewählte Zustände | `src/main/resources/META-INF/resources/assets/dicekeeper/decorations/` | 256 × 256 viewBox | Hintergrund transparent | Geplant – noch nicht erstellt |
| `compass-rose.svg` | SVG | Dekorative Orientierungshilfe für Karten-/Abenteuerbuch-Kontexte, nicht als einzige Navigation | `src/main/resources/META-INF/resources/assets/dicekeeper/decorations/` | 512 × 512 viewBox | Hintergrund transparent; feine Linien müssen bei 24–32 px geprüft werden | Geplant – noch nicht erstellt |
| `landing-hero.webp` | WebP, RGB | Atmosphärischer Hintergrund für die öffentliche Landing-Seite gemäß Abenteuerbuch-/Drachenreich-Gewichtung | `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` | 2400 × 1400 px, 16:9-nah | Opaque; ausreichend ruhige Kontrastzone für Titel und CTA | Geplant – noch nicht erstellt |
| `auth-parchment.webp` | WebP, RGB | Heller, ruhiger Hintergrund für Login und Authentifizierungszustände | `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` | 1920 × 1200 px | Opaque; keine wichtigen Motive hinter Formular- und Fehlermeldungsflächen | Geplant – noch nicht erstellt |
| `dashboard-parchment.webp` | WebP, RGB | Verwaltungs-/Kampagnenhintergrund für Dashboard, Kampagnenlisten und Profilbereiche | `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` | 1920 × 1200 px | Opaque; niedriger Detailgrad unter Text und Cards | Geplant – noch nicht erstellt |
| `game-table.webp` | WebP, RGB | Atmosphärische Grundfläche für DM-, Player- und Table-Spielansichten | `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` | 2560 × 1440 px | Opaque; zentrale UI-/Kartenflächen müssen kontrastreich darüber liegen können | Geplant – noch nicht erstellt |
| `fog-vignette.webp` | WebP, RGBA | Optionale visuelle Kante für Karten-/Fog-of-War-Präsentation, ohne Zustandslogik zu ersetzen | `src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/` | 2048 × 2048 px | Alpha erforderlich; keine undurchsichtige Vollfläche | Geplant – noch nicht erstellt |
| `dicekeeper-dragon-full.webp` | WebP, RGBA | Freigestellte Ganzkörper-Mascot für Landing, Guide und ausgewählte leere/erklärende Zustände | `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/` | 1200 × 1200 px | Alpha erforderlich; sauberer Rand ohne rechteckigen Hintergrund | Geplant – noch nicht erstellt |
| `dicekeeper-dragon-guide.webp` | WebP, RGBA | Kleinere, ruhigere Begleitfigur für Hinweise, Onboarding und kontextbezogene Hilfe | `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/` | 800 × 1000 px | Alpha erforderlich; darf Text und Aktionen nicht überdecken | Geplant – noch nicht erstellt |
| `dicekeeper-dragon-mark.svg` | SVG | Kompakte, skalierbare Drachenmarke für Header-/Siegel-Kontexte | `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/` | 256 × 256 viewBox | Hintergrund transparent; klare Form bei 24–40 px | Geplant – noch nicht erstellt |
| `dice-set.svg` | SVG-Symbolsatz | Einheitliche Würfelsymbole für d4, d6, d8, d10, d12, d20 und d100; ersetzt in dieser Phase keine bestehende Logik | `src/main/resources/META-INF/resources/assets/dicekeeper/icons/` | 64 × 64 viewBox je Symbol | Hintergrund transparent; Symbol muss monochrom bzw. semantisch einfärbbar sein | Geplant – noch nicht erstellt |
| `navigation-symbols.svg` | SVG-Symbolsatz | Header-, Menü-, Zurück-, Schließen- und Abschnittssymbole | `src/main/resources/META-INF/resources/assets/dicekeeper/icons/` | 32 × 32 viewBox je Symbol | Hintergrund transparent; sichtbarer Fokus-/Kontrastzustand bleibt Aufgabe der UI | Geplant – noch nicht erstellt |
| `status-symbols.svg` | SVG-Symbolsatz | Ergänzende Symbole für Live, Loading, Success, Warning, Error, Stale und Recovery | `src/main/resources/META-INF/resources/assets/dicekeeper/icons/` | 32 × 32 viewBox je Symbol | Hintergrund transparent; Status darf nie ausschließlich über Farbe vermittelt werden | Geplant – noch nicht erstellt |
| `map-tool-symbols.svg` | SVG-Symbolsatz | Kartenwerkzeuge wie Zoom, Pan, Marker, Gruppe, Fog und Reset | `src/main/resources/META-INF/resources/assets/dicekeeper/icons/` | 32 × 32 viewBox je Symbol | Hintergrund transparent; read-only/disabled-Zustände benötigen ausreichenden Kontrast | Geplant – noch nicht erstellt |

## Mockup-Abgleich

Die freigegebenen Mockups liegen aktuell unter `docs/redesign/mockup/` (Singular):

- `01-landing-page.png` → `landing-hero.webp`, `dicekeeper-crest.svg`, `dicekeeper-dragon-full.webp`, Banner/Ornamente
- `02-dashboard.png` → `dashboard-parchment.webp`, `parchment-panel-frame.svg`, `navigation-symbols.svg`
- `03-adventur-management.png` → `parchment-panel-frame.svg`, `portrait-frame.svg`, `hanging-banner.svg`, `wax-seal.svg`
- `04-dungeon-master.png` → `game-table.webp`, `map-frame.svg`, `map-tool-symbols.svg`, `dm-shield.svg`
- `05-player-view.png` → `game-table.webp`, `portrait-frame.svg`, `dice-set.svg`, `player-shield.svg`
- `06-shared-game-view.png` → `game-table.webp`, `map-frame.svg`, `status-symbols.svg`, `table-shield.svg`
- `07-login.png` → `auth-parchment.webp`, `dicekeeper-crest.svg`, `dialog-frame.svg`

Die Mockups sind Referenzen für Komposition und Priorisierung, nicht fertige Einzelgrafiken für den Produktpfad. Ihre vorhandenen PNG-Dateien bleiben unter `docs/redesign/mockup/` und werden nicht als Laufzeit-Assets kopiert.

## Liefer- und Prüfregeln

1. Asset-Dateien werden separat erstellt und anschließend in den jeweils angegebenen Zielordner eingestellt.
2. Keine externe Grafik wird automatisch heruntergeladen oder als final angenommen.
3. Transparente Assets werden auf hellem Pergament, dunklem Holz und in der barriereärmeren Farbvariante geprüft.
4. Rastergrafiken benötigen einen sauberen Rand, eine ausreichende Retinauflösung und eine kontrollierte Dateigröße; Text wird nicht in dekorative Rastergrafiken eingebrannt.
5. SVGs benötigen eine begrenzte, nachvollziehbare Farbpalette, eine passende `viewBox` und dürfen keine externen Ressourcen referenzieren.
6. Asset-Integration in CSS/Views erfolgt erst in einer späteren Redesign-Phase. Dieses Manifest ändert keine bestehende Anwendung.

## Referenzen

- [`DESIGN_VISION.md`](DESIGN_VISION.md) – Material-, Illustrations-, Ornament- und Accessibility-Leitplanken
- [`FRONTEND_AUDIT.md`](FRONTEND_AUDIT.md) – tatsächlicher statischer Frontend-Auslieferungspfad und technische Erhaltungsanforderungen
- [`COMPONENT_INVENTORY.md`](COMPONENT_INVENTORY.md) – Header, Live-Status, Map Canvas, Würfel- und Medienverträge
- [`CURRENT_DESIGN.md`](CURRENT_DESIGN.md) – vorhandene Legacy-Bildpfade und visuelle Ausgangslage
- [`openspec/specs/media-assets/spec.md`](../../openspec/specs/media-assets/spec.md) – autorisierte Runtime-Medien und Fallback-Regeln
- `docs/redesign/mockup/` – freigegebene Mockup-Referenzen
