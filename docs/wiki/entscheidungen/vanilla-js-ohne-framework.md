---
titel: "Entscheidung: Vanilla-JS ohne Framework, eigenes Docking"
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app, src/main/resources/META-INF/resources/app/components/dmWorkspace.js]
quellen: [docs/dm-workspace.md]
---
# Vanilla-JS ohne Framework, eigenes Docking

**Entscheidung:** Das Frontend besteht aus nativen ES-Modulen, ohne React, Angular oder Build-Schritt. Den DM-Arbeitsbereich haben wir selbst gebaut (Pointer Events, Flexbox, ResizeObserver, localStorage) statt `dockview` zu verwenden.

**Warum:** `dockview-angular` passt nicht, weil es kein Angular gibt. Das npm-Registry war in der Arbeitsumgebung nicht erreichbar, und eine ungetestete CDN-Abhängigkeit wollten wir nicht einbauen.

**Folgen:** Keine npm-Laufzeitabhängigkeiten. `package.json` hat nur Test-Werkzeuge. Layoutmodell (`dmLayout.js`) und Panels sind getrennt, damit die Layout-Engine später austauschbar ist. Die README nennt fälschlich React.
