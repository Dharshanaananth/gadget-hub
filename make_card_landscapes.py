# -*- coding: utf-8 -*-
"""Build 16:10 landscape card images from product PNGs."""
from pathlib import Path
from PIL import Image

ASSET = Path(__file__).resolve().parent.parent / "asset"
TW, TH = 960, 600
CARD_BG = (244, 247, 252)  # #f4f7fc


def avg_corner_rgb(im: Image.Image) -> tuple[int, int, int]:
    im = im.convert("RGB")
    w, h = im.size
    pts = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    rs, gs, bs = [], [], []
    for x, y in pts:
        r, g, b = im.getpixel((x, y))
        rs.append(r)
        gs.append(g)
        bs.append(b)
    n = len(rs)
    return sum(rs) // n, sum(gs) // n, sum(bs) // n


def to_landscape(
    src_name: str,
    *,
    bg: tuple[int, int, int] | None = None,
    height_scale: float = 0.88,
    y_offset: float = 0.02,
    max_source_width: int = 1600,
) -> Path:
    src = ASSET / src_name
    stem = src.stem.strip()
    out = ASSET / f"{stem} landscape.png"

    im = Image.open(src).convert("RGBA")
    w, h = im.size
    if w > max_source_width:
        ratio = max_source_width / w
        im = im.resize((int(w * ratio), int(h * ratio)), Image.Resampling.LANCZOS)
        w, h = im.size

    if bg is None:
        bg = CARD_BG

    scale = (TH * height_scale) / h
    nw, nh = int(w * scale), int(h * scale)
    product = im.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (TW, TH), (*bg, 255))
    x = (TW - nw) // 2
    y = (TH - nh) // 2 + int(TH * y_offset)
    canvas.paste(product, (x, y), product)

    canvas.convert("RGB").save(out, "PNG", optimize=True)
    canvas.convert("RGB").save(src, "PNG", optimize=True)
    print(f"OK {src_name} -> {out.name} ({TW}x{TH}) bg={bg}")
    return out


def main() -> None:
    to_landscape("Headphone.png", bg=CARD_BG, height_scale=0.92)
    to_landscape("Speaker.png", bg=CARD_BG, height_scale=0.9)
    to_landscape("Smartphone.png", bg=CARD_BG, height_scale=0.78, y_offset=0.06)
    to_landscape("Smart Mirror .png", bg=CARD_BG, height_scale=0.92, y_offset=0.01)


if __name__ == "__main__":
    main()
