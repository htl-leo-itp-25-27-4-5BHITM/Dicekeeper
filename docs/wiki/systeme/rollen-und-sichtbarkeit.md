---
titel: Rollen und Sichtbarkeit (Ist-Stand)
stand: 2026-12-18
code: [src/main/java/campaign/GameActionResource.java, src/main/java/campaign/CampaignResource.java, src/main/java/campaign/CampaignPlayerResource.java, src/main/java/character/CharacterResource.java, src/main/java/security/SecurityIdentityService.java]
quellen: [docs/specification/permissions.md, openspec/specs/campaign-membership/spec.md]
---
# Rollen und Sichtbarkeit (Ist-Stand im Code)

Rollen pro Kampagne aus `campaign_player.role`: `DM` (genau einer, der Ersteller) oder `PLAYER`. Global gibt es keine Rollen. Jeder eingeloggte Nutzer ist ein `player`.

## Kampagne
- WENN nicht Mitglied UND Kampagne privat → `GET /api/campaign/{id}` = 403.
- Story lesen/schreiben (`/story`): nur DM, sonst 403.
- Ändern, Löschen, Karten hochladen/wählen/löschen: nur DM (`campaign.playerId` bzw. Rolle).
- Spieler entfernen: nur DM. Den DM kann niemand entfernen, und er kann nicht austreten.

## Live-Spiel (`GameActionResource`)
| Aktion | Wer |
|---|---|
| Zug setzen, HP ändern, aktiv/inaktiv, Entscheidung anlegen, Marker setzen/verschieben/löschen, gruppieren/teilen, Undo, Zustand zurücksetzen | nur DM (`requireDm`, sonst 403) |
| Zustand, Marker, Entscheidungen lesen; abstimmen; Würfeln | jedes Mitglied |
| **Nebel speichern** (`PUT fog-exploration`) | jedes Mitglied. Die Spec erlaubt das nur dem DM ([Stolperfalle](../stolperfallen/live-und-daten.md)). |
| HP initialisieren (`init-hp`) | DM oder der Spieler für sich selbst |

## Eigene Daten
- Profil, Benachrichtigungen: nur der eigene Spieler (`requireCurrentPlayer`).
- **Charaktere: keine Besitzerprüfung.** Jeder Eingeloggte kann alle Charaktere lesen (`/all`), ändern und löschen. `Character` hat kein Besitzerfeld. Offen als `correct-character-library-boundaries` ([Offene Punkte](../offene-punkte.md)).

Soll-Rechte künftiger Funktionen: `docs/specification/permissions.md`.
