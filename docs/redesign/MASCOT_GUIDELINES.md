# Dicekeeper – Mascot Guidelines

## Rolle des Maskottchens

Der Dicekeeper-Drache ist ein wiederkehrender Begleiter und Markenanker, kein universeller Fehler- oder Ladeindikator. Er verstärkt Ankunft, Erklärung, Erfolg und Spielstimmung. Er ersetzt niemals einen Status, eine Fehlermeldung, ein Label oder eine Aktion.

## Vorhandene Varianten

Die freigestellten Varianten aus Paket F sind fachlich zugeordnet:

| Asset | Primärer Einsatz | Nicht verwenden als |
|---|---|---|
| `dragon-default.webp` | neutrale Marke, Landing, Header-/Guide-Begleitung | alleinige Navigation |
| `dragon-sleeping.webp` | ruhiger Empty State, Pause, nicht aktive Fläche | Live-Fehler ohne Text |
| `dragon-success.webp` | abgeschlossene Aktion, Erfolg | dauerhafter Status für „aktuell“ |
| `dragon-confused.webp` | verständliche Empty-/Hilfesituation | Validierungsfehler ohne Erklärung |
| `dragon-reading.webp` | Guide, Dokumentation, Abenteuerbuch-Hinweis | dichtes DM-Cockpit |
| `dragon-error.webp` | Fehlerillustration neben konkreter Erklärung und Retry | einziger Fehlerkanal |
| `dragon-dice.webp` | Würfelkontext, Würfelergebnis, spielerische Aktion | Würfel-Button ohne Text/Name |
| `dragon-ai.webp` | nur vorhandener, klar abgegrenzter AI-/Dev-Kontext | Versprechen einer nicht implementierten Produktfunktion |

Alle Varianten sind laut technischer Bestandsprüfung als 512 × 512 px RGBA-WebP im Staging- und im statischen Laufzeitpfad `src/main/resources/META-INF/resources/assets/dicekeeper/mascot/` vorhanden. Die Runtime-Kopien sind hashgleich; siehe [`ASSET_VALIDATION.md`](ASSET_VALIDATION.md).

## Platzierung und Skalierung

- Der Drache erhält eine klare visuelle Ruhezone und überdeckt keine Aktion, Fehlermeldung, Tabelle, Karte oder Fokusfläche.
- Auf Landing/Guide darf er prominent erscheinen; in Kampagnen-, Formular- und Spielansichten bleibt er sekundär.
- In DM-/GM-Ansichten ist er höchstens als kleine Kontextmarke oder in einem Empty State sichtbar.
- Mobile Größen werden reduziert, bevor Inhalt oder Touchziel verkleinert werden.
- Freistellung, Proportion und transparenter Rand bleiben erhalten; keine nichtproportionale Dehnung.
- Der Drache wird nicht automatisch in jeden Empty State und nicht in jeden Toast eingefügt.

## Semantik und Accessibility

Dekorative Nutzung bekommt leeres `alt` oder `aria-hidden="true"` und `pointer-events: none`. Informative Nutzung erhält einen kurzen, kontextbezogenen Alternativtext, der nicht den sichtbaren Status dupliziert. Der sichtbare Text erklärt weiterhin Ursache und nächste Aktion.

Drache, Farbe und Bewegung sind nie die einzige Information. Bei Fehler, Recovery, Reviewstatus, HP, Turn, Vote und Zugriff bleiben Text und semantische Struktur autoritativ.

## Bewegung

Die Atembewegung nutzt maximal `3000ms`, geringe Amplitude und keine Layoutänderung. Sie ist rein dekorativ und wird bei `prefers-reduced-motion: reduce` statisch. Success-, Dice- und Error-Varianten wechseln nur durch einen fachlich ausgelösten Zustand, nicht durch dauerhafte Animation.

## Marken- und Stilgrenzen

- Einheitlicher handgezeichneter Fantasy-Stil; keine fremden Cartoon-, Neon- oder fotorealistischen Varianten.
- Keine eingebrannten UI-Texte in Rastergrafiken.
- Keine Verwendung als Berechtigungs- oder Rollenbeweis; Rollen bleiben über Daten und Labels definiert.
- Keine neue Spielfunktion aus einer Maskottchenpose ableiten.

