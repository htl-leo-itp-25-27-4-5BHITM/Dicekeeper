---
titel: Kontolöschung
stand: 2026-12-18
code: [src/main/java/account/deletion, src/main/java/player/PlayerDeletionService.java, src/main/java/security/KeycloakAdminService.java, src/main/java/security/SecurityIdentityService.java, src/main/resources/META-INF/resources/app/services/accountDeletion.js]
quellen: [docs/operations/account-deletion.md, docs/operations/account-deletion-evidence.md, openspec/specs/account-deletion/spec.md]
---
# Kontolöschung

`DELETE /api/account` (nur eigenes Konto). In Prod seit **2026-10-20** aktiv.

## Ablauf (Marker-Zustände)
`PREPARED` → lokale Daten löschen → `LOCAL_DELETED` → Dateien löschen → `FILES_DELETED` → Keycloak-Nutzer löschen → `COMPLETED`.
- Gelöscht werden: Spieler, Avatar, Benachrichtigungen, Mitgliedschaften, **eigene Kampagnen** (mit Abhängigen), nicht mehr referenzierte Charaktere, gelistete Uploads.
- Andere Kampagnen und noch referenzierte Charaktere bleiben.
- Bei Fehler: Wiederholen über „Löschung fortsetzen“. Fehlende Dateien und Keycloak-404 zählen als erledigt.
- Marker `account_deletion_marker` speichert nur einen SHA-256-Digest des Subjects, die alte Player-ID, Zustand, Fehlerkategorie, Zeiten und relative Pfade.
- **Wächter:** WENN für ein Subject ein Marker existiert, DANN wird beim Login **kein** neuer Spieler angelegt.

## Konfiguration
| Schlüssel | Standard |
|---|---|
| `ACCOUNT_DELETION_ENABLED` | `false` (Prod-Workflow verlangt explizit true/false) |
| `ACCOUNT_DELETION_MARKER_RETENTION` | `P7D`, nie kürzer als die längste Token-/Sitzungsdauer |
| `ACCOUNT_DELETION_SESSION_WINDOW` | `PT8H` |

Keycloak-Client braucht einen Service-Account mit **nur** `realm-management/manage-users`. Im Notfall: `ACCOUNT_DELETION_ENABLED=false` und neu deployen. Den Wächter niemals entfernen. Reparatur Schritt für Schritt: `docs/operations/account-deletion.md`.
