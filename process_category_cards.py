# -*- coding: utf-8 -*-
"""
Process category card images: remove bg/watermarks, 16:9 landscape composites
with auto-extracted premium gradients. Writes theme JSON for CSS.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

ASSET = Path(__file__).resolve().parent.parent / "asset"
CURSOR_ASSETS = Path(
    r"C:\Users\dhars\.cursor\projects\c-Users-dhars-OneDrive-Documents-Icity-Gadgets\assets"
)
OUT_CLEAN = ASSET / "categories-clean"
TARGET_W, TARGET_H = 1280, 720

JOBS: list[tuple[str, str]] = [
    ("Categories_airpods.png", "airpods"),
    ("Categories_chair.png", "chair"),
    ("Categories_headphone.png", "headphone"),
    ("Categories_laptop.png", "laptop"),
    ("Categories_mirror.png", "mirror"),
    ("Categories_phone.png", "phone"),
    ("Categories_smartwatch.png", "smartwatch"),
    ("Categories_speaker.png", "speaker"),
    ("Categories_desktop.png", "desktop"),
    ("Categories_TV.png", "tv"),
]

# source filename in cursor assets folder suffix
CURSOR_SUFFIX = {
    "Categories_airpods.png": "Categories_airpods.png",
    "Categories_chair.png": "Categories_chair.png",
    "Categories_headphone.png": "Categories_headphone.png",
    "Categories_laptop.png": "Categories_laptop.png",
    "Categories_mirror.png": "Categories_mirror.png",
    "Categories_phone.png": "Categories_phone.png",
    "Categories_smartwatch.png": "Categories_smart_watch.png",
    "Categories_speaker.png": "Categories_speaker.png",
    "Categories_TV.png": "Categories_TV.png",
    "Categories_desktop.png": "Categories_desktop.png",
}


def sync_fresh_sources() -> None:
    if not CURSOR_ASSETS.is_dir():
        return
    for out_name, suffix in CURSOR_SUFFIX.items():
        matches = list(CURSOR_ASSETS.glob(f"*{suffix}"))
        if not matches:
            continue
        src = max(matches, key=lambda p: p.stat().st_mtime)
        dst = ASSET / out_name
        if not dst.exists() or src.stat().st_mtime > dst.stat().st_mtime:
            dst.write_bytes(src.read_bytes())
            print("sync", out_name, "<-", src.name)


def corner_colors(im: Image.Image) -> list[tuple[int, int, int]]:
    im = im.convert("RGB")
    w, h = im.size
    pts = [
        im.getpixel((0, 0)),
        im.getpixel((w - 1, 0)),
        im.getpixel((0, h - 1)),
        im.getpixel((w - 1, h - 1)),
    ]
    for t in (0.25, 0.5, 0.75):
        pts.append(im.getpixel((int((w - 1) * t), 0)))
        pts.append(im.getpixel((int((w - 1) * t), h - 1)))
    return pts


def avg_rgb(colors: list[tuple[int, int, int]]) -> tuple[int, int, int]:
    n = len(colors)
    return (
        sum(c[0] for c in colors) // n,
        sum(c[1] for c in colors) // n,
        sum(c[2] for c in colors) // n,
    )


def dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> int:
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def is_watermark(r: int, g: int, b: int, bg: tuple[int, int, int]) -> bool:
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn > 24:
        return False
    lum = (r + g + b) // 3
    bg_lum = sum(bg) // 3
    if bg_lum < 80:
        return 28 < lum < 150 and dist((r, g, b), bg) < 95
    return 115 < lum < 238 and dist((r, g, b), bg) < 90


def remove_background(im: Image.Image, tolerance: int = 46) -> Image.Image:
    rgb = im.convert("RGB")
    w, h = rgb.size
    bg = avg_rgb(corner_colors(rgb))
    src = rgb.load()
    alpha = Image.new("L", (w, h), 0)
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            if is_watermark(r, g, b, bg):
                ap[x, y] = 0
            elif dist((r, g, b), bg) <= tolerance:
                ap[x, y] = 0
            else:
                ap[x, y] = 255
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.1))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def strip_watermarks_rgba(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 12:
                continue
            if max(r, g, b) - min(r, g, b) > 20:
                continue
            lum = (r + g + b) // 3
            if 38 < lum < 145:
                px[x, y] = (max(0, r - 12), max(0, g - 12), max(0, b - 12), a)
    return im


def fill_rect_pct(im: Image.Image, box: tuple[float, float, float, float], fill) -> None:
    w, h = im.size
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.rectangle(
        [int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)],
        fill=fill,
    )
    im.alpha_composite(layer)


def fill_gradient_rect(
    im: Image.Image, box: tuple[float, float, float, float], c1, c2
) -> None:
    w, h = im.size
    x0, y0 = int(box[0] * w), int(box[1] * h)
    x1, y1 = int(box[2] * w), int(box[3] * h)
    gw, gh = max(1, x1 - x0), max(1, y1 - y0)
    grad = Image.new("RGBA", (gw, gh))
    gp = grad.load()
    for j in range(gh):
        t = j / max(gh - 1, 1)
        for i in range(gw):
            r = int(c1[0] + (c2[0] - c1[0]) * t)
            g = int(c1[1] + (c2[1] - c1[1]) * t)
            b = int(c1[2] + (c2[2] - c1[2]) * t)
            gp[i, j] = (r, g, b, 255)
    im.paste(grad, (x0, y0), grad)


def clean_phone(im: Image.Image) -> Image.Image:
    fill_gradient_rect(im, (0.48, 0.02, 0.98, 0.55), (10, 10, 14), (32, 6, 42))
    fill_rect_pct(im, (0.5, 0.06, 0.96, 0.5), (6, 6, 10, 255))
    return im


def clean_mirror(im: Image.Image) -> Image.Image:
    fill_gradient_rect(im, (0.1, 0.35, 0.9, 0.95), (6, 22, 38), (14, 42, 68))
    fill_rect_pct(im, (0.12, 0.4, 0.88, 0.9), (8, 28, 48, 245))
    return im


def clean_chair(im: Image.Image) -> Image.Image:
    OVERLAY = (41, 46, 51)
    px = im.convert("RGBA").load()
    w, h = im.size
    y_end = int(0.14 * h)
    y_src = min(h - 1, int(0.16 * h))
    x_lo, x_hi = int(0.22 * w), int(0.78 * w)
    for y in range(y_end):
        for x in range(x_lo, x_hi):
            r, g, b, a = px[x, y]
            if a < 10:
                continue
            if dist((r, g, b), OVERLAY) < 35 and max(r, g, b) - min(r, g, b) < 25:
                sr, sg, sb, _ = px[x, y_src]
                px[x, y] = (sr, sg, sb, a)
            elif (r + g + b) // 3 > 140:
                sr, sg, sb, _ = px[max(x_lo, x - 30), y_src]
                px[x, y] = (sr, sg, sb, a)
    return im


def clean_desktop(im: Image.Image) -> Image.Image:
    fill_rect_pct(im, (0.15, 0.06, 0.85, 0.78), (8, 10, 14, 255))
    fill_gradient_rect(im, (0.18, 0.1, 0.82, 0.72), (6, 8, 12), (18, 22, 30))
    return im


def clean_airpods(im: Image.Image) -> Image.Image:
    # Remove pedestal / floor props below product
    bbox = im.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        h = im.size[1]
        cut = int(y0 + (y1 - y0) * 0.92)
        px = im.load()
        for y in range(cut, h):
            for x in range(im.size[0]):
                px[x, y] = (0, 0, 0, 0)
    return im


def apply_cleaner(key: str, im: Image.Image) -> Image.Image:
    if key == "phone":
        return clean_phone(im)
    if key == "mirror":
        return clean_mirror(im)
    if key == "chair":
        return clean_chair(im)
    if key == "airpods":
        return clean_airpods(im)
    if key == "desktop":
        return clean_desktop(im)
    return strip_watermarks_rgba(im)


def clamp(v: int) -> int:
    return max(0, min(255, v))


def mix(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return (
        clamp(int(a[0] + (b[0] - a[0]) * t)),
        clamp(int(a[1] + (b[1] - a[1]) * t)),
        clamp(int(a[2] + (b[2] - a[2]) * t)),
    )


def darken(c: tuple[int, int, int], amt: float) -> tuple[int, int, int]:
    return mix(c, (0, 0, 0), amt)


def lighten(c: tuple[int, int, int], amt: float) -> tuple[int, int, int]:
    return mix(c, (255, 255, 255), amt)


def rgb_to_hex(c: tuple[int, int, int]) -> str:
    return f"#{c[0]:02x}{c[1]:02x}{c[2]:02x}"


def extract_palette(im: Image.Image) -> tuple[tuple[int, int, int], tuple[int, int, int]]:
    """Return (accent, secondary) from saturated product pixels."""
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    buckets: dict[int, list[tuple[int, int, int]]] = {}
    for y in range(0, h, 3):
        for x in range(0, w, 3):
            r, g, b, a = px[x, y]
            if a < 140:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            sat = mx - mn
            lum = (r + g + b) // 3
            if sat < 18 or lum < 22 or lum > 248:
                continue
            hue = int((mx - mn) * 2 + (r * 3 + g * 5 + b * 2) // 10) % 360
            buckets.setdefault(hue // 30, []).append((r, g, b))

    if not buckets:
        return (59, 130, 246), (99, 102, 241)

    best = max(buckets.values(), key=len)
    accent = (
        sum(c[0] for c in best) // len(best),
        sum(c[1] for c in best) // len(best),
        sum(c[2] for c in best) // len(best),
    )
    secondary = lighten(accent, 0.22)
    return accent, secondary


def theme_from_palette(accent: tuple[int, int, int], key: str) -> dict:
    base_top = mix(lighten(accent, 0.12), (28, 32, 48), 0.55)
    base_bot = darken(accent, 0.72)
    base_bot = mix(base_bot, (8, 10, 18), 0.45)
    glow = lighten(accent, 0.08)
    return {
        "key": key,
        "card_base": rgb_to_hex(base_bot),
        "card_base_top": rgb_to_hex(base_top),
        "card_glow": f"rgba({glow[0]}, {glow[1]}, {glow[2]}, 0.48)",
        "accent": rgb_to_hex(accent),
    }


def make_gradient_bg(w: int, h: int, theme: dict) -> Image.Image:
    top = tuple(int(theme["card_base_top"][i : i + 2], 16) for i in (1, 3, 5))
    bot = tuple(int(theme["card_base"][i : i + 2], 16) for i in (1, 3, 5))
    glow_m = re.search(r"rgba\((\d+),\s*(\d+),\s*(\d+)", theme["card_glow"])
    glow = (int(glow_m.group(1)), int(glow_m.group(2)), int(glow_m.group(3))) if glow_m else (99, 102, 241)

    bg = Image.new("RGB", (w, h))
    draw = ImageDraw.Draw(bg)
    for y in range(h):
        t = y / max(h - 1, 1)
        r = int(top[0] + (bot[0] - top[0]) * t)
        g = int(top[1] + (bot[1] - top[1]) * t)
        b = int(top[2] + (bot[2] - top[2]) * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    cx, cy = w // 2, int(h * 0.52)
    rx, ry = int(w * 0.42), int(h * 0.38)
    gdraw.ellipse(
        [cx - rx, cy - ry, cx + rx, cy + ry],
        fill=(glow[0], glow[1], glow[2], 95),
    )
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(48))
    bg = Image.alpha_composite(bg.convert("RGBA"), glow_layer).convert("RGB")
    return bg


def trim_alpha(im: Image.Image, pad: int = 8) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        return im
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(im.size[0], x1 + pad)
    y1 = min(im.size[1], y1 + pad)
    return im.crop((x0, y0, x1, y1))


def composite_16x9(cutout: Image.Image, theme: dict) -> Image.Image:
    cutout = trim_alpha(cutout)
    canvas = make_gradient_bg(TARGET_W, TARGET_H, theme)
    cw, ch = cutout.size
    max_h = int(TARGET_H * 0.82)
    max_w = int(TARGET_W * 0.88)
    scale = min(max_w / cw, max_h / ch, 1.6)
    nw, nh = int(cw * scale), int(ch * scale)
    if nw < 1 or nh < 1:
        return canvas
    product = cutout.resize((nw, nh), Image.Resampling.LANCZOS)
    x = (TARGET_W - nw) // 2
    y = (TARGET_H - nh) // 2
    canvas = canvas.convert("RGBA")
    canvas.paste(product, (x, y), product)
    return canvas.convert("RGB")


def enhance(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.1)
    im = ImageEnhance.Sharpness(im).enhance(1.35)
    im = ImageEnhance.Color(im).enhance(1.05)
    return im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=115, threshold=2))


def crop_laptop_props(im: Image.Image) -> Image.Image:
    """Remove props on white-background laptop shot (mug, headphones, jewelry)."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 20:
                continue
            lum = (r + g + b) // 3
            # warm taupe / bronze props
            if 95 < lum < 210 and r > g and g >= b - 15:
                px[x, y] = (0, 0, 0, 0)
    return im


def process_file(src_name: str, key: str) -> dict:
    src = ASSET / src_name
    if not src.exists() and key == "smartwatch":
        alt = ASSET / "Categories_smart watch.png"
        if alt.exists():
            src = alt
    if not src.exists():
        raise FileNotFoundError(src_name)

    im = Image.open(src).convert("RGB")
    tol = 52 if key in ("laptop", "mirror", "airpods") else 48
    if key == "laptop":
        tol = 62
    cutout = remove_background(im, tolerance=tol)
    if key == "laptop":
        cutout = crop_laptop_props(cutout)
    cutout = apply_cleaner(key, cutout)
    cutout = enhance(cutout)

    accent, _ = extract_palette(cutout)
    theme = theme_from_palette(accent, key)
    if key == "laptop":
        theme.update(
            {
                "card_base": "#14161c",
                "card_base_top": "#2a3038",
                "card_glow": "rgba(100, 116, 139, 0.42)",
                "accent": "#64748b",
            }
        )
    final = composite_16x9(cutout, theme)
    final = enhance(final)

    OUT_CLEAN.mkdir(parents=True, exist_ok=True)
    out_path = ASSET / src_name
    final.save(out_path, "PNG", optimize=True)
    final.save(OUT_CLEAN / f"{key}.png", "PNG", optimize=True)
    print("OK", src_name, final.size, theme["card_base"], theme["accent"])
    return theme


def write_css_snippet(themes: list[dict]) -> None:
    lines = ["/* Auto-generated category card themes — run process_category_cards.py */"]
    mod_map = {
        "airpods": "airpods",
        "chair": "chair",
        "headphone": "headphone",
        "laptop": "laptop",
        "mirror": "mirror",
        "phone": "phones",
        "smartwatch": "watch",
        "speaker": "speaker",
        "tv": "tv",
        "desktop": "desktop",
    }
    for t in themes:
        mod = mod_map.get(t["key"], t["key"])
        lines.append(f".category-card--{mod} {{")
        lines.append(f"  --card-base: {t['card_base']};")
        lines.append(f"  --card-glow: {t['card_glow']};")
        lines.append("}")
    snippet_path = ASSET / "category-card-themes.css"
    snippet_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    sync_fresh_sources()
    # Migrate smart watch filename
    legacy = ASSET / "Categories_smart watch.png"
    target = ASSET / "Categories_smartwatch.png"
    if legacy.exists() and not target.exists():
        target.write_bytes(legacy.read_bytes())

    themes = []
    for src_name, key in JOBS:
        try:
            themes.append(process_file(src_name, key))
        except FileNotFoundError as e:
            print("SKIP", e)

    write_css_snippet(themes)
    (ASSET / "category-theme.json").write_text(
        json.dumps(themes, indent=2), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
