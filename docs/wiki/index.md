---
titel: Index
stand: 2026-12-22
code: []
quellen: []
---
# Wiki-Index

Eine Zeile pro Seite. Erst hier suchen, dann nur die passenden Seiten öffnen.

## Allgemein
- [ueberblick](ueberblick.md): was Dicekeeper ist, Team, Stand 2026-12, was als Nächstes kommt
- [offene-punkte](offene-punkte.md): Roadmap der 6 Changes mit Taskzahlen, Korrekturen, Gates, Doku-Schulden
- [befehle](befehle.md): quarkus:dev, Port-Forward, mvnw test `-P '!dev'`, npm test/verify, Deploy, DevBox
- [quellen](quellen.md): Rohquellen (README, openspec, docs/specification, Runbooks) mit „Lesen, wenn …“
- [glossar](glossar.md): DM, Cockpit, Tischansicht, Charakterstatus, Marker, Snapshot, DEC/DEV, BYOK
- [log](log.md): Chronik (neueste oben)

## Komponenten
- [backend](komponenten/backend.md): Quarkus 3.40.1, Java 21, Pakete ↔ REST-Pfade, Konfig-Profile
- [frontend](komponenten/frontend.md): Vanilla-JS, Hash-Routen, views/components/services, Browser-Speicher
- [datenbank](komponenten/datenbank.md): PostgreSQL (nicht MariaDB), H2 in Tests, `update`-Schema, Startup-Reparaturen
- [auth-keycloak](komponenten/auth-keycloak.md): OIDC web-app, `/api/auth/callback`, Proxy :8000, 499, Spieler-Sync, `.env`
- [ki](komponenten/ki.md): 4 KI-Wege, AiGateway, Anbieter, Grenzen 60 Msg/12k/120k/16k Tokens, TTL 12 h
- [live-sync](komponenten/live-sync.md): SSE, nach Commit senden, Heartbeat 20 s/45 s, Reconnect 1-2-5-10 s, Ereignisnamen
- [medien-imagor](komponenten/medien-imagor.md): Upload-Ordner, JPG/PNG/SVG, 100 MB, `/img` → signiertes imagor
- [deployment](komponenten/deployment.md): main→Prod, develop→Dev, deploy.yml-Ablauf, GHCR, Secrets, Pflichtvariablen
- [devbox](komponenten/devbox.md): DevBox im Cluster, UID 10001, `start-dicekeeper-dev`, devbox.sh
- [edge-routing](komponenten/edge-routing.md): Cloudflare → VPS → LeoCloud, Ingress-Namen, Forwarded-Host aus
- [tests](komponenten/tests.md): JUnit/H2 (18), Vitest (13), Playwright (7, simuliert), Optionen

## Systeme (Fachlogik)
- [rollen-und-sichtbarkeit](systeme/rollen-und-sichtbarkeit.md): DM/PLAYER, wer darf welche Aktion (Tabelle), Charaktere ohne Besitzer
- [kampagnen](systeme/kampagnen.md): Grenzen 1000/5000/≥1, Beitritt nur öffentlich, Start nur im Frontend geprüft, 5 Karten, Löschen
- [charaktere-und-pruefung](systeme/charaktere-und-pruefung.md): Point-Buy 27 (8–15), Status NONE/PENDING/APPROVED/REJECTED, Benachrichtigungen
- [gruppenentscheidungen](systeme/gruppenentscheidungen.md): Ja/Nein, totalPlayers beim Anlegen, Gleichstand = Ja, 409/400
- [karten-fog-of-war](systeme/karten-fog-of-war.md): Marker-Typen, 0–1-Koordinaten, Gruppieren/Teilen, Nebel 256², Undo 20
- [live-spiel](systeme/live-spiel.md): Zug, HP 0…max (Standard 999), init-hp einmalig, Würfel vom Client, Reset
- [live-sitzung-wiederherstellung](systeme/live-sitzung-wiederherstellung.md): vollständiger Snapshot (4 Teile), 499 → ein Login, Polling 30 s
- [konto-loeschung](systeme/konto-loeschung.md): Marker-Zustände, Wächter gegen Neuanlage, P7D/PT8H, manage-users
- [passwort-wiederherstellung](systeme/passwort-wiederherstellung.md): nur Keycloak 26.8.1, Gates vor „Passwort vergessen“, Verifier
- [benachrichtigungen](systeme/benachrichtigungen.md): 3 Typen aus der Charakterprüfung, API, Polling 30 s
- [spielernotizen](systeme/spielernotizen.md): localStorage `notes_<c>_<p>`, 500 ms, kein Server
- [dm-arbeitsbereich](systeme/dm-arbeitsbereich.md): 5 Panels, Vorlagen, < 700 px kompakt, localStorage-Schlüssel
- [ki-kampagnen-assistent](systeme/ki-kampagnen-assistent.md): 8 Fragen, Austauschformat, Parser-Regeln, Grenzen 80/1000/5000
- [story-wiki-graph](systeme/story-wiki-graph.md): versteckte Seite #/campaign/:id/wiki, Graph nach Erwähnungen, Zoom 0,25–3×, Bearbeiten
- [story-wiki-export-import](systeme/story-wiki-export-import.md): JSON-Format v1, Import ergänzt/überschreibt, löscht nie, 200 Seiten, 10 MB
- [story-generator](systeme/story-generator.md): Story-KI + Story-Wiki, 6 Arten, 5000/1500, 200 Seiten, Check Haiku/gpt-5-mini ≤ 3 Suchen, Urteile

## Stolperfallen
- [auth-und-login](stolperfallen/auth-und-login.md): Port 8000, Callback, 499, Refresh-Rennen, Keycloak-Version
- [deployment-und-k8s](stolperfallen/deployment-und-k8s.md): deploy.sh `git add -A`, Secrets neu, `-P '!dev'`, Edge-Ingresses, Schema-Update
- [live-und-daten](stolperfallen/live-und-daten.md): Zustand im Speicher, 1 Replica, wenig Serverprüfung, Nebel/SVG, Gleichstand
- [tests](stolperfallen/tests.md): Profil dev, Testabhängigkeiten, H2 ≠ PostgreSQL, simulierte E2E
- [doku-und-openspec](stolperfallen/doku-und-openspec.md): README veraltet, evidence.md ersetzt (4aad22a), Duplikat-Change, Skills 4×

## Entscheidungen
- [dm-assistenz-statt-ersatz](entscheidungen/dm-assistenz-statt-ersatz.md): DEC-006, KI nur Entwürfe
- [spezifikation-als-vertrag](entscheidungen/spezifikation-als-vertrag.md): OpenSpec = Soll, Code = Ist, 49 Abweichungen, OpenSpec-Ablauf
- [keycloak-als-identitaet](entscheidungen/keycloak-als-identitaet.md): DEC-010, keine Passwörter, fester Callback
- [spielzustand-fluechtig](entscheidungen/spielzustand-fluechtig.md): DEC-026, Live-Zustand nur im Speicher
- [wuerfel-selbstmeldung](entscheidungen/wuerfel-selbstmeldung.md): DEC-027, Server würfelt nicht
- [spielernotizen-lokal](entscheidungen/spielernotizen-lokal.md): DEC-029, nur localStorage
- [vanilla-js-ohne-framework](entscheidungen/vanilla-js-ohne-framework.md): kein React/Angular, eigenes Docking statt dockview
- [ki-eigener-schluessel](entscheidungen/ki-eigener-schluessel.md): BYOK, Schlüssel nur im Speicher 12 h
- [ki-assistent-per-kopieren](entscheidungen/ki-assistent-per-kopieren.md): kein KI-Aufruf, Format als Schnittstelle
- [imagor-signierte-urls](entscheidungen/imagor-signierte-urls.md): eigener Pod, signierte URLs, keine externen Bilder
- [story-originalitaet](entscheidungen/story-originalitaet.md): keine vorhandene Story übernehmen, Regel an 3 Stellen, UEBERNOMMEN sperrt
