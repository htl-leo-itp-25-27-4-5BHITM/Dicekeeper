import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import GuideView from '../../src/main/resources/META-INF/resources/app/views/GuideView.js';
import { getGuideSections } from '../../src/main/resources/META-INF/resources/app/guide/guideContent.js';

const viewRoot = resolve('src/main/resources/META-INF/resources/app/views');

describe('adventure and character presentation contracts', () => {
  it('renders the adventure book with real guide routes and the approved reading mascot', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const cleanup = await GuideView();

    expect(document.querySelector('main.guide-shell')).toBeTruthy();
    expect(document.querySelector('.guide-hero-visual img').getAttribute('src')).toBe('/assets/dicekeeper/mascot/dragon-reading.webp');
    expect(document.querySelectorAll('[data-guide-target]').length).toBeGreaterThan(4);
    expect(document.querySelector('.guide-chip-row code').textContent).toMatch(/^\//);

    cleanup?.();
    document.body.innerHTML = '';
  });

  it('keeps campaign, map, draft, character and review contracts in the owned views', () => {
    const create = readFileSync(resolve(viewRoot, 'CampaignCreateView.js'), 'utf8');
    const detail = readFileSync(resolve(viewRoot, 'CampaignDetailView.js'), 'utf8');
    const select = readFileSync(resolve(viewRoot, 'CharacterSelectView.js'), 'utf8');
    const createCharacter = readFileSync(resolve(viewRoot, 'CharacterCreateView.js'), 'utf8');
    const review = readFileSync(resolve(viewRoot, 'CharacterReviewView.js'), 'utf8');

    expect(create).toContain("dicekeeper:campaign-create:draft");
    expect(create).toContain('/upload-map');
    expect(create).toContain('showMapCropModal');
    expect(detail).toContain('/selected-map');
    expect(detail).toContain('/maps/');
    expect(select).toContain('/submit-character');
    expect(createCharacter).toContain('/api/character/createInitialCharacter');
    expect(createCharacter).toContain('/api/character-ability/');
    expect(review).toContain('/approve-character/');
    expect(review).toContain('/reject-character/');
    for (const source of [create, detail, select, createCharacter, review]) {
      expect(source).toContain('dk-panel');
      expect(source).toContain('dk-button');
    }
  });

  it('exposes adventure and character chapters as documented guide sections', () => {
    const sections = getGuideSections();
    const ids = sections.map(section => section.id);
    expect(ids).toEqual(expect.arrayContaining(['create-campaign', 'join', 'characters']));
    expect(sections.find(section => section.id === 'characters').sources.map(source => source.id))
      .toEqual(expect.arrayContaining(['character-create', 'character-select', 'character-review']));
    expect(sections.every(section => section.visual?.icon)).toBe(true);
  });
});
