import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const fixture = '/tests/e2e/fixtures/campaign-create.html';

const aiAnswer = [
  'Gern! Hier ist deine Kampagne:',
  '',
  '```text',
  '=== DICEKEEPER KAMPAGNE ===',
  'Titel: Die Glocken von Nebelfurt',
  'Max Spieler: 5',
  'Beschreibung:',
  'Seit drei Nächten läuten in Nebelfurt die Glocken – obwohl der Turm leer steht.',
  'Story:',
  'Akt 1:',
  '- Die Sumpfhexe Morwen bindet mit jedem Läuten eine Seele.',
  '=== ENDE ===',
  '```',
  '',
  'Soll ich die NPCs von Akt 1 ausarbeiten?'
].join('\n');

// Optional in-process file transport for environments without localhost sockets.
test.beforeEach(async ({ page }) => {
  if (!process.env.PLAYWRIGHT_OFFLINE) return;
  const root = resolve('.');
  await page.route('http://dicekeeper.test/**', async route => {
    const file = resolve(root, '.' + decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(root + sep)) return route.fulfill({ status: 403, body: '' });
    try {
      const body = await readFile(file);
      const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
      return route.fulfill({ contentType: types[extname(file)] || 'application/octet-stream', body });
    } catch { return route.fulfill({ status: 404, body: '' }); }
  });
});

async function openCreateView(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/**', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: route.request().url().includes('unread') ? '0' : '[]'
  }));
  await page.goto(fixture);
  await page.evaluate(() => window.viewReady);
  return { errors };
}

test('copies the AI prompt and fills the campaign form from the pasted answer', async ({ page }) => {
  const { errors } = await openCreateView(page);
  await page.evaluate(() => {
    window.copiedPrompt = null;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.copiedPrompt = text; } } });
  });

  await page.locator('#ccName').fill('Arbeitstitel');
  await page.getByRole('button', { name: 'KI-Assistent öffnen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Kampagne mit KI erstellen' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: /Prompt kopieren/ }).click();
  await expect.poll(() => page.evaluate(() => window.copiedPrompt)).toContain('Wie viele Spieler');
  expect(await page.evaluate(() => window.copiedPrompt)).toContain('- Arbeitstitel: Arbeitstitel');

  const apply = dialog.getByRole('button', { name: 'In Kampagne übernehmen' });
  await expect(apply).toBeDisabled();
  await page.locator('#ccAiResult').fill(aiAnswer);
  await expect(page.locator('.cc-ai-field:not(.is-missing)')).toHaveCount(4);
  await expect(page.locator('[data-note="replace"]')).toContainText('„Titel“');
  await apply.click();

  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#ccName')).toHaveValue('Die Glocken von Nebelfurt');
  await expect(page.locator('#ccMaxPlayers')).toHaveValue('5');
  await expect(page.locator('#ccStory')).toHaveValue(/^Seit drei Nächten/);
  await expect(page.locator('#ccDmStory')).toHaveValue(/^Akt 1:\n- Die Sumpfhexe/);
  await expect(page.locator('#ccDescChars')).toHaveText(`Zeichen: ${1000 - 79}`);

  const draft = await page.evaluate(() => JSON.parse(sessionStorage.getItem('dicekeeper:campaign-create:draft')));
  expect(draft).toMatchObject({ name: 'Die Glocken von Nebelfurt', maxPlayerCount: '5' });
  expect(errors).toEqual([]);
});

test('keeps the form unchanged when the pasted text has no Dicekeeper block', async ({ page }) => {
  const { errors } = await openCreateView(page);
  await page.getByRole('button', { name: 'KI-Assistent öffnen' }).click();
  await page.locator('#ccAiResult').fill('Hallo! Wie viele Spieler seid ihr?');

  await expect(page.locator('#ccAiParsed')).toContainText('Kein Dicekeeper-Block erkannt');
  await expect(page.getByRole('button', { name: 'In Kampagne übernehmen' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#ccName')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'KI-Assistent öffnen' })).toBeFocused();
  expect(errors).toEqual([]);
});
