# -*- coding: utf-8 -*-
"""Match product card image backgrounds to each card's dark theme."""
from pathlib import Path
from PIL import Image

ASSET = Path(__file__).resolve().parent.parent / "asset"

# filename -> dark base RGB (matches CSS --card-base)
CARD_BACKGROUNDS = {
    "Headphone landscape.png": (12, 20, 36),
    "Smart Watch.png": (18, 20, 24),
    "laptop.png": (18, 13, 26),
    "Smart Mirror landscape.png": (26, 20, 15),
    "Smartphone landscape.png": (21, 13, 31),
    "Airpods.png": (13, 21, 36),
    "Speaker landscape.png": (12, 24, 24),
    "Smart Chair landscape.png": (13, 24, 18),
    "Desktop.png": (12, 24, 28),
}

# Also replace prior light unified bg
LIGHT_BG = (244, 247, 252)


def replace_background(
    im: Image.Image,
    target: tuple[int, int, int],
    refs: list[tuple[int, int, int]],
    tolerance: int = 48,
) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    out = Image.new("RGBA", im.size, (*target, 255))
    src = im.load()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = src[x, y]
            if a < 20:
                continue
            matched = False
            for ref in refs:
                dist = abs(r - ref[0]) + abs(g - ref[1]) + abs(b - ref[2])
                if dist <= tolerance:
                    matched = True
                    break
            if matched:
                continue
            dst[x, y] = (r, g, b, a)
    return out.convert("RGB")


def main() -> None:
    for name, base in CARD_BACKGROUNDS.items():
        path = ASSET / name
        if not path.exists():
            print("skip", name)
            continue
        im = Image.open(path)
        fixed = replace_background(im, base, [LIGHT_BG, base])
        fixed.save(path, "PNG", optimize=True)
        print("updated", name, "->", base)


if __name__ == "__main__":
    main()
