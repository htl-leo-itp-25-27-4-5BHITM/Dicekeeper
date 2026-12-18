---
titel: Spielernotizen
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/views/PlayerView.js]
quellen: [openspec/specs/player-notes/spec.md, docs/specification/decisions.md]
---
# Spielernotizen

- Klartext in `localStorage`, Schlüssel `notes_<campaignId>_<playerId>`. Speichern **500 ms** nach der letzten Eingabe.
- Desktop- und Mobil-Ansicht nutzen denselben Schlüssel.
- Bleiben bei Neuladen, Ab-/Anmelden und Browser-Neustart erhalten, aber **nur im selben Browserprofil**. Kein Server, keine Synchronisierung ([Entscheidung](../entscheidungen/spielernotizen-lokal.md)).
- Der DM sieht sie nicht. Beim Löschen des Kontos bleiben sie im Browser liegen.
