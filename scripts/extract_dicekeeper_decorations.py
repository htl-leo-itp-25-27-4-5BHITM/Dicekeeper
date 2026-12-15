#!/usr/bin/env python3
"""Extract the supplied Dicekeeper decorative sheets into transparent WebP assets.

This is deliberately deterministic: source sheets, crop rectangles and output names are
listed below, and the original sheets are copied byte-for-byte to the package source
folder before any derived asset is written.
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

try:
    from rembg import new_session, remove as rembg_remove
except ImportError:  # pragma: no cover - optional fallback for environments without rembg
    new_session = None
    rembg_remove = None

REMBG_SESSION = None


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "src/main/resources/META-INF/resources/assets/dicekeeper/decorations"
DEFAULT_SOURCES = ROOT / "docs/redesign/source-assets/paket-d"

SHEETS = {
    "asset-sheet": Path("/mnt/c/Users/tanja/Downloads/Fantasy-RPG-Asset-Sammlung-2.png"),
    "inventory-sheet": Path("/mnt/c/Users/tanja/Downloads/Fantasy-RPG-Inventar-Set-1.png"),
}

# Rectangles are x0, y0, x1, y1 in the 1536 x 1024 source sheets.
# The selected source is the cleanest/most isolated instance of each motif.
ASSETS = [
    ("book-stack", "inventory-sheet", (0, 25, 410, 390)),
    ("book-blue", "asset-sheet", (320, 20, 580, 400)),
    ("candle", "inventory-sheet", (370, 0, 590, 390)),
    ("lantern", "inventory-sheet", (555, 0, 830, 390)),
    ("ivy", "inventory-sheet", (805, 370, 1085, 770)),
    ("potion-red", "inventory-sheet", (815, 0, 1065, 390)),
    ("potion-blue", "inventory-sheet", (1040, 0, 1295, 390)),
    ("sealed-scroll", "inventory-sheet", (1250, 20, 1535, 380)),
    ("quill-and-ink", "inventory-sheet", (245, 360, 515, 780)),
    ("treasure-chest", "inventory-sheet", (450, 365, 850, 755)),
    ("d20-red", "inventory-sheet", (0, 755, 215, 1024)),
    ("d20-blue", "inventory-sheet", (175, 755, 410, 1024)),
    ("d6-ivory", "asset-sheet", (545, 785, 780, 1015)),
    ("crown", "inventory-sheet", (1030, 370, 1330, 750)),
    ("coin-pouch", "asset-sheet", (1260, 400, 1535, 750)),
    ("crystal-cluster", "asset-sheet", (1280, 700, 1535, 1024)),
]


def load_bgr(path: Path) -> np.ndarray:
    data = np.fromfile(path, dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if image is None:
        raise RuntimeError(f"Could not decode source image: {path}")
    return image


def keep_relevant_components(binary: np.ndarray) -> np.ndarray:
    count, labels, stats, _ = cv2.connectedComponentsWithStats(binary.astype(np.uint8), 8)
    if count <= 1:
        return binary
    areas = stats[1:, cv2.CC_STAT_AREA]
    largest = int(areas.max())
    # Keep the dominant object and nearby meaningful pieces such as coins, ribbons,
    # leaves and a detached flame. Tiny isolated background specks are discarded.
    threshold = max(18, int(largest * 0.0025))
    result = np.zeros_like(binary, dtype=np.uint8)
    for label in range(1, count):
        area = stats[label, cv2.CC_STAT_AREA]
        if area >= threshold:
            result[labels == label] = 1
    return result.astype(bool)


def grabcut_alpha(crop_bgr: np.ndarray) -> np.ndarray:
    height, width = crop_bgr.shape[:2]
    mask = np.full((height, width), cv2.GC_BGD, dtype=np.uint8)
    margin = max(5, min(width, height) // 22)
    x, y = margin, margin
    rect_w = max(2, width - (margin * 2))
    rect_h = max(2, height - (margin * 2))
    mask[y : y + rect_h, x : x + rect_w] = cv2.GC_PR_FGD

    # Explicit background seeds at the crop border make the surrounding sheet
    # ineligible as opaque foreground even where its gradient is bright.
    seed = max(2, margin // 2)
    mask[:seed, :] = cv2.GC_BGD
    mask[-seed:, :] = cv2.GC_BGD
    mask[:, :seed] = cv2.GC_BGD
    mask[:, -seed:] = cv2.GC_BGD

    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(crop_bgr, mask, None, bgd_model, fgd_model, 8, cv2.GC_INIT_WITH_MASK)
    binary = np.logical_or(mask == cv2.GC_FGD, mask == cv2.GC_PR_FGD)

    kernel = np.ones((3, 3), np.uint8)
    binary = cv2.morphologyEx(binary.astype(np.uint8), cv2.MORPH_CLOSE, kernel, iterations=1)
    binary = keep_relevant_components(binary.astype(bool))

    # A one-pixel distance-based transition preserves anti-aliased artwork edges
    # while avoiding the colored glow that surrounds the source-sheet motifs.
    inside = cv2.distanceTransform(binary.astype(np.uint8), cv2.DIST_L2, 3)
    alpha = np.where(binary, np.minimum(255.0, inside * 255.0), 0.0)
    edge = (inside < 1.6) & binary
    alpha[edge] = np.clip(128.0 + inside[edge] * 80.0, 0.0, 255.0)
    return np.uint8(np.clip(alpha, 0, 255))


def trim_rgba(rgba: np.ndarray) -> np.ndarray:
    alpha = rgba[:, :, 3]
    ys, xs = np.where(alpha > 2)
    if len(xs) == 0:
        raise RuntimeError("Segmentation returned an empty mask")
    pad = 3
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(rgba.shape[1], int(xs.max()) + 1 + pad)
    y1 = min(rgba.shape[0], int(ys.max()) + 1 + pad)
    return rgba[y0:y1, x0:x1]


def extract(sheet: np.ndarray, box: tuple[int, int, int, int]) -> Image.Image:
    x0, y0, x1, y1 = box
    crop = sheet[max(0, y0) : y1, max(0, x0) : x1]
    alpha = grabcut_alpha(crop)
    rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
    rgba = np.dstack((rgb, alpha))
    return Image.fromarray(trim_rgba(rgba), mode="RGBA")


def extract_with_rembg(sheet: np.ndarray, box: tuple[int, int, int, int]) -> Image.Image:
    global REMBG_SESSION
    if rembg_remove is None or new_session is None:
        raise RuntimeError("The rembg package is required for --method rembg")
    if REMBG_SESSION is None:
        REMBG_SESSION = new_session("u2netp")
    x0, y0, x1, y1 = box
    crop = sheet[max(0, y0) : y1, max(0, x0) : x1]
    rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
    source = Image.fromarray(rgb, mode="RGB")
    result = rembg_remove(
        source,
        session=REMBG_SESSION,
        alpha_matting=True,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=12,
        alpha_matting_erode_size=3,
    )
    rgba = np.asarray(result.convert("RGBA")).copy()
    rgba[rgba[:, :, 3] < 12, 3] = 0
    rgba[rgba[:, :, 3] == 0, :3] = 0
    return Image.fromarray(trim_rgba(rgba), mode="RGBA")


def render_qa(output_dir: Path, qa_dir: Path) -> None:
    qa_dir.mkdir(parents=True, exist_ok=True)
    names = sorted(output_dir.glob("*.webp"))
    columns = 4
    cell_w, cell_h = 240, 205
    rows = (len(names) + columns - 1) // columns
    for label, background in (("light", (239, 234, 224)), ("dark", (31, 27, 38))):
        sheet = Image.new("RGB", (columns * cell_w, rows * cell_h), background)
        draw = ImageDraw.Draw(sheet)
        for index, path in enumerate(names):
            asset = Image.open(path).convert("RGBA")
            asset.thumbnail((cell_w - 22, cell_h - 30), Image.Resampling.LANCZOS)
            x = (index % columns) * cell_w + (cell_w - asset.width) // 2
            y = (index // columns) * cell_h + 6
            sheet.paste(asset, (x, y), asset)
            text_color = (20, 20, 20) if label == "light" else (240, 240, 240)
            draw.text(((index % columns) * cell_w + 8, (index // columns) * cell_h + cell_h - 19), path.stem, fill=text_color)
        sheet.save(qa_dir / f"paket-d-{label}-qa.png")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--sources-dir", type=Path, default=DEFAULT_SOURCES)
    parser.add_argument("--quality", type=int, default=92)
    parser.add_argument("--method", choices=("grabcut", "rembg"), default="rembg")
    parser.add_argument("--qa-dir", type=Path)
    args = parser.parse_args()

    sheets = {name: load_bgr(path) for name, path in SHEETS.items()}
    args.output_dir.mkdir(parents=True, exist_ok=True)
    args.sources_dir.mkdir(parents=True, exist_ok=True)

    for name, path in SHEETS.items():
        destination = args.sources_dir / path.name
        shutil.copy2(path, destination)

    for name, sheet_name, box in ASSETS:
        image = (extract_with_rembg if args.method == "rembg" else extract)(sheets[sheet_name], box)
        if name == "ivy":
            ivy = np.asarray(image.convert("RGBA")).copy()
            ivy[ivy[:, :, 3] < 80, 3] = 0
            ivy[ivy[:, :, 3] == 0, :3] = 0
            image = Image.fromarray(trim_rgba(ivy), mode="RGBA")
        destination = args.output_dir / f"{name}.webp"
        image.save(destination, "WEBP", lossless=False, quality=args.quality, method=6)
        print(f"{destination.name}\t{image.width}x{image.height}\t{destination.stat().st_size} bytes")

    if args.qa_dir:
        render_qa(args.output_dir, args.qa_dir)


if __name__ == "__main__":
    main()
