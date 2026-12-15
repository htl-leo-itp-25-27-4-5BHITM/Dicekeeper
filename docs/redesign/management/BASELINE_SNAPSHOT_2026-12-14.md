# Dicekeeper – Baseline Snapshot 2026-12-14

## Zweck

Dieser Snapshot friert den beobachteten Ausgangszustand für die Koordination ein. Er ist kein Git-Commit und ersetzt keine Eigentümerbestätigung der uncommitted Änderungen.

## Git-Basis

- Repository: `//wsl.localhost/Ubuntu-26.04/home/tanja/Dicekeeper`
- Branch zum Snapshot-Zeitpunkt: `main`; koordinierender Integrationsbranch: `codex/redesign/integration`
- HEAD: `2f80f56b78e1eba2e2b9769475b08be913c08d36`
- HEAD-Commit: `Match DM workspace colors to Dicekeeper theme` vom 2026-11-24
- Git-Worktrees: nur die aktuelle Arbeitskopie; kein isolierter Agent-Worktree vorhanden.
- Arbeitskopie: nicht sauber; Änderungen wurden weder zurückgesetzt noch gestasht oder committed.

## Koordinationsgruppen

**Bereits vorhandene/unklare Änderungen außerhalb des Redesign-Kerns:** Build-/Devbox-/Deploy-Skripte, `README.md`, `pom.xml`, `package-lock.json`, Backend-Datei, `application.properties`, Source-Assets und Runtime-Assets.

**Agent-01-Scope im Worktree:** `app/style.css`, `components/liveStatus.js`, `components/mapCropModal.js`, `components/toast.js` sowie `components/ui/**`.

**Agent-02-Scope im Worktree:** `index.html`, `app/router.js`, `components/header.js`; zusätzlich Shell-CSS-Anteile in `app/style.css`.

**Dokumentation/Reports:** Redesign-Dokumente, Management-Dokumente und der vorhandene Agent-02-Report.

## Update 2026-12-15

- Kontrollierter Integrationsbranch: `codex/redesign/integration`.
- Baseline-Commit: `a1c46fc chore(redesign): establish controlled baseline`.
- Nachfolgende geprüfte Koordinations-Commits: `46d6217` (Testumgebung) und `3d30a91` (Agent-01-Shared-UI-Review).
- Unabhängige Änderungen in Build-/Devbox-/Deploy-/Backend-/Lockfile-Dateien bleiben im Arbeitsbaum ungestaged und wurden nicht überschrieben.

## Verbindliche Konsequenz

- Der Redesign-Kern wird als koordinierter Review-Baseline im Integrationsbranch versioniert; die Arbeitskopie bleibt wegen unabhängiger Änderungen bewusst nicht sauber.
- Kein `reset`, `checkout`, `clean`, Stash oder Überschreiben ohne Eigentümerbestätigung.
- Agent 01 besitzt die finale Hoheit über `style.css` und Shared UI; Agent-02-Shell-CSS bleibt dort bis zur gemeinsamen Review ein markierter Übergabeteil.
- Weitere Agenten-Worktrees dürfen ausschließlich vom kontrollierten Integrationsbranch abgeleitet werden und müssen vor jeder Arbeit ihre Dateilisten gegen `FILE_OWNERSHIP.md` prüfen.

