/**
 * Player Game View – Redesigned immersive Spieler UI
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, initials, calcMod, fmtMod, getActiveCampaignMap, playerLoginName, renderAvatarPicture, resolveMapUrl, resolveOriginalImageUrl } from '../services/utils.js';
import { connectCampaignEvents } from '../services/campaignEvents.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { createMapCanvas } from '../components/mapCanvas.js';
import { showToast } from '../components/toast.js';
import { createLiveStatus } from '../components/liveStatus.js';
import { loadPlayerRecoverySnapshot } from '../services/liveSnapshots.js';

const SKILLS = [
  { name:'Acrobatics', de:'Akrobatik', ability:'Dexterity' },{ name:'Animal Handling', de:'Tierführung', ability:'Wisdom' },
  { name:'Arcana', de:'Arkane Kunde', ability:'Intelligence' },{ name:'Athletics', de:'Athletik', ability:'Strength' },
  { name:'Deception', de:'Täuschung', ability:'Charisma' },{ name:'History', de:'Geschichte', ability:'Intelligence' },
  { name:'Insight', de:'Motiv erkennen', ability:'Wisdom' },{ name:'Intimidation', de:'Einschüchtern', ability:'Charisma' },
  { name:'Investigation', de:'Nachforschen', ability:'Intelligence' },{ name:'Medicine', de:'Heilkunde', ability:'Wisdom' },
  { name:'Nature', de:'Naturkunde', ability:'Intelligence' },{ name:'Perception', de:'Wahrnehmung', ability:'Wisdom' },
  { name:'Performance', de:'Auftreten', ability:'Charisma' },{ name:'Persuasion', de:'Überzeugen', ability:'Charisma' },
  { name:'Religion', de:'Religion', ability:'Intelligence' },{ name:'Sleight of Hand', de:'Fingerfertigkeit', ability:'Dexterity' },
  { name:'Stealth', de:'Heimlichkeit', ability:'Dexterity' },{ name:'Survival', de:'Überlebenskunst', ability:'Wisdom' }
];
const ABILITIES = ['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma'];
const ICONS = { Strength:'S', Dexterity:'⌁', Constitution:'▣', Intelligence:'I', Wisdom:'◇', Charisma:'✦' };
const ABILITY_DE = { Strength:'Stärke', Dexterity:'Geschick', Constitution:'Konstitution', Intelligence:'Intelligenz', Wisdom:'Weisheit', Charisma:'Charisma' };
const ABILITY_ABBR = { Strength:'STÄ', Dexterity:'GES', Constitution:'KON', Intelligence:'INT', Wisdom:'WEI', Charisma:'CHA' };

export default async function PlayerView({ id }) {
  const currentPlayer = requirePlayer();
  if (!currentPlayer) return;
  const campaignId = id;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('phase7-workspace-page');

  app.innerHTML = renderHeader() + `
    <main class="dk-game-view dk-game-view--player" id="pvGameMain" aria-label="Laufende Spieleransicht">
    <div id="pvTurnBanner" class="pv2-turn-banner" role="status" aria-live="polite" aria-atomic="true"></div>
    <div id="pvLiveStatus" class="live-status-slot" aria-label="Verbindungsstatus"></div>
    <div class="pv2-loading dk-loader dk-loader--page" id="pvLoading" role="status" aria-live="polite"><span class="dk-loader__spinner" aria-hidden="true"></span> Spiel wird geladen...</div>

    <!-- ===== MOBILE: compact top bar + tab panels ===== -->
    <div class="pv2-mobile-wrapper" id="pvMobile" aria-label="Mobile Spielbereiche" style="display:none;">
      <div class="pv2-mob-hero" id="pvMobHero" aria-label="Eigener Charakter und Trefferpunkte"></div>
      <div class="pv2-mob-tabs-content">
        <section class="pv2-mob-panel active" id="pvMobPanelMap" role="tabpanel" aria-labelledby="pvMobTabMap">
          <div class="pv2-mob-map-screen">
            <!-- Map fills the whole panel -->
            <div class="pv2-mob-map-canvas" id="pvMobMapCanvasBox" aria-label="Fog-of-War-Karte"></div>
            <!-- Floating zoom pill -->
            <div class="pv2-mob-zoom-pill">
              <button type="button" class="pv2-mob-zoom-btn dk-button dk-button--ghost dk-button--compact" id="pvMobMapZoomIn" aria-label="Karte vergrößern" title="Zoom +">+</button>
              <div class="pv2-mob-zoom-divider"></div>
              <button type="button" class="pv2-mob-zoom-btn dk-button dk-button--ghost dk-button--compact" id="pvMobMapZoomOut" aria-label="Karte verkleinern" title="Zoom −">−</button>
              <div class="pv2-mob-zoom-divider"></div>
              <button type="button" class="pv2-mob-zoom-btn pv2-mob-zoom-reset dk-button dk-button--ghost dk-button--compact" id="pvMobMapReset" aria-label="Kartenansicht zurücksetzen" title="Reset">↺</button>
            </div>
            <!-- Decisions drawer -->
            <div class="pv2-mob-drawer" id="pvMobDrawer">
              <button type="button" class="pv2-mob-drawer-handle dk-button dk-button--secondary" id="pvMobDrawerToggle" aria-expanded="false" aria-controls="pvMobDrawerBody">
                <span class="pv2-mob-drawer-pill"></span>
                <span class="pv2-mob-drawer-label"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Abstimmungen <span class="pv2-mob-drawer-badge" id="pvMobDecisionBadge"></span></span>
              </button>
              <div class="pv2-mob-drawer-body" id="pvMobDrawerBody" role="region" aria-label="Abstimmungen">
                <div class="pv2-mob-drawer-content" id="pvMobDecisions"></div>
              </div>
            </div>
          </div>
        </section>
        <section class="pv2-mob-panel" id="pvMobPanelChar" role="tabpanel" aria-labelledby="pvMobTabChar" hidden>
          <div class="pv2-mob-char-full" id="pvMobCharFull"></div>
        </section>
        <section class="pv2-mob-panel" id="pvMobPanelDice" role="tabpanel" aria-labelledby="pvMobTabDice" hidden>
          <div class="pv2-dice-card pv2-mob-dice-card dk-panel dk-panel--leather">
            <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"><h3>Würfel</h3></div>
            <div class="pv2-dice-body" id="pvMobDiceBody"></div>
          </div>
        </section>
        <section class="pv2-mob-panel" id="pvMobPanelParty" role="tabpanel" aria-labelledby="pvMobTabParty" hidden>
          <div class="pv2-party-card pv2-mob-party-card dk-panel dk-panel--leather">
            <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"><h3>Gruppe</h3></div>
            <div class="pv2-party-list" id="pvMobPartyList" role="list" aria-label="Kampagnenmitglieder"></div>
          </div>
          <div class="pv2-notes-card pv2-mob-notes-card dk-panel dk-panel--leather">
            <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/notes.webp" alt="" aria-hidden="true"><h3>Notizen</h3></div>
            <textarea class="pv2-notes-area dk-field__control" id="pvMobNotesArea" aria-label="Kampagnen-Notizen" placeholder="NPCs, Orte, Questziele…"></textarea>
            <div class="pv2-notes-hint" id="pvMobNotesHint">✓ Automatisch gespeichert</div>
          </div>
        </section>
      </div>
      <nav class="pv2-mob-tab-bar dk-tabs__list" id="pvMobTabBar" role="tablist" aria-label="Spielbereiche">
        <button type="button" class="pv2-mob-tab dk-tab active is-selected" id="pvMobTabMap" role="tab" aria-selected="true" aria-controls="pvMobPanelMap" data-tab="pvMobPanelMap"><span class="pv2-mob-tab-icon" aria-hidden="true"><img src="/assets/dicekeeper/icons/map.webp" alt=""></span><span class="pv2-mob-tab-label">Karte</span></button>
        <button type="button" class="pv2-mob-tab dk-tab" id="pvMobTabChar" role="tab" aria-selected="false" aria-controls="pvMobPanelChar" data-tab="pvMobPanelChar"><span class="pv2-mob-tab-icon" aria-hidden="true"><img src="/assets/dicekeeper/icons/user.webp" alt=""></span><span class="pv2-mob-tab-label">Charakter</span></button>
        <button type="button" class="pv2-mob-tab dk-tab" id="pvMobTabDice" role="tab" aria-selected="false" aria-controls="pvMobPanelDice" data-tab="pvMobPanelDice"><span class="pv2-mob-tab-icon" aria-hidden="true"><img src="/assets/dicekeeper/icons/dice-d20.webp" alt=""></span><span class="pv2-mob-tab-label">Würfel</span></button>
        <button type="button" class="pv2-mob-tab dk-tab" id="pvMobTabParty" role="tab" aria-selected="false" aria-controls="pvMobPanelParty" data-tab="pvMobPanelParty"><span class="pv2-mob-tab-icon" aria-hidden="true"><img src="/assets/dicekeeper/icons/group.webp" alt=""></span><span class="pv2-mob-tab-label">Gruppe</span></button>
      </nav>
    </div>

    <!-- ===== DESKTOP: original 3-column layout ===== -->
    <div class="pv2-shell" id="pvDesktop" aria-label="Desktop-Spielbereiche" style="display:none;">
      <!-- Left rail: character identity + core stats -->
      <aside class="pv2-rail" id="pvRail"></aside>

      <!-- Centre: map + decisions + dice -->
      <section class="pv2-centre" aria-label="Karte, Abstimmungen und Würfel">
        <section class="pv2-map-card dk-panel dk-panel--leather" id="pvMapCard" aria-labelledby="pvMapTitle">
          <div class="pv2-map-header">
          <h3 id="pvMapTitle"><img src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true"> Karte</h3>
            <div class="pv2-map-tools">
              <button type="button" class="pv2-icon-btn dk-button dk-button--ghost dk-button--compact" id="pvMapZoomIn" aria-label="Karte vergrößern" title="Zoom +">+</button>
              <button type="button" class="pv2-icon-btn dk-button dk-button--ghost dk-button--compact" id="pvMapZoomOut" aria-label="Karte verkleinern" title="Zoom −">−</button>
              <button type="button" class="pv2-icon-btn dk-button dk-button--ghost dk-button--compact" id="pvMapReset" aria-label="Kartenansicht zurücksetzen" title="Reset">↺</button>
            </div>
          </div>
          <div class="pv2-map-canvas" id="pvMapCanvasBox" aria-label="Fog-of-War-Karte"></div>
        </section>

        <div class="pv2-bottom-row">
          <section class="pv2-decisions-card dk-panel dk-panel--leather" aria-labelledby="pvDecisionsTitle">
          <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"><h3 id="pvDecisionsTitle">Abstimmungen</h3></div>
            <div class="pv2-decisions-body" id="pvDecisions" role="region" aria-label="Abstimmungen"></div>
          </section>

          <section class="pv2-dice-card dk-panel dk-panel--leather" aria-labelledby="pvDiceTitle">
          <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"><h3 id="pvDiceTitle">Würfel</h3></div>
            <div class="pv2-dice-body" id="pvDiceBody"></div>
          </section>
        </div>
      </section>

      <!-- Right rail: party + notes -->
      <aside class="pv2-right-rail">
        <section class="pv2-party-card dk-panel dk-panel--leather" aria-labelledby="pvPartyTitle">
          <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"><h3 id="pvPartyTitle">Gruppe</h3></div>
          <div class="pv2-party-list" id="pvPartyList" role="list" aria-label="Kampagnenmitglieder"></div>
        </section>
        <section class="pv2-notes-card dk-panel dk-panel--leather" aria-labelledby="pvNotesTitle">
          <div class="pv2-card-header"><img src="/assets/dicekeeper/icons/notes.webp" alt="" aria-hidden="true"><h3 id="pvNotesTitle">Notizen</h3></div>
          <textarea class="pv2-notes-area dk-field__control" id="pvNotesArea" aria-label="Kampagnen-Notizen" placeholder="NPCs, Orte, Questziele…"></textarea>
          <div class="pv2-notes-hint" id="pvNotesHint">✓ Automatisch gespeichert</div>
        </section>
      </aside>
    </div>
    </main>
  `;
  initHeader();

  let campaign = null, character = null, campaignPlayers = [], playerNameMap = {}, characterMap = {};
  let currentHP = 0, maxHP = 0, diceHistory = [], decisions = [], votedDecisions = {};
  let eventSource = null, currentTurnPlayerId = null, selectedDiceSides = 20;
  const liveStatus = createLiveStatus('pvLiveStatus', {
    onRetry: () => eventSource?.retry()
  });
  let playerMapCanvas = null, playerMapMarkers = [];
  let mobileMapCanvas = null;
  let fogExplorationData = null;
  let activeMap = null;
  const isMobile = () => window.innerWidth <= 900;
  let lastMobile = isMobile();
  let mobileTabBindingsReady = false;
  let desktopMapControlsBound = false;
  let mobileMapControlsBound = false;
  let notesBindings = new Set();
  let resizeHandler = null;

  function getScore(name) {
    if (!character?.abilityScores) return 10;
    const f = character.abilityScores.find(a => a.abilityName?.toLowerCase() === name.toLowerCase());
    return f ? f.score : 10;
  }
  function getProfBonus() { return Math.floor(((character?.level || 1) - 1) / 4) + 2; }
  function renderCurrentPlayerAvatar(cssSize) {
    if (!currentPlayer.profilePicture) return initials(playerLoginName(currentPlayer, 'Spieler'));
    return renderAvatarPicture(currentPlayer.profilePicture, {
      cssSize,
      alt: 'Avatar',
      pictureStyle: 'display:block;width:100%;height:100%;',
      imgStyle: 'width:100%;height:100%;object-fit:cover;display:block;'
    });
  }

  // ===== SSE =====
  function applyRecoverySnapshot(snapshot) {
    const nextTurn = snapshot.state.currentTurnPlayerId;
    currentHP = snapshot.state.playerHp?.[currentPlayer.id] ?? currentHP;
    maxHP = snapshot.state.playerMaxHp?.[currentPlayer.id] ?? maxHP;
    currentTurnPlayerId = nextTurn !== undefined && nextTurn !== null && nextTurn !== -1 ? nextTurn : null;
    decisions = snapshot.decisions;
    playerMapMarkers = snapshot.markers;
    campaign = snapshot.campaign;
    activeMap = getActiveCampaignMap(campaign);

    if (Object.prototype.hasOwnProperty.call(snapshot.state, 'fogExploration')) {
      applyFogExploration(snapshot.state.fogExploration || null);
    }

    if (currentTurnPlayerId !== null) {
      updateTurnBanner(currentTurnPlayerId, playerNameMap[currentTurnPlayerId] || 'Ein Spieler');
    } else {
      clearTurnBanner();
    }
    renderCoreStats();
    renderParty();
    renderDecisions();
    syncPlayerMap();
    if (isMobile()) {
      renderMobParty();
      renderMobDecisions();
    }
    const mapUrl = activeMap ? resolveMapUrl(activeMap.path, { variant: 'canvas' }) : '';
    const fallbackUrl = activeMap ? resolveOriginalImageUrl(activeMap.path) : '';
    if (playerMapCanvas) playerMapCanvas.updateMapImage(mapUrl, fallbackUrl);
    if (mobileMapCanvas) mobileMapCanvas.updateMapImage(mapUrl, fallbackUrl);
  }

  function connectSSE() {
    eventSource = connectCampaignEvents(campaignId, {
      turn: d => {
      currentTurnPlayerId = d.playerId;
      updateTurnBanner(d.playerId, resolveEventPlayerName(d));
      renderParty();
      if (isMobile()) renderMobParty();
      },
      hp: d => {
      if (d.playerId === currentPlayer.id) {
        currentHP = d.currentHp; maxHP = d.maxHp; renderCoreStats();
        if (d.delta < 0) showToast('Du hast ' + Math.abs(d.delta) + ' Schaden erhalten! ❤️ ' + currentHP + '/' + maxHP, 'error');
        else if (d.delta > 0) showToast('Du wurdest um ' + d.delta + ' geheilt! ❤️ ' + currentHP + '/' + maxHP, 'success');
      }
      },
      dice: d => {
      handleDiceEvent(d);
      },
      decision: d => {
      if (!decisions.find(x => x.id === d.id)) decisions.push(d);
      renderDecisions(); if (isMobile()) renderMobDecisions();
      showToast('⚖ Neue Abstimmung: ' + d.title, 'info');
      },
      vote: d => {
      const dec = decisions.find(x => x.id === d.decisionId);
      if (dec) { dec.yes = d.yes; dec.no = d.no; renderDecisions(); if (isMobile()) renderMobDecisions(); }
      },
      decision_resolved: d => {
      const dec = decisions.find(x => x.id === d.decisionId);
      if (dec) { dec.status = 'RESOLVED'; dec.yes = d.yes; dec.no = d.no; dec.decisionMade = d.decisionMade; renderDecisions(); if (isMobile()) renderMobDecisions(); }
      },
      marker_add: m => {
      if (!playerMapMarkers.find(x => x.id === m.id)) { playerMapMarkers.push(m); syncPlayerMap(); }
      },
      marker_move: d => {
      const m = playerMapMarkers.find(x => x.id === d.id);
      if (m) { m.x = d.x; m.y = d.y; syncPlayerMap(); }
      },
      marker_remove: d => {
      playerMapMarkers = playerMapMarkers.filter(m => m.id !== d.id);
      syncPlayerMap();
      },
      marker_group: d => {
      if (d.allMarkers) { playerMapMarkers = d.allMarkers; syncPlayerMap(); }
      },
      undo: d => {
      if (d.allMarkers) { playerMapMarkers = d.allMarkers; syncPlayerMap(); }
      if (Object.prototype.hasOwnProperty.call(d, 'fogExploration')) applyFogExploration(d.fogExploration || null);
      },
      fog_updated: d => {
        if (Object.prototype.hasOwnProperty.call(d, 'data')) applyFogExploration(d.data || null);
      },
      player_active: () => {
      renderParty();
      if (isMobile()) renderMobParty();
      },
      campaign_updated: () => eventSource?.reconcile('campaign-updated'),
      state_reset: () => eventSource?.reconcile('state-reset')
    }, {
      loadSnapshot: () => loadPlayerRecoverySnapshot(campaignId, currentPlayer.id),
      applySnapshot: applyRecoverySnapshot,
      onStateChange: state => liveStatus.setState(state)
    });
  }

  function syncPlayerMap() {
    if (playerMapCanvas) {
      playerMapCanvas.updateMarkers(playerMapMarkers);
    }
    if (mobileMapCanvas) {
      mobileMapCanvas.updateMarkers(playerMapMarkers);
    }
  }

  function applyFogExploration(dataUrl) {
    fogExplorationData = dataUrl || null;
    if (playerMapCanvas) playerMapCanvas.loadExplorationData(fogExplorationData || '');
    if (mobileMapCanvas) mobileMapCanvas.loadExplorationData(fogExplorationData || '');
  }

  let turnBannerTimeout = null;
  function updateTurnBanner(playerId, playerName) {
    const b = document.getElementById('pvTurnBanner');
    clearTimeout(turnBannerTimeout);
    if (playerId === currentPlayer.id) {
      b.className = 'pv2-turn-banner my-turn visible';
      b.innerHTML = '<span class="pv2-turn-dot"></span> <strong>Du bist am Zug!</strong>';
    } else {
      b.className = 'pv2-turn-banner other-turn visible';
      b.innerHTML = '⏳ ' + esc(playerName || 'Ein Spieler') + ' ist am Zug';
    }
    // Auto-dismiss on mobile so it doesn't cover content
    if (isMobile()) {
      const delay = playerId === currentPlayer.id ? 8000 : 5000;
      turnBannerTimeout = setTimeout(() => {
        b.classList.remove('visible');
      }, delay);
    }
  }

  function clearTurnBanner() {
    const b = document.getElementById('pvTurnBanner');
    if (!b) return;
    clearTimeout(turnBannerTimeout);
    b.className = 'pv2-turn-banner';
    b.textContent = '';
  }

  function resolveEventPlayerName(event) {
    const id = Number(event?.playerId);
    if (Number.isFinite(id) && id > 0) {
      return playerNameMap[id] || 'Spieler ' + id;
    }
    return event?.playerName || 'Ein Spieler';
  }

  function showDiceToast(name, dt, result) {
      showToast('◆ ' + (name || 'Ein Spieler') + ' würfelt ' + dt + ': ' + result, 'info', 4000);
  }

  function renderDiceHistoryInto(id) {
    const h = document.getElementById(id);
    if (!h) return;
    if (diceHistory.length === 0) {
      h.innerHTML = '<div class="pv2-hist-empty">Noch keine Würfe</div>';
      return;
    }
    h.innerHTML = diceHistory.map(e => `<div class="pv2-hist-row"><span class="pv2-hist-dice">${esc(e.dice)}</span><span class="pv2-hist-result">${esc(String(e.result))}</span><span class="pv2-hist-time">${esc(e.time)}</span></div>`).join('');
  }

  function showDiceResultInView(prefix, d) {
    const eventPlayerName = resolveEventPlayerName(d);
    const label = document.getElementById(prefix + 'DiceLabel');
    const value = document.getElementById(prefix + 'DiceVal');
    const feedback = document.getElementById(prefix + 'DiceFb');
    if (label) label.textContent = String(d.diceType || '').toUpperCase();
    if (value) {
      value.textContent = d.result;
      value.classList.remove('rolling');
      void value.offsetWidth;
      value.classList.add('rolling');
    }
    if (feedback) {
      feedback.textContent = eventPlayerName + ' würfelt';
      feedback.style.color = 'var(--accent-green)';
      feedback.style.opacity = '1';
      setTimeout(() => { feedback.style.opacity = '0'; }, 3000);
    }
  }

  function handleDiceEvent(d) {
    if (!d) return;
    const isOwnRoll = d.playerId === currentPlayer.id;
    const eventPlayerName = resolveEventPlayerName(d);
    diceHistory.unshift({
      dice: eventPlayerName + ' · ' + (d.diceType || ''),
      result: d.result,
      time: new Date(d.timestamp || Date.now()).toLocaleTimeString()
    });
    if (diceHistory.length > 20) diceHistory.pop();
    showDiceResultInView('pv', d);
    showDiceResultInView('pvMob', d);
    renderDiceHistoryInto('pvDiceHist');
    renderDiceHistoryInto('pvMobDiceHist');
    if (!isOwnRoll) showDiceToast(eventPlayerName, d.diceType, d.result);
  }

  // ===== LOAD =====
  async function loadGame() {
    try {
      const campRes = await fetch('/api/campaign/' + campaignId + '?playerId=' + currentPlayer.id, { cache: 'no-store' });
      campaign = await campRes.json();
      activeMap = getActiveCampaignMap(campaign);

      const cpRes = await fetch('/api/campaign-player/' + campaignId, { cache: 'no-store' });
      campaignPlayers = await cpRes.json();

      const myEntry = campaignPlayers.find(cp => cp.playerId === currentPlayer.id);
      if (!myEntry?.characterId) { document.getElementById('pvLoading').innerHTML = 'Kein Charakter eingereicht.'; return; }

      const charRes = await fetch('/api/character/' + myEntry.characterId, { cache: 'no-store' });
      character = await charRes.json();

      await Promise.all(campaignPlayers.map(async cp => {
        try { const r = await fetch('/api/player/id/' + cp.playerId, { cache: 'no-store' }); if (r.ok) { const p = await r.json(); playerNameMap[cp.playerId] = playerLoginName(p, 'Spieler ' + cp.playerId); } } catch(e){}
        if (cp.characterId && cp.playerId !== currentPlayer.id) {
          try { const r = await fetch('/api/character/' + cp.characterId, { cache: 'no-store' }); if (r.ok) characterMap[cp.playerId] = await r.json(); } catch(e){}
        }
      }));
      characterMap[currentPlayer.id] = character;

      const conMod = calcMod(getScore('Constitution'));
      maxHP = 10 + conMod * (character.level || 1); if (maxHP < 1) maxHP = 1; currentHP = maxHP;

      await fetch('/api/campaign/' + campaignId + '/game/init-hp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: currentPlayer.id, hp: currentHP, maxHp: maxHP }) });

      try {
        const stateRes = await fetch('/api/campaign/' + campaignId + '/game/state', { cache: 'no-store' });
        if (stateRes.ok) {
          const state = await stateRes.json();
          if (state.playerHp?.[currentPlayer.id] !== undefined) currentHP = state.playerHp[currentPlayer.id];
          if (state.playerMaxHp?.[currentPlayer.id] !== undefined) maxHP = state.playerMaxHp[currentPlayer.id];
          if (state.currentTurnPlayerId !== undefined && state.currentTurnPlayerId !== null && state.currentTurnPlayerId !== -1) {
            currentTurnPlayerId = state.currentTurnPlayerId;
            updateTurnBanner(currentTurnPlayerId, playerNameMap[currentTurnPlayerId] || 'Ein Spieler');
          } else {
            clearTurnBanner();
          }
        }
      } catch(e) {}

      try { const r = await fetch('/api/campaign/' + campaignId + '/game/decisions', { cache: 'no-store' }); if (r.ok) decisions = await r.json(); } catch(e) {}
      try { const r = await fetch('/api/campaign/' + campaignId + '/game/map-markers', { cache: 'no-store' }); if (r.ok) playerMapMarkers = await r.json(); } catch(e) {}
      try { const r = await fetch('/api/campaign/' + campaignId + '/game/fog-exploration', { cache: 'no-store' }); if (r.ok) { const d = await r.json(); if (d.data) fogExplorationData = d.data; } } catch(e) {}

      setLayoutVisibility(isMobile());
      renderAll();
      connectSSE();
      document.getElementById('pvLoading').style.display = 'none';
      if (isMobile()) initMobileTabBar();
    } catch (err) { document.getElementById('pvLoading').innerHTML = 'Fehler beim Laden.'; }
  }

  function setLayoutVisibility(mobile) {
    const mobileView = document.getElementById('pvMobile');
    const desktopView = document.getElementById('pvDesktop');
    if (mobileView) mobileView.style.display = mobile ? 'flex' : 'none';
    if (desktopView) desktopView.style.display = mobile ? 'none' : 'grid';
  }

  function renderAll() {
    if (isMobile()) {
      renderMobHero();
      renderMobCharFull();
      renderMobMap();
      renderMobDecisions();
      renderMobDice();
      renderMobParty();
      renderMobNotes();
    } else {
      renderRail();
      renderMap();
      renderDecisions();
      renderDice();
      renderParty();
      renderNotes();
    }
  }

  function handleViewportChange() {
    const mobile = isMobile();
    if (mobile === lastMobile) {
      const activeCanvas = mobile ? mobileMapCanvas : playerMapCanvas;
      activeCanvas?.resize();
      return;
    }
    lastMobile = mobile;
    if (playerMapCanvas) { playerMapCanvas.destroy(); playerMapCanvas = null; }
    if (mobileMapCanvas) { mobileMapCanvas.destroy(); mobileMapCanvas = null; }
    setLayoutVisibility(mobile);
    renderAll();
    if (mobile) initMobileTabBar();
  }

  // ===== LEFT RAIL =====
  function renderRail() {
    const rail = document.getElementById('pvRail');
    const cn = character.characterClass?.name || 'Keine Klasse';
    const race = character.race || 'Unbekannt';
    const lvl = character.level || 1;
    const bgSkills = character.background?.skills ? character.background.skills.split(',').map(s => s.trim().toLowerCase()) : [];

    let html = `
      <div class="pv2-identity">
        <div class="pv2-avatar">${renderCurrentPlayerAvatar(80)}</div>
        <div class="pv2-char-name">${esc(character.name)}</div>
        <div class="pv2-char-meta">${esc(race)} · ${esc(cn)}</div>
        <div class="pv2-level-badge">⭐ Stufe ${lvl}</div>
      </div>

      <div class="pv2-core-stats" id="pvCoreStats"></div>

      <div class="pv2-section">
        <div class="pv2-section-title">Attribute</div>
        <div class="pv2-abilities-grid">
          ${ABILITIES.map(name => {
            const s = getScore(name); const m = calcMod(s);
            return `<div class="pv2-ability">
              <div class="pv2-ability-icon">${ICONS[name]}</div>
              <div class="pv2-ability-abbr">${ABILITY_ABBR[name]}</div>
              <div class="pv2-ability-score">${s}</div>
              <div class="pv2-ability-mod ${m < 0 ? 'neg' : ''}">${fmtMod(m)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="pv2-section pv2-scrollable" tabindex="0" aria-label="Fertigkeiten">
        <div class="pv2-section-title">Fertigkeiten</div>
        ${SKILLS.map(skill => {
          const m = calcMod(getScore(skill.ability));
          const prof = bgSkills.some(s => s === skill.name.toLowerCase());
          const bonus = prof ? m + getProfBonus() : m;
          return `<div class="pv2-skill-row">
            <span class="pv2-skill-dot ${prof ? 'prof' : ''}"></span>
            <span class="pv2-skill-name">${skill.de}</span>
            <span class="pv2-skill-bonus ${bonus >= 0 ? 'pos' : 'neg'}">${fmtMod(bonus)}</span>
          </div>`;
        }).join('')}
      </div>
    `;
    rail.innerHTML = html;
    renderCoreStats();
  }

  function renderCoreStats() {
    const el = document.getElementById('pvCoreStats');
    if (el) {
      const dexMod = calcMod(getScore('Dexterity'));
      const pct = maxHP > 0 ? Math.round((currentHP / maxHP) * 100) : 0;
      let hpColor = 'var(--accent-green)'; if (pct <= 50) hpColor = 'var(--gold)'; if (pct <= 25) hpColor = 'var(--danger)';
      el.innerHTML = `
        <div class="pv2-core-stat" role="status" aria-live="polite" aria-label="Trefferpunkte: ${currentHP} von ${maxHP}">
          <div class="pv2-core-icon" style="color:${hpColor}">❤️</div>
          <div class="pv2-core-val" style="color:${hpColor}">${currentHP}<span class="pv2-core-max">/${maxHP}</span></div>
          <div class="pv2-core-label">Trefferpunkte</div>
          <div class="pv2-hp-bar"><div class="pv2-hp-fill" style="width:${pct}%;background:${hpColor};"></div></div>
        </div>
        <div class="pv2-core-row">
          <div class="pv2-core-mini"><span>▣</span><strong>${10 + dexMod}</strong><small>RK</small></div>
          <div class="pv2-core-mini"><span>⚡</span><strong>${fmtMod(dexMod)}</strong><small>Initiative</small></div>
          <div class="pv2-core-mini"><span>↗</span><strong>30</strong><small>Tempo</small></div>
          <div class="pv2-core-mini"><span>⌁</span><strong>+${getProfBonus()}</strong><small>Übung</small></div>
        </div>
      `;
    }
    // Also update mobile hero if visible
    if (isMobile()) renderMobHero();
  }

  // ===== MAP =====
  function renderMap() {
    bindDesktopMapControls();
    const box = document.getElementById('pvMapCanvasBox');
    const map = activeMap || getActiveCampaignMap(campaign);
    if (!map) {
      box.innerHTML = '<div class="pv2-no-map"><img src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true"><p>Keine Karte verfügbar</p></div>';
      return;
    }
    const allPlayers = campaignPlayers
      .filter(cp => cp.role === 'PLAYER')
      .map(cp => ({ id: cp.playerId, name: playerNameMap[cp.playerId] || 'Spieler ' + cp.playerId }));

    playerMapCanvas = createMapCanvas(box, {
      mapImageUrl: resolveMapUrl(map.path, { variant: 'canvas' }),
      mapFallbackImageUrl: resolveOriginalImageUrl(map.path),
      markers: playerMapMarkers,
      readOnly: true,
      isMaximized: false,
      players: allPlayers,
      fogOfWar: true,
      fogSolid: true,
      initialExplorationData: fogExplorationData,
      gameStarted: true,
      onExplorationChange: (dataUrl) => {
        fogExplorationData = dataUrl;
        fetch('/api/campaign/' + campaignId + '/game/fog-exploration', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: dataUrl })
        }).catch(() => {});
      }
    });

  }

  function bindDesktopMapControls() {
    if (desktopMapControlsBound) return;
    const zoomIn = document.getElementById('pvMapZoomIn');
    const zoomOut = document.getElementById('pvMapZoomOut');
    const reset = document.getElementById('pvMapReset');
    if (!zoomIn || !zoomOut || !reset) return;
    zoomIn.addEventListener('click', () => { if (playerMapCanvas) playerMapCanvas.setZoom(Math.min(5, playerMapCanvas.getZoom() + 0.3)); });
    zoomOut.addEventListener('click', () => { if (playerMapCanvas) playerMapCanvas.setZoom(Math.max(0.5, playerMapCanvas.getZoom() - 0.3)); });
    reset.addEventListener('click', () => { if (playerMapCanvas) playerMapCanvas.resetView(); });
    desktopMapControlsBound = true;
  }

// ===== DECISIONS =====
  function renderDecisions() {
    const container = document.getElementById('pvDecisions');
    if (!container) return;

    if (decisions.length === 0) {
      container.innerHTML = '<div class="pv2-empty">Keine Abstimmungen</div>';
      return;
    }

    container.innerHTML = decisions.slice().reverse().map(d => {
      const total = (d.yes || 0) + (d.no || 0);
      const yP = total > 0 ? Math.round((d.yes / total) * 100) : 0;
      const nP = total > 0 ? 100 - yP : 0;
      const voted = votedDecisions[d.id];
      const resolved = d.status === 'RESOLVED';

      let result = d.decisionMade || (d.yes >= d.no ? 'Ja' : 'Nein');
      let color = 'gray';
      if (d.yes > d.no) color = 'var(--accent-green)';
      else if (d.no > d.yes) color = '#ff8a80';

      let html = `<div class="pv2-decision ${resolved ? 'resolved' : ''}">
      <div class="pv2-decision-title">${esc(d.title || '')}${resolved ? ' ✅' : ''}</div>
      <div class="pv2-decision-desc">${esc(d.text || '')}</div>`;

      if (resolved) {
        html += `<div class="pv2-decision-result" style="color:${color}">Ergebnis: ${esc(result)}</div>`;
      } else if (!voted) {
        html += `<div class="pv2-vote-row">
        <button type="button" class="pv2-vote-btn yes dk-button dk-button--success" data-did="${d.id}" data-v="yes" aria-label="Bei ${esc(d.title || 'dieser Abstimmung')} mit Ja stimmen">+ Ja</button>
        <button type="button" class="pv2-vote-btn no dk-button dk-button--danger" data-did="${d.id}" data-v="no" aria-label="Bei ${esc(d.title || 'dieser Abstimmung')} mit Nein stimmen">− Nein</button>
      </div>`;
      } else {
        html += `<div class="pv2-vote-row">
        <button type="button" class="pv2-vote-btn yes voted dk-button dk-button--success" disabled aria-label="Ja-Stimmen: ${d.yes}">+ ${d.yes}</button>
        <button type="button" class="pv2-vote-btn no voted dk-button dk-button--danger" disabled aria-label="Nein-Stimmen: ${d.no}">− ${d.no}</button>
      </div>`;
      }

      if (total > 0) {
        html += `<div class="pv2-vote-bar">
        <div class="pv2-vote-yes" style="width:${yP}%"></div>
      </div>
      <div class="pv2-vote-labels">
        <span class="yes">${yP}%</span>
        <span class="no">${nP}%</span>
      </div>`;
      }

      html += '</div>';
      return html;
    }).join('');

    container.querySelectorAll('.pv2-vote-btn[data-did]').forEach(btn => {
      btn.addEventListener('click', () => {
        const did = parseInt(btn.dataset.did);
        const vt = btn.dataset.v;

        if (votedDecisions[did]) return;

        votedDecisions[did] = vt;
        renderDecisions();

        const name = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer);

        fetch('/api/campaign/' + campaignId + '/game/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decisionId: did,
            vote: vt,
            playerName: name,
            playerId: currentPlayer.id
          })
        });
      });
    });
  }

  // ===== DICE =====
  function renderDice() {
    const el = document.getElementById('pvDiceBody');
    const types = [4, 6, 8, 10, 12, 20, 100];
    el.innerHTML = `
      <div class="pv2-dice-display" aria-live="polite"><div class="pv2-dice-type" id="pvDiceLabel">D20</div><div class="pv2-dice-value" id="pvDiceVal">—</div><div class="pv2-dice-fb" id="pvDiceFb" role="status" aria-live="polite"></div></div>
      <div class="pv2-dice-chips" role="group" aria-label="Würfeltyp">${types.map(s => `<button type="button" class="pv2-dice-chip dk-button dk-button--tertiary dk-button--compact${s === 20 ? ' active' : ''}" data-sides="${s}" aria-pressed="${s === 20}">d${s}</button>`).join('')}</div>
      <button type="button" class="pv2-roll-btn dk-button dk-button--primary" id="pvRollBtn">◆ Würfeln</button>
      <div class="pv2-dice-manual"><label class="dk-field" for="pvManualIn"><span class="dk-field__label">Manuelles Ergebnis</span><input class="dk-field__control" type="number" id="pvManualIn" min="1" placeholder="Wert…"></label><button type="button" class="pv2-manual-btn dk-button dk-button--secondary" id="pvManualSet">Setzen</button></div>
      <div class="pv2-dice-history" id="pvDiceHist" tabindex="0" aria-label="Würfelhistorie"><div class="pv2-hist-empty">Noch keine Würfe</div></div>
    `;
    el.querySelector('.pv2-dice-chips').addEventListener('click', e => {
      const c = e.target.closest('.pv2-dice-chip'); if (!c) return;
      el.querySelectorAll('.pv2-dice-chip').forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
      c.classList.add('active'); selectedDiceSides = parseInt(c.dataset.sides);
      c.setAttribute('aria-pressed', 'true');
      document.getElementById('pvDiceLabel').textContent = 'D' + selectedDiceSides;
    });
    function showFb(msg, color) { const fb = document.getElementById('pvDiceFb'); fb.textContent = msg; fb.style.color = color; fb.style.opacity = '1'; setTimeout(() => { fb.style.opacity = '0'; }, 3000); }
    function renderHist() {
      renderDiceHistoryInto('pvDiceHist');
    }
    document.getElementById('pvRollBtn').addEventListener('click', () => {
      const manIn = document.getElementById('pvManualIn');
      if (manIn.value.trim() !== '') { showFb('Manuelles Ergebnis aktiv', 'var(--gold)'); return; }
      const rollBtn = document.getElementById('pvRollBtn'); rollBtn.disabled = true;
      let ticks = 0;
      const iv = setInterval(() => {
        document.getElementById('pvDiceVal').textContent = Math.floor(Math.random() * selectedDiceSides) + 1; ticks++;
        if (ticks >= 12) {
          clearInterval(iv); const f = Math.floor(Math.random() * selectedDiceSides) + 1;
          const r = document.getElementById('pvDiceVal');
          r.textContent = f; r.classList.remove('rolling'); void r.offsetWidth; r.classList.add('rolling');
          rollBtn.disabled = false;
          if (f === selectedDiceSides && selectedDiceSides === 20) showFb('✦ Kritischer Treffer!', 'var(--accent-green)');
          else if (f === 1 && selectedDiceSides === 20) showFb('× Kritischer Fehlschlag!', 'var(--danger)');
          else showFb('◆ Gewürfelt: ' + f, 'var(--accent-green)');
          const myName = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer, 'Spieler');
          fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: currentPlayer.id, playerName: myName, diceType: 'd' + selectedDiceSides, result: f }) });
        }
      }, 55);
    });
    const manIn = document.getElementById('pvManualIn');
    manIn.addEventListener('input', () => { document.getElementById('pvRollBtn').disabled = manIn.value.trim() !== ''; });
    manIn.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('pvManualSet').click(); });
    document.getElementById('pvManualSet').addEventListener('click', () => {
      const val = parseInt(manIn.value);
      if (isNaN(val) || val < 1 || val > selectedDiceSides) { showFb('Ungültig', 'var(--danger)'); return; }
      const r = document.getElementById('pvDiceVal');
      r.textContent = val; r.classList.remove('rolling'); void r.offsetWidth; r.classList.add('rolling');
      showFb('✓ Manuell: ' + val, 'var(--accent-green)'); manIn.value = '';
      document.getElementById('pvRollBtn').disabled = false;
      const myName = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer, 'Spieler');
      fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: currentPlayer.id, playerName: myName, diceType: 'd' + selectedDiceSides, result: val }) });
    });
    renderHist();
  }

  // ===== PARTY =====
  function renderParty() {
    const list = document.getElementById('pvPartyList'); if (!list) return;
    const html = buildPartyHtml();
    list.innerHTML = html;
    // Also update mobile party
    if (isMobile()) renderMobParty();
  }

  function buildPartyHtml() {
    return campaignPlayers.map(cp => {
      const name = playerNameMap[cp.playerId] || 'Spieler ' + cp.playerId;
      const isDM = cp.role === 'DM';
      const ch = characterMap[cp.playerId];
      const detail = isDM ? 'Spielleiter' : (ch ? [ch.race, ch.characterClass?.name].filter(Boolean).join(' · ') || 'Abenteurer' : 'Abenteurer');
      const isTurn = currentTurnPlayerId === cp.playerId;
      const isMe = cp.playerId === currentPlayer.id;
      return `<div role="listitem" class="pv2-party-member ${isTurn ? 'on-turn' : ''} ${isMe ? 'is-me' : ''}" aria-label="${esc(name)}${isMe ? ' (Du)' : ''}${isTurn ? ', am Zug' : ''}">
        <div class="pv2-party-avatar ${isDM ? 'dm' : ''}">${isDM ? 'DM' : initials(name)}</div>
        <div class="pv2-party-info">
          <div class="pv2-party-name">${esc(name)}${isMe ? ' (Du)' : ''}</div>
          <div class="pv2-party-detail">${esc(detail)}</div>
        </div>
        ${isTurn && !isDM ? '<span class="pv2-turn-badge">Am Zug</span>' : ''}
        <span class="pv2-party-role ${isDM ? 'dm' : 'player'}">${esc(cp.role)}</span>
      </div>`;
    }).join('');
  }

  // ===== NOTES =====
  function attachLocalNotes(areaId, hintId) {
    if (notesBindings.has(areaId)) return;
    const area = document.getElementById(areaId);
    if (!area) return;
    const hint = document.getElementById(hintId);
    const key = 'notes_' + campaignId + '_' + currentPlayer.id;
    try {
      area.value = localStorage.getItem(key) || '';
    } catch (e) {
      area.value = '';
      if (hint) hint.textContent = 'Lokale Speicherung nicht verfügbar';
    }
    let timer = null;
    area.addEventListener('input', function() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(key, this.value);
          if (hint) hint.textContent = '✓ Automatisch gespeichert';
        } catch (e) {
          if (hint) hint.textContent = 'Lokale Speicherung nicht verfügbar';
        }
      }, 500);
    });
    notesBindings.add(areaId);
  }

  function renderNotes() { attachLocalNotes('pvNotesArea', 'pvNotesHint'); }

  // =============================================
  //  MOBILE-SPECIFIC RENDERERS
  // =============================================

  function initMobileTabBar() {
    const bar = document.getElementById('pvMobTabBar');
    if (!bar || mobileTabBindingsReady) return;
    const activateTab = tab => {
      if (!tab) return;
      const target = tab.dataset.tab;
      bar.querySelectorAll('.pv2-mob-tab').forEach(t => {
        const selected = t === tab;
        t.classList.toggle('active', selected);
        t.classList.toggle('is-selected', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      tab.classList.add('active');
      document.querySelectorAll('.pv2-mob-panel').forEach(p => {
        const selected = p.id === target;
        p.classList.toggle('active', selected);
        p.hidden = !selected;
      });
      const panel = document.getElementById(target);
      if (panel) panel.classList.add('active');
      // resize map when switching to map tab
      if (target === 'pvMobPanelMap' && mobileMapCanvas) {
        setTimeout(() => mobileMapCanvas.resize(), 50);
      }
    };
    bar.addEventListener('click', e => activateTab(e.target.closest('.pv2-mob-tab')));
    bar.addEventListener('keydown', e => {
      const tabs = [...bar.querySelectorAll('.pv2-mob-tab')];
      const current = tabs.indexOf(document.activeElement);
      if (current < 0 || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
        : (current + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + tabs.length) % tabs.length;
      activateTab(tabs[next]);
      tabs[next].focus();
    });
    // Drawer toggle
    const drawerToggle = document.getElementById('pvMobDrawerToggle');
    const drawer = document.getElementById('pvMobDrawer');
    if (drawerToggle && drawer) {
      drawerToggle.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        drawerToggle.setAttribute('aria-expanded', String(open));
      });
    }
    mobileTabBindingsReady = true;
  }

  function renderMobHero() {
    const el = document.getElementById('pvMobHero');
    if (!el) return;
    const cn = character.characterClass?.name || '';
    const race = character.race || '';
    const pct = maxHP > 0 ? Math.round((currentHP / maxHP) * 100) : 0;
    let hpColor = 'var(--accent-green)'; if (pct <= 50) hpColor = 'var(--gold)'; if (pct <= 25) hpColor = 'var(--danger)';
    const dexMod = calcMod(getScore('Dexterity'));
    el.innerHTML = `
      <div class="pv2-mob-hero-left">
        <div class="pv2-mob-avatar">${renderCurrentPlayerAvatar(64)}</div>
        <div class="pv2-mob-hero-info">
          <div class="pv2-mob-hero-name">${esc(character.name)}</div>
          <div class="pv2-mob-hero-meta">${esc(race)}${race && cn ? ' · ' : ''}${esc(cn)} · Stufe ${character.level || 1}</div>
        </div>
      </div>
      <div class="pv2-mob-hero-stats">
        <div class="pv2-mob-hp">
          <span class="pv2-mob-hp-text" style="color:${hpColor}">❤️ ${currentHP}/${maxHP}</span>
          <div class="pv2-mob-hp-bar"><div class="pv2-mob-hp-fill" style="width:${pct}%;background:${hpColor};"></div></div>
        </div>
        <div class="pv2-mob-mini-stats">
          <span title="Rüstungsklasse">▣${10 + dexMod}</span>
          <span title="Initiative">⚡${fmtMod(dexMod)}</span>
          <span title="Übungsbonus">⌁+${getProfBonus()}</span>
        </div>
      </div>
    `;
  }

  function renderMobCharFull() {
    const el = document.getElementById('pvMobCharFull');
    if (!el) return;
    const cn = character.characterClass?.name || 'Keine Klasse';
    const race = character.race || 'Unbekannt';
    const lvl = character.level || 1;
    const bgSkills = character.background?.skills ? character.background.skills.split(',').map(s => s.trim().toLowerCase()) : [];
    const pct = maxHP > 0 ? Math.round((currentHP / maxHP) * 100) : 0;
    let hpColor = 'var(--accent-green)'; if (pct <= 50) hpColor = 'var(--gold)'; if (pct <= 25) hpColor = 'var(--danger)';
    const dexMod = calcMod(getScore('Dexterity'));

    el.innerHTML = `
      <div class="pv2-mob-char-identity">
        <div class="pv2-avatar">${renderCurrentPlayerAvatar(80)}</div>
        <div class="pv2-char-name">${esc(character.name)}</div>
        <div class="pv2-char-meta">${esc(race)} · ${esc(cn)}</div>
        <div class="pv2-level-badge">⭐ Stufe ${lvl}</div>
      </div>
      <div class="pv2-mob-char-hp">
        <div class="pv2-core-stat" role="status" aria-live="polite" aria-label="Trefferpunkte: ${currentHP} von ${maxHP}">
          <div class="pv2-core-icon" style="color:${hpColor}">❤️</div>
          <div class="pv2-core-val" style="color:${hpColor}">${currentHP}<span class="pv2-core-max">/${maxHP}</span></div>
          <div class="pv2-core-label">Trefferpunkte</div>
          <div class="pv2-hp-bar"><div class="pv2-hp-fill" style="width:${pct}%;background:${hpColor};"></div></div>
        </div>
        <div class="pv2-core-row">
          <div class="pv2-core-mini"><span>▣</span><strong>${10 + dexMod}</strong><small>RK</small></div>
          <div class="pv2-core-mini"><span>⚡</span><strong>${fmtMod(dexMod)}</strong><small>Initiative</small></div>
          <div class="pv2-core-mini"><span>↗</span><strong>30</strong><small>Tempo</small></div>
          <div class="pv2-core-mini"><span>⌁</span><strong>+${getProfBonus()}</strong><small>Übung</small></div>
        </div>
      </div>
      <div class="pv2-mob-char-section">
        <div class="pv2-section-title">Attribute</div>
        <div class="pv2-abilities-grid pv2-mob-abilities-grid">
          ${ABILITIES.map(name => {
            const s = getScore(name); const m = calcMod(s);
            return `<div class="pv2-ability">
              <div class="pv2-ability-icon">${ICONS[name]}</div>
              <div class="pv2-ability-abbr">${ABILITY_ABBR[name]}</div>
              <div class="pv2-ability-score">${s}</div>
              <div class="pv2-ability-mod ${m < 0 ? 'neg' : ''}">${fmtMod(m)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
      <div class="pv2-mob-char-section">
        <div class="pv2-section-title">Fertigkeiten</div>
        <div class="pv2-mob-skills-list">
          ${SKILLS.map(skill => {
            const m = calcMod(getScore(skill.ability));
            const prof = bgSkills.some(s => s === skill.name.toLowerCase());
            const bonus = prof ? m + getProfBonus() : m;
            return `<div class="pv2-skill-row">
              <span class="pv2-skill-dot ${prof ? 'prof' : ''}"></span>
              <span class="pv2-skill-name">${skill.de}</span>
              <span class="pv2-skill-bonus ${bonus >= 0 ? 'pos' : 'neg'}">${fmtMod(bonus)}</span>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderMobMap() {
    bindMobileMapControls();
    const box = document.getElementById('pvMobMapCanvasBox');
    if (!box) return;
    const map = activeMap || getActiveCampaignMap(campaign);
    if (!map) {
      box.innerHTML = `<div class="pv2-mob-no-map">
        <img class="pv2-mob-no-map-icon" src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true">
        <div class="pv2-mob-no-map-title">Keine Karte</div>
        <div class="pv2-mob-no-map-sub">Der DM hat noch keine Karte hochgeladen</div>
      </div>`;
      return;
    }
    const allPlayers = campaignPlayers
      .filter(cp => cp.role === 'PLAYER')
      .map(cp => ({ id: cp.playerId, name: playerNameMap[cp.playerId] || 'Spieler ' + cp.playerId }));

    mobileMapCanvas = createMapCanvas(box, {
      mapImageUrl: resolveMapUrl(map.path, { variant: 'canvas' }),
      mapFallbackImageUrl: resolveOriginalImageUrl(map.path),
      markers: playerMapMarkers,
      readOnly: true,
      isMaximized: false,
      players: allPlayers,
      fogOfWar: true,
      fogSolid: true,
      initialExplorationData: fogExplorationData,
      gameStarted: true,
      onExplorationChange: (dataUrl) => {
        fogExplorationData = dataUrl;
        fetch('/api/campaign/' + campaignId + '/game/fog-exploration', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: dataUrl })
        }).catch(() => {});
      }
    });

  }

  function bindMobileMapControls() {
    if (mobileMapControlsBound) return;
    const zoomIn = document.getElementById('pvMobMapZoomIn');
    const zoomOut = document.getElementById('pvMobMapZoomOut');
    const reset = document.getElementById('pvMobMapReset');
    if (!zoomIn || !zoomOut || !reset) return;
    zoomIn.addEventListener('click', () => { if (mobileMapCanvas) mobileMapCanvas.setZoom(Math.min(5, mobileMapCanvas.getZoom() + 0.3)); });
    zoomOut.addEventListener('click', () => { if (mobileMapCanvas) mobileMapCanvas.setZoom(Math.max(0.5, mobileMapCanvas.getZoom() - 0.3)); });
    reset.addEventListener('click', () => { if (mobileMapCanvas) mobileMapCanvas.resetView(); });
    mobileMapControlsBound = true;
  }

  function renderMobDecisions() {
    const container = document.getElementById('pvMobDecisions'); if (!container) return;
    // Update badge
    const badge = document.getElementById('pvMobDecisionBadge');
    const activeCount = decisions.filter(d => d.status !== 'RESOLVED').length;
    if (badge) {
      badge.textContent = activeCount > 0 ? activeCount : '';
      badge.style.display = activeCount > 0 ? 'inline-flex' : 'none';
    }
    if (decisions.length === 0) { container.innerHTML = '<div class="pv2-mob-drawer-empty">Keine aktiven Abstimmungen</div>'; return; }
    container.innerHTML = decisions.slice().reverse().map(d => {
      const total = (d.yes || 0) + (d.no || 0);
      const yP = total > 0 ? Math.round((d.yes / total) * 100) : 0;
      const nP = total > 0 ? 100 - yP : 0;
      const voted = votedDecisions[d.id];
      const resolved = d.status === 'RESOLVED';
      let html = `<div class="pv2-decision ${resolved ? 'resolved' : ''}">
        <div class="pv2-decision-title">${esc(d.title || '')}${resolved ? ' ✅' : ''}</div>
        <div class="pv2-decision-desc">${esc(d.text || '')}</div>`;
      if (resolved) html += `<div class="pv2-decision-result">Ergebnis: ${esc(d.decisionMade || (d.yes >= d.no ? 'Ja' : 'Nein'))}</div>`;
      else if (!voted) html += `<div class="pv2-vote-row"><button type="button" class="pv2-vote-btn yes dk-button dk-button--success" data-did="${d.id}" data-v="yes" aria-label="Bei ${esc(d.title || 'dieser Abstimmung')} mit Ja stimmen">+ Ja</button><button type="button" class="pv2-vote-btn no dk-button dk-button--danger" data-did="${d.id}" data-v="no" aria-label="Bei ${esc(d.title || 'dieser Abstimmung')} mit Nein stimmen">− Nein</button></div>`;
      else html += `<div class="pv2-vote-row"><button type="button" class="pv2-vote-btn yes voted dk-button dk-button--success" disabled aria-label="Ja-Stimmen: ${d.yes}">+ ${d.yes}</button><button type="button" class="pv2-vote-btn no voted dk-button dk-button--danger" disabled aria-label="Nein-Stimmen: ${d.no}">− ${d.no}</button></div>`;
      if (total > 0) html += `<div class="pv2-vote-bar"><div class="pv2-vote-yes" style="width:${yP}%"></div></div><div class="pv2-vote-labels"><span class="yes">${yP}%</span><span class="no">${nP}%</span></div>`;
      html += '</div>';
      return html;
    }).join('');
    container.querySelectorAll('.pv2-vote-btn[data-did]').forEach(btn => {
      btn.addEventListener('click', () => {
        const did = parseInt(btn.dataset.did); const vt = btn.dataset.v;
        if (votedDecisions[did]) return;
        votedDecisions[did] = vt; renderMobDecisions();
        const name = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer);
        fetch('/api/campaign/' + campaignId + '/game/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ decisionId: did, vote: vt, playerName: name, playerId: currentPlayer.id }) });
      });
    });
  }

  function renderMobDice() {
    const el = document.getElementById('pvMobDiceBody');
    if (!el) return;
    const types = [4, 6, 8, 10, 12, 20, 100];
    el.innerHTML = `
      <div class="pv2-dice-display" aria-live="polite"><div class="pv2-dice-type" id="pvMobDiceLabel">D20</div><div class="pv2-dice-value" id="pvMobDiceVal">—</div><div class="pv2-dice-fb" id="pvMobDiceFb" role="status" aria-live="polite"></div></div>
      <div class="pv2-dice-chips" role="group" aria-label="Würfeltyp">${types.map(s => `<button type="button" class="pv2-dice-chip dk-button dk-button--tertiary dk-button--compact${s === 20 ? ' active' : ''}" data-sides="${s}" aria-pressed="${s === 20}">d${s}</button>`).join('')}</div>
      <button type="button" class="pv2-roll-btn dk-button dk-button--primary" id="pvMobRollBtn">◆ Würfeln</button>
      <div class="pv2-dice-manual"><label class="dk-field" for="pvMobManualIn"><span class="dk-field__label">Manuelles Ergebnis</span><input class="dk-field__control" type="number" id="pvMobManualIn" min="1" placeholder="Wert…"></label><button type="button" class="pv2-manual-btn dk-button dk-button--secondary" id="pvMobManualSet">Setzen</button></div>
      <div class="pv2-dice-history" id="pvMobDiceHist"><div class="pv2-hist-empty">Noch keine Würfe</div></div>
    `;
    let mobSelectedDice = 20;
    el.querySelector('.pv2-dice-chips').addEventListener('click', e => {
      const c = e.target.closest('.pv2-dice-chip'); if (!c) return;
      el.querySelectorAll('.pv2-dice-chip').forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
      c.classList.add('active'); mobSelectedDice = parseInt(c.dataset.sides);
      c.setAttribute('aria-pressed', 'true');
      selectedDiceSides = mobSelectedDice;
      document.getElementById('pvMobDiceLabel').textContent = 'D' + mobSelectedDice;
    });
    function showFb(msg, color) { const fb = document.getElementById('pvMobDiceFb'); if (fb) { fb.textContent = msg; fb.style.color = color; fb.style.opacity = '1'; setTimeout(() => { fb.style.opacity = '0'; }, 3000); } }
    function renderHist() {
      renderDiceHistoryInto('pvMobDiceHist');
    }
    document.getElementById('pvMobRollBtn').addEventListener('click', () => {
      const manIn = document.getElementById('pvMobManualIn');
      if (manIn.value.trim() !== '') { showFb('Manuelles Ergebnis aktiv', 'var(--gold)'); return; }
      const rollBtn = document.getElementById('pvMobRollBtn'); rollBtn.disabled = true;
      let ticks = 0;
      const iv = setInterval(() => {
        document.getElementById('pvMobDiceVal').textContent = Math.floor(Math.random() * selectedDiceSides) + 1; ticks++;
        if (ticks >= 12) {
          clearInterval(iv); const f = Math.floor(Math.random() * selectedDiceSides) + 1;
          const r = document.getElementById('pvMobDiceVal');
          r.textContent = f; r.classList.remove('rolling'); void r.offsetWidth; r.classList.add('rolling');
          rollBtn.disabled = false;
          if (f === selectedDiceSides && selectedDiceSides === 20) showFb('✦ Kritischer Treffer!', 'var(--accent-green)');
          else if (f === 1 && selectedDiceSides === 20) showFb('× Kritischer Fehlschlag!', 'var(--danger)');
          else showFb('◆ Gewürfelt: ' + f, 'var(--accent-green)');
          const myName = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer, 'Spieler');
          fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: currentPlayer.id, playerName: myName, diceType: 'd' + selectedDiceSides, result: f }) });
        }
      }, 55);
    });
    const manIn = document.getElementById('pvMobManualIn');
    manIn.addEventListener('input', () => { document.getElementById('pvMobRollBtn').disabled = manIn.value.trim() !== ''; });
    manIn.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('pvMobManualSet').click(); });
    document.getElementById('pvMobManualSet').addEventListener('click', () => {
      const val = parseInt(manIn.value);
      if (isNaN(val) || val < 1 || val > selectedDiceSides) { showFb('Ungültig', 'var(--danger)'); return; }
      const r = document.getElementById('pvMobDiceVal');
      r.textContent = val; r.classList.remove('rolling'); void r.offsetWidth; r.classList.add('rolling');
      showFb('✓ Manuell: ' + val, 'var(--accent-green)'); manIn.value = '';
      document.getElementById('pvMobRollBtn').disabled = false;
      const myName = playerNameMap[currentPlayer.id] || playerLoginName(currentPlayer, 'Spieler');
      fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: currentPlayer.id, playerName: myName, diceType: 'd' + selectedDiceSides, result: val }) });
    });
    renderHist();
  }

  function renderMobParty() {
    const list = document.getElementById('pvMobPartyList'); if (!list) return;
    list.innerHTML = campaignPlayers.map(cp => {
      const name = playerNameMap[cp.playerId] || 'Spieler ' + cp.playerId;
      const isDM = cp.role === 'DM';
      const ch = characterMap[cp.playerId];
      const detail = isDM ? 'Spielleiter' : (ch ? [ch.race, ch.characterClass?.name].filter(Boolean).join(' · ') || 'Abenteurer' : 'Abenteurer');
      const isTurn = currentTurnPlayerId === cp.playerId;
      const isMe = cp.playerId === currentPlayer.id;
      return `<div role="listitem" class="pv2-party-member ${isTurn ? 'on-turn' : ''} ${isMe ? 'is-me' : ''}" aria-label="${esc(name)}${isMe ? ' (Du)' : ''}${isTurn ? ', am Zug' : ''}">
        <div class="pv2-party-avatar ${isDM ? 'dm' : ''}">${isDM ? 'DM' : initials(name)}</div>
        <div class="pv2-party-info">
          <div class="pv2-party-name">${esc(name)}${isMe ? ' (Du)' : ''}</div>
          <div class="pv2-party-detail">${esc(detail)}</div>
        </div>
        ${isTurn && !isDM ? '<span class="pv2-turn-badge">Am Zug</span>' : ''}
        <span class="pv2-party-role ${isDM ? 'dm' : 'player'}">${esc(cp.role)}</span>
      </div>`;
    }).join('');
  }

  function renderMobNotes() {
    attachLocalNotes('pvMobNotesArea', 'pvMobNotesHint');
  }

  resizeHandler = handleViewportChange;
  window.addEventListener('resize', resizeHandler);
  loadGame();

  return () => {
    destroyHeader();
    liveStatus.destroy();
    if (resizeHandler) { window.removeEventListener('resize', resizeHandler); resizeHandler = null; }
    notesBindings.clear();
    if (eventSource) { eventSource.close(); eventSource = null; }
    if (playerMapCanvas) { playerMapCanvas.destroy(); playerMapCanvas = null; }
    if (mobileMapCanvas) { mobileMapCanvas.destroy(); mobileMapCanvas = null; }
    document.body.classList.remove('phase7-workspace-page');
  };
}
