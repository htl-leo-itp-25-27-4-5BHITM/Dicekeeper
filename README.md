---

## Projektteam

### Frontend

- Simeon Hörtenhuber
- Tanja Hochhuber

### Backend

- Daniel Mahringer
- Niklas Satzinger

---

## Projektauftraggeber

- Dietmar Steiner
- Christian Aberger
- Dejan Sivak

---

## Ausgangssituation

Pen-&-Paper-Rollenspiele wie *Dungeons & Dragons* leben davon, dass ein Dungeon Master (DM) die Geschichte erzählt, Quests vorbereitet und flexibel auf Spielerentscheidungen reagiert. Diese Rolle ist äußerst kreativ, aber auch zeitintensiv und erfordert viel Erfahrung.

Gleichzeitig schreckt genau das viele Spielergruppen ab: Wenn niemand Lust oder Zeit hat, Dungeon Master zu sein, kann ein Abenteuer gar nicht erst stattfinden. Besonders Neueinsteiger sind dadurch oft überfordert.

---

## Problemstellung

Aktuell fehlen Dungeon Mastern digitale Helfer, die sie bei der Organisation und Durchführung einer Spielsitzung unterstützen. Zwar gibt es einzelne Tools (z. B. Würfel-Simulatoren oder Regel-Nachschlagewerke), aber kaum ein System, das diese sinnvoll kombiniert und um moderne Technologien wie KI und Sprachsteuerung erweitert.

Es fehlt also eine Lösung, die:

- **Kampfszenen übersichtlich verwaltet** (Interaktiv, Health Bars, Boss-Kämpfe),
- **Questideen und Geschichten** dynamisch entstehen lässt,
- **Regelwerke schnell verfügbar macht** und bei Fragen unterstützt,
- **Audio-Eingaben** erkennt und verarbeitet,
- und sowohl **vor Ort als auch online** (z. B. über Discord) nutzbar ist.

---

## Ziele

Mit Dicekeeper soll ein modernes Tool entstehen, das Dungeon Mastern bei der Spielleitung unterstützt und so den Einstieg erleichtert und gleichzeitig erfahrenen DMs mehr Freiraum für die eigentliche Kreativität gibt.

Dicekeeper ist eine **Web-App**, die Dungeon Mastern folgende Möglichkeiten bietet:

- **Kampfübersicht** mit Initiative-Tracker, Health Bars und strukturierter Darstellung für alle Spieler.
- **Drei Ansichten**: DM-Ansicht (volle Kontrolle), Spieler-Ansicht (reduziert), sowie eine **Übersichtsansicht** (für z. B. einen zentralen Bildschirm im Raum).
- **Quest- und Storyunterstützung**: KI-gestützte Ideen oder Presets für Geschichten.
- **Karten- und NPC-Verwaltung**: Visualisierungen von Orten und Charakteren.
- **Regelwerk-Schnellhilfe**: Unterstützung bei Regelfragen direkt im Spiel.
- **Audioauswertung**: Sprachsteuerung, damit der Dungeon Master nicht ständig tippen oder klicken muss.
- **Optimierung für Mobile/Tablet**, damit Spieler nicht zwingend mit Laptops am Tisch sitzen müssen.

Langfristig ist auch eine **Discord-Integration** geplant, damit Gruppen online zusammenspielen können.

---

## Abgrenzung

Dicekeeper **ersetzt nicht den Dungeon Master**, sondern versteht sich als **Assistenzsystem**. Der kreative Kern bleibt beim DM, Dicekeeper liefert Unterstützung, Struktur und Inspiration.

---

## Risiken

- **KI-Ausgaben**: Story- oder Regelfragen können fehlerhaft interpretiert werden.
- **Audioerkennung**: Probleme bei Spracherkennung oder Hintergrundgeräuschen.
- **API-Kosten**: Nutzung der OpenAI API kann laufende Kosten verursachen.
- **Komplexität**: Hohe Feature-Dichte erfordert gute Planung und Umsetzung.

---

## Möglichkeiten / Vorteile

- **Einstieg erleichtern**: Neue Gruppen können leichter starten, auch wenn niemand Erfahrung als Dungeon Master hat.
- **Entlastung für erfahrene DMs**: Mehr Fokus auf das Erzählen und Interagieren, weniger auf Verwaltung.
- **Strukturierte Kämpfe**: Große Combats können übersichtlicher abgewickelt werden.
- **Flexibilität**: Unterstützung sowohl am Spieltisch als auch online über Discord.
- **Open Source Potenzial**: Möglichkeit, Dicekeeper nach Projektabschluss öffentlich bereitzustellen und von einer Community weiterentwickeln zu lassen.

---

## Toolstack

- **Frontend:** React.js
- **Backend:** Quarkus, Quinoa
- **Integration:** Discord.js
- **Datenbank:** PostgreSQL
- **Authentifizierung:** Keycloak
- **KI-Features:** OpenAI API

---

## Lokale Entwicklung mit Keycloak

Für die lokale Entwicklung läuft der Browser-Login standardmäßig über `http://localhost:8000`. Dieses lokale Endpoint ist ein kleiner Reverse-Proxy auf das gemeinsame Keycloak unter `https://auth.dicekeeper.net`, damit lokale Authentifizierung konsequent auf `localhost` bleibt. PostgreSQL kann weiterhin per `kubectl port-forward` aus dem Schul-Cluster verwendet werden.

### Voraussetzungen

- Zugriff auf den richtigen Kubernetes-Cluster und Namespace
- funktionierendes `kubectl`
- eine lokale `.env` Datei im Projektverzeichnis

### Verwendete lokale Ports

- PostgreSQL: `localhost:5432`
- Keycloak (optional): `localhost:8000`
- Dicekeeper lokal: `http://localhost:8080`

### Port-Forward starten

Das Skript [scripts/port-forward-start.sh](scripts/port-forward-start.sh) startet standardmäßig:

- `svc/postgres` auf `5432`
- einen lokalen Keycloak-Proxy auf `localhost:8000`

Direkt starten mit:

```bash
./scripts/port-forward-start.sh
```

Falls du statt des lokalen Proxys einen rohen Keycloak-Port-Forward auf `localhost:8000` willst, aktiviere ihn explizit:

```bash
PORT_FORWARD_KEYCLOAK=1 ./scripts/port-forward-start.sh
```

Oder wie bisher über Quarkus Dev Mode:

```bash
./mvnw quarkus:dev
```

### Benötigte `.env` Werte

Beispiel:

```env
DEV_KEYCLOAK_AUTH_SERVER_URL=http://localhost:8000/realms/dicekeeper
KEYCLOAK_CLIENT_ID=dicekeeper-web
KEYCLOAK_CLIENT_SECRET=...
KEYCLOAK_STATE_SECRET=...
```

Wenn du stattdessen gegen eine andere lokale Keycloak-Instanz oder einen anderen Port entwickeln willst, passe `DEV_KEYCLOAK_AUTH_SERVER_URL` entsprechend an, zum Beispiel auf `http://localhost:8180/realms/dicekeeper`.

### Keycloak Client Einstellungen für lokal

Der Keycloak-Client muss Redirects für die lokale App erlauben. Mindestens diese URLs sollten im Client eingetragen sein:

- Valid redirect URIs: `http://localhost:8080/api/auth/callback`
- Valid post logout redirect URIs: `http://localhost:8080/*`
- Web origins: `http://localhost:8080`

Dicekeeper verwendet bewusst einen festen OIDC-Callback statt dynamischer Redirect-URIs. Dadurch muss im Keycloak-Client lokal genau `http://localhost:8080/api/auth/callback` erlaubt sein.

### Login Flow lokal testen

1. `kubectl` Verbindung prüfen.
2. `./scripts/port-forward-start.sh` oder `./mvnw quarkus:dev` starten.
3. [http://localhost:8080](http://localhost:8080) öffnen.
4. Auf Login klicken.
5. Nach erfolgreichem Keycloak-Login wirst du zurück zu Dicekeeper geleitet und der Player wird automatisch synchronisiert.

### Charakterdaten nach einem Datenbank-Reset

Beim Produktionsstart erstellt bzw. aktualisiert Hibernate zuerst das Schema. Danach
ergänzt [import.sql](src/main/resources/import.sql) fehlende Klassen, Hintergründe und
Attribute. Der Import erhält bestehende IDs und lässt sich wiederholt ausführen.
Spielerkonten entstehen über Keycloak.

Die [Fremdschlüssel-Migration](src/main/resources/database/foreign-keys.sql) läuft
auch bei einem lokalen PostgreSQL-Schema-Update und prüft bestehende Beziehungen.
Bei alten Charakterentwürfen wird die
Platzhalter-ID `0` für Klasse und Hintergrund zu `NULL`. Ein vorhandener ungültiger
Verweis mit einer echten ID lässt die Migration zurückrollen; er muss vor dem
nächsten Start korrigiert werden.

Für eine eigene, leere PostgreSQL-Datenbank kannst du denselben Import im Dev-Modus
beim Start einschalten.

```bash
DICEKEEPER_SKIP_LOCAL_PORT_FORWARDS=1 \
DEV_DB_JDBC_URL=jdbc:postgresql://localhost:55432/dicekeeper \
DICEKEEPER_DATABASE_INITIALIZE_CHARACTER_DATA=true ./mvnw quarkus:dev
```

Setze die URL, `DEV_DB_USERNAME` und `DEV_DB_PASSWORD` passend zu deiner lokalen Instanz.

## Entwicklungsbox auf Kubernetes

Die persistente Kubernetes-Entwicklungsbox fuer Build, Test und Quarkus Dev Mode ist in
[docs/development-box.md](docs/development-box.md) dokumentiert.

Der `main`-Deploy aktualisiert nur Production. Die Entwicklungsbox hat einen eigenen Workflow
und bleibt bestehen. Sie verwendet die Produktions-Secrets fuer Datenbank und Keycloak;
ein manuell gestarteter Quarkus-Prozess kann dadurch Live-Daten veraendern.
Die bisherige Dev-App unter `dev.dicekeeper.net` wird von der Pipeline nicht mehr aktualisiert.
Ein Push entfernt bereits laufende Dev-Ressourcen im Cluster nicht automatisch.

## Imagor auf Kubernetes

Für Bild-Resizing und WebP-Ausgabe läuft `imagor` im Cluster als eigener Service statt im Dicekeeper-Container.

- Manifest-Dateien: [k8s/imagor-deployment.yaml](k8s/imagor-deployment.yaml) und [k8s/imagor-service.yaml](k8s/imagor-service.yaml)
- Ingress-Pfad: `https://dicekeeper.net/imagor/...`
- Originale Uploads kommen weiterhin aus dem gemeinsamen PVC `dicekeeper-uploads`
- Verarbeitete Varianten werden im `imagor`-Pod in einem `emptyDir` zwischengespeichert

Die Docker-Doku aus dem `imagor`-Projekt wurde dabei direkt auf Kubernetes übersetzt:

- `docker run -p 8000:8000 ...` wird in Kubernetes zu `containerPort: 8000` plus eigenem `Service`
- Docker-Umgebungsvariablen wie `FILE_LOADER_BASE_DIR` oder `IMAGOR_UNSAFE` bleiben in Kubernetes einfach `env:` Einträge im Pod
- Docker-Volumes werden zu `volumeMounts` und `volumes`

Wichtige gesetzte Variablen:

- `SERVER_PATH_PREFIX=/imagor`, damit der Service sauber unter dem Ingress-Pfad läuft
- `FILE_LOADER_BASE_DIR=/mnt`, damit URLs wie `/imagor/.../uploads/maps/datei.png` direkt auf `/mnt/uploads/...` aufgelöst werden
- `HTTP_LOADER_DISABLE=1`, damit keine beliebigen externen Bild-URLs geladen werden
- `IMAGOR_UNSAFE=1`, weil Dicekeeper aktuell noch keine signierten `imagor`-URLs erzeugt

Beispiel für eine Karten-URL im Cluster:

```text
/imagor/unsafe/fit-in/1200x900/filters:format(webp):quality(85)/uploads/maps/campaign-123.png
```

Lokal auf `localhost` verwendet das Frontend weiter direkt `/uploads/...`, damit die Entwicklung auch ohne laufenden `imagor`-Container funktioniert.
