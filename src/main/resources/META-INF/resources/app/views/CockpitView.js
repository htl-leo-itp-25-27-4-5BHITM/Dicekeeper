/**
 * GM Cockpit View – management dashboard before game starts
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, getActiveCampaignMap, getCampaignMaps, initials, playerLoginName, resolveMapUrl, resolveOriginalImageUrl } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';
import { createMapCanvas } from '../components/mapCanvas.js';

export default async function CockpitView({ id }) {
  const player = requirePlayer();
  if (!player) return;
  const campaignId = id;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('campaign-management-page');

  app.innerHTML = renderHeader() + `
    <main class="cockpit-page" aria-label="Dungeon-Master-Cockpit">
      <div class="cockpit-layout" id="ckContent">
        <div class="ck-loading"><span class="loading-spinner"></span> Cockpit wird geladen…</div>
      </div>
    </main>
  `;
  initHeader();

  let campaign = null, campaignPlayers = [], playerNameMap = {};
  let ckMapCanvas = null;
  let activeMap = null;

  try {
    const cRes = await fetch('/api/campaign/' + campaignId + '?playerId=' + player.id, { cache: 'no-store' });
    campaign = await cRes.json();
    activeMap = getActiveCampaignMap(campaign);

    const cpRes = await fetch('/api/campaign-player/' + campaignId, { cache: 'no-store' });
    campaignPlayers = await cpRes.json();

    for (const cp of campaignPlayers) {
      try { const r = await fetch('/api/player/id/' + cp.playerId, { cache: 'no-store' }); if (r.ok) { const p = await r.json(); playerNameMap[cp.playerId] = playerLoginName(p, 'Player ' + cp.playerId); } } catch(e) {}
    }

    const content = document.getElementById('ckContent');
    const allApproved = campaignPlayers.filter(cp => cp.role === 'PLAYER').every(cp => cp.characterStatus === 'APPROVED');
    const playerCount = campaignPlayers.filter(cp => cp.role === 'PLAYER').length;
    const canStart = allApproved && playerCount > 0;

    content.innerHTML = `
      <section class="ck-hero dk-panel dk-panel--wood" aria-labelledby="ckTitle">
        <div class="ck-hero-bg"></div>
        <div class="ck-hero-content">
          <div class="ck-hero-top">
             <button type="button" class="ck-back-btn dk-button dk-button--ghost" id="ckBack"><img src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true"> Zurück</button>
            <div class="ck-hero-badges">
              <span class="ck-badge ck-badge-role"><img src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> Spielleiter</span>
              ${campaign.isPublic ? '<span class="ck-badge ck-badge-public"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Öffentlich</span>' : '<span class="ck-badge ck-badge-private"><img src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> Privat</span>'}
            </div>
          </div>
           <div class="ck-title-block"><img class="ck-title-icon" src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true"><div><h1 class="ck-title" id="ckTitle">${esc(campaign.name)}</h1><p class="ck-desc">${esc(campaign.description || 'Keine Beschreibung vorhanden.')}</p></div></div>
          <div class="ck-stats-row">
            <div class="ck-stat"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"><span class="ck-stat-value">Spieler ${playerCount} / ${campaign.maxPlayerCount ?? '∞'} <span class="ck-stat-status"><span class="ck-stat-divider" aria-hidden="true">|</span><img src="/assets/dicekeeper/icons/info.webp" alt="" aria-hidden="true"> ${canStart ? 'Bereit' : 'Offen'}</span></span></div>
          </div>
          <div class="ck-hero-actions">
             <button type="button" class="ck-btn ck-btn-edit dk-button dk-button--ghost" id="ckEdit"><img src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true"> Bearbeiten</button>
             <button type="button" class="ck-btn ck-btn-edit dk-button dk-button--ghost" id="ckTableView" title="Tischansicht in neuem Tab öffnen"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Tischansicht</button>
             <button type="button" class="ck-btn ck-btn-start dk-button dk-button--primary" id="ckStartGame" ${!canStart ? 'disabled' : ''}>
              <img class="ck-btn-icon" src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"> Kampagne starten
            </button>
          </div>
        </div>
      </section>

      <div class="ck-grid">
        <section class="ck-card dk-panel dk-panel--parchment ck-story-card" aria-labelledby="ckStoryHeading">
          <div class="ck-card-header">
            <img class="ck-card-icon" src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true">
            <h2 id="ckStoryHeading">Story & Hintergrund</h2>
          </div>
          <div class="ck-story-content">${esc(campaign.story || 'Noch keine Story hinterlegt. Bearbeite die Kampagne, um eine Geschichte hinzuzufügen.')}</div>
        </section>

        <section class="ck-card dk-panel dk-panel--parchment ck-players-card" aria-labelledby="ckPlayersHeading">
          <div class="ck-card-header">
            <img class="ck-card-icon" src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true">
            <h2 id="ckPlayersHeading">Spieler <span class="ck-player-count">${playerCount}</span></h2>
          </div>
          <div class="ck-player-list" id="ckPlayers"></div>
          ${!canStart && playerCount > 0 ? '<div class="ck-warning"><img src="/assets/dicekeeper/icons/info.webp" alt="" aria-hidden="true"> Alle Charaktere müssen genehmigt werden, bevor das Spiel gestartet werden kann.</div>' : ''}
          ${playerCount === 0 ? '<div class="ck-empty">Noch keine Spieler beigetreten. Teile den Kampagnenlink!</div>' : ''}
        </section>

        <section class="ck-card dk-panel dk-panel--parchment ck-map-card" aria-labelledby="ckMapHeading">
          <div class="ck-card-header">
            <img class="ck-card-icon" src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true">
            <h2 id="ckMapHeading">Karte</h2>
            <div class="ck-map-tools">
              <label class="dk-field" for="ckMapSelect"><span class="dk-field__label">Aktive Karte:</span><select id="ckMapSelect" class="dk-field__control">
                ${getCampaignMaps(campaign).map(m => `<option value="${m.index}" ${activeMap && activeMap.path === m.path ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
              </select></label>
              <button type="button" class="ck-map-btn dk-button dk-button--tertiary" id="ckMapZoomIn" title="Zoom +" aria-label="Karte vergrößern">+</button>
              <button type="button" class="ck-map-btn dk-button dk-button--tertiary" id="ckMapZoomOut" title="Zoom −" aria-label="Karte verkleinern">−</button>
              <button type="button" class="ck-map-btn dk-button dk-button--tertiary" id="ckMapReset" title="Reset" aria-label="Kartenansicht zurücksetzen">↺</button>
              <button type="button" class="ck-map-btn ck-map-add dk-button dk-button--primary" id="ckMapAddPoint" title="Punkt hinzufügen" aria-haspopup="dialog" aria-controls="ckAddPointModal"><span class="ck-map-add-icon" aria-hidden="true">＋</span><span class="ck-map-add-label">Punkt</span></button>
            </div>
          </div>
          <div class="ck-map-box" id="ckMapBox" data-map-surface="cockpit" aria-label="Interaktive DM-Karte">
            ${activeMap ? '' : '<div class="ck-empty" style="padding:40px;">Keine Karte hochgeladen. Bearbeite die Kampagne, um eine Karte hinzuzufügen.</div>'}
          </div>
          <div class="ck-map-marker-list" id="ckMarkerList"></div>
        </section>
      </div>
    </main>

      <div id="ckAddPointModal" class="modal" data-dialog-surface="parchment" role="dialog" aria-modal="true" aria-labelledby="ckAddPointTitle">
        <div class="modal-content decision-modal dk-dialog__surface">
          <div class="decision-modal-header"><img src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true"><h3 id="ckAddPointTitle">Punkt hinzufügen</h3></div>
          <label class="modal-label" for="ckPointType">Typ</label>
          <select id="ckPointType" style="width:100%;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.08);color:white;border:1px solid rgba(255,255,255,0.15);margin-bottom:12px;">
            <option value="structure">Gebäude</option>
            <option value="quest">Quest</option>
            <option value="checkpoint">Checkpoint</option>
          </select>
          <label class="modal-label" for="ckPointLabel">Name</label>
          <input type="text" id="ckPointLabel" placeholder="z.B. Taverne" maxlength="40" style="width:100%;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.08);color:white;border:1px solid rgba(255,255,255,0.15);margin-bottom:12px;">
          <div class="decision-modal-actions">
            <button type="button" class="modal-cancel-btn" id="ckPointCancel">Abbrechen</button>
            <button type="button" class="modal-save-btn" id="ckPointSave"><span aria-hidden="true">＋</span> Hinzufügen</button>
          </div>
        </div>
      </div>
    `;

    // Render players
    const playersList = document.getElementById('ckPlayers');
    [...campaignPlayers].sort((a, b) => (a.role === 'DM' ? -1 : 0) - (b.role === 'DM' ? -1 : 0)).forEach(cp => {
      const name = playerNameMap[cp.playerId] || 'Player ' + cp.playerId;
      const isDM = cp.role === 'DM';
      const isClickable = !isDM && (cp.characterStatus === 'PENDING' || cp.characterStatus === 'REJECTED');

      let statusHTML = '';
      if (!isDM) {
        const statusMap = {
          'PENDING': { cls: 'ck-status-pending', text: 'Ausstehend' },
          'APPROVED': { cls: 'ck-status-approved', text: 'Genehmigt' },
          'REJECTED': { cls: 'ck-status-rejected', text: 'Abgelehnt' },
        };
        const s = statusMap[cp.characterStatus] || { cls: 'ck-status-none', text: 'Kein Charakter' };
        statusHTML = `<span class="ck-char-status ${s.cls}">${s.text}</span>`;
      }

      const div = document.createElement('div');
      div.className = 'ck-player-item' + (isClickable ? ' clickable' : '');
      if (isClickable) {
        div.setAttribute('role', 'group');
        div.setAttribute('aria-label', name);
      }

      div.innerHTML = `
        <div class="ck-player-avatar${isDM ? ' dm' : ''}">${isDM ? 'DM' : initials(name)}</div>
        <div class="ck-player-info">
          <div class="ck-player-name">${esc(name)}</div>
          <div class="ck-player-role-line">
            <span class="ck-role-tag ${isDM ? 'dm' : 'player'}"><img src="/assets/dicekeeper/icons/${isDM ? 'shield' : 'user'}.webp" alt="" aria-hidden="true">${isDM ? 'Dungeon Master' : 'Spieler'}</span>
            ${statusHTML}
          </div>
        </div>
        ${!isDM ? `<button type="button" class="ck-kick-btn" data-pid="${cp.playerId}" title="Spieler entfernen" aria-label="${esc(name)} entfernen"><img src="/assets/dicekeeper/icons/delete.webp" alt="" aria-hidden="true"> Entfernen</button>` : ''}
      `;

      if (isClickable) {
        const reviewTrigger = div.querySelector('.ck-player-info');
        reviewTrigger.setAttribute('role', 'button');
        reviewTrigger.tabIndex = 0;
        reviewTrigger.setAttribute('aria-label', name + ' – Charakterreview öffnen');
        div.addEventListener('click', (e) => {
          if (e.target.closest('.ck-kick-btn')) return;
          navigate('/campaign/' + campaignId + '/review/' + cp.id);
        });
        reviewTrigger.addEventListener('click', () => navigate('/campaign/' + campaignId + '/review/' + cp.id));
        reviewTrigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('/campaign/' + campaignId + '/review/' + cp.id); }
        });
      }

      if (!isDM) {
        const kickBtn = div.querySelector('.ck-kick-btn');
        if (kickBtn) {
          kickBtn.onclick = async (e) => {
            e.stopPropagation();
            kickBtn.disabled = true;
            await fetch('/api/campaign-player/' + campaignId + '/leave/' + kickBtn.dataset.pid, { method: 'DELETE' });
            showToast('Spieler entfernt');
            navigate('/campaign/' + campaignId + '/cockpit');
          };
        }
      }

      playersList.appendChild(div);
    });

    document.getElementById('ckBack').addEventListener('click', () => navigate('/campaign/' + campaignId));
    document.getElementById('ckEdit').addEventListener('click', () => navigate('/campaign/' + campaignId));
    document.getElementById('ckTableView').addEventListener('click', () => {
      window.open('#/campaign/' + campaignId + '/table', '_blank');
    });
    const ckMapSelect = document.getElementById('ckMapSelect');
    if (ckMapSelect) {
      ckMapSelect.addEventListener('change', async () => {
        const res = await fetch('/api/campaign/' + campaignId + '/selected-map', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedMapIndex: parseInt(ckMapSelect.value) })
        });
        if (res.ok) {
          campaign = await res.json();
          activeMap = getActiveCampaignMap(campaign);
          if (ckMapCanvas && activeMap) {
            ckMapCanvas.updateMapImage(resolveMapUrl(activeMap.path, { variant: 'canvas' }), resolveOriginalImageUrl(activeMap.path));
          }
        }
      });
    }

    document.getElementById('ckStartGame').addEventListener('click', async () => {
      const btn = document.getElementById('ckStartGame');
      btn.disabled = true; btn.innerHTML = '<span class="loading-spinner" style="width:16px;height:16px;border-width:2px;margin-right:8px;"></span> Starte…';
      try {
        // Reset game state (clears fog exploration from any previous runs)
        await fetch('/api/campaign/' + campaignId + '/game/state', { method: 'DELETE' });
        await fetch('/api/campaign/' + campaignId, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ started: true }) });
        showToast('Kampagne gestartet!');
        navigate('/campaign/' + campaignId + '/gm');
      } catch (e) {
        showToast('Fehler beim Starten', 'error');
        btn.disabled = false; btn.innerHTML = '<img class="ck-btn-icon" src="/assets/dicekeeper/icons/dice-d20.webp" alt="" aria-hidden="true"> Kampagne starten';
      }
    });

    // ===== MAP EDITING IN COCKPIT =====
    let ckMapMarkers = [];

    async function loadCkMarkers() {
      try {
        const r = await fetch('/api/campaign/' + campaignId + '/game/map-markers', { cache: 'no-store' });
        if (r.ok) ckMapMarkers = await r.json();
      } catch (e) {}
    }

    function renderCkMarkerList() {
      const list = document.getElementById('ckMarkerList');
      if (!list) return;
      if (ckMapMarkers.length === 0) {
        list.innerHTML = '<div class="ck-empty" style="padding:8px;font-size:12px;">Keine Punkte auf der Karte</div>';
        return;
      }
      const typeIcons = {
        'player-group': '/assets/dicekeeper/icons/group.webp',
        player: '/assets/dicekeeper/icons/user.webp',
        structure: '/assets/dicekeeper/icons/home.webp',
        quest: '/assets/dicekeeper/icons/notes.webp',
        checkpoint: '/assets/dicekeeper/icons/achievement.webp'
      };
      list.innerHTML = ckMapMarkers.map(m => {
        const icon = typeIcons[m.type] || '/assets/dicekeeper/icons/info.webp';
        return `<div class="ck-marker-item">
          <span class="ck-marker-icon"><img src="${icon}" alt="" aria-hidden="true"></span>
          <span class="ck-marker-label">${esc(m.label || m.type)}</span>
          <button type="button" class="ck-marker-del" data-mid="${m.id}" title="Entfernen" aria-label="${esc(m.label || m.type)} entfernen">✕</button>
        </div>`;
      }).join('');
      list.querySelectorAll('.ck-marker-del').forEach(btn => {
        btn.addEventListener('click', async () => {
          await fetch('/api/campaign/' + campaignId + '/game/map-marker/' + btn.dataset.mid, { method: 'DELETE' });
          ckMapMarkers = ckMapMarkers.filter(m => m.id !== btn.dataset.mid);
          if (ckMapCanvas) ckMapCanvas.updateMarkers(ckMapMarkers);
          renderCkMarkerList();
          showToast('Punkt entfernt');
        });
      });
    }

    async function initCkMap() {
      if (!activeMap) return;
      await loadCkMarkers();
      const box = document.getElementById('ckMapBox');

      // Build player list for map
      const mapPlayers = campaignPlayers
        .filter(cp => cp.role === 'PLAYER')
        .map(cp => ({ id: cp.playerId, name: playerNameMap[cp.playerId] || 'Spieler ' + cp.playerId }));

      // If no player/player-group markers exist yet, auto-create a default group with all players
      if (mapPlayers.length > 0 && ckMapMarkers.filter(m => m.type === 'player' || m.type === 'player-group').length === 0) {
        const allPids = mapPlayers.map(p => String(p.id)).join(',');
        try {
          const res = await fetch('/api/campaign/' + campaignId + '/game/map-marker', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'player-group', label: 'Gruppe', x: 0.5, y: 0.5, playerIds: allPids, icon: '♙' })
          });
          if (res.ok) {
            const marker = await res.json();
            ckMapMarkers.push(marker);
          }
        } catch (e) {}
      }

      ckMapCanvas = createMapCanvas(box, {
        mapImageUrl: resolveMapUrl(activeMap.path, { variant: 'canvas' }),
        mapFallbackImageUrl: resolveOriginalImageUrl(activeMap.path),
        markers: ckMapMarkers,
        readOnly: false,
        isMaximized: false,
        players: mapPlayers,
        fogOfWar: false,
        gameStarted: false,
        onMarkerMove: async (m) => {
          await fetch('/api/campaign/' + campaignId + '/game/map-marker', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: m.id, x: m.x, y: m.y })
          });
        }
      });

      renderCkMarkerList();

      document.getElementById('ckMapZoomIn').addEventListener('click', () => { if (ckMapCanvas) ckMapCanvas.setZoom(Math.min(5, ckMapCanvas.getZoom() + 0.3)); });
      document.getElementById('ckMapZoomOut').addEventListener('click', () => { if (ckMapCanvas) ckMapCanvas.setZoom(Math.max(0.5, ckMapCanvas.getZoom() - 0.3)); });
      document.getElementById('ckMapReset').addEventListener('click', () => { if (ckMapCanvas) ckMapCanvas.resetView(); });
    }

    // Add point modal
    document.getElementById('ckMapAddPoint').addEventListener('click', () => {
      document.getElementById('ckAddPointModal').style.display = 'flex';
      document.getElementById('ckPointLabel').value = '';
    });
    document.getElementById('ckPointCancel').addEventListener('click', () => {
      document.getElementById('ckAddPointModal').style.display = 'none';
    });
    document.getElementById('ckPointSave').addEventListener('click', async () => {
      const type = document.getElementById('ckPointType').value;
      const label = document.getElementById('ckPointLabel').value.trim();
      if (!label) { showToast('Name ist erforderlich', 'error'); return; }
      const icons = { structure: '⌂', quest: '!', checkpoint: '⚑' };
      try {
        const res = await fetch('/api/campaign/' + campaignId + '/game/map-marker', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, label, x: 0.5, y: 0.5, icon: icons[type] || '+' })
        });
        if (res.ok) {
          const marker = await res.json();
          ckMapMarkers.push(marker);
          if (ckMapCanvas) ckMapCanvas.updateMarkers(ckMapMarkers);
          renderCkMarkerList();
          showToast('Punkt hinzugefügt');
        }
      } catch (e) { showToast('Fehler', 'error'); }
      document.getElementById('ckAddPointModal').style.display = 'none';
    });

    initCkMap();

  } catch (err) {
    document.getElementById('ckContent').innerHTML = '<div style="text-align:center;padding:60px;color:#f97373;">Fehler: ' + esc(err.message) + '</div>';
  }

  return () => { destroyHeader(); document.body.classList.remove('campaign-management-page'); if (ckMapCanvas) { ckMapCanvas.destroy(); ckMapCanvas = null; } };
}
