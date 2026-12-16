import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const outputDirectory = process.env.LANDING_SCREENSHOT_DIR
  || 'docs/redesign/management/reports/screenshots/phase-7-1-final-layout-2026-12-16';
const cases = [
  ['landing-1920x1080.png', 1920, 1080, false],
  ['landing-1440x900.png', 1440, 900, false],
  ['landing-1366x768.png', 1366, 768, false],
  ['landing-tablet-768x900.png', 768, 900, false],
  ['landing-smartphone-390x844.png', 390, 844, false],
  ['landing-full-page-1440.png', 1440, 900, true]
];

await mkdir(outputDirectory, { recursive: true });
const browser = await chromium.launch({ headless: true });

try {
  for (const [fileName, width, height, fullPage] of cases) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.goto(`${appUrl}/#/`, { waitUntil: 'networkidle' });
    await page.locator('.lp-hero').waitFor({ state: 'visible' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 700));
    });
    await page.screenshot({ path: `${outputDirectory}/${fileName}`, fullPage });
    await page.close();
  }
  console.log(`Created ${cases.length} landing screenshots in ${outputDirectory}`);
} finally {
  await browser.close();
}
