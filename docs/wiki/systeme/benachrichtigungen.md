---
titel: Benachrichtigungen
stand: 2026-12-18
code: [src/main/java/notification, src/main/java/campaign/CampaignPlayerResource.java, src/main/resources/META-INF/resources/app/components/header.js]
quellen: [openspec/specs/notifications/spec.md]
---
# Benachrichtigungen

- Entstehen nur bei der Charakterprüfung: `CHARACTER_SUBMITTED` an den DM, `CHARACTER_APPROVED` / `CHARACTER_REJECTED` an den Spieler ([Prüfung](charaktere-und-pruefung.md)). `referenceId` = Kampagne.
- API `/api/notification/player/{playerId}…` (alle, ungelesen, Anzahl, alle gelesen, alle löschen) und `/{id}` (lesen, `PATCH …/read`, löschen). Nur der eigene Spieler, sonst Fehler.
- Lesen oder Löschen ändert keinen Kampagnen- oder Charakterzustand.
- Kein Push: Der Header fragt die ungelesenen alle **30 s** ab. Bei abgelaufener Sitzung stoppt das Polling.
- Werden beim Löschen der Kampagne oder des Kontos mitgelöscht.
