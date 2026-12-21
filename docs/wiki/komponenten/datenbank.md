---
titel: Datenbank
stand: 2026-12-18
code: [src/main/resources/application.properties, src/main/java/campaign/CampaignStoryColumnMigration.java, src/main/java/campaign/CampaignDataStartupRepair.java, src/main/java/database/DevDatabaseSequenceRepair.java, src/main/java/tool/UploadPermissionStartupRepair.java]
quellen: [src/main/resources/application.properties]
---
# Datenbank

- **PostgreSQL** in allen echten Umgebungen (nicht MariaDB, wie die README sagt). Tests: H2 im Speicher, `MODE=PostgreSQL`, `drop-and-create`.
- Schema per Hibernate `database.generation=update` (dev und prod). Kein Flyway/Liquibase.
- Datenbanken: lokal `keeperofthedice` (per Port-Forward), Dev `dicekeeper_dev`, Prod `dicekeeper_prod`, alle im Cluster `postgres:5432`.

## Wichtige Tabellen
`player`, `campaign`, `campaign_player` (Rolle, Charakterstatus, DM-Notizen ≤ 2000), `character`, `notification`, `group_decision`, `account_deletion_marker`, `story_wiki_page` (Story-Wiki, [System](../systeme/story-generator.md)).

## Selbstreparaturen beim Start
| Klasse | Tut |
|---|---|
| `CampaignStoryColumnMigration` | erweitert `campaign.story` auf 5000 Zeichen (`update` vergrößert Spalten nicht) |
| `CampaignDataStartupRepair` | repariert Kampagnendaten |
| `DevDatabaseSequenceRepair` | korrigiert Sequenzen in Dev |
| `UploadPermissionStartupRepair` | setzt Dateirechte im Upload-Ordner |

Nicht in der DB: Live-Spielzustand ([Stolperfalle](../stolperfallen/live-und-daten.md)), KI-Schlüssel, Spielernotizen.
