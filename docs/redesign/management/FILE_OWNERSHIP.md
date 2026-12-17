# Dicekeeper – File Ownership

## Exklusive Produktionsbereiche

| Bereich/Dateien | Owner | Regel |
|---|---|---|
| `app/style.css` | Agent 01 | einzige Quelle für Redesign-Tokens und gemeinsame visuelle Basismuster |
| `app/components/toast.js`, `liveStatus.js`, `mapCanvas.js`, `mapCropModal.js` | Agent 01 | nur visuelle/semantische Anpassung; Verhalten/API erhalten |
| `app/components/ui/**` | Agent 01 | neue shared UI, keine fachliche Logik |
| `app/main.js`, `app/router.js`, `app/components/header.js`, `index.html` | Agent 02 | Shell, Route-Registrierung, Header-Lifecycle; keine View-Logik |
| `views/LandingView.js`, `CampaignsView.js`, `ProfileView.js`, `components/agentSkills.js` | Agent 03 | Landing/Dashboard/Profile |
| `views/GuideView.js`, `CampaignCreateView.js`, `CampaignDetailView.js`, `CharacterCreateView.js`, `CharacterSelectView.js`, `CharacterReviewView.js`, `guide/guideContent.js` | Agent 04 | Abenteuerbuch, Kampagnen, Charaktere, Review |
| `views/CockpitView.js`, `views/GMView.js`, `components/dmWorkspace.js`, `services/dmLayout.js`, `dmWorkspace.css` | Agent 05 | DM/GM/Docking |
| `views/PlayerView.js`, `views/TableView.js` | Agent 06 | Player/Table |
| `keycloak/themes/dicekeeper-email/**` | Agent 07 | Keycloak-Theme und zugehörige Theme-Assets |
| `tests/**`, `scripts/serve-client.mjs`, testbezogene Konfiguration (`package.json`) | Agent 08 | QA-Artefakte und Fixture-/Testserver; keine Produktions- oder API-Logik |

## Aktuelle Überlappung im Worktree

`app/style.css` enthält neben dem Agent-01-Designsystem bereits Shell-Selektoren aus dem Agent-02-Beitrag. Agent 01 bleibt finaler Owner der Datei und muss diese Selektoren bei der Review bewahren, integrieren oder als Konflikt melden. Agent 02 ist nach Agent-01-Approval für seinen Shell-Scope freigegeben, darf die Datei aber nur nach expliziter CSS-Abstimmung mit Agent 01 ändern.

## Nur Master-Agent

- `docs/redesign/management/**` inklusive Status, Decision Log, Blocker, Ownership und Integrationsplan.
- Merge-/Integrationscommits und finale Freigabestatus.

## Niemals im Redesign ändern

- `src/main/java/**`, Backend-Ressourcen, API-Controller und Datenmodelle.
- `src/main/resources/application.properties`, OpenSpec-Spezifikationen und aktive OpenSpec-Änderungen.
- `app/services/auth.js`, `campaignEvents.js`, `liveSnapshots.js`, `sessionDraft.js`, `campaignValidation.js`, `utils.js` fachlich; Änderungen nur als explizit geprüfter Ausnahme-Patch.
- Upload-/Runtime-Medienpfade oder bestehende User-/Campaign-Daten.

## Konfliktregeln

- Ein Agent bearbeitet keine fremde exklusive Datei.
- Gemeinsame CSS-Verträge werden über Agent 01 angefragt; keine view-spezifischen Inline-Token als Umgehung.
- Wenn eine funktionale Korrektur außerhalb der Ownership nötig erscheint: als Blocker/Decision Request dokumentieren, nicht heimlich mitändern.
- Vor Übergabe: `git diff --name-only` gegen diesen Katalog prüfen.

## Empfohlene Branch-/Worktree-Namen

```text
codex/redesign/agent-01-design-system
codex/redesign/agent-02-app-shell
codex/redesign/agent-03-landing-dashboard
codex/redesign/agent-04-adventure-characters
codex/redesign/agent-05-dm-workspace
codex/redesign/agent-06-player-table
codex/redesign/agent-07-keycloak-theme
codex/redesign/agent-08-quality
```

Die aktuelle Arbeitskopie ist bereits verändert. Vor dem Anlegen isolierter Worktrees muss geklärt werden, welche Änderungen zur Baseline gehören. Kein `reset`, `checkout` oder anderes destruktives Zurücksetzen verwenden.

## Phase-7.8-Übergaberegel

Der Master-Agent darf für Phase 7.8 einen ausdrücklich dokumentierten, scoped Integrationspatch in `app/style.css` einbringen, weil die interne Login-Ansicht dort gegen den bestehenden Agent-01-Tokenvertrag verankert ist. Der Patch betrifft ausschließlich `.login-*`-Selektoren und überschreibt keine Landing-/Dashboard-Struktur. Agent 01 bleibt Dateiowner; weitere Änderungen an dieser Datei werden wieder über den normalen Ownership-/Review-Prozess geführt. `scripts/verify-local-login-registration.mjs` und der zugehörige `package.json`-Testeintrag gehören dem testbezogenen Agent-08-Scope.

