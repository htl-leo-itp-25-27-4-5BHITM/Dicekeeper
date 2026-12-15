export function showMapCropModal(imageFile) {
  return new Promise((resolve, reject) => {
    const restoreFocus = document.activeElement;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => openCropUI(img, resolve, reject, restoreFocus);
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(imageFile);
  });
}

function openCropUI(img, resolve, reject, restoreFocus) {
  const overlay = document.createElement('div');
  overlay.className = 'map-crop-overlay';

  overlay.innerHTML = `
    <div class="map-crop-modal" role="dialog" aria-modal="true" aria-labelledby="map-crop-title" aria-describedby="map-crop-description">
      <div class="map-crop-header">
        <h3 id="map-crop-title">🗺️ Karte zuschneiden</h3>
        <p id="map-crop-description">Ziehe den Rahmen oder wähle ein Seitenverhältnis.</p>
      </div>

      <div class="map-crop-canvas-wrap">
        <canvas class="map-crop-canvas" id="mcCanvas" tabindex="0" role="application" aria-label="Interaktiver Karten-Zuschneidebereich" aria-describedby="map-crop-description" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight + -"></canvas>
      </div>

      <div class="map-crop-controls">
        <span id="map-crop-ratio-label">Seitenverhältnis:</span>
        <div class="map-crop-ratios" role="group" aria-labelledby="map-crop-ratio-label">
          <button type="button" class="ratio-box" data-ratio="1">1:1</button>
          <button type="button" class="ratio-box" data-ratio="16/4">16:4</button>
          <button type="button" class="ratio-box" data-ratio="21/9">21:9</button>
          <button type="button" class="ratio-box" id="customBtn">Benutzerdefiniert</button>
        </div>
        <label class="map-crop-size-label" for="mcSizeSlider">
          Größe
          <input type="range" id="mcSizeSlider" min="5" max="100" value="80" aria-label="Größe des Zuschnitts">
        </label>
      </div>

      <div class="map-crop-actions">
        <button type="button" class="btn btn-secondary" id="mcCancel">Abbrechen</button>
        <button type="button" class="btn btn-primary" id="mcConfirm">✓ Bestätigen</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const canvas = overlay.querySelector('#mcCanvas');
  const ctx = canvas.getContext('2d');
  const ratioBoxes = overlay.querySelectorAll('.ratio-box');

  const maxW = Math.min(600, window.innerWidth - 80);
  const maxH = Math.min(500, window.innerHeight - 250);
  const scale = Math.min(maxW / img.width, maxH / img.height, 1);

  const dispW = Math.floor(img.width * scale);
  const dispH = Math.floor(img.height * scale);

  canvas.width = dispW;
  canvas.height = dispH;

  let cropRatio = 1;
  let customRatio = 1;

  let cropW = dispW * 0.8;
  let cropH = dispH * 0.8;
  let cropX = 0;
  let cropY = 0;

  let customMode = false;
  let dragging = false;
  let resizing = false;
  let resizeDir = null;
  let dragStart = {};
  let userMoved = false;
  let closed = false;

  const focusableElements = () => [...overlay.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')]
    .filter(element => !element.disabled && element.getAttribute('aria-hidden') !== 'true');
  const restoreOpenerFocus = () => {
    if (restoreFocus?.isConnected && typeof restoreFocus.focus === 'function') restoreFocus.focus();
  };
  const removeOverlay = () => {
    if (closed) return;
    closed = true;
    overlay.removeEventListener('keydown', onDialogKeydown);
    overlay.remove();
    restoreOpenerFocus();
  };
  const cancel = () => {
    removeOverlay();
    reject(new Error('Cancelled'));
  };
  const onDialogKeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = focusableElements();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  overlay.addEventListener('keydown', onDialogKeydown);

  const slider = overlay.querySelector('#mcSizeSlider');

  function centerCrop() {
    cropX = Math.floor((dispW - cropW) / 2);
    cropY = Math.floor((dispH - cropH) / 2);
  }

  function getMaxCropSize(ratio) {
    let maxW = dispW;
    let maxH = maxW / ratio;
    if (maxH > dispH) {
      maxH = dispH;
      maxW = maxH * ratio;
    }
    return { maxW, maxH };
  }

  function updateCropFromSlider() {
    const pct = slider.value / 100;
    let newW, newH;

    if (customMode) {
      const { maxW } = getMaxCropSize(customRatio);
      const minW = Math.floor(maxW * 0.05);
      newW = Math.floor(minW + pct * (maxW - minW));
      newH = Math.floor(newW / customRatio);
    } else {
      const { maxW } = getMaxCropSize(cropRatio);
      const minW = Math.floor(maxW * 0.05);
      newW = Math.floor(minW + pct * (maxW - minW));
      newH = Math.floor(newW / cropRatio);
    }

    cropW = newW;
    cropH = newH;

    if (!userMoved && !customMode) centerCrop();
    clamp();
    draw();
  }

  function updateSliderFromCrop() {
    const ratio = customMode ? customRatio : cropRatio;
    const { maxW } = getMaxCropSize(ratio);
    const minW = Math.floor(maxW * 0.05);
    slider.value = Math.floor(((cropW - minW) / (maxW - minW)) * 100);
  }

  slider.addEventListener('input', updateCropFromSlider);

  // Theme-Farben
  function getThemeColor() {
    return getComputedStyle(overlay).getPropertyValue('--dk-color-royal-gold').trim() || '#d9aa49';
  }

  ratioBoxes.forEach(div => div.setAttribute('aria-pressed', 'false'));

  let activeBox = ratioBoxes[0]; // start active
  setActiveBox(activeBox);

  function setActiveBox(div) {
    // alte Box zurücksetzen
    if (activeBox && activeBox !== div) {
      activeBox.classList.remove('active');
      activeBox.setAttribute('aria-pressed', 'false');
    }

    activeBox = div;
    div.classList.add('active');
    div.setAttribute('aria-pressed', 'true');
  }

  ratioBoxes.forEach(div => {
    div.addEventListener('click', () => {
      setActiveBox(div);

      if (div.id === 'customBtn') {
        customMode = true;
        customRatio = 1;
        const size = Math.floor(Math.min(dispW, dispH) * 0.4);
        cropW = size;
        cropH = size;
        centerCrop();
        userMoved = false;
        updateSliderFromCrop();
        draw();
      } else {
        customMode = false;
        cropRatio = parseFloat(eval(div.dataset.ratio));
        userMoved = false;
        updateCropFromSlider();
      }
    });
  });

  function clamp() {
    if (cropX + cropW > dispW) cropX = dispW - cropW;
    if (cropY + cropH > dispH) cropY = dispH - cropH;
    cropX = Math.max(0, cropX);
    cropY = Math.max(0, cropY);
  }

  function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return { mx: e.clientX - rect.left, my: e.clientY - rect.top };
  }

  function getResizeDir(mx, my) {
    const m = 10;
    const left = Math.abs(mx - cropX) < m;
    const right = Math.abs(mx - (cropX + cropW)) < m;
    const top = Math.abs(my - cropY) < m;
    const bottom = Math.abs(my - (cropY + cropH)) < m;

    if (top && left) return 'tl';
    if (top && right) return 'tr';
    if (bottom && left) return 'bl';
    if (bottom && right) return 'br';
    if (left) return 'l';
    if (right) return 'r';
    if (top) return 't';
    if (bottom) return 'b';
    return null;
  }

  canvas.addEventListener('mousedown', e => {
    const { mx, my } = getMousePos(e);
    const dir = getResizeDir(mx, my);

    if (dir && customMode) {
      resizing = true;
      resizeDir = dir;
      return;
    }

    if (mx > cropX && mx < cropX + cropW && my > cropY && my < cropY + cropH) {
      dragging = true;
      userMoved = true;
      dragStart = { mx, my, cx: cropX, cy: cropY };
    }
  });

  canvas.addEventListener('keydown', event => {
    const step = event.shiftKey ? 50 : 10;
    if (event.key === 'ArrowLeft') { cropX -= step; event.preventDefault(); }
    else if (event.key === 'ArrowRight') { cropX += step; event.preventDefault(); }
    else if (event.key === 'ArrowUp') { cropY -= step; event.preventDefault(); }
    else if (event.key === 'ArrowDown') { cropY += step; event.preventDefault(); }
    else if (event.key === '+' || event.key === '=') { slider.value = Math.min(100, Number(slider.value) + 5); updateCropFromSlider(); event.preventDefault(); return; }
    else if (event.key === '-' || event.key === '_') { slider.value = Math.max(5, Number(slider.value) - 5); updateCropFromSlider(); event.preventDefault(); return; }
    else return;
    userMoved = true;
    clamp();
    draw();
  });

  window.addEventListener('mousemove', e => {
    const { mx, my } = getMousePos(e);

    if (mx > cropX && mx < cropX + cropW && my > cropY && my < cropY + cropH) {
      canvas.style.cursor = 'move';
    } else {
      canvas.style.cursor = 'default';
    }

    if (customMode) {
      const dir = getResizeDir(mx, my);
      if (dir) {
        switch (dir) {
          case 'tl':
          case 'br': canvas.style.cursor = 'nwse-resize'; break;
          case 'tr':
          case 'bl': canvas.style.cursor = 'nesw-resize'; break;
          case 'l':
          case 'r': canvas.style.cursor = 'ew-resize'; break;
          case 't':
          case 'b': canvas.style.cursor = 'ns-resize'; break;
        }
      }
    }

    if (!dragging && !resizing) return;

    if (resizing) {
      const minSize = 10;
      if (resizeDir.includes('r')) cropW = Math.max(minSize, Math.min(mx - cropX, dispW - cropX));
      if (resizeDir.includes('b')) cropH = Math.max(minSize, Math.min(my - cropY, dispH - cropY));
      if (resizeDir.includes('l')) {
        const newX = Math.min(Math.max(0, mx), cropX + cropW - minSize);
        cropW += cropX - newX;
        cropX = newX;
      }
      if (resizeDir.includes('t')) {
        const newY = Math.min(Math.max(0, my), cropY + cropH - minSize);
        cropH += cropY - newY;
        cropY = newY;
      }

      if (customMode && cropH !== 0) {
        customRatio = cropW / cropH;
        updateSliderFromCrop();
      }

      draw();
      return;
    }

    if (dragging) {
      cropX = Math.max(0, Math.min(dispW - cropW, dragStart.cx + (mx - dragStart.mx)));
      cropY = Math.max(0, Math.min(dispH - cropH, dragStart.cy + (my - dragStart.my)));
      draw();
    }
  });

  window.addEventListener('mouseup', () => { dragging = false; resizing = false; });

  overlay.querySelector('#mcCancel').onclick = cancel;
  overlay.querySelector('#mcConfirm').onclick = () => {
    const srcX = Math.floor(cropX / scale);
    const srcY = Math.floor(cropY / scale);
    const srcW = Math.floor(cropW / scale);
    const srcH = Math.floor(cropH / scale);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = srcW;
    outCanvas.height = srcH;

    const outCtx = outCanvas.getContext('2d');
    outCtx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);

    outCanvas.toBlob(blob => { removeOverlay(); resolve(blob); }, 'image/png', 0.92);
  };

  function draw() {
    ctx.clearRect(0, 0, dispW, dispH);
    ctx.drawImage(img, 0, 0, dispW, dispH);

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, dispW, cropY);
    ctx.fillRect(0, cropY + cropH, dispW, dispH - cropY - cropH);
    ctx.fillRect(0, cropY, cropX, cropH);
    ctx.fillRect(cropX + cropW, cropY, dispW - cropX - cropW, cropH);

    const accent = getThemeColor();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(cropX, cropY, cropW, cropH);

    const s = 8;
    ctx.fillStyle = accent;
    [[cropX, cropY],[cropX+cropW,cropY],[cropX,cropY+cropH],[cropX+cropW,cropY+cropH]]
        .forEach(([x,y]) => ctx.fillRect(x-s/2, y-s/2, s, s));
  }

  updateCropFromSlider();

  overlay.querySelector('#mcCancel')?.focus();
}
