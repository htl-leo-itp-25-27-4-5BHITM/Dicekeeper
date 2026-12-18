---
titel: Offene Punkte
stand: 2026-12-18
code: [openspec/changes]
quellen: [docs/specification/overview.md, docs/specification/decisions.md, docs/specification/handoff.md, openspec/changes]
---
# Offene Punkte

Alle offenen Punkte stehen hier ([Überblick](ueberblick.md)). Erledigte werden gelöscht und kommen ins [Log](log.md).

## Produkt (OpenSpec-Changes, Reihenfolge laut Roadmap)
| # | Change | Tasks | Blockiert durch |
|---|---|---|---|
| 1 | `add-campaign-content-and-session-records` (NPC/Orte/Quests/Lore, Sitzungshistorie) | 0/15 | nichts, **als Nächstes** |
| 1b | `add-rule-assistance` (SRD 5.2.1, Zitate) | 0/23 | nichts; externer Anbieter erst nach Konfig-Entscheidung |
| 2 | `add-combat-automation-and-character-progression` | 0/20 | #1 |
| 2b | `add-discord-integration` (nur ausgehender Text) | 0/32 | #1 + Discord-Konfiguration |
| 3 | `add-ai-campaign-assistance-and-session-recaps` | 0/27 | #1, #2 + KI-Konfiguration |
| 4 | `add-audio-transcription` | 0/32 | #1, #3 + Sprachdienst-Konfiguration |

Start mit `openspec-apply-change add-campaign-content-and-session-records`.

## Korrekturen am Ist-Stand
- Charaktere ohne Besitzer: `correct-character-library-boundaries`, bisher nur ein Proposal ohne Design und Tasks.
- Server prüft Kampagnenstart, Point-Buy und Charaktername nicht. `started:false` ist erlaubt.
- Nebel kann jedes Mitglied speichern (Spec: nur DM). Uploads erlauben SVG und prüfen nur die Endung (Spec: nur dekodiertes JPEG/PNG).
- Weitere der 49 Abweichungen DEV-* (Konto, Kampagne, Mitgliedschaft, Medien, Live, Ansichten, Sync): Liste in `git show 4aad22a:docs/specification/evidence.md`, Übersicht in `coverage.md`.

## Offene Entscheidungen (Gates)
- Messbare Ziele für Ansichten und Sync: Browser-Matrix, Viewports, Barrierefreiheit, Latenz, Kapazität, Verfügbarkeit. Blockiert Korrekturen an Ansichten und Sync.
- KI-Produktion: Anbieter/Modell, Grenzen, Kosten, Aufbewahrung.
- Regelhilfe: Anbieter für Erklärungen und Grenzen.
- Audio: Sprachdienst, Region, Grenzen, Löschung, kein Training.
- Discord: Bot-Identität, Zugangsdaten, Rechte, Rate-Limits, Testumgebung.

## Technik und Doku
- DEV-Abweichungsliste wiederherstellen (`evidence.md` ersetzt, Links in `coverage.md` tot).
- Aktiven Duplikat-Change `route-public-traffic-through-vps` (14/18) prüfen: archivieren oder entfernen (nur nach Rückfrage).
- README: Toolstack und imagor-Abschnitt veraltet.
- DM-Arbeitsbereich: 4 Browsertests und Test mit echtem Backend und mehreren Spielern stehen aus.
- KI-Testseite wieder entfernen, wenn sie nicht mehr gebraucht wird (Schritte in `docs/ki-testseite.md`).
- Live-Zustand überlebt keinen Neustart (gewollt, aber bei Skalierung beachten).
