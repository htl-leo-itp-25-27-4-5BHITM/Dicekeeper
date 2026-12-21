---
titel: Tests
stand: 2026-12-18
code: [src/test, tests, playwright.config.js, vitest.config.js, scripts/serve-client.mjs]
quellen: [package.json, docs/dm-workspace.md, docs/specification/evidence.md]
---
# Tests

| Art | Ort | Werkzeug | Start |
|---|---|---|---|
| Java | `src/test/java` (18 Dateien: Kontolöschung, Kampagnenvalidierung, GameState, KI-Testseite, Keycloak-Admin) | JUnit + RestAssured, H2, `quarkus-test-security` | `./mvnw -P '!dev' test` |
| JS-Unit | `tests/js` (13 Dateien) | Vitest + jsdom | `npm run test:js` |
| Browser | `tests/e2e` (7 Specs) | Playwright 1.63, statischer Server `scripts/serve-client.mjs` | `npm run test:browser` |

- Im Testprofil ist OIDC aus. Identitäten kommen per `@TestSecurity`.
- E2E-Tests simulieren API und SSE mit Fixtures (`tests/e2e/fixtures`). Sie testen nicht gegen ein echtes Backend.
- Playwright-Optionen: `PLAYWRIGHT_CHANNEL=msedge`, `PLAYWRIGHT_OFFLINE=1` (nur DM-Arbeitsbereich-Tests).
- Live-Prüfungen gegen echte Umgebung: `npm run verify:*` ([Befehle](../befehle.md)).

Siehe [Stolperfallen Tests](../stolperfallen/tests.md).
