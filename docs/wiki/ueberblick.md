---
titel: Überblick
stand: 2026-12-18
code: [pom.xml, src/main/java, src/main/resources/META-INF/resources/app]
quellen: [README.md, docs/specification/overview.md, git log]
---
# Überblick

**Dicekeeper** ist eine Web-App (HTL Leonding, ITP, 5BHITM), die einen menschlichen Dungeon Master bei D&D-5e-Runden unterstützt. Sie ersetzt ihn nicht ([Entscheidung](entscheidungen/dm-assistenz-statt-ersatz.md)).

- Live: `https://dicekeeper.net` (Branch `main`), Entwicklung: `https://dev.dicekeeper.net` (Branch `develop`)
- Technik: Quarkus 3.40.1 / Java 21, Vanilla-JS-SPA (kein React), PostgreSQL, Keycloak 26.8.1, imagor. Siehe [Backend](komponenten/backend.md) und [Frontend](komponenten/frontend.md).
- Team: Frontend Simeon Hörtenhuber, Tanja Hochhuber; Backend Daniel Mahringer, Niklas Satzinger.

## Was es heute kann
Login über Keycloak, Profil und Konto löschen, Charaktere bauen (27-Punkte-Kauf), Kampagnen mit bis zu 5 Karten, Beitritt zu öffentlichen Kampagnen, Charakterprüfung durch den DM, Live-Spiel (Zug, HP, Würfel, Marker, Nebel, Gruppenentscheidungen) über SSE, drei Ansichten (DM, Spieler, Tisch), anpassbarer DM-Arbeitsbereich, KI-Kampagnen-Assistent per Kopieren/Einfügen, KI-Testseite (nur Dev).

## Was gerade läuft (Stand 2026-12)
- KI-Funktionen: Kampagnen-Assistent, `llms.txt` + Skill `dicekeeper-stories`, Anbieter-Login mit eigenem Schlüssel ([KI](komponenten/ki.md)).
- Branch `feature/llms-txt-agent-skills` (Stand 2026-12-08).

## Was als Nächstes kommt
Laut Spezifikation zuerst die OpenSpec-Änderung `add-campaign-content-and-session-records`, unabhängig davon `add-rule-assistance`. Danach Kampf, Discord, KI-Recaps, Audio. Details und Abhängigkeiten: [Offene Punkte](offene-punkte.md). Weitere Doku außerhalb des Wikis: [Quellen](quellen.md).
