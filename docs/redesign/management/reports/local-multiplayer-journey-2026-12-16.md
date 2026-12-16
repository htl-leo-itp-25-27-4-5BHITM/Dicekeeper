# Lokale Multiplayer-/SSE-Abnahme

Stand: 2026-12-16
Umgebung: Quarkus Dev auf `http://localhost:8080`, isolierter Keycloak-Container auf Port 8180

Die Prüfung verwendete zwei getrennte Playwright-Browserkontexte und zwei lokale Keycloak-Testkonten. Die Zugangsdaten wurden nur über Prozessumgebungsvariablen verwendet und nicht in Git gespeichert. Die erzeugte Kampagne, der Charakter und alle Testdaten wurden nach dem Lauf bereinigt.

## Nachgewiesene Schritte

| Schritt | Ergebnis |
|---|---|
| Zwei getrennte Benutzer authentifiziert | PASS |
| DM erstellt öffentliche Kampagne | PASS |
| Spieler ist beigetreten | PASS |
| Charakter erstellt, eingereicht und durch DM genehmigt | PASS |
| Kampagne gestartet | PASS |
| DM- und Spieleransicht gleichzeitig verbunden | PASS |
| Turn-Synchronisierung | PASS |
| HP-Broadcast | PASS |
| Würfelergebnis-Broadcast | PASS |
| Gemeinsame Table-Ansicht geöffnet | PASS |
| SSE-Fehler absichtlich ausgelöst | PASS |
| Automatische Wiederverbindung und Snapshot-Recovery | PASS |
| Testdaten bereinigt | PASS |

## Beobachtete SSE-Ereignisse

| Ereignis | Anzahl |
|---|---:|
| `connected` | 2 |
| `turn` | 1 |
| `hp` | 1 |
| `dice` | 1 |
| SSE-Quellen vor/nach Recovery | 1 / 2 |

Ergebnis: **`LOCAL_MULTIPLAYER_RESULT verdict=pass`**.
