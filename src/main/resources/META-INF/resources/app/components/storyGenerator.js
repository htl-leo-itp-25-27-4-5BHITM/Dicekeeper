/**
 * Story-Generator in der DM-Ansicht einer Kampagne.
 *
 * 1. Der DM verbindet seinen eigenen KI-Schlüssel (Claude oder OpenAI, nur im Serverspeicher).
 * 2. Dicekeeper baut den Auftrag aus Story und Story-Wiki der Kampagne (LLM-Wiki) und streamt den Entwurf.
 * 3. Ein günstiges Modell prüft den Entwurf per Websuche auf Übernahmen aus vorhandenen Werken.
 * 4. Der DM übernimmt Story-Text (ins Formular, gespeichert erst mit „Aktualisieren“) und Wiki-Seiten.
 * Wird ein Entwurf als Übernahme eingestuft, lässt er sich nicht übernehmen, nur neu generieren.
 */
import { showToast } from './toast.js';
import { esc } from '../services/utils.js';
import * as api from '../services/storyAiApi.js';
import { exportWiki, importWiki } from '../services/storyWikiTransfer.js';
import {
  CATEGORY_LABELS,
  STORY_KINDS,
  STORY_MAX_LENGTH,
  STORY_WIKI_CATEGORIES,
  WIKI_CONTENT_MAX,
  WIKI_TITLE_MAX,
  avoidListFrom,
  combineStory,
  parseStoryOutput,
  proposalState,
  verdictInfo
} from '../services/storyAiFormat.js';

export const PROVIDERS = Object.freeze([
  { id: 'anthropic', label: 'Claude (Anthropic)' },
  { id: 'openai', label: 'OpenAI' }
]);

const PREVIEW_CHARS = 180;

function preview(text) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  return flat.length > PREVIEW_CHARS ? flat.slice(0, PREVIEW_CHARS - 1) + '…' : flat;
}

function renderShell() {
  return `
    <div class="dk-modal-card cc-ai-card sg-card" role="dialog" aria-modal="true" aria-labelledby="sgTitle">
      <button type="button" class="dk-modal-close" id="sgClose" aria-label="Schließen">✕</button>
      <div class="dk-modal-icon-row"><span class="dk-modal-icon" aria-hidden="true">✨</span></div>
      <h3 class="dk-modal-title" id="sgTitle">Story mit KI erstellen</h3>
      <p class="dk-modal-desc">Die KI schreibt mit deinem eigenen Schlüssel einen neuen, eigenen Entwurf auf Basis deiner Story und deines Story-Wikis. Danach prüft ein günstiges Modell per Websuche, dass nichts aus vorhandenen Geschichten übernommen wurde. Gespeichert wird nur, was du übernimmst.</p>

      <section class="cc-ai-step" aria-labelledby="sgStep1">
        <span class="cc-ai-step-num" aria-hidden="true">1</span>
        <div class="cc-ai-step-body">
          <h4 id="sgStep1">KI verbinden</h4>
          <div id="sgConnection" aria-live="polite"><p>Lade …</p></div>
        </div>
      </section>

      <section class="cc-ai-step" aria-labelledby="sgStep2">
        <span class="cc-ai-step-num" aria-hidden="true">2</span>
        <div class="cc-ai-step-body">
          <h4 id="sgStep2">Auftrag</h4>
          <label class="sg-label" for="sgKind">Was soll entstehen?</label>
          <select id="sgKind" class="sg-select">
            ${STORY_KINDS.map(kind => `<option value="${kind.id}">${esc(kind.label)}</option>`).join('')}
          </select>
          <label class="sg-label" for="sgWish">Dein Wunsch (optional)</label>
          <textarea id="sgWish" class="dk-modal-textarea sg-wish" rows="3" maxlength="2000"
            placeholder="z. B. düstere Hafenstadt, Schmugglerbande, 4 Spieler auf Stufe 3, keine Spinnen"></textarea>
          <p class="sg-small" id="sgContext"></p>
          <div class="cc-ai-actions">
            <button type="button" class="dk-btn-primary" id="sgGenerate">Generieren</button>
            <button type="button" class="dk-btn-ghost" id="sgStop" hidden>Stopp</button>
          </div>
        </div>
      </section>

      <section class="cc-ai-step" aria-labelledby="sgStep3">
        <span class="cc-ai-step-num" aria-hidden="true">3</span>
        <div class="cc-ai-step-body">
          <h4 id="sgStep3">Entwurf prüfen und übernehmen</h4>
          <div id="sgDraft" aria-live="polite"><p>Noch kein Entwurf.</p></div>
        </div>
      </section>

      <section class="cc-ai-step" aria-labelledby="sgStep4">
        <span class="cc-ai-step-num" aria-hidden="true">4</span>
        <div class="cc-ai-step-body">
          <h4 id="sgStep4">Story-Wiki</h4>
          <p>Das Gedächtnis deiner Kampagne. Die KI liest es vor jedem Entwurf und hält sich daran. Nur du siehst es.</p>
          <div id="sgWiki"><p>Lade …</p></div>
        </div>
      </section>

      <div class="dk-modal-actions">
        <button type="button" class="dk-btn-ghost" id="sgDone">Schließen</button>
      </div>
    </div>`;
}

/**
 * Öffnet den Dialog.
 * @param {object} options
 * @param {number|string} options.campaignId
 * @param {string} [options.campaignName] nur für den Dateinamen beim Wiki-Export
 * @param {() => string} [options.getStory] aktueller Text im Story-Feld
 * @param {(story: string) => void} [options.onApplyStory] schreibt die neue Story ins Formular
 * @param {HTMLElement} [options.returnFocus]
 */
export function openStoryGenerator({ campaignId, campaignName = '', getStory = () => '', onApplyStory = () => {}, returnFocus = null, doc = document } = {}) {
  const overlay = doc.createElement('div');
  overlay.className = 'dk-modal cc-ai-modal sg-modal';
  overlay.id = 'sgModal';
  overlay.style.display = 'flex';
  overlay.innerHTML = renderShell();
  doc.body.appendChild(overlay);
  const $ = selector => overlay.querySelector(selector);

  const state = {
    closed: false,
    info: null,
    providers: {},
    provider: 'anthropic',
    models: {},
    model: {},
    connectionError: '',
    wiki: [],
    wikiError: '',
    editing: null, // null | { id, category, title, content }
    importing: false,
    generating: false,
    kind: 'KAMPAGNE',
    raw: '',
    parsed: null,
    stopReason: null,
    genError: '',
    context: null,
    check: { status: 'idle' },
    applied: false
  };
  let generateAbort = null;
  let checkAbort = null;
  let streamTimer = null;

  // ---------- Verbindung ----------

  const connected = () => Boolean(state.providers[state.provider]?.connected);

  function renderConnection() {
    const box = $('#sgConnection');
    const options = PROVIDERS.map(p => `<option value="${p.id}" ${p.id === state.provider ? 'selected' : ''}>${esc(p.label)}${state.providers[p.id]?.connected ? ' ✓' : ''}</option>`).join('');
    const checkModel = state.info?.checkModels?.[state.provider];
    const checkNote = checkModel
      ? `<p class="sg-small">Originalitäts-Check: <code class="cc-ai-code">${esc(checkModel)}</code> mit höchstens ${esc(state.info.checkMaxSearches)} Websuchen (kostet beim Anbieter pro Suche).</p>`
      : '';
    let body;
    if (connected()) {
      const models = state.models[state.provider] || [];
      const modelOptions = models.length
        ? models.map(m => `<option value="${esc(m.id)}" ${m.id === state.model[state.provider] ? 'selected' : ''}>${esc(m.displayName || m.id)}</option>`).join('')
        : `<option value="${esc(state.model[state.provider] || '')}">${esc(state.model[state.provider] || 'Modelle werden geladen …')}</option>`;
      body = `
          <p class="sg-ok">✓ Verbunden (${esc(state.providers[state.provider].keyHint || '')})
            <button type="button" class="cc-ai-inline-btn" data-action="disconnect">Trennen</button></p>
          <label class="sg-label" for="sgModel">Modell für die Story</label>
          <select id="sgModel" class="sg-select">${modelOptions}</select>`;
    } else {
      body = `
          <label class="sg-label" for="sgKey">Dein API-Schlüssel</label>
          <div class="sg-row">
            <input type="password" id="sgKey" class="dk-modal-input" autocomplete="off" spellcheck="false" placeholder="sk-…" />
            <button type="button" class="dk-btn-primary" data-action="connect">Verbinden</button>
          </div>
          <p class="sg-small">Der Schlüssel wird einmal beim Anbieter geprüft und liegt dann nur im Arbeitsspeicher des Servers (höchstens 12 Stunden). Kosten entstehen auf deinem Konto.</p>`;
    }
    box.innerHTML = `
          <label class="sg-label" for="sgProvider">Anbieter</label>
          <select id="sgProvider" class="sg-select">${options}</select>
          ${state.connectionError ? `<div class="cc-ai-note is-error">${esc(state.connectionError)}</div>` : ''}
          ${body}
          ${checkNote}`;
    updateButtons();
  }

  async function loadStatus() {
    try {
      const status = await api.getAiStatus();
      state.providers = status.providers || {};
      const firstConnected = PROVIDERS.find(p => state.providers[p.id]?.connected);
      if (firstConnected && !state.providers[state.provider]?.connected) state.provider = firstConnected.id;
      state.connectionError = '';
    } catch (e) {
      state.connectionError = e.message;
    }
    renderConnection();
    if (connected() && !state.models[state.provider]) await loadModels(state.provider);
  }

  async function loadModels(provider) {
    try {
      const data = await api.listAiModels(provider);
      state.models[provider] = data.models || [];
      if (!state.model[provider]) state.model[provider] = data.defaultModel;
    } catch (e) {
      state.connectionError = e.message;
    }
    if (!state.closed && provider === state.provider) renderConnection();
  }

  async function connect() {
    const input = $('#sgKey');
    const key = input ? input.value.trim() : '';
    if (!key) {
      showToast('Bitte den API-Schlüssel einfügen.', 'warning');
      return;
    }
    const button = overlay.querySelector('[data-action="connect"]');
    if (button) { button.disabled = true; button.textContent = 'Prüfe …'; }
    try {
      const data = await api.connectAi(state.provider, key);
      state.models[state.provider] = data.models || [];
      state.model[state.provider] = data.defaultModel;
      state.connectionError = '';
      await loadStatus();
      showToast('KI verbunden');
    } catch (e) {
      state.connectionError = e.message;
      renderConnection();
    }
  }

  async function disconnect() {
    try {
      await api.disconnectAi(state.provider);
    } catch (e) {
      showToast(e.message, 'error');
    }
    delete state.model[state.provider];
    await loadStatus();
  }

  // ---------- Wiki ----------

  function renderWiki() {
    const box = $('#sgWiki');
    if (state.wikiError) {
      box.innerHTML = `<div class="cc-ai-note is-error">${esc(state.wikiError)}</div>`;
      return;
    }
    const groups = STORY_WIKI_CATEGORIES
      .map(category => ({ category, pages: state.wiki.filter(page => page.category === category) }))
      .filter(group => group.pages.length);
    const wasOpen = Boolean(box.querySelector('.sg-wiki-all')?.open);
    let list = groups.length
      ? groups.map(group => `
            <div class="sg-wiki-group">
              <div class="sg-wiki-group-title">${esc(CATEGORY_LABELS[group.category])} (${group.pages.length})</div>
              <ul class="sg-wiki-list">
                ${group.pages.map(page => `
                <li class="sg-wiki-item" data-page="${page.id}">
                  <details>
                    <summary><span class="sg-wiki-title">${esc(page.title)}</span>${page.source === 'KI' ? ' <span class="sg-badge">KI</span>' : ''}
                      <span class="sg-wiki-preview">${esc(preview(page.content))}</span></summary>
                    <div class="sg-wiki-content">${esc(page.content || '')}</div>
                    <div class="sg-wiki-actions">
                      <button type="button" class="cc-ai-inline-btn" data-action="wiki-edit" data-id="${page.id}">Bearbeiten</button>
                      <button type="button" class="cc-ai-inline-btn sg-danger" data-action="wiki-delete" data-id="${page.id}">Löschen</button>
                    </div>
                  </details>
                </li>`).join('')}
              </ul>
            </div>`).join('')
      : '<p class="sg-small">Noch leer. Lege Seiten selbst an oder übernimm die Vorschläge der KI.</p>';
    if (groups.length) {
      const count = state.wiki.length;
      list = `
            <details class="sg-wiki-all" ${wasOpen ? 'open' : ''}>
              <summary><span class="sg-wiki-arrow" aria-hidden="true"></span>Alle Wiki-Seiten (${count})</summary>
              ${list}
            </details>`;
    }

    const edit = state.editing;
    const form = edit
      ? `
            <div class="sg-wiki-form" id="sgWikiForm">
              <div class="sg-row">
                <select id="sgWikiCategory" class="sg-select">${STORY_WIKI_CATEGORIES.map(c => `<option value="${c}" ${c === edit.category ? 'selected' : ''}>${esc(CATEGORY_LABELS[c])}</option>`).join('')}</select>
                <input type="text" id="sgWikiTitle" class="dk-modal-input" maxlength="${WIKI_TITLE_MAX}" placeholder="Titel, z. B. Hafenmeisterin Ysolde" value="${esc(edit.title)}" />
              </div>
              <textarea id="sgWikiContent" class="dk-modal-textarea" rows="5" maxlength="${WIKI_CONTENT_MAX}" placeholder="Kurz und sachlich: wer/was, Ziel, Geheimnis, Verbindungen">${esc(edit.content)}</textarea>
              <div class="cc-ai-actions">
                <button type="button" class="dk-btn-primary" data-action="wiki-save">Seite speichern</button>
                <button type="button" class="dk-btn-ghost" data-action="wiki-cancel">Abbrechen</button>
              </div>
            </div>`
      : `
            <div class="cc-ai-actions">
              <button type="button" class="dk-btn-ghost" data-action="wiki-new" ${state.importing ? 'disabled' : ''}>+ Neue Wiki-Seite</button>
              <button type="button" class="dk-btn-ghost" data-action="wiki-export" ${state.wiki.length ? '' : 'disabled'}>Als JSON exportieren</button>
              <button type="button" class="dk-btn-ghost" data-action="wiki-import" ${state.importing ? 'disabled' : ''}>${state.importing ? 'Importiere …' : 'JSON importieren'}</button>
              <input type="file" id="sgWikiFile" accept=".json,application/json" hidden />
            </div>`;
    box.innerHTML = list + form;
    renderContextLine();
  }

  async function loadWiki() {
    try {
      state.wiki = await api.listWiki(campaignId);
      state.wikiError = '';
    } catch (e) {
      state.wikiError = e.message;
    }
    if (!state.closed) {
      renderWiki();
      if (state.parsed) renderDraft();
    }
  }

  async function saveWikiFromForm() {
    const page = {
      category: $('#sgWikiCategory').value,
      title: $('#sgWikiTitle').value.trim(),
      content: $('#sgWikiContent').value,
      source: 'DM'
    };
    if (!page.title) {
      showToast('Die Seite braucht einen Titel.', 'warning');
      return;
    }
    try {
      if (state.editing.id) await api.updateWikiPage(campaignId, state.editing.id, page);
      else await api.saveWikiPage(campaignId, page);
      state.editing = null;
      showToast('Wiki-Seite gespeichert');
      await loadWiki();
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function deleteWiki(id) {
    const page = state.wiki.find(p => String(p.id) === String(id));
    if (!page) return;
    if (!confirm(`Wiki-Seite „${page.title}“ löschen? Das lässt sich nicht rückgängig machen.`)) return;
    try {
      await api.deleteWikiPage(campaignId, id);
      showToast('Wiki-Seite gelöscht');
      await loadWiki();
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  // ---------- Export und Import (JSON) ----------

  async function exportJson() {
    try {
      const count = await exportWiki(campaignId, campaignName);
      showToast(`${count} Wiki-Seite${count === 1 ? '' : 'n'} exportiert`);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function importJson(input) {
    const file = input.files?.[0];
    if (!file || state.importing) return;
    state.importing = true;
    renderWiki();
    try {
      const result = await importWiki(campaignId, file);
      if (result) showToast(result.message, result.type, result.type === 'error' ? 10000 : undefined);
    } catch (e) {
      showToast(e.message, 'error', 8000);
    }
    state.importing = false;
    if (!state.closed) await loadWiki();
  }

  function renderContextLine() {
    const line = $('#sgContext');
    if (!line) return;
    const kind = STORY_KINDS.find(k => k.id === state.kind) || STORY_KINDS[0];
    const ctx = state.context
      ? `Letzter Auftrag: ${state.context.wikiPages} Wiki-Seiten, davon ${state.context.wikiPagesInFull} im Volltext.`
      : `Kontext: deine Story und ${state.wiki.length} Wiki-Seite${state.wiki.length === 1 ? '' : 'n'}.`;
    line.textContent = `${ctx} Länge des Story-Teils: höchstens ${kind.limit} Zeichen, ${kind.replaces ? 'ersetzt die Story' : 'wird angehängt'}.`;
  }

  // ---------- Generieren ----------

  function updateButtons() {
    const generate = $('#sgGenerate');
    const stop = $('#sgStop');
    if (!generate) return;
    generate.disabled = state.generating || !connected();
    generate.textContent = state.generating ? 'Schreibt …' : 'Generieren';
    stop.hidden = !state.generating;
  }

  function scheduleStreamRender() {
    if (streamTimer) return;
    streamTimer = setTimeout(() => {
      streamTimer = null;
      if (!state.closed) renderDraft();
    }, 60);
  }

  async function generate(avoid = []) {
    if (state.generating || !connected()) return;
    const model = state.model[state.provider] || $('#sgModel')?.value;
    if (!model) {
      showToast('Bitte ein Modell wählen.', 'warning');
      return;
    }
    state.kind = $('#sgKind').value;
    Object.assign(state, {
      generating: true, raw: '', parsed: null, stopReason: null, genError: '', applied: false,
      check: { status: 'idle' }, lastAvoid: avoid, genProvider: state.provider, genKind: state.kind
    });
    if (checkAbort) checkAbort.abort();
    generateAbort = new AbortController();
    updateButtons();
    renderDraft();
    try {
      await api.streamGenerate(campaignId, {
        provider: state.provider,
        model,
        kind: state.kind,
        wish: $('#sgWish').value,
        avoid
      }, event => {
        if (event.type === 'context') {
          state.context = event;
          renderContextLine();
        } else if (event.type === 'delta') {
          state.raw += event.text || '';
          scheduleStreamRender();
        } else if (event.type === 'done') {
          state.stopReason = event.stopReason;
        } else if (event.type === 'error') {
          state.genError = event.text || 'Fehler bei der Generierung.';
        }
      }, generateAbort.signal);
    } catch (e) {
      state.genError = e.name === 'AbortError' ? 'Abgebrochen.' : e.message;
    }
    generateAbort = null;
    state.generating = false;
    if (state.closed) return;
    state.parsed = parseStoryOutput(state.raw);
    if (!state.genError && state.stopReason === 'cancelled') state.genError = 'Abgebrochen.';
    updateButtons();
    renderDraft();
    if (!state.genError && state.parsed.found) runCheck();
  }

  function checkText() {
    const parsed = state.parsed;
    const wiki = parsed.wiki.map(page => `${page.title}: ${page.content}`).join('\n');
    return (parsed.story + '\n\n' + wiki).trim().slice(0, 20000);
  }

  async function runCheck() {
    if (!state.parsed?.found) return;
    if (checkAbort) checkAbort.abort();
    checkAbort = new AbortController();
    state.check = { status: 'running', waits: 0 };
    renderDraft();
    try {
      await api.streamCheck(campaignId, { provider: state.genProvider || state.provider, text: checkText() }, event => {
        if (event.type === 'result') state.check = { status: 'done', result: event.result };
        else if (event.type === 'error') state.check = { status: 'error', message: event.text || 'Prüfung fehlgeschlagen.' };
        else if (event.type === 'wait' && state.check.status === 'running') {
          state.check.waits += 1;
          renderDraft();
        }
      }, checkAbort.signal);
      if (state.check.status === 'running') state.check = { status: 'error', message: 'Die Prüfung hat keine Antwort geliefert.' };
    } catch (e) {
      if (e.name === 'AbortError') return;
      state.check = { status: 'error', message: e.message };
    }
    checkAbort = null;
    if (!state.closed) renderDraft();
  }

  // ---------- Entwurf anzeigen ----------

  function renderCheck() {
    const check = state.check;
    if (check.status === 'running') {
      return `<div class="cc-ai-note is-info sg-check">⏳ Originalitäts-Check läuft (Websuche nach vorhandenen Geschichten) …${check.waits ? ` ${check.waits * 10} s` : ''}</div>`;
    }
    if (check.status === 'error') {
      return `<div class="cc-ai-note sg-check">⚠ Nicht geprüft: ${esc(check.message)}
              <button type="button" class="cc-ai-inline-btn" data-action="recheck">Erneut prüfen</button></div>`;
    }
    if (check.status !== 'done') return '';
    const result = check.result || {};
    const info = verdictInfo(result.verdict);
    const hits = (result.hits || []).map(hit => `
              <li>${esc(hit.element || '–')} → <strong>${esc(hit.work || 'unbekanntes Werk')}</strong>${hit.reason ? ` – ${esc(hit.reason)}` : ''}${hit.url ? ` <a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">Quelle ↗</a>` : ''}</li>`).join('');
    const sources = (result.sources || []).slice(0, 6).map(source =>
      `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(preview(source.title || source.url))}</a>`).join(' · ');
    return `
            <div class="cc-ai-note sg-check sg-verdict-${info.tone}" data-verdict="${esc(result.verdict || 'UNKLAR')}">
              <strong>${info.tone === 'ok' ? '✓' : '⚠'} ${esc(info.label)}</strong>
              ${result.summary ? `<div>${esc(result.summary)}</div>` : ''}
              ${hits ? `<ul class="sg-hits">${hits}</ul>` : ''}
              <div class="sg-small">Geprüft mit ${esc(result.model || '')}, ${esc(String(result.searches ?? 0))} Websuche(n).${sources ? ' Quellen: ' + sources : ''}</div>
              ${info.blocksApply ? '<div><strong>Dieser Entwurf kann nicht übernommen werden.</strong> Lass ihn ohne diese Elemente neu schreiben.</div>' : ''}
              ${result.verdict !== 'ORIGINAL' && (result.hits || []).length ? '<button type="button" class="dk-btn-primary sg-regen" data-action="regenerate">Neu generieren ohne diese Elemente</button>' : ''}
            </div>`;
  }

  function applyBlocked() {
    if (state.generating || state.genError || !state.parsed?.found) return true;
    if (state.check.status === 'running' || state.check.status === 'idle') return true;
    return state.check.status === 'done' && verdictInfo(state.check.result?.verdict).blocksApply;
  }

  function renderDraft() {
    const box = $('#sgDraft');
    if (!box) return;
    if (state.generating) {
      box.innerHTML = state.raw
        ? `<pre class="sg-stream">${esc(state.raw)}</pre>`
        : '<p>Die KI liest Story und Wiki und schreibt …</p>';
      const pre = box.querySelector('.sg-stream');
      if (pre) pre.scrollTop = pre.scrollHeight;
      return;
    }
    if (!state.parsed && !state.genError) {
      box.innerHTML = '<p>Noch kein Entwurf.</p>';
      return;
    }
    const parsed = state.parsed || { found: false, wiki: [] };
    const parts = [];
    if (state.genError) parts.push(`<div class="cc-ai-note is-error">${esc(state.genError)}</div>`);
    if (!parsed.found) {
      if (state.raw) {
        parts.push('<div class="cc-ai-note is-error">Die Antwort hatte nicht das erwartete Format. Bitte neu generieren.</div>');
        parts.push(`<details class="cc-ai-preview"><summary>Antwort ansehen</summary><pre class="sg-stream">${esc(state.raw)}</pre></details>`);
      }
      box.innerHTML = parts.join('');
      return;
    }
    if (state.stopReason === 'max_tokens' || !parsed.complete) {
      parts.push('<div class="cc-ai-note">⚠ Die Antwort ist unvollständig (abgeschnitten). Prüfe sie genau oder generiere neu.</div>');
    }
    parts.push(renderCheck());

    const kind = STORY_KINDS.find(k => k.id === state.genKind) || STORY_KINDS[0];
    const blocked = applyBlocked();
    const over = parsed.story.length > kind.limit;
    if (parsed.story) {
      parts.push(`
            <div class="sg-story-head">Story-Teil <span class="sg-small">${parsed.story.length} / ${kind.limit} Zeichen${over ? ' – länger als vorgesehen' : ''}</span></div>
            <div class="sg-story">${esc(parsed.story)}</div>
            <div class="cc-ai-actions">
              <button type="button" class="dk-btn-primary" data-action="apply-replace" ${blocked ? 'disabled' : ''}>Story ersetzen</button>
              <button type="button" class="dk-btn-ghost" data-action="apply-append" ${blocked ? 'disabled' : ''}>An Story anhängen</button>
              ${state.applied ? '<span class="sg-ok">✓ Ins Formular übernommen – zum Speichern „Aktualisieren“ klicken.</span>' : ''}
            </div>`);
    }

    if (parsed.wiki.length) {
      const items = parsed.wiki.map((page, index) => {
        const { state: pageState } = proposalState(page, state.wiki);
        const label = pageState === 'neu' ? 'neu' : pageState === 'geändert' ? 'ändert Seite' : 'unverändert';
        return `
              <li class="sg-proposal">
                <label>
                  <input type="checkbox" data-proposal="${index}" ${pageState === 'gleich' ? '' : 'checked'} ${blocked ? 'disabled' : ''} />
                  <span class="sg-badge">${esc(CATEGORY_LABELS[page.category] || page.category)}</span>
                  <strong>${esc(page.title)}</strong> <span class="sg-small">(${label}${page.content.length > WIKI_CONTENT_MAX ? ', wird gekürzt' : ''})</span>
                </label>
                <details><summary>${esc(preview(page.content))}</summary><div class="sg-wiki-content">${esc(page.content)}</div></details>
              </li>`;
      }).join('');
      parts.push(`
            <div class="sg-story-head">Vorschläge fürs Story-Wiki (${parsed.wiki.length})</div>
            <ul class="sg-proposals">${items}</ul>
            <div class="cc-ai-actions">
              <button type="button" class="dk-btn-primary" data-action="apply-wiki" ${blocked ? 'disabled' : ''}>Ausgewählte ins Wiki übernehmen</button>
            </div>`);
    }

    if (parsed.hint) {
      parts.push(`<div class="cc-ai-note is-info"><strong>Hinweis der KI:</strong> ${esc(parsed.hint)}</div>`);
    }
    box.innerHTML = parts.join('');
  }

  // ---------- Übernehmen ----------

  function confirmUnchecked() {
    if (state.check.status === 'error') {
      return confirm('Der Entwurf wurde nicht auf Übernahmen geprüft. Trotzdem übernehmen?');
    }
    if (state.check.status === 'done' && state.check.result?.verdict !== 'ORIGINAL') {
      return confirm('Die Prüfung hat Ähnlichkeiten mit vorhandenen Werken gefunden. Trotzdem übernehmen?');
    }
    return true;
  }

  function applyStory(mode) {
    if (applyBlocked() || !confirmUnchecked()) return;
    const current = getStory() || '';
    if (mode === 'replace' && current.trim() && !confirm('Die bisherige Story im Formular wird ersetzt. Fortfahren?')) return;
    const combined = combineStory(current, state.parsed.story, mode);
    if (combined.tooLong) {
      showToast(`Die Story wäre ${combined.length} Zeichen lang (max. ${STORY_MAX_LENGTH}). Kürze sie oder nutze „Story ersetzen“.`, 'error');
      return;
    }
    onApplyStory(combined.text);
    state.applied = true;
    showToast('Story ins Formular übernommen – zum Speichern „Aktualisieren“ klicken');
    renderDraft();
  }

  async function applyWiki() {
    if (applyBlocked() || !confirmUnchecked()) return;
    const selected = [...overlay.querySelectorAll('input[data-proposal]:checked')]
      .map(input => state.parsed.wiki[Number(input.dataset.proposal)])
      .filter(Boolean);
    if (!selected.length) {
      showToast('Keine Wiki-Seite ausgewählt.', 'warning');
      return;
    }
    let saved = 0;
    for (const page of selected) {
      try {
        await api.saveWikiPage(campaignId, {
          category: page.category,
          title: page.title,
          content: page.content.slice(0, WIKI_CONTENT_MAX),
          source: 'KI'
        });
        saved += 1;
      } catch (e) {
        showToast(`„${page.title}“: ${e.message}`, 'error');
      }
    }
    if (saved) showToast(`${saved} Wiki-Seite${saved === 1 ? '' : 'n'} übernommen`);
    await loadWiki();
  }

  // ---------- Ereignisse ----------

  const close = () => {
    if (state.closed) return;
    state.closed = true;
    if (generateAbort) generateAbort.abort();
    if (checkAbort) checkAbort.abort();
    if (streamTimer) clearTimeout(streamTimer);
    doc.removeEventListener('keydown', onKeydown, true);
    overlay.remove();
    if (returnFocus && typeof returnFocus.focus === 'function' && doc.contains(returnFocus)) returnFocus.focus();
  };

  const onKeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  overlay.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (action === 'connect') connect();
    else if (action === 'disconnect') disconnect();
    else if (action === 'apply-replace') applyStory('replace');
    else if (action === 'apply-append') applyStory('append');
    else if (action === 'apply-wiki') applyWiki();
    else if (action === 'recheck') runCheck();
    else if (action === 'regenerate') {
      const avoid = [...new Set([...(state.lastAvoid || []), ...avoidListFrom(state.check.result)])];
      generate(avoid);
    } else if (action === 'wiki-new') {
      state.editing = { id: null, category: 'NSC', title: '', content: '' };
      renderWiki();
      $('#sgWikiTitle')?.focus();
    } else if (action === 'wiki-edit') {
      const page = state.wiki.find(p => String(p.id) === button.dataset.id);
      if (page && !state.importing) {
        state.editing = { id: page.id, category: page.category, title: page.title, content: page.content || '' };
        renderWiki();
      }
    } else if (action === 'wiki-cancel') {
      state.editing = null;
      renderWiki();
    } else if (action === 'wiki-save') saveWikiFromForm();
    else if (action === 'wiki-delete') deleteWiki(button.dataset.id);
    else if (action === 'wiki-export') exportJson();
    else if (action === 'wiki-import') $('#sgWikiFile').click();
  });

  overlay.addEventListener('change', event => {
    if (event.target.id === 'sgProvider') {
      state.provider = event.target.value;
      state.connectionError = '';
      renderConnection();
      if (connected() && !state.models[state.provider]) loadModels(state.provider);
    } else if (event.target.id === 'sgModel') {
      state.model[state.provider] = event.target.value;
    } else if (event.target.id === 'sgKind') {
      state.kind = event.target.value;
      renderContextLine();
    } else if (event.target.id === 'sgWikiFile') {
      importJson(event.target);
    }
  });

  overlay.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.id === 'sgKey') {
      event.preventDefault();
      connect();
    }
  });

  let pointerDownOnBackdrop = false;
  overlay.addEventListener('mousedown', event => { pointerDownOnBackdrop = event.target === overlay; });
  overlay.addEventListener('click', event => {
    if (event.target === overlay && pointerDownOnBackdrop && !state.generating) close();
    pointerDownOnBackdrop = false;
  });

  doc.addEventListener('keydown', onKeydown, true);
  $('#sgClose').addEventListener('click', close);
  $('#sgDone').addEventListener('click', close);
  $('#sgGenerate').addEventListener('click', () => generate([]));
  $('#sgStop').addEventListener('click', () => { if (generateAbort) generateAbort.abort(); });

  renderContextLine();
  const ready = Promise.all([
    api.getStoryAiInfo(campaignId).then(info => { state.info = info; }).catch(() => {}),
    loadStatus(),
    loadWiki()
  ]).then(() => { if (!state.closed) renderConnection(); });

  return { close, element: overlay, ready, state };
}
