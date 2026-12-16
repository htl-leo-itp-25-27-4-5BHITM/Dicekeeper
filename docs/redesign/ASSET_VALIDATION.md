# Dicekeeper – Asset Validation

## Prüfzweck und Stand

Technische Bestandsprüfung der Asset-Pakete A–G, Stand 16. Dezember 2026. Geprüft wurden Repository-Dateien, die archivierten Quellen unter `docs/redesign/source-assets/`, die statischen Laufzeitdateien unter `src/main/resources/META-INF/resources/assets/dicekeeper/` und das zusätzliche Staging-Verzeichnis `assets/dicekeeper/`.

Die Prüfung umfasst:

- Vollständigkeit der erwarteten Paketquellen und abgeleiteten Laufzeitdateien;
- Dekodierbarkeit, tatsächliches Containerformat und Farbraum/Alpha-Modus;
- Pixelmaß und Dateigröße;
- Transparenz und mögliche Rand-/Halo-Risiken;
- vorgesehene Verwendbarkeit in Mockups und bestehender Frontend-Architektur.

Die Prüfung verändert keine Bild- oder Anwendungsdateien. `.gitkeep`-Dateien wurden nicht als Assets gezählt.

Der ergänzende Runtime-Audit vom 16. Dezember 2026 meldet 154 WebP-Dateien im autorisierten Runtime-Pfad. Alle Dateien besitzen einen gültigen `RIFF`-/`WEBP`-Header; es wurden keine Header-Fehler gefunden. Die 14 vorhandenen E-/F-Staging-Dateien sind byte- bzw. SHA-256-hashgleich zu ihren Runtime-Gegenstücken. Die 14 verbindlichen Redesign-Dokumente sind vorhanden.

## Laufzeitpfad und Architektur

Der autorisierte statische Frontend-Pfad ist:

```text
src/main/resources/META-INF/resources/assets/dicekeeper/
```

Das Repository enthält zusätzlich:

```text
assets/dicekeeper/
```

Dieser zweite Pfad bleibt ein Staging-/Bereitstellungsort. Die zuvor nur dort liegenden Paket-E- und Paket-F-Dateien wurden am 2026-12-14 kollisionsfrei und hashgleich in den autorisierten Runtime-Pfad kopiert; das Staging bleibt als Quelle erhalten.

## Zusammenfassung A–G

| Paket | Quellen archiviert | Laufzeit-/Staging-Bestand | Technischer Befund | Verwendbarkeit | Status |
|---|---:|---:|---|---|---|
| A Texturen | `0/8` im Source-Archiv; 8 Runtime-Dateien | 8 Runtime | echtes WebP, RGB, 1254 × 1254 px, opak, ca. 415–802 KiB | als gerichtete Flächen; nicht pauschal nahtlos kacheln | **Teilweise: Source-Archiv fehlt** |
| B Ornamente/Rahmen | `8/8` | 16 Runtime | echtes WebP, RGBA; Hauptmotive plus Ecken/Kanten, ca. 9 KiB–1,3 MiB | geeignet; variable Panels über Nine-Slice-Teile | **Bestanden mit Nutzungsauflage** |
| C Heraldik | `6/6` | 12 Runtime | echtes WebP, RGBA; Hauptmotive plus kleine Varianten, ca. 19–433 KiB | geeignet als dekorative Marken-/Rollenheraldik | **Bestanden** |
| D Dekorative Grafiken | `2/2` | 16 Runtime | echtes WebP, RGBA, ca. 158–380 px Kantenmaß, ca. 11–44 KiB | geeignet für Kontext/Deko, nicht als vollständiger Funktions-Icon-Satz | **Bestanden** |
| E Hintergründe | `16/16` | 13 Runtime, zusätzlich 6 Staging-Quellen | Runtime WebP RGB, 1672 × 941 px, opak, ca. 346–510 KiB | geeignet als `cover`/Einzelfläche, nicht als Lesefläche ohne Overlay | **Bestanden mit Variantenauflage** |
| F Maskottchen | `1/1` | 8 Runtime, zusätzlich 8 Staging-Quellen | WebP RGBA, 512 × 512 px, freigestellt, ca. 119–190 KiB | für autorisierten Runtime-Pfad geeignet | **Bestanden** |
| G Icons | `1/1` | 25 × 256 px, 25 × 64 px, 25 × 32 px | echtes WebP, RGBA, alle 75 Dateien dekodierbar | illustrativ geeignet; 32 px nicht für kritische Controls ohne SVG-Fallback | **Bestanden mit Ergänzungsbedarf** |

## Paketdetails

### Paket A – Texturen

Die acht Runtime-Dateien `parchment-light`, `parchment-aged`, `parchment-dark`, `parchment-texture`, `oak-wood`, `dark-wood`, `leather-red` und `leather-brown` sind echte RGB-WebP-Dateien mit 1254 × 1254 px und ohne Alpha-Kanal. Die Außenkanten sind bei mehreren Holz-, Leder- und gealterten Pergamentmotiven nicht mathematisch nahtlos. Sie dürfen deshalb als `cover`, gerichtete Fläche oder kontrollierte Einzelfläche eingesetzt werden, nicht automatisch als wiederholte Vollflächen.

Die acht behaupteten Originale sind nicht unter `docs/redesign/source-assets/paket-a/` archiviert. Das ist eine Lieferlücke und muss vor einer verlustfreien Nachbearbeitung geklärt werden.

### Paket B – Ornamente und Rahmen

Alle acht Quellen liegen mit `.webp`-Endung, aber PNG-Signatur, vor. Die 16 Laufzeitdateien sind echte WebP/RGBA-Dateien. Die vier Panel- und vier Dialog-Ecken sowie horizontale/vertikale Kanten sind vorhanden. `panel-frame.webp`, `dialog-frame.webp`, `title-frame-red.webp` und `portrait-frame.webp` werden nicht unkontrolliert gestreckt; die Motive behalten Proportion und Öffnung. Transparente Bereiche sind für Dekoration vorgesehen und dürfen keine Interaktion blockieren.

### Paket C – Heraldik

Alle sechs Quellen sind archiviert, auch wenn ihre ursprüngliche Dateiendung technisch irreführend war. Die zwölf Runtime-Dateien dekodieren als WebP/RGBA. Die großen Banner, Wappen und Siegel sowie die sechs kleinen Navigation-, Character- und Statusvarianten sind vorhanden. Sichtbare Beschriftungen müssen weiterhin HTML/Text bleiben.

### Paket D – Dekorative Einzelgrafiken

Die zwei PNG-Bögen sind archiviert; 16 freigestellte Runtime-Motive sind vorhanden und als WebP/RGBA dekodierbar. Der Bestand deckt Bücher, Lichtquellen, Efeu, Tränke, Rollen, Feder/Tinte, Schatztruhe, Würfel, Krone, Beutel und Kristalle ab. Die Motive sind nicht automatisch semantische Bedienelemente und ersetzen keine zugänglichen Icons.

### Paket E – Hintergrundillustrationen

Alle 16 Original-PNGs sind archiviert. Die sieben primären Hintergründe (`landing`, `tavern`, `library`, `library-alternative`, `login`, `kingdom-night`, `enchanted-forest`) und die sechs zusätzlichen Varianten `enchanted-forest-v2`, `library-cozy`, `library-grand`, `tavern-daylight`, `login-daylight` und `landing-village` liegen nun im Runtime-Pfad; die Staging-Kopien bleiben unverändert erhalten.

Alle Hintergründe brauchen eine ruhige Kontrastzone bzw. ein separates Pergament-/Panel-Overlay. Ein Hintergrund ersetzt keine Lesefläche.

### Paket F – Drachen-Maskottchen

Die Quelle ist archiviert. Alle acht erwarteten Varianten liegen 512 × 512 px, RGBA und mit transparentem Außenbereich im Runtime-Pfad `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/`; die identischen Staging-Kopien wurden nicht entfernt.

### Paket G – Icons

Die Quelle ist archiviert. Alle 25 Motive sind in den drei vorgesehenen Größen vorhanden: 256 px für illustrative Nutzung, 64 px für kompakte Navigation/Kapitel und 32 px für nicht kritische kleine Kontexte. Alle 75 Dateien sind WebP/RGBA und technisch dekodierbar. Für Menü, Status, Map-Werkzeuge, Würfel und häufige Aktionen fehlen weiterhin die im Manifest vorgeschlagenen semantischen SVG-Symbolsätze. Diese Lücke betrifft besonders 32-px- und statuskritische Bedienelemente.

## Mockup-Zuordnung

| Mockup | Primäre Assetgruppen |
|---|---|
| `01-landing-page.png` | Paket E Hintergrund, C Heraldik, F Maskottchen, B Ornamente |
| `02-dashboard.png` | Paket A Texturen, B Panelrahmen, G Navigation/Illustration |
| `03-adventur-management.png` | A/B, C Heraldik, D Kontextgrafiken |
| `04-dungeon-master.png` | A Holz/Pergament, B Rahmen, G Map-Icons, C Rollenheraldik |
| `05-player-view.png` | A Spieltisch, B Portraitrahmen, C Wappen, D Würfel, G Icons |
| `06-shared-game-view.png` | A ruhige Fläche, B Map-/Panelrahmen, C Statusheraldik, G Statussymbole |
| `07-login.png` | Paket E Login-Hintergrund, B Dialograhmen, C/F Marke/Begleitung |

Die Mockups bestimmen Komposition und Priorität. Sie sind keine Runtime-Dateien und leiten keine neuen Spielfunktionen ab.

## Übergabepunkte für Phase 5

1. Originalquellen von Paket A im Source-Archiv nachreichen oder die fehlende Archivierung bewusst als abgeschlossen markieren.
2. Paket F liegt nun hashgleich im statischen Runtime-Pfad; die Staging-Quelle bleibt erhalten.
3. Die sechs Paket-E-Varianten liegen nun ebenfalls hashgleich im Runtime-Pfad; ihre Verwendung bleibt eine View-/Designentscheidung.
4. SVG-Symbolsätze für Navigation, Status/Recovery, Map-Tools, Würfel und Aktionen spezifizieren; keine funktionalen WebP-Illustrationen als alleinige Ersatzlösung verwenden.
5. Vor Integration Kontrast, Fokus, `alt`/`aria-hidden`, `pointer-events`, mobile Crops und reale Overlay-Lesbarkeit mit den freigegebenen Mockups prüfen.

## Ergebnis

Die technischen Laufzeitdateien in B, C, D, F und G sowie alle 13 E-Hintergründe sind vollständig dekodierbar und grundsätzlich verwendbar. Der ergänzende Header-/Hash-Audit bestätigt den gesamten aktuellen Runtime-Bestand. A ist wegen der fehlenden Originalarchivierung nur eingeschränkt nachvollziehbar. Offen bleiben die fehlenden semantischen SVG-Symbolsätze, die fehlende Paket-A-Source-Archivierung und der vollständige Mockup-/Overlay-Abgleich in der laufenden View-Abnahme. Die Asset-Kopie wurde hashgleich und ohne Überschreibung vorhandener Dateien durchgeführt; Views und Spiellogik wurden nicht verändert.

