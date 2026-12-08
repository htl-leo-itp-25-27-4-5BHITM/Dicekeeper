import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CAMPAIGN_BLOCK_END,
  CAMPAIGN_BLOCK_START,
  CAMPAIGN_LIMITS,
  buildCampaignPrompt,
  buildShortenPrompt,
  fitToLimit,
  parseCampaignResult,
  parseMaxPlayers,
  toFormValues
} from '../../src/main/resources/META-INF/resources/app/services/campaignAiPrompt.js';
import {
  RESULT_DRAFT_KEY,
  openCampaignAiAssistant,
  renderParsedPreview
} from '../../src/main/resources/META-INF/resources/app/components/campaignAiAssistant.js';

const block = ({ title = 'Die Glocken von Nebelfurt', players = '5', description = 'Seit drei Nächten läuten die Glocken.', story = 'Akt 1:\n- Der Glockenturm' } = {}) => [
  CAMPAIGN_BLOCK_START,
  `Titel: ${title}`,
  `Max Spieler: ${players}`,
  'Beschreibung:',
  description,
  'Story:',
  story,
  CAMPAIGN_BLOCK_END
].join('\n');

afterEach(() => {
  document.body.innerHTML = '';
  sessionStorage.clear();
});

describe('campaign prompt for an external AI', () => {
  it('asks follow-up questions before writing and names the paste format', () => {
    const prompt = buildCampaignPrompt();

    expect(prompt).toMatch(/Schreib keine Kampagne, bevor Schritt 1 abgeschlossen ist/);
    expect(prompt).toMatch(/1\. Wie viele Spieler/);
    expect(prompt).toMatch(/3\. Welches grobe Thema/);
    expect(prompt).toMatch(/8\. Gibt es besondere Wünsche/);
    expect(prompt).toMatch(/Werkzeug für Eingabefenster, Formulare oder Auswahlkarten/);
    expect(prompt).toMatch(/immer nur eine Frage pro Nachricht/);
    expect(prompt).toMatch(/Warte nach jeder Frage auf meine Antwort/);
    expect(prompt).toContain('„passt“ übernimmt die Vorschläge für alle restlichen Fragen.');
    expect(prompt.endsWith('Beginne jetzt mit Schritt 1 und stell mir die erste Frage.')).toBe(true);
    expect(prompt).toContain(CAMPAIGN_BLOCK_START);
    expect(prompt).toContain(CAMPAIGN_BLOCK_END);
    expect(prompt).toContain(`höchstens ${CAMPAIGN_LIMITS.description} Zeichen`);
    expect(prompt).toContain(`höchstens ${CAMPAIGN_LIMITS.story} Zeichen`);
    expect(prompt).not.toContain('Was schon feststeht');
  });

  it('passes on what the DM has already entered', () => {
    const prompt = buildCampaignPrompt({ name: 'Nebelfurt', maxPlayerCount: 6, description: 'Eine Stadt im Moor.', story: '' });

    expect(prompt).toContain('## Was schon feststeht');
    expect(prompt).toContain('Überspring die Fragen dazu');
    expect(prompt.indexOf('## Was schon feststeht')).toBeLessThan(prompt.indexOf('Beginne jetzt mit Schritt 1'));
    expect(prompt).toContain('- Arbeitstitel: Nebelfurt');
    expect(prompt).toContain('- Max Spieler: 6');
    expect(prompt).toContain('Eine Stadt im Moor.');
    expect(prompt).not.toContain('Story-Notizen');
  });

  it('is not mistaken for a result when the prompt itself is pasted', () => {
    expect(parseCampaignResult(buildCampaignPrompt()).found).toBe(false);
  });
});

describe('parsing the AI result', () => {
  it('reads the block from a whole chat answer with code fence and small talk', () => {
    const answer = `Gern! Hier ist deine Kampagne:\n\n\`\`\`text\n${block()}\n\`\`\`\n\nSoll ich die NPCs ausarbeiten?`;
    const result = parseCampaignResult(answer);

    expect(result.found).toBe(true);
    expect(result.fields).toEqual({
      name: 'Die Glocken von Nebelfurt',
      maxPlayerCount: 5,
      description: 'Seit drei Nächten läuten die Glocken.',
      story: 'Akt 1:\n- Der Glockenturm'
    });
    expect(result.missing).toEqual([]);
  });

  it('keeps colons, bullets and repeated field names inside the story', () => {
    const story = 'NPCs:\n- Name: Grimbald\n- Story: Er lügt.\nBeschreibung: Taverne\n\nAkt 2:\n- Moor';
    expect(parseCampaignResult(block({ story })).fields.story).toBe(story);
  });

  it('understands the block of the dicekeeper-stories skill and stops at its code fence', () => {
    const answer = [
      '```',
      'Titel: Der Schwur',
      '',
      'Beschreibung (für Spieler sichtbar, max. 1000 Zeichen):',
      'Ein Teaser.',
      '',
      'Story (nur für den DM sichtbar, max. 5000 Zeichen):',
      'Geheim.',
      '```',
      '',
      '## Prämisse',
      'Ausführliches Material, das nicht in die Story gehört.'
    ].join('\n');

    const result = parseCampaignResult(answer);
    expect(result.fields).toEqual({ name: 'Der Schwur', description: 'Ein Teaser.', story: 'Geheim.' });
    expect(result.missing).toEqual(['maxPlayerCount']);
  });

  it('accepts Markdown headings, bold labels, quotes and Windows line endings', () => {
    const answer = '**Titel:** „Schatten über Varn“\r\n**Max. Spieler:** 4\r\n\r\n## Beschreibung\r\nZeile 1\r\n\r\nZeile 2\r\n## Story\r\nGeheim';
    expect(parseCampaignResult(answer).fields).toEqual({
      name: 'Schatten über Varn',
      maxPlayerCount: 4,
      description: 'Zeile 1\n\nZeile 2',
      story: 'Geheim'
    });
  });

  it('uses the newest block when a revised version follows', () => {
    const answer = `${block({ title: 'Alt' })}\n\nHier die überarbeitete Fassung:\n\n${block({ title: 'Neu' })}`;
    expect(parseCampaignResult(answer).fields.name).toBe('Neu');
  });

  it('reads player counts and ranges, and flags text it cannot read', () => {
    expect(parseMaxPlayers('4 (plus DM)')).toBe(4);
    expect(parseMaxPlayers('3–5 Spieler')).toBe(5);
    expect(parseMaxPlayers('0')).toBeNull();

    const result = parseCampaignResult(block({ players: 'vier' }));
    expect(result.fields.maxPlayerCount).toBeUndefined();
    expect(result.invalid).toEqual(['maxPlayerCount']);
  });

  it('reports fields over the Dicekeeper limits and shortens them for the form', () => {
    const story = 'Wort '.repeat(1100).trim();
    const result = parseCampaignResult(block({ story }));

    expect(result.tooLong).toEqual([{ field: 'story', length: story.length, max: CAMPAIGN_LIMITS.story }]);
    const { values, truncated } = toFormValues(result.fields);
    expect(truncated).toEqual(['story']);
    expect(values.story.length).toBeLessThanOrEqual(CAMPAIGN_LIMITS.story);
    expect(values.story.endsWith('Wort…')).toBe(true);
    expect(buildShortenPrompt(result.tooLong)).toContain(`Story hat ${story.length} Zeichen, erlaubt sind höchstens ${CAMPAIGN_LIMITS.story}`);
  });

  it('cuts at a word boundary', () => {
    expect(fitToLimit('kurz', 10)).toBe('kurz');
    const cut = fitToLimit('Wort '.repeat(30), 50);
    expect(cut.length).toBeLessThanOrEqual(50);
    expect(cut).toMatch(/^(Wort )*Wort…$/);
  });

  it('finds nothing in unrelated text', () => {
    const result = parseCampaignResult('Hallo, wie kann ich helfen?');
    expect(result.found).toBe(false);
  });
});

describe('assistant dialog', () => {
  it('copies the prompt with the known values', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    const assistant = openCampaignAiAssistant({ known: { name: 'Nebelfurt' } });
    document.getElementById('ccAiCopy').click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));

    expect(writeText.mock.calls[0][0]).toBe(buildCampaignPrompt({ name: 'Nebelfurt' }));
    expect(document.querySelector('.app-toast')?.textContent).toMatch(/Prompt kopiert/);
    assistant.close();
    vi.unstubAllGlobals();
  });

  it('shows the recognised fields and hands them to the form', () => {
    const onApply = vi.fn();
    openCampaignAiAssistant({ onApply });
    const apply = document.getElementById('ccAiApply');
    const input = document.getElementById('ccAiResult');
    expect(apply.disabled).toBe(true);

    input.value = block();
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(apply.disabled).toBe(false);
    expect(document.querySelectorAll('.cc-ai-field:not(.is-missing)').length).toBe(4);
    expect(sessionStorage.getItem(RESULT_DRAFT_KEY)).toBe(block());

    apply.click();
    expect(onApply).toHaveBeenCalledWith({
      name: 'Die Glocken von Nebelfurt',
      maxPlayerCount: 5,
      description: 'Seit drei Nächten läuten die Glocken.',
      story: 'Akt 1:\n- Der Glockenturm'
    }, { truncated: [] });
    expect(document.getElementById('ccAiModal')).toBeNull();
    expect(sessionStorage.getItem(RESULT_DRAFT_KEY)).toBeNull();
  });

  it('keeps a pasted result when the dialog is closed with Escape', () => {
    openCampaignAiAssistant();
    const input = document.getElementById('ccAiResult');
    input.value = block();
    input.dispatchEvent(new Event('input', { bubbles: true }));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.getElementById('ccAiModal')).toBeNull();

    const reopened = openCampaignAiAssistant();
    expect(document.getElementById('ccAiResult').value).toBe(block());
    expect(document.getElementById('ccAiApply').disabled).toBe(false);
    reopened.close();
  });

  it('escapes AI text in the preview', () => {
    const title = 'Falle <img src=x onerror=alert(1)>';
    const parsed = parseCampaignResult(block({ title }));
    document.body.innerHTML = renderParsedPreview(parsed);
    expect(document.querySelector('img')).toBeNull();
    expect(document.querySelector('[data-field="name"] .cc-ai-field-value').textContent).toBe(title);
  });

  it('warns before replacing what the DM already wrote', () => {
    const parsed = parseCampaignResult(block());
    document.body.innerHTML = renderParsedPreview(parsed, { name: 'Mein Titel', description: '', story: 'Notizen' });
    expect(document.querySelector('[data-note="replace"]').textContent).toMatch(/„Titel“ und „Story“ werden ersetzt/);
  });
});
