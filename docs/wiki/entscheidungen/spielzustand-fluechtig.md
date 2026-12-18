---
titel: "Entscheidung: Live-Spielzustand ist flüchtig"
stand: 2026-12-18
code: [src/main/java/campaign/GameState.java]
quellen: [docs/specification/decisions.md]
---
# Live-Spielzustand ist flüchtig (DEC-026)

**Entscheidung:** Zug, HP, Aktiv-Flags und letzter Würfelwurf sind Laufzeitzustand einer gestarteten Kampagne. Sie werden nicht in der DB gespeichert. Im Code liegen auch Marker, Nebel und Undo-Stapel nur im Speicher (`GameState`).

**Warum:** Es ist einfach und schnell. Dauerhafte Sitzungs- und Kampfhistorie ist eine eigene Zukunftsfunktion (`add-campaign-content-and-session-records`).

**Folgen:** Neustart oder Redeploy löschen den Live-Zustand. Nur eine Server-Instanz ist möglich ([Stolperfalle](../stolperfallen/live-und-daten.md)).
