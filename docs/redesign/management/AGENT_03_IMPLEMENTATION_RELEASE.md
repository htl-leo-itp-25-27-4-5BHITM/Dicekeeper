# Agent 03 – Implementierungsfreigabe Landing und Dashboard

Stand: 2026-12-15 19:25 Europe/Vienna
Status: `IN_PROGRESS`

Agent 03 ist nach `APPROVED` für Agent 01 und Agent 02 ausdrücklich freigegeben.

## Erlaubte Dateien

- `src/main/resources/META-INF/resources/app/views/LandingView.js`
- `src/main/resources/META-INF/resources/app/views/CampaignsView.js`
- `src/main/resources/META-INF/resources/app/views/ProfileView.js`
- `src/main/resources/META-INF/resources/app/components/agentSkills.js`
- zugehörige Tests und ein Bericht unter `docs/redesign/management/reports/agent-03-*.md`

## Nicht erlaubt

Keine Änderungen an Header, Router, `style.css`, Shared UI, Campaign-Detail/Create, Character-, GM-, Player- oder Table-Views, Backend/API/Auth/SSE-Verträgen, Keycloak-Theme oder Spiellogik. Neue KI-/OpenSpec-Funktionen dürfen nicht als produktiv dargestellt werden.

## Abnahmekriterien

- Öffentliche Landing-Einstiegspfade bleiben ohne Credentials funktionsfähig.
- Campaign-Liste bewahrt Empty-, Error-, Delete-, Capacity-, Visibility- und Notification-Flows.
- Profil bewahrt Theme, Logout, Account-Deletion und Recovery.
- Agent-Skills-Fallback bleibt sicher und zeigt keine nicht vorhandene Produktfunktion.
- Gemeinsame Shell-/UI-Verträge werden verwendet; keine parallelen Token-/Button-Systeme.
- `node --check`, gezielte Unit-/Browser-Tests, responsive Nachweis und Handover nach `HANDOVER_TEMPLATE.md` vor `REVIEW`.

## Abhängigkeiten

Agent 01 und Agent 02 sind `APPROVED`. Agent 04–07 bleiben bis zu ihren eigenen Abhängigkeiten und Datei-Reviews gestaffelt.
