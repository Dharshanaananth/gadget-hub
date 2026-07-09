# -*- coding: utf-8 -*-
"""Prepare category card images: bg removal, watermark cleanup, sharpen."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

ASSET = Path(__file__).resolve().parent.parent / "asset"
OUT_DIR = ASSET / "categories-clean"
OUT_DIR.mkdir(exist_ok=True)

FILES = [
    "Categories_airpods.png",
    "Categories_chair.png",
    "Categories_desktop.png",
    "Categories_headphone.png",
    "Categories_laptop.png",
    "Categories_mirror.png",
    "Categories_phones.png",
    "Categories_speaker.png",
    "Categories_TV.png",
    "Categories_watch.png",
]


def corner_colors(im: Image.Image) -> list[tuple[int, int, int]]:
    im = im.convert("RGB")
    w, h = im.size
    pts = []
    for x, y in [(0, 0), (max(0, w - 1), 0), (0, max(0, h - 1)), (max(0, w - 1), max(0, h - 1))]:
        pts.append(im.getpixel((x, y)))
    if w > 2 and h > 2:
        for i in range(8):
            t = i / 7
            pts.append(im.getpixel((min(w - 1, int(w * t)), 0)))
            pts.append(im.getpixel((min(w - 1, int(w * t)), h - 1)))
            pts.append(im.getpixel((0, min(h - 1, int(h * t)))))
            pts.append(im.getpixel((w - 1, min(h - 1, int(h * t)))))
    return pts


def avg_rgb(colors: list[tuple[int, int, int]]) -> tuple[int, int, int]:
    n = len(colors)
    return (
        sum(c[0] for c in colors) // n,
        sum(c[1] for c in colors) // n,
        sum(c[2] for c in colors) // n,
    )


def color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> int:
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def is_watermark_pixel(r: int, g: int, b: int, bg: tuple[int, int, int]) -> bool:
    """Fade semi-transparent Magnific-style grey marks on dark/light bg."""
    if abs(r - g) > 18 or abs(g - b) > 18 or abs(r - b) > 18:
        return False
    lum = (r + g + b) // 3
    bg_lum = sum(bg) // 3
    if bg_lum < 80:
        return 25 < lum < 130 and color_dist((r, g, b), bg) < 90
    return 140 < lum < 230 and color_dist((r, g, b), bg) < 70


def remove_background(im: Image.Image, tolerance: int = 42) -> Image.Image:
    rgb = im.convert("RGB")
    w, h = rgb.size
    bg = avg_rgb(corner_colors(rgb))
    src = rgb.load()
    alpha = Image.new("L", (w, h), 0)
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            if is_watermark_pixel(r, g, b, bg):
                ap[x, y] = 0
                continue
            if color_dist((r, g, b), bg) <= tolerance:
                ap[x, y] = 0
            else:
                ap[x, y] = 255
    alpha = alpha.filter(ImageFilter.GaussianBlur(1))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def enhance(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.1)
    im = ImageEnhance.Sharpness(im).enhance(1.35)
    im = ImageEnhance.Color(im).enhance(1.05)
    return im


def resize_max(im: Image.Image, max_side: int = 1100) -> Image.Image:
    w, h = im.size
    if max(w, h) <= max_side:
        return im
    scale = max_side / max(w, h)
    return im.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)


def process_one(name: str) -> None:
    src = ASSET / name
    if not src.exists():
        print("missing", name)
        return
    im = Image.open(src)
    im = resize_max(im)
    im = remove_background(im, tolerance=48 if "laptop" in name else 42)
    im = enhance(im)
    out_name = name.replace("Categories_", "").replace(".png", "") + ".png"
    out = OUT_DIR / out_name
    im.save(out, "PNG", optimize=True)
    print("saved", out.name, im.size)


def main() -> None:
    for f in FILES:
        process_one(f)


if __name__ == "__main__":
    main()
