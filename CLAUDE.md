# Dicekeeper – Regeln für Claude

**Projektwissen steht in `docs/wiki/`. Zuerst `docs/wiki/index.md` lesen, dann nur die passenden Seiten.**
Große Doku-Dateien (`docs/specification/*`, `openspec/*`, Runbooks) nur öffnen, wenn eine Wiki-Seite darauf verweist und nicht reicht.

## Immer
- Doku, Commit-Texte im Wiki und Antworten auf Deutsch. Code-Bezeichner bleiben, wie sie sind.
- Bei Widerspruch gilt: Code > Wiki > sonstige Doku. Die OpenSpec-Specs beschreiben das Soll, nicht das Ist.
- Keine Passwörter, Schlüssel, Tokens, `.env`-Werte, E-Mail-Adressen oder OIDC-Subjects in Wiki, Commits oder Logs.
- Kleine Commits. Nichts löschen, ohne zu fragen. Rohquellen (README, `docs/specification`, `docs/operations`, `openspec`) nicht umschreiben.
- Maven außerhalb von `quarkus:dev` immer mit `-P '!dev'` (sonst starten Port-Forwards).
- `main` = Produktion, `develop` = Entwicklung. Beide deployen automatisch beim Push.

## Ablauf: Abfragen
1. `docs/wiki/index.md` lesen, passende Seite(n) öffnen.
2. Reicht die Seite nicht oder wirkt sie veraltet: in den `code:`- und `quellen:`-Pfaden ihres Frontmatters weiterlesen.
3. Ist die Antwort wiederverwendbar, als neue Seite ablegen und in `index.md` eintragen.

## Ablauf: Einarbeiten (nach Feature, Fix, Deploy, Entscheidung)
Im **selben Commit** wie die Änderung:
- betroffene Wiki-Seiten anpassen und `stand:` auf heute setzen
- Erledigtes aus `docs/wiki/offene-punkte.md` löschen, Neues dort eintragen
- Eintrag **oben** in `docs/wiki/log.md`: `## [JJJJ-MM-TT] typ | Titel` (feature, fix, deploy, entscheidung, doku, ops)
- neue Seiten in `index.md` eintragen (eine Zeile: Link – Stichworte, Zahlen)
- neue Stolperfalle → passende Seite in `docs/wiki/stolperfallen/`; neue Begründung → `entscheidungen/`

## Ablauf: Prüfen
- `node scripts/wiki-pruefen.mjs` meldet tote Links, fehlende Index-Einträge, fehlendes Frontmatter, Seiten ohne eingehenden Link, fehlende `code:`-Pfade und veraltete Seiten.
- Veraltete Seiten mit dem Nutzer gegen die gemeldeten Commits prüfen. Danach `stand:` neu setzen, auch wenn sich nichts ändert.

## Seitenregeln
- Frontmatter: `titel`, `stand` (JJJJ-MM-TT), `code: [Pfade ab Repo-Wurzel]`, `quellen: [Dateien, Commits]`.
- Kurz halten, eine Seite pro Thema. Lieber eine neue Seite als eine lange. Fachlogik als WENN/DANN mit Zahlen und „Wo im Code“. Geschichte nur ins Log.
- `index.md` unter ca. 1.500 Tokens halten.
