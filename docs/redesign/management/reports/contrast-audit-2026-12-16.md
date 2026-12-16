# Dicekeeper – Kontrast- und Accessibility-Nachtrag

Stand: 2026-12-16

## Durchgeführte Prüfungen

- 13/13 repräsentative Routen bestehen den DOM-/Semantik-Audit und den nativen Chromium-AX-Tree-Audit.
- Sichtbare interaktive Elemente, Formularfelder, Bildalternativen, Dialognamen und `main`-Landmarks sind ohne Befund.
- Keyboard-/Fokusverträge einschließlich Dialog-Fokusfalle, Escape-Rückgabe, Tab-Navigation und Map-Crop-Tastatursteuerung sind durch Unit-/Browser-Tests abgedeckt.
- Reduced-Motion-Regeln sind in Anwendung und Keycloak-Theme vorhanden und durch Contract-/Source-Tests abgesichert.
- Ein lokaler Chromium-Smoke mit `prefers-reduced-motion: reduce` bestätigt für Landing-Hero und Featurekarten `animation-duration` und `transition-duration` von `0.01ms`.
- Die sieben freigegebenen Design-Token-Paare wurden nach WCAG-Luminanzformel gegen ihre vorgesehenen Flächen berechnet.

## Token-Kontrast

| Kombination | Verhältnis | Bewertung |
|---|---:|---|
| Dark Ink auf Light Parchment | 13,41:1 | AA/AAA für normalen Text |
| Light Parchment auf Dark Leather | 12,42:1 | AA/AAA für normalen Text |
| Light Parchment auf Oak Wood | 6,36:1 | AA/AAA für normalen Text |
| Dark Ink auf Royal Gold | 6,89:1 | AA/AAA für normalen Text |
| Dark Ink auf Aged Parchment | 8,09:1 | AA/AAA für normalen Text |
| Light Parchment auf Dragon Red | 8,71:1 | AA/AAA für normalen Text |
| Dark Ink auf Antique Brass | 3,91:1 | nur für Kanten/Ornamente; nicht als Fließtextfarbe freigeben |

## Grenzen

Die Berechnung prüft deklarierte Kernfarben und nicht jedes Pixel einer Bild-, Verlauf- oder halbtransparenten Overlay-Fläche. Ein echter Screenreader-Lauf, ein axe-Lauf und eine vollständige Kontrastprüfung der bild-/overlaybasierten Laufzeitflächen bleiben deshalb offen. Q3 bleibt `REVIEW`.
