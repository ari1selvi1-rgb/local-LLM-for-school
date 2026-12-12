# needs: python3, numpy, scipy, Pillow and the Gochi Hand font (see FONT). Run: python3 scripts/make-icon.py icons/ (not part of the app)
"""App icon: bold white M on blue, red-crayon X over it, red-crayon text "School can't reach this" under it.
Pure PIL + numpy (no external assets except the Gochi Hand font for the crayon lettering). Deterministic (fixed seed).
usage: python3 make_icon.py OUTDIR
"""
import sys, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.ndimage import gaussian_filter, map_coordinates

FONT = "/usr/share/fonts/truetype/sand-box/google/Gochi Hand/GochiHand-Regular.ttf"
S = 2048  # supersampled; design space is 0..1024
K = S / 1024
RED = np.array([226, 36, 40], float)

def noise(rng, shape, sigma):
    n = gaussian_filter(rng.standard_normal(shape), sigma)
    return n / (n.std() + 1e-9)

def blue_bg(size):
    y, x = np.mgrid[0:size, 0:size] / size
    t = np.clip(0.55 * x + 0.45 * y, 0, 1)
    c1 = np.array([37, 99, 235], float); c2 = np.array([29, 64, 190], float)
    img = c1[None, None, :] * (1 - t[..., None]) + c2[None, None, :] * t[..., None]
    return img

def polygon_mask(pts, size=S):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in pts], fill=255)
    return np.asarray(m, float) / 255

def m_letter(cx, top, bottom, width, stem):
    """A heavy, slightly rounded-corner M as a polygon."""
    l, r = cx - width / 2, cx + width / 2
    h = bottom - top
    mid_y = top + h * 0.78  # bottom of the V
    inner = stem * 0.95
    pts = [
        (l, bottom), (l, top), (l + stem * 1.05, top), (cx, mid_y - stem * 0.1),
        (r - stem * 1.05, top), (r, top), (r, bottom), (r - inner, bottom), (r - inner, top + h * 0.34),
        (cx + stem * 0.02, bottom - h * 0.12 - 0), (cx - stem * 0.02, bottom - h * 0.12 - 0),
        (l + inner, top + h * 0.34), (l + inner, bottom),
    ]
    # build as union of: two stems, two diagonals
    m = np.zeros((S, S))
    def poly(p): return polygon_mask(p)
    m = np.maximum(m, poly([(l, top), (l + stem, top), (l + stem, bottom), (l, bottom)]))
    m = np.maximum(m, poly([(r - stem, top), (r, top), (r, bottom), (r - stem, bottom)]))
    vx = cx; vy = top + h * 0.80
    d = stem * 0.62
    m = np.maximum(m, poly([(l, top), (l + stem * 1.15, top), (vx + d * 0.1, vy), (vx - d * 1.0, vy)]))
    m = np.maximum(m, poly([(r, top), (r - stem * 1.15, top), (vx - d * 0.1, vy), (vx + d * 1.0, vy)]))
    # round corners a little
    m = gaussian_filter(m, 5 * K / 2)
    m = np.clip((m - 0.5) * 6 + 0.5, 0, 1)
    return m

def crayon_alpha(mask, rng, direction=None, strength=1.0, rough=1.0):
    """Turn a clean mask into a waxy, rough crayon mark: wobbly edge, paper grain, streaks, pin-holes."""
    h, w = mask.shape
    # 1. rough, wobbly edge: displace the mask by smooth + fine noise
    dx = (noise(rng, (h, w), 14 * K / 2) * 5.5 * K + noise(rng, (h, w), 2.2 * K / 2) * 2.0 * K) * rough
    dy = (noise(rng, (h, w), 14 * K / 2) * 5.5 * K + noise(rng, (h, w), 2.2 * K / 2) * 2.0 * K) * rough
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    m = map_coordinates(mask, [yy + dy, xx + dx], order=1, mode="constant")
    # 2. paper grain: crayon only deposits on the raised grain
    grain = noise(rng, (h, w), 1.1 * K / 2) * 0.65 + noise(rng, (h, w), 3.0 * K / 2) * 0.55
    # 3. directional streaks (a crayon drags): stretch noise along the stroke direction
    if direction is not None:
        ang = direction
        streak = noise(rng, (h, w), (1.0 * K, 1.0 * K))
        sx, sy = abs(math.cos(ang)), abs(math.sin(ang))
        streak = gaussian_filter(rng.standard_normal((h, w)), (sy * 9 * K + 0.8 * K, sx * 9 * K + 0.8 * K))
        streak /= streak.std() + 1e-9
        grain = grain + 0.55 * streak
    # 4. waxy pressure variation along the whole mark
    press = 0.78 + 0.17 * noise(rng, (h, w), 40 * K / 2)
    edge = gaussian_filter(m, 3 * K / 2)
    a = edge * press * (1.0 + 0.30 * grain * strength)
    a = np.clip((a - 0.28) * 3.2, 0, 1)
    # pin-holes where the wax missed the paper
    holes = noise(rng, (h, w), 1.6 * K / 2) > 1.9
    a = np.where(holes, a * 0.35, a)
    return np.clip(a, 0, 1), edge

def stroke_mask(points, width, wobble_rng, jitter=7.0):
    """A hand-drawn stroke through points (design coords): uneven pressure + wobble."""
    pts = []
    for (x0, y0), (x1, y1) in zip(points[:-1], points[1:]):
        n = 80
        for i in range(n):
            t = i / n
            pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    pts.append(points[-1])
    arr = np.array(pts)
    # smooth wobble perpendicular-ish
    wob = gaussian_filter(wobble_rng.standard_normal((len(arr), 2)), (25, 0)) * jitter * 4.0
    arr = arr + wob
    img = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(img)
    pw = gaussian_filter(wobble_rng.standard_normal(len(arr)), 30)
    pw = 1 + 0.22 * pw / (pw.std() + 1e-9)
    for i in range(len(arr) - 1):
        w = max(width * 0.35, width * pw[i] * (0.72 + 0.28 * math.sin(math.pi * i / len(arr)) ** 0.5))  # lighter at both ends
        x0, y0 = arr[i] * K; x1, y1 = arr[i + 1] * K
        d.line([(x0, y0), (x1, y1)], fill=255, width=max(1, int(w * K)))
        r = w * K / 2
        d.ellipse([x1 - r, y1 - r, x1 + r, y1 + r], fill=255)
    return np.asarray(img, float) / 255

def text_mask(lines, boxw, top, line_h, font_size, rng):
    img = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, int(font_size * K))
    widest = max(d.textlength(ln, font=f) for ln in lines)
    fit = boxw * K / widest
    if fit < 1:
        f = ImageFont.truetype(FONT, int(font_size * K * fit))
    y = top
    for ln in lines:
        wlen = d.textlength(ln, font=f)
        x = (1024 * K - wlen) / 2
        # draw each letter a touch off-line, like quick handwriting
        cx = x
        for ch in ln:
            jy = rng.uniform(-3, 3) * K; rot = 0
            d.text((cx, y * K + jy), ch, font=f, fill=255, stroke_width=int(5.5 * K), stroke_fill=255)
            cx += d.textlength(ch, font=f)
        y += line_h
    return np.asarray(img, float) / 255

def compose(size_out, content_scale=1.0, seed=7):
    rng = np.random.default_rng(seed)
    base = blue_bg(S)
    # subtle paper vignette on the blue so it is not flat
    vig = noise(rng, (S, S), 120 * K / 2) * 3.0
    base = base + vig[..., None]
    # --- content in a design box, optionally shrunk toward the centre (maskable safe zone) ---
    def tf(x, y):  # design coords -> shrunk coords
        return 512 + (x - 512) * content_scale, 512 + (y - 512) * content_scale
    cs = content_scale
    # white M
    mm = m_letter(512, 95, 560, 760, 168)
    if cs != 1.0:
        mm = rescale(mm, cs)
    # soft shadow
    sh = gaussian_filter(np.roll(np.roll(mm, int(9 * K), 0), int(5 * K), 1), 14 * K / 2) * 0.28
    base = base * (1 - sh[..., None]) + np.array([5, 20, 70.0])[None, None, :] * sh[..., None]
    m_edge = gaussian_filter(mm, 0.7 * K)
    # slightly warm-white with faint grain, so it sits next to the crayon
    white = np.array([250, 250, 252.0])
    base = base * (1 - m_edge[..., None]) + white[None, None, :] * m_edge[..., None]

    layers = []
    # red crayon X: two long uneven strokes, the second drawn a little shorter, both overshooting the M
    s1 = stroke_mask([tf(150, 95), tf(520, 330), tf(880, 575)], 60 * cs, rng, 4.0 * cs)
    s2 = stroke_mask([tf(890, 100), tf(530, 340), tf(135, 580)], 58 * cs, rng, 4.0 * cs)
    # a second pass over each stroke, slightly offset: waxy build-up
    s1b = stroke_mask([tf(165, 110), tf(520, 340), tf(868, 565)], 40 * cs, rng, 5.0 * cs)
    s2b = stroke_mask([tf(875, 115), tf(528, 340), tf(150, 568)], 38 * cs, rng, 5.0 * cs)
    ang1, ang2 = math.atan2(575 - 95, 880 - 150), math.atan2(580 - 100, 135 - 890)
    for mk, ang in ((s1, ang1), (s2, ang2)):
        a, e = crayon_alpha(mk, rng, ang, 1.0, rough=0.9)
        layers.append((a, 1.0))
    for mk, ang in ((s1b, ang1), (s2b, ang2)):
        a, e = crayon_alpha(mk, rng, ang, 1.0)
        layers.append((a * 0.8, 0.85))
    # text, in the same crayon
    lines = ["School can’t", "reach this"]
    tm = text_mask(lines, 910, 628, 178, 230, rng)
    if cs != 1.0:
        tm = rescale(tm, cs)
    a_t, _ = crayon_alpha(tm, rng, None, 1.0, rough=0.45)
    layers.append((a_t, 1.0))
    for a, sh_ in layers:
        # wax tone: slightly lighter/darker red by noise
        tone = 1 + 0.10 * noise(rng, (S, S), 3 * K / 2)
        col = np.clip(RED[None, None, :] * tone[..., None], 0, 255)
        # a faint dark rim around the mark, like pressed wax
        base = base * (1 - a[..., None]) + col * a[..., None]
    out = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB").resize((size_out, size_out), Image.LANCZOS)
    return out

def rescale(mask, cs):
    img = Image.fromarray((mask * 255).astype(np.uint8)).resize((int(S * cs), int(S * cs)), Image.LANCZOS)
    out = Image.new("L", (S, S), 0)
    o = (S - int(S * cs)) // 2
    out.paste(img, (o, o))
    return np.asarray(out, float) / 255

if __name__ == "__main__":
    outdir = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(outdir, exist_ok=True)
    big = compose(1024)
    big.save(os.path.join(outdir, "icon-1024.png"))
    for name, sz in (("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-48.png", 48), ("icon-32.png", 32)):
        big.resize((sz, sz), Image.LANCZOS).save(os.path.join(outdir, name))
    mk = compose(512, content_scale=0.78)
    mk.save(os.path.join(outdir, "icon-maskable-512.png"))
    print("ok")
