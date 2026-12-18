---
titel: Kampagnen
stand: 2026-12-18
code: [src/main/java/campaign/Campaign.java, src/main/java/campaign/CampaignValidation.java, src/main/java/campaign/CampaignResource.java, src/main/java/campaign/CampaignPlayerResource.java, src/main/java/campaign/CampaignDeletionService.java, src/main/resources/META-INF/resources/app/views/CockpitView.js]
quellen: [openspec/specs/campaign-management/spec.md, openspec/specs/campaign-membership/spec.md, docs/specification/decisions.md]
---
# Kampagnen

## Anlegen und Ändern
- Name Pflicht (sonst 400). Beschreibung ≤ **1000**, Story ≤ **5000** Zeichen (`Campaign.STORY_MAX_LENGTH`), `maxPlayerCount` ≥ **1** oder leer = unbegrenzt. Sonst 400.
- WENN angelegt, DANN wird der Ersteller im selben Schritt `DM`-Mitglied. Antwort 201.
- PATCH übernimmt nur gesetzte Felder. Danach SSE `campaign_updated`.
- Story ist reine DM-Information und taucht in Listen nicht auf.

## Beitreten
- WENN Kampagne privat → 403. Einladungen gibt es nicht.
- WENN schon Mitglied → 409. WENN `PLAYER`-Anzahl ≥ `maxPlayerCount` → 409 „Campaign is full“. Der DM zählt nicht mit.
- Der Server prüft beim Beitritt nicht, ob die Kampagne schon gestartet ist.
- Austreten: Spieler ja, DM nein.

## Starten
- Nur im Frontend geprüft (Cockpit): mindestens **1** Spieler UND alle `PLAYER` `APPROVED`. Dann `PATCH {started:true}` → SSE `campaign_started`.
- Der Server prüft das **nicht** und erlaubt auch `started:false` (Spec DEC-021: Start ist einseitig).

## Karten
- Höchstens **5** pro Kampagne (sonst 409). Nur DM. JPG/PNG/SVG. Neue Karte wird ausgewählt.
- Löschen einer Karte entfernt die Datei und korrigiert `selectedMapIndex`.

## Löschen
`CampaignDeletionService`: SSE `campaign_deleted`, löscht Entscheidungen, Benachrichtigungen (`referenceId`), Mitgliedschaften, Kartendateien und den Live-Zustand.

Siehe [Charakterprüfung](charaktere-und-pruefung.md), [Rollen](rollen-und-sichtbarkeit.md), [Karten und Marker](karten-fog-of-war.md), [Live-Spiel](live-spiel.md).
