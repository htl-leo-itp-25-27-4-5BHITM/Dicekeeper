import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://127.0.0.1:8080';
const username = process.env.LOCAL_TEST_USERNAME;
const password = process.env.LOCAL_TEST_PASSWORD;
const screenshotDir = process.env.LOCAL_AUTH_SCREENSHOT_DIR
  || 'docs/redesign/management/reports/screenshots/2026-12-16-local-auth';

if (!username || !password) {
  throw new Error('LOCAL_TEST_USERNAME and LOCAL_TEST_PASSWORD are required');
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
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
const httpFailures = [];
page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
page.on('console', message => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('response', response => {
  if (response.status() >= 400) httpFailures.push(`${response.status()} ${safeUrl(response.url())}`);
});

const result = {
  appUrl,
  loginPage: false,
  keycloakLogin: false,
  authenticatedApi: false,
  authenticatedRoutes: [],
  logout: false,
  screenshots: [],
  errors,
  httpFailures
};

try {
  await page.goto(`${appUrl}/#/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#loginBtn').waitFor({ state: 'visible', timeout: 15000 });
  result.loginPage = true;
  await page.screenshot({ path: `${screenshotDir}/app-login-1440.png`, fullPage: true });
  result.screenshots.push('app-login-1440.png');

  await page.locator('#loginBtn').click();
  await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30000 });
  await page.screenshot({ path: `${screenshotDir}/keycloak-login-1440.png`, fullPage: true });
  result.screenshots.push('keycloak-login-1440.png');
  result.keycloakLogin = await page.locator('#username').count() === 1
    && await page.locator('#password').count() === 1;

  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#kc-login').click();
  await page.waitForURL(url => url.hostname === new URL(appUrl).hostname, { timeout: 30000 });

  const authResponse = await page.request.get(`${appUrl}/api/auth/me`);
  result.authenticatedApi = authResponse.status() === 200;

  for (const route of ['/campaigns', '/profile', '/guide']) {
    await page.goto(`${appUrl}/#${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const mainCount = await page.locator('main').count();
    result.authenticatedRoutes.push({ route, status: mainCount === 1 ? 'PASS' : 'FAIL' });
    await page.screenshot({ path: `${screenshotDir}/auth-${route.slice(1)}-1440.png`, fullPage: true });
    result.screenshots.push(`auth-${route.slice(1)}-1440.png`);
  }

  await page.goto(`${appUrl}/api/auth/logout`, { waitUntil: 'domcontentloaded' });
  result.logout = new URL(page.url()).hostname === new URL(appUrl).hostname;
} finally {
  await context.close();
  await browser.close();
}

console.log(JSON.stringify(result, null, 2));
if (!result.loginPage || !result.keycloakLogin || !result.authenticatedApi
  || result.authenticatedRoutes.some(item => item.status !== 'PASS') || !result.logout || errors.length) {
  process.exitCode = 1;
}
