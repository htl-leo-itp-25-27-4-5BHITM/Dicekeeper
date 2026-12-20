/**
 * Landing Page – standalone marketing page for Dicekeeper
 */
import { navigate } from '../router.js';
import { getPlayer } from '../services/auth.js';
import { getTheme, toggleTheme } from '../services/theme.js';
import { renderAgentSkillsSection, bindAgentSkillsSection } from '../components/agentSkills.js';

export default async function LandingView() {
  const app = document.getElementById('app');
  document.body.classList.remove('has-header');
  document.body.classList.add('landing-page');

  if (getPlayer()) { navigate('/campaigns'); return; }

  app.innerHTML = `
    <div class="lp">

      <!-- Navbar -->
      <nav class="lp-nav" aria-label="Öffentliche Navigation">
        <div class="lp-nav-inner">
          <a class="lp-nav-brand" href="#/" aria-label="Dicekeeper Startseite">
            <img class="lp-nav-crest" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true" width="42" height="42" decoding="async">
            <span class="lp-nav-brand-name">Dicekeeper</span>
          </a>
          <div class="lp-nav-right">
            <button type="button" class="lp-a11y-toggle" id="lpThemeToggle" title="Barrierefreie Farben" aria-label="Barrierefreie Farben umschalten" aria-pressed="false">
              <span class="lp-a11y-icon" aria-hidden="true">◉</span>
              <span class="lp-a11y-label">Barrierefreie Farben</span>
            </button>
            <button type="button" class="lp-nav-guide" id="lpNavGuide">Abenteuerbuch</button>
            <a class="lp-nav-guide lp-nav-agent" id="lpNavAgent" href="#agent-skills">KI-Skills</a>
            <button type="button" class="lp-nav-login" id="lpNavLogin">Anmelden</button>
          </div>
        </div>
      </nav>

      <main class="lp-main" id="lpMain" aria-labelledby="lpHeroHeading">
      <!-- Hero – full viewport -->
      <section class="lp-hero" aria-labelledby="lpHeroHeading">
        <div class="lp-hero-bg" aria-hidden="true"></div>
        <div class="lp-hero-corner lp-hero-corner--tl" aria-hidden="true"></div>
        <div class="lp-hero-corner lp-hero-corner--tr" aria-hidden="true"></div>
        <div class="lp-hero-corner lp-hero-corner--bl" aria-hidden="true"></div>
        <div class="lp-hero-corner lp-hero-corner--br" aria-hidden="true"></div>
        <div class="lp-hero-content">
          <div class="lp-hero-brand-lockup">
            <img class="lp-hero-title-frame" src="/assets/dicekeeper/frames/title-frame-red.webp" alt="" aria-hidden="true" decoding="async">
            <img class="lp-hero-mascot" src="/assets/dicekeeper/mascot/dragon-default.webp" alt="Dicekeeper-Drache" width="188" height="188" decoding="async">
            <div class="lp-hero-brand-copy">
              <span class="lp-hero-brand-name">Dicekeeper</span>
              <span class="lp-hero-brand-subtitle">The Living Chronicle</span>
            </div>
          </div>
          <h1 id="lpHeroHeading">Deine Welt für<br>Pen-&amp;-Paper-Abenteuer</h1>
          <div class="lp-hero-line animated-line" aria-hidden="true">
            <img src="/assets/dicekeeper/ornaments/divider-ornate.webp" alt="" aria-hidden="true" decoding="async">
          </div>
          <p>Pen&nbsp;&&nbsp;Paper Abenteuer online erleben. Kampagnen leiten, Helden erschaffen, gemeinsam w\u00fcrfeln\u00a0\u2013 alles an einem Ort.</p>
          <div class="lp-hero-actions">
            <button type="button" class="lp-btn-primary" id="lpHeroCta">Dein Abenteuer beginnen</button>
            <button type="button" class="lp-btn-secondary" id="lpHeroGuide">Mehr erfahren</button>
          </div>
        </div>
        <button type="button" class="lp-hero-scroll" aria-label="Zu den Funktionen scrollen">
          <span>\u2193</span>
        </button>
      </section>

      <!-- Features -->
      <section class="lp-section lp-features-section" id="lpFeaturesSection" aria-labelledby="lpFeaturesHeading">
        <div class="lp-container">
          <h2 class="lp-heading" id="lpFeaturesHeading">Alles für deine Chronik</h2>
          <p class="lp-subheading">Vier Werkzeuge, ein Spieltisch.</p>
          <div class="lp-features">
            <div class="lp-feature-card">
            <div class="lp-feature-icon" aria-hidden="true">✦</div>
              <h3>Kampagnen</h3>
              <p>Erstelle Welten, lade Spieler ein und steuere den gesamten Spielverlauf als Spielleiter.</p>
            </div>
            <div class="lp-feature-card">
            <div class="lp-feature-icon" aria-hidden="true">♙</div>
              <h3>Charaktere</h3>
              <p>Klasse, Hintergrund, F\u00e4higkeiten \u2013 baue deinen Helden Schritt f\u00fcr Schritt zusammen.</p>
            </div>
            <div class="lp-feature-card">
            <div class="lp-feature-icon" aria-hidden="true">▦</div>
              <h3>Karten & Tokens</h3>
              <p>Lade Battlemap hoch, platziere Tokens und bewege sie live f\u00fcr alle Spieler sichtbar.</p>
            </div>
            <div class="lp-feature-card">
            <div class="lp-feature-icon" aria-hidden="true">◆</div>
              <h3>W\u00fcrfeln & K\u00e4mpfen</h3>
              <p>W\u00fcrfelproben, Initiative und Kampfrunden\u00a0\u2013 direkt am digitalen Tisch.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="lp-section lp-steps-section" aria-labelledby="lpStepsHeading">
        <div class="lp-container">
          <h2 class="lp-heading" id="lpStepsHeading">So funktioniert\u2019s</h2>
          <div class="lp-steps">
            <div class="lp-step">
            <div class="lp-step-num">1</div>
              <strong>Einloggen</strong>
              <span>Mit Keycloak anmelden</span>
            </div>
            <div class="lp-step-line"></div>
            <div class="lp-step">
              <div class="lp-step-num">2</div>
              <strong>Kampagne w\u00e4hlen</strong>
              <span>Eigene starten oder beitreten</span>
            </div>
            <div class="lp-step-line"></div>
            <div class="lp-step">
              <div class="lp-step-num">3</div>
              <strong>Held erstellen</strong>
              <span>Charakter bauen & freigeben lassen</span>
            </div>
            <div class="lp-step-line"></div>
            <div class="lp-step">
              <div class="lp-step-num">4</div>
              <strong>Losw\u00fcrfeln</strong>
              <span>An den Spieltisch & spielen</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Prompt for Agent Skills (llms.txt) -->
${renderAgentSkillsSection()}

      <!-- Final CTA -->
      <section class="lp-section lp-cta-section">
        <div class="lp-container lp-cta-inner">
          <h2>Bereit f\u00fcr dein n\u00e4chstes Abenteuer?</h2>
          <p>Erstelle deinen Account in Sekunden und starte deine erste Kampagne.</p>
          <div class="lp-cta-actions">
            <button type="button" class="lp-btn-primary" id="lpBottomCta">Jetzt loslegen</button>
            <button type="button" class="lp-btn-secondary" id="lpBottomGuide">Mehr erfahren</button>
          </div>
        </div>
      </section>

      </main>
      <!-- Footer -->
      <footer class="lp-footer">
        <div class="lp-footer-inner">
          <span>&copy; 2026 Dicekeeper</span>
          <span>Roll with it.</span>
        </div>
      </footer>

    </div>
  `;

  const goLogin = () => navigate('/login');
  document.getElementById('lpNavLogin').addEventListener('click', goLogin);
  document.getElementById('lpHeroCta').addEventListener('click', goLogin);
  document.getElementById('lpBottomCta').addEventListener('click', goLogin);
  document.getElementById('lpNavGuide').addEventListener('click', () => navigate('/guide'));
  document.getElementById('lpHeroGuide').addEventListener('click', () => navigate('/guide'));
  document.getElementById('lpBottomGuide').addEventListener('click', () => navigate('/guide'));
  document.querySelector('.lp-hero-scroll')?.addEventListener('click', () => {
    document.getElementById('lpFeaturesSection')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
  });
  document.getElementById('lpNavAgent').addEventListener('click', (e) => {
    // Hash routing owns location.hash, so scroll instead of following the anchor.
    e.preventDefault();
    document.getElementById('agent-skills')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const unbindAgentSkills = bindAgentSkillsSection(app);

  // Theme toggle
  const themeBtn = document.getElementById('lpThemeToggle');
  if (getTheme() === 'accessible') themeBtn.classList.add('active');
  themeBtn.setAttribute('aria-pressed', getTheme() === 'accessible');
  themeBtn.addEventListener('click', () => {
    const next = toggleTheme();
    themeBtn.classList.toggle('active', next === 'accessible');
    themeBtn.setAttribute('aria-pressed', next === 'accessible');
  });

  // Listen for global theme changes to stay in sync when toggled elsewhere
  function onThemeChanged(e) {
    const theme = e?.detail?.theme || getTheme();
    themeBtn.classList.toggle('active', theme === 'accessible');
    themeBtn.setAttribute('aria-pressed', theme === 'accessible');
  }
  document.addEventListener('theme:changed', onThemeChanged);

  // Cleanup handler on view destroy if needed
  return () => {
    document.removeEventListener('theme:changed', onThemeChanged);
    unbindAgentSkills();
    document.body.classList.remove('landing-page');
  };
}
