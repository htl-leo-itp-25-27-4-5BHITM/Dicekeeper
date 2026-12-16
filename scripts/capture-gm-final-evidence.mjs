import { chromium } from '@playwright/test';

const output = 'docs/redesign/management/reports/screenshots/2026-12-16-final-local-stack-v2/gm-1440-final.png';
const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
const campaign = { id: 7, name: 'Die Chronik', description: 'Eine Reise', story: 'Die erste Seite ist noch unbeschrieben.', isPublic: false, started: true, playerId: 1, maps: [] };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.addInitScript(seed => {
  sessionStorage.setItem('player', JSON.stringify(seed));
  window.EventSource = class extends EventTarget {
    constructor(url) { super(); this.url = url; this.readyState = 1; }
    close() { this.readyState = 2; }
    retry() {}
    reconcile() {}
  };
}, player);
await page.route('**/api/**', async route => {
  const path = new URL(route.request().url()).pathname;
  let body = {};
  if (path === '/api/campaign/7' || path === '/api/campaign/7/') body = campaign;
  else if (path === '/api/campaign-player/7') body = [{ id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'APPROVED' }, { id: 4, campaignId: 7, playerId: 1, role: 'DM' }];
  else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
  else if (path === '/api/player/id/1') body = player;
  else if (path === '/api/player/id/2') body = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
  else if (path === '/api/character/5') body = { id: 5, name: 'Aria', level: 1, race: 'Mensch', characterClass: { name: 'Ranger' }, abilityScores: [] };
  else if (path.endsWith('/game/map-markers') || path.endsWith('/game/decisions') || path.endsWith('/game/chat')) body = [];
  else if (path.endsWith('/game/state')) body = { playerHp: { 2: 10 }, playerMaxHp: { 2: 10 }, playerActive: { 2: true }, currentTurnPlayerId: 2 };
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
});
await page.goto('http://localhost:8080/#/campaign/7/gm', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
await page.screenshot({ path: output, fullPage: true });
await browser.close();
console.log(`Captured ${output}`);
