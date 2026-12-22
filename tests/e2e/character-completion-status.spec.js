import { expect, test } from '@playwright/test';

const shell = '/src/main/resources/META-INF/resources/index.html';

test('character selection keeps submission status readable and non-green', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('player', JSON.stringify({ id: 7, username: 'tanja', name: 'Tanja', email: 'tanja@example.test' })));
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let body = {};
    if (path === '/api/campaign/101') body = { id: 101, name: 'The Amber Vault', playerId: 99 };
    else if (path === '/api/player/id/99') body = { id: 99, username: 'dungeonmaster' };
    else if (path === '/api/character/all') body = [{ id: 501, name: 'Mara', level: 1, characterClass: { name: 'Ranger' } }];
    else if (path === '/api/campaign-player/101/7/submit-character' && request.method() === 'POST') body = { ok: true };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });

  await page.goto(`${shell}#/campaign/101/select-character`);
  await expect(page.locator('#csPageTitle')).toBeVisible();
  await page.locator('.character-item').click();
  await page.locator('#csSubmitBtn').click();
  await expect(page.locator('#csStatus')).toBeVisible();
  await expect(page.locator('#csStatus')).toHaveText('Charakter zur Prüfung durch den DM eingereicht.');
  await expect(page.locator('#csStatus')).toHaveCSS('color', 'rgb(121, 80, 45)');
  await expect(page.locator('#csStatus')).toHaveCSS('border-top-color', 'rgb(166, 124, 56)');
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-COMPLETION-STATUS-2026-12-22/submission-success-desktop.png', fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-COMPLETION-STATUS-2026-12-22/submission-success-mobile.png', fullPage: true });
});
