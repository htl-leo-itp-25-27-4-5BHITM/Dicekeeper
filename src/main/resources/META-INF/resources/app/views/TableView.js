/**
 * Table View – Read-only projected screen for the gaming table.
 * Shows: Player turn order + Map with fog of war around player positions.
 * Syncs in real-time with DM changes via SSE.
 */
import { requirePlayer } from '../services/auth.js';
import { esc, getActiveCampaignMap, playerLoginName, resolveMapUrl, resolveOriginalImageUrl } from '../services/utils.js';
import { connectCampaignEvents } from '../services/campaignEvents.js';
import { createMapCanvas } from '../components/mapCanvas.js';
import { createLiveStatus } from '../components/liveStatus.js';
import { loadTableRecoverySnapshot } from '../services/liveSnapshots.js';

export default async function TableView({ id }) {
  const player = requirePlayer();
  if (!player) return;
  const campaignId = id;

  const app = document.getElementById('app');
  // No header for table view – full-screen immersive layout
  document.body.classList.remove('has-header');
  document.body.classList.add('table-view-active');
  document.body.classList.add('phase7-table-view');

  app.innerHTML = `
    <main class="table-view dk-game-view dk-game-view--table" aria-label="Gemeinsame Spielansicht">
      <aside class="table-sidebar dk-panel dk-panel--leather" aria-labelledby="tvSidebarTitle">
        <div class="table-sidebar-header">
          <img class="table-sidebar-icon" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true">
          <h2 class="table-sidebar-title" id="tvCampaignName">Kampagne</h2>
        </div>
        <div id="tvLiveStatus" class="live-status-slot live-status-slot--table" aria-label="Verbindungsstatus"></div>
        <div class="table-turn-header" aria-labelledby="tvSidebarTitle">
          <span class="table-section-icon" aria-hidden="true">◎</span>
          <h3 id="tvSidebarTitle">Spieler-Reihenfolge</h3>
        </div>
        <div class="table-player-list" id="tvPlayerList" role="list" aria-label="Spieler und Trefferpunkte">
          <div class="table-loading" role="status" aria-live="polite"><span class="loading-spinner" aria-hidden="true"></span> Lade Spieler…</div>
        </div>
        <section class="table-dice-display" id="tvDiceDisplay" aria-labelledby="tvDiceTitle" aria-live="polite" style="display:none;">
          <div class="table-dice-header">
          <img class="table-section-icon" src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true">
            <h3 id="tvDiceTitle">Letzter Wurf</h3>
          </div>
          <div class="table-dice-content" id="tvDiceContent"></div>
        </section>
      </aside>
      <section class="table-map-area" data-map-surface="table" aria-label="Aktive Karte">
        <div class="table-map-container dk-panel dk-panel--wood dk-frame" id="tvMapBox" data-map-frame="table" aria-label="Fog-of-War-Karte">
          <div class="table-loading" role="status" aria-live="polite"><span class="loading-spinner" aria-hidden="true"></span> Karte wird geladen…</div>
        </div>
      </section>
    </main>
  `;

  let campaign = null;
  let players = [];
  let currentTurnPlayerId = null;
  let mapCanvas = null;
  let mapImageUrl = '';
  let mapFallbackImageUrl = '';
  let activeMap = null;
  let mapMarkers = [];
  let eventSource = null;
  let fogExplorationData = null;
  const liveStatus = createLiveStatus('tvLiveStatus', {
    onRetry: () => eventSource?.retry()
  });

  // Load campaign
  try {
    const cr = await fetch('/api/campaign/' + campaignId + '?playerId=' + player.id, { cache: 'no-store' });
    if (cr.ok) {
      campaign = await cr.json();
      document.getElementById('tvCampaignName').textContent = campaign.name || 'Kampagne';
      activeMap = getActiveCampaignMap(campaign);
      if (activeMap) {
        mapImageUrl = resolveMapUrl(activeMap.path, { variant: 'canvas' });
        mapFallbackImageUrl = resolveOriginalImageUrl(activeMap.path);
      }
    }
  } catch (e) {}

  // Load game state
  let gameStateData = null;
  try {
    const stateRes = await fetch('/api/campaign/' + campaignId + '/game/state', { cache: 'no-store' });
    if (stateRes.ok) gameStateData = await stateRes.json();
  } catch (e) {}

  const existingHp = gameStateData?.playerHp || {};
  const existingMaxHp = gameStateData?.playerMaxHp || {};
  const existingActive = gameStateData?.playerActive || {};
  const existingTurn = gameStateData?.currentTurnPlayerId;

  // Load players
  try {
    const cpRes = await fetch('/api/campaign-player/' + campaignId, { cache: 'no-store' });
    const cps = await cpRes.json();
    for (const cp of cps.filter(c => c.role === 'PLAYER')) {
      try {
        const pRes = await fetch('/api/player/id/' + cp.playerId);
        if (!pRes.ok) continue;
        const pd = await pRes.json();
        let hp = 10, maxHp = 10;
        if (cp.characterId) {
          try {
            const cRes = await fetch('/api/character/' + cp.characterId);
            if (cRes.ok) {
              const ch = await cRes.json();
              const conScore = ch.abilityScores?.find(a => a.abilityName?.toLowerCase() === 'constitution');
              const conMod = conScore ? Math.floor((conScore.score - 10) / 2) : 0;
              const lvl = ch.level || 1;
              maxHp = 10 + conMod + (lvl - 1) * (6 + conMod);
              if (maxHp < 1) maxHp = 1;
              hp = maxHp;
            }
          } catch (e) {}
        }
        const pid = pd.id;
        const restoredHp = existingHp[String(pid)] !== undefined ? existingHp[String(pid)] : hp;
        const restoredMaxHp = existingMaxHp[String(pid)] !== undefined ? existingMaxHp[String(pid)] : maxHp;
        const restoredActive = existingActive[String(pid)] !== undefined ? existingActive[String(pid)] : true;
        players.push({
          id: pid,
          name: playerLoginName(pd),
          characterId: cp.characterId,
          hp: restoredHp,
          maxHp: restoredMaxHp,
          active: restoredActive
        });
      } catch (e) {}
    }
  } catch (e) {}

  // Determine current turn
  currentTurnPlayerId = existingTurn !== undefined && existingTurn !== null && existingTurn !== -1
    ? existingTurn
    : null;

  // Load map markers
  try {
    const r = await fetch('/api/campaign/' + campaignId + '/game/map-markers', { cache: 'no-store' });
    if (r.ok) mapMarkers = await r.json();
  } catch (e) {}

  // Load fog exploration memory
  try {
    const r = await fetch('/api/campaign/' + campaignId + '/game/fog-exploration', { cache: 'no-store' });
    if (r.ok) { const d = await r.json(); if (d.data) fogExplorationData = d.data; }
  } catch (e) {}

  // ===== RENDER FUNCTIONS =====

  function renderPlayers() {
    const list = document.getElementById('tvPlayerList');
    if (!list) return;
    if (players.length === 0) {
      list.innerHTML = '<div class="table-empty">Keine Spieler beigetreten.</div>';
      return;
    }
    list.innerHTML = players.map((p, i) => {
      const isActive = p.id === currentTurnPlayerId;
      const pct = p.maxHp > 0 ? Math.round((p.hp / p.maxHp) * 100) : 0;
      let hpColor = 'var(--accent-green)';
      if (pct <= 50) hpColor = 'var(--gold)';
      if (pct <= 25) hpColor = 'var(--danger)';
      const inactive = !p.active;
      return `
        <div role="listitem" class="table-player-card dk-panel dk-panel--leather ${isActive ? 'active-turn' : ''} ${inactive ? 'inactive' : ''}" aria-current="${isActive ? 'true' : 'false'}" aria-label="${esc(p.name)}: ${p.hp} von ${p.maxHp} Trefferpunkten${isActive ? ', am Zug' : ''}${inactive ? ', inaktiv' : ''}">
          <div class="table-player-order">${i + 1}</div>
          <div class="table-player-avatar"><img src="/assets/dicekeeper/icons/${isActive ? 'shield' : 'user'}.webp" alt="" aria-hidden="true"></div>
          <div class="table-player-info">
            <div class="table-player-name">${esc(p.name)}</div>
            <div class="table-player-hp">
              <div class="table-hp-bar">
                <div class="table-hp-fill" style="width:${pct}%;background:${hpColor};"></div>
              </div>
              <span class="table-hp-text" style="color:${hpColor};" aria-label="${p.hp} von ${p.maxHp} Trefferpunkten">${p.hp}/${p.maxHp}</span>
            </div>
          </div>
          ${isActive ? '<div class="table-turn-indicator"><span class="table-turn-pulse"></span></div>' : ''}
        </div>
      `;
    }).join('');
  }

  function getPlayerMarkerPositions() {
    // Collect all player/player-group marker positions for fog of war
    const positions = [];
    for (const m of mapMarkers) {
      if (m.type === 'player' || m.type === 'player-group') {
        positions.push({ x: m.x, y: m.y });
      }
    }
    return positions;
  }

  function initMap() {
    const box = document.getElementById('tvMapBox');
    if (!mapImageUrl) {
      box.innerHTML = '<div class="table-no-map" role="status"><img src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true"><p>Keine Karte verfügbar</p></div>';
      return;
    }
    mapCanvas = createMapCanvas(box, {
      mapImageUrl,
      mapFallbackImageUrl,
      markers: mapMarkers,
      readOnly: true,
      isMaximized: false,
      players: players.map(p => ({ id: p.id, name: p.name })),
      fogOfWar: true,
      fogSolid: true,
      fogPalette: {
        base: '#2E1C12',
        cloudRgb: '81, 53, 34',
        cloudDarkRgb: '66, 42, 28',
        wispBrightRgb: '145, 98, 65',
        wispMidRgb: '120, 78, 50',
        wispSoftRgb: '95, 61, 40',
        wispFadeRgb: '70, 45, 29',
        ringRgb: '150, 100, 62',
        speckRgb: '120, 78, 50',
        blotchRgb: '140, 91, 58',
        blotchFadeRgb: '100, 64, 42'
      },
      fogPositions: getPlayerMarkerPositions(),
      initialExplorationData: fogExplorationData,
      gameStarted: true
      // Table map viewport is local. Fog exploration remains DM-owned/read-only.
    });
  }

  function applyFogExploration(dataUrl) {
    fogExplorationData = dataUrl || null;
    if (mapCanvas) mapCanvas.loadExplorationData(fogExplorationData || '');
  }

  function clearDiceRoll() {
    const display = document.getElementById('tvDiceDisplay');
    const content = document.getElementById('tvDiceContent');
    if (display) display.style.display = 'none';
    if (content) content.replaceChildren();
  }

  function syncMap() {
    if (mapCanvas) {
      mapCanvas.updateMarkers(mapMarkers);
      if (mapCanvas.updateFog) {
        mapCanvas.updateFog(getPlayerMarkerPositions());
      }
    }
  }

  function showDiceRoll(playerName, diceType, result) {
    const display = document.getElementById('tvDiceDisplay');
    const content = document.getElementById('tvDiceContent');
    if (!display || !content) return;
    display.style.display = 'block';
    const normalizedDiceType = String(diceType || '').toLowerCase();
    const isCrit = result === 20 && normalizedDiceType === 'd20';
    const isFail = result === 1 && normalizedDiceType === 'd20';
    content.innerHTML = `
      <div class="table-dice-roll ${isCrit ? 'crit' : ''} ${isFail ? 'fail' : ''}">
        <div class="table-dice-player">${esc(playerName)}</div>
        <div class="table-dice-type">${esc(normalizedDiceType)}</div>
        <div class="table-dice-value">${esc(String(result))}</div>
        ${isCrit ? '<div class="table-dice-label crit">Kritischer Treffer! ✦</div>' : ''}
        ${isFail ? '<div class="table-dice-label fail">Kritischer Fehlschlag! ×</div>' : ''}
      </div>
    `;
    // Auto-hide after 8 seconds
    clearTimeout(showDiceRoll._timer);
    showDiceRoll._timer = setTimeout(() => {
      if (display) display.style.display = 'none';
    }, 8000);
  }

  function resolveEventPlayerName(event) {
    const id = Number(event?.playerId);
    if (Number.isFinite(id) && id > 0) {
      const p = players.find(x => x.id === id);
      if (p) return p.name;
    }
    return event?.playerName || 'Ein Spieler';
  }

  // ===== SSE =====
  function applyRecoverySnapshot(snapshot) {
    const nextTurn = snapshot.state.currentTurnPlayerId;
    const nextPlayers = players.map(existing => ({
      ...existing,
      hp: snapshot.state.playerHp?.[existing.id] ?? existing.hp,
      maxHp: snapshot.state.playerMaxHp?.[existing.id] ?? existing.maxHp,
      active: snapshot.state.playerActive?.[existing.id] ?? existing.active
    }));
    currentTurnPlayerId = nextTurn !== undefined && nextTurn !== null && nextTurn !== -1 ? nextTurn : null;
    players = nextPlayers;
    mapMarkers = snapshot.markers;
    campaign = snapshot.campaign;
    activeMap = getActiveCampaignMap(campaign);
    mapImageUrl = activeMap ? resolveMapUrl(activeMap.path, { variant: 'canvas' }) : '';
    mapFallbackImageUrl = activeMap ? resolveOriginalImageUrl(activeMap.path) : '';
    applyFogExploration(snapshot.state.fogExploration || null);

    renderPlayers();
    syncMap();
    document.getElementById('tvCampaignName').textContent = campaign.name || 'Kampagne';
    if (mapCanvas) mapCanvas.updateMapImage(mapImageUrl, mapFallbackImageUrl);
    if (snapshot.state.lastDiceRoll) {
      const roll = snapshot.state.lastDiceRoll;
      showDiceRoll(roll.playerName || 'Ein Spieler', roll.diceType, roll.result);
    } else {
      clearDiceRoll();
    }
  }

  function connectSSE() {
    eventSource = connectCampaignEvents(campaignId, {
      turn: d => {
      currentTurnPlayerId = d.playerId;
      renderPlayers();
      },

      hp: d => {
      const p = players.find(x => x.id === d.playerId);
      if (p) {
        p.hp = d.currentHp;
        p.maxHp = d.maxHp;
        renderPlayers();
      }
      },

      dice: d => {
      showDiceRoll(resolveEventPlayerName(d), d.diceType, d.result);
      },

      player_active: d => {
      const p = players.find(x => x.id === d.playerId);
      if (p) {
        p.active = d.active;
        renderPlayers();
      }
      },

      marker_add: m => {
      if (!mapMarkers.find(x => x.id === m.id)) {
        mapMarkers.push(m);
        syncMap();
      }
      },

      marker_move: d => {
      const m = mapMarkers.find(x => x.id === d.id);
      if (m) {
        m.x = d.x;
        m.y = d.y;
        syncMap();
      }
      },

      marker_remove: d => {
      mapMarkers = mapMarkers.filter(m => m.id !== d.id);
      syncMap();
      },

      marker_group: d => {
      if (d.allMarkers) {
        mapMarkers = d.allMarkers;
        syncMap();
      }
      },

      undo: d => {
      if (d.allMarkers) {
        mapMarkers = d.allMarkers;
        syncMap();
      }
      if (Object.prototype.hasOwnProperty.call(d, 'fogExploration')) applyFogExploration(d.fogExploration || null);
      },
      fog_updated: d => {
        if (Object.prototype.hasOwnProperty.call(d, 'data')) applyFogExploration(d.data || null);
      },

      campaign_updated: () => eventSource?.reconcile('campaign-updated'),
      state_reset: () => eventSource?.reconcile('state-reset')
    }, {
      loadSnapshot: () => loadTableRecoverySnapshot(campaignId, player.id),
      applySnapshot: applyRecoverySnapshot,
      onStateChange: state => liveStatus.setState(state)
    });
  }

  // ===== INIT =====
  renderPlayers();
  initMap();
  if (gameStateData?.lastDiceRoll) {
    const roll = gameStateData.lastDiceRoll;
    showDiceRoll(roll.playerName || 'Ein Spieler', roll.diceType, roll.result);
  }
  connectSSE();

  // Cleanup
  return () => {
    document.body.classList.remove('table-view-active');
    document.body.classList.remove('phase7-table-view');
    liveStatus.destroy();
    if (eventSource) { eventSource.close(); eventSource = null; }
    if (mapCanvas) { mapCanvas.destroy(); mapCanvas = null; }
  };
}
