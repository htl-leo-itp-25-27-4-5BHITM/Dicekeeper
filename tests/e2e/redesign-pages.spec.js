import { expect, test } from '@playwright/test';

const shell = '/src/main/resources/META-INF/resources/index.html';

async function seedPlayer(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('player', JSON.stringify({ id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' }));
  });
}

async function mockPageApis(page) {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    let body = {};
    if (url.pathname === '/api/campaign/player/1') body = [{ id: 7, name: 'Die Chronik', description: 'Eine Reise', isPublic: false, started: false }];
    else if (url.pathname === '/api/campaign/public/all') body = [];
    else if (url.pathname === '/api/campaign-player/player/1') body = [];
    else if (url.pathname === '/api/player/id/1') body = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

test('public landing exposes the semantic main and approved root assets', async ({ page, request }) => {
  await page.goto(shell);
  await expect(page.locator('main#lpMain')).toBeVisible();
  await expect(page.locator('#lpHeroHeading')).toHaveCSS('font-family', /Cinzel|Georgia|serif/i);
  await expect(page.locator('.lp-hero-bg')).toHaveCSS('background-image', /landing\.webp/);
  expect((await page.locator('#lpNavAgent').boundingBox()).height).toBeGreaterThanOrEqual(44);
  for (const path of [
    '/assets/dicekeeper/backgrounds/landing.webp',
    '/llms.txt',
    '/skills/dicekeeper-stories/SKILL.md'
  ]) {
    expect((await request.get(path)).ok()).toBe(true);
  }
});

test('landing scroll indicator stays in flow and reaches the next section', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 600 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(shell);

  const scrollButton = page.locator('.lp-hero-scroll');
  await expect(scrollButton).toHaveAttribute('aria-label', 'Zu den Funktionen scrollen');
  await expect(scrollButton).toHaveCSS('position', 'static');
  expect((await scrollButton.boundingBox()).height).toBeGreaterThanOrEqual(44);

  const spacing = await page.evaluate(() => {
    const actions = document.querySelector('.lp-hero-actions').getBoundingClientRect();
    const arrow = document.querySelector('.lp-hero-scroll').getBoundingClientRect();
    const hero = document.querySelector('.lp-hero').getBoundingClientRect();
    return { actionToArrow: arrow.top - actions.bottom, arrowToHero: hero.bottom - arrow.bottom };
  });
  expect(spacing.actionToArrow).toBeGreaterThanOrEqual(24);
  expect(spacing.arrowToHero).toBeGreaterThanOrEqual(24);

  await scrollButton.press('Enter');
  await expect.poll(() => page.evaluate(() => (
    document.getElementById('lpFeaturesSection')?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
  ))).toBeLessThanOrEqual(1);
});

test('campaign and profile pages expose landmarks, token surfaces and keyboard navigation', async ({ page }) => {
  await seedPlayer(page);
  await mockPageApis(page);

  await page.goto(`${shell}#/campaigns`);
  await expect(page.locator('main[aria-labelledby="campaignsHeading"]')).toBeVisible();
  const campaign = page.locator('.campaign').first();
  const campaignTrigger = campaign.locator('.campaign-info');
  await expect(campaign).toHaveAttribute('role', 'group');
  await expect(campaignTrigger).toHaveAttribute('role', 'button');
  await expect(campaignTrigger).toHaveAttribute('tabindex', '0');
  await campaignTrigger.focus();
  await campaignTrigger.press('Enter');
  await expect(page).toHaveURL(/#\/campaign\/7$/);

  await page.goto(`${shell}#/profile`);
  await expect(page.locator('main[aria-labelledby="profileHeading"]')).toBeVisible();
  await expect(page.locator('#pvStatus')).toHaveAttribute('role', 'status');
  await expect(page.locator('#pvUsername')).not.toHaveCSS('border-radius', '999px');
  expect((await page.locator('#pvSave').boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect((await page.locator('#pvThemeToggle').boundingBox()).height).toBeGreaterThanOrEqual(44);
});

test('public adventure book exposes its accessible chapter shell and reading mascot', async ({ page }) => {
  await page.goto(`${shell}#/guide`);
  await expect(page.locator('main.guide-shell[aria-labelledby="guidePageTitle"]')).toBeVisible();
  await expect(page.locator('.guide-hero-visual img')).toHaveAttribute('src', '/assets/dicekeeper/mascot/dragon-reading.webp');
  await expect(page.locator('[aria-label="Kapitelübersicht"]')).toBeVisible();
});

test('redesign dashboard remains usable across the approved responsive matrix', async ({ page }) => {
  await seedPlayer(page);
  await mockPageApis(page);
  for (const width of [320, 480, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${shell}#/campaigns`);
    await expect(page.locator('main[aria-labelledby="campaignsHeading"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const layout = await page.evaluate(() => {
      const pageEl = document.querySelector('.campaigns-page');
      const welcome = document.querySelector('.campaigns-welcome');
      const grid = document.querySelector('.campaigns-dashboard-grid');
      const rect = element => {
        const box = element.getBoundingClientRect();
        return { left: box.left, right: box.right, width: box.width };
      };
      return {
        display: getComputedStyle(pageEl).display,
        welcome: rect(welcome),
        grid: rect(grid),
        viewport: window.innerWidth
      };
    });
    expect(layout.display).toBe('block');
    expect(layout.welcome.left).toBeGreaterThanOrEqual(0);
    expect(layout.welcome.right).toBeLessThanOrEqual(layout.viewport + 1);
    expect(layout.grid.left).toBeGreaterThanOrEqual(0);
    expect(layout.grid.right).toBeLessThanOrEqual(layout.viewport + 1);
    await expect(page.locator('.campaigns-quick')).toBeVisible();
  }
});
