# -*- coding: utf-8 -*-
from pathlib import Path

cards = [
    ("phones", "Smartphones", "Stay connected with the latest mobile devices and must-have add-ons.", "./coming-soon.html", "Cat_phone.png", "Smartphones collection"),
    ("laptop", "Laptops &amp; PCs", "Powerful performance for work, creativity, and entertainment.", "./coming-soon.html", "Cat_laptop.png", "Laptops and PCs"),
    ("headphone", "Headsets", "Crystal-clear sound and comfort for music, calls, and gaming.", "./coming-soon.html", "Cat_headphone.png", "Premium headsets"),
    ("mirror", "Smart Mirrors", "Bring innovation home with interactive, intelligent mirrors.", "./coming-soon.html", "Categories_mirror.png", "Smart mirrors"),
    ("chair", "Posture Detector Chairs", "Work and relax in comfort with long-lasting ergonomic support.", "./products_2.html", "Cat_chair.png", "Ergonomic smart chairs"),
    ("speaker", "Speakers", "Immersive audio with sleek design for every room.", "./coming-soon.html", "Cat_speaker.png", "Premium speakers"),
    ("watch", "Smart Watches", "Track fitness, stay notified, and look stylish on your wrist.", "./coming-soon.html", "Cat_smart watch.png", "Smart watches"),
    ("airpods", "AirPods", "Wireless freedom with crisp sound in a compact form.", "./coming-soon.html", "Cat_airpods.png", "Wireless earbuds"),
    ("desktop", "Desktop PC", "All-in-one power for productivity and entertainment at your desk.", "./coming-soon.html", "Cat_desktop.png", "Desktop computers"),
    ("tv", "Television", "Cinematic displays with smart features for modern living rooms.", "./coming-soon.html", "Categories_TV.png", "Televisions"),
]

parts = []
for mod, title, desc, href, img, alt in cards:
    src = img.replace(" ", "%20")
    parts.append(
        f'<article class="category-card category-card--{mod}">\n'
        f'<div class="category-card__shell">\n'
        f'<div class="category-card__body">\n'
        f'<h3 class="category-card__title">{title}</h3>\n'
        f'<p class="category-card__desc">{desc}</p>\n'
        f'<a class="category-card__link" href="{href}">Explore now</a>\n'
        f"</div>\n"
        f'<div class="category-card__media">\n'
        f'<img alt="{alt}" class="category-card__img" decoding="async" loading="lazy" src="../asset/{src}?v=2"/>\n'
        f"</div>\n</div>\n</article>"
    )

grid = "\n\n".join(parts)
html_path = Path(__file__).resolve().parent.parent / "pages" / "categories.html"
html = html_path.read_text(encoding="utf-8")
marker_start = '<div class="categories-grid">'
marker_end = '</div>\n</div>\n</section>\n<!-- END: Product Grid -->'
start = html.index(marker_start) + len(marker_start)
end = html.index(marker_end)
html = html[:start] + "\n\n" + grid + "\n" + html[end:]
html_path.write_text(html, encoding="utf-8")
print("patched", len(cards), "cards")
