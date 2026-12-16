import { chromium } from '@playwright/test';

const baseUrl = new URL(process.env.LOCAL_APP_URL || 'http://localhost:8080');
const dmCredentials = {
  username: process.env.LOCAL_DM_USERNAME,
  password: process.env.LOCAL_DM_PASSWORD
};
const playerCredentials = {
  username: process.env.LOCAL_PLAYER_USERNAME,
  password: process.env.LOCAL_PLAYER_PASSWORD
};

if (!dmCredentials.username || !dmCredentials.password || !playerCredentials.username || !playerCredentials.password) {
  throw new Error('LOCAL_DM_USERNAME, LOCAL_DM_PASSWORD, LOCAL_PLAYER_USERNAME and LOCAL_PLAYER_PASSWORD are required');
}

async function login(page, credentials) {
  await page.goto(new URL('/#/login', baseUrl).href, { waitUntil: 'domcontentloaded' });
  await page.locator('#loginBtn').click();
  await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 30_000 });
  await page.locator('#username').fill(credentials.username);
  await page.locator('#password').fill(credentials.password);
  await page.locator('#kc-login').click();
  try {
    await page.waitForURL(url => url.origin === baseUrl.origin, { timeout: 30_000 });
  } catch {
    throw new Error(`login-navigation-timeout-${credentials.username}-${new URL(page.url()).origin}${new URL(page.url()).pathname}`);
  }
  await page.goto(new URL('/#/campaigns', baseUrl).href, { waitUntil: 'domcontentloaded' });
  return page.evaluate(async () => {
    const response = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!response.ok) throw new Error(`auth-me-${response.status}`);
    return response.json();
  });
}

async function api(page, path, init = {}) {
  return page.evaluate(async ({ path, init }) => {
    const response = await fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) }
    });
    const text = await response.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    return { status: response.status, body };
  }, { path, init });
}

async function expectStatus(result, expected, label) {
  if (result.status !== expected) {
    throw new Error(`${label}-status-${result.status}`);
  }
  return result.body;
}

async function installEventTracking(context) {
  await context.addInitScript(() => {
    const NativeEventSource = window.EventSource;
    window.__dicekeeperQaSources = [];
    window.__dicekeeperQaEvents = [];
    window.EventSource = class TrackedEventSource extends NativeEventSource {
      constructor(...args) {
        super(...args);
        window.__dicekeeperQaSources.push(this);
        for (const name of ['connected', 'roster_updated', 'turn', 'hp', 'dice', 'campaign_updated']) {
          this.addEventListener(name, event => window.__dicekeeperQaEvents.push({ name, data: event.data || '' }));
        }
      }
    };
  });
}

async function waitForLive(page, selector) {
  await page.locator(selector).filter({ hasText: 'Live-Ansicht ist aktuell' }).waitFor({ timeout: 30_000 });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const dmContext = await browser.newContext();
  const playerContext = await browser.newContext();
  await installEventTracking(dmContext);
  await installEventTracking(playerContext);
  const dmPage = await dmContext.newPage();
  const playerPage = await playerContext.newPage();
  let campaignId = null;
  let characterId = null;
  const evidence = {
    verdict: 'fail',
    steps: {},
    events: {},
    cleanup: false
  };

  try {
    const dm = await login(dmPage, dmCredentials);
    const player = await login(playerPage, playerCredentials);
    evidence.steps.twoAuthenticatedUsers = true;

    const campaign = await expectStatus(await api(dmPage, '/api/campaign', {
      method: 'POST',
      body: JSON.stringify({
        name: `Local Multiplayer QA ${Date.now()}`,
        description: 'Isolierter lokaler Abnahmelauf',
        story: 'Lokaler QA-Test für die gemeinsame Spielansicht.',
        isPublic: true,
        maxPlayerCount: 2,
        started: false
      })
    }), 201, 'campaign-create');
    campaignId = campaign.id;
    evidence.steps.campaignCreated = true;

    await expectStatus(await api(playerPage, `/api/campaign-player/${campaignId}/join`, {
      method: 'POST', body: JSON.stringify({ playerId: player.id })
    }), 201, 'campaign-join');
    const rosterAfterJoin = await expectStatus(await api(dmPage, `/api/campaign-player/${campaignId}`), 200, 'roster-read');
    evidence.steps.playerJoined = rosterAfterJoin.some(member => member.playerId === player.id);

    const character = await expectStatus(await api(playerPage, '/api/character/createInitialCharacter', { method: 'POST' }), 201, 'character-create');
    characterId = character.id;
    await expectStatus(await api(playerPage, `/api/character/${characterId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Lokaler QA-Held', level: 1, race: 'Mensch', alignment: 'Neutral', info: 'Nur lokaler Abnahmelauf' })
    }), 200, 'character-update');
    await expectStatus(await api(playerPage, `/api/campaign-player/${campaignId}/${player.id}/submit-character`, {
      method: 'POST', body: JSON.stringify({ characterId })
    }), 200, 'character-submit');
    const pending = await expectStatus(await api(dmPage, `/api/campaign-player/${campaignId}/pending-characters`), 200, 'pending-read');
    const pendingMembership = pending.find(member => member.playerId === player.id);
    if (!pendingMembership) throw new Error('pending-character-not-found');
    await expectStatus(await api(dmPage, `/api/campaign-player/${campaignId}/approve-character/${pendingMembership.id}`, { method: 'POST' }), 200, 'character-approve');
    evidence.steps.characterApproved = true;

    await expectStatus(await api(dmPage, `/api/campaign/${campaignId}`, {
      method: 'PATCH', body: JSON.stringify({ started: true })
    }), 200, 'campaign-start');
    evidence.steps.campaignStarted = true;

    await dmPage.goto(new URL(`/#/campaign/${campaignId}/gm`, baseUrl).href, { waitUntil: 'domcontentloaded' });
    await playerPage.goto(new URL(`/#/campaign/${campaignId}/play`, baseUrl).href, { waitUntil: 'domcontentloaded' });
    await waitForLive(dmPage, '#gmLiveStatus');
    await waitForLive(playerPage, '#pvLiveStatus');
    evidence.steps.dmAndPlayerConnected = true;

    await expectStatus(await api(dmPage, `/api/campaign/${campaignId}/game/init-hp`, {
      method: 'POST', body: JSON.stringify({ playerId: player.id, hp: 10, maxHp: 10 })
    }), 200, 'hp-init');
    await expectStatus(await api(dmPage, `/api/campaign/${campaignId}/game/turn`, {
      method: 'POST', body: JSON.stringify({ playerId: player.id })
    }), 200, 'turn-update');
    await playerPage.locator('#pvTurnBanner').filter({ hasText: 'Du bist am Zug' }).waitFor({ timeout: 10_000 });
    evidence.steps.turnSynchronized = true;

    await expectStatus(await api(dmPage, `/api/campaign/${campaignId}/game/hp`, {
      method: 'PATCH', body: JSON.stringify({ playerId: player.id, delta: -1 })
    }), 200, 'hp-update');
    await playerPage.locator('#pvDesktop').waitFor({ state: 'visible', timeout: 10_000 });
    evidence.steps.hpBroadcast = true;

    await expectStatus(await api(dmPage, `/api/campaign/${campaignId}/game/dice`, {
      method: 'POST', body: JSON.stringify({ playerId: player.id, playerName: 'redesign-dm', diceType: 'd20', result: 20 })
    }), 200, 'dice-roll');
    await playerPage.locator('#pvDiceVal').filter({ hasText: '20' }).waitFor({ timeout: 10_000 });
    evidence.steps.diceSynchronized = true;

    const tablePage = await playerContext.newPage();
    await tablePage.addInitScript(sessionPlayer => {
      sessionStorage.setItem('player', JSON.stringify(sessionPlayer));
    }, player);
    await tablePage.goto(new URL(`/#/campaign/${campaignId}/table`, baseUrl).href, { waitUntil: 'domcontentloaded' });
    await tablePage.locator('.table-view').waitFor({ state: 'attached', timeout: 10_000 });
    evidence.steps.sharedTableView = await tablePage.locator('.table-view').count() === 1;
    await tablePage.close();

    const beforeRecovery = await playerPage.evaluate(() => window.__dicekeeperQaSources.length);
    await playerPage.evaluate(() => {
      const source = window.__dicekeeperQaSources.at(-1);
      if (!source || typeof source.onerror !== 'function') throw new Error('tracked-event-source-missing');
      source.onerror(new Event('error'));
    });
    await playerPage.locator('#pvLiveStatus').filter({ hasText: 'Verbindung wird wiederhergestellt' }).waitFor({ timeout: 5_000 });
    await waitForLive(playerPage, '#pvLiveStatus');
    const afterRecovery = await playerPage.evaluate(() => window.__dicekeeperQaSources.length);
    evidence.steps.reconnectionRecovered = afterRecovery > beforeRecovery;

    const events = await playerPage.evaluate(() => window.__dicekeeperQaEvents);
    evidence.events = {
      connected: events.filter(event => event.name === 'connected').length,
      turn: events.filter(event => event.name === 'turn').length,
      hp: events.filter(event => event.name === 'hp').length,
      dice: events.filter(event => event.name === 'dice').length,
      roster: events.filter(event => event.name === 'roster_updated').length,
      sourcesBeforeRecovery: beforeRecovery,
      sourcesAfterRecovery: afterRecovery
    };
    evidence.verdict = Object.values(evidence.steps).every(Boolean) ? 'pass' : 'fail';
  } finally {
    if (campaignId) {
      await api(dmPage, `/api/campaign/${campaignId}`, { method: 'DELETE' }).catch(() => {});
    }
    if (characterId) {
      await api(playerPage, `/api/character/${characterId}`, { method: 'DELETE' }).catch(() => {});
    }
    evidence.cleanup = true;
    await browser.close();
  }

  console.log(`LOCAL_MULTIPLAYER_RESULT ${JSON.stringify(evidence)}`);
  if (evidence.verdict !== 'pass') process.exitCode = 1;
}

run().catch(error => {
  console.error(`LOCAL_MULTIPLAYER_ERROR ${error.message}`);
  process.exitCode = 1;
});
