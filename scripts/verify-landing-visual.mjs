import { chromium } from '@playwright/test';

const appUrl = process.env.LOCAL_APP_URL || 'http://localhost:8080';
const widths = [
  ['wide-desktop', 1920, 1080],
  ['desktop', 1440, 900],
  ['laptop', 1366, 768],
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

    const result = await page.evaluate(async fontNames => {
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
      const rect = selector => document.querySelector(selector)?.getBoundingClientRect();
      const nav = rect('.lp-nav');
      const hero = rect('.lp-hero');
      const next = rect('.lp-features-section');
      const centers = [
        '.lp-hero-brand-lockup',
        '#lpHeroHeading',
        '.lp-hero-line',
        '.lp-hero-content > p:not(.dk-eyebrow)',
        '.lp-hero-actions',
        '.lp-hero-scroll'
      ].map(selector => {
        const item = rect(selector);
        return item ? item.left + item.width / 2 : null;
      }).filter(value => value !== null);
      const dragonBefore = rect('.lp-hero-mascot');
      const dragonStyle = getComputedStyle(document.querySelector('.lp-hero-mascot'));
      await new Promise(resolve => setTimeout(resolve, 900));
      const dragonAfter = rect('.lp-hero-mascot');
      const corners = [...document.querySelectorAll('.lp-hero-corner')].map(item => {
        const itemRect = item.getBoundingClientRect();
        return itemRect.left >= hero.left - 0.5
          && itemRect.top >= hero.top - 0.5
          && itemRect.right <= hero.right + 0.5
          && itemRect.bottom <= hero.bottom + 0.5;
      });
      const centerSpread = centers.length ? Math.max(...centers) - Math.min(...centers) : Infinity;
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        assets: { total: assets.length, loaded: assets.filter(asset => asset.complete && asset.naturalWidth > 0).length },
        loadedFonts: fontNames.filter(font => loadedFamilies.has(font)),
        computed,
        navLogoUnderline: getComputedStyle(document.querySelector('.lp-nav-brand')).textDecorationLine,
        layout: {
          navInFlow: getComputedStyle(document.querySelector('.lp-nav')).position === 'sticky',
          heroFillsViewport: Math.abs(hero.bottom - window.innerHeight) <= 1,
          nextSectionStartsAfterViewport: next.top >= window.innerHeight - 1,
          heroStartsAfterNav: Math.abs(hero.top - nav.bottom) <= 1,
          centerSpread,
          centered: centerSpread <= 1,
          cornersFullyVisible: corners.length === 4 && corners.every(Boolean),
          topBorderRemoved: getComputedStyle(document.body).borderTopWidth === '0px'
        },
        dragonStatic: {
          animation: dragonStyle.animationName,
          stable: Math.abs(dragonBefore.x - dragonAfter.x) <= 0.5 && Math.abs(dragonBefore.y - dragonAfter.y) <= 0.5
        },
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
    && check.layout.navInFlow
    && check.layout.heroFillsViewport
    && check.layout.nextSectionStartsAfterViewport
    && check.layout.heroStartsAfterNav
    && check.layout.centered
    && check.layout.cornersFullyVisible
    && check.layout.topBorderRemoved
    && check.dragonStatic.animation === 'none'
    && check.dragonStatic.stable
  ) && themeEvidence?.pressed === 'true';
  console.log(`LANDING_VISUAL_RESULT ${JSON.stringify({ verdict: pass ? 'pass' : 'fail', checks, fontEvidence, themeEvidence })}`);
  if (!pass) process.exitCode = 1;
} finally {
  await browser.close();
}
