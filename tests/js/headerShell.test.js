import { describe, expect, it, vi } from 'vitest';

import {
  getShellLayoutForPath,
  renderShellFrame
} from '../../src/main/resources/META-INF/resources/app/components/header.js';

describe('app shell layout contracts', () => {
  it.each([
    ['/', 'public'],
    ['/login', 'public'],
    ['/campaigns', 'application'],
    ['/campaign/42', 'application'],
    ['/campaign/42/gm', 'workspace'],
    ['/campaign/42/cockpit', 'workspace'],
    ['/campaign/42/play', 'workspace'],
    ['/campaign/42/table?readonly=true', 'shared-display']
  ])('classifies %s as %s', (path, expected) => {
    expect(getShellLayoutForPath(path)).toBe(expected);
  });

  it('renders a semantic frame without escaping trusted content slots', () => {
    const markup = renderShellFrame({
      variant: 'workspace',
      eyebrow: 'Kapitel I',
      title: 'Die verborgene Bibliothek',
      breadcrumbs: '<a href="#/campaigns">Kampagnen</a>',
      content: '<section data-test="content">Chronik</section>'
    });

    expect(markup).toContain('<main class="app-shell app-shell--workspace" data-layout="workspace">');
    expect(markup).toContain('<h1>Die verborgene Bibliothek</h1>');
    expect(markup).toContain('<section data-test="content">Chronik</section>');
    expect(markup).toContain('aria-label="Brotkrümel"');
  });

  it('returns focus to the opener when navigation and notifications close', async () => {
    sessionStorage.setItem('player', JSON.stringify({ id: 7, username: 'tester' }));
    window.fetch = vi.fn().mockResolvedValue(new Response('0', {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }));
    document.body.innerHTML = (await import('../../src/main/resources/META-INF/resources/app/components/header.js')).renderHeader();
    const header = await import('../../src/main/resources/META-INF/resources/app/components/header.js');
    header.initHeader();

    const navToggle = document.querySelector('#appNavToggle');
    const navOverlay = document.querySelector('#appNavOverlay');
    navToggle.focus();
    navToggle.click();
    expect(document.activeElement).toBe(document.querySelector('.app-nav-link'));
    navOverlay.click();
    expect(document.activeElement).toBe(navToggle);

    const notificationButton = document.querySelector('#notificationBtn');
    const notificationOverlay = document.querySelector('#notificationOverlay');
    notificationButton.focus();
    notificationButton.click();
    notificationOverlay.click();
    expect(document.activeElement).toBe(notificationButton);

    header.destroyHeader();
  });
});
