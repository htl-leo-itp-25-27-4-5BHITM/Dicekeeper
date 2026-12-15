/**
 * Toast Notification System – shows messages in the top-right corner.
 * Usage:
 *   showToast('Kampagne aktualisiert');
 *   showToast('Fehler!', 'error');
 *   showToast('Hinweis', 'info');
 */

let toastContainer = null;

function ensureContainer() {
  if (toastContainer && document.body.contains(toastContainer)) return;
  toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  document.body.appendChild(toastContainer);
}

export function showToast(message, type = 'success', duration = 3500) {
  ensureContainer();

  const toast = document.createElement('div');
  const safeType = ['success', 'error', 'info', 'warning'].includes(type) ? type : 'info';
  toast.className = `app-toast app-toast-${safeType}`;
  toast.setAttribute('role', safeType === 'error' ? 'alert' : 'status');
  toast.setAttribute('aria-live', safeType === 'error' ? 'assertive' : 'polite');
  toast.setAttribute('aria-atomic', 'true');

  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const icon = icons[safeType];

  const iconEl = document.createElement('span');
  iconEl.className = 'app-toast-icon';
  iconEl.textContent = icon;
  iconEl.setAttribute('aria-hidden', 'true');

  const messageEl = document.createElement('span');
  messageEl.className = 'app-toast-msg';
  messageEl.textContent = message;

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'app-toast-close';
  closeButton.setAttribute('aria-label', 'Hinweis schließen');
  closeButton.textContent = '×';

  toast.append(iconEl, messageEl, closeButton);

  toastContainer.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => toast.classList.add('visible'));

  const timer = duration > 0 ? setTimeout(() => dismissToast(toast), duration) : null;

  closeButton.addEventListener('click', () => {
    if (timer) clearTimeout(timer);
    dismissToast(toast);
  });
}

function dismissToast(toast) {
  toast.classList.remove('visible');
  toast.classList.add('exiting');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  // Fallback removal
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 400);
}
