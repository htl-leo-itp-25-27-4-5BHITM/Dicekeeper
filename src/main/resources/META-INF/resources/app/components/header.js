/**
 * SPA Header component – notification bell, user avatar
 */
import {
  backgroundAuthRequest,
  getAuthenticationRecoveryCoordinator,
  getPlayer
} from '../services/auth.js';
import { esc, playerLoginName, renderAvatarPicture, timeAgo } from '../services/utils.js';
import { getCurrentPath, navigate } from '../router.js';
import { getTheme, toggleTheme } from '../services/theme.js';

let pollInterval = null;
let stopAuthSubscription = null;
let headerTeardown = null;

const SHELL_LAYOUTS = Object.freeze({
  PUBLIC: 'public',
  APPLICATION: 'application',
  WORKSPACE: 'workspace',
  SHARED_DISPLAY: 'shared-display'
});

export function getShellLayoutForPath(path = getCurrentPath()) {
  const pathname = String(path).split('?')[0] || '/';
  if (pathname === '/campaign' || pathname.endsWith('/gm') || pathname.endsWith('/cockpit') || pathname.endsWith('/play')) {
    return SHELL_LAYOUTS.WORKSPACE;
  }
  if (pathname.endsWith('/table')) return SHELL_LAYOUTS.SHARED_DISPLAY;
  if (pathname === '/' || pathname === '/login') return SHELL_LAYOUTS.PUBLIC;
  return SHELL_LAYOUTS.APPLICATION;
}

function setShellLayout(layout = SHELL_LAYOUTS.APPLICATION) {
  const body = document.body;
  const safeLayout = Object.values(SHELL_LAYOUTS).includes(layout)
    ? layout
    : SHELL_LAYOUTS.APPLICATION;
  body.classList.add('app-shell-active', `shell-layout-${safeLayout}`);
  body.dataset.shellLayout = safeLayout;
  return safeLayout;
}

function markMainContent() {
  const app = document.getElementById('app');
  if (!app) return null;
  const content = [...app.children].find(node =>
    !node.matches('.skip-link, .app-header, .app-nav-overlay, .notification-overlay, .notification-sidebar')
  );
  if (!content) return null;
  if (!content.id) content.id = 'app-content';
  content.classList.add('app-shell__content');
  if (!content.hasAttribute('tabindex')) content.setAttribute('tabindex', '-1');
  return content;
}

/**
 * Shared frame for new views. Existing views may continue to own their
 * feature-specific markup while using the same shell variant and heading
 * contract.
 */
export function renderShellFrame({
  content = '',
  variant = SHELL_LAYOUTS.APPLICATION,
  eyebrow = '',
  title = '',
  breadcrumbs = ''
} = {}) {
  const safeVariant = Object.values(SHELL_LAYOUTS).includes(variant)
    ? variant
    : SHELL_LAYOUTS.APPLICATION;
  const heading = eyebrow || title || breadcrumbs
    ? `<header class="app-shell__heading">${eyebrow ? `<p class="app-shell__eyebrow">${esc(eyebrow)}</p>` : ''}${title ? `<h1>${esc(title)}</h1>` : ''}${breadcrumbs ? `<nav class="app-shell__breadcrumbs" aria-label="Brotkrümel">${breadcrumbs}</nav>` : ''}</header>`
    : '';
  return `<main class="app-shell app-shell--${safeVariant}" data-layout="${safeVariant}">${heading}${content}</main>`;
}

function getNotificationIcon(type) {
  switch (type) {
    case 'CHARACTER_SUBMITTED': return '<span class="notification-icon submitted">✎</span>';
    case 'CHARACTER_APPROVED': return '<span class="notification-icon approved">✓</span>';
    case 'CHARACTER_REJECTED': return '<span class="notification-icon rejected">✗</span>';
    default: return '<span class="notification-icon">!</span>';
  }
}

export function renderHeader() {
  const player = getPlayer();
  if (!player) return '';
  const loginName = playerLoginName(player, 'User');
  const currentPath = getCurrentPath().split('?')[0] || '/';
  const isActive = matcher => matcher(currentPath);

  return `
    <a class="skip-link" href="#app-content">Zum Inhalt springen</a>
    <header class="app-header" data-shell-header>
      <div class="header-left">
        <button type="button" class="app-nav-toggle" id="appNavToggle" aria-controls="appNav" aria-expanded="false" aria-label="Hauptnavigation öffnen">☰</button>
        <a href="#/campaigns" class="header-logo" aria-label="Dicekeeper – Kampagnen"><img class="header-logo-crest" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true" width="36" height="36" decoding="async"><span aria-hidden="true">◆</span> Dicekeeper</a>
      </div>
      <nav class="app-nav" id="appNav" aria-label="Hauptnavigation">
        <a class="app-nav-link${isActive(path => path === '/campaigns' || path.startsWith('/campaign/')) ? ' is-active' : ''}" href="#/campaigns"${isActive(path => path === '/campaigns' || path.startsWith('/campaign/')) ? ' aria-current="page"' : ''}>Kampagnen</a>
        <a class="app-nav-link${isActive(path => path === '/guide') ? ' is-active' : ''}" href="#/guide"${isActive(path => path === '/guide') ? ' aria-current="page"' : ''}>Abenteuerbuch</a>
        <a class="app-nav-link${isActive(path => path === '/profile') ? ' is-active' : ''}" href="#/profile"${isActive(path => path === '/profile') ? ' aria-current="page"' : ''}>Profil</a>
      </nav>
      <div class="app-nav-overlay" id="appNavOverlay" hidden></div>
      <div class="header-right">
        <button type="button" class="header-a11y-btn${getTheme() === 'accessible' ? ' active' : ''}" id="headerThemeToggle" title="Barrierefreie Farben" aria-label="Barrierefreie Farben umschalten" aria-pressed="${getTheme() === 'accessible'}">
          <span class="header-a11y-icon" aria-hidden="true">◉</span>
        </button>
        <button type="button" class="notification-btn" id="notificationBtn" title="Notifications" aria-label="Benachrichtigungen öffnen" aria-controls="notificationSidebar" aria-expanded="false">
          !
          <span class="notification-badge hidden" id="notificationBadge">0</span>
        </button>
        <div class="user-profile" id="userProfile" role="button" tabindex="0" aria-label="Profil von ${esc(loginName)} öffnen">
          <div class="user-avatar" id="userAvatar">
            ${player.profilePicture
              ? renderAvatarPicture(player.profilePicture, { cssSize: 40, alt: 'Avatar', loading: 'eager' })
              : esc(loginName.charAt(0).toUpperCase())}
          </div>
          <span class="user-name">${esc(loginName)}</span>
        </div>
      </div>
    </header>
    <div class="notification-overlay" id="notificationOverlay" hidden></div>
    <aside class="notification-sidebar" id="notificationSidebar" aria-label="Benachrichtigungen" aria-hidden="true" inert>
      <div class="notification-sidebar-header">
        <span class="notification-sidebar-title">Notifications</span>
        <button type="button" class="notification-close-btn" id="notificationCloseBtn" aria-label="Benachrichtigungen schließen">×</button>
      </div>
      <div class="notification-actions">
        <button class="mark-all-read-btn" id="markAllReadBtn">Mark all as read</button>
      </div>
      <div class="notification-list" id="notificationList">
        <div class="notification-empty">Loading notifications...</div>
      </div>
    </aside>
  `;
}

export function initHeader() {
  destroyHeader();
  const player = getPlayer();
  if (!player) return;

  setShellLayout(getShellLayoutForPath());
  const mainContent = markMainContent();
  const cleanup = [];
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    cleanup.push(() => target?.removeEventListener(type, handler, options));
  };

  const notificationBtn = document.getElementById('notificationBtn');
  const notificationBadge = document.getElementById('notificationBadge');
  const notificationSidebar = document.getElementById('notificationSidebar');
  const notificationOverlay = document.getElementById('notificationOverlay');
  const notificationCloseBtn = document.getElementById('notificationCloseBtn');
  const notificationList = document.getElementById('notificationList');
  const markAllReadBtn = document.getElementById('markAllReadBtn');
  const userProfile = document.getElementById('userProfile');
  let sidebarFocusReturn = null;
  let navFocusReturn = null;

  if (!notificationBtn) return;

  function openSidebar() {
    sidebarFocusReturn = document.activeElement;
    notificationSidebar.classList.add('open');
    notificationOverlay.classList.add('open');
    notificationOverlay.hidden = false;
    notificationBtn.setAttribute('aria-expanded', 'true');
    notificationSidebar.setAttribute('aria-hidden', 'false');
    notificationSidebar.inert = false;
    loadNotifications();
  }

  function closeSidebar({ restoreFocus = true } = {}) {
    const focusTarget = sidebarFocusReturn || notificationBtn;
    notificationSidebar.classList.remove('open');
    notificationOverlay.classList.remove('open');
    notificationOverlay.hidden = true;
    notificationBtn.setAttribute('aria-expanded', 'false');
    notificationSidebar.setAttribute('aria-hidden', 'true');
    notificationSidebar.inert = true;
    sidebarFocusReturn = null;
    if (restoreFocus && focusTarget?.isConnected) focusTarget.focus();
  }

  listen(notificationBtn, 'click', openSidebar);
  listen(notificationCloseBtn, 'click', closeSidebar);
  listen(notificationOverlay, 'click', closeSidebar);

  if (userProfile) {
    const openProfile = () => navigate('/profile');
    listen(userProfile, 'click', openProfile);
    listen(userProfile, 'keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProfile();
      }
    });
  }

  const navToggle = document.getElementById('appNavToggle');
  const appNav = document.getElementById('appNav');
  const navOverlay = document.getElementById('appNavOverlay');
  const navLinks = [...(appNav?.querySelectorAll('.app-nav-link') || [])];
  const closeNav = ({ restoreFocus = true } = {}) => {
    const focusTarget = navFocusReturn || navToggle;
    appNav?.classList.remove('is-open');
    if (navOverlay) {
      navOverlay.hidden = true;
      navOverlay.classList.remove('is-open');
    }
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Hauptnavigation öffnen');
    navFocusReturn = null;
    if (restoreFocus && focusTarget?.isConnected) focusTarget.focus();
  };
  const openNav = () => {
    navFocusReturn = document.activeElement;
    appNav?.classList.add('is-open');
    if (navOverlay) {
      navOverlay.hidden = false;
      navOverlay.classList.add('is-open');
    }
    navToggle?.setAttribute('aria-expanded', 'true');
    navToggle?.setAttribute('aria-label', 'Hauptnavigation schließen');
    navLinks[0]?.focus();
  };
  listen(navToggle, 'click', () => appNav?.classList.contains('is-open') ? closeNav() : openNav());
  listen(navOverlay, 'click', closeNav);
  navLinks.forEach(link => listen(link, 'click', closeNav));

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      closeNav();
      closeSidebar();
    }
  };
  listen(document, 'keydown', onKeyDown);
  listen(window, 'resize', () => {
    if (window.innerWidth > 1024) closeNav();
  });
  listen(document.querySelector('.skip-link'), 'click', () => mainContent?.focus());

  const headerThemeToggle = document.getElementById('headerThemeToggle');
  if (headerThemeToggle) {
    const onThemeToggle = () => {
      const next = toggleTheme();
      headerThemeToggle.classList.toggle('active', next === 'accessible');
    };
    listen(headerThemeToggle, 'click', onThemeToggle);

    // Sync aria/visual when other toggles change theme
    function onThemeChangedHeader(e) {
      const theme = e?.detail?.theme || getTheme();
      headerThemeToggle.classList.toggle('active', theme === 'accessible');
      headerThemeToggle.setAttribute('aria-pressed', theme === 'accessible');
    }
    document.addEventListener('theme:changed', onThemeChangedHeader);
    cleanup.push(() => document.removeEventListener('theme:changed', onThemeChangedHeader));
  }

  async function loadNotificationCount() {
    try {
      const res = await fetch(
        `/api/notification/player/${player.id}/unread/count`,
        backgroundAuthRequest({ cache: 'no-store' })
      );
      if (res.ok) {
        const count = await res.json();
        if (count > 0) {
          notificationBadge.textContent = count > 99 ? '99+' : count;
          notificationBadge.classList.remove('hidden');
        } else {
          notificationBadge.classList.add('hidden');
        }
      }
    } catch (err) { /* ignore */ }
  }

  async function loadNotifications() {
    try {
      const res = await fetch(`/api/notification/player/${player.id}`, { cache: 'no-store' });
      if (!res.ok) { notificationList.innerHTML = '<div class="notification-empty">Failed to load</div>'; return; }
      const notifications = await res.json();
      if (!notifications || notifications.length === 0) {
        notificationList.innerHTML = '<div class="notification-empty">No notifications yet</div>';
        return;
      }
      notificationList.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.isRead ? '' : 'unread'}" data-id="${n.id}" data-type="${esc(n.type)}" data-ref="${n.referenceId || ''}" data-ref2="${n.secondaryReferenceId || ''}">
          <div class="notification-item-title">${getNotificationIcon(n.type)} ${esc(n.title)}</div>
          <div class="notification-item-message">${esc(n.message)}</div>
          <div class="notification-item-time">${timeAgo(n.createdAt)}</div>
        </div>
      `).join('');

      notificationList.querySelectorAll('.notification-item').forEach(item => {
        item.addEventListener('click', () => handleNotificationClick(item));
      });
    } catch (err) {
      notificationList.innerHTML = '<div class="notification-empty">Failed to load</div>';
    }
  }

  async function handleNotificationClick(item) {
    const id = item.dataset.id;
    const type = item.dataset.type;
    const ref = item.dataset.ref;
    const ref2 = item.dataset.ref2;

    try {
      await fetch(`/api/notification/${id}/read`, { method: 'PATCH' });
      item.classList.remove('unread');
      loadNotificationCount();
    } catch (err) { /* ignore */ }

    closeSidebar();

    switch (type) {
      case 'CHARACTER_SUBMITTED':
        navigate(`/campaign/${ref}/review/${ref2}`);
        break;
      case 'CHARACTER_APPROVED':
        navigate(`/campaign/${ref}`);
        break;
      case 'CHARACTER_REJECTED':
        navigate(`/character/edit/${ref2}?campaignId=${ref}`);
        break;
      default:
        navigate('/campaigns');
    }
  }

  listen(markAllReadBtn, 'click', async () => {
    try {
      await fetch(`/api/notification/player/${player.id}/read-all`, { method: 'PATCH' });
      loadNotifications();
      loadNotificationCount();
    } catch (err) { /* ignore */ }
  });

  function startPolling({ immediate = false } = {}) {
    if (immediate) loadNotificationCount();
    if (!pollInterval) pollInterval = setInterval(loadNotificationCount, 30000);
  }

  function stopPolling() {
    if (pollInterval) clearInterval(pollInterval);
    pollInterval = null;
  }

  stopAuthSubscription = getAuthenticationRecoveryCoordinator().subscribe(state => {
    if (state.status === 'expired') {
      stopPolling();
    } else if (state.status === 'authenticated') {
      startPolling({ immediate: true });
    }
  });
  startPolling({ immediate: true });

  headerTeardown = () => {
    cleanup.splice(0).forEach(remove => remove());
    closeNav({ restoreFocus: false });
    closeSidebar({ restoreFocus: false });
  };
}
export function destroyHeader() {
  headerTeardown?.();
  headerTeardown = null;
  if (pollInterval) { clearInterval(pollInterval); pollInterval = null; }
  stopAuthSubscription?.();
  stopAuthSubscription = null;
}
