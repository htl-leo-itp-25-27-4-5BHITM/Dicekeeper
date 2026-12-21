---
titel: Live-Spiel (Zug, HP, Würfel)
stand: 2026-12-18
code: [src/main/java/campaign/GameState.java, src/main/java/campaign/GameActionResource.java, src/main/resources/META-INF/resources/app/views/GMView.js, src/main/resources/META-INF/resources/app/views/PlayerView.js, src/main/resources/META-INF/resources/app/views/TableView.js]
quellen: [openspec/specs/live-play/spec.md, docs/specification/decisions.md]
---
# Live-Spiel (Zug, HP, Würfel)

Pfad `/api/campaign/{id}/game/*`. Zustand pro Kampagne in `GameState` (**nur Arbeitsspeicher**, [Entscheidung](../entscheidungen/spielzustand-fluechtig.md)).

## Zug
- `POST turn {playerId}`: nur DM. Spieler muss Mitglied sein (sonst 404). SSE `turn`.

## HP
- `POST init-hp {playerId,hp,maxHp}`: DM oder der Spieler selbst. Setzt nur, **wenn noch nichts gesetzt** ist (`putIfAbsent`). Der Spieler meldet die Werte aus seinem Client. Setzt den Spieler auch auf aktiv.
- `PATCH hp {playerId,delta}`: nur DM. Ergebnis wird auf **0…maxHp** begrenzt. Ohne bekanntes Maximum gilt **999**. SSE `hp`.
- `POST player-active {playerId,active}`: nur DM, „setzt aus“. SSE `player_active`.

## Würfel
- `POST dice {diceType,result}`: jedes Mitglied. **Der Server würfelt nicht.** Er übernimmt `result` vom Client ([Entscheidung](../entscheidungen/wuerfel-selbstmeldung.md)). Standard-`diceType` `d20`.
- WENN der DM ohne `playerId` würfelt, DANN `playerId = -1` im Ereignis (DM-Wurf). Gespeichert wird nur der **letzte** Wurf.

## Zurücksetzen
- `DELETE state`: nur DM. Löscht Zug, HP, Max-HP, Aktiv-Flags. SSE `state_reset` mit neuem Snapshot.

Ansichten: DM `#/campaign/:id/gm`, Spieler `/play`, Tisch `/table`, Cockpit vor dem Start `/cockpit`.
