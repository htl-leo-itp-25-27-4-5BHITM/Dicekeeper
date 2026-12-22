import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  avoidListFrom,
  combineStory,
  normalizeCategory,
  parseStoryOutput,
  proposalState,
  verdictInfo
} from '../../src/main/resources/META-INF/resources/app/services/storyAiFormat.js';
import { readSse } from '../../src/main/resources/META-INF/resources/app/services/storyAiApi.js';
import { openStoryGenerator } from '../../src/main/resources/META-INF/resources/app/components/storyGenerator.js';

const OUTPUT = [
  '=== STORY ===',
  'Akt 1: Im Hafen von Morvhal verschwinden Laternen.',
  'Akt 2: Die Gilde der Grauen Netze.',
  '=== WIKI | NSC | Hafenmeisterin Ysolde ===',
  'Ziel: Hafen retten. Geheimnis: schuldet der Gilde Geld.',
  '=== WIKI | fraktion | Gilde der Grauen Netze ===',
  'Schmuggler mit Laternen-Zeichen.',
  '=== HINWEIS ===',
  'Content Note: Ertrinken in Akt 2.',
  '=== ENDE ==='
].join('\n');

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('story output format', () => {
  it('reads story, wiki pages and hint', () => {
    const parsed = parseStoryOutput(OUTPUT);
    expect(parsed.found).toBe(true);
    expect(parsed.complete).toBe(true);
    expect(parsed.story).toContain('Morvhal');
    expect(parsed.story).not.toContain('===');
    expect(parsed.wiki).toEqual([
      { category: 'NSC', title: 'Hafenmeisterin Ysolde', content: 'Ziel: Hafen retten. Geheimnis: schuldet der Gilde Geld.' },
      { category: 'FRAKTION', title: 'Gilde der Grauen Netze', content: 'Schmuggler mit Laternen-Zeichen.' }
    ]);
    expect(parsed.hint).toBe('Content Note: Ertrinken in Akt 2.');
  });

  it('works on a half streamed answer and with code fences, CRLF and unknown categories', () => {
    const partial = '```\r\n=== STORY ===\r\nNur der Anfang\r\n=== WIKI | Kreatur | Nebelwurm ===\r\nfrisst Licht';
    const parsed = parseStoryOutput(partial);
    expect(parsed.found).toBe(true);
    expect(parsed.complete).toBe(false);
    expect(parsed.story).toBe('Nur der Anfang');
    expect(parsed.wiki[0]).toEqual({ category: 'SONSTIGES', title: 'Nebelwurm', content: 'frisst Licht' });
  });

  it('keeps the last version of a page and drops empty pages', () => {
    const text = '=== WIKI | ORT | Turm ===\nalt\n=== WIKI | ORT | turm ===\nneu\n=== WIKI | ORT | Leer ===\n=== ENDE ===';
    const parsed = parseStoryOutput(text);
    expect(parsed.wiki).toEqual([{ category: 'ORT', title: 'turm', content: 'neu' }]);
  });

  it('finds nothing in free text', () => {
    expect(parseStoryOutput('Hier ist deine Geschichte ...').found).toBe(false);
  });

  it('normalizes categories', () => {
    expect(normalizeCategory('npc')).toBe('NSC');
    expect(normalizeCategory('Gegenstand')).toBe('GEGENSTAND');
    expect(normalizeCategory('Geheimnis ')).toBe('GEHEIMNIS');
    expect(normalizeCategory('Drache')).toBeNull();
  });

  it('combines stories and enforces 5000 characters', () => {
    expect(combineStory('Alt', 'Neu', 'append').text).toBe('Alt\n\nNeu');
    expect(combineStory('Alt', 'Neu', 'replace').text).toBe('Neu');
    expect(combineStory('', 'Neu', 'append').text).toBe('Neu');
    expect(combineStory('a'.repeat(4000), 'b'.repeat(1500), 'append').tooLong).toBe(true);
  });

  it('blocks only adopted drafts and builds an avoid list from hits', () => {
    expect(verdictInfo('UEBERNOMMEN').blocksApply).toBe(true);
    expect(verdictInfo('AEHNLICH').blocksApply).toBe(false);
    expect(verdictInfo('irgendwas').label).toBe('Prüfung nicht eindeutig');
    expect(avoidListFrom({ hits: [{ element: 'Barovia', work: 'Curse of Strahd' }, { element: '', work: 'Witcher' }] }))
      .toEqual(['Barovia (aus Curse of Strahd)', 'Witcher']);
  });

  it('marks proposals as new, changed or unchanged', () => {
    const pages = [{ id: 1, category: 'NSC', title: 'Ysolde', content: 'alt' }];
    expect(proposalState({ category: 'NSC', title: 'ysolde', content: 'neu' }, pages).state).toBe('geändert');
    expect(proposalState({ category: 'NSC', title: 'Ysolde', content: 'alt' }, pages).state).toBe('gleich');
    expect(proposalState({ category: 'ORT', title: 'Ysolde', content: 'x' }, pages).state).toBe('neu');
  });
});

function sseResponse(events) {
  const body = events.map(event => `data:${JSON.stringify(event)}\n\n`).join('');
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('SSE reader', () => {
  it('splits events and parses JSON', async () => {
    const events = [];
    await readSse(sseResponse([{ type: 'delta', text: 'a' }, { type: 'done' }]), event => events.push(event));
    expect(events).toEqual([{ type: 'delta', text: 'a' }, { type: 'done' }]);
  });
});

describe('story generator dialog', () => {
  function installFetch({ verdict = 'ORIGINAL', hits = [] } = {}) {
    const calls = [];
    const fetchMock = vi.fn(async (url, options = {}) => {
      calls.push({ url, options });
      if (url === '/api/ai/status') return json({ providers: { anthropic: { connected: true, keyHint: '••••WXYZ' }, openai: { connected: false } } });
      if (url === '/api/ai/models/anthropic') return json({ models: [{ id: 'claude-opus-5-5', displayName: 'Claude Opus 5.5' }], defaultModel: 'claude-opus-5-5' });
      if (url.endsWith('/story-ai/info')) return json({ kinds: [], checkModels: { anthropic: 'claude-haiku-5-5', openai: 'gpt-5-mini' }, checkMaxSearches: 3 });
      if (url.endsWith('/story-wiki') && (!options.method || options.method === 'GET')) return json([]);
      if (url.endsWith('/story-wiki') && options.method === 'POST') return json({ id: 9, ...JSON.parse(options.body) });
      if (url.endsWith('/story-ai/generate')) {
        return sseResponse([
          { type: 'context', text: 'KAMPAGNE', wikiPages: 0, wikiPagesInFull: 0 },
          { type: 'delta', text: OUTPUT.slice(0, 40) },
          { type: 'delta', text: OUTPUT.slice(40) },
          { type: 'done', stopReason: 'end' }
        ]);
      }
      if (url.endsWith('/story-ai/check')) {
        return sseResponse([{ type: 'wait' }, { type: 'result', result: { verdict, summary: 'ok', hits, sources: [], searches: 2, model: 'claude-haiku-5-5' } }]);
      }
      return json({ error: 'unerwartet' }, 500);
    });
    vi.stubGlobal('fetch', fetchMock);
    return calls;
  }

  const until = async (predicate) => {
    for (let i = 0; i < 100; i++) {
      if (predicate()) return;
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    throw new Error('Zeitüberschreitung im Test');
  };

  it('generates, checks originality and applies story and wiki pages', async () => {
    const calls = installFetch();
    let story = 'Alte Story';
    const dialog = openStoryGenerator({ campaignId: 7, getStory: () => story, onApplyStory: value => { story = value; } });
    await dialog.ready;
    expect(document.querySelector('#sgConnection').textContent).toContain('Verbunden');
    expect(document.querySelector('#sgConnection').textContent).toContain('claude-haiku-5-5');

    document.querySelector('#sgWish').value = 'Hafenstadt';
    document.querySelector('#sgGenerate').click();
    await until(() => document.querySelector('[data-verdict="ORIGINAL"]'));

    const generateCall = calls.find(call => call.url.endsWith('/generate'));
    expect(JSON.parse(generateCall.options.body)).toMatchObject({ provider: 'anthropic', model: 'claude-opus-5-5', kind: 'KAMPAGNE', wish: 'Hafenstadt' });
    const checkCall = calls.find(call => call.url.endsWith('/check'));
    expect(JSON.parse(checkCall.options.body).text).toContain('Hafenmeisterin Ysolde');

    vi.stubGlobal('confirm', () => true);
    document.querySelector('[data-action="apply-replace"]').click();
    expect(story).toContain('Morvhal');
    expect(story).not.toContain('Alte Story');

    document.querySelector('[data-action="apply-wiki"]').click();
    await until(() => calls.filter(call => call.url.endsWith('/story-wiki') && call.options.method === 'POST').length === 2);
    const saved = calls.filter(call => call.options.method === 'POST' && call.url.endsWith('/story-wiki')).map(call => JSON.parse(call.options.body));
    expect(saved.map(page => page.source)).toEqual(['KI', 'KI']);
    dialog.close();
  });

  it('refuses to apply an adopted draft and offers to regenerate without the hits', async () => {
    const calls = installFetch({ verdict: 'UEBERNOMMEN', hits: [{ work: 'Curse of Strahd', element: 'Barovia', reason: 'Ort', url: '', local: true }] });
    let story = '';
    const dialog = openStoryGenerator({ campaignId: 7, getStory: () => story, onApplyStory: value => { story = value; } });
    await dialog.ready;
    document.querySelector('#sgGenerate').click();
    await until(() => document.querySelector('[data-verdict="UEBERNOMMEN"]'));

    expect(document.querySelector('[data-action="apply-replace"]').disabled).toBe(true);
    expect(document.querySelector('[data-action="apply-wiki"]').disabled).toBe(true);
    document.querySelector('[data-action="apply-replace"]').click();
    expect(story).toBe('');

    document.querySelector('[data-action="regenerate"]').click();
    await until(() => calls.filter(call => call.url.endsWith('/generate')).length === 2);
    const second = JSON.parse(calls.filter(call => call.url.endsWith('/generate'))[1].options.body);
    expect(second.avoid).toEqual(['Barovia (aus Curse of Strahd)']);
    dialog.close();
  });

  it('shows the wiki as a dropdown that stays open while editing', async () => {
    installFetch();
    const base = globalThis.fetch;
    const pages = [
      { id: 1, category: 'NSC', title: 'Ysolde', content: 'Hafenmeisterin' },
      { id: 2, category: 'ORT', title: 'Grauer Kai', content: 'Nebel' }
    ];
    vi.stubGlobal('fetch', async (url, options) => (url.endsWith('/story-wiki') ? json(pages) : base(url, options)));
    const dialog = openStoryGenerator({ campaignId: 7 });
    await dialog.ready;
    const dropdown = () => document.querySelector('.sg-wiki-all');
    expect(dropdown().open).toBe(false);
    expect(dropdown().querySelector('summary').textContent).toContain('Alle Wiki-Seiten (2)');
    expect(dropdown().querySelectorAll('.sg-wiki-item')).toHaveLength(2);

    dropdown().open = true;
    document.querySelector('[data-action="wiki-edit"]').click();
    expect(document.querySelector('#sgWikiForm')).not.toBeNull();
    expect(dropdown().open).toBe(true);
    dialog.close();
  });
});
