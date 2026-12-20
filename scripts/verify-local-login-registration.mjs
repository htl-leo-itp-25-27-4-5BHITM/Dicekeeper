import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const keycloakUrl = process.env.LOCAL_KEYCLOAK_URL || 'http://localhost:8180';
const realm = process.env.LOCAL_KEYCLOAK_REALM || 'dicekeeper';
const username = process.env.LOCAL_TEST_USERNAME;
const password = process.env.LOCAL_TEST_PASSWORD;
const adminUsername = process.env.LOCAL_KEYCLOAK_ADMIN_USERNAME;
const adminPassword = process.env.LOCAL_KEYCLOAK_ADMIN_PASSWORD;
const screenshotDir = process.env.LOCAL_AUTH_SCREENSHOT_DIR
  || 'docs/redesign/management/reports/screenshots/phase-7-8-login-2026-12-17';

if (!username || !password || !adminUsername || !adminPassword) {
  throw new Error('LOCAL_TEST_USERNAME, LOCAL_TEST_PASSWORD, LOCAL_KEYCLOAK_ADMIN_USERNAME and LOCAL_KEYCLOAK_ADMIN_PASSWORD are required');
}

mkdirSync(screenshotDir, { recursive: true });
const safeUrl = value => {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`;
  } catch {
    return '<invalid-url>';
  }
};
const screenshot = async (page, name, fullPage = true) => {
  await page.screenshot({ path: `${screenshotDir}/${name}`, fullPage });
};
const visibleText = async (locator) => (await locator.innerText()).replace(/\s+/g, ' ').trim();
const fillIfPresent = async (page, selector, value) => {
  const field = page.locator(selector).first();
  if (await field.count()) await field.fill(value);
};

const browser = await chromium.launch({ headless: true });
const errors = [];
const httpFailures = [];
const createdUsername = `phase78-${Date.now()}`;
let createdUserId = null;
let adminToken = null;
const result = {
  appUrl,
  keycloakUrl,
  internalLogin: false,
  keycloakLogin: false,
  registrationLink: false,
  registrationForm: false,
  registrationCreated: false,
  invalidCredentialsState: false,
  expiredSessionMessage: false,
  validLogin: false,
  logout: false,
  fontChecks: {},
  responsive: [],
  buttonGeometry: [],
  registrationButton: null,
  screenshots: [],
  errors,
  httpFailures,
};

const adminRequest = async (path, options = {}) => fetch(`${keycloakUrl}${path}`, {
  ...options,
  headers: { ...(options.headers || {}), ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}) },
});

async function getAdminToken() {
  const body = new URLSearchParams({
    username: adminUsername,
    password: adminPassword,
    grant_type: 'password',
    client_id: 'admin-cli',
  });
  const response = await fetch(`${keycloakUrl}/realms/master/protocol/openid-connect/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!response.ok) throw new Error(`Keycloak admin token failed: ${response.status}`);
  return (await response.json()).access_token;
}

async function cleanupRegistration() {
  if (!adminToken) return;
  const usersResponse = await adminRequest(`/admin/realms/${realm}/users?username=${encodeURIComponent(createdUsername)}&exact=true`);
  if (!usersResponse.ok) return;
  const users = await usersResponse.json();
  createdUserId = users[0]?.id || null;
  if (createdUserId) {
    const deleteResponse = await adminRequest(`/admin/realms/${realm}/users/${createdUserId}`, { method: 'DELETE' });
    if (!deleteResponse.ok && deleteResponse.status !== 404) {
      throw new Error(`Cleanup of registered test user failed: ${deleteResponse.status}`);
    }
  }
}

async function inspectFonts(page, selectorMap) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => setTimeout(resolve, 400));
  });
  return page.evaluate((selectors) => Object.fromEntries(Object.entries(selectors).map(([name, selector]) => {
    const element = document.querySelector(selector);
    if (!element) return [name, { found: false }];
    const style = getComputedStyle(element);
    const family = style.fontFamily.split(',')[0].trim().replaceAll('"', '');
    const loadedFamilies = new Set([...document.fonts]
      .filter(font => font.status === 'loaded')
      .map(font => font.family.replaceAll('"', '')));
    return [name, { found: true, family: style.fontFamily, loaded: loadedFamilies.has(family) }];
  })), selectorMap);
}

async function openInternalLogin(page) {
  // Keep the scenario independent from a previous Keycloak SSO cookie or
  // stale Quarkus session. This avoids treating an automatic callback as the
  // internal login screen.
  await page.context().clearCookies();
  await page.goto(`${appUrl}/#/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#loginBtn').waitFor({ state: 'visible', timeout: 15000 });
  result.internalLogin = true;
  result.fontChecks.internal = await inspectFonts(page, {
    logo: '.login-app-name',
    heading: '.login-showcase-title',
    body: '.login-showcase-copy',
  });
  await screenshot(page, 'internal-login-desktop.png');
  result.screenshots.push('internal-login-desktop.png');
}

async function openKeycloakLogin(page) {
  await page.locator('#loginBtn').click();
  await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30000 });
  result.keycloakLogin = true;
  const registerLink = page.locator('#dk-register-link');
  result.registrationLink = await registerLink.count() === 1
    && (await visibleText(registerLink)) === 'Noch kein Konto? Jetzt registrieren';
  result.fontChecks.keycloak = await inspectFonts(page, {
    brand: '.dk-auth-nav-brand',
    heading: '.dk-auth-showcase-title',
    copy: '.dk-auth-showcase-body',
  });
  await inspectButtonGeometry(page, '#kc-login', 'login');
  result.registrationButton = await inspectRegistrationButton(page);
  await screenshot(page, 'keycloak-login-desktop.png');
  result.screenshots.push('keycloak-login-desktop.png');
  await page.locator('.dk-auth-card').screenshot({ path: `${screenshotDir}/keycloak-form-frame-closeup.png` });
  result.screenshots.push('keycloak-form-frame-closeup.png');
}

async function inspectRegistrationButton(page) {
  const link = page.locator('#dk-register-link');
  if (!await link.count()) return { found: false };
  await link.screenshot({ path: `${screenshotDir}/registration-button-normal.png` });
  const readState = () => page.evaluate(() => {
    const element = document.querySelector('#dk-register-link');
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const before = getComputedStyle(element, '::before');
    const after = getComputedStyle(element, '::after');
    const hoverRules = [];
    const collectRules = rules => [...rules].forEach(rule => {
      if (rule.selectorText?.includes('.dk-auth-register-link:hover')) {
        hoverRules.push({ selector: rule.selectorText, background: rule.style.background, backgroundColor: rule.style.backgroundColor });
      }
      if (rule.cssRules) collectRules(rule.cssRules);
    });
    [...document.styleSheets].forEach(sheet => {
      try { if (sheet.cssRules) collectRules(sheet.cssRules); } catch {}
    });
    return {
      x: rect.x,
      y: rect.y + window.scrollY,
      width: rect.width,
      height: rect.height,
      color: style.color,
      background: style.backgroundColor,
      borderColor: style.borderTopColor,
      transform: style.transform,
      transitionDuration: style.transitionDuration,
      outlineStyle: style.outlineStyle,
      beforeContent: before.content,
      afterContent: after.content,
      matchesHover: element.matches(':hover'),
      matchesActive: element.matches(':active'),
      hoverRules,
    };
  });
  const normal = await readState();
  await link.hover();
  await page.waitForTimeout(220);
  const hover = await readState();
  await page.screenshot({ path: `${screenshotDir}/registration-button-hover.png`, fullPage: false });
  await link.focus();
  await page.waitForTimeout(220);
  const focus = await readState();
  await page.mouse.move((hover.x + hover.width / 2), hover.y - await page.evaluate(() => window.scrollY) + hover.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(220);
  const active = await readState();
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reducedMotion = await readState();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const stable = [hover, focus, active].every(state => state
    && Math.abs(state.x - normal.x) < 0.5
    && Math.abs(state.y - normal.y) < 0.5
    && Math.abs(state.width - normal.width) < 0.5
    && Math.abs(state.height - normal.height) < 0.5
    && state.transform === 'none'
    && state.color === normal.color);
  const transitionMs = Number.parseFloat(normal.transitionDuration) * 1000;
  const reducedMotionTransitionDisabled = reducedMotion.transitionDuration
    .split(',')
    .every(value => Number.parseFloat(value) === 0);
  return {
    found: true,
    stable,
    readableColor: normal.color,
    normalBackground: normal.background,
    hoverBackground: hover.background,
    activeBackground: active.background,
    focusOutline: focus.outlineStyle,
    transitionMs,
    pseudoElementsHidden: normal.beforeContent === 'none' && normal.afterContent === 'none',
    reducedMotionTransition: reducedMotion.transitionDuration,
    reducedMotionTransitionDisabled,
    reducedMotionTransform: reducedMotion.transform,
    hoverMatchesHover: hover.matchesHover,
    activeMatchesActive: active.matchesActive,
    hoverRules: hover.hoverRules,
  };
}

async function inspectButtonGeometry(page, selector, name) {
  const button = page.locator(selector).first();
  if (!await button.count()) return;
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => setTimeout(resolve, 250));
  });
  const measure = () => page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      x: rect.x,
      y: rect.y + window.scrollY,
      width: rect.width,
      height: rect.height,
      transform: style.transform,
      transitionDuration: style.transitionDuration,
    };
  }, selector);
  const normal = await measure();
  await button.hover();
  const hover = await measure();
  await button.focus();
  const focus = await measure();
  const stable = [hover, focus].every(state => state
    && Math.abs(state.x - normal.x) < 0.5
    && Math.abs(state.y - normal.y) < 0.5
    && Math.abs(state.width - normal.width) < 0.5
    && Math.abs(state.height - normal.height) < 0.5
    && state.transform === 'none');
  result.buttonGeometry.push({ name, stable, normal, hover, focus });
}

async function captureResponsiveShots() {
  for (const [name, viewport] of [
    ['wide-desktop', { width: 1920, height: 1080 }],
    ['laptop', { width: 1366, height: 768 }],
    ['tablet', { width: 834, height: 1112 }],
    ['smartphone', { width: 390, height: 844 }],
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(`${appUrl}/#/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('#loginBtn').click();
    await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30000 });
    result.responsive.push({
      view: `keycloak-${name}`,
      overflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    });
    await screenshot(page, `keycloak-login-${name}.png`);
    result.screenshots.push(`keycloak-login-${name}.png`);
    await page.goto(`${appUrl}/#/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('#loginBtn').waitFor({ state: 'visible', timeout: 15000 });
    result.responsive.push({
      view: `internal-${name}`,
      overflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    });
    await screenshot(page, `internal-login-${name}.png`);
    result.screenshots.push(`internal-login-${name}.png`);
    await context.close();
  }
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
page.on('console', message => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('response', response => {
  if (response.status() >= 500) httpFailures.push(`${response.status()} ${safeUrl(response.url())}`);
});

try {
  await openInternalLogin(page);
  await openKeycloakLogin(page);

  await page.locator('#username').fill(username);
  await page.locator('#password').fill('definitely-wrong-phase-7-8');
  await page.locator('#kc-login').click();
  await page.locator('[role="alert"], .dk-auth-error').first().waitFor({ state: 'visible', timeout: 10000 });
  result.invalidCredentialsState = true;
  await screenshot(page, 'keycloak-login-invalid-credentials.png');
  result.screenshots.push('keycloak-login-invalid-credentials.png');

  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#kc-login').click();
  await page.waitForURL(url => url.hostname === new URL(appUrl).hostname, { timeout: 30000 });
  const authenticatedResponse = await page.request.get(`${appUrl}/api/auth/me`);
  result.validLogin = authenticatedResponse.status() === 200
    && (authenticatedResponse.headers()['content-type'] || '').toLowerCase().includes('json');
  await page.goto(`${appUrl}/#/campaigns`, { waitUntil: 'networkidle' });
  await screenshot(page, 'dashboard-after-login-desktop.png');
  result.screenshots.push('dashboard-after-login-desktop.png');
  await page.goto(`${appUrl}/api/auth/logout`, { waitUntil: 'domcontentloaded' });
  result.logout = new URL(page.url()).hostname === new URL(appUrl).hostname;

  await openInternalLogin(page);
  await page.goto(`${appUrl}/#/login?kc_expired=1`, { waitUntil: 'domcontentloaded' });
  await page.locator('#loginStatus').waitFor({ state: 'visible', timeout: 10000 });
  result.expiredSessionMessage = /Anmeldung ist abgelaufen/i.test(await visibleText(page.locator('#loginStatus')));
  await screenshot(page, 'internal-login-expired-session.png');
  result.screenshots.push('internal-login-expired-session.png');
  await openInternalLogin(page);
  await page.locator('#loginBtn').click();
  await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#dk-register-link').click();
  await page.locator('#kc-register-form').waitFor({ state: 'visible', timeout: 30000 });
  result.registrationForm = true;
  await inspectButtonGeometry(page, '#kc-register-form button[type="submit"]', 'registration');
  await screenshot(page, 'keycloak-registration-desktop.png');
  result.screenshots.push('keycloak-registration-desktop.png');

  await fillIfPresent(page, '#username', createdUsername);
  await fillIfPresent(page, '#email', `${createdUsername}@example.invalid`);
  await fillIfPresent(page, '#firstName', 'Phase');
  await fillIfPresent(page, '#lastName', 'Seven');
  await fillIfPresent(page, '#password', 'Phase78-Registration!2026');
  await fillIfPresent(page, '#password-confirm', 'Phase78-Registration!2026');
  await page.locator('#kc-register-form button[type="submit"]').click();
  await page.waitForTimeout(1000);
  result.registrationCreated = await page.locator('#kc-form-login').count() === 1
    || /registriert|registered|Willkommen|success/i.test(await page.locator('body').innerText());

  await captureResponsiveShots();
} finally {
  adminToken = await getAdminToken().catch(() => null);
  await cleanupRegistration().catch(error => errors.push(`cleanup: ${error.message}`));
  await context.close();
  await browser.close();
}

console.log(JSON.stringify({ ...result, createdUsername }, null, 2));
if (!result.internalLogin || !result.keycloakLogin || !result.registrationLink
  || !result.invalidCredentialsState || !result.expiredSessionMessage || !result.validLogin || !result.logout
  || !result.registrationForm || !result.registrationCreated
  || result.responsive.some(item => item.overflow)
  || result.buttonGeometry.some(item => !item.stable)
  || !result.registrationButton?.found
  || !result.registrationButton.stable
  || !result.registrationButton.pseudoElementsHidden
  || result.registrationButton.transitionMs > 170
  || !result.registrationButton.reducedMotionTransitionDisabled
  || result.registrationButton.reducedMotionTransform !== 'none'
  || errors.length || httpFailures.length) {
  process.exitCode = 1;
}
