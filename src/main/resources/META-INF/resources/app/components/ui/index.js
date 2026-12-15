/**
 * Shared, framework-free UI primitives for the Dicekeeper design system.
 *
 * These helpers only render presentation and accessibility attributes. They do
 * not own API calls, view state, permissions, or event lifecycles.
 */

export const UI_VARIANTS = Object.freeze([
  'primary',
  'secondary',
  'tertiary',
  'success',
  'danger',
  'ghost',
  'compact'
]);

export const UI_STATES = Object.freeze([
  'default',
  'hover',
  'focus-visible',
  'active',
  'disabled',
  'loading',
  'empty',
  'error',
  'success',
  'selected'
]);

const ALLOWED_BUTTON_TYPES = new Set(['button', 'submit', 'reset']);

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function normalizeVariant(variant, fallback = 'primary') {
  return UI_VARIANTS.includes(variant) ? variant : fallback;
}

function renderAttributes(attributes = {}) {
  return Object.entries(attributes)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([name, value]) => {
      const attributeName = name.replace(/[A-Z]/g, character => `-${character.toLowerCase()}`);
      return value === true
        ? attributeName
        : `${attributeName}="${escapeHtml(value)}"`;
    })
    .join(' ');
}

export function renderButton({
  label,
  variant = 'primary',
  type = 'button',
  icon = '',
  className = '',
  disabled = false,
  loading = false,
  ariaLabel = '',
  attributes = {}
} = {}) {
  const safeType = ALLOWED_BUTTON_TYPES.has(type) ? type : 'button';
  const safeVariant = normalizeVariant(variant);
  const busy = Boolean(loading);
  const accessibleName = ariaLabel || label || 'Aktion';
  const classes = ['dk-button', `dk-button--${safeVariant}`, busy ? 'is-loading' : '', className]
    .filter(Boolean)
    .join(' ');
  const extraAttributes = renderAttributes({
    ...attributes,
    'aria-label': accessibleName,
    'aria-busy': String(busy),
    'data-variant': safeVariant
  });

  return `<button type="${safeType}" class="${escapeHtml(classes)}"${disabled || busy ? ' disabled' : ''}${extraAttributes ? ` ${extraAttributes}` : ''}>` +
    `${icon ? `<span class="dk-button__icon" aria-hidden="true">${icon}</span>` : ''}` +
    `<span class="dk-button__label">${escapeHtml(label)}</span>${busy ? '<span class="dk-button__busy-note" aria-live="polite">Wird ausgeführt…</span>' : ''}` +
    '</button>';
}

export function renderPanel({
  title = '',
  subtitle = '',
  content = '',
  actions = '',
  variant = 'parchment',
  className = '',
  labelledBy = '',
  status = ''
} = {}) {
  const headingId = labelledBy || `dk-panel-title-${Math.random().toString(36).slice(2, 8)}`;
  const classes = ['dk-panel', `dk-panel--${escapeHtml(variant)}`, className].filter(Boolean).join(' ');

  return `<section class="${escapeHtml(classes)}"${title ? ` aria-labelledby="${escapeHtml(headingId)}"` : ''}>` +
    (title || subtitle || status ? `<header class="dk-panel__header">${title ? `<h2 class="dk-panel__title" id="${escapeHtml(headingId)}">${escapeHtml(title)}</h2>` : ''}${subtitle ? `<p class="dk-panel__subtitle">${escapeHtml(subtitle)}</p>` : ''}${status ? `<div class="dk-panel__status">${status}</div>` : ''}</header>` : '') +
    `<div class="dk-panel__body">${content}</div>` +
    (actions ? `<footer class="dk-panel__actions">${actions}</footer>` : '') +
    '</section>';
}

export function renderField({
  id,
  label,
  value = '',
  type = 'text',
  name = '',
  help = '',
  error = '',
  placeholder = '',
  required = false,
  disabled = false,
  readonly = false,
  className = ''
} = {}) {
  const fieldId = id || `dk-field-${Math.random().toString(36).slice(2, 8)}`;
  const descriptionId = help ? `${fieldId}-help` : '';
  const errorId = error ? `${fieldId}-error` : '';
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ');
  const classes = ['dk-field', error ? 'has-error' : '', className].filter(Boolean).join(' ');
  const attributes = renderAttributes({
    id: fieldId,
    name,
    type,
    placeholder,
    required,
    disabled,
    readonly,
    'aria-invalid': String(Boolean(error)),
    'aria-describedby': describedBy
  });

  return `<div class="${escapeHtml(classes)}">` +
    `<label class="dk-field__label" for="${escapeHtml(fieldId)}">${escapeHtml(label)}${required ? '<span aria-hidden="true"> *</span>' : ''}</label>` +
    `<input class="dk-field__control" value="${escapeHtml(value)}" ${attributes}>` +
    (help ? `<div class="dk-field__help" id="${escapeHtml(descriptionId)}">${escapeHtml(help)}</div>` : '') +
    (error ? `<div class="dk-field__error" id="${escapeHtml(errorId)}" role="alert">${escapeHtml(error)}</div>` : '') +
    '</div>';
}

export function renderTextarea({
  id,
  label,
  value = '',
  help = '',
  error = '',
  rows = 4,
  required = false,
  disabled = false,
  readonly = false,
  className = ''
} = {}) {
  const fieldId = id || `dk-textarea-${Math.random().toString(36).slice(2, 8)}`;
  const descriptionId = help ? `${fieldId}-help` : '';
  const errorId = error ? `${fieldId}-error` : '';
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ');
  const classes = ['dk-field', error ? 'has-error' : '', className].filter(Boolean).join(' ');

  return `<div class="${escapeHtml(classes)}">` +
    `<label class="dk-field__label" for="${escapeHtml(fieldId)}">${escapeHtml(label)}${required ? '<span aria-hidden="true"> *</span>' : ''}</label>` +
    `<textarea class="dk-field__control" id="${escapeHtml(fieldId)}" rows="${Math.max(1, Number(rows) || 4)}"${required ? ' required' : ''}${disabled ? ' disabled' : ''}${readonly ? ' readonly' : ''}${describedBy ? ` aria-describedby="${escapeHtml(describedBy)}"` : ''}${error ? ' aria-invalid="true"' : ''}>${escapeHtml(value)}</textarea>` +
    (help ? `<div class="dk-field__help" id="${escapeHtml(descriptionId)}">${escapeHtml(help)}</div>` : '') +
    (error ? `<div class="dk-field__error" id="${escapeHtml(errorId)}" role="alert">${escapeHtml(error)}</div>` : '') +
    '</div>';
}

export function renderSelect({
  id,
  label,
  options = [],
  value = '',
  help = '',
  error = '',
  required = false,
  disabled = false,
  className = ''
} = {}) {
  const fieldId = id || `dk-select-${Math.random().toString(36).slice(2, 8)}`;
  const descriptionId = help ? `${fieldId}-help` : '';
  const errorId = error ? `${fieldId}-error` : '';
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ');
  const classes = ['dk-field', error ? 'has-error' : '', className].filter(Boolean).join(' ');
  const optionMarkup = options.map(option => {
    const item = typeof option === 'string' ? { value: option, label: option } : option;
    return `<option value="${escapeHtml(item.value)}"${String(item.value) === String(value) ? ' selected' : ''}>${escapeHtml(item.label)}</option>`;
  }).join('');

  return `<div class="${escapeHtml(classes)}">` +
    `<label class="dk-field__label" for="${escapeHtml(fieldId)}">${escapeHtml(label)}${required ? '<span aria-hidden="true"> *</span>' : ''}</label>` +
    `<select class="dk-field__control" id="${escapeHtml(fieldId)}"${required ? ' required' : ''}${disabled ? ' disabled' : ''}${describedBy ? ` aria-describedby="${escapeHtml(describedBy)}"` : ''}${error ? ' aria-invalid="true"' : ''}>${optionMarkup}</select>` +
    (help ? `<div class="dk-field__help" id="${escapeHtml(descriptionId)}">${escapeHtml(help)}</div>` : '') +
    (error ? `<div class="dk-field__error" id="${escapeHtml(errorId)}" role="alert">${escapeHtml(error)}</div>` : '') +
    '</div>';
}

export function renderStatus(message, tone = 'info', { role = 'status', className = '' } = {}) {
  const safeTone = ['info', 'success', 'warning', 'danger', 'muted'].includes(tone) ? tone : 'info';
  return `<div class="dk-status dk-status--${safeTone} ${escapeHtml(className)}" role="${escapeHtml(role)}" aria-live="polite">` +
    `<span class="dk-status__marker" aria-hidden="true"></span><span>${escapeHtml(message)}</span></div>`;
}

export function renderBadge(label, tone = 'neutral', { icon = '', className = '' } = {}) {
  const safeTone = ['neutral', 'role', 'live', 'count', 'danger', 'success', 'warning', 'info'].includes(tone) ? tone : 'neutral';
  return `<span class="dk-badge dk-badge--${safeTone} ${escapeHtml(className)}">${icon ? `<span aria-hidden="true">${icon}</span>` : ''}<span>${escapeHtml(label)}</span></span>`;
}

export function renderLoader(label = 'Wird geladen…', variant = 'inline') {
  return `<span class="dk-loader dk-loader--${escapeHtml(variant)}" role="status" aria-live="polite"><span class="dk-loader__spinner" aria-hidden="true"></span><span>${escapeHtml(label)}</span></span>`;
}

export function renderEmptyState({ title, message, action = '', mascot = '' } = {}) {
  return `<div class="dk-empty-state">${mascot ? `<img class="dk-empty-state__mascot" src="${escapeHtml(mascot)}" alt="" aria-hidden="true">` : ''}<div class="dk-empty-state__copy"><h2>${escapeHtml(title || 'Keine Einträge')}</h2><p>${escapeHtml(message || 'Hier gibt es noch nichts zu sehen.')}</p>${action}</div></div>`;
}

export function renderDivider(variant = 'ornate') {
  const safeVariant = ['ornate', 'gold', 'plain'].includes(variant) ? variant : 'plain';
  return `<div class="dk-divider dk-divider--${safeVariant}" role="presentation" aria-hidden="true"></div>`;
}

export function renderTooltip(label, content, { position = 'top', id = '' } = {}) {
  const tooltipId = id || `dk-tooltip-${Math.random().toString(36).slice(2, 8)}`;
  return `<span class="dk-tooltip" data-tooltip-position="${escapeHtml(position)}"><span class="dk-tooltip__trigger" tabindex="0" aria-describedby="${escapeHtml(tooltipId)}">${escapeHtml(label)}</span><span class="dk-tooltip__content" id="${escapeHtml(tooltipId)}" role="tooltip">${escapeHtml(content)}</span></span>`;
}

export function renderMascot({ src, alt = '', state = 'default', decorative = true, className = '' } = {}) {
  const safeAlt = decorative ? '' : (alt || 'Dicekeeper-Maskottchen');
  return `<img class="dk-mascot dk-mascot--${escapeHtml(state)} ${escapeHtml(className)}" src="${escapeHtml(src)}" alt="${escapeHtml(safeAlt)}"${decorative ? ' aria-hidden="true"' : ''} loading="lazy" decoding="async">`;
}

export function renderTabs(tabs = [], activeId = '') {
  const active = activeId || tabs[0]?.id || '';
  return `<div class="dk-tabs" data-active-tab="${escapeHtml(active)}"><div class="dk-tabs__list" role="tablist" aria-label="Bereiche">${tabs.map(tab => {
    const selected = tab.id === active;
    return `<button type="button" class="dk-tab${selected ? ' is-selected' : ''}" id="${escapeHtml(tab.id)}-tab" role="tab" aria-selected="${selected}" aria-controls="${escapeHtml(tab.id)}-panel" tabindex="${selected ? '0' : '-1'}" data-tab-id="${escapeHtml(tab.id)}">${escapeHtml(tab.label)}</button>`;
  }).join('')}</div>${tabs.map(tab => `<section class="dk-tabpanel${tab.id === active ? ' is-active' : ''}" id="${escapeHtml(tab.id)}-panel" role="tabpanel" aria-labelledby="${escapeHtml(tab.id)}-tab"${tab.id !== active ? ' hidden' : ''}>${tab.content || ''}</section>`).join('')}</div>`;
}

/**
 * Adds the keyboard contract to a tabset rendered by renderTabs().
 * Returns a cleanup function so a view can dispose the listener with its
 * normal lifecycle without owning tab markup or state.
 */
export function initTabs(root) {
  const tablist = root?.querySelector?.('[role="tablist"]');
  if (!tablist) return () => {};

  const tabs = () => [...tablist.querySelectorAll('[role="tab"]')];
  const activate = (tab, { focus = false } = {}) => {
    const tabId = tab?.dataset.tabId;
    if (!tabId) return;
    root.dataset.activeTab = tabId;
    tabs().forEach(item => {
      const selected = item === tab;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panelId = item.getAttribute('aria-controls') || '';
      const panel = root.ownerDocument?.getElementById(panelId);
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  };
  const onClick = event => {
    const tab = event.target.closest?.('[role="tab"]');
    if (tab && tablist.contains(tab)) activate(tab);
  };
  const onKeydown = event => {
    const current = event.target.closest?.('[role="tab"]');
    if (!current || !tablist.contains(current)) return;
    const items = tabs();
    const index = items.indexOf(current);
    if (index < 0) return;
    let nextIndex = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % items.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(current, { focus: true }); return; }
    else return;
    event.preventDefault();
    activate(items[nextIndex], { focus: true });
  };
  tablist.addEventListener('click', onClick);
  tablist.addEventListener('keydown', onKeydown);
  return () => {
    tablist.removeEventListener('click', onClick);
    tablist.removeEventListener('keydown', onKeydown);
  };
}

export function createDialog({ title, description = '', content = '', actions = '', closeOnEscape = true } = {}) {
  const overlay = document.createElement('div');
  const id = `dk-dialog-${Math.random().toString(36).slice(2, 8)}`;
  overlay.className = 'dk-dialog';
  overlay.hidden = true;
  overlay.innerHTML = `<div class="dk-dialog__backdrop" data-dialog-close></div><section class="dk-dialog__surface" role="dialog" aria-modal="true" aria-labelledby="${id}-title"${description ? ` aria-describedby="${id}-description"` : ''}><header class="dk-dialog__header"><h2 id="${id}-title">${escapeHtml(title || 'Dialog')}</h2><button type="button" class="dk-dialog__close" data-dialog-close aria-label="Dialog schließen">×</button></header>${description ? `<p id="${id}-description" class="dk-dialog__description">${escapeHtml(description)}</p>` : ''}<div class="dk-dialog__content">${content}</div>${actions ? `<footer class="dk-dialog__actions">${actions}</footer>` : ''}</section>`;

  let restoreFocus = null;
  const close = () => {
    overlay.hidden = true;
    overlay.classList.remove('is-open');
    restoreFocus?.focus?.();
  };
  const onClick = event => {
    if (event.target.closest('[data-dialog-close]')) close();
  };
  const onKeydown = event => {
    if (event.key === 'Escape' && closeOnEscape) close();
    if (event.key !== 'Tab' || overlay.hidden) return;
    const focusable = [...overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  overlay.addEventListener('click', onClick);
  overlay.addEventListener('keydown', onKeydown);

  return {
    element: overlay,
    open() {
      if (!overlay.isConnected) document.body.appendChild(overlay);
      restoreFocus = document.activeElement;
      overlay.hidden = false;
      overlay.classList.add('is-open');
      overlay.querySelector('.dk-dialog__close')?.focus();
    },
    close,
    destroy() {
      overlay.removeEventListener('click', onClick);
      overlay.removeEventListener('keydown', onKeydown);
      overlay.remove();
    }
  };
}
