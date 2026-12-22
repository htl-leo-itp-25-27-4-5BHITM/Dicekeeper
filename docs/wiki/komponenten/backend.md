---
titel: Backend (Quarkus)
stand: 2026-12-22
code: [pom.xml, src/main/java, src/main/resources/application.properties]
quellen: [pom.xml, src/main/resources/application.properties]
---
# Backend (Quarkus)

Quarkus 3.40.1, Java 21, Maven (`./mvnw`). REST mit `quarkus-rest` + Jackson, Panache-Entities, OIDC, SmallRye Health (`/q/health/ready`). KI-SDKs: `anthropic-java` 3.12.0, `openai-java` 4.111.0.

## Pakete (`src/main/java`)
| Paket | Inhalt | REST-Pfad |
|---|---|---|
| `campaign` | Kampagnen, Mitgliedschaft, Charakterprüfung, Live-Spiel, SSE, Entscheidungen | `/api/campaign`, `/api/campaign-player`, `/api/campaign/{id}/game/*`, `/api/campaign/{id}/sse`, `/api/campaign/{id}/decisions` |
| `character`, `ability`, `characterclass`, `background`, `skill` | Charaktere + Nachschlagewerte | `/api/character`, `/api/character-ability`, `/api/ability`, `/api/classes`, `/api/background` |
| `player` | Profil, Avatar | `/api/player` |
| `notification` | Benachrichtigungen | `/api/notification` |
| `security` | OIDC-Login, Spieler-Sync, Keycloak-Admin | `/api/auth/*` |
| `account/deletion` | Kontolöschung | `DELETE /api/account` |
| `ai` | KI-Gateway, Anbieter, Testseite | `/api/dev/ai/*` |
| `tool` | Uploads, imagor-Signatur | `/uploads/*`, `/img` |
| `database` | Dev-Sequenz-Reparatur | – |

Alle `/api`-Ressourcen außer Teilen von `/api/auth` sind `@Authenticated`. Rollenprüfung (DM/Mitglied) passiert im Code pro Methode, nicht per Annotation ([Rollen](../systeme/rollen-und-sichtbarkeit.md)).

## Konfiguration
Profile `%dev`, `%prod`, `%test` in `application.properties`. Eigene Schlüssel unter `dicekeeper.*` (Upload-Ordner, Kontolöschung, KI). Max. Request 100 MB. Statische Dateien: Browser-Cache 60 s (`quarkus.http.static-resources.max-age`, [Stolperfalle](../stolperfallen/deployment-und-k8s.md)). Geheimnisse kommen nur aus Umgebungsvariablen bzw. `.env` (nicht im Repo).

Siehe auch: [Datenbank](datenbank.md), [Live-Sync](live-sync.md), [Auth](auth-keycloak.md).
