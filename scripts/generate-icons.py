#!/usr/bin/env python3
"""Genera los iconos PNG necesarios para instalar la PWA."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"
FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
]


def load_font(size: int):
    for candidate in FONT_CANDIDATES:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def build_icon(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=size // 5, fill="#0f4c81")
    inset = size // 12
    draw.rounded_rectangle(
        (inset, inset, size - inset - 1, size - inset - 1),
        radius=size // 7,
        outline=(255, 255, 255, 90),
        width=max(2, size // 100),
    )
    font = load_font(int(size * 0.36))
    label = "RS"
    box = draw.textbbox((0, 0), label, font=font)
    draw.text(
        ((size - (box[2] - box[0])) / 2 - box[0], (size - (box[3] - box[1])) / 2 - box[1]),
        label,
        font=font,
        fill="white",
    )
    return image


if __name__ == "__main__":
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for dimension in (192, 512):
        build_icon(dimension).save(OUT_DIR / f"icon-{dimension}.png")
    print(f"Iconos PWA generados en {OUT_DIR}")
