# -*- coding: utf-8 -*-
"""Enhance category assets: remove background, watermarks, and placeholder text."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageDraw, ImageFilter

ASSET = Path(__file__).resolve().parent.parent / "asset"
OUT = ASSET / "categories-clean"
OUT.mkdir(exist_ok=True)

JOBS = {
    "Categories_airpods.png": "airpods.png",
    "Categories_chair.png": "chair.png",
    "Categories_desktop.png": "desktop.png",
    "Categories_headphone.png": "headphone.png",
    "Categories_laptop.png": "laptop.png",
    "Categories_mirror.png": "mirror.png",
    "Categories_phones.png": "phones.png",
    "Categories_speaker.png": "speaker.png",
    "Categories_TV.png": "TV.png",
    "Categories_watch.png": "watch.png",
}


def corner_colors(im: Image.Image) -> list[tuple[int, int, int]]:
    im = im.convert("RGB")
    w, h = im.size
    pts = [
        im.getpixel((0, 0)),
        im.getpixel((w - 1, 0)),
        im.getpixel((0, h - 1)),
        im.getpixel((w - 1, h - 1)),
    ]
    if w > 4 and h > 4:
        for i in range(6):
            t = i / 5
            pts.append(im.getpixel((int((w - 1) * t), 0)))
            pts.append(im.getpixel((int((w - 1) * t), h - 1)))
            pts.append(im.getpixel((0, int((h - 1) * t))))
            pts.append(im.getpixel((w - 1, int((h - 1) * t))))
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
    if mx - mn > 22:
        return False
    lum = (r + g + b) // 3
    bg_lum = sum(bg) // 3
    if bg_lum < 90:
        return 25 < lum < 145 and dist((r, g, b), bg) < 100
    return 120 < lum < 235 and dist((r, g, b), bg) < 85


def remove_background(im: Image.Image, tolerance: int = 44) -> Image.Image:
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
    alpha = alpha.filter(ImageFilter.GaussianBlur(1))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def strip_watermarks_rgba(im: Image.Image) -> Image.Image:
    """Remove grey Magnific-style marks on product pixels."""
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 10:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            if mx - mn > 18:
                continue
            lum = (r + g + b) // 3
            if 35 < lum < 150:
                px[x, y] = (max(0, r - 8), max(0, g - 8), max(0, b - 8), a)
    return im


def fill_rect_pct(im: Image.Image, box: tuple[float, float, float, float], fill) -> None:
    w, h = im.size
    x0 = int(box[0] * w)
    y0 = int(box[1] * h)
    x1 = int(box[2] * w)
    y1 = int(box[3] * h)
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    if isinstance(fill, tuple) and len(fill) == 4:
        draw.rectangle([x0, y0, x1, y1], fill=fill)
    else:
        draw.rectangle([x0, y0, x1, y1], fill=fill)
    im.alpha_composite(layer)


def fill_gradient_rect(im: Image.Image, box: tuple[float, float, float, float], c1, c2) -> None:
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


def clean_phones(im: Image.Image) -> Image.Image:
    # Front phone screen (top-right area) — remove placeholder text
    fill_gradient_rect(im, (0.52, 0.02, 0.98, 0.48), (12, 12, 18), (28, 8, 38))
    fill_rect_pct(im, (0.54, 0.08, 0.96, 0.42), (8, 8, 12, 255))
    return im


def clean_desktop(im: Image.Image) -> Image.Image:
    # Monitor screen
    fill_rect_pct(im, (0.18, 0.08, 0.82, 0.72), (14, 14, 16, 255))
    fill_gradient_rect(im, (0.22, 0.12, 0.78, 0.68), (10, 10, 12), (22, 22, 26))
    return im


def clean_mirror(im: Image.Image) -> Image.Image:
    # Digital UI on lower mirror — neutral premium display
    fill_gradient_rect(im, (0.12, 0.38, 0.88, 0.92), (8, 24, 42), (16, 48, 72))
    fill_rect_pct(im, (0.14, 0.42, 0.86, 0.88), (10, 30, 50, 240))
    return im


def clean_watch(im: Image.Image) -> Image.Image:
    im = strip_watermarks_rgba(im)
    # Watch face screens — remove MOCKUP / placeholder UI
    fill_gradient_rect(im, (0.08, 0.06, 0.92, 0.52), (10, 10, 14), (18, 14, 28))
    fill_gradient_rect(im, (0.08, 0.48, 0.92, 0.94), (10, 10, 14), (22, 16, 32))
    return im


def clean_chair(im: Image.Image) -> Image.Image:
    return strip_watermarks_rgba(im)


def enhance(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im = ImageEnhance.Sharpness(im).enhance(1.4)
    im = ImageEnhance.Color(im).enhance(1.06)
    return im


def resize_max(im: Image.Image, max_side: int = 1200) -> Image.Image:
    w, h = im.size
    if max(w, h) <= max_side:
        return im
    s = max_side / max(w, h)
    return im.resize((int(w * s), int(h * s)), Image.Resampling.LANCZOS)


def process(src_name: str, out_name: str) -> None:
    src = ASSET / src_name
    im = resize_max(Image.open(src))
    tol = 50 if src_name in ("Categories_laptop.png", "Categories_mirror.png") else 44
    im = remove_background(im, tolerance=tol)
    if src_name == "Categories_phones.png":
        im = clean_phones(im)
    elif src_name == "Categories_desktop.png":
        im = clean_desktop(im)
    elif src_name == "Categories_mirror.png":
        im = clean_mirror(im)
    elif src_name == "Categories_chair.png":
        im = clean_chair(im)
    elif src_name == "Categories_watch.png":
        im = clean_watch(im)
    else:
        im = strip_watermarks_rgba(im)
    im = enhance(im)
    out = OUT / out_name
    im.save(out, "PNG", optimize=True)
    # Also save over source asset name for direct page references
    im.save(ASSET / src_name, "PNG", optimize=True)
    print("OK", out_name, im.size)


def main() -> None:
    for src, out in JOBS.items():
        process(src, out)


if __name__ == "__main__":
    main()
