# -*- coding: utf-8 -*-
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
from rembg import remove

ASSET = Path(__file__).resolve().parent.parent / "asset"
SRC_DIR = ASSET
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


def enhance(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.08)
    im = ImageEnhance.Sharpness(im).enhance(1.3)
    return im


def resize_max(im: Image.Image, max_side: int = 1100) -> Image.Image:
    w, h = im.size
    if max(w, h) <= max_side:
        return im
    s = max_side / max(w, h)
    return im.resize((int(w * s), int(h * s)), Image.Resampling.LANCZOS)


def main() -> None:
    for name in FILES:
        src = SRC_DIR / name
        if not src.exists():
            continue
        raw = resize_max(Image.open(src))
        cut = remove(raw)
        cut = enhance(cut)
        out = OUT_DIR / name.replace("Categories_", "").replace(".png", "") + ".png"
        cut.save(out, "PNG", optimize=True)
        print("rembg", out.name)


if __name__ == "__main__":
    main()
