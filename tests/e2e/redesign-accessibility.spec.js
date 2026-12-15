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
  abilityScores: [{ abilityName: 'Constitution', score: 10 }],
  skills: []
};

const routes = [
  { path: '/', player: null },
  { path: '/guide', player: null },
  { path: '/campaigns', player },
  { path: '/profile', player },
  { path: '/campaign/new', player },
  { path: '/campaign/7', player },
  { path: '/campaign/7/select-character', player: otherPlayer },
  { path: '/campaign/7/review/3', player },
  { path: '/character/create', player },
  { path: '/campaign/7/cockpit', player },
  { path: '/campaign/7/gm', player },
  { path: '/campaign/7/play', player: otherPlayer },
  { path: '/campaign/7/table', player: otherPlayer }
];

async function seedRoute(page, sessionPlayer) {
  await page.addInitScript(seed => {
    if (seed) sessionStorage.setItem('player', JSON.stringify(seed));
    else sessionStorage.removeItem('player');
    window.confirm = () => true;
    window.EventSource = class extends EventTarget {
      constructor(url) { super(); this.url = url; this.readyState = 1; }
      close() { this.readyState = 2; }
      retry() {}
      reconcile() {}
    };
  }, sessionPlayer);

  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let body = {};
    if (path === '/api/campaign/player/1') body = [campaign];
    else if (path === '/api/campaign/public/all') body = [];
    else if (path === '/api/campaign-player/player/1') body = [];
    else if (path === '/api/campaign/7' || path === '/api/campaign/7/') body = campaign;
    else if (path === '/api/campaign-player/7') body = [
      { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
      { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
    ];
    else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
    else if (path === '/api/campaign-player/7/2/role') body = { role: 'PLAYER' };
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/player/id/2') body = otherPlayer;
    else if (path === '/api/character/5' || path === '/api/character/all') body = path.endsWith('/all') ? [character] : character;
    else if (path === '/api/classes') body = [{ id: 1, name: 'Ranger', description: 'Waldläufer' }];
    else if (path === '/api/background/all' || path === '/api/ability/all') body = [];
    else if (path.endsWith('/selected-map')) body = null;
    else if (path.endsWith('/game/map-markers')) body = [];
    else if (path.endsWith('/game/decisions') || path.endsWith('/game/chat')) body = [];
    else if (path.endsWith('/game/fog-exploration')) body = {};
    else if (path.endsWith('/game/state')) body = {
      playerHp: { 2: 10 },
      playerMaxHp: { 2: 10 },
      playerActive: { 2: true },
      currentTurnPlayerId: 2,
      currentTurnPlayerName: 'Spieler Eins'
    };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

test('redesign routes expose accessible visible controls and landmarks', async ({ page }) => {
  for (const route of routes) {
    const routePage = await page.context().newPage();
    const pageErrors = [];
    routePage.on('pageerror', error => pageErrors.push(error.message));
    await seedRoute(routePage, route.player);
    await routePage.goto(`${shell}#${route.path}`, { waitUntil: 'domcontentloaded' });
    await expect(routePage.locator('main').first()).toBeVisible({ timeout: 10000 });
    await routePage.waitForTimeout(120);

    const audit = await routePage.evaluate(() => {
      const visible = element => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== 'none'
          && style.visibility !== 'hidden'
          && rect.width > 0
          && rect.height > 0;
      };
      const text = value => String(value || '').replace(/\s+/g, ' ').trim();
      const accessibleName = element => {
        const ariaLabel = text(element.getAttribute('aria-label'));
        if (ariaLabel) return ariaLabel;
        const labelledBy = text(element.getAttribute('aria-labelledby'));
        if (labelledBy) {
          const labelText = labelledBy.split(/\s+/).map(id => text(document.getElementById(id)?.textContent)).filter(Boolean).join(' ');
          if (labelText) return labelText;
        }
        if (element.id) {
          const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
          if (label && text(label.textContent)) return text(label.textContent);
        }
        const title = text(element.getAttribute('title'));
        if (title) return title;
        const implicitLabel = element.closest('label');
        if (implicitLabel && text(implicitLabel.textContent)) return text(implicitLabel.textContent);
        return text(element.textContent) || text(element.getAttribute('placeholder'));
      };
      const violations = [];
      const mains = [...document.querySelectorAll('main')].filter(visible);
      if (mains.length !== 1) violations.push(`expected one visible main, got ${mains.length}`);
      for (const element of document.querySelectorAll('button, a, input, select, textarea, [role="button"], [role="tab"], [role="switch"]')) {
        if (!visible(element) || element.disabled || element.getAttribute('aria-hidden') === 'true') continue;
        if (!accessibleName(element)) violations.push(`${element.tagName.toLowerCase()}#${element.id || '(no-id)'} has no accessible name`);
      }
      for (const element of document.querySelectorAll('input, select, textarea')) {
        if (!visible(element) || element.disabled || element.getAttribute('aria-hidden') === 'true') continue;
        const type = element.getAttribute('type');
        if (type === 'hidden') continue;
        const hasLabel = Boolean(element.getAttribute('aria-label') || element.getAttribute('aria-labelledby') || element.closest('label') || document.querySelector(`label[for="${CSS.escape(element.id || '')}"]`));
        if (!hasLabel) violations.push(`${element.tagName.toLowerCase()}#${element.id || '(no-id)'} has no explicit or implicit label`);
      }
      for (const element of document.querySelectorAll('img')) {
        if (!visible(element) || element.getAttribute('aria-hidden') === 'true') continue;
        if (element.getAttribute('alt') === null) violations.push(`img#${element.id || '(no-id)'} has no alt attribute`);
      }
      for (const element of document.querySelectorAll('[role="dialog"]')) {
        if (!visible(element)) continue;
        if (!accessibleName(element)) violations.push('visible dialog has no accessible name');
      }
      return violations;
    });

    const axSession = await routePage.context().newCDPSession(routePage);
    const { nodes: axNodes } = await axSession.send('Accessibility.getFullAXTree');
    const liveAxNodes = axNodes.filter(node => !node.ignored);
    const axAudit = [];
    const mainNodes = liveAxNodes.filter(node => node.role?.value === 'main');
    if (mainNodes.length !== 1) axAudit.push(`expected one AX main, got ${mainNodes.length}`);
    const namedInteractiveRoles = new Set([
      'button', 'link', 'checkbox', 'combobox', 'radio', 'switch', 'tab',
      'textbox', 'spinbutton'
    ]);
    for (const node of liveAxNodes) {
      if (!namedInteractiveRoles.has(node.role?.value)) continue;
      if (!String(node.name?.value || '').trim()) {
        axAudit.push(`AX ${node.role.value} has no accessible name`);
      }
    }

    expect(pageErrors, `${route.path} page errors`).toEqual([]);
    expect(audit, `${route.path} accessibility audit`).toEqual([]);
    expect(axAudit, `${route.path} native accessibility tree audit`).toEqual([]);
    await routePage.close();
  }
});
