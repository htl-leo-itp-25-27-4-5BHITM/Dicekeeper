import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const shell = process.env.PLAYWRIGHT_SHELL_PATH || '/src/main/resources/META-INF/resources/index.html';
const outputDir = process.env.CAMPAIGN_DETAIL_VISUAL_OUTPUT || 'docs/redesign/management/reports/screenshots/phase-7-3-2-campaign-detail-2026-12-18';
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
    const url = new URL(request.url());
    const path = url.pathname;
    let body = {};
    if (path === '/api/campaign/7') {
      body = { id: 7, name: 'Die Chronik', description: 'Eine Reise durch vergessene Reiche.', story: 'Die erste Seite ist noch unbeschrieben.', isPublic: false, started: false, maxPlayerCount: 4, maps: [] };
    } else if (path === '/api/campaign-player/7') {
      body = [
        { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
        { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
      ];
    } else if (path === '/api/campaign-player/7/1/role') {
      body = { role: 'DM' };
    } else if (path === '/api/player/id/1') {
      body = player;
    } else if (path === '/api/player/id/2') {
      body = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(`${baseURL}${shell}#/campaign/7`, { waitUntil: 'networkidle' });
  await page.locator('#cdTitle').waitFor({ state: 'visible' });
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

async function captureFrameCorners(page, prefix) {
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
    const frameBox = await page.locator('.campaign-detail-card').boundingBox();
    const viewport = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
    const desiredX = horizontal === 'left' ? frameBox.x - 12 : frameBox.x + frameBox.width - cornerSize + 12;
    const desiredY = side === 'top' ? frameBox.y - 12 : frameBox.y + frameBox.height - cornerSize + 12;
    const x = Math.max(0, Math.min(viewport.width - cornerSize, desiredX));
    const y = Math.max(0, Math.min(viewport.height - cornerSize, desiredY));
    const path = join(outputDir, `campaign-detail-frame-corner-${prefix}-${name}.png`);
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
    evidence.push(await screenshot(page, 'campaign-detail-desktop'));
    evidence.push(...await captureFrameCorners(page, '100'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-detail-header'), 'campaign-detail-header'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-detail-form-shell'), 'campaign-detail-form'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-detail-map-manager'), 'campaign-detail-map-manager'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-detail-players'), 'campaign-detail-players'));
    evidence.push(await locatorScreenshot(page.locator('.campaign-detail-actions'), 'campaign-detail-actions'));

    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await page.waitForTimeout(180);
    evidence.push(await screenshot(page, 'campaign-detail-frame-zoom-200'));
    evidence.push(...await captureFrameCorners(page, '200'));
    await page.close();

    const tablet = await browser.newPage();
    await preparePage(tablet, 768, 1100);
    evidence.push(await screenshot(tablet, 'campaign-detail-tablet'));
    await tablet.close();

    const phone = await browser.newPage();
    await preparePage(phone, 390, 1100);
    evidence.push(await screenshot(phone, 'campaign-detail-smartphone'));
    await phone.close();

    writeFileSync(join(outputDir, 'manifest.json'), JSON.stringify({
      route: '/campaign/7',
      role: 'DM',
      baseURL,
      generatedAt: new Date().toISOString(),
      screenshots: evidence.map(file => file.replaceAll('\\', '/')),
      zoomEvidence: {
        '100': { method: 'default-rendered-browser-scale' },
        '200': { method: 'document-root-css-zoom', value: 2, note: 'Headless Chromium does not expose UI zoom keyboard shortcuts; screenshots are actual browser renders at 2x CSS zoom.' }
      },
      states: ['dm-desktop', 'dm-header', 'dm-form', 'dm-map-manager', 'dm-players', 'dm-actions', 'frame-corners-100', 'frame-corners-200', 'zoom-200', 'tablet', 'smartphone']
    }, null, 2));
    await browser.close();
    console.log(`Captured ${evidence.length} campaign-detail states in ${outputDir}`);
  } finally {
    if (startedServer && server) server.kill('SIGTERM');
  }
}

main().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
