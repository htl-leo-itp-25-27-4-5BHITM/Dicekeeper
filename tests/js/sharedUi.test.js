import { describe, expect, it } from 'vitest';

import {
  createDialog,
  initTabs,
  renderButton,
  renderField,
  renderPanel,
  renderTabs,
  renderTooltip
} from '../../src/main/resources/META-INF/resources/app/components/ui/index.js';

describe('shared design-system UI contracts', () => {
  it('renders named, disabled busy buttons and linked field errors', () => {
    document.body.innerHTML = `${renderButton({ label: 'Speichern', loading: true })}${renderField({ id: 'name', label: 'Name', error: 'Name fehlt' })}`;
    const button = document.querySelector('.dk-button');
    const field = document.querySelector('#name');

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Speichern');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toBe('name-error');
  });

  it('keeps panel headings semantic and tooltip IDs independent of visible labels', () => {
    document.body.innerHTML = renderPanel({ title: 'Chronik', content: '<p>Inhalt</p>' }) + renderTooltip('Mehr Details', 'Erklärung');
    const panel = document.querySelector('.dk-panel');
    const trigger = document.querySelector('.dk-tooltip__trigger');
    const content = document.querySelector('.dk-tooltip__content');

    expect(panel.getAttribute('aria-labelledby')).toBe(panel.querySelector('h2').id);
    expect(trigger.getAttribute('aria-describedby')).toBe(content.id);
    expect(content.id).toMatch(/^dk-tooltip-/);
  });

  it('supports arrow-key tab navigation and cleans up listeners', () => {
    document.body.innerHTML = renderTabs([
      { id: 'one', label: 'Eins', content: '<p>1</p>' },
      { id: 'two', label: 'Zwei', content: '<p>2</p>' }
    ]);
    const root = document.querySelector('.dk-tabs');
    const cleanup = initTabs(root);
    const first = root.querySelector('[data-tab-id="one"]');
    const second = root.querySelector('[data-tab-id="two"]');

    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(second);
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(root.querySelector('#one-panel').hidden).toBe(true);
    expect(root.querySelector('#two-panel').hidden).toBe(false);

    cleanup();
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(document.activeElement).toBe(second);
  });

  it('returns focus from a dialog after Escape', () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const dialog = createDialog({ title: 'Bestätigen' });
    dialog.open();
    dialog.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(dialog.element.hidden).toBe(true);
    expect(document.activeElement).toBe(opener);
    dialog.destroy();
  });
});
