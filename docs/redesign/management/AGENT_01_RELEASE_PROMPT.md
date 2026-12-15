# Copy/Paste-Freigabeprompt für Agent 01

Du bist Agent 01 für das Dicekeeper-Redesign. Deine Implementierung des Design-Systems und der gemeinsamen UI-Komponenten ist ausdrücklich freigegeben.

## Ziel

Implementiere bzw. pflege die freigegebenen Design-System- und Shared-UI-Verträge gemäß `DESIGN_SYSTEM.md`, `DESIGN_TOKENS.md`, `COMPONENT_SPECIFICATION.md`, `ANIMATION_GUIDELINES.md`, `RESPONSIVE_GUIDELINES.md` und `MASCOT_GUIDELINES.md`. Bestehende Funktionalität, Zugänglichkeit und Spiellogik müssen erhalten bleiben.

## Erlaubter Scope

- `src/main/resources/META-INF/resources/app/style.css`
- `src/main/resources/META-INF/resources/app/components/toast.js`
- `src/main/resources/META-INF/resources/app/components/liveStatus.js`
- `src/main/resources/META-INF/resources/app/components/mapCanvas.js`
- `src/main/resources/META-INF/resources/app/components/mapCropModal.js`
- `src/main/resources/META-INF/resources/app/services/diceIcons.js` ausschließlich für Markup-/Icon-Verträge
- neue oder angepasste gemeinsame UI-Dateien unter `src/main/resources/META-INF/resources/app/components/ui/`
- zugehörige Contract-/Unit-Tests nur nach Abstimmung mit Agent 08 oder als klar dokumentierter Übergabepatch

## Grenzen

Ändere nicht `index.html`, `router.js`, `main.js`, `header.js`, Views, Backend, APIs, Authentifizierung, SSE-/Snapshot-Logik, Keycloak-Theme oder Spiellogik. Entferne keine Agent-02-Shell-Anteile aus `style.css`; melde Überschneidungen dem Master-Agent. Keine neuen Produktfunktionen aus Mockups oder Assets ableiten.

Die Arbeitskopie enthält unabhängige Änderungen. Kein `reset --hard`, kein destruktives Checkout, kein Stash und kein Überschreiben fremder Änderungen.

## Pflichtnachweise zur Übergabe

1. Handover-Bericht gemäß `HANDOVER_TEMPLATE.md` unter `docs/redesign/management/reports/`.
2. `git diff --name-only` gegen den erlaubten Scope.
3. `node --check` für alle geänderten JavaScript-Dateien.
4. `git diff --check`.
5. Unit-/Contract-Test-Ergebnis oder reproduzierbare Blocker.
6. Prüfung von Fokus, ARIA-/Live-Status, Dialogen, Escape/Fokus-Rückgabe, Reduced Motion, 44-px-Zielen und 320-px-Reflow.

Der Status bleibt bis zur Prüfung durch Master-Agent und Agent 08 `REVIEW`; `APPROVED` darf nur der Master-Agent nach vollständigem Nachweis setzen.

Bekannte Einschränkungen: Das Paket-A-Originalarchiv und die semantischen SVG-Symbolsätze fehlen weiterhin. Verwende dafür zugängliche HTML-/Text-Fallbacks und dokumentiere jede Abweichung.
