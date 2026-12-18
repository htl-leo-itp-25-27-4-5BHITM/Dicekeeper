/**
 * Shared confirmation dialog for campaign-management actions.
 * Keeps destructive actions explicit while reusing the design-system dialog contract.
 */
import { esc } from '../services/utils.js';

export function showConfirmDialog({
  title,
  message,
  confirmLabel = 'Bestätigen',
  cancelLabel = 'Abbrechen',
  icon = '/assets/dicekeeper/icons/info.webp',
  danger = false
} = {}) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'dk-confirm-overlay campaign-management-confirm-overlay';
    overlay.innerHTML = `
      <div class="dk-confirm-dialog campaign-management-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="dkConfirmTitle" aria-describedby="dkConfirmCopy">
        <div class="campaign-management-confirm-header">
          <img src="${esc(icon)}" alt="" aria-hidden="true">
          <h2 class="dk-confirm-title" id="dkConfirmTitle">${esc(title || 'Aktion bestätigen')}</h2>
        </div>
        <p class="dk-confirm-copy" id="dkConfirmCopy">${esc(message || 'Möchtest du fortfahren?')}</p>
        <div class="dk-confirm-actions">
          <button class="dk-button dk-button--ghost" type="button" id="dkConfirmCancel">${esc(cancelLabel)}</button>
          <button class="dk-button ${danger ? 'dk-button--danger' : 'dk-button--primary'}" type="button" id="dkConfirmDelete">${esc(confirmLabel)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const dialog = overlay.querySelector('.dk-confirm-dialog');
    const cancelButton = overlay.querySelector('#dkConfirmCancel');
    const confirmButton = overlay.querySelector('#dkConfirmDelete');
    const previouslyFocused = document.activeElement;
    const focusable = () => [...dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    let closed = false;

    const close = confirmed => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeydown);
      overlay.remove();
      previouslyFocused?.focus?.();
      resolve(confirmed);
    };

    const onKeydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      if (elements.length === 0) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault();
        elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault();
        elements[0].focus();
      }
    };

    cancelButton.addEventListener('click', () => close(false));
    confirmButton.addEventListener('click', () => close(true));
    overlay.addEventListener('click', event => {
      if (event.target === overlay) close(false);
    });
    document.addEventListener('keydown', onKeydown);
    cancelButton.focus();
  });
}
