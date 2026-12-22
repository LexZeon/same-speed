#!/usr/bin/env python3
"""Create Vita-sized opaque 8-bit palette PNGs from the approved game cover."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "assets" / "same-speed-community-edition-cover.png"
OUTPUT = Path(__file__).resolve().parents[1] / "assets" / "livearea"

if not SOURCE.is_file():
    raise SystemExit(f"Missing approved cover art: {SOURCE}")

original = Image.open(SOURCE).convert("RGB")
OUTPUT.mkdir(parents=True, exist_ok=True)

# 🟢 HOW IT WORKS: The Vita exporter requires exact-size opaque indexed PNGs.
# 🟣 BEGINNER TIP: Keep the complete cover visible on wide LiveArea panels.
def contain_on_black(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    fitted = ImageOps.contain(image, size, method=Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", size, (0, 0, 0))
    offset = ((size[0] - fitted.width) // 2, (size[1] - fitted.height) // 2)
    canvas.paste(fitted, offset)
    return canvas

icon = ImageOps.fit(original, (128, 128), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
for filename, image in (
    ("icon0.png", icon),
    ("bg0.png", contain_on_black(original, (840, 500))),
    ("startup.png", contain_on_black(original, (280, 158))),
):
    palette = image.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    palette.save(OUTPUT / filename, format="PNG", optimize=True)
    print(f"Prepared {filename}: {image.width}x{image.height}, indexed PNG")
