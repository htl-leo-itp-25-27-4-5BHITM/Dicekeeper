---
titel: Glossar
stand: 2026-12-18
code: [src/main/java/campaign/CampaignPlayer.java, src/main/java/campaign/GameState.java]
quellen: [docs/specification/glossary.md]
---
# Glossar

| Begriff | Bedeutung |
|---|---|
| DM / GM | Dungeon Master. Im Code `role = "DM"` in `campaign_player`; Ersteller der Kampagne (`Campaign.playerId`). |
| Spieler / Player | Lokales Konto (`player`), entsteht beim ersten Login. In einer Kampagne `role = "PLAYER"`. |
| Kampagne | Container für Story, Karten, Mitglieder. `started` = Live-Spiel läuft. |
| Cockpit | DM-Vorbereitungsansicht vor dem Start (`#/campaign/:id/cockpit`). |
| GM-Ansicht | DM-Live-Ansicht (`#/campaign/:id/gm`). |
| Spieleransicht | `#/campaign/:id/play`. |
| Tischansicht | Übersicht für einen gemeinsamen Bildschirm (`#/campaign/:id/table`). |
| Charakterstatus | `NONE → PENDING → APPROVED` oder `PENDING → REJECTED → PENDING`. |
| Gruppenentscheidung | Ja/Nein-Abstimmung der Spieler ([System](systeme/gruppenentscheidungen.md)). |
| Fog / Nebel | Erkundungsmaske der Karte, 256×256-PNG als Base64. |
| Marker | Punkt auf der Karte: `player`, `player-group`, `structure`, `quest`, `checkpoint`. |
| Snapshot | Kompletter Live-Zustand, den der Client nach Reconnect neu lädt. |
| Capability | OpenSpec-Fähigkeit, z. B. `live-play`. 17 Specs unter `openspec/specs/`. |
| DEC-… / DEV-… | Entscheidung bzw. Abweichung in `docs/specification/`. |
| BYOK | Bring your own key: Nutzer verbindet KI mit eigenem API-Schlüssel. |
| Story-Wiki | Kurze Kanon-Seiten einer Kampagne (NSC, Ort, Handlung …), die der Story-Generator liest und ergänzt ([System](systeme/story-generator.md)). |
| Originalitäts-Check | Prüfung eines KI-Entwurfs auf Übernahmen aus vorhandenen Werken (Websuche + Namensliste). |
