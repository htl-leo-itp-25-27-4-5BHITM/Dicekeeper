# Dicekeeper – Animation Guidelines

## Zweck

Bewegung erzählt Zustandswechsel und gibt Feedback. Sie ist nie notwendig, um Inhalt, Status oder Bedienbarkeit zu verstehen. Die Animation bleibt im DM-Cockpit und in der Dungeon-Master-Ansicht bewusst ruhig, damit hohe Informationsdichte und Live-Zustand scanbar bleiben.

## Verbindliche Dauern

| Interaktion | Dauer | Richtlinie |
|---|---:|---|
| Button-Hover/Press | `180ms` | nur kleine Farb-, Rahmen- oder Positionsänderung |
| Karten-Hover | `200ms` | minimale Erhöhung/Schattierung, kein Layout-Sprung |
| Navigation/Drawer/Tab | `150ms` | kurzer, klarer Richtungswechsel |
| Dialog | `250ms` | Backdrop und Dialog gemeinsam, Fokus erst im offenen Zustand |
| Buch umblättern | `450ms` | Seite bleibt als Inhalt verständlich; keine Interaktion während des Wechsels verschlucken |
| Wachssiegel öffnen | `600ms` | zeremonieller, einmaliger Übergang; Aktionstext bleibt sichtbar |
| Würfelanimation | `800ms` | Ergebnis nach Abschluss eindeutig ankündigen; keine endlose Zufallsbewegung |
| Erfolgseffekt | `600ms` | einmaliger, dezenter Abschlussimpuls |
| Drachen-Atembewegung | `3000ms` | langsame, geringe Amplitude; rein dekorativ |

## Atmosphärische Bewegung

Kerzen- und Laternenflackern sind sehr kleine Helligkeits- oder Opazitätsänderungen ohne Layoutbewegung. Sie werden nicht auf jede Fläche gelegt, dürfen keine Texte flimmern lassen und werden pausiert, wenn das Element nicht sichtbar ist. Es gibt keinen dauerhaften Glow als Statusersatz.

## Bewegungsregeln nach Kontext

- Landing und Login dürfen eine ruhige Ankunftsbewegung nutzen.
- Kampagnen-, Formular- und Review-Flows nutzen Bewegung nur bei Schritt-, Dialog- oder Abschlusswechseln.
- DM-/GM-Workspace animiert keine kompletten Panels bei jedem Live-Event. Dragging, Resize und Docking reagieren direkt und ohne dekorative Verzögerung.
- Player erhält kurze, lokalisierte Rückmeldungen für Turn, HP, Vote und Würfelergebnis.
- Table zeigt nur für gemeinsam relevante Änderungen kurze, eindeutige Übergänge.

## `prefers-reduced-motion`

Bei `prefers-reduced-motion: reduce` gilt:

- Hover-, Card-, Drawer-, Dialog- und Seitenbewegungen werden auf unmittelbare Zustandswechsel oder sehr kurze Opazitätswechsel reduziert.
- Würfel, Siegel, Buchseite, Erfolgseffekt und Drachenatem zeigen eine statische Endfassung; Ergebnis und Status werden sofort textlich angekündigt.
- Flackern, Pulse, Bounce, Rotationen und kontinuierliche Parallax-Bewegung entfallen.
- Ein Fokuswechsel und eine Live-Recovery-Meldung bleiben sichtbar; Reduced Motion darf keine Information entfernen.

## Barrierefreiheit und Eingabe

Animation darf Fokus nicht verschieben, Kontrast nicht unterschreiten, keine Tastaturaktion blockieren und keinen Timeout ohne erreichbare Alternative erzwingen. Dialoge geben Fokus zurück. Toasts lassen eine laufende Fehlernachricht lange genug lesbar und bieten bei Retry einen Fokuszugang.

## Performance

- Bevorzugt `transform` und `opacity`; keine wiederholten Layout-Neuberechnungen während Hover oder Live-Events.
- Keine großen Hintergrundbilder pro Frame bewegen.
- Animierte Effekte werden auf `visibility`/Viewport begrenzt und bei Hidden Tabs pausiert.
- Karten-Canvas und SSE-Updates dürfen nicht durch UI-Animation entkoppelt oder verzögert werden.
- Asset-Animation wird nicht aus großen Einzelbildern abgeleitet, solange kein freigegebenes Sprite-/Vector-Asset vorliegt.

