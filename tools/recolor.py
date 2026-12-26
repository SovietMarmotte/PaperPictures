#!/usr/bin/env python3
"""Generate accent-color variants of the wallpapers.

Every red accent pixel is moved to the target color in CIELAB space, keeping
its ink/paper mix. In keep-regions.json, per wallpaper:
  "keep": shapes that stay red (canon character colors, fire, autumn leaves)
  "only": if set, only red inside these shapes changes
  "variants": false  no variant files, the site shows the red original

Usage (needs numpy and pillow):
    python3 tools/recolor.py                 # all wallpapers
    python3 tools/recolor.py --only DC/flash-city-run --preview /tmp/out
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
CONFIG = Path(__file__).resolve().parent / "keep-regions.json"

# Must match COLORS in gallery.js. Red is the original image.
COLORS = {
    "teal": "#1E797B",
    "yellow": "#D5991E",
    "blue": "#2E5DA8",
    "green": "#4E7D3B",
    "purple": "#8A3F7A",
}

# --- sRGB <-> CIELAB (D65) -------------------------------------------------
_M = np.array([[0.4124564, 0.3575761, 0.1804375],
               [0.2126729, 0.7151522, 0.0721750],
               [0.0193339, 0.1191920, 0.9503041]])
_MI = np.linalg.inv(_M)
_WHITE = np.array([0.95047, 1.0, 1.08883])


def rgb_to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ _M.T / _WHITE
    f = np.where(xyz > (6 / 29) ** 3, np.cbrt(xyz), xyz / (3 * (6 / 29) ** 2) + 4 / 29)
    return np.stack([116 * f[..., 1] - 16,
                     500 * (f[..., 0] - f[..., 1]),
                     200 * (f[..., 1] - f[..., 2])], axis=-1)


def lab_to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], axis=-1)
    xyz = np.where(f > 6 / 29, f ** 3, 3 * (6 / 29) ** 2 * (f - 4 / 29)) * _WHITE
    c = np.clip(xyz @ _MI.T, 0, 1)
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)
    return np.clip(np.round(c * 255), 0, 255).astype(np.uint8)


def hex_to_lab(h):
    return rgb_to_lab(np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)]], float))[0]


# --- masks -------------------------------------------------------------------
# Shapes, all in full-resolution pixels:
#   {"rect": [x0, y0, x1, y1]}
#   {"ellipse": [cx, cy, rx, ry]}
#   {"poly": [[x, y], ...]}
#   {"seed": [x, y]}  flat area connected to (x, y) whose color is within
#        ΔE 12 of the seed color, grown by 4 px to cover anti-aliased edges.
#        Use it for a sun: leaves or characters in front of it are left out.
def shape_mask(size, shapes, lab):
    """0..1 float mask covering the union of the shapes."""
    img = Image.new("L", size, 0)
    d = ImageDraw.Draw(img)
    seeds = []
    for s in shapes:
        if "rect" in s:
            d.rectangle(s["rect"], fill=255)
        elif "ellipse" in s:
            cx, cy, rx, ry = s["ellipse"]
            d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
        elif "poly" in s:
            d.polygon([tuple(p) for p in s["poly"]], fill=255)
        elif "seed" in s:
            seeds.append(s)
    out = np.asarray(img.filter(ImageFilter.GaussianBlur(3)), float) / 255.0
    for s in seeds:
        x, y = s["seed"]
        ref = np.median(lab[y - 4:y + 5, x - 4:x + 5].reshape(-1, 3), axis=0)
        flat = (np.linalg.norm(lab - ref, axis=-1) < s.get("tol", 12)).astype(np.uint8) * 255
        fill = Image.fromarray(flat, "L").copy()  # copy: fromarray images are read-only
        ImageDraw.floodfill(fill, (x, y), 128)
        region = Image.fromarray((np.asarray(fill) == 128).astype(np.uint8) * 255, "L")
        region = region.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1))
        out = np.maximum(out, np.asarray(region, float) / 255.0)
    return out


def red_weight(lab, ab0, c0):
    """How much of the source red each pixel holds, 0..1."""
    u = ab0 / c0
    ab = lab[..., 1:]
    proj = ab @ u
    chroma = np.hypot(ab[..., 0], ab[..., 1])
    cos = np.where(chroma > 1e-6, proj / np.maximum(chroma, 1e-6), 0)
    angle = np.degrees(np.arccos(np.clip(cos, -1, 1)))
    hue_ok = np.clip((40 - angle) / 15, 0, 1)  # full inside 25 deg, zero past 40 deg
    # Paper is slightly warm: ignore the first few units of chroma.
    w = np.clip((proj - 6) / (c0 - 6), 0, 1)
    return w * hue_ok


def source_red(lab, keep):
    """Median Lab of strongly saturated red pixels outside keep regions."""
    a, b = lab[..., 1], lab[..., 2]
    chroma = np.hypot(a, b)
    hue = np.degrees(np.arctan2(b, a))
    cand = (chroma > 45) & (hue > 15) & (hue < 60) & (keep < 0.5)
    if cand.sum() < 500:
        cand = (chroma > 45) & (hue > 15) & (hue < 60)
    sel = chroma[cand] > np.percentile(chroma[cand], 50)
    return np.median(lab[cand][sel], axis=0)


# --- main --------------------------------------------------------------------
def process(key, entry, preview):
    src = ROOT / f"{key}.jpeg"
    img = Image.open(src).convert("RGB")
    rgb = np.asarray(img, float)
    lab = rgb_to_lab(rgb)
    keep = shape_mask(img.size, entry.get("keep", []), lab)
    if entry.get("only"):
        keep = np.maximum(keep, 1 - shape_mask(img.size, entry["only"], lab))
    lab0 = np.array(entry["source"], float) if "source" in entry else source_red(lab, keep)
    c0 = float(np.hypot(lab0[1], lab0[2]))
    w = red_weight(lab, lab0[1:], c0) * (1 - keep)
    print(f"{key}: source red Lab {np.round(lab0, 1)}, recolored px {(w > 0.5).mean():.2%}")

    collection, name = key.split("/")
    out_dir = ROOT / collection / "colors"
    thumb_dir = ROOT / "thumbs" / collection
    sheet = []
    for color, hx in COLORS.items():
        t = hex_to_lab(hx)
        new = lab.copy()
        new[..., 0] += w * (t[0] - lab0[0])
        new[..., 1] += w * (t[1] - lab0[1])
        new[..., 2] += w * (t[2] - lab0[2])
        out = Image.fromarray(lab_to_rgb(new))
        if preview:
            sheet.append(out.resize((800, round(800 * out.height / out.width))))
            continue
        out_dir.mkdir(parents=True, exist_ok=True)
        out.save(out_dir / f"{name}-{color}.jpeg", quality=90, optimize=True)
        th = out.resize((900, round(900 * out.height / out.width)), Image.LANCZOS)
        th.save(thumb_dir / f"{name}-{color}.webp", quality=80)
    if preview:
        orig = img.resize(sheet[0].size)
        tiles = [orig] + sheet
        tw, tht = tiles[0].size
        board = Image.new("RGB", (tw * 2, tht * 3), "white")
        for i, t in enumerate(tiles):
            board.paste(t, ((i % 2) * tw, (i // 2) * tht))
        Path(preview).mkdir(parents=True, exist_ok=True)
        board.save(Path(preview) / f"{name}.jpg", quality=85)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="collection/file, e.g. DC/flash-city-run")
    ap.add_argument("--preview", help="write a contact sheet here instead of files")
    args = ap.parse_args()
    config = json.loads(CONFIG.read_text())
    for key, entry in config.items():
        if args.only and key != args.only:
            continue
        if entry.get("variants", True) is False:
            print(f"{key}: no variants")
            continue
        process(key, entry, args.preview)


if __name__ == "__main__":
    main()
