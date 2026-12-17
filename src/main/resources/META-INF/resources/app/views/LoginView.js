/**
 * Login View – Keycloak sign-in entry point
 */
import {
  clearPlayer,
  completeAuthenticationCallback,
  getPlayer,
  sanitizeRedirectPath,
  startLogin
} from '../services/auth.js';
import { navigate } from '../router.js';
import { requestAccountDeletion } from '../services/accountDeletion.js';

export default async function LoginView() {
  const app = document.getElementById('app');
  document.body.classList.remove('has-header');

  const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
  const isKeycloakCallback = params.get('kc') === '1';
  const loggedOut = params.get('logout') === '1';
  const keycloakError = params.get('kc_error');
  const keycloakErrorDescription = params.get('kc_error_description');
  const keycloakSessionExpired = params.get('kc_expired') === '1';
  const nextPath = sanitizeRedirectPath(params.get('next'), '/campaigns');

  if (getPlayer() && !isKeycloakCallback && !loggedOut && !keycloakError && !keycloakSessionExpired) {
    navigate(nextPath);
    return;
  }

  app.innerHTML = `
    <div class="login-page">
      <div class="login-ambient" aria-hidden="true"></div>
      <header class="login-nav">
        <a class="login-nav-brand" href="#/" aria-label="Dicekeeper Startseite">
          <img src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true">
          <span>Dicekeeper</span>
        </a>
        <span class="login-nav-subtitle">The Living Chronicle</span>
      </header>

      <main class="login-shell">
        <section class="login-showcase" aria-labelledby="loginShowcaseTitle">
          <div class="login-showcase-frame">
            <p class="login-eyebrow">Spielerzugang</p>
            <div class="login-brand">
              <img class="login-crest" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true">
              <div>
                <div class="login-app-name">Dicekeeper</div>
                <div class="login-tagline">Roll with it.</div>
              </div>
            </div>
            <h1 id="loginShowcaseTitle" class="login-showcase-title">Dein gemeinsamer Spieltisch ist bereit.</h1>
            <p class="login-showcase-copy">Kampagnen, Charaktere und der Ablauf eurer nächsten Sitzung bleiben an einem Ort verbunden.</p>
            <div class="login-showcase-divider" aria-hidden="true"></div>
            <p class="login-showcase-note">Melde dich über deinen zentralen Dicekeeper-Zugang an.</p>
            <img class="login-mascot" src="/assets/dicekeeper/mascot/dragon-default.webp" alt="" aria-hidden="true">
          </div>
        </section>

        <section class="login-card" aria-labelledby="loginPageTitle">
          <div class="login-card-header">
            <img class="login-card-crest" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true">
            <h2 id="loginPageTitle">Willkommen zurück.</h2>
            <p>Sichere Anmeldung für Kampagnen, Charaktere und euren gemeinsamen Spieltisch.</p>
          </div>
          <div class="login-form-section">
            <div class="login-account-label">Account</div>
            <div class="login-input-wrap">
              <span class="login-input-icon" aria-hidden="true">✦</span>
              <div class="login-input-copy">
                <strong>Anmeldung über Keycloak</strong>
                <span>Du wirst zum zentralen Login weitergeleitet.</span>
              </div>
            </div>
            <button type="button" class="login-submit" id="loginBtn">
              <span class="login-submit-text">Mit Keycloak anmelden</span>
              <span class="login-submit-arrow" aria-hidden="true">→</span>
            </button>
            <div id="loginStatus" class="login-status" role="status" aria-live="polite"></div>
          </div>
        </section>
      </main>
      </div>
      <div class="login-footer">© 2026 Dicekeeper — Roll with it.</div>
    </div>
  `;

  const btn = document.getElementById('loginBtn');
  const statusEl = document.getElementById('loginStatus');
  let resumeDeletionMode = false;

  function setStatus(msg, isError = false) {
    statusEl.textContent = msg || '';
    statusEl.className = 'login-status' + (isError ? ' error' : msg ? ' info' : '');
  }

  function renderKeycloakError() {
    if (keycloakSessionExpired) {
      setStatus('Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.', true);
      return;
    }

    if (!keycloakError && !keycloakErrorDescription) {
      return;
    }

    if (keycloakErrorDescription === 'authentication_expired') {
      setStatus('Die Anmeldung in diesem Tab ist abgelaufen. Wenn die Verifizierung bereits im neuen Fenster geklappt hat, kannst du dieses Fenster schließen oder dich hier erneut anmelden.', true);
      return;
    }

    const detail = keycloakErrorDescription || keycloakError || 'Unbekannter Fehler';
    setStatus('Keycloak-Fehler: ' + detail, true);
  }

  function needsFreshAppSession(err) {
    return err?.status === 499 || /\bHTTP 499\b/.test(err?.message || '');
  }

  async function completeKeycloakLogin() {
    btn.disabled = true;
    btn.querySelector('.login-submit-text').textContent = 'Authentifiziere…';
    btn.querySelector('.login-submit-arrow').innerHTML = '<span class="login-spinner"></span>';
    setStatus('Synchronisiere Benutzerprofil…');
    try {
      await completeAuthenticationCallback(nextPath, { navigate });
      setStatus('Anmeldung erfolgreich. Weiterleitung…');
    } catch (err) {
      if (err?.code === 'ACCOUNT_DELETION_PENDING') {
        clearPlayer();
        resumeDeletionMode = true;
        setStatus(err.message, true);
        return;
      }
      if (err?.code === 'ACCOUNT_DELETION_COMPLETED') {
        clearPlayer();
        setStatus(err.message, true);
        return;
      }
      if (needsFreshAppSession(err)) {
        clearPlayer();
        setStatus('Verifizierung erkannt. Anmeldung wird neu verbunden…');
        startLogin(nextPath);
        return;
      }
      setStatus('Anmeldung fehlgeschlagen: ' + (err.message || 'Unbekannter Fehler'), true);
    } finally {
      btn.disabled = false;
      btn.querySelector('.login-submit-text').textContent = resumeDeletionMode
        ? 'Löschung fortsetzen'
        : 'Mit Keycloak anmelden';
      btn.querySelector('.login-submit-arrow').textContent = '→';
    }
  }

  async function resumeDeletion() {
    btn.disabled = true;
    btn.querySelector('.login-submit-text').textContent = 'Löschung wird fortgesetzt…';
    const result = await requestAccountDeletion();
    if (result.ok) {
      clearPlayer();
      sessionStorage.clear();
      localStorage.clear();
      window.location.assign('/');
      return;
    }
    setStatus(result.message, true);
    btn.disabled = !result.retryable;
    btn.querySelector('.login-submit-text').textContent = 'Löschung fortsetzen';
  }

  btn.addEventListener('click', () => {
    if (resumeDeletionMode) {
      resumeDeletion();
      return;
    }
    setStatus('Weiterleitung zu Keycloak…');
    startLogin(nextPath);
  });

  if (loggedOut) {
    clearPlayer();
    setStatus('Du wurdest abgemeldet.');
  }

  renderKeycloakError();

  if (isKeycloakCallback) {
    completeKeycloakLogin();
  }

  return () => {};
}
