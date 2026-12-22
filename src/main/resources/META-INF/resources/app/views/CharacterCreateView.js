/**
 * Character Create View – multi-step wizard
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, calcMod, fmtMod } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';
import { clearSessionDraft, readSessionDraft, writeSessionDraft } from '../services/sessionDraft.js';

export default async function CharacterCreateView() {
  const player = requirePlayer();
  if (!player) return;

  const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
  const campaignId = params.get('campaignId');
  const draftKey = 'dicekeeper:character-create:draft:' + (campaignId || 'standalone');

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('phase7-book-page');

  app.innerHTML = renderHeader() + `
    <main class="character-create-page" aria-labelledby="ccCharacterPageTitle">
      <div class="container"><div class="card dk-panel dk-panel--parchment dk-frame" style="background:var(--dk-surface-page);background-image:var(--dk-asset-parchment);background-size:cover;color:var(--dk-text-primary);padding-bottom:max(3.75rem,calc(var(--dk-campaign-frame-corner,3rem) * 1.35));">
        <span class="dk-frame__corner dk-frame__corner--top-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--top-right" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-right" aria-hidden="true"></span>
        <a href="#" class="back-link dk-button dk-button--ghost" id="ccBackLink" style="min-height:44px;">← Zurück</a>
        <div class="card-header">
          <h1 class="card-title dk-panel__title" id="ccCharacterPageTitle">Charakter erschaffen</h1>
          <p class="card-subtitle" id="ccStepTitle" tabindex="-1" aria-live="polite">Step 1: Basic Information</p>
        </div>
        <div class="steps" role="list" aria-label="Charaktererschaffung, Schritt 1 von 4"><div class="step active" role="listitem" data-step="1" aria-label="Grunddaten"></div><div class="step" role="listitem" data-step="2" aria-label="Klasse"></div><div class="step" role="listitem" data-step="3" aria-label="Hintergrund"></div><div class="step" role="listitem" data-step="4" aria-label="Fähigkeiten"></div></div>
        <div id="ccStatus" class="status-message dk-status" role="status" aria-live="polite" hidden></div>
        <div id="ccStep1" class="step-content active">
          <div class="section dk-panel__body" style="padding:0;">
            <div class="form-group dk-field"><label class="dk-field__label" for="ccCharName">Name des Charakters</label><input class="dk-field__control" type="text" id="ccCharName" placeholder="Name" maxlength="100"></div>
            <div class="form-group dk-field"><label class="dk-field__label" for="ccRace">Volk</label>
              <select class="dk-field__control" id="ccRace"><option value="">Volk auswählen ...</option>
                <option>Human</option><option>Elf</option><option>Dwarf</option><option>Halfling</option>
                <option>Dragonborn</option><option>Gnome</option><option>Half-Elf</option><option>Half-Orc</option><option>Tiefling</option>
              </select></div>
            <div class="form-group dk-field"><label class="dk-field__label" for="ccAlign">Gesinnung</label>
              <select class="dk-field__control" id="ccAlign"><option value="">Gesinnung auswählen ...</option>
                <option>Lawful Good</option><option>Neutral Good</option><option>Chaotic Good</option>
                <option>Lawful Neutral</option><option>True Neutral</option><option>Chaotic Neutral</option>
                <option>Lawful Evil</option><option>Neutral Evil</option><option>Chaotic Evil</option>
              </select></div>
          </div>
          <div class="nav-buttons"><button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccCancel">Abbrechen</button><button type="button" class="btn btn-primary dk-button dk-button--primary" id="ccNext1">Weiter: Klasse wählen</button></div>
        </div>
        <div id="ccStep2" class="step-content">
          <div class="section dk-panel__body" style="padding:0;"><div class="section-title">Klasse wählen</div><div class="selection-grid" id="ccClassGrid"><div class="loading dk-loader dk-loader--page" role="status">Klassen werden geladen ...</div></div></div>
          <div class="nav-buttons"><button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccBack2">Zurück</button><button type="button" class="btn btn-primary dk-button dk-button--primary" id="ccNext2" disabled>Weiter: Hintergrund</button></div>
        </div>
        <div id="ccStep3" class="step-content">
          <div class="section dk-panel__body" style="padding:0;"><div class="section-title">Hintergrund wählen</div><div class="selection-grid" id="ccBgGrid"><div class="loading dk-loader dk-loader--page" role="status">Hintergründe werden geladen ...</div></div></div>
          <div class="form-group dk-field" style="margin-top:20px"><label class="dk-field__label" for="ccBackstory">Hintergrundgeschichte (optional)</label><textarea class="dk-field__control" id="ccBackstory" placeholder="Die Geschichte deines Charakters ..."></textarea></div>
          <div class="nav-buttons"><button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccBack3">Zurück</button><button type="button" class="btn btn-primary dk-button dk-button--primary" id="ccNext3" disabled>Weiter: Fähigkeiten</button></div>
        </div>
        <div id="ccStep4" class="step-content">
          <div class="section dk-panel__body" style="padding:0;"><div class="section-title">Fähigkeitswerte verteilen</div>
            <div class="points-remaining"><div class="points-remaining-value" id="ccPoints">27</div><div class="points-remaining-label">Points Remaining</div></div>
            <div class="ability-grid" id="ccAbilityGrid"></div>
          </div>
          <div class="nav-buttons"><button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccBack4">Zurück</button><button type="button" class="btn btn-success dk-button dk-button--success" id="ccCreateBtn">Charakter speichern</button></div>
        </div>
        <div id="ccStep5" class="step-content">
          <div id="ccPreview"></div>
          <div class="status-message success show dk-status dk-status--success" role="status"><strong>Charakter erstellt!</strong><br>Dein Charakter ist bereit.</div>
          <div class="nav-buttons"><button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="ccAnother">Weiteren Charakter erstellen</button><button type="button" class="btn btn-success dk-button dk-button--success" id="ccDone">Fertig</button></div>
        </div>
      </div></div>
    </main>
  `;
  initHeader();

  const backLink = document.getElementById('ccBackLink');
  if (campaignId) {
    backLink.href = '#/campaign/' + campaignId + '/select-character';
    backLink.textContent = '← Zur Charakterauswahl';
  } else {
    backLink.href = '#/campaigns';
  }

  let currentStep = 1;
  let characterId = null;
  let selectedClassId = null;
  let selectedBackgroundId = null;
  let classes = [];
  let backgrounds = [];
  let abilities = [];
  let abilityScores = {};
  const totalPoints = 27;
  const subtitles = ['Schritt 1: Grunddaten', 'Schritt 2: Klasse wählen', 'Schritt 3: Hintergrund wählen', 'Schritt 4: Fähigkeitswerte', 'Charakter vollständig!'];
  let isRestoringDraft = false;

  function showStatus(msg, type = 'info') {
    const toastType = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
    const status = document.getElementById('ccStatus');
    if (status) {
      status.className = 'status-message show dk-status ' + (type === 'error' ? 'dk-status--danger' : type === 'success' ? 'dk-status--success' : 'dk-status--info');
      status.textContent = msg || '';
      status.hidden = !msg;
    }
    // The inline status is sufficient for transient progress information;
    // avoid leaving a saving toast visible after the completion state appears.
    if (type !== 'info') showToast(msg, toastType);
  }
  function hideStatus() {
    const status = document.getElementById('ccStatus');
    if (!status) return;
    status.textContent = '';
    status.hidden = true;
  }

  function goToStep(step) {
    currentStep = step;
    document.querySelectorAll('.step').forEach((el, i) => {
      el.classList.remove('active', 'completed');
      if (i + 1 < step) el.classList.add('completed');
      else if (i + 1 === step) el.classList.add('active');
      el.setAttribute('aria-current', i + 1 === step ? 'step' : 'false');
    });
    document.querySelector('.steps')?.setAttribute('aria-label', `Charaktererschaffung, Schritt ${Math.min(step, 4)} von 4`);
    document.querySelectorAll('.step-content').forEach((el, i) => {
      el.classList.toggle('active', i + 1 === step);
    });
    const stepTitle = document.getElementById('ccStepTitle');
    stepTitle.textContent = subtitles[step - 1] || '';
    stepTitle.focus({ preventScroll: true });
    hideStatus();
    saveDraft();
  }

  function getDraftData() {
    return {
      currentStep,
      name: document.getElementById('ccCharName').value,
      race: document.getElementById('ccRace').value,
      alignment: document.getElementById('ccAlign').value,
      selectedClassId,
      selectedBackgroundId,
      backstory: document.getElementById('ccBackstory').value,
      abilityScores
    };
  }

  function saveDraft() {
    if (isRestoringDraft) return;
    if (currentStep > 4) return;
    writeSessionDraft(draftKey, getDraftData());
  }

  function clearDraft() {
    clearSessionDraft(draftKey);
  }

  function applyDraft(draft) {
    if (!draft || typeof draft !== 'object') return 1;
    isRestoringDraft = true;
    document.getElementById('ccCharName').value = draft.name || '';
    document.getElementById('ccRace').value = draft.race || '';
    document.getElementById('ccAlign').value = draft.alignment || '';
    document.getElementById('ccBackstory').value = draft.backstory || '';
    selectedClassId = draft.selectedClassId ? Number(draft.selectedClassId) : null;
    selectedBackgroundId = draft.selectedBackgroundId ? Number(draft.selectedBackgroundId) : null;
    abilityScores = draft.abilityScores && typeof draft.abilityScores === 'object' ? { ...draft.abilityScores } : {};
    isRestoringDraft = false;
    return Math.max(1, Math.min(4, Number(draft.currentStep) || 1));
  }

  const costMap = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  function getUsed() { return Object.values(abilityScores).reduce((s, v) => s + (costMap[v] || 0), 0); }
  function getRemaining() { return totalPoints - getUsed(); }

  function renderAbilityGrid() {
    const grid = document.getElementById('ccAbilityGrid');
    grid.innerHTML = '';
    abilities.forEach(ab => {
      const score = abilityScores[ab.id] || 8;
      const mod = calcMod(score);
      const box = document.createElement('div');
      box.className = 'ability-box';
      box.innerHTML = `<div class="ability-label">${esc(ab.name.substring(0, 3).toUpperCase())}</div>
        <div class="ability-controls">
          <button type="button" class="ability-btn dk-button dk-button--ghost" aria-label="${esc(ab.name)} verringern" data-id="${ab.id}" data-action="dec">−</button>
          <div class="ability-value">${score}</div>
          <button type="button" class="ability-btn dk-button dk-button--ghost" aria-label="${esc(ab.name)} erhöhen" data-id="${ab.id}" data-action="inc">+</button>
        </div>
        <div class="ability-modifier">${fmtMod(mod)}</div>`;
      grid.appendChild(box);
    });
    grid.querySelectorAll('.ability-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        const delta = btn.dataset.action === 'inc' ? 1 : -1;
        const cur = abilityScores[id] || 8;
        const nv = cur + delta;
        if (nv < 8 || nv > 15) return;
        const cost = (costMap[nv] || 0) - (costMap[cur] || 0);
        if (cost > getRemaining()) return;
        abilityScores[id] = nv;
        renderAbilityGrid();
        saveDraft();
      });
    });
    const el = document.getElementById('ccPoints');
    const rem = getRemaining();
    el.textContent = rem;
    el.style.color = rem < 0 ? 'var(--dk-status-danger)' : 'var(--dk-color-oak-wood)';
  }

  function renderClassGrid() {
    const grid = document.getElementById('ccClassGrid');
    grid.innerHTML = '';
    classes.forEach(cls => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'selection-card' + (selectedClassId === cls.id ? ' selected' : '');
      card.setAttribute('aria-pressed', String(selectedClassId === cls.id));
      card.style.cssText = 'color:inherit;font:inherit;width:100%;';
      card.innerHTML = `<div class="selection-card-icon" aria-hidden="true"><img src="/assets/dicekeeper/icons/shield.webp" alt=""></div><div class="selection-card-name">${esc(cls.name)}</div>
        <div class="selection-card-desc">${esc((cls.description || '').substring(0, 50))}${cls.description && cls.description.length > 50 ? '...' : ''}</div>`;
      card.addEventListener('click', () => {
        selectedClassId = cls.id;
        grid.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        grid.querySelectorAll('.selection-card').forEach(c => c.setAttribute('aria-pressed', String(c === card)));
        document.getElementById('ccNext2').disabled = false;
        saveDraft();
      });
      grid.appendChild(card);
    });
    document.getElementById('ccNext2').disabled = !selectedClassId;
  }

  async function loadClasses() {
    const grid = document.getElementById('ccClassGrid');
    try {
      const r = await fetch('/api/classes');
      if (!r.ok) throw new Error('Klassen konnten nicht geladen werden');
      classes = await r.json();
      if (!Array.isArray(classes)) throw new Error('Klassen konnten nicht geladen werden');
      renderClassGrid();
    } catch (e) {
      grid.innerHTML = '<p class="dk-status dk-status--danger" role="alert">Klassen konnten nicht geladen werden.</p>';
    }
  }

  function renderBackgroundGrid() {
    const grid = document.getElementById('ccBgGrid');
    grid.innerHTML = '';
    backgrounds.forEach(bg => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'selection-card' + (selectedBackgroundId === bg.id ? ' selected' : '');
      card.setAttribute('aria-pressed', String(selectedBackgroundId === bg.id));
      card.style.cssText = 'color:inherit;font:inherit;width:100%;';
      card.innerHTML = `<div class="selection-card-icon" aria-hidden="true"><img src="/assets/dicekeeper/decorations/sealed-scroll.webp" alt=""></div><div class="selection-card-name">${esc(bg.name)}</div>
        <div class="selection-card-desc">${esc((bg.description || '').substring(0, 50))}${bg.description && bg.description.length > 50 ? '...' : ''}</div>`;
      card.addEventListener('click', () => {
        selectedBackgroundId = bg.id;
        grid.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        grid.querySelectorAll('.selection-card').forEach(c => c.setAttribute('aria-pressed', String(c === card)));
        document.getElementById('ccNext3').disabled = false;
        saveDraft();
      });
      grid.appendChild(card);
    });
    document.getElementById('ccNext3').disabled = backgrounds.length > 0 && !selectedBackgroundId;
  }

  async function loadBackgrounds() {
    const grid = document.getElementById('ccBgGrid');
    try {
      const r = await fetch('/api/background/all');
      if (!r.ok) throw new Error('Keine Hintergründe verfügbar');
      backgrounds = await r.json();
      if (!Array.isArray(backgrounds)) throw new Error('Keine Hintergründe verfügbar');
      renderBackgroundGrid();
    } catch (e) {
      grid.innerHTML = '<p class="dk-status dk-status--danger" role="alert">Keine Hintergründe verfügbar.</p>';
      document.getElementById('ccNext3').disabled = false;
    }
  }

  async function loadAbilities() {
    try {
      const r = await fetch('/api/ability/all');
      if (!r.ok) throw new Error('Fähigkeitswerte konnten nicht geladen werden');
      abilities = await r.json();
      if (!Array.isArray(abilities)) throw new Error('Fähigkeitswerte konnten nicht geladen werden');
      abilities.forEach(ab => { if (!abilityScores[ab.id]) abilityScores[ab.id] = 8; });
      renderAbilityGrid();
      document.getElementById('ccCreateBtn').disabled = false;
    } catch (e) {
      document.getElementById('ccAbilityGrid').innerHTML = '<p class="dk-status dk-status--danger" role="alert">Fähigkeitswerte konnten nicht geladen werden.</p>';
      document.getElementById('ccCreateBtn').disabled = true;
    }
  }

  // Step 1
  ['ccCharName', 'ccRace', 'ccAlign', 'ccBackstory'].forEach(inputId => {
    document.getElementById(inputId).addEventListener('input', saveDraft);
    document.getElementById(inputId).addEventListener('change', saveDraft);
  });

  document.getElementById('ccCancel').addEventListener('click', () => {
    if (campaignId) navigate('/campaign/' + campaignId + '/select-character');
    else navigate('/campaigns');
  });

  document.getElementById('ccNext1').addEventListener('click', async () => {
    const name = document.getElementById('ccCharName').value.trim();
    if (!name) { showStatus('Bitte gib einen Namen ein.', 'error'); return; }
    goToStep(2);
    await loadClasses();
  });

  // Step 2
  document.getElementById('ccBack2').addEventListener('click', () => goToStep(1));
  document.getElementById('ccNext2').addEventListener('click', async () => {
    if (!selectedClassId) { showStatus('Wähle eine Klasse aus.', 'error'); return; }
    goToStep(3);
    await loadBackgrounds();
  });

  // Step 3
  document.getElementById('ccBack3').addEventListener('click', () => goToStep(2));
  document.getElementById('ccNext3').addEventListener('click', async () => {
    goToStep(4);
    await loadAbilities();
  });

  // Step 4
  document.getElementById('ccBack4').addEventListener('click', () => goToStep(3));
  document.getElementById('ccCreateBtn').addEventListener('click', async () => {
    const btn = document.getElementById('ccCreateBtn');
    btn.disabled = true; btn.textContent = 'Wird gespeichert ...';
    showStatus('Charakter wird gespeichert ...', 'info');
    try {
      const name = document.getElementById('ccCharName').value.trim();
      const r = await fetch('/api/character/createInitialCharacter', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      if (!r.ok) throw new Error(await r.text());
      const c = await r.json();
      characterId = c.id;
      const patchRes = await fetch('/api/character/' + characterId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          level: 1,
          race: document.getElementById('ccRace').value || null,
          alignment: document.getElementById('ccAlign').value || null,
          classId: selectedClassId,
          backgroundId: selectedBackgroundId || null,
          info: document.getElementById('ccBackstory').value.trim() || null
        })
      });
      if (!patchRes.ok) throw new Error(await patchRes.text());
      for (const [abilityId, score] of Object.entries(abilityScores)) {
        const abilityRes = await fetch(`/api/character-ability/${characterId}/${abilityId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score }) });
        if (!abilityRes.ok) throw new Error(await abilityRes.text() || 'Fähigkeitswerte konnten nicht gespeichert werden');
      }
      const charRes = await fetch('/api/character/' + characterId);
      if (!charRes.ok) throw new Error(await charRes.text() || 'Charakter konnte nicht geladen werden');
      const character = await charRes.json();
      const cn = classes.find(c => c.id === selectedClassId)?.name || 'Unknown';
      const ini = (character.name || 'C').substring(0, 2).toUpperCase();
      document.getElementById('ccPreview').innerHTML = `
        <section class="character-preview dk-panel dk-panel--chapter" aria-labelledby="ccPreviewTitle"><div class="preview-header">
          <div class="preview-avatar">${ini}</div>
          <div class="preview-info"><h3 id="ccPreviewTitle">${esc(character.name)}</h3><div class="preview-meta">Level 1 ${esc(character.race || '')} ${esc(cn)}</div></div>
        </div>
        <div class="preview-stats">${abilities.map(ab => `<div class="preview-stat"><div class="preview-stat-label">${ab.name.substring(0, 3).toUpperCase()}</div><div class="preview-stat-value">${abilityScores[ab.id] || 8}</div></div>`).join('')}</div>
        </section>`;
      clearDraft();
      // The transient saving status must not survive into the completion state.
      hideStatus();
      goToStep(5);
    } catch (err) { showStatus('Fehler: ' + err.message, 'error'); btn.disabled = false; btn.textContent = 'Charakter speichern'; }
  });

  // Step 5
  document.getElementById('ccAnother').addEventListener('click', () => {
    characterId = null; selectedClassId = null; selectedBackgroundId = null; abilityScores = {};
    clearDraft();
    document.getElementById('ccCharName').value = '';
    document.getElementById('ccRace').value = '';
    document.getElementById('ccAlign').value = '';
    document.getElementById('ccBackstory').value = '';
    document.getElementById('ccNext2').disabled = true;
    document.getElementById('ccNext3').disabled = true;
    goToStep(1);
  });
  document.getElementById('ccDone').addEventListener('click', () => {
    if (campaignId) navigate('/campaign/' + campaignId + '/select-character');
    else navigate('/campaigns');
  });

  const restoredStep = applyDraft(readSessionDraft(draftKey));
  if (restoredStep >= 2) await loadClasses();
  if (restoredStep >= 3) await loadBackgrounds();
  if (restoredStep >= 4) await loadAbilities();
  goToStep(restoredStep);

  return () => { destroyHeader(); document.body.classList.remove('phase7-book-page'); };
}
