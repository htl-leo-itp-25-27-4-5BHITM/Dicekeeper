import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const shell = process.env.PLAYWRIGHT_SHELL_PATH || '/src/main/resources/META-INF/resources/index.html';
const outputDir = process.env.CAMPAIGN_CREATE_VISUAL_OUTPUT || 'docs/redesign/management/reports/screenshots/phase-7-3-campaign-create-2026-12-17';
const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };

function waitForServer(url, timeoutMs = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const poll = async () => {
      try {
        const response = await fetch(url);
        if (response.ok) return resolve();
      } catch {
        // The static server may still be starting.
      }
      if (Date.now() - start > timeoutMs) return reject(new Error(`Timed out waiting for ${url}`));
      setTimeout(poll, 100);
    };
    poll();
  });
}

async function preparePage(page, width, height = 1100) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(seedPlayer => {
    sessionStorage.setItem('player', JSON.stringify(seedPlayer));
    window.confirm = () => true;
    window.EventSource = class extends EventTarget {
      constructor(url) { super(); this.url = url; this.readyState = 1; }
      close() { this.readyState = 2; }
      retry() {}
      reconcile() {}
    };
  }, player);
  await page.route('**/api/**', async route => {
    const request = route.request();
    let body = {};
    if (request.url().endsWith('/api/campaign')) {
      body = { id: 99, name: 'Die Chronik', description: '', story: '', isPublic: true, maxPlayerCount: 4, maps: [] };
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(`${baseURL}${shell}#/campaign/new`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(120);
}

async function screenshot(page, name) {
  const path = join(outputDir, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  return path;
}

async function locatorScreenshot(locator, name) {
  const path = join(outputDir, `${name}.png`);
  await locator.screenshot({ path });
  return path;
}

async function captureFrameCornerEvidence(page, prefix) {
  const evidence = [];
  const cornerSize = 260;
  for (const [name, side, horizontal] of [
    ['top-left', 'top', 'left'],
    ['top-right', 'top', 'right'],
    ['bottom-left', 'bottom', 'left'],
    ['bottom-right', 'bottom', 'right']
  ]) {
    await page.evaluate(({ side: scrollSide, horizontal: scrollHorizontal }) => {
      const maxX = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(scrollHorizontal === 'left' ? 0 : maxX, scrollSide === 'top' ? 0 : maxY);
    }, { side, horizontal });
    await page.waitForTimeout(60);
    const frameBox = await page.locator('.campaign-create-card').boundingBox();
    const viewport = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
    const desiredX = horizontal === 'left' ? frameBox.x - 12 : frameBox.x + frameBox.width - cornerSize + 12;
    const desiredY = side === 'top' ? frameBox.y - 12 : frameBox.y + frameBox.height - cornerSize + 12;
    const x = Math.max(0, Math.min(viewport.width - cornerSize, desiredX));
    const y = Math.max(0, Math.min(viewport.height - cornerSize, desiredY));
    const path = join(outputDir, `campaign-create-frame-corner-${prefix}-${name}.png`);
    await page.screenshot({ path, clip: { x, y, width: cornerSize, height: cornerSize } });
    evidence.push(path);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return evidence;
}

async function main() {
  mkdirSync(outputDir, { recursive: true });
  let server;
  let startedServer = false;
  const evidence = [];
  try {
    try {
      await waitForServer(`${baseURL}${shell}`);
    } catch {
      server = spawn('node', ['scripts/serve-client.mjs'], { stdio: 'ignore' });
      startedServer = true;
      await waitForServer(`${baseURL}${shell}`);
    }

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await preparePage(page, 1440, 1100);
    evidence.push(await screenshot(page, 'campaign-create-desktop'));
    evidence.push(...await captureFrameCornerEvidence(page, '100'));
    evidence.push(await screenshot(page, 'campaign-create-frame-zoom-100'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-create-header'), 'campaign-create-upper'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-create-map-field'), 'campaign-create-map-upload-empty'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-create-footer'), 'campaign-create-visibility-public'));

    await page.locator('#ccVisibilitySwitch').click();
    evidence.push(await locatorScreenshot(page.locator('.campaign-create-footer'), 'campaign-create-visibility-private'));

    await page.evaluate(() => {
      document.documentElement.style.zoom = '2';
    });
    await page.waitForTimeout(180);
    evidence.push(await screenshot(page, 'campaign-create-frame-zoom-200'));
    evidence.push(...await captureFrameCornerEvidence(page, '200'));

    await page.locator('#ccName').fill('');
    await page.locator('#ccCreateBtn').click();
    await page.locator('#ccStatus').waitFor({ state: 'visible' });
    evidence.push(await screenshot(page, 'campaign-create-validation-error'));

    await page.close();

    const mapBuffer = readFileSync('src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/library-cozy.webp');
    const filledPage = await browser.newPage();
    await preparePage(filledPage, 1440, 1300);
    await filledPage.locator('#ccName').fill('Die Bibliothekschronik');
    await filledPage.locator('#ccMapFile').setInputFiles({ name: 'chronik.jpg', mimeType: 'image/jpeg', buffer: mapBuffer });
    await filledPage.locator('#mcConfirm').click();
    await filledPage.locator('#ccMapPreview').waitFor({ state: 'visible' });
    evidence.push(await screenshot(filledPage, 'campaign-create-filled-map'));
    await filledPage.close();

    const tablet = await browser.newPage();
    await preparePage(tablet, 768, 1100);
    evidence.push(await screenshot(tablet, 'campaign-create-tablet'));
    await tablet.close();

    const phone = await browser.newPage();
    await preparePage(phone, 390, 1000);
    evidence.push(await screenshot(phone, 'campaign-create-smartphone'));
    await phone.close();

    writeFileSync(join(outputDir, 'manifest.json'), JSON.stringify({
      route: '/campaign/new',
      baseURL,
      generatedAt: new Date().toISOString(),
      screenshots: evidence.map(file => file.replaceAll('\\', '/')),
      zoomEvidence: {
        '100': { method: 'default-rendered-browser-scale' },
        '200': { method: 'document-root-css-zoom', value: 2, note: 'Headless Chromium does not expose UI zoom keyboard shortcuts; screenshots are actual browser renders at 2x CSS zoom.' }
      },
      states: ['empty', 'frame-corners-100', 'frame-corners-200', 'zoom-100', 'zoom-200', 'public', 'private', 'validation-error', 'filled-map', 'tablet', 'smartphone']
    }, null, 2));
    await browser.close();
    console.log(`Captured ${evidence.length} campaign-create states in ${outputDir}`);
  } finally {
    if (startedServer && server) server.kill('SIGTERM');
  }
}

main().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
