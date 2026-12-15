# Dicekeeper – Dependency Graph

## Ablauf

```mermaid
flowchart TD
  P[Planung/Baseline] --> A1[Agent 01: Design System]
  A1 --> A2[Agent 02: App Shell]
  A1 --> A3[Agent 03: Landing/Dashboard]
  A2 --> A3
  A1 --> A4[Agent 04: Abenteuer/Charaktere]
  A2 --> A4
  A1 --> A5[Agent 05: DM/GM/Docking]
  A2 --> A5
  A1 --> A6[Agent 06: Player/Table]
  A2 --> A6
  A1 --> A7[Agent 07: Keycloak]
  A3 --> Q[Agent 08: QA/A11y/Responsive]
  A4 --> Q
  A5 --> Q
  A6 --> Q
  A7 --> Q
  Q --> I[Integration und finale Abnahme]
```

## Harte Schnittstellen

| Quelle | Verbraucher | Vertrag |
|---|---|---|
| Agent 01 | alle Seitenagenten | Tokens, Button/Panel/Form/Status-Varianten, Fokus-/Reduced-Motion-Regeln |
| `header.js`/Agent 02 | alle authentifizierten Views | `renderHeader`, `initHeader`, `destroyHeader`, Notification-/Auth-Recovery-Lifecycle |
| `mapCanvas.js`/Agent 01 | Agent 04/05/06 | Map, Zoom/Pan, Marker, Fog, read-only/editable, Resize, Media-Fallback |
| `liveStatus.js`/Agent 01 | Agent 05/06 | alle Live-/Recovery-Zustände als Text und Aktion |
| `dmWorkspace.js`/Agent 05 | GM-View | verbundene Panel-DOM-Subtrees, Dock/Tab/Float/Resize/Close/Restore/Persistenz |
| Auth-/API-/SSE-Services | alle Views | nur bestehende Aufrufe, Events und Statuswerte; keine neuen Client-Berechtigungen |
| Assets | Agenten 01/03–07 | autorisierter Runtime-Pfad; Staging nicht direkt ausliefern |

## Nicht erlaubte Abhängigkeitsrichtungen

- Views dürfen gemeinsame Komponenten nicht kopieren und deren Daten-/Lifecycle-Logik nicht duplizieren.
- Page-Agenten dürfen nicht direkt auf Backend-/OpenSpec-Planung ausweichen, um UI-Funktionen zu erfinden.
- QA darf Befunde melden, aber Produktionsdateien eines anderen Owners nicht still ändern.
- Keycloak-Theme darf keine SPA- oder Realm-Verträge voraussetzen, die nicht existieren.

## Asset-Gates

1. Paket A Source-Archiv fehlt: Nachvollziehbarkeit/Nachbearbeitung eingeschränkt.
2. Paket F liegt hashgleich im Staging- und Runtime-Pfad; Rendering/Accessibility bleiben zu prüfen.
3. Sechs Paket-E-Varianten liegen hashgleich im Staging- und Runtime-Pfad; konkrete View-Nutzung bleibt zu entscheiden.
4. Semantische SVG-Sätze für Navigation, Status/Recovery, Map-Tools und Würfel fehlen.
5. Mockup-Verzeichnis heißt tatsächlich `mockup/`, obwohl die Anforderung `mockups/` nennt; Inhalt ist vollständig vorhanden.

