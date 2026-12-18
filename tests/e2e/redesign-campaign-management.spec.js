import { expect, test } from '@playwright/test';

const shell = '/src/main/resources/META-INF/resources/index.html';
const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
const otherPlayer = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
const campaign = { id: 7, name: 'Die Chronik', description: 'Eine Reise durch vergessene Reiche.', story: 'Die erste Seite ist noch unbeschrieben.', isPublic: false, started: false, playerId: 1, maxPlayerCount: 4, maps: [] };
const campaignPlayers = [
  { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
  { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
];

async function seed(page) {
  const state = { deleteCount: 0, markerCount: 0 };
  await page.addInitScript(seedPlayer => {
    sessionStorage.setItem('player', JSON.stringify(seedPlayer));
    window.EventSource = class extends EventTarget { constructor(url) { super(); this.url = url; this.readyState = 1; } close() { this.readyState = 2; } retry() {} reconcile() {} };
  }, player);
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let body = {};
    let status = 200;
    if (path === '/api/campaign/player/1') body = [campaign];
    else if (path === '/api/campaign/public/all') body = [{ ...campaign, id: 8, name: 'Öffentliche Chronik', isPublic: true, playerId: 8 }];
    else if (path === '/api/campaign-player/player/1') body = [];
    else if (path === '/api/campaign/7') body = campaign;
    else if (path === '/api/campaign-player/7') body = campaignPlayers;
    else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/player/id/2') body = otherPlayer;
    else if (path === '/api/character/5') body = { id: 5, name: 'Aria', level: 1, race: 'Elf', characterClass: { name: 'Ranger' }, background: { name: 'Wanderer' }, abilityScores: [] };
    else if (path.endsWith('/game/map-markers')) body = [];
    else if (path.includes('/game/map-marker')) { state.markerCount += 1; body = { id: state.markerCount, type: 'quest', label: 'Taverne' }; }
    else if (path === '/api/campaign/7' && request.method() === 'DELETE') { state.deleteCount += 1; body = {}; }
    else if (path.includes('/leave/')) body = {};
    else if (path.includes('/approve-character/') || path.includes('/reject-character/')) body = {};
    else if (path === '/api/campaign/7/campaign') body = {};
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  return state;
}

test('campaign management keeps shared dialogs and player actions usable', async ({ page }) => {
  const state = await seed(page);
  await page.goto(`${shell}#/campaigns`, { waitUntil: 'networkidle' });
  await expect(page.locator('#myCampaignsList .campaign')).toBeVisible();
  await page.locator('#myCampaignsList .campaign-delete-btn').click();
  await expect(page.locator('.campaign-management-confirm-dialog')).toBeVisible();
  await expect(page.locator('#dkConfirmDelete')).toHaveText('Kampagne löschen');
  await page.locator('#dkConfirmCancel').click();
  await expect(page.locator('.campaign-management-confirm-dialog')).toBeHidden();
  expect(state.deleteCount).toBe(0);

  await page.goto(`${shell}#/campaign/7/cockpit`, { waitUntil: 'networkidle' });
  await expect(page.locator('.ck-role-tag.player')).toContainText('Spieler');
  await expect(page.locator('.ck-role-tag.dm')).toContainText('Dungeon Master');
  await page.locator('#ckMapAddPoint').click();
  await expect(page.locator('#ckAddPointModal')).toBeVisible();
  await page.locator('#ckPointLabel').fill('Taverne');
  await page.locator('#ckPointSave').click();
  expect(state.markerCount).toBe(1);

  await page.goto(`${shell}#/campaign/7/review/3`, { waitUntil: 'networkidle' });
  await expect(page.locator('.character-review-meta')).toBeVisible();
  expect(await page.locator('.character-review-meta img').count()).toBeGreaterThan(0);
});

test('campaign management remains overflow-free at approved widths', async ({ page }) => {
  await seed(page);
  for (const width of [320, 480, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/campaigns', '/campaign/7/cockpit', '/campaign/7/review/3']) {
      await page.goto(`${shell}#${route}`, { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${route} overflows at ${width}px`).toBe(true);
      expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth), `${route} body overflows at ${width}px`).toBe(true);
    }
  }
});
