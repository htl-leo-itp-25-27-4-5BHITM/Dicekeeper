import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const shell = process.env.PLAYWRIGHT_SHELL_PATH || '/src/main/resources/META-INF/resources/index.html';
const outputDir = process.env.CAMPAIGN_MANAGEMENT_VISUAL_OUTPUT || 'docs/redesign/management/reports/screenshots/phase-7-3-collective-2026-12-18';
const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
const otherPlayer = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
const campaign = { id: 7, name: 'Die Chronik', description: 'Eine Reise durch vergessene Reiche.', story: 'Die erste Seite ist noch unbeschrieben.', isPublic: false, started: false, playerId: 1, maxPlayerCount: 4, maps: [] };
const campaignPlayers = [
  { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
  { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
];
const character = { id: 5, name: 'Aria', level: 1, info: 'Eine neugierige Wanderin.', race: 'Elf', alignment: 'Neutral gut', characterClass: { name: 'Ranger' }, background: { name: 'Wanderer' }, abilityScores: [{ abilityName: 'Strength', score: 12 }, { abilityName: 'Dexterity', score: 14 }, { abilityName: 'Constitution', score: 10 }, { abilityName: 'Intelligence', score: 10 }, { abilityName: 'Wisdom', score: 13 }, { abilityName: 'Charisma', score: 10 }] };

function waitForServer(url, timeoutMs = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const poll = async () => {
      try { if ((await fetch(url)).ok) return resolve(); } catch {}
      if (Date.now() - start > timeoutMs) return reject(new Error(`Timed out waiting for ${url}`));
      setTimeout(poll, 100);
    };
    poll();
  });
}

async function seedPage(page) {
  let campaignsEmpty = false;
  let reviewEmpty = false;
  await page.addInitScript(seedPlayer => {
    sessionStorage.setItem('player', JSON.stringify(seedPlayer));
    window.EventSource = class extends EventTarget { constructor(url) { super(); this.url = url; this.readyState = 1; } close() { this.readyState = 2; } retry() {} reconcile() {} };
  }, player);
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let body = {};
    let status = 200;
    if (path === '/api/campaign/player/1') body = campaignsEmpty ? [] : [campaign];
    else if (path === '/api/campaign/public/all') body = campaignsEmpty ? [] : [{ ...campaign, id: 8, name: 'Öffentliche Chronik', isPublic: true, playerId: 9 }];
    else if (path === '/api/campaign-player/player/1') body = campaignsEmpty ? [] : [];
    else if (path === '/api/campaign/7') body = campaign;
    else if (path === '/api/campaign-player/7') body = campaignPlayers;
    else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/player/id/2') body = otherPlayer;
    else if (path === '/api/character/5') { body = reviewEmpty ? {} : character; status = reviewEmpty ? 404 : 200; }
    else if (path === '/api/campaign-player/7/approve-character/3') body = {};
    else if (path === '/api/campaign-player/7/reject-character/3') body = {};
    else if (path.endsWith('/game/map-markers')) body = [];
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  return {
    setCampaignsEmpty(value) { campaignsEmpty = value; },
    setReviewEmpty(value) { reviewEmpty = value; }
  };
}

async function capture(page, name) {
  const path = join(outputDir, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  return path;
}

async function main() {
  mkdirSync(outputDir, { recursive: true });
  let server;
  let startedServer = false;
  const screenshots = [];
  try {
    try { await waitForServer(`${baseURL}${shell}`); } catch {
      server = spawn('node', ['scripts/serve-client.mjs'], { stdio: 'ignore' });
      startedServer = true;
      await waitForServer(`${baseURL}${shell}`);
    }
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const state = await seedPage(page);

    await page.goto(`${baseURL}${shell}#/campaigns`, { waitUntil: 'networkidle' });
    await page.locator('#myCampaignsList .campaign').waitFor();
    screenshots.push(await capture(page, 'campaigns-desktop-filled'));
    await page.locator('#myCampaignsList .campaign-delete-btn').hover();
    screenshots.push(await capture(page, 'campaigns-delete-hover'));
    await page.locator('#myCampaignsList .campaign-delete-btn').click();
    await page.locator('.campaign-management-confirm-dialog').waitFor();
    screenshots.push(await capture(page, 'campaigns-delete-dialog'));
    await page.locator('#dkConfirmCancel').click();
    state.setCampaignsEmpty(true);
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#myCampaignsList .campaigns-empty-state').waitFor();
    screenshots.push(await capture(page, 'campaigns-empty'));

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${baseURL}${shell}#/campaign/7/cockpit`, { waitUntil: 'networkidle' });
    await page.locator('#ckTitle').waitFor();
    screenshots.push(await capture(page, 'cockpit-desktop'));
    await page.locator('#ckMapAddPoint').click();
    await page.locator('#ckAddPointModal').waitFor({ state: 'visible' });
    screenshots.push(await capture(page, 'cockpit-point-dialog'));
    await page.locator('#ckPointCancel').click();
    await page.setViewportSize({ width: 768, height: 1000 });
    await page.goto(`${baseURL}${shell}#/campaign/7/cockpit`, { waitUntil: 'networkidle' });
    screenshots.push(await capture(page, 'cockpit-tablet'));
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.goto(`${baseURL}${shell}#/campaign/7/cockpit`, { waitUntil: 'networkidle' });
    screenshots.push(await capture(page, 'cockpit-smartphone'));

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${baseURL}${shell}#/campaign/7/review/3`, { waitUntil: 'networkidle' });
    await page.locator('#crContent .player-info').waitFor();
    screenshots.push(await capture(page, 'character-review-desktop'));
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.goto(`${baseURL}${shell}#/campaign/7/review/3`, { waitUntil: 'networkidle' });
    screenshots.push(await capture(page, 'character-review-smartphone'));
    state.setReviewEmpty(true);
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.character-review-empty').waitFor();
    screenshots.push(await capture(page, 'character-review-empty'));

    writeFileSync(join(outputDir, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), routes: ['/campaigns', '/campaign/7/cockpit', '/campaign/7/review/3'], screenshots: screenshots.map(path => path.replaceAll('\\', '/')), states: ['filled', 'hover', 'delete-dialog', 'empty', 'desktop', 'tablet', 'smartphone'] }, null, 2));
    await browser.close();
    console.log(`Captured ${screenshots.length} campaign-management states in ${outputDir}`);
  } finally {
    if (startedServer && server) server.kill('SIGTERM');
  }
}

main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
