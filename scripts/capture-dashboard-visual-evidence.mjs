import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const shell = process.env.PLAYWRIGHT_SHELL_PATH || '/src/main/resources/META-INF/resources/index.html';
const outputDir = process.env.DASHBOARD_VISUAL_OUTPUT || 'docs/redesign/management/reports/screenshots/phase-7-2-dashboard-2026-12-17';
const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };

const campaign = {
  id: 7,
  name: 'Die Chronik',
  description: 'Eine Reise durch vergessene Reiche.',
  isPublic: false,
  started: false,
  maxPlayerCount: 6
};

const publicCampaign = {
  id: 8,
  name: 'Die Nebelmark',
  description: 'Ein offenes Abenteuer für mutige Gruppen.',
  isPublic: true,
  started: false,
  maxPlayerCount: 5
};

const scenarios = {
  empty: { mine: [], publicCampaigns: [] },
  mine: { mine: [campaign], publicCampaigns: [] },
  public: { mine: [], publicCampaigns: [publicCampaign] }
};

async function waitForServer(url, timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Static server may still be starting.
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function preparePage(page, scenario) {
  await page.addInitScript(seed => {
    sessionStorage.setItem('player', JSON.stringify(seed.player));
    window.confirm = () => true;
  }, { player });
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const data = scenarios[scenario];
    let body = {};
    if (path === '/api/campaign/player/1') body = data.mine;
    else if (path === '/api/campaign/public/all') body = data.publicCampaigns;
    else if (path === '/api/campaign-player/player/1') body = [];
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/campaign/7') body = campaign;
    else if (path === '/api/campaign/8') body = publicCampaign;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

async function capture() {
  mkdirSync(outputDir, { recursive: true });
  await waitForServer(`${baseURL}${shell}`);
  const browser = await chromium.launch({ headless: true });
  const manifest = [];
  const capturePage = async ({ name, scenario, width, height = 900, action, captureFull = true }) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await preparePage(page, scenario);
    await page.goto(`${baseURL}${shell}#/campaigns`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(180);
    await action?.(page);
    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflowFree: document.documentElement.scrollWidth <= window.innerWidth,
      welcomeHeight: document.querySelector('.campaigns-welcome')?.getBoundingClientRect().height || 0,
      gridTop: document.querySelector('.campaigns-dashboard-grid')?.getBoundingClientRect().top || 0
    }));
    const path = `${outputDir}/${name}.png`;
    if (captureFull) await page.screenshot({ path, fullPage: true });
    manifest.push({ name, scenario, width, height, path, layout, pageErrors });
    await page.close();
  };

  await capturePage({ name: 'dashboard-full-desktop', scenario: 'mine', width: 1440 });
  await capturePage({
    name: 'dashboard-navigation-closeup', scenario: 'mine', width: 1440, captureFull: false,
    action: async page => page.screenshot({ path: `${outputDir}/dashboard-navigation-closeup.png`, clip: { x: 0, y: 0, width: 1440, height: 96 } })
  });
  await capturePage({
    name: 'dashboard-welcome-banner-closeup', scenario: 'mine', width: 1440, captureFull: false,
    action: async page => page.screenshot({ path: `${outputDir}/dashboard-welcome-banner-closeup.png`, clip: { x: 80, y: 76, width: 1280, height: 380 } })
  });
  await capturePage({
    name: 'dashboard-upper-desktop', scenario: 'mine', width: 1440,
    captureFull: false,
    action: async page => page.screenshot({ path: `${outputDir}/dashboard-upper-desktop.png`, clip: { x: 0, y: 0, width: 1440, height: 560 } })
  });
  await capturePage({ name: 'dashboard-empty-desktop', scenario: 'empty', width: 1440 });
  await capturePage({ name: 'dashboard-with-campaign-desktop', scenario: 'mine', width: 1440 });
  await capturePage({ name: 'dashboard-public-desktop', scenario: 'public', width: 1440 });
  await capturePage({ name: 'dashboard-tablet', scenario: 'mine', width: 768, height: 1024 });
  await capturePage({ name: 'dashboard-smartphone', scenario: 'mine', width: 390, height: 844 });
  await capturePage({
    name: 'dashboard-primary-button-normal', scenario: 'mine', width: 1440,
    captureFull: false,
    action: async page => page.locator('#newBtn').screenshot({ path: `${outputDir}/dashboard-primary-button-normal.png` })
  });
  await capturePage({
    name: 'dashboard-primary-button-hover', scenario: 'mine', width: 1440,
    captureFull: false,
    action: async page => page.locator('#newBtn').hover().then(() => page.waitForTimeout(220)).then(() => page.locator('#newBtn').screenshot({ path: `${outputDir}/dashboard-primary-button-hover.png` }))
  });
  await capturePage({
    name: 'dashboard-quick-button-hover', scenario: 'mine', width: 1440,
    captureFull: false,
    action: async page => page.locator('.campaigns-quick-links a').first().hover().then(() => page.waitForTimeout(220)).then(() => page.locator('.campaigns-quick-links a').first().screenshot({ path: `${outputDir}/dashboard-quick-button-hover.png` }))
  });

  writeFileSync(`${outputDir}/manifest.json`, JSON.stringify({ baseURL, shell, scenarios: Object.keys(scenarios), screenshots: manifest }, null, 2));
  await browser.close();
  const failed = manifest.filter(item => item.pageErrors.length || !item.layout.overflowFree);
  console.log(`Captured ${manifest.length} dashboard visual states in ${outputDir}`);
  if (failed.length) {
    console.error(JSON.stringify(failed, null, 2));
    process.exitCode = 1;
  }
}

capture().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
