---
titel: "Entscheidung: Spielernotizen bleiben im Browser"
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/views/PlayerView.js]
quellen: [docs/specification/decisions.md]
---
# Spielernotizen bleiben im Browser (DEC-029)

**Entscheidung:** Notizen sind Klartext in `localStorage`, je Kampagne und Spieler. Sie werden nicht an den Server übertragen.

**Warum:** Notizen sind privat und brauchen kein Backend.

**Folgen:** Kein Geräte-Wechsel, kein Backup. Die Notizen gehen nie in KI-Kontexte ein ([System](../systeme/spielernotizen.md)).
