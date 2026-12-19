import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const shell = '/src/main/resources/META-INF/resources/index.html';
const reportDir = resolve('docs/redesign/management/reports');
const jsonPath = join(reportDir, 'axe-audit-2026-12-19.json');
const markdownPath = join(reportDir, 'axe-audit-2026-12-19.md');
const axeSource = readFileSync(resolve('node_modules/axe-core/axe.min.js'), 'utf8');

const player = { id: 1, username: 'DM', name: 'Dungeon Master', email: 'dm@example.test' };
const otherPlayer = { id: 2, username: 'Spieler', name: 'Spieler Eins', email: 'player@example.test' };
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
const character = {
  id: 5,
  name: 'Aria',
  level: 1,
  backstory: 'Eine neugierige Wanderin.',
  characterClass: { name: 'Ranger' },
  abilityScores: [{ abilityName: 'Strength', score: 12 }, { abilityName: 'Dexterity', score: 14 }],
  skills: []
};
const routes = [
  { id: 'landing', path: '/', player: null },
  { id: 'guide', path: '/guide', player: null },
  { id: 'dashboard', path: '/campaigns', player },
  { id: 'profile', path: '/profile', player },
  { id: 'campaign-create', path: '/campaign/new', player },
  { id: 'campaign-detail', path: '/campaign/7', player },
  { id: 'character-select', path: '/campaign/7/select-character', player: otherPlayer },
  { id: 'character-review', path: '/campaign/7/review/3', player },
  { id: 'character-create', path: '/character/create', player },
  { id: 'cockpit', path: '/campaign/7/cockpit', player },
  { id: 'gm', path: '/campaign/7/gm', player },
  { id: 'player', path: '/campaign/7/play', player: otherPlayer },
  { id: 'table', path: '/campaign/7/table', player: otherPlayer }
];

function waitForServer(url, timeoutMs = 10000) {
  const started = Date.now();
  return new Promise((resolvePromise, reject) => {
    const poll = async () => {
      try {
        const response = await fetch(url);
        if (response.ok) return resolvePromise();
      } catch {
        // The local static server may still be starting.
      }
      if (Date.now() - started > timeoutMs) return reject(new Error(`Timed out waiting for ${url}`));
      setTimeout(poll, 100);
    };
    poll();
  });
}

async function seedPage(page, sessionPlayer) {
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
    if (path === '/api/campaign/7' || path === '/api/campaign/7/') body = campaign;
    else if (path === '/api/campaign/player/1') body = [campaign];
    else if (path === '/api/campaign/public/all') body = [];
    else if (path === '/api/campaign-player/player/1') body = [];
    else if (path === '/api/campaign-player/7') body = [
      { id: 3, campaignId: 7, playerId: 2, role: 'PLAYER', characterId: 5, characterStatus: 'PENDING' },
      { id: 4, campaignId: 7, playerId: 1, role: 'DM', characterId: null, characterStatus: null }
    ];
    else if (path === '/api/campaign-player/7/1/role') body = { role: 'DM' };
    else if (path === '/api/campaign-player/7/2/role') body = { role: 'PLAYER' };
    else if (path === '/api/player/id/1') body = player;
    else if (path === '/api/player/id/2') body = otherPlayer;
    else if (path === '/api/character/5') body = character;
    else if (path === '/api/character/all') body = [character];
    else if (path === '/api/classes') body = [{ id: 1, name: 'Ranger', description: 'Waldläufer' }];
    else if (path === '/api/background/all') body = [{ id: 1, name: 'Wanderer', description: 'Kennt viele Wege.' }];
    else if (path.endsWith('/selected-map')) body = null;
    else if (path.endsWith('/game/map-markers')) body = [];
    else if (path.endsWith('/game/decisions') || path.endsWith('/game/chat')) body = [];
    else if (path.endsWith('/game/fog-exploration')) body = {};
    else if (path.endsWith('/game/state')) body = {
      playerHp: { 2: 10 }, playerMaxHp: { 2: 10 }, playerActive: { 2: true },
      currentTurnPlayerId: 2, currentTurnPlayerName: 'Spieler Eins'
    };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

function markdown(results) {
  const violationCount = results.reduce((sum, item) => sum + item.violations.length, 0);
  const incompleteCount = results.reduce((sum, item) => sum + item.incomplete.length, 0);
  const lines = [
    '# axe Accessibility Audit – 2026-12-19',
    '',
    `- Routen geprüft: ${results.length}`,
    `- axe WCAG-Audit: ${violationCount === 0 ? 'keine Violations' : `${violationCount} Violations`}`,
    `- Unvollständige Prüfungen zur manuellen Bewertung: ${incompleteCount}`,
    '- Regelset: axe-core WCAG 2 A/AA tags',
    '- Ausführung: lokaler statischer Browser-Test mit kontrollierten API-Fixtures',
    '',
    '## Ergebnis pro Route',
    '',
    '| Route | Violations | Incomplete |',
    '|---|---:|---:|',
    ...results.map(item => `| \`${item.route}\` | ${item.violations.length} | ${item.incomplete.length} |`),
    '',
    '## Einschränkung',
    '',
    'Ein manueller Screenreader-Test mit NVDA, VoiceOver oder vergleichbarer Hardware-/OS-Kombination war in dieser automatisierten Umgebung nicht ausführbar. Das native Chromium-Accessibility-Tree- und die bestehende semantische Browserprüfung sind separat dokumentiert; sie ersetzen keinen manuellen Screenreader-Test.'
  ];
  if (violationCount > 0) {
    lines.push('', '## Violations', '', ...results.flatMap(item => item.violations.map(v => `- **${item.route}** – ${v.id}: ${v.help} (${v.nodes.length} Node(s))`)));
  }
  return `${lines.join('\n')}\n`;
}

async function main() {
  mkdirSync(reportDir, { recursive: true });
  let server;
  let startedServer = false;
  try {
    try { await waitForServer(`${baseURL}${shell}`); }
    catch {
      server = spawn('node', ['scripts/serve-client.mjs'], { stdio: 'ignore' });
      startedServer = true;
      await waitForServer(`${baseURL}${shell}`);
    }
    const browser = await chromium.launch({ headless: true });
    const results = [];
    for (const route of routes) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      await seedPage(page, route.player);
      await page.goto(`${baseURL}${shell}#${route.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(150);
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(async () => axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }
      }));
      results.push({ route: route.path, id: route.id, pageErrors, ...result });
      await page.close();
    }
    await browser.close();
    writeFileSync(jsonPath, JSON.stringify({ generatedAt: new Date().toISOString(), baseURL, shell, results }, null, 2));
    writeFileSync(markdownPath, markdown(results));
    const violations = results.reduce((sum, item) => sum + item.violations.length, 0);
    console.log(`axe audit: ${results.length} routes, ${violations} violations`);
    if (violations > 0 || results.some(item => item.pageErrors.length > 0)) process.exitCode = 1;
  } finally {
    if (startedServer && server) server.kill('SIGTERM');
  }
}

main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
