# Agent 03 – Implementierungsfreigabe Landing und Dashboard

Stand: 2026-12-15 19:25 Europe/Vienna
Historischer Startstatus: `IN_PROGRESS`. Reviewstatus 2026-12-15: `REVIEW`.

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

## Review-Nachweis 2026-12-15

- Landing-Contract-Test bestanden; Gesamtstand nach Shared-UI-/Welle-3-Nachtrag: 18 Testdateien/99 Tests grün, Browser 15/15.
- Browser-Suite: 12/12 bestanden.
- Landing-Asset `/assets/dicekeeper/backgrounds/landing.webp` eingebunden; sechs Zielbreiten ohne Überlauf.
- Campaigns-/Profile-DOM bei 320/480/768/1024/1440/1920 px ohne Überlauf und ohne sichtbare interaktive Ziele unter 44 px.
- Profilbild ist per Tastatur erreichbar; Profilfelder sind programmatisch beschriftet und Werte werden escaped.
- `APPROVED` bleibt bis zum finalen Agent-03-Diff-/Journey-Review ausgesetzt.
