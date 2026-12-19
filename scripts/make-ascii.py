"""
turns my github profile picture into colour ascii art for the card -> assets/ascii.json
runs in the daily job, so a new profile picture shows up automatically

  python scripts/make-ascii.py               # current github avatar
  python scripts/make-ascii.py path/to/img   # any local image
  python scripts/make-ascii.py --monogram    # the "A" logo
  add --invert if a photo comes out "negative"

needs: pip install pillow
"""
import io
import json
import os
import sys
import urllib.request

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

USER = "hey-Adarshh"
COLS, ROWS = 100, 55  # matches the card's ascii font (7.2px, 7.2px line height)
RAMP = " .'`^:;-~=+*cxo%#&@"  # dark -> bright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "ascii.json")
FONTS = [r"C:\Windows\Fonts\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]


def fetch_avatar():
    url = f"https://github.com/{USER}.png?size=460"
    req = urllib.request.Request(url, headers={"User-Agent": "profile-ascii"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return Image.open(io.BytesIO(res.read())).convert("RGB")


def is_identicon(img):
    # github's default avatar is a flat 2-colour pattern
    colours = img.resize((5, 5), Image.NEAREST).getcolors(64) or []
    return len(colours) <= 2


def monogram(size=600):
    font_path = next((f for f in FONTS if os.path.exists(f)), None)
    font = ImageFont.truetype(font_path, 400) if font_path else ImageFont.load_default()
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((24, 24, size - 24, size - 24), outline=255, width=30)
    d.text((size / 2, size / 2 + 12), "A", font=font, fill=255, anchor="mm")
    shade = Image.linear_gradient("L").resize((size, size)).point(lambda v: 120 + v * 135 // 255)
    return Image.composite(shade, Image.new("L", (size, size), 0), mask)


def portrait(img, invert=False):
    rgb = ImageOps.fit(img.convert("RGB"), (600, 600))
    g = ImageOps.autocontrast(rgb.convert("L"), cutoff=1)
    g = g.point(lambda v: int(255 * (v / 255) ** 0.8))  # lift mid-tones
    g = ImageEnhance.Contrast(g).enhance(1.2)
    g = g.filter(ImageFilter.UnsharpMask(radius=2, percent=140))
    if invert:
        g = ImageOps.invert(g)
    # soft round vignette so it reads like a portrait
    mask = Image.new("L", g.size, 0)
    ImageDraw.Draw(mask).ellipse((6, 6, 594, 594), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(16))
    return Image.composite(g, Image.new("L", g.size, 0), mask), rgb


def boost(rgb):
    # brighten so dark pixels still read on the dark card, then snap to steps of 16
    m = max(rgb) or 1
    k = max(1.0, 210 / m)
    return "#" + "".join(f"{min(255, int(c * k)) // 16 * 16:02x}" for c in rgb)


def to_runs(gray, rgb=None):
    """rows of [text, colour] runs; colour is None when the card should use its gradient"""
    g = gray.resize((COLS, ROWS), Image.LANCZOS).load()
    c = rgb.resize((COLS, ROWS), Image.LANCZOS).load() if rgb else None
    n = len(RAMP) - 1
    rows = []
    for y in range(ROWS):
        runs = []
        for x in range(COLS):
            ch = RAMP[g[x, y] * n // 255]
            colour = boost(c[x, y]) if c and ch != " " else None
            if runs and (ch == " " or runs[-1][1] == colour or runs[-1][0].strip() == ""):
                runs[-1][0] += ch
                if runs[-1][1] is None and ch != " ":
                    runs[-1][1] = colour
            else:
                runs.append([ch, colour])
        while runs and runs[-1][0].strip() == "":
            runs.pop()
        if runs:
            runs[-1][0] = runs[-1][0].rstrip()
        rows.append(runs)
    return rows


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    invert = "--invert" in sys.argv
    if "--monogram" in sys.argv:
        gray, rgb = monogram(), None
    elif args:
        gray, rgb = portrait(Image.open(args[0]), invert)
    else:
        try:
            avatar = fetch_avatar()
        except Exception as e:  # offline etc. -> keep whatever is there
            print("avatar fetch failed:", e)
            sys.exit(0)
        gray, rgb = (monogram(), None) if is_identicon(avatar) else portrait(avatar, invert)

    rows = to_runs(gray, rgb)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"source": "monogram" if rgb is None else "avatar", "rows": rows}, f, separators=(",", ":"))
    print("\n".join("".join(t for t, _ in r) for r in rows))
