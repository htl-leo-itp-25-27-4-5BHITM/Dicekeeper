/**
 * Story-Wiki als Netzwerk-Graph (versteckte Seite, nur per URL: #/campaign/:id/wiki).
 *
 * Seiten sind Knoten (Farbe = Kategorie, Größe = Zahl der Verbindungen). Eine Linie entsteht, wenn eine
 * Seite eine andere beim Namen nennt. Klick zeigt die Seite rechts an, dort kann der DM bearbeiten,
 * löschen und neue Seiten anlegen. Das Backend erlaubt das nur dem DM der Kampagne.
 */
import { requirePlayer } from '../services/auth.js';
import { esc } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';
import { deleteWikiPage, listWiki, saveWikiPage, updateWikiPage } from '../services/storyAiApi.js';
import { CATEGORY_LABELS, STORY_WIKI_CATEGORIES, WIKI_CONTENT_MAX, WIKI_TITLE_MAX } from '../services/storyAiFormat.js';
import { exportWiki, importWiki } from '../services/storyWikiTransfer.js';
import { CATEGORY_COLORS, buildGraph, createLayout, matchingIds } from '../services/storyWikiGraph.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const LABEL_MAX = 24;
const DRAG_THRESHOLD = 4;

function shortLabel(title) {
  const text = String(title || '');
  return text.length > LABEL_MAX ? text.slice(0, LABEL_MAX - 1) + '…' : text;
}

function formatDate(ms) {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' });
  } catch (e) {
    return '';
  }
}

export default async function StoryWikiView({ id }) {
  const player = requirePlayer();
  if (!player) return;
  const campaignId = id;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  app.innerHTML = renderHeader() + `
    <div class="sw-page">
      <div class="sw-top">
        <div class="sw-heading">
          <a href="#/campaign/${encodeURIComponent(campaignId)}" class="sw-back">← Zur Kampagne</a>
          <h1 class="sw-title">Story-Wiki</h1>
          <p class="sw-sub" id="swSub">Lade …</p>
        </div>
        <div class="sw-tools">
          <input type="search" id="swSearch" class="sw-search" placeholder="Seiten durchsuchen …" aria-label="Seiten durchsuchen" />
          <button type="button" class="btn btn-secondary" id="swRelayout">Neu anordnen</button>
          <button type="button" class="btn btn-secondary" id="swExport" title="Alle Seiten als JSON-Datei speichern" disabled>Als JSON exportieren</button>
          <button type="button" class="btn btn-secondary" id="swImport" title="Seiten aus einer JSON-Datei übernehmen">JSON importieren</button>
          <input type="file" id="swImportFile" accept=".json,application/json" hidden />
          <button type="button" class="btn btn-primary" id="swNew">+ Neue Seite</button>
        </div>
      </div>
      <div class="sw-legend" id="swLegend" role="group" aria-label="Kategorien ein- und ausblenden"></div>
      <div class="sw-main">
        <div class="sw-graph-wrap" id="swGraphWrap">
          <svg id="swGraph" class="sw-graph" role="group" aria-label="Netzwerk der Wiki-Seiten">
            <g id="swViewport"><g id="swEdges"></g><g id="swNodes"></g></g>
          </svg>
          <div class="sw-zoom" role="group" aria-label="Zoom">
            <button type="button" data-zoom="1.3" aria-label="Vergrößern">+</button>
            <button type="button" data-zoom="0.77" aria-label="Verkleinern">−</button>
          </div>
          <div class="sw-empty" id="swEmpty" hidden></div>
          <div class="sw-hint">Seite ziehen: verschieben · Hintergrund ziehen: Ansicht bewegen · Mausrad oder +/−: zoomen</div>
        </div>
        <aside class="sw-panel" id="swPanel" aria-live="polite"></aside>
      </div>
      <details class="sw-list">
        <summary>Alle Seiten als Liste</summary>
        <div id="swList"></div>
      </details>
    </div>`;
  initHeader();

  const $ = selector => app.querySelector(selector);
  const svg = $('#swGraph');
  const viewport = $('#swViewport');
  const edgeLayer = $('#swEdges');
  const nodeLayer = $('#swNodes');
  const wrap = $('#swGraphWrap');

  const state = {
    destroyed: false,
    campaignName: '',
    pages: [],
    graph: null,
    layout: null,
    selectedId: null,
    editing: null, // { id|null, category, title, content }
    importing: false,
    hidden: new Set(),
    query: '',
    view: { x: 0, y: 0, k: 1 },
    error: ''
  };
  let frame = null;
  const nodeEls = new Map();
  const edgeEls = [];

  // ---------- Daten ----------

  async function loadCampaignName() {
    try {
      const res = await fetch('/api/campaign/' + encodeURIComponent(campaignId), { cache: 'no-store' });
      if (res.ok) {
        const campaign = await res.json();
        state.campaignName = campaign.name || '';
      }
    } catch (e) { /* Name ist nur Zierde */ }
  }

  async function loadPages({ keepPositions = true } = {}) {
    try {
      state.pages = await listWiki(campaignId);
      state.error = '';
    } catch (e) {
      state.pages = [];
      state.error = e.message;
    }
    if (state.destroyed) return;
    if (state.selectedId != null && !state.pages.some(page => page.id === state.selectedId)) state.selectedId = null;
    rebuild(keepPositions);
    renderAll();
  }

  const pageById = pageId => state.pages.find(page => page.id === pageId);

  // ---------- Graph ----------

  function size() {
    return { width: Math.max(300, wrap.clientWidth || 800), height: Math.max(300, wrap.clientHeight || 560) };
  }

  function rebuild(keepPositions) {
    const positions = new Map();
    if (keepPositions && state.layout) {
      for (const node of state.layout.nodes) positions.set(node.id, { x: node.x, y: node.y });
    }
    const { width, height } = size();
    state.graph = buildGraph(state.pages);
    state.layout = createLayout(state.graph, { width, height, positions });
    if (!positions.size) {
      state.layout.settle(400);
      fitView();
    }
    drawElements();
    startAnimation();
  }

  function drawElements() {
    edgeLayer.textContent = '';
    nodeLayer.textContent = '';
    nodeEls.clear();
    edgeEls.length = 0;
    for (const edge of state.layout.edges) {
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('class', 'sw-edge' + (edge.mutual ? ' is-mutual' : ''));
      edgeLayer.appendChild(line);
      edgeEls.push({ edge, line });
    }
    for (const node of state.layout.nodes) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'sw-node');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${CATEGORY_LABELS[node.category] || node.category}: ${node.title}, ${node.degree} Verbindung${node.degree === 1 ? '' : 'en'}`);
      g.dataset.id = String(node.id);
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('r', String(node.r));
      circle.setAttribute('fill', CATEGORY_COLORS[node.category] || CATEGORY_COLORS.SONSTIGES);
      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('class', 'sw-label');
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('dy', String(node.r + 15));
      label.textContent = shortLabel(node.title);
      const title = document.createElementNS(SVG_NS, 'title');
      title.textContent = node.title;
      g.append(circle, label, title);
      nodeLayer.appendChild(g);
      nodeEls.set(node.id, g);
    }
    updatePositions();
    updateHighlight();
  }

  function updatePositions() {
    for (const { edge, line } of edgeEls) {
      line.setAttribute('x1', edge.a.x.toFixed(1));
      line.setAttribute('y1', edge.a.y.toFixed(1));
      line.setAttribute('x2', edge.b.x.toFixed(1));
      line.setAttribute('y2', edge.b.y.toFixed(1));
    }
    for (const node of state.layout.nodes) {
      nodeEls.get(node.id)?.setAttribute('transform', `translate(${node.x.toFixed(1)},${node.y.toFixed(1)})`);
    }
  }

  function applyView() {
    const { x, y, k } = state.view;
    viewport.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k.toFixed(3)})`);
  }

  function fitView() {
    if (!state.layout || !state.layout.nodes.length) {
      state.view = { x: 0, y: 0, k: 1 };
      applyView();
      return;
    }
    const { width, height } = size();
    const box = state.layout.bounds();
    const pad = 50;
    const k = Math.max(0.3, Math.min(1.6, Math.min(
      (width - pad * 2) / Math.max(1, box.maxX - box.minX),
      (height - pad * 2) / Math.max(1, box.maxY - box.minY))));
    state.view = {
      k,
      x: width / 2 - ((box.minX + box.maxX) / 2) * k,
      y: height / 2 - ((box.minY + box.maxY) / 2) * k
    };
    applyView();
  }

  function startAnimation() {
    if (frame || state.destroyed) return;
    const tick = () => {
      frame = null;
      if (state.destroyed || !state.layout) return;
      const moving = state.layout.step();
      updatePositions();
      if (moving || dragging) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function neighborsOf(pageId) {
    const set = new Set();
    if (pageId == null || !state.graph) return set;
    for (const other of state.graph.outgoing.get(pageId) || []) set.add(other);
    for (const other of state.graph.incoming.get(pageId) || []) set.add(other);
    return set;
  }

  function updateHighlight() {
    const matches = matchingIds(state.pages, state.query);
    const neighbors = neighborsOf(state.selectedId);
    const focus = state.selectedId != null;
    for (const node of state.layout?.nodes || []) {
      const el = nodeEls.get(node.id);
      if (!el) continue;
      const hidden = state.hidden.has(node.category);
      const isSelected = node.id === state.selectedId;
      const dim = (matches && !matches.has(node.id)) || (focus && !isSelected && !neighbors.has(node.id));
      el.classList.toggle('is-hidden', hidden);
      el.classList.toggle('is-selected', isSelected);
      el.classList.toggle('is-dim', !hidden && dim);
      el.classList.toggle('is-match', Boolean(matches && matches.has(node.id)));
    }
    for (const { edge, line } of edgeEls) {
      const hidden = state.hidden.has(edge.a.category) || state.hidden.has(edge.b.category);
      const active = focus && (edge.source === state.selectedId || edge.target === state.selectedId);
      line.classList.toggle('is-hidden', hidden);
      line.classList.toggle('is-active', active);
      line.classList.toggle('is-dim', focus && !active);
    }
  }

  // ---------- Anzeige ----------

  function renderHeaderLine() {
    const edges = state.graph ? state.graph.edges.length : 0;
    $('#swSub').textContent = state.error
      ? ''
      : `${state.campaignName ? state.campaignName + ' · ' : ''}${state.pages.length} Seite${state.pages.length === 1 ? '' : 'n'} · ${edges} Verbindung${edges === 1 ? '' : 'en'}`;
  }

  function renderLegend() {
    const counts = new Map();
    for (const page of state.pages) counts.set(page.category, (counts.get(page.category) || 0) + 1);
    $('#swLegend').innerHTML = STORY_WIKI_CATEGORIES.map(category => {
      const off = state.hidden.has(category);
      return `<button type="button" class="sw-chip ${off ? 'is-off' : ''}" data-category="${category}" aria-pressed="${!off}">
          <span class="sw-dot" style="background:${CATEGORY_COLORS[category]}"></span>${esc(CATEGORY_LABELS[category])} <span class="sw-count">${counts.get(category) || 0}</span>
        </button>`;
    }).join('');
  }

  function renderEmpty() {
    const empty = $('#swEmpty');
    if (state.error) {
      empty.hidden = false;
      empty.innerHTML = `<p>${esc(state.error)}</p>`;
    } else if (!state.pages.length) {
      empty.hidden = false;
      empty.innerHTML = '<p>Das Story-Wiki ist noch leer.</p><p>Lege rechts eine Seite an oder übernimm Vorschläge im Dialog „Story mit KI“.</p>';
    } else {
      empty.hidden = true;
      empty.innerHTML = '';
    }
  }

  function pageChip(pageId) {
    const page = pageById(pageId);
    if (!page) return '';
    return `<button type="button" class="sw-link" data-select="${page.id}">
        <span class="sw-dot" style="background:${CATEGORY_COLORS[page.category] || CATEGORY_COLORS.SONSTIGES}"></span>${esc(page.title)}</button>`;
  }

  function renderPanel() {
    const panel = $('#swPanel');
    if (state.error) {
      panel.innerHTML = '';
      return;
    }
    const edit = state.editing;
    if (edit) {
      panel.innerHTML = `
        <h2 class="sw-panel-title">${edit.id ? 'Seite bearbeiten' : 'Neue Seite'}</h2>
        <label class="sw-field-label" for="swCategory">Kategorie</label>
        <select id="swCategory" class="sw-input">
          ${STORY_WIKI_CATEGORIES.map(c => `<option value="${c}" ${c === edit.category ? 'selected' : ''}>${esc(CATEGORY_LABELS[c])}</option>`).join('')}
        </select>
        <label class="sw-field-label" for="swTitle">Titel</label>
        <input type="text" id="swTitle" class="sw-input" maxlength="${WIKI_TITLE_MAX}" value="${esc(edit.title)}" placeholder="z. B. Hafenmeisterin Ysolde" />
        <label class="sw-field-label" for="swContent">Inhalt <span class="sw-muted" id="swContentCount">${edit.content.length} / ${WIKI_CONTENT_MAX}</span></label>
        <textarea id="swContent" class="sw-input sw-textarea" maxlength="${WIKI_CONTENT_MAX}" rows="12"
          placeholder="Kurz und sachlich. Nenne andere Seiten beim Titel, dann erscheint eine Verbindung.">${esc(edit.content)}</textarea>
        <div class="sw-actions">
          <button type="button" class="btn btn-primary" data-action="save">Speichern</button>
          <button type="button" class="btn btn-secondary" data-action="cancel">Abbrechen</button>
        </div>`;
      return;
    }
    const page = pageById(state.selectedId);
    if (page) {
      const out = state.graph.outgoing.get(page.id) || [];
      const inc = state.graph.incoming.get(page.id) || [];
      panel.innerHTML = `
        <div class="sw-panel-cat"><span class="sw-dot" style="background:${CATEGORY_COLORS[page.category] || CATEGORY_COLORS.SONSTIGES}"></span>${esc(CATEGORY_LABELS[page.category] || page.category)}
          ${page.source === 'KI' ? '<span class="sw-badge" title="Aus einem KI-Vorschlag übernommen">KI</span>' : '<span class="sw-badge">DM</span>'}</div>
        <h2 class="sw-panel-title">${esc(page.title)}</h2>
        ${page.updatedAt ? `<p class="sw-muted">Geändert ${esc(formatDate(page.updatedAt))}</p>` : ''}
        <div class="sw-content">${page.content ? esc(page.content) : '<span class="sw-muted">Kein Inhalt.</span>'}</div>
        <h3 class="sw-panel-sub">Erwähnt (${out.length})</h3>
        <div class="sw-links">${out.length ? out.map(pageChip).join('') : '<span class="sw-muted">keine anderen Seiten</span>'}</div>
        <h3 class="sw-panel-sub">Erwähnt von (${inc.length})</h3>
        <div class="sw-links">${inc.length ? inc.map(pageChip).join('') : '<span class="sw-muted">von keiner Seite</span>'}</div>
        <div class="sw-actions">
          <button type="button" class="btn btn-primary" data-action="edit">Bearbeiten</button>
          <button type="button" class="btn btn-secondary sw-danger" data-action="delete">Löschen</button>
          <button type="button" class="btn btn-secondary" data-action="deselect">Schließen</button>
        </div>`;
      return;
    }
    const lonely = state.pages.filter(p => !(state.graph?.outgoing.get(p.id) || []).length && !(state.graph?.incoming.get(p.id) || []).length);
    const top = [...(state.graph?.nodes || [])].sort((a, b) => b.degree - a.degree).filter(n => n.degree > 0).slice(0, 5);
    panel.innerHTML = `
      <h2 class="sw-panel-title">Überblick</h2>
      <p class="sw-muted">Klicke auf einen Punkt, um die Seite zu öffnen. Linien zeigen, welche Seiten einander beim Namen nennen. Doppelte Linien: beide Seiten nennen sich gegenseitig.</p>
      ${top.length ? `<h3 class="sw-panel-sub">Am stärksten verbunden</h3><div class="sw-links">${top.map(n => pageChip(n.id)).join('')}</div>` : ''}
      ${lonely.length ? `<h3 class="sw-panel-sub">Ohne Verbindung (${lonely.length})</h3>
        <p class="sw-muted">Diese Seiten nennt niemand und sie nennen niemanden. Lohnt sich ein Bezug?</p>
        <div class="sw-links">${lonely.map(p => pageChip(p.id)).join('')}</div>` : ''}`;
  }

  function renderList() {
    const groups = STORY_WIKI_CATEGORIES
      .map(category => ({ category, pages: state.pages.filter(page => page.category === category) }))
      .filter(group => group.pages.length);
    $('#swList').innerHTML = groups.length
      ? groups.map(group => `<div class="sw-list-group"><h3>${esc(CATEGORY_LABELS[group.category])}</h3>
          <div class="sw-links">${group.pages.map(page => pageChip(page.id)).join('')}</div></div>`).join('')
      : '<p class="sw-muted">Keine Seiten.</p>';
  }

  function renderAll() {
    renderHeaderLine();
    renderLegend();
    renderEmpty();
    renderPanel();
    renderList();
    renderTransferButtons();
    updateHighlight();
  }

  // Wie im Story-KI-Dialog: Export nur mit Seiten, Import zeigt seinen Fortschritt.
  function renderTransferButtons() {
    $('#swExport').disabled = !state.pages.length;
    const importButton = $('#swImport');
    importButton.disabled = state.importing;
    importButton.textContent = state.importing ? 'Importiere …' : 'JSON importieren';
  }

  function select(pageId) {
    state.selectedId = pageId;
    state.editing = null;
    renderPanel();
    updateHighlight();
  }

  // ---------- Bearbeiten ----------

  async function save() {
    const page = {
      category: $('#swCategory').value,
      title: $('#swTitle').value.trim(),
      content: $('#swContent').value,
      source: 'DM'
    };
    if (!page.title) {
      showToast('Die Seite braucht einen Titel.', 'warning');
      return;
    }
    const button = app.querySelector('[data-action="save"]');
    if (button) button.disabled = true;
    try {
      const saved = state.editing.id
        ? await updateWikiPage(campaignId, state.editing.id, page)
        : await saveWikiPage(campaignId, page);
      state.editing = null;
      state.selectedId = saved.id;
      showToast('Wiki-Seite gespeichert');
      await loadPages();
    } catch (e) {
      showToast(e.message, 'error');
      if (button) button.disabled = false;
    }
  }

  async function remove() {
    const page = pageById(state.selectedId);
    if (!page) return;
    if (!confirm(`Wiki-Seite „${page.title}“ löschen? Das lässt sich nicht rückgängig machen.`)) return;
    try {
      await deleteWikiPage(campaignId, page.id);
      state.selectedId = null;
      showToast('Wiki-Seite gelöscht');
      await loadPages();
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  function startEdit(page) {
    if (state.importing) return; // der Import lädt die Ansicht danach neu
    state.editing = page
      ? { id: page.id, category: page.category, title: page.title, content: page.content || '' }
      : { id: null, category: 'NSC', title: '', content: '' };
    renderPanel();
    $('#swTitle')?.focus();
  }

  // ---------- Export und Import (JSON) ----------

  async function exportJson() {
    try {
      const count = await exportWiki(campaignId, state.campaignName);
      showToast(`${count} Wiki-Seite${count === 1 ? '' : 'n'} exportiert`);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function importJson(input) {
    const file = input.files?.[0];
    if (!file || state.importing) return;
    state.importing = true;
    renderTransferButtons();
    try {
      const result = await importWiki(campaignId, file);
      if (result) showToast(result.message, result.type, result.type === 'error' ? 10000 : undefined);
    } catch (e) {
      showToast(e.message, 'error', 8000);
    }
    state.importing = false;
    if (state.destroyed) return;
    input.value = ''; // gleiche Datei nochmals wählbar
    renderTransferButtons();
    await loadPages();
  }

  // ---------- Ziehen, Verschieben, Zoomen ----------

  let dragging = null; // { kind: 'node'|'pan', node?, startX, startY, moved, viewX, viewY }

  function toGraph(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left - state.view.x) / state.view.k,
      y: (clientY - rect.top - state.view.y) / state.view.k
    };
  }

  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const nodeEl = event.target.closest('.sw-node');
    const node = nodeEl ? state.layout?.byId.get(Number(nodeEl.dataset.id)) : null;
    dragging = node
      ? { kind: 'node', node, startX: event.clientX, startY: event.clientY, moved: false }
      : { kind: 'pan', startX: event.clientX, startY: event.clientY, moved: false, viewX: state.view.x, viewY: state.view.y };
    svg.setPointerCapture?.(event.pointerId);
    svg.classList.add('is-dragging');
  });

  svg.addEventListener('pointermove', event => {
    if (!dragging) return;
    const dx = event.clientX - dragging.startX;
    const dy = event.clientY - dragging.startY;
    if (!dragging.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragging.moved = true;
    if (dragging.kind === 'node') {
      const p = toGraph(event.clientX, event.clientY);
      dragging.node.fixed = true;
      dragging.node.x = p.x;
      dragging.node.y = p.y;
      state.layout.reheat(0.25);
      updatePositions();
      startAnimation();
    } else {
      state.view.x = dragging.viewX + dx;
      state.view.y = dragging.viewY + dy;
      applyView();
    }
  });

  const endDrag = event => {
    if (!dragging) return;
    const drag = dragging;
    dragging = null;
    svg.releasePointerCapture?.(event.pointerId);
    svg.classList.remove('is-dragging');
    if (drag.kind === 'node') {
      drag.node.fixed = false;
      if (!drag.moved) select(drag.node.id);
    } else if (!drag.moved && state.selectedId != null && !state.editing) {
      select(null);
    }
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  function zoomBy(factor, mx = size().width / 2, my = size().height / 2) {
    const k = Math.max(0.25, Math.min(3, state.view.k * factor));
    state.view.x = mx - ((mx - state.view.x) / state.view.k) * k;
    state.view.y = my - ((my - state.view.y) / state.view.k) * k;
    state.view.k = k;
    applyView();
  }

  svg.addEventListener('wheel', event => {
    event.preventDefault();
    const rect = svg.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    zoomBy(Math.exp(-event.deltaY * 0.0015), mx, my);
  }, { passive: false });

  svg.addEventListener('keydown', event => {
    const nodeEl = event.target.closest?.('.sw-node');
    if (nodeEl && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      select(Number(nodeEl.dataset.id));
    }
  });

  // ---------- Knöpfe ----------

  app.addEventListener('click', event => {
    const chip = event.target.closest('[data-category]');
    if (chip) {
      const category = chip.dataset.category;
      if (state.hidden.has(category)) state.hidden.delete(category);
      else state.hidden.add(category);
      renderLegend();
      updateHighlight();
      return;
    }
    const link = event.target.closest('[data-select]');
    if (link) {
      select(Number(link.dataset.select));
      return;
    }
    const zoomButton = event.target.closest('[data-zoom]');
    if (zoomButton) {
      zoomBy(Number(zoomButton.dataset.zoom));
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'edit') startEdit(pageById(state.selectedId));
    else if (action === 'delete') remove();
    else if (action === 'deselect') select(null);
    else if (action === 'save') save();
    else if (action === 'cancel') {
      state.editing = null;
      renderPanel();
    }
  });

  app.addEventListener('input', event => {
    if (event.target.id === 'swSearch') {
      state.query = event.target.value;
      updateHighlight();
    } else if (event.target.id === 'swContent') {
      const count = $('#swContentCount');
      if (count) count.textContent = `${event.target.value.length} / ${WIKI_CONTENT_MAX}`;
    }
  });

  $('#swNew').addEventListener('click', () => startEdit(null));
  $('#swExport').addEventListener('click', exportJson);
  $('#swImport').addEventListener('click', () => {
    if (state.editing) showToast('Bitte zuerst die offene Seite speichern oder abbrechen.', 'warning');
    else $('#swImportFile').click();
  });
  $('#swImportFile').addEventListener('change', event => importJson(event.target));
  $('#swRelayout').addEventListener('click', () => {
    rebuild(false);
  });

  const onResize = () => {
    if (!state.layout) return;
    const { width, height } = size();
    state.layout.width = width;
    state.layout.height = height;
  };
  window.addEventListener('resize', onResize);

  await loadCampaignName();
  if (state.destroyed) return undefined;
  await loadPages({ keepPositions: false });

  return () => {
    state.destroyed = true;
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
    destroyHeader();
  };
}
