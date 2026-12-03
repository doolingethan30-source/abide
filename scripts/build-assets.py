"""
Generates Abide's app icon, Android adaptive icon, splash mark and
notification icon from one original drawing: a vine branch with two leaves
and a blush bud (John 15:4-5, "remain in the vine").

    python3 scripts/build-assets.py

Requires Pillow. Replace these with designer artwork any time; keep the sizes.
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets" / "images"
OUT.mkdir(parents=True, exist_ok=True)

BG = (247, 243, 239, 255)      # #F7F3EF
SAGE = (169, 188, 163, 255)    # #A9BCA3
SAGE_INK = (95, 117, 89, 255)  # #5F7559
BLUSH = (231, 201, 194, 255)   # #E7C9C2
SAND = (239, 231, 221, 255)    # #EFE7DD
SS = 4  # supersampling for smooth edges


def leaf(draw, cx, cy, length, width, angle_deg, fill):
    import math
    a = math.radians(angle_deg)
    pts = []
    steps = 60
    for i in range(steps + 1):
        t = i / steps
        x = t * length
        y = math.sin(math.pi * t) * width / 2
        pts.append((x, y))
    for i in range(steps, -1, -1):
        t = i / steps
        x = t * length
        y = -math.sin(math.pi * t) * width / 2
        pts.append((x, y))
    rot = [(cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)) for x, y in pts]
    draw.polygon(rot, fill=fill)


def mark(size, colour_stem=SAGE_INK, colour_leaf=SAGE, colour_bud=BLUSH, mono=None):
    """Draw the mark centred in a transparent square of `size`."""
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    stem = mono or colour_stem
    lf = mono or colour_leaf
    bud = mono or colour_bud
    w = int(S * 0.035)
    # gently curving stem (quadratic bezier)
    p0, p1, p2 = (S * 0.50, S * 0.86), (S * 0.40, S * 0.55), (S * 0.56, S * 0.20)
    pts = []
    for i in range(101):
        t = i / 100
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
        pts.append((x, y))
    # draw the stem as overlapping discs for a clean, even stroke
    r = w / 2
    dense = []
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        for k in range(8):
            t = k / 8
            dense.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    dense.append(pts[-1])
    for (x, y) in dense:
        d.ellipse((x - r, y - r, x + r, y + r), fill=stem)
    leaf(d, S * 0.455, S * 0.60, S * 0.30, S * 0.15, -150, lf)
    leaf(d, S * 0.47, S * 0.44, S * 0.30, S * 0.15, -25, lf)
    br = S * 0.075
    bx, by = p2
    d.ellipse((bx - br, by - br, bx + br, by + br), fill=bud)
    return img.resize((size, size), Image.LANCZOS)


def icon():
    S = 1024
    base = Image.new("RGBA", (S, S), BG)
    d = ImageDraw.Draw(base)
    pad = int(S * 0.14)
    d.ellipse((pad, pad, S - pad, S - pad), fill=SAND)
    m = mark(int(S * 0.78))
    base.alpha_composite(m, ((S - m.width) // 2, (S - m.height) // 2))
    base.convert("RGB").save(OUT / "icon.png")


def adaptive():
    # Android crops to a circle/squircle inside the middle ~66%; keep the mark there.
    S = 1024
    base = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    m = mark(int(S * 0.74))
    base.alpha_composite(m, ((S - m.width) // 2, (S - m.height) // 2))
    base.save(OUT / "adaptive-icon.png")


def splash():
    m = mark(512)
    m.save(OUT / "splash-icon.png")


def notification():
    # Android notification icons must be white on transparent.
    m = mark(96, mono=(255, 255, 255, 255))
    m.save(OUT / "notification-icon.png")


if __name__ == "__main__":
    icon()
    adaptive()
    splash()
    notification()
    print("Wrote icon.png, adaptive-icon.png, splash-icon.png, notification-icon.png to", OUT)
