---
titel: Datenbank
stand: 2026-12-22
code: [src/main/resources/application.properties, src/main/java/campaign/CampaignStoryColumnMigration.java, src/main/java/campaign/CampaignDataStartupRepair.java, src/main/java/database/DevDatabaseSequenceRepair.java, src/main/java/tool/UploadPermissionStartupRepair.java, src/main/java/database/DevStoryDemoSeed.java, src/main/java/ai/story/StoryDemoData.java]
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
| `DevStoryDemoSeed` | nur Build-Profil dev: legt für Testspieler Max (id 4 aus `import.sql`) die Demo-Kampagne „Die Laternen von Morvhal“ mit 17 Story-Wiki-Seiten an, einmalig; aus mit `dicekeeper.dev.story-demo.enabled=false` (Env `DICEKEEPER_DEV_STORY_DEMO_ENABLED`) |

Nicht in der DB: Live-Spielzustand ([Stolperfalle](../stolperfallen/live-und-daten.md)), KI-Schlüssel, Spielernotizen.
