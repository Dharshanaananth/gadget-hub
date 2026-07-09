# -*- coding: utf-8 -*-
"""Clean chair asset: remove grey headrest patch, watermarks, background."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

ASSET = Path(__file__).resolve().parent.parent / "asset"
for name in ("Categories_chair_source.png", "Categories_chair.png"):
    p = ASSET / name
    if p.exists():
        SRC = p
        break
else:
    raise SystemExit("No chair source found")

OUT_MAIN = ASSET / "Categories_chair.png"
OUT_CLEAN = ASSET / "categories-clean" / "chair.png"

OVERLAY = (41, 46, 51)


def avg_corner_rgb(im: Image.Image) -> tuple[int, int, int]:
    im = im.convert("RGB")
    w, h = im.size
    pts = [im.getpixel((0, 0)), im.getpixel((w - 1, 0)), im.getpixel((0, h - 1)), im.getpixel((w - 1, h - 1))]
    return (sum(p[0] for p in pts) // 4, sum(p[1] for p in pts) // 4, sum(p[2] for p in pts) // 4)


def dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> int:
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def is_overlay_pixel(r: int, g: int, b: int) -> bool:
    if max(r, g, b) - min(r, g, b) > 22:
        return False
    return dist((r, g, b), OVERLAY) < 32 or (38 < (r + g + b) // 3 < 58 and r < 70)


def is_watermark_on_dark(r: int, g: int, b: int, bg: tuple[int, int, int]) -> bool:
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn > 28:
        return False
    lum = (r + g + b) // 3
    if lum < 42 or lum > 155:
        return False
    # Grey text on black floor / background
    if dist((r, g, b), bg) < 70:
        return True
    return 40 < lum < 125 and r + g + b < 280


def is_logo_text(r: int, g: int, b: int) -> bool:
    if max(r, g, b) - min(r, g, b) > 45:
        return False
    return (r + g + b) // 3 > 145


def remove_headrest_patch(rgb: Image.Image) -> None:
    """Replace accidental grey rounded-rect patch with texture from below."""
    w, h = rgb.size
    px = rgb.load()
    y_end = int(0.135 * h)
    y_src = min(h - 1, int(0.158 * h))
    x_lo, x_hi = int(0.22 * w), int(0.78 * w)

    for y in range(y_end):
        for x in range(x_lo, x_hi):
            r, g, b = px[x, y]
            if is_overlay_pixel(r, g, b) or is_logo_text(r, g, b):
                sr, sg, sb = px[x, y_src]
                if is_overlay_pixel(sr, sg, sb):
                    # fall back to nearest side column outside patch
                    sr, sg, sb = px[max(x_lo, x - 40), y_src]
                px[x, y] = (sr, sg, sb)


def purge_watermarks(rgb: Image.Image, bg: tuple[int, int, int]) -> None:
    px = rgb.load()
    w, h = rgb.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if is_watermark_on_dark(r, g, b, bg):
                px[x, y] = bg


def remove_background(rgb: Image.Image, bg: tuple[int, int, int], tol: int = 52) -> Image.Image:
    w, h = rgb.size
    src = rgb.load()
    alpha = Image.new("L", (w, h), 0)
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            if dist((r, g, b), bg) <= tol:
                ap[x, y] = 0
            elif is_watermark_on_dark(r, g, b, bg):
                ap[x, y] = 0
            else:
                ap[x, y] = 255
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def enhance(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.08)
    im = ImageEnhance.Sharpness(im).enhance(1.5)
    im = ImageEnhance.Color(im).enhance(1.05)
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=2))


def main() -> None:
    im = Image.open(SRC)
    if im.mode == "RGBA":
        flat = Image.new("RGB", im.size, (0, 0, 0))
        flat.paste(im, mask=im.split()[3])
        rgb = flat
    else:
        rgb = im.convert("RGB")

    w, h = rgb.size
    if max(w, h) < 1100:
        s = 1100 / max(w, h)
        rgb = rgb.resize((int(w * s), int(h * s)), Image.Resampling.LANCZOS)

    bg = avg_corner_rgb(rgb)
    remove_headrest_patch(rgb)
    purge_watermarks(rgb, bg)
    out = remove_background(rgb, bg, tol=54)
    out = enhance(out)

    OUT_CLEAN.parent.mkdir(parents=True, exist_ok=True)
    out.save(OUT_MAIN, "PNG", optimize=True)
    out.save(OUT_CLEAN, "PNG", optimize=True)
    print("OK", OUT_MAIN.name, out.size, "from", SRC.name)


if __name__ == "__main__":
    main()
