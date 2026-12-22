import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import GuideView from '../../src/main/resources/META-INF/resources/app/views/GuideView.js';
import { getGuideSections } from '../../src/main/resources/META-INF/resources/app/guide/guideContent.js';

const viewRoot = resolve('src/main/resources/META-INF/resources/app/views');
const componentRoot = resolve('src/main/resources/META-INF/resources/app/components');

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

  it('respects reduced motion when navigating between guide chapters', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const previousMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn(() => ({ matches: true }));
    const cleanup = await GuideView();
    const target = document.getElementById('guide-account');
    target.scrollIntoView = vi.fn();

    document.querySelector('[data-guide-target="guide-account"]').click();

    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
    cleanup?.();
    window.matchMedia = previousMatchMedia;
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

  it('loads classes from the backend and enables the next step after selection', () => {
    const createCharacter = readFileSync(resolve(viewRoot, 'CharacterCreateView.js'), 'utf8');
    expect(createCharacter).toContain("fetch('/api/classes')");
    expect(createCharacter).toContain('selectedClass');
    expect(createCharacter).toContain('goToStep(3)');
  });

  it('keeps scoped error, focus and keyboard contracts explicit', () => {
    const guide = readFileSync(resolve(viewRoot, 'GuideView.js'), 'utf8');
    const create = readFileSync(resolve(viewRoot, 'CampaignCreateView.js'), 'utf8');
    const detail = readFileSync(resolve(viewRoot, 'CampaignDetailView.js'), 'utf8');
    const confirmDialog = readFileSync(resolve(componentRoot, 'confirmDialog.js'), 'utf8');
    const createCharacter = readFileSync(resolve(viewRoot, 'CharacterCreateView.js'), 'utf8');
    const select = readFileSync(resolve(viewRoot, 'CharacterSelectView.js'), 'utf8');
    const review = readFileSync(resolve(viewRoot, 'CharacterReviewView.js'), 'utf8');

    expect(guide).toContain("prefers-reduced-motion: reduce");
    expect(create).toContain("upload.setAttribute('aria-disabled', String(isFull))");
    expect(create).toContain("if (!res.ok) throw new Error(await res.text() || 'Kampagne konnte nicht geladen werden')");
    expect(confirmDialog).toContain('aria-describedby="dkConfirmCopy"');
    expect(detail).toContain("div.setAttribute('role', 'group')");
    expect(detail).toContain("reviewTrigger.setAttribute('role', 'button')");
    expect(detail).toContain("if (!res.ok) throw new Error(await res.text() || 'Spieler konnte nicht entfernt werden')");
    expect(createCharacter).toContain("if (!abilityRes.ok) throw new Error(await abilityRes.text() || 'Fähigkeitswerte konnten nicht gespeichert werden')");
    expect(select).toContain("content.setAttribute('aria-busy', 'false')");
    expect(review).toContain("content.setAttribute('aria-busy', 'false')");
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
