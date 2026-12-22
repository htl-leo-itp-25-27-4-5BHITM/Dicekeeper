---
titel: Log
stand: 2026-12-22
code: []
quellen: [git log]
---
# Log

Neue Einträge oben. Format: `## [JJJJ-MM-TT] typ | Titel`. Typen: feature, fix, deploy, entscheidung, doku, ops.

## [2026-12-22] doku | Stolperfalle: Cloudflare überschreibt Browser-Cache-Zeit
Pod schickt `max-age=60`, Cloudflare macht `14400` daraus. Abhilfe im Dashboard: Browser Cache TTL → „Respect Existing Headers“.

## [2026-12-22] fix | Browser-Cache für Frontend-Dateien 60 s statt 24 h
Quarkus schickte `immutable, max-age=86400`; Änderungen erschienen erst nach einem Tag oder hartem Reload. Jetzt `quarkus.http.static-resources.max-age=60S`, Test `StaticResourceCachingTest`.

## [2026-12-22] feature | Story-Wiki-Seite: Export/Import wie im Dialog, ohne „Einpassen“
Knöpfe heißen auf `#/campaign/:id/wiki` jetzt „Als JSON exportieren“ / „JSON importieren“, Export ist bei leerem Wiki gesperrt. Knopf „Einpassen“ entfernt.

## [2026-12-22] fix | Deploy leert den ganzen Cloudflare-Cache
Vorher nur `/` und `/index.html`; die Module unter `/app/` blieben bis zu 24 h alt (`immutable`). Jetzt `purge_everything`.

## [2026-12-22] feature | Story-Wiki im Story-KI-Dialog aufklappbar
Schritt 4 zeigt „Alle Wiki-Seiten (n)“ mit Pfeil; aufgeklappt stehen alle Kategorien und Seiten da.

## [2026-12-22] feature | MCP: Kopier-Prompt und Story-Wiki für externe KIs
Externe KIs erstellen Kampagnen nach demselben Fragebogen wie der Kopier-Prompt (`get_campaign_guide`, Prompt `new_campaign`) und lesen/schreiben das Story-Wiki per MCP. Details in `docs/mcp-server.md`.

## [2026-12-22] feature | Demo-Kampagne für den Story-Generator (nur dev)
`DevStoryDemoSeed` legt beim Start von quarkus:dev für Max „Die Laternen von Morvhal“ mit Story-Wiki an. Test räumt seine Kampagne auf, sonst bricht `CampaignStoryLengthTest`.

## [2026-12-22] feature | Story-Wiki als JSON exportieren und importieren
Knöpfe im Story-KI-Dialog und auf der Graph-Seite. Import ergänzt und überschreibt gleiche Titel nach Rückfrage, löscht nichts.

## [2026-12-21] feature | Story-Wiki als Netzwerk-Graph
Versteckte Seite `#/campaign/:id/wiki`: Seiten als Knoten, Erwähnungen als Linien, Suche, Filter, Bearbeiten. Kein Link in der App.

## [2026-12-18] feature | Story-Generator mit Story-Wiki und Originalitäts-Check
DM erzeugt Story-Inhalte mit eigenem Schlüssel (BYOK, produktiv), Kontext aus dem neuen Story-Wiki pro Kampagne. Günstiges Modell mit Websuche prüft auf Übernahmen; Originalitätsregel in Prompt, Skill und Kopier-Prompt festgeschrieben.

## [2026-12-18] doku | LLM-Wiki angelegt
Wiki unter `docs/wiki/`, Schema in `CLAUDE.md`, Prüfskript `scripts/wiki-pruefen.mjs`. Rohquellen bleiben unverändert.

## [2026-12-08] feature | KI-Kampagnen-Assistent
Prompt mit 8 Rückfragen, eine Frage nach der anderen; Ergebnis einfügen und übernehmen.

## [2026-11-23] feature | DM-Arbeitsbereich, Story 5000 Zeichen, llms.txt-Skill
Andockbare Panels in der GM-Ansicht; `campaign.story` auf 5000 Zeichen erweitert; Agent-Skill auf der Startseite.

## [2026-11-22] feature | KI-Anbieter-Login und Chat (Testseite)
BYOK mit OpenAI/Anthropic, Schlüssel nur im Speicher.

## [2026-10-20] deploy | Kontolöschung in Prod aktiviert
`ACCOUNT_DELETION_ENABLED=true`, Workflow verlangt seitdem explizit true/false.

## [2026-10-16] fix | Passwort-Wiederherstellung auf Keycloak 26.8.1
Lokalisiertes Theme; 26.5.0 wegen CVE-2026-18963 gesperrt.

## [2026-10-12] feature | Kontolöschung und Sitzungswiederherstellung fertig
Quarkus 3.40.1; Changes `fix-account-deletion-flow`, `stabilize-live-session-recovery` archiviert.

## [2026-10-01] deploy | Öffentliches Edge-Routing über VPS
Cloudflare → VPS → LeoCloud; Change archiviert am 2026-10-02.

## [2026-09-28] doku | Spezifikations-Audit abgeschlossen
Basis-Specs veröffentlicht (09-22), sechs Zukunftspläne (09-23 bis 09-25).

## [2026-09-23] feature | Kubernetes-DevBox

## [2026-06-23] deploy | Dev-Umgebung dev.dicekeeper.net (Branch develop)

## [2026-06-16] feature | Entwürfe in sessionStorage, maxPlayerCount ≥ 1

## [2026-05-28] feature | Mehrere Karten pro Kampagne

## [2026-05-27] feature | Konto- und Kampagnenlöschung (erste Fassung)

## [2026-04-15] entscheidung | imagor mit signierten URLs
