#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const themeDirectory = resolve(fileURLToPath(new URL("..", import.meta.url)));

function read(relativePath, errors) {
  const absolutePath = join(themeDirectory, relativePath);
  if (!existsSync(absolutePath)) {
    errors.push(`missing theme file: ${relativePath}`);
    return "";
  }
  return readFileSync(absolutePath, "utf8");
}

function parseProperties(source, relativePath, errors) {
  const values = new Map();
  for (const [index, rawLine] of source.split(/\r?\n/u).entries()) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("!")) continue;
    const separator = line.search(/[:=]/u);
    if (separator < 1) {
      errors.push(`${relativePath}:${index + 1} is not a property entry`);
      continue;
    }
    const key = line.slice(0, separator).trim();
    if (values.has(key)) errors.push(`${relativePath} contains duplicate key ${key}`);
    values.set(key, line.slice(separator + 1).trim());
  }
  return values;
}

function assertIncludes(source, expected, label, errors) {
  if (!source.includes(expected)) errors.push(`${label} is missing ${JSON.stringify(expected)}`);
}

function assertMatches(source, pattern, label, errors) {
  if (!pattern.test(source)) errors.push(label);
}

export function validateTheme() {
  const errors = [];
  const sources = new Map();
  const load = (relativePath) => {
    const source = read(relativePath, errors);
    sources.set(relativePath, source);
    return source;
  };

  const loginProperties = load("login/theme.properties");
  const emailProperties = load("email/theme.properties");
  assertIncludes(loginProperties, "parent=base", "login theme must inherit Keycloak base", errors);
  assertIncludes(loginProperties, "import=common/keycloak", "login theme must import common Keycloak styles", errors);
  assertIncludes(loginProperties, "locales=en,de", "login theme must expose English and German", errors);
  assertIncludes(emailProperties, "parent=base", "email theme must inherit Keycloak base", errors);
  assertIncludes(emailProperties, "locales=en,de", "email theme must expose English and German", errors);

  const requiredLoginTemplates = [
    "login/template.ftl",
    "login/login.ftl",
    "login/register.ftl",
    "login/register-user-profile.ftl",
    "login/login-reset-password.ftl",
    "login/login-update-password.ftl",
    "login/login-verify-email.ftl",
    "login/info.ftl",
    "login/error.ftl",
    "login/delete-account-confirm.ftl",
  ];
  for (const relativePath of requiredLoginTemplates) load(relativePath);
  for (const relativePath of [
    "email/html/template.ftl",
    "email/html/email-verification.ftl",
    "email/html/executeActions.ftl",
    "email/html/password-reset.ftl",
    "email/text/email-verification.ftl",
    "email/text/executeActions.ftl",
    "email/text/password-reset.ftl",
  ]) load(relativePath);

  const template = sources.get("login/template.ftl");
  const login = sources.get("login/login.ftl");
  const register = sources.get("login/register.ftl");
  const reset = sources.get("login/login-reset-password.ftl");
  const update = sources.get("login/login-update-password.ftl");
  const verify = sources.get("login/login-verify-email.ftl");
  const deleteAccount = sources.get("login/delete-account-confirm.ftl");
  const emailHtml = {
    template: sources.get("email/html/template.ftl"),
    verification: sources.get("email/html/email-verification.ftl"),
    actions: sources.get("email/html/executeActions.ftl"),
    passwordReset: sources.get("email/html/password-reset.ftl"),
  };
  const emailText = {
    verification: sources.get("email/text/email-verification.ftl"),
    actions: sources.get("email/text/executeActions.ftl"),
    passwordReset: sources.get("email/text/password-reset.ftl"),
  };
  assertIncludes(template, "${url.resourcesPath}/img/dragon-default.webp", "login template must retain a decorative mascot", errors);
  assertIncludes(template, "${url.resourcesPath}/img/dragon-crest-red.webp", "login template must retain a decorative heraldry mark", errors);
  assertIncludes(template, "id=\"dkAuthThemeToggle\"", "login template must expose the accessible-theme toggle", errors);
  assertIncludes(template, "${url.loginRestartFlowUrl}", "login template must preserve restart-flow URL", errors);
  assertIncludes(login, '<#import "passkeys.ftl" as passkeys>', "login must retain the passkey helper contract", errors);
  assertIncludes(login, "<@passkeys.conditionalUIData />", "login must retain passkey conditional UI data", errors);
  assertIncludes(login, "username webauthn", "login must retain WebAuthn conditional autocomplete", errors);
  assertIncludes(login, "social?? && social.providers??", "social provider rendering must tolerate an absent provider context", errors);
  assertIncludes(login, 'aria-describedby="input-error-username"', "login username errors must be associated with the field", errors);
  assertIncludes(login, 'id="input-error-password"', "login password errors must be associated with the field", errors);
  assertIncludes(login, 'id="kc-form-login"', "login form contract", errors);
  assertIncludes(login, "${url.loginAction}", "login action contract", errors);
  assertMatches(login, /realm\.resetPasswordAllowed[\s\S]*?url\.loginResetCredentialsUrl/u, "forgot-password link must remain guarded by realm.resetPasswordAllowed", errors);
  assertIncludes(register, 'id="kc-register-form"', "registration form contract", errors);
  assertIncludes(register, "${url.registrationAction}", "registration action contract", errors);
  assertIncludes(register, 'id="input-error-password"', "registration password errors must be associated with the field", errors);
  assertIncludes(register, 'id="input-error-password-confirm"', "registration confirmation errors must be associated with the field", errors);
  for (const expected of [
    'id="kc-reset-password-form"',
    'id="username"',
    'id="kc-reset-password-submit"',
    '${url.loginAction}',
  ]) assertIncludes(reset, expected, "password-reset form contract", errors);
  for (const expected of [
    'id="kc-passwd-update-form"',
    'id="password-new"',
    'id="password-confirm"',
    'id="kc-password-update-submit"',
    '<@passwordCommons.logoutOtherSessions/>',
  ]) assertIncludes(update, expected, "password-update contract", errors);
  assertIncludes(verify, "emailVerifyResend", "verification resend contract", errors);
  assertIncludes(verify, "emailVerifySend", "verification send contract", errors);
  assertIncludes(verify, "cancel-aia", "verification cancel contract", errors);
  assertIncludes(deleteAccount, 'id="kc-delete-account-form"', "account-deletion form contract", errors);
  assertIncludes(deleteAccount, "${url.loginAction}", "account-deletion action contract", errors);
  assertIncludes(deleteAccount, "doConfirmDelete", "account-deletion confirmation contract", errors);
  assertIncludes(deleteAccount, "displayMessage=true", "account-deletion errors must remain visible", errors);
  assertIncludes(deleteAccount, "triggered_from_aia?? && triggered_from_aia", "account-deletion cancellation guard", errors);
  assertIncludes(emailHtml.template, '<meta name="viewport"', "HTML email must declare a responsive viewport", errors);
  assertIncludes(emailHtml.template, 'max-width:640px', "HTML email must constrain its readable width", errors);
  assertIncludes(emailHtml.template, 'dir="${(ltr)?then(\'ltr\',\'rtl\')}"', "HTML email must preserve Keycloak text direction", errors);
  for (const [name, source] of Object.entries(emailHtml).filter(([name]) => name !== "template")) {
    assertIncludes(source, "${link}", `${name} HTML email must retain its action link`, errors);
    assertIncludes(source, "linkExpirationFormatter(linkExpiration)", `${name} HTML email must retain link expiry formatting`, errors);
  }
  for (const [name, source] of Object.entries(emailText)) {
    assertIncludes(source, "${link}", `${name} text email must retain its action link`, errors);
    assertIncludes(source, "linkExpirationFormatter(linkExpiration)", `${name} text email must retain link expiry formatting`, errors);
  }

  const bundles = {};
  for (const kind of ["login", "email"]) {
    bundles[kind] = ["messages.properties", "messages_en.properties", "messages_de.properties"].map((file) => {
      const relativePath = `${kind}/messages/${file}`;
      return { relativePath, values: parseProperties(load(relativePath), relativePath, errors) };
    });
    const keys = new Set(bundles[kind].flatMap(({ values }) => [...values.keys()]));
    for (const key of keys) {
      for (const bundle of bundles[kind]) {
        if (!bundle.values.has(key)) errors.push(`${kind} locale parity missing ${key} in ${bundle.relativePath}`);
      }
    }
  }
  for (const key of ["dicekeeperLanguageSelector", "dicekeeperThemeToggle", "dicekeeperLoginTitle", "dicekeeperRegisterTitle", "dicekeeperErrorTitle"]) {
    for (const bundle of bundles.login) if (!bundle.values.has(key)) errors.push(`login message key missing: ${key}`);
  }
  for (const key of ["passwordResetSubject", "emailVerificationSubject", "executeActionsSubject", "dicekeeperEmailFooter"]) {
    for (const bundle of bundles.email) if (!bundle.values.has(key)) errors.push(`email message key missing: ${key}`);
  }

  const css = load("login/resources/css/dicekeeper-login.css");
  for (const asset of [
    "login-daylight.webp",
    "divider-gold.webp",
    "dialog-frame-corner-top-left.webp",
    "dialog-frame-corner-top-right.webp",
    "dialog-frame-corner-bottom-left.webp",
    "dialog-frame-corner-bottom-right.webp",
    "dialog-frame-edge-horizontal.webp",
    "dialog-frame-edge-vertical.webp",
  ]) {
    assertIncludes(css, `../img/${asset}`, `CSS asset reference ${asset}`, errors);
    if (!existsSync(join(themeDirectory, "login/resources/img", asset))) errors.push(`missing referenced asset: ${asset}`);
  }
  assertIncludes(css, "--dk-color-light-parchment", "design token palette", errors);
  for (const asset of [
    "dialog-frame-corner-top-left.webp",
    "dialog-frame-corner-top-right.webp",
    "dialog-frame-corner-bottom-left.webp",
    "dialog-frame-corner-bottom-right.webp",
    "dialog-frame-edge-horizontal.webp",
    "dialog-frame-edge-vertical.webp",
  ]) assertIncludes(css, `../img/${asset}`, `dialog frame piece ${asset}`, errors);
  if (css.includes('border-image: url("../img/dialog-frame.webp")')) {
    errors.push("dialog must not stretch the complete dialog-frame.webp source");
  }
  assertMatches(css, /min-height:\s*var\(--dk-touch-target\)/u, "interactive theme targets must use the 44px token", errors);
  assertIncludes(css, "@media (prefers-reduced-motion: reduce)", "reduced-motion media query", errors);
  assertIncludes(css, "background-size: cover", "responsive background crop contract", errors);
  if (/@import\s+url|https?:\/\//u.test(css)) errors.push("theme CSS must not load external resources");

  for (const [relativePath, source] of sources) {
    if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:smtp[_-]?password|client[_-]?secret)\s*[:=]\s*[^\s${}]+/iu.test(source)) {
      errors.push(`${relativePath} appears to contain a literal secret`);
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = validateTheme();
  if (errors.length > 0) {
    console.error("Dicekeeper Keycloak theme validation failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log("Dicekeeper Keycloak theme validation passed.");
  }
}
