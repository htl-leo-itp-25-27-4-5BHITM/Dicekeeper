---
titel: Karten, Marker und Nebel
stand: 2026-12-18
code: [src/main/java/campaign/GameState.java, src/main/java/campaign/GameActionResource.java, src/main/resources/META-INF/resources/app/components/mapCanvas.js, src/main/resources/META-INF/resources/app/components/mapCropModal.js]
quellen: [openspec/specs/campaign-maps/spec.md]
---
# Karten, Marker und Nebel

- Kartenverwaltung (max. 5, Auswahl): [Kampagnen](kampagnen.md).
- Marker-Typen: `player`, `player-group`, `structure` (Standard), `quest`, `checkpoint`. Position `x`,`y` relativ **0.0–1.0**. IDs `m1`, `m2`, …
- Setzen/Verschieben/Löschen: nur DM. SSE `marker_add`, `marker_move`, `marker_remove`.
- Gruppieren (`map-group`, `action=group`): mehrere Spielermarker → ein `player-group`-Marker mit allen `playerIds`.
- Teilen (`action=split`): genau ein Gruppenmarker. WENN Rest > 1, DANN neue Gruppe, sonst Einzelmarker. Gleiches gilt für die abgespaltenen Spieler.
- Nebel: 256×256-PNG als Base64 in `fogExploration`. `PUT fog-exploration` darf jedes Mitglied. SSE `fog_updated`.
- Undo: vor jeder Marker-/Gruppenänderung Schnappschuss (Marker + Nebel). Höchstens **20** Schritte. Leer → 400 „Nothing to undo“.
- Alles liegt nur im Arbeitsspeicher ([Stolperfalle](../stolperfallen/live-und-daten.md)).
