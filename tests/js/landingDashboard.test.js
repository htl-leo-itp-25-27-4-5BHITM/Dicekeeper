import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import LandingView from '../../src/main/resources/META-INF/resources/app/views/LandingView.js';
import CampaignsView from '../../src/main/resources/META-INF/resources/app/views/CampaignsView.js';

describe('landing and dashboard presentation contracts', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    sessionStorage.clear();
    localStorage.clear();
    window.location.hash = '#/';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the public chronicle landing with the approved asset and named actions', async () => {
    const cleanup = await LandingView();

    expect(document.querySelector('.lp-hero').getAttribute('aria-labelledby')).toBe('lpHeroHeading');
    expect(document.querySelector('.lp-hero-bg').getAttribute('aria-hidden')).toBe('true');
    expect(document.querySelector('.lp-hero-bg').hasAttribute('style')).toBe(false);
    expect(document.querySelector('#lpNavLogin').getAttribute('type')).toBe('button');
    expect(document.querySelector('#lpThemeToggle').getAttribute('aria-pressed')).toBe('false');
    expect(document.querySelectorAll('.lp-feature-card')).toHaveLength(4);
    expect(document.querySelector('#lpAgentPrompt').hasAttribute('readonly')).toBe(true);

    cleanup?.();
  });

  it('renders the dashboard chronicle composition with accessible empty-state assets', async () => {
    sessionStorage.setItem('player', JSON.stringify({ id: 1, username: 'DM', name: 'Dungeon Master' }));
    window.location.hash = '#/campaigns';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [] })));

    const cleanup = await CampaignsView();
    expect(document.querySelector('.campaigns-welcome-banner')).toBeNull();
    expect(document.querySelector('#campaignsWelcomeTitle').textContent).toBe('Willkommen zurück, DM!');
    expect(document.querySelector('.campaigns-welcome-divider')).not.toBeNull();
    expect(document.querySelector('.campaigns-welcome-mascot').getAttribute('src')).toContain('dragon-default.webp');
    expect(document.querySelectorAll('.campaigns-quick-links img')).toHaveLength(3);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(document.querySelector('.campaigns-empty-art').getAttribute('src')).toContain('dragon-reading.webp');
    expect(document.querySelector('.campaigns-section-divider span').textContent).toBe('Öffentliche Abenteuer');

    cleanup?.();
    vi.unstubAllGlobals();
  });
});
