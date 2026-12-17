import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const shell = '/src/main/resources/META-INF/resources/index.html';
const mapFixture = resolve(process.cwd(), 'src/main/resources/META-INF/resources/assets/dicekeeper/backgrounds/library-cozy.webp');

async function seedCreatePage(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('player', JSON.stringify({ id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' }));
    window.confirm = () => true;
    window.EventSource = class extends EventTarget {
      constructor(url) { super(); this.url = url; this.readyState = 1; }
      close() { this.readyState = 2; }
      retry() {}
      reconcile() {}
    };
  });
  await page.route('**/api/**', async route => {
    const body = route.request().method() === 'POST' && route.request().url().endsWith('/api/campaign')
      ? { id: 99, name: 'Die Chronik', isPublic: true, maxPlayerCount: 4, maps: [] }
      : {};
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(`${shell}#/campaign/new`, { waitUntil: 'networkidle' });
  await expect(page.locator('main[aria-labelledby="ccPageTitle"]')).toBeVisible();
}

test('campaign creation keeps validation, visibility and map upload usable', async ({ page }) => {
  await seedCreatePage(page);
  await expect(page.locator('#ccPageTitle')).toHaveText('Kampagne erstellen');
  await expect(page.locator('.campaign-create-map-icon')).toHaveAttribute('src', /icons\/map\.webp/);
  await expect(page.locator('#ccDescChars')).toHaveText('Zeichen: 1000');

  await page.locator('#ccCreateBtn').click();
  await expect(page.locator('#ccStatus')).toContainText('Kampagnenname ist erforderlich');
  await expect(page.locator('#ccName')).toBeFocused();

  await page.locator('#ccName').fill('Die Bibliothekschronik');
  await page.locator('#ccMaxPlayers').fill('0');
  await page.locator('#ccCreateBtn').click();
  await expect(page.locator('#ccStatus')).toContainText('mindestens 1');
  await page.locator('#ccMaxPlayers').fill('4');

  await expect(page.locator('#ccVisibilitySwitch')).toHaveAttribute('aria-checked', 'true');
  await page.locator('#ccVisibilitySwitch').click();
  await expect(page.locator('#ccVisibilitySwitch')).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('#ccVisibilityText')).toHaveText('Kampagne ist privat');

  await page.locator('#ccMapFile').setInputFiles({
    name: 'chronik.jpg',
    mimeType: 'image/jpeg',
    buffer: readFileSync(mapFixture)
  });
  await expect(page.locator('#mcConfirm')).toBeVisible();
  await page.locator('#mcConfirm').click();
  await expect(page.locator('#ccMapPreview')).toBeVisible();
  await expect(page.locator('#ccMapFileName')).toHaveText('Karten 1/5');
});

test('campaign creation remains overflow-free at compact widths', async ({ page }) => {
  await seedCreatePage(page);
  for (const width of [320, 480, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('main[aria-labelledby="ccPageTitle"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
