/**
 * Campaign Create/Edit View
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';
import { showMapCropModal } from '../components/mapCropModal.js';
import { esc, getActiveCampaignMap, getCampaignMaps, renderMapPicture } from '../services/utils.js';
import { bindMaxPlayerCountValidation, readMaxPlayerCount } from '../services/campaignValidation.js';
import { blobToDataUrl, clearSessionDraft, dataUrlToBlob, readSessionDraft, writeSessionDraft } from '../services/sessionDraft.js';

const MAX_CAMPAIGN_MAPS = 5;

function renderPreviewMap(mapImagePath) {
  return renderMapPicture(mapImagePath, {
    variant: 'preview',
    alt: 'Kampagnenkarte',
    imgId: 'ccMapImage',
    pictureStyle: 'display:block;width:100%;',
    imgStyle: 'max-width:100%;max-height:200px;border-radius:8px;display:block;'
  });
}

export default async function CampaignCreateView({ id }) {
  const player = requirePlayer();
  if (!player) return;

  const isEdit = id && id !== 'new';
  const draftKey = 'dicekeeper:campaign-create:draft';
  const app = document.getElementById('app');
  document.body.classList.add('has-header');

  app.innerHTML = renderHeader() + `
    <main class="campaign-create-page" aria-labelledby="ccPageTitle">
      <div class="card campaign-create-card dk-panel dk-panel--parchment dk-panel--framed dk-frame">
        <span class="dk-frame__corner dk-frame__corner--top-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--top-right" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-right" aria-hidden="true"></span>
        <span class="dk-frame__edge dk-frame__edge--top" aria-hidden="true"></span>
        <span class="dk-frame__edge dk-frame__edge--bottom" aria-hidden="true"></span>
        <span class="dk-frame__edge dk-frame__edge--left" aria-hidden="true"></span>
        <span class="dk-frame__edge dk-frame__edge--right" aria-hidden="true"></span>
        <header class="card-header dk-panel__header campaign-create-header">
          <div class="campaign-create-title-row">
            <img class="campaign-create-title-icon" src="/assets/dicekeeper/decorations/book-stack.webp" alt="" aria-hidden="true">
            <div>
              <h1 class="card-title dk-panel__title" id="ccPageTitle">${isEdit ? 'Kampagne bearbeiten' : 'Kampagne erstellen'}</h1>
              <p class="card-subtitle dk-panel__subtitle">Deine nächste Chronik beginnt mit einem klaren Kapitel.</p>
            </div>
          </div>
          <div class="dk-divider dk-divider--ornate campaign-create-divider" aria-hidden="true"></div>
        </header>
        <div class="campaign-create-form">
        <div class="form-row campaign-create-primary-fields">
          <div class="form-group dk-field">
            <label class="dk-field__label" for="ccName">Titel</label>
            <input class="dk-field__control" type="text" id="ccName" placeholder="Titel der Kampagne" />
          </div>
          <div class="form-group dk-field campaign-create-max-field">
            <label class="dk-field__label" for="ccMaxPlayers">Maximale Spieleranzahl</label>
            <input class="dk-field__control" type="number" id="ccMaxPlayers" min="1" step="1" value="4" aria-describedby="ccMaxPlayersError" />
            <div id="ccMaxPlayersError" class="dk-field__error" role="alert" style="display:none;"></div>
          </div>
        </div>
        <div class="form-group dk-field">
          <label class="dk-field__label" for="ccStory">Beschreibung</label>
          <textarea class="dk-field__control" id="ccStory" maxlength="1000" placeholder="Kurze Beschreibung deiner Kampagne..."></textarea>
          <div class="char-info dk-field__help" id="ccDescChars">Zeichen: 1000</div>
        </div>
        <div class="form-group story-group campaign-create-private-story dk-field">
          <label class="dk-field__label" for="ccDmStory"><img class="campaign-create-lock" src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> Story (nur für dich sichtbar)</label>
          <textarea class="dk-field__control" id="ccDmStory" maxlength="5000" placeholder="Deine private Storyline, Notizen, Plot-Punkte..."></textarea>
          <div class="char-info dk-field__help campaign-create-private-note"><img class="campaign-create-lock" src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> Vertrauliche Notizen – nur für den Dungeon Master sichtbar.</div>
        </div>
        <div class="dk-field campaign-create-map-field">
          <span class="dk-field__label" id="ccMapLabel">Kartenbuch</span>
          <div class="image-upload campaign-create-map-upload dk-panel dk-panel--plain" id="ccMapUpload" role="button" tabindex="0" aria-controls="ccMapFile" aria-labelledby="ccMapLabel ccMapUploadText">
            <img class="campaign-create-map-icon" src="/assets/dicekeeper/icons/map.webp" alt="" aria-hidden="true">
            <span class="campaign-create-upload-copy">
              <span class="image-upload-text-main" id="ccMapUploadText">Karte hochladen</span>
              <span class="image-upload-text-sub">Klicke, um eine Karte auszuwählen</span>
            </span>
            <span class="campaign-create-upload-plus" aria-hidden="true">+</span>
            <input type="file" accept="image/jpeg,image/png" multiple style="display:none" id="ccMapFile" />
          </div>
        </div>
        <div id="ccMapPreview" class="campaign-create-map-preview" style="display:none;">
          <div id="ccMapSelector" class="campaign-create-map-selector" style="display:none;"></div>
          <div id="ccMapMedia" class="campaign-create-map-media">
            <img id="ccMapImage" alt="Kampagnenkarte" src="" style="max-width:100%;max-height:200px;border-radius:8px;display:block;" />
          </div>
          <p id="ccMapFileName" class="campaign-create-map-count"></p>
        </div>
        <div class="footer dk-panel__actions campaign-create-footer">
          <div class="campaign-create-visibility">
            <div class="switch-label">Sichtbarkeit</div>
            <div class="switch-wrapper">
              <div class="switch public campaign-create-switch" id="ccVisibilitySwitch" role="switch" tabindex="0" aria-checked="true" aria-label="Kampagnensichtbarkeit">
                <div class="switch-thumb"></div>
                <div class="switch-option option-public"><img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true">Öffentlich</div>
                <div class="switch-option option-private"><img src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true">Privat</div>
              </div>
              <span id="ccVisibilityText" class="campaign-create-visibility-text">Kampagne ist öffentlich</span>
            </div>
          </div>
          <div class="button-row campaign-create-button-row">
            <button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccBackBtn">Abbrechen</button>
            <button type="button" class="btn btn-primary dk-button dk-button--primary" id="ccCreateBtn">${isEdit ? 'Aktualisieren' : 'Speichern'}</button>
          </div>
        </div>
        <div id="ccStatus" class="dk-panel__status" role="status" aria-live="polite"></div>
        </div>
      </div>
    </main>
  `;

  initHeader();

  const storyInput = document.getElementById('ccStory');
  const descChars = document.getElementById('ccDescChars');
  const switchEl = document.getElementById('ccVisibilitySwitch');
  const visibilityText = document.getElementById('ccVisibilityText');
  const mapInput = document.getElementById('ccMapFile');
  const maxPlayersInput = document.getElementById('ccMaxPlayers');
  const validateMaxPlayers = bindMaxPlayerCountValidation(
    maxPlayersInput,
    document.getElementById('ccMaxPlayersError'),
    updateEditDirtyState
  );
  let isPublic = true;
  let campaignState = null;
  let pendingMaps = [];
  let selectedMapIndex = 0;
  let initialEditState = null;
  let isRestoringDraft = false;

  storyInput.addEventListener('input', () => {
    descChars.textContent = 'Zeichen: ' + (storyInput.maxLength - storyInput.value.length);
    updateEditDirtyState();
    saveCreateDraft();
  });

  switchEl.addEventListener('click', () => {
    isPublic = !isPublic;
    switchEl.classList.toggle('public', isPublic);
    switchEl.classList.toggle('private', !isPublic);
    switchEl.setAttribute('aria-checked', String(isPublic));
    visibilityText.textContent = isPublic ? 'Kampagne ist öffentlich' : 'Kampagne ist privat';
    updateEditDirtyState();
    saveCreateDraft();
  });
  switchEl.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      switchEl.click();
    }
  });

  document.getElementById('ccMapUpload').addEventListener('click', () => {
    if (mapInput.disabled) return;
    mapInput.click();
  });
  document.getElementById('ccMapUpload').addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (mapInput.disabled) return;
      mapInput.click();
    }
  });

  function getEditableMaps() {
    return isEdit ? getCampaignMaps(campaignState) : pendingMaps;
  }

  function updateUploadState() {
    const count = getEditableMaps().length;
    const upload = document.getElementById('ccMapUpload');
    const fileInput = document.getElementById('ccMapFile');
    const main = upload.querySelector('.image-upload-text-main');
    const sub = upload.querySelector('.image-upload-text-sub');
    const isFull = count >= MAX_CAMPAIGN_MAPS;
    upload.style.opacity = isFull ? '0.55' : '';
    upload.style.pointerEvents = isFull ? 'none' : '';
    upload.setAttribute('aria-disabled', String(isFull));
    upload.tabIndex = isFull ? -1 : 0;
    fileInput.disabled = isFull;
    main.textContent = isFull ? 'Maximal 5 Karten erreicht' : 'Karte hochladen';
    sub.textContent = `Karten ${count}/${MAX_CAMPAIGN_MAPS}`;
  }

  function renderMapState() {
    const maps = getEditableMaps();
    const preview = document.getElementById('ccMapPreview');
    const selector = document.getElementById('ccMapSelector');
    const mapMedia = document.getElementById('ccMapMedia');
    const fileName = document.getElementById('ccMapFileName');

    if (maps.length === 0) {
      preview.style.display = 'none';
      selector.style.display = 'none';
      mapMedia.innerHTML = '<img id="ccMapImage" alt="Kampagnenkarte" src="" style="max-width:100%;max-height:200px;border-radius:8px;display:block;" />';
      fileName.textContent = '';
      updateUploadState();
      updateEditDirtyState();
      return;
    }

    const active = isEdit
      ? (getActiveCampaignMap(campaignState) || maps[0])
      : maps[Math.max(0, Math.min(selectedMapIndex, maps.length - 1))];

    preview.style.display = 'block';
    selector.style.display = maps.length > 1 ? 'block' : 'none';
    selector.innerHTML = maps.length > 1
      ? `<label class="dk-field__label" for="ccMapSelect">Aktive Karte</label><select class="dk-field__control" id="ccMapSelect" style="width:100%;">${maps.map((m, index) => {
          const value = isEdit ? m.index : index;
          const selected = active && (isEdit ? m.path === active.path : index === selectedMapIndex) ? 'selected' : '';
          return `<option value="${value}" ${selected}>${esc(m.name || ('Karte ' + (index + 1)))}</option>`;
        }).join('')}</select>`
      : '';
    mapMedia.innerHTML = renderPreviewMap(active.path);
    fileName.textContent = `Karten ${maps.length}/${MAX_CAMPAIGN_MAPS}`;

    const select = document.getElementById('ccMapSelect');
    if (select) {
      select.addEventListener('change', async () => {
        selectedMapIndex = parseInt(select.value, 10);
        if (isEdit) {
          const res = await fetch('/api/campaign/' + encodeURIComponent(id) + '/selected-map', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ selectedMapIndex })
          });
          if (res.ok) campaignState = await res.json();
        }
        renderMapState();
      });
    }
    updateUploadState();
    updateEditDirtyState();
    saveCreateDraft();
  }

  function getCreateDraftData() {
    return {
      name: document.getElementById('ccName').value,
      description: storyInput.value,
      story: document.getElementById('ccDmStory').value,
      maxPlayerCount: maxPlayersInput.value,
      isPublic,
      selectedMapIndex,
      maps: pendingMaps.map((map, index) => ({
        index,
        name: map.name,
        dataUrl: map.dataUrl
      })).filter(map => map.dataUrl)
    };
  }

  function saveCreateDraft() {
    if (isEdit || isRestoringDraft) return;
    writeSessionDraft(draftKey, getCreateDraftData());
  }

  function clearCreateDraft() {
    clearSessionDraft(draftKey);
  }

  async function restoreCreateDraft() {
    if (isEdit) return;
    const draft = readSessionDraft(draftKey);
    if (!draft || typeof draft !== 'object') return;

    isRestoringDraft = true;
    document.getElementById('ccName').value = draft.name || '';
    storyInput.value = draft.description || '';
    document.getElementById('ccDmStory').value = draft.story || '';
    maxPlayersInput.value = draft.maxPlayerCount !== undefined && draft.maxPlayerCount !== null ? draft.maxPlayerCount : '4';
    isPublic = draft.isPublic !== false;
    selectedMapIndex = Math.max(0, Number(draft.selectedMapIndex) || 0);

    switchEl.classList.toggle('public', isPublic);
    switchEl.classList.toggle('private', !isPublic);
    switchEl.setAttribute('aria-checked', String(isPublic));
    visibilityText.textContent = isPublic ? 'Kampagne ist öffentlich' : 'Kampagne ist privat';
    descChars.textContent = 'Zeichen: ' + (storyInput.maxLength - storyInput.value.length);

    pendingMaps = [];
    for (const [index, map] of (draft.maps || []).entries()) {
      if (!map.dataUrl) continue;
      try {
        const blob = await dataUrlToBlob(map.dataUrl);
        pendingMaps.push({
          index,
          name: map.name || ('Karte ' + (index + 1)),
          path: URL.createObjectURL(blob),
          blob,
          dataUrl: map.dataUrl,
          selected: false
        });
      } catch (e) {
        // Skip unreadable map draft entries.
      }
    }
    if (pendingMaps.length > 0) selectedMapIndex = Math.min(selectedMapIndex, pendingMaps.length - 1);
    isRestoringDraft = false;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Ungültige Bilddatei'));
      };
      img.src = objectUrl;
    });
  }

  async function validateMapFile(file) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Nur JPG/JPEG/PNG Dateien erlaubt');
    }

    const img = await loadImage(file);
    const ratio = img.width / img.height;
    const allowedRatios = [1, 16/4, 21/9];
    const isRatioOk = allowedRatios.some(r => {
      const lower = r * 0.4;
      const upper = r * 1.6;
      return ratio >= lower && ratio <= upper;
    });
    if (!isRatioOk) {
      throw new Error('Seitenverhältnis erlaubt: 1:1, 16:4, 21:9 (+/- 15%)');
    }

    if (file.type === 'image/png') {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 255) throw new Error('PNG darf keine Transparenz enthalten');
      }
    }
  }

  async function uploadMapBlob(campaignId, blob) {
    const formData = new FormData();
    formData.append('file', blob, 'map-cropped.png');
    const res = await fetch('/api/campaign/' + campaignId + '/upload-map', { method: 'POST', body: formData });
    if (!res.ok) throw new Error(await res.text() || 'Karten-Upload fehlgeschlagen');
    return res.json();
  }

  function getMapSignature() {
    return getEditableMaps().map(m => m.path).join('|') + '::' + selectedMapIndex;
  }

  function getCurrentEditState() {
    return {
      name: document.getElementById('ccName').value.trim(),
      description: storyInput.value.trim(),
      story: document.getElementById('ccDmStory').value.trim(),
      isPublic,
      maxPlayerCount: readMaxPlayerCount(maxPlayersInput).value,
      maps: getMapSignature()
    };
  }

  function snapshotEditState() {
    if (!isEdit) return;
    initialEditState = getCurrentEditState();
  }

  function updateEditDirtyState() {
    if (!isEdit || !initialEditState) return;
    const btn = document.getElementById('ccCreateBtn');
    const current = getCurrentEditState();
    const isDirty = Object.keys(initialEditState).some(key => current[key] !== initialEditState[key]);
    btn.disabled = !isDirty;
  }

  // Upload & Filter
  mapInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const existingCount = getEditableMaps().length;
    if (existingCount >= MAX_CAMPAIGN_MAPS || existingCount + files.length > MAX_CAMPAIGN_MAPS) {
      setStatus('Maximal 5 Karten pro Kampagne', true);
      mapInput.value = '';
      updateUploadState();
      return;
    }

    for (const file of files) {
      try {
        await validateMapFile(file);
        const croppedMapBlob = await showMapCropModal(file);
        const url = URL.createObjectURL(croppedMapBlob);

        if (isEdit) {
          campaignState = await uploadMapBlob(id, croppedMapBlob);
          selectedMapIndex = Number.isFinite(Number(campaignState.selectedMapIndex)) ? Number(campaignState.selectedMapIndex) : getCampaignMaps(campaignState).length - 1;
          URL.revokeObjectURL(url);
        } else {
          const dataUrl = await blobToDataUrl(croppedMapBlob);
          pendingMaps.push({
            index: pendingMaps.length,
            name: 'Karte ' + (pendingMaps.length + 1),
            path: url,
            blob: croppedMapBlob,
            dataUrl,
            selected: false
          });
          selectedMapIndex = pendingMaps.length - 1;
        }
        renderMapState();
      } catch (err) {
        setStatus(err.message || 'Karte konnte nicht verarbeitet werden', true);
      }
    }
    mapInput.value = '';
  });

  if (isEdit) {
    try {
      const res = await fetch('/api/campaign/' + encodeURIComponent(id) + '?playerId=' + player.id, { cache: 'no-store' });
      if (!res.ok) throw new Error(await res.text() || 'Kampagne konnte nicht geladen werden');
      const c = await res.json();
      campaignState = c;
      document.getElementById('ccName').value = c.name || '';
      storyInput.value = c.description || '';
      document.getElementById('ccDmStory').value = c.story || '';
      if (c.maxPlayerCount !== null && c.maxPlayerCount !== undefined) maxPlayersInput.value = c.maxPlayerCount;
      isPublic = c.isPublic || false;
      switchEl.classList.toggle('public', isPublic);
      switchEl.classList.toggle('private', !isPublic);
      visibilityText.textContent = isPublic ? 'Kampagne ist öffentlich' : 'Kampagne ist privat';
      selectedMapIndex = Number.isFinite(Number(c.selectedMapIndex)) ? Number(c.selectedMapIndex) : 0;
      renderMapState();
      snapshotEditState();
      updateEditDirtyState();
    } catch (err) {
      setStatus('Fehler: ' + (err.message || 'Kampagne konnte nicht geladen werden'), true);
    }
  }
  await restoreCreateDraft();
  renderMapState();

  ['ccName', 'ccMaxPlayers', 'ccDmStory'].forEach(inputId => {
    document.getElementById(inputId).addEventListener('input', () => {
      updateEditDirtyState();
      saveCreateDraft();
    });
    document.getElementById(inputId).addEventListener('change', saveCreateDraft);
  });

  function setStatus(msg, isError) {
    const status = document.getElementById('ccStatus');
    if (status) {
      status.className = 'dk-panel__status dk-status ' + (isError ? 'dk-status--danger' : 'dk-status--info');
      status.textContent = msg || '';
      status.hidden = !msg;
    }
    if (msg) showToast(msg, isError ? 'error' : 'info');
  }

  document.getElementById('ccBackBtn').addEventListener('click', () => navigate('/campaigns'));

  document.getElementById('ccCreateBtn').addEventListener('click', async () => {
    const btn = document.getElementById('ccCreateBtn');
    if (isEdit && btn.disabled) return;
    const name = document.getElementById('ccName').value.trim();
    if (!name) {
      setStatus('Kampagnenname ist erforderlich.', true);
      document.getElementById('ccName').focus();
      return;
    }
    const maxPlayers = validateMaxPlayers();
    if (!maxPlayers.valid) {
      setStatus(maxPlayers.message, true);
      maxPlayersInput.focus();
      return;
    }

    btn.disabled = true;
    setStatus(isEdit ? 'Aktualisiere...' : 'Erstelle...');

    try {
      const payload = {
        name,
        description: storyInput.value.trim(),
        story: document.getElementById('ccDmStory').value.trim(),
        playerId: Number(player.id),
        isPublic,
        maxPlayerCount: maxPlayers.value
      };

      let res;
      if (isEdit) {
        res = await fetch('/api/campaign/' + encodeURIComponent(id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/campaign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) throw new Error(await res.text() || 'Fehler');
      let campaign = await res.json();

      if (!isEdit && pendingMaps.length > 0) {
        for (const map of pendingMaps) {
          campaign = await uploadMapBlob(campaign.id, map.blob);
        }
      }

      if (!isEdit) clearCreateDraft();
      navigate('/campaigns');
    } catch (err) {
      setStatus('Fehler: ' + (err.message || ''), true);
      btn.disabled = false;
    }
  });

  return () => { destroyHeader(); };
}
