---
titel: Stolperfallen Live-Spiel und Daten
stand: 2026-12-18
code: [src/main/java/campaign/GameState.java, src/main/java/campaign/SseBroadcaster.java, src/main/java/campaign/GameActionResource.java, src/main/java/character/CharacterResource.java, src/main/java/campaign/CampaignResource.java]
quellen: [docs/specification/coverage.md, docs/specification/decisions.md]
---
# Stolperfallen Live-Spiel und Daten

- **Alles Live liegt im Speicher:** Zug, HP, Marker, Nebel, Undo, letzter Wurf und SSE-Verbindungen. Ein Neustart oder Redeploy löscht das. Mehr als **1 Replica** macht den Zustand inkonsistent.
- **SSE nach Commit:** `broadcast` innerhalb `@Transactional` sendet erst nach dem Commit. In Tests ohne Commit kommt also kein Ereignis.
- **HP-Init gewinnt einmal:** `init-hp` nutzt `putIfAbsent`. Spätere Werte vom Client werden ignoriert, bis der DM den Zustand zurücksetzt.
- **Server prüft wenig:** Kampagnenstart (Charaktere freigegeben), Point-Buy und Charaktername prüft nur das Frontend. `started:false` ist per API möglich.
- **Charaktere ohne Besitzer:** Jeder Eingeloggte kann jeden Charakter lesen, ändern und löschen.
- **Nebel darf jedes Mitglied speichern** (`PUT fog-exploration`), obwohl die Spec das nur dem DM erlaubt.
- **Upload-Typ** wird nur über die Dateiendung geprüft. SVG ist erlaubt, die Spec erlaubt nur JPEG/PNG.
- **Gleichstand bei Abstimmungen** ergibt „Ja“.
- **`totalPlayers`** einer Entscheidung wird beim Anlegen festgehalten. Wer danach beitritt, wird nicht mitgezählt.
