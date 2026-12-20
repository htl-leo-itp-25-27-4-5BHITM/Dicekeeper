import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const outputDir = process.env.LANDING_SCROLL_EVIDENCE_DIR
  || 'docs/redesign/management/reports/screenshots/phase-9-4-1-landing-scroll-2026-12-20';
const cases = [
  ['desktop-1440x900', 1440, 900, 100],
  ['desktop-short-1366x768', 1366, 768, 100],
  ['desktop-zoom-1440x900', 1440, 900, 125],
  ['tablet-short-768x600', 768, 600, 100],
  ['tablet-zoom-768x600', 768, 600, 125],
  ['phone-390x844', 390, 844, 100],
  ['phone-zoom-390x844', 390, 844, 125],
];

mkdirSync(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const evidence = [];

try {
  for (const [name, width, height, zoom] of cases) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${appUrl}/#/`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.complete
        ? Promise.resolve()
        : new Promise(resolve => { image.addEventListener('load', resolve, { once: true }); image.addEventListener('error', resolve, { once: true }); })));
    });
    await page.evaluate(value => { document.documentElement.style.zoom = `${value}%`; }, zoom);
    await page.waitForTimeout(100);
    const layout = await page.evaluate(() => {
      const rect = selector => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom, height: box.height, left: box.left, right: box.right };
      };
      const hero = rect('.lp-hero');
      const actions = rect('.lp-hero-actions');
      const scroll = rect('.lp-hero-scroll');
      const next = rect('.lp-features-section');
      const style = getComputedStyle(document.querySelector('.lp-hero-scroll'));
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        document: { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth },
        hero,
        actions,
        scroll,
        next,
        scrollPosition: style.position,
        scrollMarginTop: Number.parseFloat(style.marginTop),
        scrollMarginBottom: Number.parseFloat(style.marginBottom),
        actionToScrollGap: scroll && actions ? scroll.top - actions.bottom : null,
        scrollToHeroBottomGap: scroll && hero ? hero.bottom - scroll.bottom : null,
        nextSectionGap: next && hero ? next.top - hero.bottom : null,
      };
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.lp-hero-scroll').click();
    await page.waitForTimeout(80);
    const interaction = await page.evaluate(() => {
      const features = document.getElementById('lpFeaturesSection');
      return {
        focusedButton: document.activeElement?.classList.contains('lp-hero-scroll') || false,
        scrollY: window.scrollY,
        featuresTop: features?.getBoundingClientRect().top ?? null,
      };
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    const file = `${name}.png`;
    await page.locator('.lp-hero').screenshot({ path: `${outputDir}/${file}` });
    evidence.push({ name, width, height, zoom, file, layout, interaction });
    await context.close();
  }
} finally {
  await browser.close();
}

writeFileSync(`${outputDir}/manifest.json`, JSON.stringify({ appUrl, cases, evidence }, null, 2));
console.log(JSON.stringify({ outputDir, evidence }, null, 2));

const failed = evidence.filter(({ layout, interaction }) => !layout.hero || !layout.actions || !layout.scroll
  || layout.scrollPosition !== 'static'
  || layout.actionToScrollGap < 24
  || layout.scrollToHeroBottomGap < 24
  || (layout.nextSectionGap !== null && layout.nextSectionGap < -1)
  || layout.document.scrollWidth > layout.document.clientWidth + 1
  || !interaction.focusedButton
  || interaction.scrollY <= 0
  || interaction.featuresTop > 1);
if (failed.length) {
  console.error(`Landing scroll-flow failures: ${failed.map(item => item.name).join(', ')}`);
  process.exitCode = 1;
}
