import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const shell = '/src/main/resources/META-INF/resources/index.html';
const mapFixture = resolve(process.cwd(), 'src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/library-cozy.webp');
const players = [
  { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
  { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
];
const users = {
  1: { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' },
  2: { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' },
  3: { id: 3, username: 'Gast', name: 'Gast Spieler', email: 'guest@example.test' }
};

async function seedDetailPage(page, sessionPlayer = users[1]) {
  const state = {
    campaign: {
      id: 7,
      name: 'Die Chronik',
      description: 'Eine Reise durch vergessene Reiche.',
      story: 'Die erste Seite ist noch unbeschrieben.',
      isPublic: false,
      started: false,
      maxPlayerCount: 4,
      maps: []
    },
    updateCount: 0
  };

  await page.addInitScript(player => {
    sessionStorage.setItem('player', JSON.stringify(player));
    window.confirm = () => true;
    window.EventSource = class extends EventTarget {
      constructor(url) { super(); this.url = url; this.readyState = 1; }
      close() { this.readyState = 2; }
      retry() {}
      reconcile() {}
    };
  }, sessionPlayer);

  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    let body = {};

    if (path === '/api/campaign/7' && request.method() === 'GET') body = state.campaign;
    else if (path === '/api/campaign-player/7') body = players;
    else if (path === `/api/campaign-player/7/${sessionPlayer.id}/role`) body = sessionPlayer.id === 1 ? { role: 'DM' } : sessionPlayer.id === 2 ? { role: 'PLAYER' } : {};
    else if (path.startsWith('/api/player/id/')) body = users[path.split('/').pop()] || {};
    else if (path === '/api/campaign/7' && request.method() === 'PATCH') {
      Object.assign(state.campaign, JSON.parse(request.postData() || '{}'));
      state.updateCount += 1;
      body = state.campaign;
    } else if (path === '/api/campaign/7/upload-map' && request.method() === 'POST') {
      state.campaign.maps = [{ index: 0, name: 'Chronikkarte', path: '/assets/dicekeeper/backgrounds/library-cozy.webp' }];
      state.campaign.selectedMapIndex = 0;
      body = state.campaign;
    } else if (path === '/api/campaign/7/maps/0' && request.method() === 'DELETE') {
      state.campaign.maps = [];
      body = state.campaign;
    } else if (path === '/api/campaign/7/selected-map' && request.method() === 'PATCH') body = state.campaign;

    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });

  return state;
}

test('campaign detail preserves editing, visibility, map and action contracts', async ({ page }) => {
  const state = await seedDetailPage(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(`${shell}#/campaign/7`, { waitUntil: 'networkidle' });
  await expect(page.locator('#cdTitle')).toBeVisible();
  await expect(page.locator('#cdCard')).toHaveCSS('border-top-style', 'double');
  await expect(page.locator('#cdCard')).toHaveCSS('border-top-width', '3px');
  await expect(page.locator('#cdCard')).toHaveCSS('border-radius', '12px');
  await expect(page.locator('#cdPageTitle')).toHaveCSS('position', 'absolute');
  await expect(page.locator('#cdPageTitle')).toHaveCSS('width', '1px');
  await expect(page.locator('#cdStatus')).toBeHidden();
  expect(await page.evaluate(() => {
    const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const corner = (selector) => document.querySelector(selector).getBoundingClientRect();
    return {
      backTopLeft: overlaps(corner('.dk-frame__corner--top-left'), corner('#cdBackTop')),
      roleTopRight: overlaps(corner('.dk-frame__corner--top-right'), corner('.campaign-detail-role-badge'))
    };
  })).toEqual({ backTopLeft: false, roleTopRight: false });
  await expect(page.locator('#cdCockpit img')).toHaveAttribute('src', /icons\/dice-d20\.webp/);
  await expect(page.locator('#cdDelete img')).toHaveAttribute('src', /icons\/delete\.webp/);
  await expect(page.locator('.campaign-detail-map-upload img')).toHaveAttribute('src', /icons\/map\.webp/);

  await page.locator('#cdTitle').fill('Die neue Chronik');
  await page.locator('#cdDesc').fill('Ein neues Kapitel beginnt.');
  await page.locator('#cdStory').fill('Nur der Dungeon Master sieht diese Notiz.');
  await page.locator('#cdMaxPlayers').fill('5');
  await page.locator('#cdSwitch').click();
  await expect(page.locator('#cdSwitch')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#cdVisibilityText')).toHaveText('Kampagne ist öffentlich');
  await page.locator('#cdUpdate').click();
  await expect(page.locator('#cdStatus')).toContainText('Kampagne aktualisiert');
  expect(state.updateCount).toBe(1);

  await page.locator('#cdMapFile').setInputFiles({
    name: 'chronik.jpg',
    mimeType: 'image/jpeg',
    buffer: readFileSync(mapFixture)
  });
  await expect(page.locator('#mcConfirm')).toBeVisible();
  await page.locator('#mcConfirm').click();
  await expect(page.locator('#cdDeleteMap')).toBeVisible();
  await page.locator('#cdDeleteMap').click();
  await expect(page.locator('#dkConfirmDelete')).toBeVisible();
  await page.locator('#dkConfirmDelete').click();
  await expect(page.locator('.campaign-detail-map-empty')).toBeVisible();
  expect(errors).toEqual([]);
});

test('campaign detail keeps player and not-joined views readable', async ({ page }) => {
  await seedDetailPage(page, users[2]);
  await page.goto(`${shell}#/campaign/7`, { waitUntil: 'networkidle' });
  await expect(page.locator('#cdLeave')).toBeVisible();
  await expect(page.locator('.campaign-detail-role-badge')).toContainText('Spieler');
  await expect(page.locator('.your-role .role-player')).toContainText('Spieler');

  const guestPage = await page.context().newPage();
  await seedDetailPage(guestPage, users[3]);
  await guestPage.goto(`${shell}#/campaign/7`, { waitUntil: 'networkidle' });
  await expect(guestPage.locator('#cdJoin')).toBeVisible();
  await expect(guestPage.locator('.campaign-detail-role-badge')).toContainText('Abenteurer');
  await guestPage.close();
});

test('campaign detail remains overflow-free across the approved width matrix', async ({ page }) => {
  await seedDetailPage(page);
  for (const width of [320, 480, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${shell}#/campaign/7`, { waitUntil: 'networkidle' });
    await expect(page.locator('#cdContent')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
