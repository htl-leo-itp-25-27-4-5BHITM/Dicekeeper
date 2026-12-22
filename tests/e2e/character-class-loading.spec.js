import { expect, test } from '@playwright/test';

const shell = '/src/main/resources/META-INF/resources/index.html';

test('character wizard loads and selects classes', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('player', JSON.stringify({ id: 1, username: 'tanja', name: 'Tanja', email: 'tanja@example.test' })));
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let body = {};
    if (path === '/api/classes') body = ['Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer'].map((name, index) => ({ id: index + 1, name, description: `${name} class.` }));
    else if (path === '/api/background/all') body = [{ id: 1, name: 'Acolyte', description: 'Temple servant.' }];
    else if (path === '/api/ability/all') body = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'].map((name, index) => ({ id: index + 1, name }));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  const expectGoldFocus = async locator => {
    await locator.focus();
    await expect.poll(() => locator.evaluate(el => getComputedStyle(el).outlineColor)).toBe('rgb(166, 124, 56)');
  };
  await page.goto(`${shell}#/character/create?campaignId=51`);
  await expect(page.locator('#ccCharName')).toBeVisible();
  await page.locator('#ccCharName').fill('Aria');
  await page.locator('#ccRace').selectOption({ label: 'Human' });
  await page.locator('#ccAlign').selectOption({ label: 'True Neutral' });
  await expectGoldFocus(page.locator('#ccCharName'));
  await expect.poll(() => page.locator('#ccCharName').evaluate(el => ({ outline: getComputedStyle(el).outlineColor, shadow: getComputedStyle(el).boxShadow }))).toMatchObject({ outline: 'rgb(166, 124, 56)' });
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/focused-character-name.png', fullPage: true });
  await expectGoldFocus(page.locator('#ccAlign'));
  await expect.poll(() => page.locator('#ccAlign').evaluate(el => getComputedStyle(el).outlineColor)).toBe('rgb(166, 124, 56)');
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/focused-alignment-select.png', fullPage: true });
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-1.png', fullPage: true });
  await page.locator('#ccNext1').click();
  await expect(page.locator('#ccClassGrid .selection-card')).toHaveCount(10);
  await expectGoldFocus(page.locator('#ccClassGrid .selection-card').first());
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-2.png', fullPage: true });
  await page.locator('#ccClassGrid .selection-card').first().click();
  await expect(page.locator('#ccNext2')).toBeEnabled();
  await page.locator('#ccNext2').click();
  await expect(page.locator('#ccBgGrid .selection-card')).toHaveCount(1);
  await expectGoldFocus(page.locator('#ccBgGrid .selection-card').first());
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-3.png', fullPage: true });
  await page.locator('#ccBgGrid .selection-card').first().click();
  await page.locator('#ccNext3').click();
  await expect(page.locator('#ccAbilityGrid .ability-box')).toHaveCount(6);
  await expect(page.locator('#ccPoints')).toHaveText('27');
  await expectGoldFocus(page.locator('#ccAbilityGrid .ability-btn[data-action="inc"]').first());
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-4.png', fullPage: true });
  await page.locator('#ccAbilityGrid .ability-btn[data-action="inc"]').first().click();
  await expect(page.locator('#ccPoints')).toHaveText('26');
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-4-adjusted.png', fullPage: true });
  await page.locator('#ccBack4').click();
  await page.locator('#ccBack3').click();
  await page.locator('#ccNext2').click();
  await page.locator('#ccNext3').click();
  await expect(page.locator('#ccAbilityGrid .ability-box')).toHaveCount(6);

  await page.locator('#ccCreateBtn').click();
  await expect(page.locator('#ccStep5')).toHaveClass(/active/);
  await expect(page.locator('#ccStatus')).toBeHidden();
  await expect(page.locator('.app-toast-info')).toHaveCount(0);
  await expect(page.locator('.preview-avatar')).toHaveCSS('background-color', 'rgb(217, 170, 73)');
  await page.screenshot({ path: 'docs/redesign/management/reports/screenshots/CHARACTER-CLASS-LOADING-2026-12-22/completion-state.png', fullPage: true });
});
