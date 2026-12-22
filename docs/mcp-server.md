# MCP-Server: externe KI bedient Dicekeeper

Mit dem MCP-Server kann eine externe KI (Claude, ChatGPT, ...) Dicekeeper **im Namen eines
angemeldeten Users** bedienen. DMs erstellen und bearbeiten Kampagnen und prüfen Charaktere,
Spieler treten öffentlichen Kampagnen bei und bauen ihren Charakter.

- Endpunkt: `https://dicekeeper.net/mcp` (dev: `https://dev.dicekeeper.net/mcp`, lokal: `http://localhost:8080/mcp`)
- Transport: Streamable HTTP (`quarkus-mcp-server-http` 2.1.0)
- Login: OAuth 2.1 über Keycloak (Realm `dicekeeper`), Bearer-Token mit den Scopes `dicekeeper:campaigns`
  und/oder `dicekeeper:characters`
- Code: `src/main/java/mcp/`. Die Logik teilen sich REST-API und MCP: `campaign/CampaignService`,
  `campaign/CharacterReviewService`, `character/CharacterCreationService`

## Tools

### Scope `dicekeeper:campaigns` (Kampagnen)

| Tool | Was es tut |
| --- | --- |
| `create_campaign` | Neue Kampagne anlegen (Name, Beschreibung, private Story, max. Spieler, öffentlich). Der User wird DM. Gibt ID und Link zurück. |
| `list_my_campaigns` | Eigene Kampagnen mit Rolle (DM/PLAYER), ohne Story. |
| `get_campaign` | Eine eigene Kampagne; Story nur für den DM. Fremde Kampagnen gelten als "nicht gefunden". |
| `update_campaign` | Nur DM: Name, Beschreibung, Story (ersetzt sie), max. Spieler, öffentlich ändern. Nur übergebene Felder ändern sich. |
| `append_to_story` | Nur DM: Abschnitt (NPC, Ort, Twist) ans Ende der privaten Story anhängen, max. 5000 Zeichen gesamt. |
| `list_campaign_members` | Mitglieder mit Rolle, Charakter und Prüfstatus. DM-Notizen sieht nur der DM und der betroffene Spieler. |
| `create_map` | Nur DM: schematische Battle-Map zeichnen. Die KI beschreibt Raster (5-Fuß-Felder), Untergrund, Bereiche (Räume, Gänge, Wald, Wasser …), Objekte (Türen, Fallen, Monster …) und Beschriftungen; Dicekeeper rendert daraus selbst ein SVG. |
| `add_map_image` | Nur DM, **nur für ChatGPT**: ein Bild, das die KI selbst generiert hat, als Karte übernehmen (PNG/JPEG, max. 20 MB). |
| `list_maps` | Nur DM: Karten der Kampagne mit Nummer (wie „Karte 1“ auf der Website), Anzahl Punkte und welche gerade angezeigt wird. |
| `select_map` | Nur DM: andere Karte für alle anzeigen. |
| `delete_map` | Nur DM: Karte samt ihrer Punkte löschen (die KI muss vorher nachfragen). |
| `list_map_points` | Nur DM: Punkte einer Karte (ohne Nummer: angezeigte Karte). |
| `add_map_point` | Nur DM: Punkt auf eine bestimmte Karte setzen (Typ `structure`, `quest`, `checkpoint`; x/y 0 bis 1). |
| `remove_map_point` | Nur DM: Punkt entfernen. |
| `start_campaign` | Nur DM: Kampagne starten wie der Button im Cockpit (Nebel, Zug, HP, Würfel werden zurückgesetzt, Punkte bleiben). Gibt den Link zum Spieltisch zurück. |

### Karten

Beide Karten-Tools legen eine ganz normale Kampagnenkarte an (wie ein Upload auf der Website): max. 5 Karten pro
Kampagne, die neue Karte wird ausgewählt (außer `select=false`), Marker und Nebel funktionieren wie gewohnt,
alle Zuschauer bekommen `campaign_updated`. Die Logik liegt in `campaign/map/CampaignMapService`, den auch der
REST-Upload benutzt.

- **`create_map`** (alle KIs): `campaign/map/MapSvgRenderer` zeichnet aus `MapSpec`. Alle Texte werden escaped,
  es gibt keine Skripte, Links oder externen Verweise; ungültige Werte werden mit einer Meldung abgelehnt, die
  der KI die erlaubten Werte nennt.
- **`add_map_image`** (nur ChatGPT): Claude und andere KIs können ein selbst erzeugtes Bild nicht an einen
  selbst hinzugefügten Connector übergeben. ChatGPT schon: das Tool hat `_meta["openai/fileParams"] = ["image"]`,
  ChatGPT schickt dann `{download_url, file_id, mime_type, file_name}`. `McpImageToolFilter` zeigt das Tool nur
  Clients, deren `clientInfo.name` `openai` oder `chatgpt` enthält (oder die keinen Namen senden).
  `campaign/map/MapImageDownloader` lädt nur per https von erlaubten Hosts (kein Redirect, keine privaten IPs),
  max. 20 MB, und speichert nur echte PNG/JPEG-Dateien (Magic Bytes).

### Kartenpunkte

Punkte gehören zu genau einer Karte (`mapPath`) und liegen dauerhaft in der Tabelle `map_marker`
(`campaign/MapMarkerRecord`, angelegt von Hibernate `update`). Die Live-Kopie bleibt in `GameState`; sie wird beim
ersten Zugriff aus der DB geladen und nach jeder Änderung gespeichert (`MapMarkerStore`). Die Website bekommt immer
nur die Punkte der angezeigten Karte; beim Kartenwechsel sendet der Server `marker_group` mit `allMarkers` der neuen
Karte. Wird eine Karte gelöscht, werden ihre Punkte mitgelöscht, ebenso beim Löschen von Kampagne oder Account.

### Prompt `campaign_with_map`

„Kampagne mit Karte erstellen“ erscheint im Prompt-Menü der KI (in Claude über **+** → Dicekeeper). Die KI fragt nach
der Idee, legt die Kampagne an und erstellt danach die Karte. Hat sie `add_map_image` (ChatGPT), fragt sie vorher,
ob ein gemaltes Fantasy-Bild oder eine gezeichnete Battle-Map gewünscht ist; sonst zeichnet sie direkt mit `create_map`.

### Scope `dicekeeper:characters` (Charaktere)

| Tool | Wer | Was es tut |
| --- | --- | --- |
| `get_character_options` | alle | Klassen, Hintergründe, Völker, Gesinnungen, Point-Buy-Regeln (27 Punkte, Werte 8 bis 15). |
| `list_joinable_campaigns` | Spieler | Öffentliche, noch nicht gestartete Kampagnen. |
| `join_campaign` | Spieler | Öffentlicher Kampagne beitreten (Spielerlimit wird geprüft). |
| `create_character` | Spieler | Charakter auf Stufe 1 erstellen und direkt beim DM einreichen (Status PENDING). |
| `get_my_character` | Spieler | Eigener Charakter mit Status und DM-Notizen. |
| `update_my_character` | Spieler | Charakter ändern, solange er nicht freigegeben ist. Ein abgelehnter Charakter wird automatisch neu eingereicht. |
| `list_pending_characters` | DM | Eingereichte Charaktere mit Werten und Backstory. |
| `approve_character` | DM | Charakter freigeben. |
| `reject_character` | DM | Mit Notizen zurückweisen, der Spieler wird benachrichtigt. |

Es gelten dieselben Regeln wie im Web-Wizard: ein Charakter pro Kampagne, nur Werte aus `get_character_options`.
Benachrichtigungen und Live-Updates (SSE `roster_updated`, `campaign_updated`) laufen wie bei der Website.
Löschen gibt es über MCP bewusst nicht. Jede schreibende Aktion wird mit OAuth-Client (`azp`) geloggt.

## Ablauf

1. User trägt `https://dicekeeper.net/mcp` in Claude/ChatGPT als Connector ein.
2. Die KI bekommt `401` mit `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource/mcp"`.
3. Das Metadata-Dokument nennt Keycloak (`authorization_servers`) und die Scopes `dicekeeper:campaigns`, `dicekeeper:characters`.
4. Die KI registriert sich per Dynamic Client Registration bei Keycloak, der User meldet sich an und bestätigt die Consent-Seite.
5. Keycloak stellt ein Access-Token mit `aud = https://dicekeeper.net/mcp` und den bestätigten Scopes aus.
6. Quarkus (OIDC-Tenant `mcp`) prüft Signatur und Audience und verlangt mindestens einen der beiden Scopes;
   jedes Tool prüft zusätzlich seinen eigenen Scope (`@RolesAllowed`). Die Tools laufen als dieser User.

Der Browser-Login (Tenant `default`, web-app) bleibt unverändert.

## Keycloak einrichten (einmalig, Realm `dicekeeper`)

### 1. Client Scope `dicekeeper:campaigns`

*Client scopes → Create client scope*

- Name: `dicekeeper:campaigns`, Type: **Optional**, Protocol: OpenID Connect
- Display on consent screen: **an**, Consent screen text: `Kampagnen in Dicekeeper erstellen und lesen`
- Include in token scope: **an**

Im Scope unter *Mappers → Configure a new mapper → Audience*:

- Name: `mcp-audience-prod`, Included Custom Audience: `https://dicekeeper.net/mcp`, Add to access token: **an**
- Zweiter Mapper `mcp-audience-dev` mit `https://dev.dicekeeper.net/mcp` (dev nutzt denselben Realm)

### 1b. Client Scope `dicekeeper:characters`

Genauso wie `dicekeeper:campaigns` anlegen:

- Name: `dicekeeper:characters`, Type: **Optional**, Display on consent screen: **an**,
  Consent screen text: `Charaktere in Dicekeeper erstellen und prüfen`, Include in token scope: **an**
- Dieselben Audience-Mapper wie bei `dicekeeper:campaigns` (`https://dicekeeper.net/mcp`, ggf. `http://localhost:8080/mcp`)
- In *Clients → Client registration → Allowed Client Scopes* ebenfalls hinzufügen

Wer schon verbunden ist, muss den Connector in Claude/ChatGPT einmal trennen und neu verbinden,
damit das neue Token auch `dicekeeper:characters` enthält.

### 2. Dynamic Client Registration erlauben

*Clients → Client registration → Anonymous access policies*

- **Trusted Hosts**: `claude.ai`, `chatgpt.com` (für lokale Tests zusätzlich `localhost`)
  - Host Sending Client Registration Request Must Match: **aus** (Anfragen kommen von den Servern der Anbieter)
  - Client URIs Must Match: **an** (Redirect-URIs nur auf diese Hosts)
- **Allowed Client Scopes**: `dicekeeper:campaigns` hinzufügen, Allow Default Scopes: **an**
- **Consent Required**: aktiv lassen (User sieht immer, wer was darf)
- **Max Clients Limit**: z.B. 200

Redirect-URIs der Anbieter (zur Kontrolle):

- Claude (Web, Desktop, Mobile): `https://claude.ai/api/mcp/auth_callback`
- ChatGPT: `https://chatgpt.com/connector_platform_oauth_redirect`
- Claude Code / MCP Inspector: `http://localhost:<port>/callback` bzw. `http://localhost:6274/oauth/callback`

Optional, experimentell: Keycloak 26.8 kann mit `--features=cimd` Client ID Metadata Documents.
Dann registriert sich Claude ohne DCR (weniger Clients in Keycloak). ChatGPT-CIMD unterstützt Keycloak
laut Doku noch nicht, daher bleibt DCR die Basis.

### 3. Prüfen

- Access-Token enthält `email` (Default-Scope `email`), sonst legt Dicekeeper einen Ersatz-Account an.
- Zugriff widerrufen: Keycloak-Kontoverwaltung → *Applications*, oder Admin → *Clients* → Client löschen.

## Konfiguration (application.properties)

| Property / Env | Default | Zweck |
| --- | --- | --- |
| `DICEKEEPER_PUBLIC_URL` | `https://dicekeeper.net` (dev-Profil: `http://localhost:8080`) | Links in Tool-Antworten |
| `DICEKEEPER_MCP_RESOURCE_URL` | `${public-url}/mcp` | Muss exakt der Connector-URL entsprechen (Audience + Metadata `resource`) |

| `dicekeeper.mcp.image-clients` | `openai,chatgpt` | Teile des MCP-Client-Namens, die `add_map_image` sehen |
| `dicekeeper.mcp.image-download-hosts` | `*.oaiusercontent.com,*.openai.com,*.chatgpt.com,oaisdmntpr*.blob.core.windows.net` | Hosts, von denen `add_map_image` Bilder lädt. Abgelehnte Hosts stehen im Log (`download refused for host`). |

`k8s/dev/deployment.yaml` setzt `DICEKEEPER_PUBLIC_URL=https://dev.dicekeeper.net`. Prod braucht nichts.

## Lokal testen

1. `./mvnw quarkus:dev` (Keycloak per Port-Forward wie gewohnt).
2. Im Keycloak oben `localhost` als Trusted Host und einen Audience-Mapper `http://localhost:8080/mcp` ergänzen.
3. `npx @modelcontextprotocol/inspector` → Transport *Streamable HTTP*, URL `http://localhost:8080/mcp` → *Open Auth Settings* → *Quick OAuth Flow*.
4. `tools/list` zeigt die drei Tools; `create_campaign` aufrufen, Kampagne erscheint unter *Meine Kampagnen*.

Danach auf dev: in Claude *Einstellungen → Connectors → Benutzerdefinierten Connector hinzufügen* →
`https://dev.dicekeeper.net/mcp`. In ChatGPT: *Einstellungen → Apps → Entwicklermodus* → App mit derselben URL.

## Automatische Tests

- `mcp/CampaignMcpToolsTest`: Tools-Logik (DM-Rolle, Validierung, fremde Kampagnen verborgen, Story nur für DM).
- `mcp/CharacterMcpToolsTest`: Beitreten, Charakter erstellen und einreichen, Point-Buy/Volk/Klasse geprüft,
  ein Charakter pro Kampagne, DM-Prüfung mit Benachrichtigungen, Nachbessern und Neu-Einreichen, Scope-Pflicht.
- `mcp/McpEndpointSecurityTest`: echter HTTP-Ablauf mit Mock-OIDC-Server: 401 + `resource_metadata`,
  falsche Audience → 401, fehlender Scope → 403 `insufficient_scope`, Metadata-Dokument, `create_campaign`
  und Charakter-Erstellung über JSON-RPC, keine `null`-Felder in Antworten.
- `campaign/CampaignReviewRestTest`: die REST-Endpunkte verhalten sich nach dem Umbau gleich.
- `campaign/map/MapSvgRendererTest`: Rendern, Escaping (kein Skript/Markup über Texte), Validierung, Bild-Erkennung.
- `mcp/MapPointsMcpToolsTest`: Punkte pro Karte, Speicherung über einen Neustart, Karte löschen samt Punkten,
  Website sieht nur Punkte der angezeigten Karte, Kampagne starten (einmal, nur DM).
- `mcp/MapMcpToolsTest`: nur DM, 5-Karten-Limit (auch vor jedem Download), fremde/unsichere Download-URLs abgelehnt,
  Bild-Tool nur für ChatGPT. `McpEndpointSecurityTest` prüft `create_map` über HTTP, den Prompt und das
  `openai/fileParams`-Schema.

## Spätere Phasen (Ideen)

Live am Spieltisch (Initiative, HP, Würfel, Abstimmungen), Spieler einladen, Prompts und Regeldaten als MCP-Ressourcen. Jede Phase bekommt einen
eigenen Scope (z.B. `dicekeeper:sessions`) und eigene Tools mit `@RolesAllowed("<scope>")`.
