# Agent 07 – Keycloak-Theme Follow-up

Stand: 2026-12-15
Status: `REVIEW`

## Scope

Geprüft und geändert wurden ausschließlich:

- `keycloak/themes/dicekeeper-email/**`
- dieser Follow-up-Bericht unter `docs/redesign/management/reports/`

Es wurden keine Realm-, Backend-, API-, Redirect- oder Authentifizierungslogikänderungen vorgenommen.

## Prüfungsergebnis

### Theme-Verträge

- Login- und Email-Themes erben weiterhin von `base` und behalten `en,de`.
- Der Login-Flow behält `url.loginAction`, Recovery-Link, Registrierung, Verify-Email und AIA-Abbruchpfade.
- Die gepinnte Keycloak-26.8.1-Passkey-Unterstützung ist wieder angebunden: `passkeys.ftl`, `conditionalUIData` und die optionale `username webauthn`-Autocomplete-Angabe.
- Social-Provider-Markup toleriert einen fehlenden Provider-Kontext.
- Fehlermeldungen sind über `aria-describedby` mit den zugehörigen Eingaben verbunden; Alerts tragen `role="alert"`.

### Email, Recovery und Fallbacks

- HTML- und Plain-Text-Mailtemplates behalten `link`, `linkExpirationFormatter(linkExpiration)` und die Ablaufanzeige.
- Verifikation, Passwort-Recovery und Required-Actions enthalten weiterhin den direkten Link als Fallback neben dem CTA.
- HTML-Mail bleibt tabellenbasiert, responsiv begrenzt und mit Keycloak-Richtung (`ltr`/`rtl`) versehen.
- Der Passwort-Recovery-Loginpfad bleibt an `url.loginAction` gebunden und bietet den Rückweg zum Login.

### Account Deletion

- `login/delete-account-confirm.ftl` wurde als eigener, zugänglicher Theme-Override ergänzt.
- Der Bestätigungs-POST bleibt an `${url.loginAction}` gebunden.
- Die Warnung ist als `role="alert"` ausgezeichnet.
- Der AIA-Abbruchbutton wird ausschließlich bei vorhandenem und aktivem `triggered_from_aia` gerendert.
- `displayMessage=true` stellt sicher, dass serverseitige Fehler nicht verborgen werden.
- Das separate Keycloak-Account-Console-Theme ist nicht Bestandteil dieses Scopes und wurde nicht geändert.

### Freigegebene Assets und Responsive Design

- Die sechs Dialograhmen-Teilstücke wurden bytegleich aus `src/main/resources/META-INF/resources/assets/dicekeeper/frames/` übernommen.
- Der vollständige `dialog-frame.webp` wird nicht mehr per `border-image` über variable Karten gestreckt; die CSS-Komposition verwendet Ecken und Kanten als wiederholbare Teilstücke.
- Die 44-px-Touchziel-, Fokus-, Reduced-Motion- und Mobile-Breakpoint-Regeln bleiben erhalten.
- Es wurden keine nicht freigegebenen externen CSS-Ressourcen ergänzt.

## Geänderte Dateien

- `keycloak/themes/dicekeeper-email/README.md`
- `keycloak/themes/dicekeeper-email/login/delete-account-confirm.ftl`
- `keycloak/themes/dicekeeper-email/login/error.ftl`
- `keycloak/themes/dicekeeper-email/login/login.ftl`
- `keycloak/themes/dicekeeper-email/login/register.ftl`
- `keycloak/themes/dicekeeper-email/login/template.ftl`
- `keycloak/themes/dicekeeper-email/login/resources/css/dicekeeper-login.css`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-corner-bottom-left.webp`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-corner-bottom-right.webp`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-corner-top-left.webp`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-corner-top-right.webp`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-edge-horizontal.webp`
- `keycloak/themes/dicekeeper-email/login/resources/img/dialog-frame-edge-vertical.webp`
- `keycloak/themes/dicekeeper-email/tests/theme-validator.mjs`

## Verifikation

Ausgeführt und bestanden:

```text
node keycloak/themes/dicekeeper-email/tests/theme-validator.mjs
Dicekeeper Keycloak theme validation passed.

node --test keycloak/themes/dicekeeper-email/tests/theme-contract.test.mjs
1 test passed, 0 failed

node --check keycloak/themes/dicekeeper-email/tests/theme-validator.mjs
passed

git diff --check -- keycloak/themes/dicekeeper-email
passed
```

Die sechs neuen Dialograhmen-Dateien wurden zusätzlich mit `cmp` gegen den autorisierten Runtime-Bestand geprüft; alle sechs Vergleiche waren identisch.

## Echter Renderlauf

Nicht ausgeführt und nicht vorgetäuscht: Das lokale Keycloak-Health-Endpunkt war nicht erreichbar und das Image `quay.io/keycloak/keycloak:26.8.1` war lokal nicht vorhanden. Daher bleibt der echte Login-/Email-/Account-Deletion-Renderlauf offen.

## Abnahme

Der Theme-Scope ist technisch geprüft, aber wegen des fehlenden echten Keycloak-Renderlaufs weiterhin `REVIEW` und nicht `APPROVED`. Für die nächste Abnahme sind ein laufender Keycloak-26.8.1-Container, aktiviertes `dicekeeper-email`-Login-/Email-Theme und ein manueller oder automatisierter Rendercheck der Login-, Recovery-, Verify-Email- und Account-Deletion-Flows erforderlich.
