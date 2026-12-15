# Agent 03 – Handover Landing und Dashboard

Stand: 2026-12-15 19:34 Europe/Vienna
Status: `REVIEW`

## Implementiert

- Landing verwendet den freigegebenen Runtime-Hintergrund `backgrounds/landing.webp` und die öffentliche Navigation bleibt ohne Auth zugänglich.
- Hero, CTAs, Feature-/Schritt-Landmarks und Agent-Skills-Bereich besitzen benannte Aktionen und semantische Abschnittsbeziehungen.
- Campaigns verwendet Shared-UI-Panel-/Button-/Empty-State-Klassen; Kartenklick, Delete-Button, Empty/Error-Flows und API-Aufrufe bleiben unverändert.
- Profile verwendet Shared-UI-Panel-/Field-/Button-Klassen, escaped Profilwerte und ein tastaturbedienbares Profilbild.
- Agent-Skills-Link und Copy-/Download-Verträge bleiben unverändert.

## Erlaubter Diff-Scope

- `src/main/resources/META-INF/resources/app/views/LandingView.js`
- `src/main/resources/META-INF/resources/app/views/CampaignsView.js`
- `src/main/resources/META-INF/resources/app/views/ProfileView.js`
- `src/main/resources/META-INF/resources/app/components/agentSkills.js`
- `tests/js/landingDashboard.test.js`

## Nachweise

- 18 Testdateien/99 JavaScript-Tests bestanden; Browser-E2E 15/15.
- Browser-E2E 15/15 bestanden.
- Landing-, Campaigns- und Profile-Matrix bei 320/480/768/1024/1440/1920 px: kein horizontales Überlaufen, keine sichtbaren interaktiven Ziele unter 44 px.
- `node --check` für alle vier geänderten Agent-03-JavaScript-Dateien erfolgreich.

## Offene Abnahme

- Finaler Diff-Ownership-Review und gezielte Journey-Prüfung vor `APPROVED`.
- Globale Seiten-/Keycloak-Accessibility- und Visual-Gates bleiben Agent 08/Integration vorbehalten.

## QA-Nachtrag 2026-12-15

Die vier P1-Befunde aus dem Agent-08-Bericht wurden bearbeitet:

- Kampagnenkarten sind als fokussierbare Buttons mit Enter-/Space-Pfad und sichtbarem Fokus umgesetzt.
- Landing, Campaigns und Profile besitzen jeweils ein semantisches `main`-Landmark; Profilstatus und Campaigns-Loading sind live angekündigt.
- Der Browser-Testserver bildet den autorisierten `META-INF/resources`-Webroot auf Root-Assets ab; Landing-Hintergrund, `llms.txt` und Skill-Datei liefern HTTP 200.
- Scoped Token-Regeln für Landing, Campaigns, Profile und das Dashboard wurden nach den Legacy-Regeln ergänzt; das Dashboard erhielt die Mockup-nahe Willkommens-/Schnellzugriffskomposition.

Die P1-Nachprüfung ist grün. P2-Restarbeiten (vollständige visuelle Seitenabnahme und weitere Inline-Tokenbereinigung) sowie die Gesamtintegration bleiben offen; Status bleibt daher `REVIEW`.
