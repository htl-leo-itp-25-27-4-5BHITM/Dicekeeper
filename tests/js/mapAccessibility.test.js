import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderMascot } from '../../src/main/resources/META-INF/resources/app/components/ui/index.js';
import { createMapCanvas } from '../../src/main/resources/META-INF/resources/app/components/mapCanvas.js';
import { showMapCropModal } from '../../src/main/resources/META-INF/resources/app/components/mapCropModal.js';

const contextProxy = () => new Proxy({}, {
  get(target, property) {
    if (!(property in target)) target[property] = vi.fn();
    return target[property];
  },
  set(target, property, value) {
    target[property] = value;
    return true;
  }
});

describe('map and mascot accessibility contracts', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('names the map canvas and provides keyboard pan/zoom input', () => {
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(contextProxy());
    document.body.innerHTML = '<div id="map"></div>';

    const map = createMapCanvas(document.getElementById('map'), { readOnly: true });
    const canvas = map.canvas;
    canvas.focus();
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }));

    expect(canvas.getAttribute('role')).toBe('application');
    expect(canvas.tabIndex).toBe(0);
    expect(canvas.getAttribute('aria-label')).toMatch(/schreibgeschützte Ansicht/);
    expect(canvas.getAttribute('aria-keyshortcuts')).toContain('ArrowRight');
    map.destroy();
  });

  it('traps Map-Crop focus, closes on Escape, and restores the opener', async () => {
    vi.stubGlobal('FileReader', class {
      readAsDataURL() { this.onload?.({ target: { result: 'data:image/png;base64,AA==' } }); }
    });
    vi.stubGlobal('Image', class {
      constructor() { this.width = 100; this.height = 100; }
      set src(value) { this._src = value; queueMicrotask(() => this.onload?.()); }
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(contextProxy());

    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const crop = showMapCropModal(new File(['map'], 'map.png', { type: 'image/png' }));
    await new Promise(resolve => setTimeout(resolve, 0));
    const overlay = document.querySelector('.map-crop-overlay');
    expect(overlay.querySelector('[role="dialog"]').getAttribute('aria-modal')).toBe('true');

    overlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await expect(crop).rejects.toThrow('Cancelled');
    expect(document.querySelector('.map-crop-overlay')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('provides a fallback name for non-decorative mascots', () => {
    document.body.innerHTML = renderMascot({ src: '/dragon.webp', decorative: false });
    expect(document.querySelector('.dk-mascot').getAttribute('alt')).toBe('Dicekeeper-Maskottchen');
  });
});
