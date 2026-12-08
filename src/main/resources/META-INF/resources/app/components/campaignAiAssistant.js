/**
 * KI-Assistent in "Kampagne erstellen".
 *
 * Der DM kopiert einen Prompt in eine externe KI (Claude, ChatGPT, …),
 * beantwortet dort deren Rückfragen und fügt das Ergebnis hier wieder ein.
 * Dicekeeper liest daraus Titel, Max Spieler, Beschreibung und Story und
 * füllt damit das Formular. Es wird nichts an eine KI gesendet und nichts
 * gespeichert, bevor der DM selbst auf "Speichern" klickt.
 */
import { showToast } from './toast.js';
import { esc } from '../services/utils.js';
import {
  CAMPAIGN_BLOCK_END,
  CAMPAIGN_BLOCK_START,
  CAMPAIGN_LIMITS,
  FIELD_LABELS,
  FIELD_ORDER,
  buildCampaignPrompt,
  buildShortenPrompt,
  parseCampaignResult,
  toFormValues
} from '../services/campaignAiPrompt.js';

export const RESULT_DRAFT_KEY = 'dicekeeper:campaign-ai:result';

export const AI_CHAT_LINKS = Object.freeze([
  { label: 'ChatGPT öffnen', href: 'https://chatgpt.com/' },
  { label: 'Claude öffnen', href: 'https://claude.ai/new' }
]);

const PREVIEW_CHARS = 160;

/** Hinweiskarte oben im Formular. */
export function renderCampaignAiEntry() {
  return `
        <div class="cc-ai-entry" id="ccAiEntry">
          <span class="cc-ai-entry-icon" aria-hidden="true">✨</span>
          <div class="cc-ai-entry-text">
            <div class="cc-ai-entry-title">Kampagne mit KI erstellen</div>
            <div class="cc-ai-entry-sub">Prompt kopieren, die Fragen deiner KI beantworten, Ergebnis einfügen – Titel, Spieler, Beschreibung und Story werden ausgefüllt.</div>
          </div>
          <button type="button" class="btn btn-secondary cc-ai-entry-btn" id="ccAiOpen" aria-haspopup="dialog">KI-Assistent öffnen</button>
        </div>`;
}

/** Kopiert Text in die Zwischenablage, mit Fallback für unsichere Kontexte. */
export async function copyToClipboard(text, { nav = globalThis.navigator, doc = document } = {}) {
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return true;
    } catch {
      // weiter mit dem alten Weg (z. B. http ohne Clipboard-Berechtigung)
    }
  }
  const field = doc.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
  doc.body.appendChild(field);
  field.select();
  try {
    return Boolean(doc.execCommand && doc.execCommand('copy'));
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

function readDraft(storage) {
  try {
    return storage?.getItem(RESULT_DRAFT_KEY) || '';
  } catch {
    return '';
  }
}

function writeDraft(storage, value) {
  try {
    if (value) storage?.setItem(RESULT_DRAFT_KEY, value);
    else storage?.removeItem(RESULT_DRAFT_KEY);
  } catch {
    // Speicher voll oder gesperrt – der Entwurf ist nur eine Bequemlichkeit.
  }
}

function defaultStorage() {
  try {
    return globalThis.sessionStorage || null;
  } catch {
    return null;
  }
}

function listLabels(fields) {
  const labels = fields.map(field => `„${FIELD_LABELS[field]}“`);
  if (labels.length <= 1) return labels.join('');
  return labels.slice(0, -1).join(', ') + ' und ' + labels[labels.length - 1];
}

function previewText(value) {
  const flat = String(value).replace(/\s+/g, ' ').trim();
  return flat.length > PREVIEW_CHARS ? flat.slice(0, PREVIEW_CHARS - 1) + '…' : flat;
}

function renderFieldRow(field, parsed) {
  const value = parsed.fields[field];
  const label = FIELD_LABELS[field];
  const limit = CAMPAIGN_LIMITS[field];

  if (value === undefined) {
    const reason = parsed.invalid.includes(field) ? 'keine gültige Zahl' : 'nicht gefunden';
    return `
              <li class="cc-ai-field is-missing" data-field="${field}">
                <span class="cc-ai-field-label">${label}</span>
                <span class="cc-ai-field-value">${reason} – bleibt unverändert</span>
                <span class="cc-ai-field-count"></span>
              </li>`;
  }

  const isText = typeof value === 'string';
  const over = isText && limit && value.length > limit;
  const count = isText && limit ? `${value.length} / ${limit}${over ? ' · wird gekürzt' : ''}` : '';
  return `
              <li class="cc-ai-field${over ? ' is-over' : ''}" data-field="${field}">
                <span class="cc-ai-field-label">${label}</span>
                <span class="cc-ai-field-value">${esc(isText ? previewText(value) : String(value))}</span>
                <span class="cc-ai-field-count">${count}</span>
              </li>`;
}

/** Vorschau des eingefügten Ergebnisses. */
export function renderParsedPreview(parsed, known = {}) {
  if (!parsed) return '';
  if (!parsed.found) {
    return `
            <div class="cc-ai-note is-error" role="status">
              Kein Dicekeeper-Block erkannt. Kopiere den Block von <code class="cc-ai-code">${esc(CAMPAIGN_BLOCK_START)}</code>
              bis <code class="cc-ai-code">${esc(CAMPAIGN_BLOCK_END)}</code> aus der Antwort der KI – oder einfach die ganze Antwort.
            </div>`;
  }

  const notes = [];
  if (parsed.tooLong.length > 0) {
    const fields = parsed.tooLong.map(item => item.field);
    notes.push(`
            <div class="cc-ai-note" data-note="too-long">
              ⚠ ${listLabels(fields)} ${fields.length === 1 ? 'ist' : 'sind'} zu lang und ${fields.length === 1 ? 'wird' : 'werden'} beim Übernehmen gekürzt.
              Sauberer ist es, die KI kürzen zu lassen:
              <button type="button" class="cc-ai-inline-btn" data-action="copy-shorten">Kürz-Anweisung kopieren</button>
            </div>`);
  }

  const replaced = ['name', 'description', 'story']
    .filter(field => parsed.fields[field] !== undefined && String(known[field] ?? '').trim());
  if (replaced.length > 0) {
    notes.push(`
            <div class="cc-ai-note is-info" data-note="replace">
              Deine bisherigen Einträge in ${listLabels(replaced)} werden ersetzt.
            </div>`);
  }

  return `
            <ul class="cc-ai-fields" aria-label="Erkannte Felder">${FIELD_ORDER.map(field => renderFieldRow(field, parsed)).join('')}
            </ul>${notes.join('')}`;
}

function renderModal(prompt, known) {
  const players = Number(known.maxPlayerCount);
  const knownLabels = FIELD_ORDER
    .filter(field => (field === 'maxPlayerCount'
      ? Number.isInteger(players) && players >= 1
      : String(known[field] ?? '').trim()))
    .map(field => FIELD_LABELS[field]);

  return `
    <div class="dk-modal-card cc-ai-card" role="dialog" aria-modal="true" aria-labelledby="ccAiTitle">
      <button type="button" class="dk-modal-close" id="ccAiClose" aria-label="Schließen">✕</button>
      <div class="dk-modal-icon-row"><span class="dk-modal-icon" aria-hidden="true">✨</span></div>
      <h3 class="dk-modal-title" id="ccAiTitle">Kampagne mit KI erstellen</h3>
      <p class="dk-modal-desc">Funktioniert mit Claude, ChatGPT, Gemini oder jeder anderen KI. Dicekeeper sendet dabei nichts an die KI.</p>

      <section class="cc-ai-step" aria-labelledby="ccAiStep1">
        <span class="cc-ai-step-num" aria-hidden="true">1</span>
        <div class="cc-ai-step-body">
          <h4 id="ccAiStep1">Prompt kopieren</h4>
          <p>Füge ihn in einen neuen Chat deiner KI ein.</p>
          <div class="cc-ai-actions">
            <button type="button" class="dk-btn-primary cc-ai-copy" id="ccAiCopy">📋 Prompt kopieren</button>
            ${AI_CHAT_LINKS.map(link => `<a class="cc-ai-link" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ↗</a>`).join('\n            ')}
          </div>
          ${knownLabels.length ? `<p class="cc-ai-known">Schon eingetragen und im Prompt enthalten: ${esc(knownLabels.join(', '))}</p>` : ''}
          <details class="cc-ai-preview" id="ccAiPreview">
            <summary>Prompt ansehen</summary>
            <textarea class="dk-modal-textarea cc-ai-prompt" id="ccAiPrompt" readonly spellcheck="false" rows="10" aria-label="Prompt für die KI">${esc(prompt)}</textarea>
          </details>
        </div>
      </section>

      <section class="cc-ai-step" aria-labelledby="ccAiStep2">
        <span class="cc-ai-step-num" aria-hidden="true">2</span>
        <div class="cc-ai-step-body">
          <h4 id="ccAiStep2">Fragen beantworten</h4>
          <p>Die KI fragt nach Spieleranzahl, Stufe, Thema, Stimmung, Umfang und Wünschen. Antworte im Chat – mit „passt“ übernimmt sie ihre Vorschläge.</p>
        </div>
      </section>

      <section class="cc-ai-step" aria-labelledby="ccAiStep3">
        <span class="cc-ai-step-num" aria-hidden="true">3</span>
        <div class="cc-ai-step-body">
          <h4 id="ccAiStep3">Ergebnis einfügen</h4>
          <p>Kopiere den Codeblock der KI (oder die ganze Antwort) und füge ihn hier ein.</p>
          <textarea class="dk-modal-textarea cc-ai-input" id="ccAiResult" rows="7" spellcheck="false" aria-labelledby="ccAiStep3"
            placeholder="${esc(CAMPAIGN_BLOCK_START)}&#10;Titel: …&#10;Max Spieler: …&#10;Beschreibung:&#10;…&#10;Story:&#10;…&#10;${esc(CAMPAIGN_BLOCK_END)}"></textarea>
          <div class="cc-ai-parsed" id="ccAiParsed" aria-live="polite"></div>
        </div>
      </section>

      <div class="dk-modal-actions">
        <button type="button" class="dk-btn-ghost" id="ccAiCancel">Abbrechen</button>
        <button type="button" class="dk-btn-primary" id="ccAiApply" disabled>In Kampagne übernehmen</button>
      </div>
    </div>`;
}

/**
 * Öffnet den Dialog.
 *
 * @param {object} options
 * @param {object} [options.known] Werte, die schon im Formular stehen (name, maxPlayerCount, description, story).
 * @param {(values: object, meta: { truncated: string[] }) => void} [options.onApply] Übernimmt die Werte ins Formular.
 * @param {HTMLElement} [options.returnFocus] Element, das nach dem Schließen den Fokus bekommt.
 * @returns {{ close: () => void, element: HTMLElement }}
 */
export function openCampaignAiAssistant({ known = {}, onApply = () => {}, returnFocus = null, storage = defaultStorage(), doc = document } = {}) {
  const prompt = buildCampaignPrompt(known);
  const overlay = doc.createElement('div');
  overlay.className = 'dk-modal cc-ai-modal';
  overlay.id = 'ccAiModal';
  overlay.style.display = 'flex';
  overlay.innerHTML = renderModal(prompt, known);
  doc.body.appendChild(overlay);

  const $ = selector => overlay.querySelector(selector);
  const resultInput = $('#ccAiResult');
  const parsedBox = $('#ccAiParsed');
  const applyBtn = $('#ccAiApply');
  const copyBtn = $('#ccAiCopy');
  let parsed = null;
  let closed = false;

  const update = ({ persist = true } = {}) => {
    const text = resultInput.value;
    parsed = text.trim() ? parseCampaignResult(text) : null;
    parsedBox.innerHTML = renderParsedPreview(parsed, known);
    applyBtn.disabled = !parsed?.found;
    if (persist) writeDraft(storage, text);
  };

  const close = () => {
    if (closed) return;
    closed = true;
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

  const onCopyPrompt = async () => {
    const ok = await copyToClipboard(prompt, { doc });
    copyBtn.focus();
    if (ok) {
      copyBtn.textContent = '✓ Kopiert';
      setTimeout(() => { if (!closed) copyBtn.textContent = '📋 Prompt kopieren'; }, 2000);
      showToast('Prompt kopiert – jetzt in deine KI einfügen');
    } else {
      const details = $('#ccAiPreview');
      const field = $('#ccAiPrompt');
      details.open = true;
      field.focus();
      field.select();
      showToast('Kopieren nicht möglich – der Prompt ist markiert, bitte manuell kopieren', 'warning');
    }
  };

  const onParsedClick = async event => {
    const button = event.target.closest('[data-action="copy-shorten"]');
    if (!button || !parsed) return;
    const ok = await copyToClipboard(buildShortenPrompt(parsed.tooLong), { doc });
    showToast(ok ? 'Kürz-Anweisung kopiert – in den Chat mit der KI einfügen' : 'Kopieren nicht möglich', ok ? 'success' : 'warning');
  };

  const onApplyClick = () => {
    if (!parsed?.found) return;
    const { values, truncated } = toFormValues(parsed.fields);
    writeDraft(storage, '');
    close();
    onApply(values, { truncated });
  };

  // Schließen per Klick auf den Hintergrund – aber nicht, wenn eine Textauswahl dort endet.
  let pointerDownOnBackdrop = false;
  overlay.addEventListener('mousedown', event => { pointerDownOnBackdrop = event.target === overlay; });
  overlay.addEventListener('click', event => {
    if (event.target === overlay && pointerDownOnBackdrop) close();
    pointerDownOnBackdrop = false;
  });

  doc.addEventListener('keydown', onKeydown, true);
  $('#ccAiClose').addEventListener('click', close);
  $('#ccAiCancel').addEventListener('click', close);
  copyBtn.addEventListener('click', onCopyPrompt);
  parsedBox.addEventListener('click', onParsedClick);
  applyBtn.addEventListener('click', onApplyClick);
  resultInput.addEventListener('input', () => update());

  resultInput.value = readDraft(storage);
  update({ persist: false });
  copyBtn.focus();

  return { close, element: overlay };
}
