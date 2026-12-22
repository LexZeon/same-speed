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
# 🟣 BEGINNER TIP: All three LiveArea images are crops of the same approved cover.
for filename, size in (("icon0.png", (128, 128)), ("bg0.png", (840, 500)), ("startup.png", (280, 158))):
    image = ImageOps.fit(original, size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    palette = image.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    palette.save(OUTPUT / filename, format="PNG", optimize=True)
    print(f"Prepared {filename}: {size[0]}x{size[1]}, indexed PNG")
