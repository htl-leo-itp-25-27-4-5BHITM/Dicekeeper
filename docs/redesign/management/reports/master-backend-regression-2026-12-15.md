# Master-Backend-Regression – 2026-12-15

## Umfang

Der Repository-eigene Maven Wrapper wurde mit Java 21 ausgeführt:

```text
./mvnw test
```

Der Lauf verwendet das Quarkus-Testprofil mit H2 und prüft unter anderem Account-Deletion, Campaign-Validierung und Game-State, Security-Guards, Keycloak-Admin-Service, Player-Deletion und AI-Resource-Verträge.

## Ergebnis

- 50/50 Backend-Tests bestanden.
- 0 Failures, 0 Errors, 0 Skipped.
- Quarkus-Testprofil startete und stoppte erfolgreich.
- Keine Backend-Dateien, API-Verträge oder Spiellogik wurden durch diesen Nachweis verändert.

## Grenzen

Der Lauf ist ein isolierter Testprofil-/H2-Nachweis. Er ersetzt keine authentifizierte Journey gegen eine produktionsnahe Datenbank, keinen echten SSE-Recovery-Lauf und keinen Live-Keycloak-Deployment-Check. Diese Grenzen bleiben in B-11 dokumentiert.
