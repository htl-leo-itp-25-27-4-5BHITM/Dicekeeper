/**
 * GM Game View – Dungeon Master UI (SPA version)
 */
import { requirePlayer } from '../services/auth.js';
import { esc, calcMod, fmtMod, getActiveCampaignMap, getCampaignMaps, playerLoginName, resolveMapUrl, resolveOriginalImageUrl } from '../services/utils.js';
import { connectCampaignEvents } from '../services/campaignEvents.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { createMapCanvas } from '../components/mapCanvas.js';
import { createLiveStatus } from '../components/liveStatus.js';
import { loadGMRecoverySnapshot } from '../services/liveSnapshots.js';
import { createDMWorkspace } from '../components/dmWorkspace.js';

export default async function GMView({ id }) {
  const player = requirePlayer();
  if (!player) return;
  const campaignId = id;
  const dmLoginName = playerLoginName(player, 'Dungeon Master');

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('phase7-workspace-page');

  app.innerHTML = renderHeader() + `
    <div class="gm-page" data-view="gm">
      <div id="gmLiveStatus" class="live-status-slot" aria-live="polite"></div>
      <main class="gm-main gm-cockpit" aria-label="Dungeon-Master-Kartentisch">
        <section class="glass dk-panel dk-panel--parchment dk-panel--framed map-container" aria-labelledby="gmMapHeading">
          <div class="map-toolbar">
            <label class="dk-field" for="gmMapSelect"><span class="dk-field__label">Aktive Karte</span><select class="map-tb-btn dk-field__control" id="gmMapSelect"></select></label>
            <button type="button" class="map-tb-btn dk-button dk-button--tertiary" id="gmMapZoomIn" title="Zoom in" aria-label="Karte vergrößern">+</button>
            <button type="button" class="map-tb-btn dk-button dk-button--tertiary" id="gmMapZoomOut" title="Zoom out" aria-label="Karte verkleinern">−</button>
            <button type="button" class="map-tb-btn dk-button dk-button--tertiary" id="gmMapReset" title="Ansicht zurücksetzen" aria-label="Kartenansicht zurücksetzen">↺</button>
            <button type="button" class="map-tb-btn dk-button dk-button--tertiary" id="gmUndoMini" title="Rückgängig" aria-label="Letzte Kartenänderung rückgängig">↩</button>
            <button type="button" class="map-tb-btn dk-button dk-button--secondary" id="gmTableView" title="Tischansicht öffnen"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Tischansicht</button>
            <button type="button" class="map-tb-btn map-tb-popout dk-button dk-button--primary" id="gmMapPopout" title="Karte maximieren" aria-label="Karte maximieren">⛶</button>
          </div>
          <h2 class="dk-panel__title" id="gmMapHeading">Hauptkarte</h2>
          <div class="map-box" id="gmMapBox"></div>
        </section>
        <div class="center-column" aria-label="Entscheidungen und Chat">
          <section class="glass dk-panel dk-panel--parchment equal-box decisions-panel" aria-labelledby="gmDecisionsHeading">
            <div class="decisions-header"><h2 class="dk-panel__title" id="gmDecisionsHeading"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Gruppenentscheidungen</h2><button type="button" class="new-decision-btn dk-button dk-button--primary" id="gmNewDecBtn" title="Neue Entscheidung" aria-label="Neue Gruppenentscheidung erstellen">+</button></div>
            <div id="gmDecisionList" tabindex="0" aria-label="Gruppenentscheidungen"></div>
          </section>
          <section class="glass dk-panel dk-panel--parchment equal-box chat-box" aria-labelledby="gmChatHeading">
            <h2 class="dk-panel__title" id="gmChatHeading">Dungeon Master Chat</h2>
            <div class="chat-messages" id="gmChat"></div>
            <label class="dk-field" for="gmChatInput"><span class="dk-field__label">Nachricht an die Spielrunde</span><input type="text" id="gmChatInput" placeholder="Nachricht eingeben"></label>
            <button type="button" class="dk-button dk-button--primary" id="gmChatSend">Senden</button>
          </section>
        </div>
        <div class="right-column" aria-label="Spieler und Würfel">
          <section class="glass dk-panel dk-panel--parchment player-container" aria-labelledby="gmPlayersHeading"><h2 class="dk-panel__title" id="gmPlayersHeading">Spieler</h2><div id="gmPlayerList"></div></section>
          <section class="glass dk-panel dk-panel--parchment dice-section" aria-labelledby="gmDiceHeading">
            <h2 class="dk-panel__title" id="gmDiceHeading"><img src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"> Würfel</h2>
            <div class="dice-display"><div class="dice-type-label" id="gmDiceLabel">D20</div><div class="dice-result-value" id="gmDiceResult">—</div><div class="dice-feedback-text" id="gmDiceFb"></div></div>
            <div class="dice-chip-row" id="gmDiceChips">
              <button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="4">d4</button><button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="6">d6</button>
              <button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="8">d8</button><button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="10">d10</button>
              <button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="12">d12</button><button type="button" class="dice-chip selected dk-button dk-button--tertiary" data-sides="20">d20</button>
              <button type="button" class="dice-chip dk-button dk-button--tertiary" data-sides="100">d100</button>
            </div>
            <button type="button" class="roll-btn dk-button dk-button--primary" id="gmRollBtn"><img src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"> Würfeln</button>
            <div class="or-divider"><span>oder</span></div>
            <div class="manual-row"><label class="dk-field" for="gmManualInput"><span class="dk-field__label">Ergebnis</span><input type="number" id="gmManualInput" min="1" step="1" placeholder="Manuell…"></label><button type="button" class="manual-set-btn dk-button dk-button--secondary" id="gmManualSet">Setzen</button></div>
          </section>
        </div>
      </main>
    </div>
    <div id="gmMapOverlay" class="map-fullscreen-overlay" role="dialog" aria-modal="true" aria-labelledby="gmMapOverlayTitle" aria-hidden="true">
      <div class="map-fullscreen-header">
        <h2 id="gmMapOverlayTitle">▦ Karte</h2>
        <div class="map-fullscreen-toolbar">
          <button type="button" class="map-tb-btn" id="gmMaxZoomIn" title="Zoom in" aria-label="Karte vergrößern">+</button>
          <button type="button" class="map-tb-btn" id="gmMaxZoomOut" title="Zoom out" aria-label="Karte verkleinern">−</button>
          <button type="button" class="map-tb-btn" id="gmMaxReset" title="Ansicht zurücksetzen" aria-label="Kartenansicht zurücksetzen">↺</button>
          <select class="map-tb-btn" id="gmMaxMapSelect" style="min-width:130px;"></select>
          <div class="map-tb-separator"></div>
          <button type="button" class="map-tb-btn map-tb-add" id="gmAddStructure" title="Gebäude hinzufügen">⌂+</button>
          <button type="button" class="map-tb-btn map-tb-add" id="gmAddQuest" title="Quest hinzufügen">✦+</button>
          <button type="button" class="map-tb-btn map-tb-add" id="gmAddCheckpoint" title="Checkpoint hinzufügen">⚑+</button>
          <div class="map-tb-separator"></div>
          <button type="button" class="map-tb-btn map-tb-group" id="gmGroupMarkers" title="Ausgewählte gruppieren">♙ Gruppieren</button>
          <button type="button" class="map-tb-btn map-tb-split" id="gmSplitGroup" title="Gruppe aufteilen">✂ Aufteilen</button>
          <button type="button" class="map-tb-btn map-tb-delete" id="gmDeleteMarker" title="Marker löschen">×</button>
          <div class="map-tb-separator"></div>
          <button type="button" class="map-tb-btn map-tb-undo" id="gmUndoMax" title="Letzte Änderung rückgängig">↩ Rückgängig</button>
        </div>
        <button type="button" class="map-tb-btn map-close-btn dk-button dk-button--secondary" id="gmMapClose" aria-label="Kartenansicht schließen">✕</button>
      </div>
      <div class="map-fullscreen-body">
        <div class="map-fullscreen-canvas" id="gmMaxMapBox"></div>
        <div class="map-fullscreen-sidebar" id="gmMaxSidebar">
          <h4>Marker auf der Karte</h4>
          <div id="gmMaxMarkerList" class="map-marker-list"></div>
          <h4 style="margin-top:14px;">Spieler-Gruppen</h4>
          <div id="gmMaxGroupPanel" class="map-group-panel"></div>
        </div>
      </div>
    </div>
    <div id="gmAddMarkerModal" class="dk-modal" role="dialog" aria-modal="true" aria-labelledby="gmAddMarkerTitle"><div class="dk-modal-card">
      <button type="button" class="dk-modal-close" data-dismiss="modal" aria-label="Markerdialog schließen">✕</button>
      <div class="dk-modal-icon-row"><span class="dk-modal-icon" id="gmAddMarkerIcon">⌂</span></div>
      <h3 class="dk-modal-title" id="gmAddMarkerTitle">Neuen Marker hinzufügen</h3>
      <div class="dk-modal-field"><label class="dk-modal-label" for="gmMarkerName">Name</label><input class="dk-modal-input" type="text" id="gmMarkerName" placeholder="z.B. Alte Ruine" maxlength="40"></div>
      <div class="dk-modal-field"><label class="dk-modal-label">Icon</label><div class="marker-icon-grid" id="gmMarkerIconGrid"></div></div>
      <div class="dk-modal-actions"><button class="dk-btn-ghost" id="gmMarkerCancel">Abbrechen</button><button class="dk-btn-primary" id="gmMarkerSave">✓ Platzieren</button></div>
    </div></div>
    <div id="gmSplitModal" class="dk-modal" role="dialog" aria-modal="true" aria-labelledby="gmSplitTitle"><div class="dk-modal-card">
      <button type="button" class="dk-modal-close" data-dismiss="modal" aria-label="Gruppendialog schließen">✕</button>
      <div class="dk-modal-icon-row"><span class="dk-modal-icon">✂</span></div>
      <h3 class="dk-modal-title" id="gmSplitTitle">Gruppe aufteilen</h3>
      <p class="dk-modal-desc">Wähle die Spieler aus, die abgespalten werden sollen:</p>
      <div id="gmSplitPlayerList" class="split-player-list"></div>
      <div class="dk-modal-actions"><button class="dk-btn-ghost" id="gmSplitCancel">Abbrechen</button><button class="dk-btn-primary" id="gmSplitConfirm">✂ Abspalten</button></div>
    </div></div>
    <div id="gmDecModal" class="dk-modal" role="dialog" aria-modal="true" aria-labelledby="gmDecTitle"><div class="dk-modal-card">
      <button type="button" class="dk-modal-close" data-dismiss="modal" aria-label="Entscheidungsdialog schließen">✕</button>
      <div class="dk-modal-icon-row"><span class="dk-modal-icon">⚖</span></div>
      <h3 class="dk-modal-title">Neue Gruppenentscheidung</h3>
      <p class="dk-modal-desc">Stelle deinen Spielern eine wichtige Entscheidung.</p>
      <div class="dk-modal-field">
        <label class="dk-modal-label" for="gmDecTitle">Titel <span id="gmTitleCnt" class="dk-char-counter">0 / 60</span></label>
        <input class="dk-modal-input" type="text" id="gmDecTitle" placeholder="z.B. Welchen Pfad wählt die Gruppe?" maxlength="60">
      </div>
      <div class="dk-modal-field">
        <label class="dk-modal-label" for="gmDecText">Beschreibung <span id="gmTextCnt" class="dk-char-counter">0 / 200</span></label>
        <textarea class="dk-modal-textarea" id="gmDecText" rows="4" placeholder="Beschreibe die Situation und die Optionen..." maxlength="200"></textarea>
      </div>
      <div class="dk-modal-actions"><button class="dk-btn-ghost" id="gmDecCancel">Abbrechen</button><button class="dk-btn-primary" id="gmDecSave">⚖ Erstellen</button></div>
    </div></div>
    <div id="gmCharOverlay" class="char-modal-overlay"><div class="char-modal" id="gmCharContent"></div></div>
  `;
  initHeader();
  const workspace = createDMWorkspace(app.querySelector('.gm-main'), { playerId: player.id });

  // Wire up dk-modal close buttons
  document.querySelectorAll('.dk-modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.dk-modal');
      if (modal) modal.style.display = 'none';
    });
  });

  // ===== MAP SETUP =====
  let mapCanvas = null;
  let mapCanvasMax = null;
  let mapImageUrl = '';
  let mapFallbackImageUrl = '';
  let activeMap = null;
  let mapMarkers = [];
  let isMaximized = false;
  let pendingMarkerType = null;
  let pendingMarkerIcon = '+';

  // Load campaign & map
  let campaign = null;
  try {
    const cr = await fetch('/api/campaign/' + campaignId + '?playerId=' + player.id, { cache: 'no-store' });
    if (cr.ok) {
      campaign = await cr.json();
      applyCampaignMap(campaign);
    }
  } catch (e) {}

  let players = [], currentIndex = -1, decisions = [], eventSource = null, selectedDiceSides = 20;
  const liveStatus = createLiveStatus('gmLiveStatus', {
    onRetry: () => eventSource?.retry()
  });

  // Load markers from state
  async function loadMapMarkers() {
    try {
      const r = await fetch('/api/campaign/' + campaignId + '/game/map-markers', { cache: 'no-store' });
      if (r.ok) mapMarkers = await r.json();
    } catch (e) {}
    syncMapCanvases();
  }

  function syncMapCanvases() {
    if (mapCanvas) mapCanvas.updateMarkers(mapMarkers);
    if (mapCanvasMax) mapCanvasMax.updateMarkers(mapMarkers);
    renderMaxSidebar();
  }

  function applyCampaignMap(nextCampaign) {
    activeMap = getActiveCampaignMap(nextCampaign);
    mapImageUrl = activeMap ? resolveMapUrl(activeMap.path, { variant: 'canvas' }) : '';
    mapFallbackImageUrl = activeMap ? resolveOriginalImageUrl(activeMap.path) : '';
  }

  function renderMapSelectors() {
    const maps = getCampaignMaps(campaign);
    const html = maps.length
      ? maps.map(m => `<option value="${m.index}" ${activeMap && activeMap.path === m.path ? 'selected' : ''}>${esc(m.name)}</option>`).join('')
      : '<option value="">Keine Karte</option>';
    ['gmMapSelect', 'gmMaxMapSelect'].forEach(id => {
      const select = document.getElementById(id);
      if (select) select.innerHTML = html;
    });
  }

  function updateMapImages() {
    renderMapSelectors();
    if (!mapImageUrl) {
      const box = document.getElementById('gmMapBox');
      if (box) box.innerHTML = '<div style="color:var(--dk-color-light-parchment);text-align:center;">Keine Karte hochgeladen</div>';
      if (mapCanvas) mapCanvas.updateMapImage('', '');
      if (mapCanvasMax) mapCanvasMax.updateMapImage('', '');
      return;
    }
    if (mapCanvas) mapCanvas.updateMapImage(mapImageUrl, mapFallbackImageUrl);
    if (mapCanvasMax) mapCanvasMax.updateMapImage(mapImageUrl, mapFallbackImageUrl);
  }

  async function selectCampaignMap(index) {
    if (index === '') return;
    const res = await fetch('/api/campaign/' + campaignId + '/selected-map', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selectedMapIndex: parseInt(index) })
    });
    if (res.ok) {
      campaign = await res.json();
      applyCampaignMap(campaign);
      updateMapImages();
    }
  }

  function initMiniMap() {
    const box = document.getElementById('gmMapBox');
    if (!mapImageUrl) {
      box.innerHTML = '<div style="color:var(--dk-color-light-parchment);text-align:center;">Keine Karte hochgeladen</div>';
      return;
    }
    mapCanvas = createMapCanvas(box, {
      mapImageUrl,
      mapFallbackImageUrl,
      markers: mapMarkers,
      readOnly: false,
      isMaximized: false,
      players: players.map(p => ({ id: p.id, name: p.name })),
      onMarkerMove: (m) => {
        fetch('/api/campaign/' + campaignId + '/game/map-marker', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: m.id, x: m.x, y: m.y })
        });
      }
    });
  }

  function initMaxMap() {
    const box = document.getElementById('gmMaxMapBox');
    mapCanvasMax = createMapCanvas(box, {
      mapImageUrl,
      mapFallbackImageUrl,
      markers: mapMarkers,
      readOnly: false,
      isMaximized: true,
      players: players.map(p => ({ id: p.id, name: p.name })),
      onMarkerMove: (m) => {
        fetch('/api/campaign/' + campaignId + '/game/map-marker', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: m.id, x: m.x, y: m.y })
        });
        syncMapCanvases();
      }
    });
  }

  function openMaximized() {
    isMaximized = true;
    const overlay = document.getElementById('gmMapOverlay');
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    initMaxMap();
    renderMaxSidebar();
  }

  function closeMaximized() {
    isMaximized = false;
    const overlay = document.getElementById('gmMapOverlay');
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (mapCanvasMax) { mapCanvasMax.destroy(); mapCanvasMax = null; }
    // Refresh mini map
    if (mapCanvas) mapCanvas.updateMarkers(mapMarkers);
  }

  // Map toolbar events
  document.getElementById('gmMapPopout').addEventListener('click', openMaximized);
  document.getElementById('gmMapClose').addEventListener('click', closeMaximized);
  document.getElementById('gmTableView').addEventListener('click', () => {
    window.open('#/campaign/' + campaignId + '/table', '_blank');
  });
  ['gmMapSelect', 'gmMaxMapSelect'].forEach(selectId => {
    const select = document.getElementById(selectId);
    if (select) select.addEventListener('change', () => selectCampaignMap(select.value));
  });
  const onMapEscape = e => { if (e.key === 'Escape' && isMaximized) closeMaximized(); };
  document.addEventListener('keydown', onMapEscape);

  document.getElementById('gmMapZoomIn').addEventListener('click', () => { if (mapCanvas) mapCanvas.setZoom(Math.min(5, mapCanvas.getZoom() + 0.3)); });
  document.getElementById('gmMapZoomOut').addEventListener('click', () => { if (mapCanvas) mapCanvas.setZoom(Math.max(0.5, mapCanvas.getZoom() - 0.3)); });
  document.getElementById('gmMapReset').addEventListener('click', () => { if (mapCanvas) mapCanvas.resetView(); });

  // Undo function shared by mini + maximized toolbar
  async function doUndo() {
    console.log('[Undo] triggered');
    try {
      const res = await fetch('/api/campaign/' + campaignId + '/game/undo', { method: 'POST' });
      console.log('[Undo] status:', res.status);
      if (!res.ok) { alert('Nichts zum Rückgängig machen.'); return; }
      const d = await res.json();
      console.log('[Undo] markers:', d.allMarkers?.length);
      if (d.allMarkers) { mapMarkers = d.allMarkers; syncMapCanvases(); }
    } catch (e) { console.error('[Undo] error:', e); }
  }
  document.getElementById('gmUndoMini').addEventListener('click', doUndo);

  document.getElementById('gmMaxZoomIn').addEventListener('click', () => { if (mapCanvasMax) mapCanvasMax.setZoom(Math.min(5, mapCanvasMax.getZoom() + 0.3)); });
  document.getElementById('gmMaxZoomOut').addEventListener('click', () => { if (mapCanvasMax) mapCanvasMax.setZoom(Math.max(0.5, mapCanvasMax.getZoom() - 0.3)); });
  document.getElementById('gmMaxReset').addEventListener('click', () => { if (mapCanvasMax) mapCanvasMax.resetView(); });

  // Add marker buttons (maximized view only)
  const structureIcons = ['⌂', '▣', '⌂', '✚', '⌂', '◇', '⚔', '♜', '!', '✦', '♣', '△'];
  const questIcons = ['✦', '▤', '◇', '⌕', '⌁', '□', '◎', '⚑'];
  const checkpointIcons = ['⚑', '▣', '+', '◉', '⚡', '◌', '◇', '✧'];

  function showAddMarkerModal(type, defaultIcon, defaultIcons) {
    pendingMarkerType = type;
    pendingMarkerIcon = defaultIcon;
    document.getElementById('gmAddMarkerIcon').textContent = defaultIcon;
    document.getElementById('gmAddMarkerTitle').textContent =
      type === 'structure' ? 'Gebäude / Struktur platzieren' :
      type === 'quest' ? 'Quest-Marker platzieren' : 'Checkpoint platzieren';
    document.getElementById('gmMarkerName').value = '';
    // Build icon grid
    const grid = document.getElementById('gmMarkerIconGrid');
    grid.innerHTML = defaultIcons.map(ic => `<button class="marker-icon-btn${ic === defaultIcon ? ' selected' : ''}" data-icon="${ic}">${ic}</button>`).join('');
    grid.querySelectorAll('.marker-icon-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.marker-icon-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        pendingMarkerIcon = btn.dataset.icon;
        document.getElementById('gmAddMarkerIcon').textContent = btn.dataset.icon;
      });
    });
    document.getElementById('gmAddMarkerModal').style.display = 'flex';
  }

  document.getElementById('gmAddStructure').addEventListener('click', () => showAddMarkerModal('structure', '⌂', structureIcons));
  document.getElementById('gmAddQuest').addEventListener('click', () => showAddMarkerModal('quest', '⭐', questIcons));
  document.getElementById('gmAddCheckpoint').addEventListener('click', () => showAddMarkerModal('checkpoint', '⚑', checkpointIcons));

  document.getElementById('gmMarkerCancel').addEventListener('click', () => {
    document.getElementById('gmAddMarkerModal').style.display = 'none';
  });
  document.getElementById('gmAddMarkerModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
  });

  document.getElementById('gmMarkerSave').addEventListener('click', async () => {
    const name = document.getElementById('gmMarkerName').value.trim() || pendingMarkerType;
    document.getElementById('gmAddMarkerModal').style.display = 'none';
    // Place at center – SSE marker_add event will add it to mapMarkers
    await fetch('/api/campaign/' + campaignId + '/game/map-marker', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: pendingMarkerType, label: name, x: 0.5, y: 0.5, icon: pendingMarkerIcon })
    });
  });

  // Delete marker
  document.getElementById('gmDeleteMarker').addEventListener('click', async () => {
    if (!mapCanvasMax) return;
    const selected = mapCanvasMax.getSelectedIds();
    if (selected.length === 0) { alert('Bitte zuerst einen Marker auswählen (klicken).'); return; }
    for (const mid of selected) {
      await fetch('/api/campaign/' + campaignId + '/game/map-marker/' + mid, { method: 'DELETE' });
      mapMarkers = mapMarkers.filter(m => m.id !== mid);
    }
    mapCanvasMax.clearSelection();
    syncMapCanvases();
  });

  // Group markers — only player/player-group types allowed
  document.getElementById('gmGroupMarkers').addEventListener('click', async () => {
    if (!mapCanvasMax) return;
    const selected = mapCanvasMax.getSelectedIds();
    if (selected.length < 2) { alert('Mindestens 2 Marker auswählen zum Gruppieren.'); return; }
    const selectedMarkers = selected.map(id => mapMarkers.find(m => m.id === id)).filter(Boolean);
    const allPlayers = selectedMarkers.every(m => m.type === 'player' || m.type === 'player-group');
    if (!allPlayers) { alert('Nur Spieler-Marker können gruppiert werden.'); return; }
    const res = await fetch('/api/campaign/' + campaignId + '/game/map-group', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'group', markerIds: selected })
    });
    if (res.ok) {
      const data = await res.json();
      // Reload all markers
      await loadMapMarkers();
      mapCanvasMax.clearSelection();
    }
  });

  // Split group
  document.getElementById('gmSplitGroup').addEventListener('click', () => {
    if (!mapCanvasMax) return;
    const selected = mapCanvasMax.getSelectedIds();
    if (selected.length !== 1) { alert('Bitte genau eine Gruppe auswählen.'); return; }
    const marker = mapMarkers.find(m => m.id === selected[0]);
    if (!marker || marker.type !== 'player-group') { alert('Nur Spieler-Gruppen können aufgeteilt werden.'); return; }
    showSplitModal(marker);
  });

  function showSplitModal(groupMarker) {
    const pids = groupMarker.playerIds ? groupMarker.playerIds.split(',').map(s => s.trim()) : [];
    const list = document.getElementById('gmSplitPlayerList');
    list.innerHTML = pids.map(pid => {
      const p = players.find(pp => String(pp.id) === pid);
      const name = p ? p.name : 'Spieler ' + pid;
      return `<label class="split-player-item"><input type="checkbox" value="${pid}"> <span>${esc(name)}</span></label>`;
    }).join('');
    document.getElementById('gmSplitModal').style.display = 'flex';

    document.getElementById('gmSplitCancel').onclick = () => {
      document.getElementById('gmSplitModal').style.display = 'none';
    };
    document.getElementById('gmSplitModal').onclick = (e) => {
      if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
    };
    document.getElementById('gmSplitConfirm').onclick = async () => {
      const checked = [...list.querySelectorAll('input:checked')].map(cb => cb.value);
      if (checked.length === 0) { alert('Wähle mindestens einen Spieler zum Abspalten.'); return; }
      document.getElementById('gmSplitModal').style.display = 'none';
      await fetch('/api/campaign/' + campaignId + '/game/map-group', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'split', markerIds: [groupMarker.id], splitPlayerIds: checked })
      });
      await loadMapMarkers();
      if (mapCanvasMax) mapCanvasMax.clearSelection();
    };
  }

  // Undo (maximized toolbar)
  document.getElementById('gmUndoMax').addEventListener('click', doUndo);

  function renderMaxSidebar() {
    const markerList = document.getElementById('gmMaxMarkerList');
    const groupPanel = document.getElementById('gmMaxGroupPanel');
    if (!markerList || !groupPanel) return;

    // Marker list
    if (mapMarkers.length === 0) {
      markerList.innerHTML = '<div style="opacity:0.5;font-size:12px;padding:8px;">Keine Marker platziert.</div>';
    } else {
      markerList.innerHTML = mapMarkers.map(m => {
        const icon = m.icon || '+';
        let label = m.label || m.type;
        if (m.type === 'player-group' && m.playerIds) {
          const pids = m.playerIds.split(',');
          const names = pids.map(pid => {
            const p = players.find(pp => String(pp.id) === pid.trim());
            return p ? p.name : pid;
          });
          label = 'Gruppe: ' + names.join(', ');
        } else if (m.type === 'player' && m.playerIds) {
          const p = players.find(pp => String(pp.id) === m.playerIds.trim());
          if (p) label = p.name;
        }
        return `<div class="map-marker-item" data-mid="${m.id}">
          <span class="map-marker-icon">${icon}</span>
          <span class="map-marker-label">${esc(label)}</span>
          <span class="map-marker-type">${m.type}</span>
        </div>`;
      }).join('');
      // Click to select on canvas
      markerList.querySelectorAll('.map-marker-item').forEach(item => {
        item.addEventListener('click', () => {
          if (mapCanvasMax) mapCanvasMax.selectMarker(item.dataset.mid);
          item.classList.toggle('selected');
        });
      });
    }

    // Group panel: list player-group markers
    const groups = mapMarkers.filter(m => m.type === 'player-group');
    if (groups.length === 0) {
      groupPanel.innerHTML = '<div style="opacity:0.5;font-size:12px;padding:8px;">Keine Gruppen.</div>';
    } else {
      groupPanel.innerHTML = groups.map(g => {
        const pids = g.playerIds ? g.playerIds.split(',') : [];
        const names = pids.map(pid => {
          const p = players.find(pp => String(pp.id) === pid.trim());
          return p ? p.name : 'Spieler ' + pid;
        });
        return `<div class="map-group-item">
          <div class="map-group-title">♙ Gruppe (${pids.length} Spieler)</div>
          <div class="map-group-members">${names.map(n => '<span class="map-group-member">' + esc(n) + '</span>').join('')}</div>
        </div>`;
      }).join('');
    }
  }

  // ===== SSE =====
  function applyRecoverySnapshot(snapshot) {
    const nextPlayers = players.map(existing => ({
      ...existing,
      hp: snapshot.state.playerHp?.[existing.id] ?? existing.hp,
      maxHp: snapshot.state.playerMaxHp?.[existing.id] ?? existing.maxHp,
      active: snapshot.state.playerActive?.[existing.id] ?? existing.active
    }));
    const nextTurn = snapshot.state.currentTurnPlayerId;
    const nextIndex = nextTurn !== undefined && nextTurn !== null && nextTurn !== -1
      ? nextPlayers.findIndex(candidate => candidate.id === nextTurn)
      : -1;

    players = nextPlayers;
    currentIndex = nextIndex;
    mapMarkers = snapshot.markers;
    decisions = snapshot.decisions;
    campaign = snapshot.campaign;
    applyCampaignMap(campaign);

    renderPlayers();
    syncMapCanvases();
    renderDecisions();
    renderMapSelectors();
    updateMapImages();
  }

  function connectSSE() {
    eventSource = connectCampaignEvents(campaignId, {
      turn: d => {
      const idx = players.findIndex(p => p.id === d.playerId);
      if (idx >= 0) { currentIndex = idx; renderPlayers(); }
      },
      dice: d => {
      showBroadcastDiceRoll(d);
      },
      hp: d => {
      const p = players.find(x => x.id === d.playerId);
      if (p) { p.hp = d.currentHp; p.maxHp = d.maxHp; renderPlayers(); }
      },
      decision: d => {
      if (!decisions.find(x => x.id === d.id)) { decisions.push(d); renderDecisions(); }
      },
      vote: d => {
      const dec = decisions.find(x => x.id === d.decisionId);
      if (dec) { dec.yes = d.yes; dec.no = d.no; renderDecisions(); }
      },
      decision_resolved: d => {
      const dec = decisions.find(x => x.id === d.decisionId);
      if (dec) { dec.status = 'RESOLVED'; dec.yes = d.yes; dec.no = d.no; dec.decisionMade = d.decisionMade; renderDecisions(); }
      },
      marker_add: m => {
      if (!mapMarkers.find(x => x.id === m.id)) { mapMarkers.push(m); syncMapCanvases(); }
      },
      marker_move: d => {
      const m = mapMarkers.find(x => x.id === d.id);
      if (m) { m.x = d.x; m.y = d.y; syncMapCanvases(); }
      },
      marker_remove: d => {
      mapMarkers = mapMarkers.filter(m => m.id !== d.id);
      syncMapCanvases();
      },
      marker_group: d => {
      if (d.allMarkers) { mapMarkers = d.allMarkers; syncMapCanvases(); }
      },
      player_active: d => {
      const p = players.find(x => x.id === d.playerId);
      if (p) { p.active = d.active; renderPlayers(); }
      },
      undo: d => {
      if (d.allMarkers) { mapMarkers = d.allMarkers; syncMapCanvases(); }
      },
      campaign_updated: () => eventSource?.reconcile('campaign-updated'),
      roster_updated: () => loadPlayers(),
      state_reset: () => eventSource?.reconcile('state-reset')
    }, {
      loadSnapshot: () => loadGMRecoverySnapshot(campaignId, player.id),
      applySnapshot: applyRecoverySnapshot,
      onStateChange: state => liveStatus.setState(state)
    });
  }

  // ===== LOAD PLAYERS =====
  async function loadPlayers() {
    try {
      // First fetch existing game state to restore HP, turn, and active status
      let gameStateData = null;
      try {
        const stateRes = await fetch('/api/campaign/' + campaignId + '/game/state', { cache: 'no-store' });
        if (stateRes.ok) gameStateData = await stateRes.json();
      } catch (e) {}

      const existingHp = gameStateData?.playerHp || {};
      const existingMaxHp = gameStateData?.playerMaxHp || {};
      const existingActive = gameStateData?.playerActive || {};
      const existingTurn = gameStateData?.currentTurnPlayerId;

      const cpRes = await fetch('/api/campaign-player/' + campaignId); const cps = await cpRes.json();
      const loaded = [];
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
                maxHp = 10 + conMod + (lvl - 1) * (6 + conMod); if (maxHp < 1) maxHp = 1; hp = maxHp;
              }
            } catch (e) {}
          }

          // Restore from game state if available, otherwise use calculated defaults
          const pid = pd.id;
          const hasExisting = existingHp[String(pid)] !== undefined;
          const restoredHp = hasExisting ? existingHp[String(pid)] : hp;
          const restoredMaxHp = hasExisting ? existingMaxHp[String(pid)] : maxHp;
          const restoredActive = existingActive[String(pid)] !== undefined ? existingActive[String(pid)] : true;

          loaded.push({ id: pid, name: playerLoginName(pd), characterId: cp.characterId, hp: restoredHp, maxHp: restoredMaxHp, active: restoredActive });
        } catch (e) {}
      }
      players = loaded;

      // Only init HP for players that don't have existing state
      for (const p of players) {
        if (existingHp[String(p.id)] === undefined) {
          await fetch('/api/campaign/' + campaignId + '/game/init-hp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: p.id, hp: p.hp, maxHp: p.maxHp }) });
        }
      }

      // Restore only the authoritative turn. Initial live state intentionally has no turn.
      if (existingTurn !== undefined && existingTurn !== null && existingTurn !== -1) {
        const idx = players.findIndex(p => p.id === existingTurn);
        if (idx >= 0) currentIndex = idx;
      }
      renderPlayers();

      // Update player info in map canvases
      const playerList = players.map(p => ({ id: p.id, name: p.name }));
      if (mapCanvas) mapCanvas.setPlayers(playerList);
      if (mapCanvasMax) mapCanvasMax.setPlayers(playerList);

      // If no player markers exist yet, create a default group marker with all players
      if (players.length > 0 && mapMarkers.filter(m => m.type === 'player' || m.type === 'player-group').length === 0 && mapImageUrl) {
        const allPids = players.map(p => String(p.id)).join(',');
        // SSE marker_add event will add it to mapMarkers
        await fetch('/api/campaign/' + campaignId + '/game/map-marker', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'player-group', label: 'Gruppe', x: 0.5, y: 0.5, playerIds: allPids, icon: '♙' })
        });
      }
    } catch (e) { document.getElementById('gmPlayerList').innerHTML = '<div style="opacity:0.6">Failed to load players.</div>'; }
  }

  function renderPlayers() {
    const list = document.getElementById('gmPlayerList'); list.innerHTML = '';
    if (players.length === 0) { list.innerHTML = '<div style="opacity:0.6;padding:10px;">No players joined yet.</div>'; return; }
    players.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'player' + (i === currentIndex ? ' active' : '');
      const pct = p.maxHp > 0 ? Math.round((p.hp / p.maxHp) * 100) : 0;
      let hpColor = 'var(--accent-green)'; if (pct <= 50) hpColor = 'var(--gold)'; if (pct <= 25) hpColor = 'var(--danger)';
      div.innerHTML = `<div class="gm-player-head">
        <span class="gm-player-name">${esc(p.name)}</span>
        ${i === currentIndex ? '<span class="gm-turn-badge">Am Zug</span>' : ''}
        <button class="purple-btn" style="padding:6px 10px;font-size:12px;">${p.active ? 'Aussetzen' : 'Aktivieren'}</button>
      </div>
      <div style="margin-top:8px;font-size:13px;"><div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span>❤️</span><span style="color:${hpColor};font-weight:700;">${p.hp} / ${p.maxHp}</span>
        <div style="display:flex;gap:4px;margin-left:auto;">
          <button class="hp-btn-gm damage" data-i="${i}" data-d="-1">−</button>
          <button class="hp-btn-gm damage" data-i="${i}" data-d="-5">-5</button>
          <button class="hp-btn-gm heal" data-i="${i}" data-d="5">+5</button>
          <button class="hp-btn-gm heal" data-i="${i}" data-d="1">+</button>
        </div>
      </div></div>
      ${i === currentIndex ? '<div style="margin-top:6px;"><button class="purple-btn next-turn-btn" style="width:100%;">Zug beenden</button></div>' : ''}`;

      div.querySelectorAll('.hp-btn-gm').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.i); const delta = parseInt(btn.dataset.d);
          players[idx].hp = Math.max(0, Math.min(players[idx].maxHp, players[idx].hp + delta));
          renderPlayers();
          await fetch('/api/campaign/' + campaignId + '/game/hp', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: players[idx].id, delta }) });
        });
      });

      const toggleBtn = div.querySelector('.purple-btn:not(.next-turn-btn)');
      toggleBtn?.addEventListener('click', async (e) => {
        e.stopPropagation();
        p.active = !p.active;
        // Persist active state to backend
        fetch('/api/campaign/' + campaignId + '/game/player-active', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: p.id, active: p.active }) });
        if (players[currentIndex] && !players[currentIndex].active) nextTurn(); else renderPlayers();
      });

      const ntBtn = div.querySelector('.next-turn-btn');
      ntBtn?.addEventListener('click', (e) => { e.stopPropagation(); nextTurn(); });

      div.addEventListener('click', () => showCharModal(p));
      list.appendChild(div);
    });
  }

  async function nextTurn() {
    if (players.length === 0) return;
    const start = currentIndex;
    let nextIndex = -1;
    for (let offset = 1; offset <= players.length; offset++) {
      const candidate = (start + offset + players.length) % players.length;
      if (players[candidate].active) { nextIndex = candidate; break; }
    }
    currentIndex = nextIndex;
    renderPlayers();
    if (nextIndex < 0) return;
    const p = players[currentIndex];
    await fetch('/api/campaign/' + campaignId + '/game/turn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: p.id, playerName: p.name }) });
  }

  // Character Modal
  async function showCharModal(p) {
    const overlay = document.getElementById('gmCharOverlay');
    const content = document.getElementById('gmCharContent');
    if (!p.characterId) {
      content.innerHTML = '<h2>' + esc(p.name) + '</h2><div style="opacity:0.7;margin:16px 0;">No character submitted.</div><button class="close-btn" id="gmCharClose">Close</button>';
      overlay.classList.add('visible');
      document.getElementById('gmCharClose').onclick = () => overlay.classList.remove('visible');
      return;
    }
    content.innerHTML = '<div style="text-align:center;padding:30px;opacity:0.7;">Loading character...</div>';
    overlay.classList.add('visible');
    try {
      const r = await fetch('/api/character/' + p.characterId); const ch = await r.json();
      const abilIcons = { Strength: 'S', Dexterity: '⌁', Constitution: '▣', Intelligence: 'I', Wisdom: '◇', Charisma: '✦' };
      function gs(name) { const f = ch.abilityScores?.find(a => a.abilityName?.toLowerCase() === name.toLowerCase()); return f ? f.score : 10; }
      const statsHTML = Object.keys(abilIcons).map(name => {
        const s = gs(name); const m = calcMod(s);
        return '<div class="stat-box"><div class="stat-label">' + abilIcons[name] + ' ' + name.substring(0, 3).toUpperCase() + '</div><div class="stat-value">' + s + '</div><div class="stat-modifier">' + fmtMod(m) + '</div></div>';
      }).join('');
      content.innerHTML = '<h2>' + esc(ch.name || 'Unnamed') + '</h2><div class="char-meta">@ ' + esc(p.name) + '<br># Level ' + (ch.level || 1) + '<br>◇ ' + esc(ch.race || 'Unknown') + '<br>⚔ ' + esc(ch.characterClass?.name || 'No Class') + '<br>▤ ' + esc(ch.background?.name || 'No Background') + '</div><div style="font-weight:600;margin-bottom:8px;">Ability Scores</div><div class="stats-grid">' + statsHTML + '</div><div style="font-weight:600;margin-bottom:6px;margin-top:10px;">Background Story</div><div class="info-box">' + esc(ch.info || 'No story yet...') + '</div><button class="close-btn" id="gmCharClose">Close</button>';
    } catch (e) { content.innerHTML = '<h2>' + esc(p.name) + '</h2><div style="opacity:0.7;">Failed to load.</div><button class="close-btn" id="gmCharClose">Close</button>'; }
    document.getElementById('gmCharClose').onclick = () => overlay.classList.remove('visible');
  }
  document.getElementById('gmCharOverlay').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('visible'); });

  // Dice
  document.getElementById('gmDiceChips').addEventListener('click', e => {
    const chip = e.target.closest('.dice-chip'); if (!chip) return;
    document.querySelectorAll('#gmDiceChips .dice-chip').forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected'); selectedDiceSides = parseInt(chip.dataset.sides);
    document.getElementById('gmDiceLabel').textContent = 'D' + selectedDiceSides;
  });

  function showFb(msg, color) {
    const fb = document.getElementById('gmDiceFb'); fb.textContent = msg; fb.style.color = color; fb.style.opacity = '1';
    setTimeout(() => { fb.style.opacity = '0'; }, 3000);
  }

  function resolveEventPlayerName(event) {
    const id = Number(event?.playerId);
    if (Number.isFinite(id) && id > 0) {
      const p = players.find(x => x.id === id);
      if (p) return p.name;
    }
    return event?.playerName || 'Ein Spieler';
  }

  function showBroadcastDiceRoll(d) {
    if (!d) return;
    const eventPlayerName = resolveEventPlayerName(d);
    const resultEl = document.getElementById('gmDiceResult');
    const labelEl = document.getElementById('gmDiceLabel');
    if (labelEl) labelEl.textContent = String(d.diceType || '').toUpperCase();
    if (resultEl) {
      resultEl.textContent = d.result;
      resultEl.classList.remove('rolling');
      void resultEl.offsetWidth;
      resultEl.classList.add('rolling');
    }
    showFb(eventPlayerName + ' würfelt ' + (d.diceType || '') + ': ' + d.result, 'var(--accent-green)');

    const chat = document.getElementById('gmChat');
    if (chat) {
      const div = document.createElement('div');
      div.innerHTML = '◆ <strong>' + esc(eventPlayerName) + '</strong> würfelt ' + esc(d.diceType || '') + ': <strong>' + esc(String(d.result)) + '</strong>';
      div.style.color = 'var(--accent-purple)';
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }
  }

  document.getElementById('gmRollBtn').addEventListener('click', () => {
    const manIn = document.getElementById('gmManualInput');
    if (manIn.value.trim() !== '') { showFb('Manuelles Ergebnis aktiv', 'var(--gold)'); return; }
    const resultEl = document.getElementById('gmDiceResult');
    const rollBtn = document.getElementById('gmRollBtn');
    rollBtn.disabled = true;
    let ticks = 0;
    const iv = setInterval(() => {
      resultEl.textContent = Math.floor(Math.random() * selectedDiceSides) + 1; ticks++;
      if (ticks >= 12) {
        clearInterval(iv); const f = Math.floor(Math.random() * selectedDiceSides) + 1;
        resultEl.textContent = f; resultEl.classList.remove('rolling'); void resultEl.offsetWidth; resultEl.classList.add('rolling');
        rollBtn.disabled = false;
        if (f === selectedDiceSides && selectedDiceSides === 20) showFb('✦ Kritischer Treffer!', 'var(--accent-green)');
        else if (f === 1 && selectedDiceSides === 20) showFb('× Kritischer Fehlschlag!', 'var(--danger)');
        else showFb('◆ Gewürfelt: ' + f, 'var(--accent-green)');
        fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: null, playerName: dmLoginName, diceType: 'd' + selectedDiceSides, result: f }) });
      }
    }, 55);
  });

  document.getElementById('gmManualSet').addEventListener('click', () => {
    const manIn = document.getElementById('gmManualInput');
    const val = parseInt(manIn.value);
    if (isNaN(val) || val < 1 || val > selectedDiceSides) { showFb('Ungültig (1-' + selectedDiceSides + ')', 'var(--danger)'); return; }
    const r = document.getElementById('gmDiceResult');
    r.textContent = val; r.classList.remove('rolling'); void r.offsetWidth; r.classList.add('rolling');
    showFb('✓ Manuell: ' + val, 'var(--accent-green)'); manIn.value = '';
    document.getElementById('gmRollBtn').disabled = false;
    fetch('/api/campaign/' + campaignId + '/game/dice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: null, playerName: dmLoginName, diceType: 'd' + selectedDiceSides, result: val }) });
  });

  const manIn = document.getElementById('gmManualInput');
  manIn.addEventListener('input', () => { document.getElementById('gmRollBtn').disabled = manIn.value.trim() !== ''; });
  manIn.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('gmManualSet').click(); });

  // Decisions
  function updateCounter(inputId, counterId, max) {
    const len = document.getElementById(inputId).value.length;
    const c = document.getElementById(counterId);
    c.textContent = len + ' / ' + max;
    c.classList.remove('near-limit', 'at-limit');
    if (len >= max) c.classList.add('at-limit'); else if (len >= max * 0.8) c.classList.add('near-limit');
  }

  document.getElementById('gmNewDecBtn').addEventListener('click', () => {
    document.getElementById('gmDecTitle').value = ''; document.getElementById('gmDecText').value = '';
    updateCounter('gmDecTitle', 'gmTitleCnt', 60); updateCounter('gmDecText', 'gmTextCnt', 200);
    document.getElementById('gmDecModal').style.display = 'flex';
  });
  document.getElementById('gmDecCancel').addEventListener('click', () => { document.getElementById('gmDecModal').style.display = 'none'; });
  document.getElementById('gmDecModal').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.style.display = 'none'; });
  document.getElementById('gmDecTitle').addEventListener('input', () => updateCounter('gmDecTitle', 'gmTitleCnt', 60));
  document.getElementById('gmDecText').addEventListener('input', () => updateCounter('gmDecText', 'gmTextCnt', 200));

  document.getElementById('gmDecSave').addEventListener('click', async () => {
    const title = document.getElementById('gmDecTitle').value.trim();
    const text = document.getElementById('gmDecText').value.trim();
    if (!title || !text) return;
    document.getElementById('gmDecModal').style.display = 'none';
    await fetch('/api/campaign/' + campaignId + '/game/decision', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: esc(title), text: esc(text) }) });
  });

  window._gmVote = async function(did, type) {
    const d = decisions.find(x => x.id === did); if (!d || d.status === 'RESOLVED') return;
    await fetch('/api/campaign/' + campaignId + '/game/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decisionId: did, vote: type, playerName: dmLoginName }) });
  };

  function renderDecisions() {
    const c = document.getElementById('gmDecisionList');
    if (decisions.length === 0) {
      c.innerHTML = '<div class="decisions-empty"><div class="decisions-empty-icon">⚖️</div><div class="decisions-empty-text">Noch keine Entscheidungen.<br>Klicke <strong>+</strong>.</div></div>';
      return;
    }

    c.innerHTML = decisions.slice().reverse().map(d => {
      const total = (d.yes || 0) + (d.no || 0);
      const yP = total > 0 ? Math.round((d.yes / total) * 100) : 0;
      const nP = total > 0 ? 100 - yP : 0;
      const resolved = d.status === 'RESOLVED';

      const result = d.decisionMade || (d.yes >= d.no ? 'Ja' : 'Nein');
      let color = 'gray';
      if (d.yes > d.no) color = 'var(--accent-green)';
      else if (d.no > d.yes) color = '#ff8a80';

      return '<div class="decision-card" style="' +
          (resolved ? 'opacity:0.7;border-left:3px solid ' + color + ';' : '') +
          '">' +
          '<h4>' + esc(d.title || '') + '</h4>' +
          '<div class="decision-desc">' + esc(d.text || '') + '</div>' +

          (total > 0
                  ? '<div class="vote-bar-container">' +
                  '<div class="vote-bar-labels">' +
                  '<span class="vote-yes">+ ' + yP + '% (' + d.yes + ')</span>' +
                  '<span class="vote-no">− ' + nP + '% (' + d.no + ')</span>' +
                  '</div>' +
                  '<div class="vote-bar">' +
                  '<div class="vote-bar-yes" style="width:' + yP + '%"></div>' +
                  '<div class="vote-bar-no" style="width:' + nP + '%"></div>' +
                  '</div>' +
                  '</div>'
                  : '<div class="vote-bar-container">' +
                  '<div class="vote-bar-labels">' +
                  '<span class="vote-yes">+ 0% (0)</span>' +
                  '<span class="vote-no">− 0% (0)</span>' +
                  '</div>' +
                  '</div>'
          ) +

          (resolved
                  ? '<div style="text-align:center;padding:8px;font-weight:700;color:' + color + ';">Ergebnis: ' + esc(result) + '</div>'
                  : '<div style="text-align:center;padding:8px;font-weight:600;opacity:0.7;"></div>'
          ) +
          '</div>';
    }).join('');
  }

  // Chat
  document.getElementById('gmChatSend').addEventListener('click', () => {
    const input = document.getElementById('gmChatInput'); const msg = input.value.trim(); if (!msg) return;
    const chat = document.getElementById('gmChat'); const div = document.createElement('div');
    div.innerHTML = '<strong>DM:</strong> ' + esc(msg); chat.appendChild(div); chat.scrollTop = chat.scrollHeight; input.value = '';
  });
  document.getElementById('gmChatInput').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('gmChatSend').click(); });

  // Load decisions
  async function loadDecisions() {
    try { const r = await fetch('/api/campaign/' + campaignId + '/game/decisions'); if (r.ok) { decisions = await r.json(); renderDecisions(); } } catch (e) {}
  }

  // Init – load markers BEFORE players so the "create default group" check works
  renderMapSelectors();
  initMiniMap();
  await loadMapMarkers();
  await loadPlayers();
  await loadDecisions();
  connectSSE();

  return () => {
    workspace.destroy();
    document.removeEventListener('keydown', onMapEscape);
    destroyHeader();
    liveStatus.destroy();
    if (eventSource) { eventSource.close(); eventSource = null; }
    if (mapCanvas) { mapCanvas.destroy(); mapCanvas = null; }
    if (mapCanvasMax) { mapCanvasMax.destroy(); mapCanvasMax = null; }
    delete window._gmVote;
    document.body.style.overflow = '';
    document.body.classList.remove('phase7-workspace-page');
  };
}
