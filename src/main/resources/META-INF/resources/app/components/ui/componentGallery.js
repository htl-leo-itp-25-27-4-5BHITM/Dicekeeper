import {
  UI_STATES,
  UI_VARIANTS,
  renderBadge,
  renderButton,
  renderDivider,
  renderEmptyState,
  renderField,
  renderLoader,
  renderMascot,
  renderPanel,
  renderSelect,
  renderStatus,
  renderTabs,
  renderTextarea
} from './index.js';

/**
 * Development-only gallery. It is intentionally export-only; no production
 * route imports this module. A dev surface may mount the returned node when
 * explicitly enabled by the shell.
 */
export function renderComponentGallery({ mascotSrc = '', iconSrc = '' } = {}) {
  const root = document.createElement('main');
  root.className = 'dk-component-gallery';
  root.innerHTML = `
    <header class="dk-component-gallery__header">
      <p class="dk-eyebrow">Development only</p>
      <h1>Design-System-Galerie</h1>
      <p>Gemeinsame Tokens, Zustände und Komponenten für The Living Chronicle.</p>
    </header>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-tokens">
      <h2 id="gallery-tokens">Tokens</h2>
      <div class="dk-token-swatch-grid">
        <div class="dk-token-swatch dk-token-swatch--parchment"><span>Pergament</span><code>--dk-surface-page</code></div>
        <div class="dk-token-swatch dk-token-swatch--panel"><span>Panel</span><code>--dk-surface-panel</code></div>
        <div class="dk-token-swatch dk-token-swatch--wood"><span>Holz</span><code>--dk-surface-navigation</code></div>
        <div class="dk-token-swatch dk-token-swatch--gold"><span>Gold</span><code>--dk-action-primary</code></div>
        <div class="dk-token-swatch dk-token-swatch--red"><span>Siegelrot</span><code>--dk-status-danger</code></div>
      </div>
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-buttons">
      <h2 id="gallery-buttons">Buttons</h2>
      <div class="dk-component-gallery__row">${UI_VARIANTS.map(variant => renderButton({ label: variant, variant })).join('')}</div>
      <div class="dk-component-gallery__row">${renderButton({ label: 'Laden', loading: true })}${renderButton({ label: 'Deaktiviert', disabled: true, variant: 'secondary' })}</div>
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-forms">
      <h2 id="gallery-forms">Formularzustände</h2>
      <div class="dk-component-gallery__form-grid">${renderField({ id: 'gallery-name', label: 'Name', value: 'Ariadne', help: 'Hilfetext für das Feld.' })}${renderField({ id: 'gallery-invalid', label: 'Ungültiges Feld', error: 'Bitte einen gültigen Wert eingeben.' })}${renderTextarea({ id: 'gallery-notes', label: 'Notizen', value: 'Eine kurze Chroniknotiz.' })}${renderSelect({ id: 'gallery-select', label: 'Rolle', options: [{ value: 'dm', label: 'Dungeon Master' }, { value: 'player', label: 'Spieler' }], value: 'dm' })}</div>
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-status">
      <h2 id="gallery-status">Status, Badges und Loader</h2>
      <div class="dk-component-gallery__stack">${renderStatus('Live-Ansicht ist aktuell', 'success')}${renderStatus('Verbindung wird wiederhergestellt…', 'warning')}${renderStatus('Aktion konnte nicht abgeschlossen werden.', 'danger', { role: 'alert' })}<div class="dk-component-gallery__row">${renderBadge('Dungeon Master', 'role')}${renderBadge('Aktuell', 'success')}${renderBadge('3', 'count')}${renderLoader()}</div></div>
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-panels">
      <h2 id="gallery-panels">Panels, Tabs und Empty State</h2>
      ${renderPanel({ title: 'Chronik', subtitle: 'Eine ruhige Lesefläche', content: '<p>Panel-Inhalte bleiben auch ohne Ornament verständlich.</p>', actions: renderButton({ label: 'Öffnen', variant: 'secondary' }) })}
      ${renderTabs([{ id: 'overview', label: 'Übersicht', content: '<p>Übersichtsinhalt</p>' }, { id: 'history', label: 'Chronik', content: '<p>Chronikinhalt</p>' }])}
      ${renderEmptyState({ title: 'Noch keine Kampagnen', message: 'Erstelle eine Kampagne, um deine nächste Chronik zu beginnen.' })}
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-assets">
      <h2 id="gallery-assets">Assets und Ornament</h2>
      ${iconSrc ? `<img class="dk-gallery-icon" src="${iconSrc}" alt="" aria-hidden="true">` : ''}
      ${mascotSrc ? renderMascot({ src: mascotSrc, state: 'reading' }) : '<p>Maskottchen wird nach Runtime-Übernahme von Paket F eingeblendet.</p>'}
      ${renderDivider('ornate')}
    </section>
    <section class="dk-component-gallery__section" aria-labelledby="gallery-states">
      <h2 id="gallery-states">Unterstützte Zustände</h2>
      <p class="dk-state-list">${UI_STATES.map(state => `<code>${state}</code>`).join(' ')}</p>
    </section>`;
  return root;
}
