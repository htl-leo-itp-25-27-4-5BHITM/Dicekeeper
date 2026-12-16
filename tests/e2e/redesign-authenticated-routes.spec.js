import { expect, test } from '@playwright/test';

const shell = '/src/main/resources/META-INF/resources/index.html';

const campaign = {
  id: 7,
  name: 'Die Chronik',
  description: 'Eine Reise durch vergessene Reiche.',
  story: 'Die erste Seite ist noch unbeschrieben.',
  isPublic: false,
  started: false,
  playerId: 1,
  maps: []
};

const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
const otherPlayer = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
const character = {
  id: 5,
  name: 'Aria',
  level: 1,
  backstory: 'Eine neugierige Wanderin.',
  characterClass: { name: 'Ranger' },
  abilityScores: [
    { abilityName: 'Strength', score: 12 },
    { abilityName: 'Dexterity', score: 14 },
    { abilityName: 'Constitution', score: 10 },
    { abilityName: 'Intelligence', score: 10 },
    { abilityName: 'Wisdom', score: 13 },
    { abilityName: 'Charisma', score: 10 }
  ],
  skills: []
};

const campaignPlayers = [
  { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
  { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
];

async function seedAuthenticatedPage(page, sessionPlayer = player) {
  await page.addInitScript((seedPlayer) => {
    sessionStorage.setItem('player', JSON.stringify(seedPlayer));
    window.confirm = () => true;
    window.EventSource = class extends EventTarget {
      constructor(url) {
        super();
        this.url = url;
        this.readyState = 1;
      }

      close() { this.readyState = 2; }
      retry() {}
      reconcile() {}
    };
  }, sessionPlayer);

  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    let body = {};

    if (path === '/api/campaign/7' || path === '/api/campaign/7/') body = campaign;
    else if (path === '/api/campaign-player/7') body = campaignPlayers;
    else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
    else if (path === '/api/campaign-player/7/2/role') body = { role: 'PLAYER' };
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/player/id/2') body = otherPlayer;
    else if (path === '/api/character/5') body = character;
    else if (path === '/api/character/all') body = [character];
    else if (path === '/api/classes') body = [{ id: 1, name: 'Ranger', description: 'Waldläufer' }];
    else if (path === '/api/background/all') body = [{ id: 1, name: 'Wanderer', description: 'Kennt viele Wege.' }];
    else if (path === '/api/ability/all') body = [];
    else if (path.endsWith('/selected-map')) body = null;
    else if (path.endsWith('/game/map-markers')) body = [];
    else if (path.endsWith('/game/decisions')) body = [];
    else if (path.endsWith('/game/chat')) body = [];
    else if (path.endsWith('/game/fog-exploration')) body = {};
    else if (path.endsWith('/game/state')) {
      body = {
        playerHp: { 2: 10 },
        playerMaxHp: { 2: 10 },
        playerActive: { 2: true },
        currentTurnPlayerId: 2,
        currentTurnPlayerName: 'Spieler Eins'
      };
    }

    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

async function openRoute(page, route, selector) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${shell}#${route}`);
  await expect(page.locator(selector)).toBeVisible({ timeout: 10000 });
  expect(errors, `${route} emitted page errors`).toEqual([]);
}

test('campaign create and detail routes render their semantic shells', async ({ page }) => {
  await seedAuthenticatedPage(page);
  await openRoute(page, '/campaign/new', 'main[aria-labelledby="ccPageTitle"]');
  await expect(page.locator('#ccName')).toBeVisible();

  await openRoute(page, '/campaign/7', 'main[aria-labelledby="cdPageTitle"]');
  await expect(page.locator('#cdContent')).toBeVisible();
});

test('character selection and review routes render their guarded states', async ({ page }) => {
  await seedAuthenticatedPage(page);
  await openRoute(page, '/campaign/7/select-character', 'main[aria-labelledby="csPageTitle"]');
  await expect(page.locator('#charList')).toBeVisible();

  await openRoute(page, '/campaign/7/review/3', 'main[aria-labelledby="crPageTitle"]');
  await expect(page.locator('#crContent')).toBeVisible();
});

test('cockpit route renders campaign controls and map fallback', async ({ page }) => {
  await seedAuthenticatedPage(page);
  await openRoute(page, '/campaign/7/cockpit', 'main[aria-label="Dungeon-Master-Cockpit"]');
  await expect(page.locator('#ckTitle')).toHaveText('Die Chronik');
  await expect(page.locator('#ckMapBox')).toBeVisible();
});

test('migrated compact controls keep the medieval token contract', async ({ page }) => {
  await seedAuthenticatedPage(page);
  await page.setViewportSize({ width: 320, height: 900 });

  await openRoute(page, '/character/create', 'main[aria-labelledby="ccCharacterPageTitle"]');
  await expect(page.locator('#ccNext1')).toHaveCSS('background-color', 'rgb(217, 170, 73)');

  await openRoute(page, '/campaign/new', 'main[aria-labelledby="ccPageTitle"]');
  await expect(page.locator('#ccVisibilitySwitch .switch-thumb')).toHaveCSS('background-color', 'rgb(217, 170, 73)');

  await openRoute(page, '/profile', 'main[aria-labelledby="profileHeading"]');
  await expect(page.locator('#pvSave')).toHaveCSS('background-color', 'rgb(217, 170, 73)');

  await openRoute(page, '/campaign/7/cockpit', 'main[aria-label="Dungeon-Master-Cockpit"]');
  await expect(page.locator('.ck-hero-top')).toHaveCSS('flex-direction', 'column');
  await expect(page.locator('.ck-map-tools')).toHaveCSS('display', 'grid');
  const heroLayout = await page.locator('.ck-hero').evaluate(hero => {
    const badges = hero.querySelector('.ck-hero-badges').getBoundingClientRect();
    const title = hero.querySelector('.ck-title').getBoundingClientRect();
    return { badgesBottom: badges.bottom, titleTop: title.top };
  });
  expect(heroLayout.badgesBottom).toBeLessThanOrEqual(heroLayout.titleTop + 1);
});

test('GM route renders docking panels, chat and dice controls', async ({ page }) => {
  await seedAuthenticatedPage(page);
  await openRoute(page, '/campaign/7/gm', 'main[aria-label="Dungeon-Master-Arbeitsbereich"]');
  await expect(page.locator('#gmChatInput')).toBeVisible();
  await expect(page.locator('#gmDiceChips')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Gruppenentscheidungen/ })).toBeVisible();
});

test('player and table routes render their role-specific shells', async ({ page }) => {
  await seedAuthenticatedPage(page, otherPlayer);
  await openRoute(page, '/campaign/7/play', 'main[aria-label="Laufende Spieleransicht"]');
  await expect(page.locator('#pvMapCard')).toBeVisible();

  await openRoute(page, '/campaign/7/table', 'main[aria-label="Gemeinsame Spielansicht"]');
  await expect(page.locator('#tvCampaignName')).toHaveText('Die Chronik');
  await expect(page.locator('#tvPlayerList')).toBeVisible();
});

test('critical role surfaces use platform-stable icon fallbacks', async ({ page }) => {
  await seedAuthenticatedPage(page, player);
  const routes = [
    { path: '/campaign/7/cockpit', root: '.ck-hero' },
    { path: '/campaign/7/gm', root: '.gm-page' },
    { path: '/campaign/7/play', root: '#pvGameMain' },
    { path: '/campaign/7/table', root: '.table-view' }
  ];

  for (const route of routes) {
    await page.goto(`${shell}#${route.path}`);
    await expect(page.locator(route.root)).toBeVisible({ timeout: 10000 });
    const text = await page.locator(route.root).innerText();
    expect(text, `${route.path} must not depend on unsupported emoji glyphs`).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  }
});

test('role routes stay within the approved responsive width matrix', async ({ page }) => {
  const matrix = [320, 480, 768, 1024, 1440, 1920];
  const routes = [
    { path: '/campaign/new', player: player, selector: 'main[aria-labelledby="ccPageTitle"]' },
    { path: '/campaign/7/select-character', player: otherPlayer, selector: 'main[aria-labelledby="csPageTitle"]' },
    { path: '/campaign/7/gm', player: player, selector: 'main[aria-label="Dungeon-Master-Arbeitsbereich"]' },
    { path: '/campaign/7/play', player: otherPlayer, selector: 'main[aria-label="Laufende Spieleransicht"]' },
    { path: '/campaign/7/table', player: otherPlayer, selector: 'main[aria-label="Gemeinsame Spielansicht"]' }
  ];

  for (const width of matrix) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await seedAuthenticatedPage(page, route.player);
      await page.goto(`${shell}#${route.path}`);
      await expect(page.locator(route.selector)).toBeVisible({ timeout: 10000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
});
