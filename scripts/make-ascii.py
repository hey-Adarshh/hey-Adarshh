"""
turns an image into ascii art for the profile card -> assets/ascii.txt

  python scripts/make-ascii.py                 # monogram (no photo)
  python scripts/make-ascii.py path/to/me.jpg  # your photo
  python scripts/make-ascii.py me.jpg --invert # if the face comes out "negative"

needs: pip install pillow
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

COLS, ROWS = 48, 22  # chars are ~2x taller than wide, so a square image -> 48x22
RAMP = " .:-=+*#%@"  # dark -> bright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "ascii.txt")
FONTS = [
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def monogram(size=600):
    font_path = next((f for f in FONTS if os.path.exists(f)), None)
    font = ImageFont.truetype(font_path, 400) if font_path else ImageFont.load_default()

    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((24, 24, size - 24, size - 24), outline=255, width=30)
    d.text((size / 2, size / 2 + 12), "A", font=font, fill=255, anchor="mm")

    # vertical shading so the chars vary instead of being one flat block
    shade = Image.linear_gradient("L").resize((size, size)).point(lambda v: 120 + v * 135 // 255)
    return Image.composite(shade, Image.new("L", (size, size), 0), mask)


def photo(path, invert=False):
    im = Image.open(path).convert("L")
    im = ImageOps.fit(im, (600, 600), centering=(0.5, 0.4))
    im = ImageOps.autocontrast(im, cutoff=2)
    return ImageOps.invert(im) if invert else im


def to_ascii(img):
    small = img.resize((COLS, ROWS), Image.LANCZOS)
    px = small.load()
    lines = []
    for y in range(ROWS):
        row = "".join(RAMP[px[x, y] * (len(RAMP) - 1) // 255] for x in range(COLS))
        lines.append(row.rstrip())
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    img = photo(args[0], "--invert" in sys.argv) if args else monogram()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    art = to_ascii(img)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(art)
    print(art)
