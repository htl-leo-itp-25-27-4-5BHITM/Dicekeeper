import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  buildGraph,
  createLayout,
  matchingIds,
  namesFor,
  nodeRadius
} from '../../src/main/resources/META-INF/resources/app/services/storyWikiGraph.js';

const PAGES = [
  { id: 1, category: 'NSC', title: 'Hafenmeisterin Ysolde', content: 'Schuldet der Gilde der Grauen Netze Geld. Wohnt am Grauen Kai.' },
  { id: 2, category: 'FRAKTION', title: 'Gilde der Grauen Netze', content: 'Erpresst Ysolde.' },
  { id: 3, category: 'ORT', title: 'Grauen Kai', content: 'Nebel und Kisten.' },
  { id: 4, category: 'SONSTIGES', title: 'Wetter', content: 'Immer Nebel.' }
];

describe('story wiki graph', () => {
  it('finds mentions by full title and by the short name of NPCs', () => {
    const graph = buildGraph(PAGES);
    expect(graph.outgoing.get(1)).toEqual([2, 3]);
    expect(graph.outgoing.get(2)).toEqual([1]);
    expect(graph.incoming.get(3)).toEqual([1]);
    expect(graph.edges).toEqual([
      { source: 1, target: 2, mutual: true },
      { source: 1, target: 3, mutual: false }
    ]);
    expect(graph.nodes.find(node => node.id === 4).degree).toBe(0);
    expect(graph.nodes.find(node => node.id === 1).degree).toBe(3);
  });

  it('only matches whole words and ignores short or shared names', () => {
    const pages = [
      { id: 1, category: 'NSC', title: 'Bruder Kai', content: '' },
      { id: 2, category: 'ORT', title: 'Grauen Kai', content: '' },
      { id: 3, category: 'ORT', title: 'Ox', content: '' },
      { id: 4, category: 'HANDLUNG', title: 'Akt 1', content: 'Am Kaiufer liegt ein Ox. Grauen Kai!' }
    ];
    const names = namesFor(pages);
    expect(names.get(1)).toEqual(['Bruder Kai']); // „Kai“ steckt auch in „Grauen Kai“
    expect(names.get(3)).toEqual([]);
    expect(buildGraph(pages).outgoing.get(4)).toEqual([2]);
  });

  it('lays out nodes without overlap and keeps known positions', () => {
    const graph = buildGraph(PAGES);
    const layout = createLayout(graph, { width: 800, height: 600 });
    const steps = layout.settle(800);
    expect(steps).toBeGreaterThan(10);
    for (const a of layout.nodes) {
      expect(Number.isFinite(a.x) && Number.isFinite(a.y)).toBe(true);
      for (const b of layout.nodes) {
        if (a === b) continue;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r);
      }
    }
    const positions = new Map(layout.nodes.map(node => [node.id, { x: node.x, y: node.y }]));
    const again = createLayout(graph, { width: 800, height: 600, positions });
    expect(again.byId.get(1).x).toBe(positions.get(1).x);
    expect(again.alpha).toBeLessThan(0.1);
    expect(nodeRadius(0)).toBe(10);
    expect(nodeRadius(100)).toBe(26);
  });

  it('searches titles and content', () => {
    expect(matchingIds(PAGES, '')).toBeNull();
    expect([...matchingIds(PAGES, 'nebel')]).toEqual([3, 4]);
  });
});

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('story wiki page', () => {
  let calls;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    sessionStorage.setItem('player', JSON.stringify({ id: 5, name: 'DM' }));
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => {});
    calls = [];
    let pages = PAGES.map(page => ({ ...page, source: 'DM', updatedAt: 1 }));
    vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
      calls.push({ url, options });
      if (url === '/api/campaign/7') return json({ id: 7, name: 'Laternen von Morvhal' });
      if (url === '/api/campaign/7/story-wiki' && (!options.method || options.method === 'GET')) return json(pages);
      if (url === '/api/campaign/7/story-wiki/4' && options.method === 'PUT') {
        const body = JSON.parse(options.body);
        pages = pages.map(page => (page.id === 4 ? { ...page, ...body } : page));
        return json(pages.find(page => page.id === 4));
      }
      if (url === '/api/campaign/8/story-wiki') return json({ error: 'Nur der DM dieser Kampagne darf das.' }, 403);
      return json([]);
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it('draws nodes and edges, shows details and saves edits', async () => {
    const { default: StoryWikiView } = await import('../../src/main/resources/META-INF/resources/app/views/StoryWikiView.js');
    const cleanup = await StoryWikiView({ id: '7' });

    expect(document.querySelectorAll('.sw-node')).toHaveLength(4);
    expect(document.querySelectorAll('.sw-edge')).toHaveLength(2);
    expect(document.querySelector('#swSub').textContent).toContain('Laternen von Morvhal · 4 Seiten · 2 Verbindungen');
    expect(document.querySelector('#swPanel').textContent).toContain('Ohne Verbindung (1)');

    document.querySelector('[data-select="1"]').click();
    const panel = document.querySelector('#swPanel').textContent;
    expect(panel).toContain('Hafenmeisterin Ysolde');
    expect(panel).toContain('Erwähnt (2)');
    expect(panel).toContain('Erwähnt von (1)');
    expect(document.querySelector('.sw-node[data-id="4"]').classList.contains('is-dim')).toBe(true);

    document.querySelector('[data-category="SONSTIGES"]').click();
    expect(document.querySelector('.sw-node[data-id="4"]').classList.contains('is-hidden')).toBe(true);

    document.querySelector('[data-select="4"]').click();
    document.querySelector('[data-action="edit"]').click();
    document.querySelector('#swContent').value = 'Nebel über dem Grauen Kai.';
    document.querySelector('[data-action="save"]').click();
    await vi.waitFor(() => expect(document.querySelectorAll('.sw-edge')).toHaveLength(3));
    const put = calls.find(call => call.options.method === 'PUT');
    expect(JSON.parse(put.options.body)).toMatchObject({ category: 'SONSTIGES', title: 'Wetter', content: 'Nebel über dem Grauen Kai.' });

    cleanup();
  });

  it('shows the server message for non-DMs', async () => {
    const { default: StoryWikiView } = await import('../../src/main/resources/META-INF/resources/app/views/StoryWikiView.js');
    const cleanup = await StoryWikiView({ id: '8' });
    expect(document.querySelector('#swEmpty').textContent).toContain('Nur der DM dieser Kampagne darf das.');
    expect(document.querySelectorAll('.sw-node')).toHaveLength(0);
    cleanup();
  });
});
