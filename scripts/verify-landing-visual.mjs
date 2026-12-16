import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const widths = [
  ['desktop', 1440, 900],
  ['tablet', 768, 900],
  ['smartphone', 390, 844]
];
const requiredFonts = ['Cinzel Decorative', 'Almendra', 'Alegreya'];

const browser = await chromium.launch({ headless: true });
const checks = [];
let fontEvidence = null;
let themeEvidence = null;

try {
  for (const [name, width, height] of widths) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(`${appUrl}/#/`, { waitUntil: 'domcontentloaded' });
    await page.locator('.lp-hero').waitFor({ state: 'visible', timeout: 10000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 400));
    });

    const result = await page.evaluate(fontNames => {
      const assets = [...document.querySelectorAll('.lp-nav-crest, .lp-hero-title-frame, .lp-hero-mascot, .lp-hero-line img')];
      const loadedFamilies = new Set(
        [...document.fonts]
          .filter(font => font.status === 'loaded')
          .map(font => font.family.replaceAll('"', ''))
      );
      const computed = {
        logo: getComputedStyle(document.querySelector('.lp-hero-brand-name')).fontFamily,
        heading: getComputedStyle(document.querySelector('#lpHeroHeading')).fontFamily,
        body: getComputedStyle(document.querySelector('.lp-hero-content > p:not(.dk-eyebrow)')).fontFamily
      };
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        assets: { total: assets.length, loaded: assets.filter(asset => asset.complete && asset.naturalWidth > 0).length },
        loadedFonts: fontNames.filter(font => loadedFamilies.has(font)),
        computed,
        navLogoUnderline: getComputedStyle(document.querySelector('.lp-nav-brand')).textDecorationLine,
        pageErrors: []
      };
    }, requiredFonts);
    result.pageErrors = pageErrors;
    checks.push({ name, ...result });

    if (name === 'desktop') {
      await page.locator('#lpThemeToggle').click();
      themeEvidence = {
        bodyClass: await page.locator('body').getAttribute('class'),
        pressed: await page.locator('#lpThemeToggle').getAttribute('aria-pressed')
      };
    }
    await page.close();
  }

  fontEvidence = {
    required: requiredFonts,
    loaded: checks[0].loadedFonts,
    computed: checks[0].computed
  };
  const pass = checks.every(check =>
    !check.overflow
    && check.assets.total === 4
    && check.assets.loaded === 4
    && check.loadedFonts.length === requiredFonts.length
    && check.pageErrors.length === 0
    && check.navLogoUnderline === 'none'
  ) && themeEvidence?.pressed === 'true';
  console.log(`LANDING_VISUAL_RESULT ${JSON.stringify({ verdict: pass ? 'pass' : 'fail', checks, fontEvidence, themeEvidence })}`);
  if (!pass) process.exitCode = 1;
} finally {
  await browser.close();
}
