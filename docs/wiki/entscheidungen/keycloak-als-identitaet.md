---
titel: "Entscheidung: Keycloak besitzt die Identität, fester Callback"
stand: 2026-12-18
code: [src/main/java/security, src/main/resources/application.properties]
quellen: [docs/specification/decisions.md, README.md]
---
# Keycloak besitzt die Identität (DEC-010), fester Callback

**Entscheidung:** Login, Registrierung und Passwörter liegen nur in Keycloak. Dicekeeper legt einen lokalen Spieler erst nach erfolgreichem Login an. OIDC-Rückkehr immer über den festen Pfad `/api/auth/callback`.

**Warum:** Dicekeeper soll keine Passwörter speichern. Ein fester Callback braucht im Keycloak-Client genau eine erlaubte Redirect-URI pro Umgebung statt Platzhaltern.

**Folgen:** Jede neue Umgebung (z. B. lokal, dev) braucht ihren Callback im Client. Passwort-Reset ist eine Keycloak-Aufgabe ([System](../systeme/passwort-wiederherstellung.md)). Die E-Mail ist privat (DEC-011).
