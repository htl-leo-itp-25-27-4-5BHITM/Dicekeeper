---
titel: Charaktere und Charakterprüfung
stand: 2026-12-18
code: [src/main/java/character, src/main/java/campaign/CampaignPlayerResource.java, src/main/resources/META-INF/resources/app/views/CharacterCreateView.js, src/main/resources/META-INF/resources/app/views/CharacterReviewView.js]
quellen: [openspec/specs/character-library/spec.md, openspec/specs/character-review/spec.md, docs/specification/decisions.md]
---
# Charaktere und Charakterprüfung

## Erstellen (Frontend)
- Name 1–100 Zeichen. Klasse und Hintergrund aus `/api/classes`, `/api/background`.
- Point-Buy: **27** Punkte, jede Fähigkeit **8–15**. Kosten 8→0, 9→1, 10→2, 11→3, 12→4, 13→5, 14→7, 15→9.
- Ablauf: `POST /api/character/createInitialCharacter` legt einen leeren Charakter an, danach `PATCH`.
- Entwurf liegt in `sessionStorage` (pro Spieler und Kontext) und kommt beim Zurückkehren wieder.
- Der Server prüft Punkte, Grenzen und Namen **nicht** (Prüfung nur im Frontend).

## Prüfung in der Kampagne
Status in `campaign_player.character_status`:
- `submit-character`: Spieler (nicht DM) → `PENDING`. Benachrichtigung `CHARACTER_SUBMITTED` an DM.
- `approve-character`: nur DM, nur aus `PENDING` → `APPROVED`. Benachrichtigung `CHARACTER_APPROVED` an Spieler.
- `reject-character`: nur DM, nur aus `PENDING` → `REJECTED` + `dm_notes` (≤ 2000). Benachrichtigung `CHARACTER_REJECTED`.
- `resubmit-character`: nur aus `REJECTED` → `PENDING`, wieder `CHARACTER_SUBMITTED`.
- Jede Änderung sendet SSE `roster_updated`.

Benachrichtigungen dazu: [Benachrichtigungen](benachrichtigungen.md).

Sonderfall: Charaktere haben **keinen Besitzer** im Code ([Rollen](rollen-und-sichtbarkeit.md)).
