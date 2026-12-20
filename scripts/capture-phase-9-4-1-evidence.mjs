import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const username = process.env.LOCAL_TEST_USERNAME;
const password = process.env.LOCAL_TEST_PASSWORD;
const outputDir = process.env.PHASE_9_4_1_SCREENSHOT_DIR
  || 'docs/redesign/management/reports/screenshots/phase-9-4-1-app-2026-12-20';

if (!username || !password) throw new Error('LOCAL_TEST_USERNAME and LOCAL_TEST_PASSWORD are required');

const viewports = [
  ['desktop-wide', 1920, 1080],
  ['desktop', 1440, 900],
  ['laptop', 1366, 768],
  ['tablet', 768, 1024],
  ['smartphone', 390, 844],
  ['compact-phone', 320, 720]
];
const routes = [
  ['guide', '/guide'],
  ['dashboard', '/campaigns']
];

mkdirSync(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const evidence = [];

try {
  for (const [viewportName, width, height] of viewports) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${appUrl}/#/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('#loginBtn').click();
    await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(password);
    await page.locator('#kc-login').click();
    // The seeded local test user may require Keycloak's one-time profile
    // completion after a fresh local session. Complete only that existing
    // test-user action; no application or authentication policy is changed.
    if (await page.locator('#firstName').count()) {
      await page.locator('#firstName').fill('Redesign');
      await page.locator('#lastName').fill('Test');
      await page.locator('input[type="submit"]').first().click();
    }
    await page.waitForURL(url => url.hostname === new URL(appUrl).hostname, { timeout: 30000 });
    const authResponse = await page.request.get(`${appUrl}/api/auth/me`);
    const authContentType = authResponse.headers()['content-type'] || '';
    if (authResponse.status() !== 200 || !authContentType.toLowerCase().includes('json')) {
      throw new Error(`Authentication did not complete: ${authResponse.status()} ${authContentType}`);
    }
    const authenticatedPlayer = await authResponse.json();
    // The callback view is intentionally asynchronous. Seed the already
    // verified profile for deterministic evidence navigation after the API
    // assertion; this does not change application code or server state.
    await page.evaluate(player => sessionStorage.setItem('player', JSON.stringify(player)), authenticatedPlayer);

    for (const [routeName, route] of routes) {
      await page.goto(`${appUrl}/#${route}`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => setTimeout(resolve, 350));
      });
      const layout = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
        mainCount: document.querySelectorAll('main').length,
        visibleIcons: [...document.querySelectorAll('.guide-toc img, .guide-section-marker img')]
          .filter(icon => getComputedStyle(icon).display !== 'none').length
      }));
      const file = `${routeName}-${viewportName}.png`;
      await page.screenshot({ path: `${outputDir}/${file}`, fullPage: true });
      evidence.push({ route, routeName, viewportName, width, height, file, layout });

      if (routeName === 'guide') {
        const toc = page.locator('.guide-toc').first();
        if (await toc.count()) await toc.screenshot({ path: `${outputDir}/guide-toc-${viewportName}.png` });
      } else {
        const welcome = page.locator('.campaigns-welcome').first();
        if (await welcome.count()) await welcome.screenshot({ path: `${outputDir}/dashboard-welcome-${viewportName}.png` });
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}

writeFileSync(`${outputDir}/manifest.json`, JSON.stringify({ appUrl, viewports, routes, evidence }, null, 2));
console.log(JSON.stringify({ outputDir, evidence }, null, 2));
if (evidence.some(item => item.layout.overflowX || item.layout.mainCount !== 1)) process.exitCode = 1;
