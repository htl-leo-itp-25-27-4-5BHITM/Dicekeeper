/**
 * Profile View
 */
import { clearPlayer, logout, requirePlayer, setPlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, initials, renderAvatarPicture } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { getTheme, toggleTheme } from '../services/theme.js';
import { runAccountDeletionFlow } from '../services/accountDeletion.js';

function renderProfileAvatarMedia(profilePicture) {
  return renderAvatarPicture(profilePicture, {
    cssSize: 120,
    alt: 'Profilbild',
    imgId: 'pvImg',
    pictureClass: 'profile-avatar__picture',
    imgClass: 'profile-avatar__image'
  });
}

export default async function ProfileView() {
  const player = requirePlayer();
  if (!player) return;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('phase7-book-page');

  const isAccessible = getTheme() === 'accessible';

  app.innerHTML = renderHeader() + `
    <main class="profile-page" aria-labelledby="profileHeading">
      <div class="card dk-panel dk-panel--parchment profile-card">
        <a href="#/campaigns" class="back-link profile-back-link">\u2190 Zur\u00fcck zu Kampagnen</a>
        <div class="card-header profile-card__header"><div class="card-title" id="profileHeading">Profil</div></div>
        <div class="profile-section">
          <div class="profile-avatar" id="pvAvatar" role="button" tabindex="0" aria-label="Profilbild ändern" title="Klicke um Profilbild zu \u00e4ndern">
            <span id="pvInitials" class="profile-avatar__initials${player.profilePicture ? ' is-hidden' : ''}">${initials(player.name || player.username)}</span>
            <div id="pvImageSlot" class="profile-avatar__image-slot${player.profilePicture ? '' : ' is-hidden'}">${renderProfileAvatarMedia(player.profilePicture)}</div>
            <div class="profile-avatar__overlay" aria-hidden="true"><span>\u00c4ndern</span></div>
          </div>
          <input type="file" id="pvFileInput" class="profile-avatar__input" accept="image/png,image/jpeg,image/svg+xml" />
          <div class="profile-email" id="pvEmail">${esc(player.email || '-')}</div>
        </div>
        <div class="form-group dk-field"><label class="dk-field__label" for="pvUsername">Benutzername</label><input class="dk-field__control" type="text" id="pvUsername" value="${esc(player.username || '')}" placeholder="Dein Benutzername" maxlength="50" /></div>
        <div class="form-group dk-field"><label class="dk-field__label" for="pvName">Anzeigename</label><input class="dk-field__control" type="text" id="pvName" value="${esc(player.name || '')}" placeholder="Dein Anzeigename" maxlength="100" /></div>
        <button type="button" class="btn btn-primary dk-button dk-button--primary profile-action" id="pvSave">\u00c4nderungen speichern</button>
        <button type="button" class="btn btn-secondary dk-button dk-button--ghost profile-action" id="pvBack">Abbrechen</button>

        <div class="divider"><span>Darstellung</span></div>
        <div class="theme-toggle-row">
          <div>
            <div class="theme-toggle-row__title">Barrierefreie Farben</div>
            <div class="theme-toggle-row__hint">Lila/Blau-Palette f\u00fcr bessere Lesbarkeit</div>
          </div>
          <button type="button" class="theme-toggle-btn ${isAccessible ? 'active' : ''}" id="pvThemeToggle" role="switch" aria-checked="${isAccessible}" aria-label="Barrierefreies Farbschema umschalten">
            <span class="theme-toggle-knob"></span>
          </button>
        </div>

        <div class="divider"><span>Session</span></div>
        <button type="button" class="btn btn-danger dk-button dk-button--secondary profile-action" id="pvLogout">Abmelden</button>
        <div class="divider"><span>Gefahrenbereich</span></div>
        <div class="profile-danger-copy">
          Dein Account wird dauerhaft gelöscht. Dazu gehören dein Dicekeeper-Profil, deine Mitgliedschaften und dein Keycloak-Konto.
        </div>
        <button type="button" class="btn btn-danger dk-button dk-button--danger profile-action" id="pvDeleteAccount">Account endgültig löschen</button>
        <div id="pvStatus" class="profile-status" role="status" aria-live="polite"></div>
      </div>
    </main>
  `;
  initHeader();

  let currentPlayer = player;

  // Fetch latest
  try {
    const r = await fetch('/api/player/id/' + player.id, { cache: 'no-store' });
    if (r.ok) { currentPlayer = await r.json(); setPlayer(currentPlayer); }
  } catch (e) {}

  function setStatus(msg, isError) {
    const el = document.getElementById('pvStatus');
    el.textContent = msg;
    el.classList.toggle('is-error', Boolean(isError));
    el.classList.toggle('is-success', Boolean(msg) && !isError);
  }

  document.getElementById('pvAvatar').addEventListener('click', () => document.getElementById('pvFileInput').click());
  document.getElementById('pvAvatar').addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      document.getElementById('pvFileInput').click();
    }
  });
  document.getElementById('pvFileInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    try {
      const r = await fetch('/api/player/' + currentPlayer.id + '/upload-profile-picture', { method: 'POST', body: fd });
      if (!r.ok) throw new Error(await r.text());
      currentPlayer = await r.json();
      setPlayer(currentPlayer);
      const imageSlot = document.getElementById('pvImageSlot');
      const initialsEl = document.getElementById('pvInitials');
      initialsEl.classList.toggle('is-hidden', Boolean(currentPlayer.profilePicture));
      imageSlot.classList.toggle('is-hidden', !currentPlayer.profilePicture);
      imageSlot.innerHTML = renderProfileAvatarMedia(currentPlayer.profilePicture);
      setStatus('Profilbild aktualisiert!', false);
    } catch (err) {
      setStatus('Upload fehlgeschlagen: ' + err.message, true);
    }
  });

  document.getElementById('pvSave').addEventListener('click', async () => {
    const btn = document.getElementById('pvSave');
    btn.disabled = true; btn.textContent = 'Speichern...';
    try {
      const payload = {};
      const u = document.getElementById('pvUsername').value.trim();
      const n = document.getElementById('pvName').value.trim();
      if (u) payload.username = u;
      if (n) payload.name = n;
      const r = await fetch('/api/player/' + currentPlayer.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error(await r.text());
      currentPlayer = await r.json();
      setPlayer(currentPlayer);
      setStatus('Profil gespeichert!', false);
    } catch (err) {
      setStatus('Fehler: ' + err.message, true);
    } finally { btn.disabled = false; btn.textContent = '\u00c4nderungen speichern'; }
  });

  document.getElementById('pvThemeToggle').addEventListener('click', () => {
    const newTheme = toggleTheme();
    const btn = document.getElementById('pvThemeToggle');
    btn.classList.toggle('active', newTheme === 'accessible');
    btn.setAttribute('aria-checked', newTheme === 'accessible');
  });

  // Listen for global theme changes and sync UI
  function onThemeChangedProfile(e) {
    const theme = e?.detail?.theme || getTheme();
    const btn = document.getElementById('pvThemeToggle');
    if (btn) {
      btn.classList.toggle('active', theme === 'accessible');
      btn.setAttribute('aria-checked', theme === 'accessible');
    }
  }
  document.addEventListener('theme:changed', onThemeChangedProfile);

  document.getElementById('pvBack').addEventListener('click', () => navigate('/campaigns'));
  document.getElementById('pvLogout').addEventListener('click', logout);
  document.getElementById('pvDeleteAccount').addEventListener('click', async () => {
    const btn = document.getElementById('pvDeleteAccount');
    await runAccountDeletionFlow({
      confirmFn: () => prompt('Dieser Schritt löscht deinen Dicekeeper-Account und dein Keycloak-Konto dauerhaft. Tippe LÖSCHEN, um fortzufahren.'),
      button: btn,
      onStatus: setStatus,
      onComplete: () => {
        clearPlayer();
        sessionStorage.clear();
        localStorage.clear();
        window.location.assign('/');
      }
    });
  });

  // Cleanup: remove our theme listener and destroy header when view is torn down
  return () => {
    document.removeEventListener('theme:changed', onThemeChangedProfile);
    destroyHeader();
    document.body.classList.remove('phase7-book-page');
  };
}
