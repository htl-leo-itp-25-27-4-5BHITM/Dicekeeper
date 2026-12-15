# Dicekeeper – Design Tokens

## Tokenregeln

Die Tokens sind die spätere Single Source of Truth für die Implementierung. Direkte Farb-, Abstands-, Radius- und Bewegungswerte in View-Markup oder Inline-Styles sind zu vermeiden. Die Werte unten sind verbindlich; zusätzliche Werte müssen auf einen dokumentierten offenen Punkt zurückgeführt werden.

## Farbpalette

| Token | Wert | Rolle |
|---|---|---|
| `--dk-color-light-parchment` | `#FFF3D9` | primäre helle Lesefläche, Text auf dunklen Flächen |
| `--dk-color-royal-parchment` | `#F5E1B7` | Panels, Formulare, ruhige Sekundärfläche |
| `--dk-color-aged-parchment` | `#DDBB82` | Kapitel, Fokusfläche, gealterte Akzentfläche |
| `--dk-color-honey-wood` | `#B1804A` | Holz-/Messingübergang, unterstützende Oberfläche |
| `--dk-color-oak-wood` | `#79502D` | Navigation, Spieltisch, dunklere Holzfläche |
| `--dk-color-dark-leather` | `#422719` | Header, Dialograhmen, primäre dunkle Fläche |
| `--dk-color-royal-gold` | `#D9AA49` | primäre Aktion, aktiver Tab, Fokusakzent |
| `--dk-color-antique-brass` | `#A67C38` | sekundäre Metallkante, Ornament, abgeschwächter Akzent |
| `--dk-color-dragon-red` | `#841F19` | Danger, Siegel, offizielle Bestätigung, gezielte Hervorhebung |
| `--dk-color-forest-green` | `#53633B` | Erfolg, aktuell, positive Live-Antwort |
| `--dk-color-royal-blue` | `#48657A` | Information, alternative Rolle, neutrale Live-Hilfe |
| `--dk-color-dark-ink` | `#382319` | Standardtext, Überschrift, Icon und Rahmen auf hellen Flächen |

Semantische Aliase:

| Semantik | Alias | Verwendung |
|---|---|---|
| Hintergrund | `--dk-surface-page` | `Light Parchment` |
| Panel | `--dk-surface-panel` | `Royal Parchment` |
| Kapitel | `--dk-surface-chapter` | `Aged Parchment` |
| Navigation | `--dk-surface-navigation` | `Dark Leather` oder `Oak Wood` nach Kontext |
| Text | `--dk-text-primary` | `Dark Ink` auf hellen Flächen, `Light Parchment` auf dunklen Flächen |
| Primäraktion | `--dk-action-primary` | `Royal Gold` mit `Dark Ink`-Beschriftung |
| Sekundäraktion | `--dk-action-secondary` | `Oak Wood`/`Dark Leather` mit `Light Parchment`-Beschriftung |
| Erfolg | `--dk-status-success` | `Forest Green` plus Text/Icon |
| Information | `--dk-status-info` | `Royal Blue` plus Text/Icon |
| Gefahr | `--dk-status-danger` | `Dragon Red` plus Bestätigungstext |
| Warnung | `--dk-status-warning` | `Antique Brass` als Kante/Icon; Beschriftung in `Dark Ink` auf `Royal Gold` oder heller Fläche |

### Kontrastleitplanken

Die Palette wird nicht beliebig kombiniert. Rechnerisch geprüfte, sichere Basiskombinationen sind: `Dark Ink` auf `Light Parchment` 13,41:1, `Dark Ink` auf `Royal Parchment` 11,48:1, `Light Parchment` auf `Dark Leather` 12,42:1, `Light Parchment` auf `Oak Wood` 6,36:1, `Light Parchment` auf `Dragon Red` 8,71:1, `Light Parchment` auf `Forest Green` 5,93:1 und `Light Parchment` auf `Royal Blue` 5,58:1.

`Antique Brass` auf `Light Parchment` erreicht nur 3,43:1 und ist daher kein Standard-Fließtext. `Dark Ink` auf `Honey Wood` erreicht 4,26:1 und bleibt für große oder robuste UI-Beschriftung. Jede spätere Kombination wird im konkreten Zustand erneut geprüft.

## Typografie

| Token | Familie | Rolle | Leitplanke |
|---|---|---|---|
| `--dk-font-display` | `Cinzel Decorative` | Logo, besondere Titel | kurz, nicht für Bedien- oder Fehlertexte |
| `--dk-font-heading` | `Almendra` | H1–H3, Panel- und Kapitelüberschriften | darf charaktervoll sein, muss umbrechen können |
| `--dk-font-body` | `Alegreya` | Fließtext, Navigation, Formulare, Tabellen, Status | Standard für Bedienbarkeit und Lesbarkeit |

| Token | Zielgröße | Verwendung |
|---|---:|---|
| `--dk-type-display` | `clamp(2rem, 5vw, 4rem)` | Logo-/Hero-Titel, nur kurze Texte |
| `--dk-type-title` | `clamp(1.75rem, 3vw, 2.75rem)` | Seitentitel |
| `--dk-type-section` | `clamp(1.25rem, 2vw, 1.75rem)` | Kapitel und Paneltitel |
| `--dk-type-label` | `0.875rem` | Formlabels, Tabs, Navigation |
| `--dk-type-body` | `1rem` | Fließtext und Standardbedienung |
| `--dk-type-small` | `0.875rem` | Metadaten, Hilfetext |
| `--dk-type-live` | `1rem` | Live- und Recoverystatus; nicht kleiner als der umgebende UI-Text |
| `--dk-line-body` | `1.5` | Fließtext |
| `--dk-line-tight` | `1.2` | Titel und kurze Labels |

## Abstände und Größen

Die Basiseinheit ist 4 px. Zulässige Grundwerte sind `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48` und `64` px. Responsive Komponenten dürfen zwischen benachbarten Werten wechseln, aber keine Einzelwerte ohne Bedarf einführen.

| Token | Wert | Verwendung |
|---|---:|---|
| `--dk-space-1` bis `--dk-space-9` | `4` bis `64` px | Layout, Gruppierung, Seitenränder |
| `--dk-control-height` | `44px` | Standard-Touchziel und Formularfeld |
| `--dk-control-height-compact` | `36px` | Desktop-Metadaten und dichte Toolbar; nicht für primäre Mobile-Aktion |
| `--dk-touch-target` | `44px` | Mindestgröße interaktiver Ziele |
| `--dk-content-max` | `1200px` | lesbare Inhaltsbreite |
| `--dk-workspace-gap` | `16px` | Standardabstand im DM-Workspace |
| `--dk-panel-padding` | `24px` | Desktop-Panel |
| `--dk-panel-padding-compact` | `16px` | Tablet/Mobile-Panel |

## Rahmen, Radien und Schatten

- `--dk-radius-control: 6px` für Felder und kleine Schaltflächen.
- `--dk-radius-panel: 10px` für funktionale Panels; keine beliebigen Pill-Radien.
- `--dk-radius-round: 50%` nur für Avatar, Siegel oder kreisförmige Statusmarke.
- `--dk-border-thin: 1px solid var(--dk-color-antique-brass)`.
- `--dk-focus-ring: 2px solid var(--dk-color-royal-gold)` mit mindestens 2 px Abstand.
- Schatten bleiben kurz und weich; kein Schatten darf die einzige Trennung oder der einzige Fokusindikator sein.
- Ornamentale Rasterrahmen werden nicht als gestrecktes `border-image` verwendet, wenn Motive verzerrt würden. Für Panel und Dialog gilt die Nine-Slice-Struktur aus dem Asset-Manifest.

## Responsive Tokens

| Token | Bereich | Layoutziel |
|---|---|---|
| `--dk-breakpoint-compact` | `<480px` | kompaktes Smartphone, einspaltig |
| `--dk-breakpoint-phone` | `480–767px` | großes Smartphone, mobile Navigation |
| `--dk-breakpoint-tablet` | `768–1023px` | einklappbare Navigation, kompakte Panels |
| `--dk-breakpoint-laptop` | `1024–1439px` | vollständige Oberfläche mit reduzierten Abständen |
| `--dk-breakpoint-desktop` | `1440–1919px` | vollständige Desktop-Komposition |
| `--dk-breakpoint-wide` | `≥1920px` | begrenzte Inhaltsbreite, keine unlesbar langen Zeilen |

## Bewegungstokens

| Token | Dauer | Verwendung |
|---|---:|---|
| `--dk-motion-button` | `180ms` | Hover, Press, Zustandswechsel Button |
| `--dk-motion-card` | `200ms` | Karten-/Panel-Hover |
| `--dk-motion-navigation` | `150ms` | Sidebar, Drawer, Tabindikator |
| `--dk-motion-dialog` | `250ms` | Backdrop und Dialog |
| `--dk-motion-book` | `450ms` | Buch-/Chronikseite |
| `--dk-motion-seal` | `600ms` | Siegel öffnen |
| `--dk-motion-dice` | `800ms` | Würfelaktion; Ergebnis bleibt lesbar |
| `--dk-motion-success` | `600ms` | begrenzter Erfolgseffekt |
| `--dk-motion-dragon-breath` | `3000ms` | sehr dezente Maskottchen-Atembewegung |

Die vollständigen Regeln stehen in [`ANIMATION_GUIDELINES.md`](ANIMATION_GUIDELINES.md). Bei `prefers-reduced-motion: reduce` werden dekorative Bewegungen auf statische Zustände oder höchstens eine kurze Zustandsüberblendung reduziert.

