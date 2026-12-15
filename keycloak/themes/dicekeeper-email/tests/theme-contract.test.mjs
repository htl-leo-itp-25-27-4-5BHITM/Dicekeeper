import assert from "node:assert/strict";
import { test } from "node:test";
import { validateTheme } from "./theme-validator.mjs";

test("Dicekeeper Keycloak theme satisfies its scoped contracts", () => {
  assert.deepEqual(validateTheme(), []);
});
