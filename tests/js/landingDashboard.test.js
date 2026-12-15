import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import LandingView from '../../src/main/resources/META-INF/resources/app/views/LandingView.js';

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
});
