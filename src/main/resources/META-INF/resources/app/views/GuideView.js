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

function renderList(items, className) {
  if (!items || items.length === 0) return '';
  return `<ul class="${className}">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

function renderSection(section, index) {
  return `
    <article class="guide-section" id="guide-${esc(section.id)}" aria-labelledby="guide-${esc(section.id)}-title">
      <div class="guide-section-marker" aria-hidden="true">${esc(section.visual?.icon || String(index + 1))}</div>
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
                ${section.routes.map(route => `<code>${esc(route)}</code>`).join('')}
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
      <nav class="guide-topbar" aria-label="Abenteuerbuch-Navigation">
        <button type="button" class="guide-back-btn dk-button dk-button--ghost" id="guideBackBtn">${player ? 'Zur Kampagnenübersicht' : 'Zur Startseite'}</button>
        <a class="guide-brand" href="#/">Dicekeeper</a>
      </nav>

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
            ${sections.map((section, index) => `<button type="button" class="dk-button dk-button--ghost" data-guide-target="guide-${esc(section.id)}"><span aria-hidden="true">${esc(section.visual?.icon || String(index + 1))}</span>${esc(section.title)}</button>`).join('')}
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
