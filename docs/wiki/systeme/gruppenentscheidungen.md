---
titel: Gruppenentscheidungen
stand: 2026-12-18
code: [src/main/java/campaign/GroupDecision.java, src/main/java/campaign/GameActionResource.java, src/main/java/campaign/GroupDecisionResource.java]
quellen: [openspec/specs/group-decisions/spec.md, docs/specification/decisions.md]
---
# Gruppenentscheidungen

- DM legt an: `POST /api/campaign/{id}/game/decision` mit `title`, `text`. `totalPlayers` = Anzahl `PLAYER` **zum Zeitpunkt des Anlegens** (DM zählt nicht).
- Abstimmen: `POST …/game/vote` mit `decisionId`, `vote` = `yes`|`no`. Jedes Mitglied darf, auch der DM.
- WENN schon abgestimmt → 409. WENN `RESOLVED` → 400.
- WENN Ja + Nein ≥ `totalPlayers` (und > 0), DANN `RESOLVED`. **Gleichstand ergibt „Ja“** (`yes >= no`). Text: `"Ja (x Ja / y Nein)"`.
- Wer abgestimmt hat, steht als Komma-Liste in `votedPlayerIds`.
- SSE: `decision`, `vote`, `decision_resolved`. Gespeichert in DB (`group_decision`), überlebt Neustart.

Sonderfall: Es gibt zusätzlich die alte CRUD-API `/api/campaign/{id}/decisions` (GET/POST/PATCH/DELETE). Laut DEC-028 hat sie keine eigene Bedeutung; die UI nutzt `…/game/*`.
