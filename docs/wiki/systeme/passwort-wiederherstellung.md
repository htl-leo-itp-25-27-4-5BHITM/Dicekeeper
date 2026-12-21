---
titel: Passwort-Wiederherstellung
stand: 2026-12-18
code: [keycloak, scripts/validate-password-recovery-theme.mjs, scripts/verify-password-recovery-realm.mjs, scripts/smoke-keycloak-theme.mjs]
quellen: [docs/operations/password-recovery.md, keycloak/themes/dicekeeper-email/README.md]
---
# Passwort-Wiederherstellung

Läuft komplett in Keycloak, nicht in der App. Dicekeeper speichert keine Passwörter.

**Harte Sperre:** Keycloak 26.5.0 hat CVE-2026-18963 (Umgehung des Reset-Flows). Nur **26.8.1** ist erlaubt (fester Tag, kein Rollback auf 26.5.0).

„Passwort vergessen“ nur einschalten, WENN alle Punkte stimmen:
- Server meldet genau 26.8.1. Login- und E-Mail-Theme sind `dicekeeper-email`.
- SMTP ist getestet.
- Flow Reset Credentials: Choose User, Send Reset Email (**Force login after reset = true**), Reset Password Pflicht. Conditional OTP **aus**.
- Update Password ist an. Action-Token-Lebensdauer liegt bei 1–900 s.

Prüfen: `npm run verify:password-recovery-theme`, `npm run smoke:keycloak-theme`, `npm run verify:password-recovery-realm -- --base-url https://auth.dicekeeper.net --realm dicekeeper --expect-forgot-password disabled|enabled` (braucht `KEYCLOAK_ADMIN_TOKEN` in der Umgebung, nie in der Shell-History).

Ob die Funktion live eingeschaltet ist, steht nicht im Repo: mit dem Verifier prüfen.
