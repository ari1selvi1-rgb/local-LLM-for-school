#!/usr/bin/env python3
"""Asai Labs logo + app icons (v0.8.0 visual refresh). Text is converted to vector outlines (Inter, OFL), so the SVG/PNG
files look the same on every device, with no font needed.
usage: python3 make_asai_logo.py APP_ICONS_DIR BRAND_DIR
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.recordingPen import DecomposingRecordingPen, replayRecording
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image
import io, os

FONT = "/usr/share/fonts/truetype/sand-box/google/Inter/Inter-VariableFont_opsz,wght.ttf"
BG, BLUE = "#161920", "#2962FF"
ICONS, BRAND = sys.argv[1], sys.argv[2]

def face(weight):
    f = TTFont(FONT)
    axes = {a.axisTag: a for a in f["fvar"].axes}
    loc = {"wght": weight}
    if "opsz" in axes: loc["opsz"] = min(max(32, axes["opsz"].minValue), axes["opsz"].maxValue)
    return instancer.instantiateVariableFont(f, loc)

BOLD, SEMI = face(800), face(650)

def text_paths(font, text, size, tracking_em=0.0, square_dot=True):
    """-> (list of path strings in px, width). y grows downward; baseline at y=0."""
    upm = font["head"].unitsPerEm
    s = size / upm
    gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
    paths, x = [], 0.0
    for ch in text:
        g = cmap[ord(ch)]
        if square_dot and ch == "i":
            # rectangular dot: keep the stem (below the dot), replace the round dot by a square of the stem's width
            bp = BoundsPen(gs); gs[g].draw(bp)
            x0, y0, x1, y1 = bp.bounds
            rp = DecomposingRecordingPen(gs); gs[g].draw(rp)
            # split contours; the dot is the contour whose lowest point is above the x-height
            contours, cur = [], []
            for op, args in rp.value:
                cur.append((op, args))
                if op in ("closePath", "endPath"): contours.append(cur); cur = []
            stem, dot = None, None
            for c in contours:
                ys = [p[1] for _, a in c for p in a if isinstance(p, tuple)]
                if min(ys) > font["OS/2"].sxHeight * 1.05: dot = c
                else: stem = c
            if stem and dot:
                sb = BoundsPen(gs)
                class P:
                    def __init__(s2): s2.b = BoundsPen(gs)
                # stem bounds
                xs = [p[0] for _, a in stem for p in a if isinstance(p, tuple)]
                ys2 = [p[1] for _, a in stem for p in a if isinstance(p, tuple)]
                sx0, sx1, stop = min(xs), max(xs), max(ys2)
                dxs = [p[0] for _, a in dot for p in a if isinstance(p, tuple)]
                dys = [p[1] for _, a in dot for p in a if isinstance(p, tuple)]
                w = sx1 - sx0
                cx = (min(dxs) + max(dxs)) / 2
                bottom = min(dys)
                sp = SVGPathPen(gs); replayRecording(stem, TransformPen(sp, (s, 0, 0, -s, x, 0))); paths.append(sp.getCommands())
                X0, X1 = x + (cx - w / 2) * s, x + (cx + w / 2) * s
                Y0, Y1 = -bottom * s, -(bottom + w) * s
                paths.append(f"M{X0:.2f} {Y0:.2f}H{X1:.2f}V{Y1:.2f}H{X0:.2f}Z")
                x += hmtx[g][0] * s + tracking_em * size
                continue
        sp = SVGPathPen(gs)
        gs[g].draw(TransformPen(sp, (s, 0, 0, -s, x, 0)))
        paths.append(sp.getCommands())
        x += hmtx[g][0] * s + tracking_em * size
    return paths, x - tracking_em * size

def caps_height(font, size): return font["OS/2"].sCapHeight * size / font["head"].unitsPerEm

def text_el(font, text, size, cx, baseline, tracking=0.0, square_dot=True, fill=BLUE):
    paths, w = text_paths(font, text, size, tracking, square_dot)
    tx = cx - w / 2
    return f'<g fill="{fill}" transform="translate({tx:.2f} {baseline:.2f})">' + "".join(f'<path d="{d}"/>' for d in paths) + "</g>", w

def svg(body, size=1024):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<rect width="{size}" height="{size}" fill="{BG}"/>{body}</svg>\n')

def lockup(scale=1.0, sub=True):
    """Full lockup centred on 1024. scale < 1 shrinks it into the maskable safe zone."""
    S = 1024
    size = 190 * scale
    cap = caps_height(BOLD, size)
    sub_size = 33 * scale
    gap1, gap2 = 46 * scale, 20 * scale
    subcap = caps_height(SEMI, sub_size)
    total = cap + (gap1 + subcap + gap2 + subcap if sub else 0)
    top = (S - total) / 2
    parts = []
    e, w = text_el(BOLD, "Asai Labs", size, S / 2, top + cap, -0.03)
    parts.append(e)
    if sub:
        b1 = top + cap + gap1 + subcap
        parts.append(text_el(SEMI, "GENEVA — SWITZERLAND — AI COMPANY", sub_size, S / 2, b1, 0.16, False)[0])
        parts.append(text_el(SEMI, "EST. 2026", sub_size, S / 2, b1 + gap2 + subcap, 0.22, False)[0])
    return "".join(parts), w

def wordmark_icon(scale=1.0):
    """Compact icon: 'Asai' over 'Labs', filling the square."""
    S = 1024
    size = 330 * scale
    cap = caps_height(BOLD, size)
    gap = 70 * scale
    top = (S - (2 * cap + gap)) / 2
    a = text_el(BOLD, "Asai", size, S / 2, top + cap, -0.03)[0]
    b = text_el(BOLD, "Labs", size, S / 2, top + 2 * cap + gap, -0.03)[0]
    return a + b

JOBS = []
def png(svg_text, px, out):
    JOBS.append((svg_text, px, os.path.abspath(out)))

def render_all():
    import json, subprocess
    json.dump(JOBS, open("/tmp/asai-png-jobs.json", "w"))
    subprocess.run(["node", os.path.join(os.path.join(os.path.dirname(os.path.abspath(__file__)), "render-asai-logo.mjs"))], check=True)
    for _, _, out in JOBS:
        Image.open(out).convert("RGB").save(out, optimize=True)

full, w = lockup()
open(f"{BRAND}/asai-logo.svg", "w").write(svg(full))
open(f"{BRAND}/asai-icon.svg", "w").write(svg(wordmark_icon()))
open(f"{ICONS}/asai-logo.svg", "w").write(svg(full))
lock512, _ = lockup(1.0)
png(svg(lock512), 512, f"{ICONS}/icon-512.png")
png(svg(lockup(0.78)[0]), 512, f"{ICONS}/icon-maskable-512.png")   # lockup inside the maskable safe zone (centre 80%)
png(svg(wordmark_icon()), 192, f"{ICONS}/icon-192.png")
png(svg(wordmark_icon()), 180, f"{ICONS}/apple-touch-icon.png")
png(svg(wordmark_icon()), 48, f"{ICONS}/favicon-48.png")
png(svg(full), 1024, f"{BRAND}/asai-logo-1024.png")
png(svg(wordmark_icon()), 512, f"{BRAND}/asai-icon-512.png")
print("wordmark width at 190px:", round(w), "of 1024")
render_all()
