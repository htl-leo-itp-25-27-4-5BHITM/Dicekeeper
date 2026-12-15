import { createHash, randomBytes } from 'node:crypto';
import { chromium } from '@playwright/test';

const baseUrl = new URL(process.env.KEYCLOAK_BASE_URL || 'https://auth.dicekeeper.net');
const realm = process.env.KEYCLOAK_REALM || 'dicekeeper';
const clientId = process.env.KEYCLOAK_CLIENT_ID || 'dicekeeper-web';
const redirectUri = process.env.KEYCLOAK_REDIRECT_URI || 'https://dicekeeper.net/api/auth/callback';

const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const authUrl = new URL(`/realms/${encodeURIComponent(realm)}/protocol/openid-connect/auth`, baseUrl);
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: 'code',
  scope: 'openid',
  code_challenge: challenge,
  code_challenge_method: 'S256'
});

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
page.on('console', message => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});

let response;
let cssHref = '';
let cssText = '';
let cssStatus = null;
let finalUrl = '';
let title = '';
let hasLoginForm = false;
let hasUsernameField = false;
let hasPasswordField = false;
try {
  response = await page.goto(authUrl.toString(), { waitUntil: 'networkidle', timeout: 30000 });
  cssHref = await page.locator('link[rel="stylesheet"]').first().getAttribute('href') || '';
  if (cssHref) {
    const cssResponse = await page.request.get(new URL(cssHref, page.url()).href);
    cssStatus = cssResponse.status();
    cssText = await cssResponse.text();
  }
  finalUrl = page.url();
  title = await page.title();
  hasLoginForm = await page.locator('#kc-form-login').count() === 1;
  hasUsernameField = await page.locator('#username').count() === 1;
  hasPasswordField = await page.locator('#password').count() === 1;
} finally {
  await browser.close();
}

const assetRefs = [...cssText.matchAll(/url\(["']?([^"')]+)["']?\)/g)]
  .map(match => match[1])
  .filter(path => !path.startsWith('data:'));
const assetResults = [];
for (const assetRef of [...new Set(assetRefs)]) {
  const assetUrl = new URL(assetRef, new URL(cssHref, authUrl));
  const assetResponse = await fetch(assetUrl);
  assetResults.push({ path: assetRef, status: assetResponse.status });
}

const summary = {
  status: response?.status() ?? null,
  finalUrl,
  title,
  cssHref,
  cssStatus,
  hasLoginForm,
  hasUsernameField,
  hasPasswordField,
  assetResults,
  errors
};

const failures = [];
if (summary.status !== 200) failures.push(`expected HTTP 200, got ${summary.status}`);
if (summary.cssStatus !== 200) failures.push(`theme CSS returned ${summary.cssStatus}`);
if (!summary.hasLoginForm || !summary.hasUsernameField || !summary.hasPasswordField) failures.push('login form contract missing');
if (!cssText.includes('login-daylight.webp')) failures.push('theme CSS does not reference login-daylight.webp');
for (const asset of assetResults) {
  if (asset.status !== 200) failures.push(`${asset.path} returned ${asset.status}`);
}
if (summary.errors.length) failures.push(...summary.errors);

console.log(JSON.stringify({ ...summary, failures }, null, 2));
if (failures.length) process.exitCode = 1;
