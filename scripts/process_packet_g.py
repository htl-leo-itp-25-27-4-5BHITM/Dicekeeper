#!/usr/bin/env python3
"""Extract Dicekeeper Paket-G icons from the supplied parchment sheet.

This is a deterministic, project-local preparation script. It keeps the
original sheet byte-for-byte in docs/redesign/source-assets/paket-g and emits
RGBA WebP runtime assets in the manifest's static resource directory.
"""

from __future__ import annotations

import shutil
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path("/mnt/c/Users/tanja/Downloads/Mittelalterliche RPG-Icon-Sammlung auf Pergament.png")
ARCHIVE = ROOT / "docs/redesign/source-assets/paket-g"
OUTPUT = ROOT / "src/main/resources/META-INF/resources/assets/dicekeeper/icons"
QA_DIR = Path("/mnt/c/Users/tanja/.codex/visualizations/2026/12/14/01a27455-5766-7932-8f5e-a007b8d16a4f")


ICONS = [
    # name, x1, y1, x2, y2
    ("home", 42, 105, 305, 350),
    ("combat", 330, 118, 565, 340),
    ("shield", 560, 105, 775, 345),
    ("book", 790, 110, 1015, 345),
    ("map", 1025, 125, 1260, 340),
    ("gold", 1285, 115, 1505, 340),
    ("group", 62, 365, 300, 562),
    ("user", 330, 360, 510, 562),
    ("settings", 555, 355, 770, 565),
    ("calendar", 780, 360, 1015, 560),
    ("hourglass", 1050, 355, 1245, 565),
    ("notification", 1275, 355, 1500, 565),
    ("dice-d20", 62, 555, 260, 775),
    ("inventory", 285, 565, 520, 775),
    ("trophy", 550, 565, 785, 775),
    ("achievement", 785, 555, 1020, 780),
    ("notes", 1035, 565, 1250, 775),
    ("chat", 1275, 570, 1510, 765),
    ("search", 48, 780, 265, 980),
    ("filter", 255, 785, 480, 975),
    ("refresh", 475, 775, 650, 970),
    ("login", 660, 780, 870, 980),
    ("logout", 875, 780, 1070, 980),
    ("delete", 1085, 780, 1280, 985),
    ("info", 1290, 780, 1500, 975),
]


def segment_icon(crop_bgr: np.ndarray) -> np.ndarray:
    """Return a clean binary foreground mask for one isolated crop."""
    h, w = crop_bgr.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)

    # The crop rectangles have a deliberate parchment margin. Mark only the
    # outer ring as definite background; keep the interior probable foreground
    # so pale paper objects (map, notes, book) are not discarded.
    border = max(4, round(min(h, w) * 0.035))
    mask[:border, :] = cv2.GC_BGD
    mask[-border:, :] = cv2.GC_BGD
    mask[:, :border] = cv2.GC_BGD
    mask[:, -border:] = cv2.GC_BGD

    hsv = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2HSV)
    gray = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2GRAY)
    saturation = hsv[:, :, 1]
    value = hsv[:, :, 2]

    # Dark outlines/shadows and strongly chromatic gold/red/blue pixels are
    # reliable foreground seeds. Keep them away from the border to avoid any
    # parchment frame pixels becoming foreground.
    fg_seed = ((gray < 145) | (saturation > 92) | ((value < 185) & (saturation > 45)))
    fg_seed[:border, :] = False
    fg_seed[-border:, :] = False
    fg_seed[:, :border] = False
    fg_seed[:, -border:] = False
    mask[fg_seed] = cv2.GC_FGD

    # GrabCut separates the parchment tone from the outlined illustrated
    # object while retaining pale interiors as probable foreground.
    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(crop_bgr, mask, None, bgd_model, fgd_model, 7, cv2.GC_INIT_WITH_MASK)
    foreground = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    # Drop components that touch the crop border: those are segmentation spill
    # from parchment, while every icon has been cropped with visible margin.
    components, labels, stats, _ = cv2.connectedComponentsWithStats(foreground, 8)
    clean = np.zeros_like(foreground)
    for label in range(1, components):
        x, y, cw, ch, area = stats[label]
        touches_border = x <= 0 or y <= 0 or x + cw >= w or y + ch >= h
        if not touches_border and area >= 20:
            clean[labels == label] = 255

    # Remove parchment regions that GrabCut can keep as probable foreground.
    # Parchment is low-chroma and bright, while the illustrated objects are
    # enclosed by dark outlines or chromatic paint. Only border-connected
    # low-chroma regions are removed, so pale map/scroll/calendar interiors
    # remain intact when surrounded by their outlines.
    low_chroma_bg = ((gray > 105) & (saturation < 145)).astype(np.uint8)
    bg_components, bg_labels, bg_stats, _ = cv2.connectedComponentsWithStats(low_chroma_bg, 8)
    for label in range(1, bg_components):
        x, y, cw, ch, _ = bg_stats[label]
        touches_border = x <= 0 or y <= 0 or x + cw >= w or y + ch >= h
        if touches_border:
            clean[bg_labels == label] = 0

    # Close tiny antialias gaps in outlines, but preserve genuine holes by not
    # filling contours globally.
    kernel = np.ones((3, 3), np.uint8)
    clean = cv2.morphologyEx(clean, cv2.MORPH_CLOSE, kernel, iterations=1)
    clean = cv2.medianBlur(clean, 3)
    return clean


def make_icon(crop_bgr: np.ndarray, size: int) -> Image.Image:
    mask = segment_icon(crop_bgr)
    rgba = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = mask
    rgba[mask == 0, :3] = 0

    ys, xs = np.where(mask > 0)
    if len(xs) == 0:
        raise RuntimeError("foreground segmentation produced an empty icon")
    x1, x2 = xs.min(), xs.max() + 1
    y1, y2 = ys.min(), ys.max() + 1
    rgba = rgba[y1:y2, x1:x2]

    # Keep a generous, consistent transparent surround while preserving the
    # source aspect ratio. 224 px is the content envelope inside the 256 px
    # canvas (and leaves a 16 px minimum outer margin).
    h, w = rgba.shape[:2]
    envelope = min(224, max(1, size - 32))
    scale = envelope / max(h, w)
    nw = max(1, round(w * scale))
    nh = max(1, round(h * scale))
    pil = Image.fromarray(rgba, "RGBA").resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.alpha_composite(pil, ((size - nw) // 2, (size - nh) // 2))
    result = np.array(canvas)
    transparent = result[:, :, 3] == 0
    result[:, :, :3][transparent] = 0
    return Image.fromarray(result, "RGBA")


def checker_sheet(images: list[tuple[str, Image.Image]], path: Path) -> None:
    """Build a local-only visual QA sheet on light/dark checker tiles."""
    tile = 300
    cols = 5
    rows = (len(images) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tile, rows * tile), (38, 29, 24))
    for i, (name, image) in enumerate(images):
        x = (i % cols) * tile
        y = (i // cols) * tile
        bg = Image.new("RGBA", (tile, tile), (224, 207, 176, 255) if i % 2 == 0 else (48, 37, 31, 255))
        bg.alpha_composite(image, ((tile - image.width) // 2, 14))
        sheet.paste(bg.convert("RGB"), (x, y))
    sheet.save(path, quality=92, optimize=True)


def main() -> None:
    if not SOURCE.exists():
        raise FileNotFoundError(SOURCE)
    with Image.open(SOURCE) as source:
        source_rgba = np.array(source.convert("RGBA"))
    source_bgr = cv2.cvtColor(source_rgba, cv2.COLOR_RGBA2BGR)
    if source_bgr.shape[1] != 1536 or source_bgr.shape[0] != 1024:
        raise ValueError(f"unexpected source size: {source_bgr.shape[1]}x{source_bgr.shape[0]}")
    if len(ICONS) != 25:
        raise ValueError("icon mapping must contain exactly 25 entries")

    ARCHIVE.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "64").mkdir(exist_ok=True)
    (OUTPUT / "32").mkdir(exist_ok=True)
    shutil.copy2(SOURCE, ARCHIVE / SOURCE.name)

    previews: list[tuple[str, Image.Image]] = []
    for name, x1, y1, x2, y2 in ICONS:
        crop = source_bgr[y1:y2, x1:x2]
        icon = make_icon(crop, 256)
        icon.save(OUTPUT / f"{name}.webp", "WEBP", lossless=True, method=6)
        for size in (64, 32):
            small = icon.resize((size, size), Image.Resampling.LANCZOS)
            small.save(OUTPUT / str(size) / f"{name}.webp", "WEBP", lossless=True, method=6)
        previews.append((name, icon))

    QA_DIR.mkdir(parents=True, exist_ok=True)
    checker_sheet(previews, QA_DIR / "packet-g-icons-qa.webp")
    print(f"created {len(previews)} icons in {OUTPUT}")
    print(f"source archive: {ARCHIVE / SOURCE.name}")
    print(f"qa preview: {QA_DIR / 'packet-g-icons-qa.webp'}")


if __name__ == "__main__":
    main()
