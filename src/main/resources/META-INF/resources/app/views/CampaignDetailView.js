/**
 * Campaign Detail View – shows DM/Player/Not-Joined views
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, getActiveCampaignMap, getCampaignMaps, initials, playerLoginName, renderMapPicture } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showMapCropModal } from '../components/mapCropModal.js';
import { showToast } from '../components/toast.js';
import { bindMaxPlayerCountValidation, readMaxPlayerCount } from '../services/campaignValidation.js';

const MAX_CAMPAIGN_MAPS = 5;

export default async function CampaignDetailView({ id }) {
  const player = requirePlayer();
  if (!player) return;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  app.innerHTML = renderHeader() + `
    <main class="campaign-detail-page" aria-labelledby="cdPageTitle">
      <div class="card dk-panel dk-panel--parchment" id="cdCard" style="max-width:960px;background:var(--dk-surface-page);background-image:var(--dk-asset-parchment);background-size:cover;color:var(--dk-text-primary);">
        <h1 id="cdPageTitle" class="dk-panel__title" style="position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;">Kampagnendetails</h1>
        <div id="cdStatus" class="dk-panel__status dk-status" role="status" aria-live="polite" hidden></div>
        <div id="cdContent" class="dk-loader dk-loader--page" role="status" aria-busy="true">Kampagne wird geladen ...</div>
      </div>
    </main>
  `;
  initHeader();

  let campaign = null;
  let campaignPlayers = [];
  let playerNameMap = {};
  let playerRole = null;
  let isPublic = true;
  let dmInitialState = null;

  const content = document.getElementById('cdContent');

  function setStatus(msg, isError = false) {
    const status = document.getElementById('cdStatus');
    if (status) {
      status.className = 'dk-panel__status dk-status ' + (isError ? 'dk-status--danger' : 'dk-status--success');
      status.textContent = msg || '';
      status.hidden = !msg;
    }
    showToast(msg, isError ? 'error' : 'success');
  }

  function renderLoadError(message) {
    content.innerHTML = `<div class="dk-status dk-status--danger" role="alert"><strong>${esc(message)}</strong><p>Bitte versuche es erneut oder kehre zur Kampagnenübersicht zurück.</p></div>`;
    content.setAttribute('aria-busy', 'false');
  }

  function showDeleteMapDialog(mapName = 'diese Karte') {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'dk-confirm-overlay';
      overlay.innerHTML = `
        <div class="dk-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="dkConfirmTitle" aria-describedby="dkConfirmCopy">
          <div class="dk-confirm-title" id="dkConfirmTitle">Karte löschen?</div>
          <div class="dk-confirm-copy" id="dkConfirmCopy">Soll ${esc(mapName)} wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.</div>
          <div class="dk-confirm-actions">
            <button class="btn btn-secondary dk-button dk-button--ghost" type="button" id="dkConfirmCancel">Abbrechen</button>
            <button class="btn btn-danger dk-button dk-button--danger" type="button" id="dkConfirmDelete">Löschen</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      const dialog = overlay.querySelector('.dk-confirm-dialog');
      const previouslyFocused = document.activeElement;
      const focusable = () => [...dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];

      const close = (confirmed) => {
        document.removeEventListener('keydown', onKeydown);
        overlay.remove();
        previouslyFocused?.focus?.();
        resolve(confirmed);
      };

      overlay.querySelector('#dkConfirmCancel').addEventListener('click', () => close(false));
      overlay.querySelector('#dkConfirmDelete').addEventListener('click', () => close(true));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close(false);
      });
      const onKeydown = (e) => {
        if (e.key === 'Escape') {
          close(false);
          return;
        }
        if (e.key !== 'Tab') return;
        const elements = focusable();
        if (elements.length === 0) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };
      document.addEventListener('keydown', onKeydown);
      overlay.querySelector('#dkConfirmCancel').focus();
    });
  }

  function getDMName() {
    const dm = campaignPlayers.find(cp => cp.role === 'DM');
    return dm ? (playerNameMap[dm.playerId] || `Player ${dm.playerId}`) : 'Unbekannt';
  }

  function renderPreviewMap(mapImagePath, imgId = '') {
    return renderMapPicture(mapImagePath, {
      variant: 'preview',
      alt: 'Kampagnenkarte',
      imgId,
      pictureStyle: 'display:block;width:100%;',
      imgStyle: 'width:100%;max-height:300px;object-fit:cover;border-radius:12px;display:block;'
    });
  }

  function renderMapManager() {
    const maps = getCampaignMaps(campaign);
    const active = getActiveCampaignMap(campaign);
    const isFull = maps.length >= MAX_CAMPAIGN_MAPS;
    const options = maps.map(m => `<option value="${m.index}" ${active && m.path === active.path ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
    const mapList = maps.length === 0
      ? '<div style="font-size:12px;opacity:0.65;margin-top:8px;">Noch keine Karte hochgeladen.</div>'
      : `<div style="display:flex;gap:8px;align-items:center;margin:8px 0;">
          <label class="dk-field" style="flex:1;"><span class="dk-field__label">Aktive Karte</span><select class="dk-field__control" id="cdMapSelect">${options}</select></label>
          <button class="btn btn-danger dk-button dk-button--danger" id="cdDeleteMap" type="button">Löschen</button>
        </div>`;
    const preview = active
      ? `<div class="map-section" style="margin-top:12px"><div id="cdMapMedia">${renderPreviewMap(active.path, 'cdMapImg')}</div></div>`
      : '<div class="map-section" style="display:none;margin-top:12px"><div id="cdMapMedia"></div></div>';
    return `
      <div class="form-group dk-field" id="cdMapManager"><span class="dk-field__label" id="cdMapLabel">Karten (${maps.length}/${MAX_CAMPAIGN_MAPS})</span>
        <div class="map-upload dk-panel dk-panel--plain ${isFull ? 'disabled' : ''}" id="cdMapUploadArea" role="button" tabindex="${isFull ? '-1' : '0'}" aria-disabled="${isFull}" aria-controls="cdMapFile" aria-labelledby="cdMapLabel cdMapUploadText" style="${isFull ? 'opacity:0.55;pointer-events:none;' : ''}">
          <span class="map-upload-icon" aria-hidden="true">+</span><span class="map-upload-text" id="cdMapUploadText">${isFull ? 'Maximal 5 Karten erreicht' : 'Karten hochladen'}</span>
          <input type="file" id="cdMapFile" accept=".jpg,.png,.svg" multiple ${isFull ? 'disabled' : ''} style="display:none;" />
        </div>
        ${mapList}
        ${preview}
      </div>`;
  }

  function refreshMapManager() {
    const manager = document.getElementById('cdMapManager');
    if (!manager) return;
    manager.outerHTML = renderMapManager();
    bindMapManagerEvents();
    updateDmDirtyState();
  }

  function getMapSignature() {
    return getCampaignMaps(campaign).map(m => m.path).join('|') + '::' + (campaign?.selectedMapIndex || 0);
  }

  function getDmCurrentState() {
    return {
      name: document.getElementById('cdTitle')?.value.trim() || '',
      description: document.getElementById('cdDesc')?.value.trim() || '',
      story: document.getElementById('cdStory')?.value.trim() || '',
      isPublic,
      maxPlayerCount: document.getElementById('cdMaxPlayers')
        ? readMaxPlayerCount(document.getElementById('cdMaxPlayers')).value
        : null,
      maps: getMapSignature()
    };
  }

  function snapshotDmState() {
    dmInitialState = getDmCurrentState();
  }

  function updateDmDirtyState() {
    const btn = document.getElementById('cdUpdate');
    if (!btn || !dmInitialState) return;
    const current = getDmCurrentState();
    const isDirty = Object.keys(dmInitialState).some(key => current[key] !== dmInitialState[key]);
    btn.disabled = !isDirty;
    btn.classList.toggle('is-idle', !isDirty);
  }

  async function uploadMapFile(file, croppedBlob = null) {
    const fd = new FormData();
    fd.append('file', croppedBlob || file, croppedBlob ? 'map-cropped.png' : file.name);
    const uploadRes = await fetch('/api/campaign/' + id + '/upload-map', { method: 'POST', body: fd });
    if (!uploadRes.ok) throw new Error(await uploadRes.text() || 'Map upload failed');
    return uploadRes.json();
  }

  function bindMapManagerEvents() {
    const mapSelect = document.getElementById('cdMapSelect');
    if (mapSelect) {
      mapSelect.addEventListener('change', async () => {
        try {
          const res = await fetch('/api/campaign/' + id + '/selected-map', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ selectedMapIndex: parseInt(mapSelect.value) })
          });
          if (!res.ok) throw new Error(await res.text() || 'Aktive Karte konnte nicht geändert werden');
          campaign = await res.json();
          refreshMapManager();
        } catch (err) {
          setStatus('Fehler: ' + (err.message || 'Aktive Karte konnte nicht geändert werden'), true);
        }
      });
    }

    const deleteMapBtn = document.getElementById('cdDeleteMap');
    if (deleteMapBtn) {
      deleteMapBtn.addEventListener('click', async () => {
        const selectedIndex = parseInt(document.getElementById('cdMapSelect').value);
        const selectedMap = getCampaignMaps(campaign).find(m => m.index === selectedIndex);
        if (!await showDeleteMapDialog(selectedMap?.name || 'diese Karte')) return;
        deleteMapBtn.disabled = true;
        try {
          const res = await fetch('/api/campaign/' + id + '/maps/' + selectedIndex, { method: 'DELETE' });
          if (!res.ok) throw new Error(await res.text() || 'Karte konnte nicht gelöscht werden');
          campaign = await res.json();
          refreshMapManager();
        } catch (err) {
          deleteMapBtn.disabled = false;
          setStatus('Fehler: ' + (err.message || 'Karte konnte nicht gelöscht werden'), true);
        }
      });
    }

    const uploadArea = document.getElementById('cdMapUploadArea');
    const fileInput = document.getElementById('cdMapFile');
    if (!uploadArea || !fileInput) return;

    uploadArea.addEventListener('click', () => {
      if (fileInput.disabled || getCampaignMaps(campaign).length >= MAX_CAMPAIGN_MAPS) {
        setStatus('Maximal 5 Karten pro Kampagne', true);
        return;
      }
      fileInput.click();
    });
    uploadArea.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (fileInput.disabled) return;
        uploadArea.click();
      }
    });

    fileInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      if (getCampaignMaps(campaign).length + files.length > MAX_CAMPAIGN_MAPS) {
        setStatus('Maximal 5 Karten pro Kampagne', true);
        e.target.value = '';
        refreshMapManager();
        return;
      }

      for (let i = 0; i < files.length; i++) {
        try {
          const croppedBlob = i === 0 ? await showMapCropModal(files[i]) : null;
          campaign = await uploadMapFile(files[i], croppedBlob);
          refreshMapManager();
        } catch (err) {
          setStatus('Fehler: ' + (err.message || 'Karten-Upload fehlgeschlagen'), true);
        }
      }
      e.target.value = '';
    });
  }

  function renderPlayersCompact() {
    if (campaignPlayers.length === 0) return '<span class="empty-players">Noch keine Spieler beigetreten</span>';
    return campaignPlayers.map(cp => {
      const name = playerNameMap[cp.playerId] || `Player ${cp.playerId}`;
      const roleClass = cp.role === 'DM' ? 'role-dm' : 'role-player';
      return `<div class="player-compact">
        <span class="player-avatar">${initials(name)}</span>
        <span>${esc(name)}</span>
        <span class="player-role ${roleClass}">${cp.role}</span>
      </div>`;
    }).join('');
  }

  // --- Not Joined View ---
  function renderNotJoinedView() {
    content.innerHTML = `
      <section class="preview dk-panel dk-panel--chapter" aria-labelledby="cdCampaignTitle">
        <h2 class="preview-title" id="cdCampaignTitle">${esc(campaign.name)}</h2>
        ${campaign.isPublic ? '<span class="badge-public dk-badge dk-badge--success">Public</span>' : ''}
        <div class="preview-desc">${esc(campaign.description || 'Keine Beschreibung')}</div>
        <div class="preview-divider"></div>
        <div class="preview-info">
          <div class="preview-info-item"><strong>DM:</strong> <span>${esc(getDMName())}</span></div>
          <div class="preview-info-item"><strong>Spieler:</strong> <span>${campaignPlayers.filter(cp => cp.role === 'PLAYER').length}</span></div>
          <div class="preview-info-item"><strong>Max:</strong> <span>${campaign.maxPlayerCount ?? 'Unbegrenzt'}</span></div>
        </div>
        <div class="preview-divider"></div>
        <div class="players-title">Beigetretene Spieler</div>
        <div class="players-horizontal">${renderPlayersCompact()}</div>
      </section>
      <div class="footer dk-panel__actions">
        <button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="cdBack">Zurück</button>
        <button type="button" class="btn btn-success dk-button dk-button--success" id="cdJoin">Beitreten</button>
      </div>
    `;
    document.getElementById('cdBack').onclick = () => navigate('/campaigns');
    document.getElementById('cdJoin').onclick = async () => {
      const btn = document.getElementById('cdJoin');
      btn.disabled = true; btn.textContent = 'Beitreten...';
      try {
        const res = await fetch('/api/campaign-player/' + id + '/join', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: player.id })
        });
        if (!res.ok) { setStatus(await res.text() || 'Fehler', true); btn.disabled = false; btn.textContent = 'Beitreten'; return; }
        setStatus('Beigetreten!');
        setTimeout(() => navigate('/campaign/' + id + '/select-character'), 1000);
      } catch (err) { setStatus('Fehler: ' + err.message, true); btn.disabled = false; btn.textContent = 'Beitreten'; }
    };
  }

  // --- Player View ---
  function renderPlayerView() {
    content.innerHTML = `
      <section class="preview dk-panel dk-panel--chapter" aria-labelledby="cdCampaignTitle">
        <h2 class="preview-title" id="cdCampaignTitle">${esc(campaign.name)}</h2>
        ${campaign.isPublic ? '<span class="badge-public dk-badge dk-badge--success">Public</span>' : ''}
        <div class="your-role">Deine Rolle: <span class="player-role role-player">PLAYER</span></div>
        <div class="preview-desc" style="margin-top:12px">${esc(campaign.description || 'Keine Beschreibung')}</div>
        <div class="preview-divider"></div>
        <div class="preview-info">
          <div class="preview-info-item"><strong>DM:</strong> <span>${esc(getDMName())}</span></div>
          <div class="preview-info-item"><strong>Spieler:</strong> <span>${campaignPlayers.filter(cp => cp.role === 'PLAYER').length}</span></div>
          <div class="preview-info-item"><strong>Max:</strong> <span>${campaign.maxPlayerCount ?? 'Unbegrenzt'}</span></div>
        </div>
        <div class="preview-divider"></div>
        <div class="players-title">Beigetretene Spieler</div>
        <div class="players-horizontal">${renderPlayersCompact()}</div>
        ${getActiveCampaignMap(campaign) ? `<div class="map-section" style="margin-top:16px"><div class="players-title" style="margin-bottom:10px">Kampagnenkarte</div>${renderPreviewMap(getActiveCampaignMap(campaign).path)}</div>` : ''}
      </section>
      <div class="footer dk-panel__actions">
        <button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="cdBack">Abbrechen</button>
        <button type="button" class="btn btn-danger dk-button dk-button--danger" id="cdLeave">Verlassen</button>
      </div>
    `;
    document.getElementById('cdBack').onclick = () => navigate('/campaigns');
    document.getElementById('cdLeave').onclick = async () => {
      const btn = document.getElementById('cdLeave');
      btn.disabled = true;
      try {
        const res = await fetch('/api/campaign-player/' + id + '/leave/' + player.id, { method: 'DELETE' });
        if (!res.ok) throw new Error(await res.text() || 'Kampagne konnte nicht verlassen werden');
        setStatus('Kampagne verlassen');
        setTimeout(() => navigate('/campaigns'), 1500);
      } catch (err) {
        setStatus('Fehler: ' + (err.message || 'Kampagne konnte nicht verlassen werden'), true);
        btn.disabled = false;
      }
    };
  }

  // --- DM View ---
  function renderDMView() {
    content.innerHTML = `
      <div class="your-role dk-badge dk-badge--role" style="margin-bottom:16px;">Deine Rolle: <span class="player-role role-dm">DM</span></div>
      <div class="form-group dk-field"><label class="dk-field__label" for="cdTitle">Titel</label><input class="dk-field__control" type="text" id="cdTitle" value="${esc(campaign.name || '')}" /></div>
      <div class="form-group dk-field"><label class="dk-field__label" for="cdDesc">Beschreibung</label><textarea class="dk-field__control" id="cdDesc">${esc(campaign.description || '')}</textarea></div>
      <div class="form-group dk-field"><label class="dk-field__label" for="cdStory">Story (nur für dich)</label><textarea class="dk-field__control story" id="cdStory" maxlength="5000">${esc(campaign.story || '')}</textarea><div class="dk-field__help">🔒 Nur für den DM sichtbar</div></div>
      <div class="form-group dk-field"><label class="dk-field__label" for="cdMaxPlayers">Max. Spieler</label><input class="dk-field__control" type="number" id="cdMaxPlayers" min="1" step="1" value="${campaign.maxPlayerCount ?? ''}" aria-describedby="cdMaxPlayersError" style="max-width:180px;" /><div id="cdMaxPlayersError" class="dk-field__error" role="alert" style="display:none;"></div></div>
      <div class="switch-wrapper">
        <span class="switch-label-text">Sichtbarkeit</span>
        <div class="switch ${campaign.isPublic ? 'public' : 'private'}" id="cdSwitch" role="switch" tabindex="0" aria-checked="${Boolean(campaign.isPublic)}" aria-label="Kampagnensichtbarkeit">
          <div class="switch-thumb"></div>
          <div class="switch-option option-public">Public</div>
          <div class="switch-option option-private">Private</div>
        </div>
      </div>
      ${renderMapManager()}
      <div class="players-section"><div class="players-title">Beigetretene Spieler</div><div class="players" id="cdPlayersList"></div></div>
      <div class="footer">
        <button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="cdCancel">Abbrechen</button>
        <button type="button" class="btn btn-danger dk-button dk-button--danger" id="cdDelete">Löschen</button>
        <button type="button" class="btn btn-primary dk-button dk-button--secondary" id="cdCockpit">🎮 Cockpit</button>
        <button type="button" class="btn btn-primary dk-button dk-button--primary" id="cdUpdate">Aktualisieren</button>
      </div>
    `;

    isPublic = campaign.isPublic || false;
    const switchEl = document.getElementById('cdSwitch');
    switchEl.onclick = () => {
      isPublic = !isPublic;
      switchEl.classList.toggle('public', isPublic);
      switchEl.classList.toggle('private', !isPublic);
      switchEl.setAttribute('aria-checked', String(isPublic));
      updateDmDirtyState();
    };
    switchEl.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        switchEl.click();
      }
    });

    bindMapManagerEvents();
    const maxPlayersInput = document.getElementById('cdMaxPlayers');
    const validateMaxPlayers = bindMaxPlayerCountValidation(
      maxPlayersInput,
      document.getElementById('cdMaxPlayersError'),
      updateDmDirtyState
    );

    // Render players for DM
    const playersList = document.getElementById('cdPlayersList');
    campaignPlayers.forEach(cp => {
      const name = playerNameMap[cp.playerId] || `Player ${cp.playerId}`;
      const div = document.createElement('div');
      div.className = 'player' + (cp.role !== 'DM' && (cp.characterStatus === 'PENDING' || cp.characterStatus === 'REJECTED') ? ' clickable' : '');
      const roleClass = cp.role === 'DM' ? 'role-dm' : 'role-player';

      let statusBadge = '';
      if (cp.role !== 'DM') {
        if (cp.characterStatus === 'PENDING') statusBadge = '<span class="character-status dk-badge dk-badge--warning status-pending">⏳ Ausstehend</span>';
        else if (cp.characterStatus === 'APPROVED') statusBadge = '<span class="character-status dk-badge dk-badge--success status-approved">✓ Freigegeben</span>';
        else if (cp.characterStatus === 'REJECTED') statusBadge = '<span class="character-status dk-badge dk-badge--danger status-rejected">✗ Änderungen nötig</span>';
        else statusBadge = '<span class="character-status dk-badge dk-badge--neutral status-none">Kein Charakter</span>';
      }

      div.innerHTML = `
        <div class="player-left">
          <span class="player-avatar">${initials(name)}</span>
          <span class="player-name">${esc(name)}</span>
          ${statusBadge}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="player-role ${roleClass}">${cp.role}</span>
          ${cp.role !== 'DM' ? `<button type="button" class="kick-btn dk-button dk-button--danger" data-pid="${cp.playerId}">Entfernen</button>` : ''}
        </div>
      `;

      const reviewable = cp.role !== 'DM' && (cp.characterStatus === 'PENDING' || cp.characterStatus === 'REJECTED');
      if (reviewable) {
        div.setAttribute('role', 'button');
        div.tabIndex = 0;
        div.setAttribute('aria-label', `${name}: Charakterprüfung öffnen`);
        div.addEventListener('click', (e) => {
          if (e.target.closest('.kick-btn')) return;
          navigate('/campaign/' + id + '/review/' + cp.id);
        });
        div.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          if (e.target.closest('.kick-btn')) return;
          e.preventDefault();
          navigate('/campaign/' + id + '/review/' + cp.id);
        });
      }

      if (cp.role !== 'DM') {
        const kickBtn = div.querySelector('.kick-btn');
        if (kickBtn) {
          kickBtn.onclick = async (e) => {
            e.stopPropagation();
            kickBtn.disabled = true;
            try {
              const res = await fetch('/api/campaign-player/' + id + '/leave/' + kickBtn.dataset.pid, { method: 'DELETE' });
              if (!res.ok) throw new Error(await res.text() || 'Spieler konnte nicht entfernt werden');
              setStatus('Spieler entfernt');
              loadCampaignData();
            } catch (err) {
              setStatus('Fehler: ' + (err.message || 'Spieler konnte nicht entfernt werden'), true);
              kickBtn.disabled = false;
            }
          };
        }
      }

      playersList.appendChild(div);
    });

    document.getElementById('cdCancel').onclick = () => navigate('/campaigns');
    document.getElementById('cdCockpit').onclick = () => navigate('/campaign/' + id + '/cockpit');
    ['cdTitle', 'cdDesc', 'cdStory', 'cdMaxPlayers'].forEach(inputId => {
      document.getElementById(inputId).addEventListener('input', updateDmDirtyState);
    });
    snapshotDmState();
    updateDmDirtyState();

    document.getElementById('cdUpdate').onclick = async () => {
      const btn = document.getElementById('cdUpdate');
      if (btn.disabled) return;
      const maxPlayers = validateMaxPlayers();
      if (!maxPlayers.valid) {
        setStatus(maxPlayers.message, true);
        maxPlayersInput.focus();
        return;
      }
      btn.disabled = true; btn.textContent = 'Aktualisiere...';
      try {
        const payload = {
          name: document.getElementById('cdTitle').value.trim(),
          description: document.getElementById('cdDesc').value.trim(),
          story: document.getElementById('cdStory').value.trim(),
          isPublic,
          maxPlayerCount: maxPlayers.value
        };
        const res = await fetch('/api/campaign/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || 'Update failed');
        }
        campaign = await res.json();
        setStatus('Kampagne aktualisiert');
        btn.disabled = false; btn.textContent = 'Aktualisieren';
        renderDMView();
      } catch (err) { setStatus('Fehler: ' + err.message, true); btn.disabled = false; btn.textContent = 'Aktualisieren'; }
    };

    document.getElementById('cdDelete').onclick = async () => {
      if (!confirm('Kampagne wirklich löschen?')) return;
      const btn = document.getElementById('cdDelete');
      btn.disabled = true;
      try {
        const res = await fetch('/api/campaign/' + id, { method: 'DELETE' });
        if (!res.ok) throw new Error(await res.text() || 'Kampagne konnte nicht gelöscht werden');
        setStatus('Gelöscht');
        setTimeout(() => navigate('/campaigns'), 1500);
      } catch (err) {
        setStatus('Löschen fehlgeschlagen: ' + (err.message || ''), true);
        btn.disabled = false;
      }
    };
  }

  async function loadCampaignData() {
    try {
      const campRes = await fetch('/api/campaign/' + id + '?playerId=' + player.id, { cache: 'no-store' });
      if (!campRes.ok) {
        renderLoadError('Kampagne nicht gefunden');
        setStatus('Kampagne nicht gefunden', true);
        return;
      }
      campaign = await campRes.json();

      const cpRes = await fetch('/api/campaign-player/' + id, { cache: 'no-store' });
      if (cpRes.ok) campaignPlayers = await cpRes.json();

      for (const cp of campaignPlayers) {
        try {
          const pRes = await fetch('/api/player/id/' + cp.playerId, { cache: 'no-store' });
          if (pRes.ok) { const p = await pRes.json(); playerNameMap[cp.playerId] = playerLoginName(p, `Player ${cp.playerId}`); }
        } catch (e) { playerNameMap[cp.playerId] = `Player ${cp.playerId}`; }
      }

      const roleRes = await fetch('/api/campaign-player/' + id + '/' + player.id + '/role', { cache: 'no-store' });
      let myCP = null;
      if (roleRes.ok) { myCP = await roleRes.json(); playerRole = myCP.role; }

      // Redirect to game UIs if campaign is started
      if (campaign.started) {
        if (playerRole === 'DM') { navigate('/campaign/' + id + '/gm'); return; }
        if (playerRole === 'PLAYER' && myCP && myCP.characterStatus === 'APPROVED') { navigate('/campaign/' + id + '/play'); return; }
      }

      if (playerRole === 'DM') renderDMView();
      else if (playerRole === 'PLAYER') renderPlayerView();
      else renderNotJoinedView();
      content.setAttribute('aria-busy', 'false');
    } catch (err) {
      renderLoadError('Fehler: ' + (err.message || 'Kampagne konnte nicht geladen werden'));
      setStatus('Fehler: ' + (err.message || 'Kampagne konnte nicht geladen werden'), true);
    }
  }

  loadCampaignData();

  return () => { destroyHeader(); };
}
