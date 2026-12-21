/**
 * Getting Started / User Guide view.
 */
import { navigate } from '../router.js';
import { getPlayer } from '../services/auth.js';
import { esc } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { getGuideSections, getGuideStats, getLandingGuideSteps } from '../guide/guideContent.js';

function roleLabel(audience) {
  switch (audience) {
    case 'dm': return 'DM';
    case 'player': return 'Spieler';
    case 'new': return 'Start';
    default: return 'Alle';
  }
}

const GUIDE_ICON_BY_SECTION = Object.freeze({
  overview: 'book',
  account: 'login',
  join: 'group',
  'create-campaign': 'book',
  'dm-manage': 'shield',
  'player-play': 'combat',
  characters: 'user',
  'live-tools': 'dice-d20',
  maps: 'map'
});

const GUIDE_ROUTE_LABELS = Object.freeze({
  '/': 'Startseite öffnen',
  '/login': 'Anmeldung öffnen',
  '/campaigns': 'Kampagnenübersicht öffnen',
  '/campaign/new': 'Kampagne erstellen öffnen',
  '/campaign/:id': 'Kampagnendetails öffnen',
  '/campaign/:id/select-character': 'Charakterauswahl öffnen',
  '/character/create': 'Charakter erstellen öffnen',
  '/campaign/:id/review/:cpId': 'Charakterprüfung öffnen',
  '/campaign/:id/cockpit': 'DM-Cockpit öffnen',
  '/campaign/:id/gm': 'DM-Spielansicht öffnen',
  '/campaign/:id/play': 'Spieleransicht öffnen',
  '/campaign/:id/table': 'Tischansicht öffnen',
  '/profile': 'Profil öffnen'
});

function guideIcon(section, index) {
  const icon = GUIDE_ICON_BY_SECTION[section.id] || section.visual?.icon || String(index + 1);
  if (GUIDE_ICON_BY_SECTION[section.id]) {
    return `<img src="/assets/dicekeeper/icons/${icon}.webp" alt="" aria-hidden="true" width="24" height="24" decoding="async">`;
  }
  return `<span aria-hidden="true">${esc(icon)}</span>`;
}

function guideRouteLink(route) {
  const label = GUIDE_ROUTE_LABELS[route] || 'Ansicht öffnen';
  return `<a class="guide-route-link" href="#${esc(route)}" aria-label="${esc(label)} (${esc(route)})" title="${esc(route)}">${esc(label)}<code class="guide-route-target" aria-hidden="true">${esc(route)}</code></a>`;
}

function renderList(items, className) {
  if (!items || items.length === 0) return '';
  return `<ul class="${className}">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

function renderSection(section, index) {
  return `
    <article class="guide-section" id="guide-${esc(section.id)}" aria-labelledby="guide-${esc(section.id)}-title">
      <div class="guide-section-marker">${guideIcon(section, index)}</div>
      <div class="guide-section-body">
        <div class="guide-section-kicker">${esc(roleLabel(section.audience))}</div>
        <h2 id="guide-${esc(section.id)}-title">${esc(section.title)}</h2>
        ${section.summary ? `<p class="guide-section-summary">${esc(section.summary)}</p>` : ''}
        ${renderList(section.steps, 'guide-steps-list')}
        <div class="guide-section-meta">
          ${section.capabilities && section.capabilities.length ? `
            <div>
              <span class="guide-meta-label">Funktionen</span>
              ${renderList(section.capabilities, 'guide-feature-list')}
            </div>
          ` : ''}
          ${section.routes?.length ? `
            <div>
              <span class="guide-meta-label">Einstieg</span>
              <div class="guide-chip-row" aria-label="Zugehörige Routen">
                ${section.routes.map(guideRouteLink).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}

function getGuideScrollBehavior() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export default async function GuideView() {
  const app = document.getElementById('app');
  const player = getPlayer();
  document.body.classList.toggle('has-header', Boolean(player));
  document.body.classList.add('phase7-book-page');

  const sections = getGuideSections();
  const stats = getGuideStats();
  const quickSteps = getLandingGuideSteps();
  const header = player ? renderHeader() : '';

  app.innerHTML = header + `
    <div class="guide-page" data-guide-role="${player ? 'authenticated' : 'public'}">
      ${player ? `
        <nav class="guide-topbar" aria-label="Abenteuerbuch-Navigation">
          <button type="button" class="guide-back-btn dk-button dk-button--ghost" id="guideBackBtn">${player ? 'Zur Kampagnenübersicht' : 'Zur Startseite'}</button>
          <a class="guide-brand" href="#/">Dicekeeper</a>
        </nav>
      ` : `
        <nav class="lp-nav guide-public-nav" aria-label="Öffentliche Navigation">
          <div class="lp-nav-inner">
            <a class="lp-nav-brand" href="#/" aria-label="Dicekeeper Startseite">
              <img class="lp-nav-crest" src="/assets/dicekeeper/heraldry/dragon-crest-red.webp" alt="" aria-hidden="true" width="42" height="42" decoding="async">
              <span class="lp-nav-brand-name">Dicekeeper</span>
            </a>
            <div class="lp-nav-right">
              <button type="button" class="lp-nav-guide is-active" id="lpNavGuide" aria-current="page">Abenteuerbuch</button>
              <a class="lp-nav-guide lp-nav-agent" id="lpNavAgent" href="#/guide">KI-Skills</a>
              <button type="button" class="lp-nav-login" id="lpNavLogin">Anmelden</button>
            </div>
          </div>
        </nav>
      `}

      <main class="guide-shell" aria-labelledby="guidePageTitle">
        <section class="guide-hero" aria-labelledby="guidePageTitle">
          <div class="guide-hero-copy">
            <p class="guide-eyebrow">The Living Chronicle · Abenteuerbuch</p>
            <h1 id="guidePageTitle">Von Account bis Abenteuer</h1>
            <p>Diese Anleitung gibt dir einen klaren Überblick über Dicekeeper: vom ersten Login über Kampagnen und Charaktere bis zum gemeinsamen Spieltisch.</p>
            <div class="guide-stats" aria-label="Guide Umfang">
              <span><strong>${stats.sections}</strong> Kapitel</span>
              <span><strong>${stats.steps}</strong> Schritte</span>
              <span><strong>${stats.features}</strong> Funktionen</span>
            </div>
            <div class="guide-hero-actions">
              <button type="button" class="guide-primary-link dk-button dk-button--primary" data-guide-target="guide-account">Loslegen</button>
              <button type="button" class="guide-secondary-link dk-button dk-button--ghost" data-guide-target="guide-player-play">Zum Spielen</button>
            </div>
          </div>
          <div class="guide-hero-visual dk-panel dk-panel--chapter" aria-label="Dicekeeper Ablaufgrafik">
            <img src="/assets/dicekeeper/mascot/dragon-reading.webp" alt="Dicekeeper-Drache liest im Abenteuerbuch" class="guide-dice-img">
            <div class="guide-flow">
              ${quickSteps.map(step => `
                <button type="button" class="dk-button dk-button--tertiary" data-guide-target="guide-${esc(step.id)}">
                  <strong>${esc(step.title)}</strong>
                  <span>${esc(step.summary || '')}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </section>

        <div class="guide-layout">
          <aside class="guide-toc dk-panel dk-panel--leather" aria-label="Kapitelübersicht">
            <div class="guide-toc-title">Inhalt</div>
            ${sections.map((section, index) => `<button type="button" class="dk-button dk-button--ghost" data-guide-target="guide-${esc(section.id)}">${guideIcon(section, index)}<span>${esc(section.title)}</span></button>`).join('')}
          </aside>
          <div class="guide-content">
            ${sections.map(renderSection).join('')}
          </div>
        </div>
      </main>
    </div>
  `;

  if (player) initHeader();

  document.getElementById('guideBackBtn').addEventListener('click', () => {
    navigate(player ? '/campaigns' : '/');
  });

  document.querySelectorAll('[data-guide-target]').forEach(button => {
    button.addEventListener('click', () => {
      document.getElementById(button.dataset.guideTarget)?.scrollIntoView({
        behavior: getGuideScrollBehavior(),
        block: 'start'
      });
    });
  });

  return () => {
    if (player) destroyHeader();
    document.body.classList.remove('phase7-book-page');
  };
}
