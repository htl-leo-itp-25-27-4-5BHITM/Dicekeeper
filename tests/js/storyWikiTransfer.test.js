import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  buildWikiExport,
  importWiki,
  parseWikiImport,
  planWikiImport,
  wikiExportFilename
} from '../../src/main/resources/META-INF/resources/app/services/storyWikiTransfer.js';
import { openStoryGenerator } from '../../src/main/resources/META-INF/resources/app/components/storyGenerator.js';

const PAGES = [
  { id: 1, category: 'NSC', title: 'Hafenmeisterin Ysolde', content: 'Schuldet der Gilde Geld.', source: 'KI', updatedAt: 5 },
  { id: 2, category: 'ORT', title: 'Grauer Kai', content: null, source: 'DM', updatedAt: 6 }
];
const fileOf = (data, size = 100) => ({ size, text: async () => (typeof data === 'string' ? data : JSON.stringify(data)) });
const wrap = pages => JSON.stringify({ format: 'dicekeeper-story-wiki', version: 1, pages });

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

/** Kleines Wiki im Speicher mit demselben Upsert wie das Backend. */
function installServer(initial = [], { failOn } = {}) {
  const server = { pages: initial.map(page => ({ ...page })), posts: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    if (url === '/api/ai/status') return json({ providers: {} });
    if (url.endsWith('/story-ai/info')) return json({ checkModels: {} });
    if (url === '/api/campaign/7') return json({ id: 7, name: 'Laternen' });
    if (url !== '/api/campaign/7/story-wiki') return json([]);
    if (options.method !== 'POST') return json(server.pages);
    const page = JSON.parse(options.body);
    if (page.title === failOn) return json({ error: 'Serverfehler' }, 500);
    server.posts.push(page);
    const old = server.pages.find(p => p.category === page.category && p.title.toLowerCase() === page.title.toLowerCase());
    if (old) Object.assign(old, page);
    else server.pages.push({ id: 100 + server.pages.length, ...page });
    return json(old || server.pages.at(-1));
  }));
  return server;
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('story wiki export format', () => {
  it('survives a round trip and leaves out database fields', () => {
    const data = buildWikiExport(PAGES, 'Laternen', new Date('2026-12-22T10:00:00Z'));
    expect(data).toMatchObject({ format: 'dicekeeper-story-wiki', version: 1, exportedAt: '2026-12-22T10:00:00.000Z', campaign: 'Laternen' });
    expect(parseWikiImport('\uFEFF' + JSON.stringify(data))).toEqual([
      { category: 'NSC', title: 'Hafenmeisterin Ysolde', content: 'Schuldet der Gilde Geld.', source: 'KI' },
      { category: 'ORT', title: 'Grauer Kai', content: '', source: 'DM' }
    ]);
  });

  it('builds a safe file name', () => {
    const day = new Date(2026, 11, 2);
    expect(wikiExportFilename('Die Türme: „Süd/Ost“', day)).toBe('story-wiki-die-tuerme-sued-ost-2026-12-02.json');
    expect(wikiExportFilename('', day)).toBe('story-wiki-2026-12-02.json');
  });

  it.each([
    ['{kaputt', 'kein gültiges JSON'],
    ['null', 'kein Story-Wiki-Export'],
    ['[]', 'kein Story-Wiki-Export'],
    [JSON.stringify({ format: 'dicekeeper-story-wiki', version: 2, pages: [] }), 'Unbekannte Version'],
    [wrap([]), 'keine Seiten'],
    [wrap([null]), 'Titel'],
    [wrap([{ category: 'NSC', title: 'x'.repeat(121) }]), 'Titel'],
    [wrap([{ category: 'Drache', title: 'x' }]), 'Unbekannte Kategorie'],
    [wrap([{ category: 'NSC', title: 'x', content: 'y'.repeat(4001) }]), 'höchstens 4000'],
    [wrap([{ category: 'NSC', title: 'x', content: {} }]), 'muss Text sein'],
    [wrap([{ category: 'NSC', title: 'Ysolde' }, { category: 'npc', title: ' ysolde ' }]), 'doppelt']
  ])('rejects invalid files (%#)', (text, message) => {
    expect(() => parseWikiImport(text)).toThrow(message);
  });

  it('enforces the limit of 200 pages', () => {
    const existing = Array.from({ length: 200 }, (_, i) => ({ category: 'ORT', title: 'Ort ' + i, content: 'a' }));
    expect(planWikiImport([{ category: 'ORT', title: 'ort 3', content: 'b' }], existing).changed).toHaveLength(1);
    expect(() => planWikiImport([{ category: 'ORT', title: 'Neu', content: 'b' }], existing)).toThrow('201 Seiten');
  });
});

describe('story wiki import', () => {
  const incoming = {
    format: 'dicekeeper-story-wiki', version: 1, pages: [
      { category: 'NSC', title: 'hafenmeisterin ysolde', content: 'Neu.', source: 'DM' },
      { category: 'ORT', title: 'Grauer Kai', content: '' },
      { category: 'ORT', title: 'Turm', content: 'Alt.' }
    ]
  };

  it('asks, saves new and changed pages and keeps the rest', async () => {
    const server = installServer([...PAGES, { id: 3, category: 'SONSTIGES', title: 'Wetter', content: 'Nebel' }]
      .map(page => ({ ...page, content: page.content || '' })));
    const ask = vi.fn(() => true);
    const result = await importWiki(7, fileOf(incoming), ask);
    expect(ask.mock.calls[0][0]).toContain('1 Seite neu');
    expect(ask.mock.calls[0][0]).toContain('1 Seite überschrieben');
    expect(ask.mock.calls[0][0]).toContain('1 Seite unverändert');
    expect(result).toMatchObject({ saved: 2, type: 'success' });
    expect(server.posts.map(page => page.title)).toEqual(['Turm', 'hafenmeisterin ysolde']);
    expect(server.pages.map(page => page.title)).toContain('Wetter');

    // Zweiter Import ändert nichts mehr
    expect(await importWiki(7, fileOf(incoming), ask)).toMatchObject({ saved: 0, type: 'info' });
  });

  it('saves nothing when cancelled or when the file is too large', async () => {
    const server = installServer();
    expect(await importWiki(7, fileOf(incoming), () => false)).toBeNull();
    await expect(importWiki(7, fileOf(incoming, 11 * 1024 * 1024), () => true)).rejects.toThrow('zu groß');
    expect(server.posts).toEqual([]);
  });

  it('reports how far it got when the server fails', async () => {
    installServer([], { failOn: 'Grauer Kai' });
    const result = await importWiki(7, fileOf(incoming), () => true);
    expect(result).toMatchObject({ saved: 1, type: 'error' });
    expect(result.message).toContain('1 von 3 Seiten');
    expect(result.message).toContain('Serverfehler');
  });
});

describe('export and import buttons', () => {
  let blobs;

  beforeEach(() => {
    blobs = [];
    vi.stubGlobal('confirm', () => true);
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => {});
    URL.createObjectURL = blob => { blobs.push(blob); return 'blob:test'; };
    URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  function choose(input, data) {
    Object.defineProperty(input, 'files', { value: [fileOf(data)] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  it('work in the story dialog', async () => {
    const server = installServer(PAGES);
    const dialog = openStoryGenerator({ campaignId: 7, campaignName: 'Laternen' });
    await dialog.ready;
    document.querySelector('[data-action="wiki-export"]').click();
    await vi.waitFor(() => expect(blobs).toHaveLength(1));

    choose(document.querySelector('#sgWikiFile'), buildWikiExport([{ category: 'ORT', title: 'Turm', content: 'Alt.' }]));
    await vi.waitFor(() => expect(document.querySelector('#sgWiki').textContent).toContain('Turm'));
    expect(server.posts).toHaveLength(1);
    expect(document.querySelector('[data-action="wiki-import"]').disabled).toBe(false);
    dialog.close();
  });

  it('work on the graph page and wait for an open edit', async () => {
    installServer(PAGES);
    document.body.innerHTML = '<div id="app"></div>';
    sessionStorage.setItem('player', JSON.stringify({ id: 5, name: 'DM' }));
    const { default: StoryWikiView } = await import('../../src/main/resources/META-INF/resources/app/views/StoryWikiView.js');
    const cleanup = await StoryWikiView({ id: '7' });
    expect(document.querySelector('#swExport').textContent).toBe('Als JSON exportieren');
    expect(document.querySelector('#swExport').disabled).toBe(false);
    expect(document.querySelector('#swImport').textContent).toBe('JSON importieren');
    expect(document.querySelector('#swFit')).toBeNull();
    expect([...document.querySelectorAll('button')].some(button => button.textContent.trim() === 'Einpassen')).toBe(false);
    document.querySelector('#swExport').click();
    await vi.waitFor(() => expect(blobs).toHaveLength(1));

    const input = document.querySelector('#swImportFile');
    const picker = vi.spyOn(input, 'click').mockImplementation(() => {});
    document.querySelector('#swNew').click();
    document.querySelector('#swImport').click();
    expect(picker).not.toHaveBeenCalled();
    document.querySelector('[data-action="cancel"]').click();
    document.querySelector('#swImport').click();
    expect(picker).toHaveBeenCalled();

    choose(input, buildWikiExport([{ category: 'ORT', title: 'Turm', content: 'Alt.' }]));
    await vi.waitFor(() => expect(document.querySelectorAll('.sw-node')).toHaveLength(3));
    cleanup();
    sessionStorage.clear();
  });

  it('disables export on the graph page while the wiki is empty', async () => {
    installServer([]);
    document.body.innerHTML = '<div id="app"></div>';
    sessionStorage.setItem('player', JSON.stringify({ id: 5, name: 'DM' }));
    const { default: StoryWikiView } = await import('../../src/main/resources/META-INF/resources/app/views/StoryWikiView.js');
    const cleanup = await StoryWikiView({ id: '7' });
    await vi.waitFor(() => expect(document.querySelector('#swExport').disabled).toBe(true));
    expect(document.querySelector('#swImport').disabled).toBe(false);
    cleanup();
    sessionStorage.clear();
  });
});
