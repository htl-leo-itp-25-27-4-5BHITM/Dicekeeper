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

## Verbindliche Konsequenz

- Dieser Stand wird als koordinierter, aber nicht sauberer Review-Baseline behandelt und im Integrationsbranch versioniert.
- Kein `reset`, `checkout`, `clean`, Stash oder Überschreiben ohne Eigentümerbestätigung.
- Agent 01 besitzt die finale Hoheit über `style.css` und Shared UI; Agent-02-Shell-CSS bleibt dort bis zur gemeinsamen Review ein markierter Übergabeteil.
- Ein echter isolierter Worktree für weitere Agenten benötigt eine bestätigte Baseline-Entscheidung des Repository-Eigentümers.

