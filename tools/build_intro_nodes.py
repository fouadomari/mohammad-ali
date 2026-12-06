"""
Offline build for the flag -> portrait -> logo node-network intro.

Reads   assets/src/portrait.jpg, assets/src/logo.png
Writes  assets/intro/intro-nodes.js       (base64-packed typed arrays, portrait + logo)
        assets/intro/portrait-reveal.webp (crop with the subject outline baked into alpha)
        assets/intro/portrait-framed.webp (same crop, background kept, for the framed intro)
        assets/intro/logo-reveal.webp     (council logo, white background removed)

Run:    python tools/build_intro_nodes.py [--preview out.png]

Nothing here runs in the browser: the page only ever downloads the outputs.

The photo has a room behind him (pillars, lamps, chairs), so a colour flood-fill alone
cannot find the outline. Instead a hand-traced outline polygon (OUTLINE, many points, never
straight cuts through cheeks or ears) gives a prior, and a small two-model colour classifier
refines every pixel within REFINE px of that outline, so the edge follows the real hair,
ears and shoulders.
"""
import argparse
import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "src" / "portrait.jpg"
LOGO_SRC = ROOT / "assets" / "src" / "logo.png"
OUT_DIR = ROOT / "assets" / "intro"

# --- tuning (source-image pixels) ---------------------------------------------------------
CROP = (118, 60, 818, 935)      # head + torso to the waist, 4:5 (x0, y0, x1, y1)
OUT_W = 760                     # reveal image + node coordinate space width
N_POINTS = 3300
N_COLORS = 20
LOGO_CROP = (375, 85, 1078, 650)      # emblem inside logo.png (source pixels)
LOGO_OUT_W = 640
LOGO_BOOK_BOX = (125, 212, 532, 342)  # open book, in output pixels (kept opaque)
LOGO_POINTS = 900
LOGO_COLORS = 8
SEED = 7

# Subject outline, clockwise from the top of the hair (source pixels).
OUTLINE = [
    (415, 97), (450, 100), (485, 112), (510, 135), (524, 165), (530, 200), (532, 225),
    (538, 240), (536, 270), (530, 292), (522, 305),                                 # right ear
    (518, 330), (516, 348), (540, 358), (580, 378), (630, 402), (680, 425), (722, 445),
    (748, 468), (762, 505), (772, 560), (782, 630), (792, 700), (798, 780), (800, 860),
    (800, 935),
    (130, 935), (130, 860), (133, 790), (140, 720), (150, 640), (163, 570), (180, 500),
    (198, 458), (235, 438), (285, 422), (330, 408), (352, 396), (350, 378), (335, 350),
    (322, 320), (312, 300), (305, 280), (303, 255), (305, 230),                     # left ear
    (308, 205), (306, 180), (312, 150), (330, 125), (355, 108), (385, 99),
]
REFINE = 10                      # px either side of the outline the colour model may move it
FACE = (420, 262, 95, 118)      # cx, cy, rx, ry of the face ellipse (boosted)
FACE_BOOST = 4.0
OUTLINE_BOOST = 2.2              # extra density along the outline (shoulders read)
HEAD_FOCUS = (420, 255)          # stagger origin: the face lands first
# --------------------------------------------------------------------------------------------


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def outline_mask(h, w, scale):
    """Rasterise OUTLINE into OUTPUT pixel space at 4x then downsample (anti-aliased)."""
    ss = 4
    im = Image.new("L", (w * ss, h * ss), 0)
    pts = [((x - CROP[0]) * scale * ss, (y - CROP[1]) * scale * ss) for x, y in OUTLINE]
    ImageDraw.Draw(im).polygon(pts, fill=255)
    return np.asarray(im.resize((w, h), Image.LANCZOS), dtype=np.float64) / 255.0


def kmeans(x, k, rng, iters=30):
    centers = x[rng.choice(len(x), k, replace=False)].copy()
    for _ in range(iters):
        d = ((x[:, None, :] - centers[None, :, :]) ** 2).sum(-1)
        lab = d.argmin(1)
        for j in range(k):
            m = lab == j
            centers[j] = x[m].mean(0) if m.any() else x[rng.integers(len(x))]
    d = ((x[:, None, :] - centers[None, :, :]) ** 2).sum(-1)
    return centers, d.argmin(1)


def segment(rgb, prior, rng):
    """Refine the polygon prior with colour models of subject vs. surrounding room."""
    h, w = prior.shape
    inside = prior > 0.5
    core = ndi.binary_erosion(inside, iterations=REFINE + 6)
    ring = ndi.binary_dilation(inside, iterations=REFINE + 26) & ~ndi.binary_dilation(inside, iterations=REFINE + 4)
    band = ndi.binary_dilation(inside, iterations=REFINE) & ~ndi.binary_erosion(inside, iterations=REFINE)
    # Only the top/sides compete with the room; the bottom edge is the frame edge.
    rows = np.arange(h)[:, None]
    band &= rows < h - 6

    def feats(m):
        y, x = np.nonzero(m)
        f = np.column_stack([rgb[y, x], (x / w)[:, None] * 0.25, (y / h)[:, None] * 0.25])
        return f

    fg_f, bg_f = feats(core), feats(ring)
    sel = lambda f, n: f[rng.choice(len(f), min(n, len(f)), replace=False)]
    fg_c, _ = kmeans(sel(fg_f, 6000), 10, rng)
    bg_c, _ = kmeans(sel(bg_f, 6000), 14, rng)
    by, bx = np.nonzero(band)
    bf = np.column_stack([rgb[by, bx], (bx / w)[:, None] * 0.25, (by / h)[:, None] * 0.25])
    dfg = ((bf[:, None, :] - fg_c[None]) ** 2).sum(-1).min(1)
    dbg = ((bf[:, None, :] - bg_c[None]) ** 2).sum(-1).min(1)
    # Bias toward the traced outline: colour must clearly disagree to move the edge.
    dist_in = ndi.distance_transform_edt(inside)[by, bx] - ndi.distance_transform_edt(~inside)[by, bx]
    bias = np.clip(dist_in / REFINE, -1, 1) * 0.012
    vote = (dbg - dfg + bias) > 0
    fg = inside.copy()
    fg[by, bx] = vote
    # a round opening removes spikes (rail, chair edges) and small blobs the vote let through
    yy, xx = np.mgrid[-4:5, -4:5]
    disk = (xx * xx + yy * yy) <= 16
    fg = ndi.binary_opening(fg, structure=disk)
    fg = ndi.binary_closing(fg, structure=disk)
    fg = ndi.binary_fill_holes(fg)
    lab, n = ndi.label(fg)
    fg = lab == (1 + np.argmax(ndi.sum(fg, lab, range(1, n + 1))))
    # never stray beyond the refine band of the traced outline
    fg &= ndi.binary_dilation(inside, iterations=REFINE // 2)   # may grow only a little
    fg |= ndi.binary_erosion(inside, iterations=REFINE)
    return ndi.binary_erosion(fg, iterations=1)


def bust_fade(h, w):
    """Soft bust vignette: the torso tapers out toward the bottom corners and fades along the
    bottom, so the cut-out has no straight crop lines at the sides or the bottom."""
    y = (np.arange(h, dtype=np.float64)[:, None] + 0.5) / h
    x = (np.arange(w, dtype=np.float64)[None, :] + 0.5) / w
    e = ((x - 0.5) / 0.53) ** 2 + ((y - 0.40) / 0.66) ** 2
    shape = 1.0 - smoothstep(0.80, 1.0, e)
    bottom = 1.0 - smoothstep(0.86, 0.995, y)
    return np.clip(shape * bottom, 0, 1)


def sobel(lum):
    p = np.pad(lum, 1, mode="edge")
    gx = (p[:-2, 2:] + 2 * p[1:-1, 2:] + p[2:, 2:]) - (p[:-2, :-2] + 2 * p[1:-1, :-2] + p[2:, :-2])
    gy = (p[2:, :-2] + 2 * p[2:, 1:-1] + p[2:, 2:]) - (p[:-2, :-2] + 2 * p[:-2, 1:-1] + p[:-2, 2:])
    g = np.hypot(gx, gy)
    return g / (np.percentile(g, 99.5) + 1e-6)


def b64(arr):
    return base64.b64encode(np.ascontiguousarray(arr).tobytes()).decode("ascii")


def build_logo(rng):
    """Council logo: remove every white area (background, inside the crescent, calligraphy
    counters, anti-aliased fringes) while keeping the cream book pages; export an alpha WebP
    and sample node positions + an 8-colour palette for the logo act."""
    im = Image.open(LOGO_SRC).convert("RGB").crop(LOGO_CROP)
    im = im.resize((LOGO_OUT_W, round(im.height * LOGO_OUT_W / im.width)), Image.LANCZOS)
    a = np.asarray(im, dtype=np.float64) / 255.0
    h, w = a.shape[:2]
    mn, mx = a.min(-1), a.max(-1)

    alpha = np.clip((1 - mn) / 0.42, 0, 1)

    white = (mn > 0.86) & ((mx - mn) < 0.12)
    lab, _ = ndi.label(white)
    border = np.zeros_like(white)
    border[0, :] = border[-1, :] = border[:, 0] = border[:, -1] = True
    ids = np.unique(lab[border & white])
    bg = np.isin(lab, ids[ids > 0])
    pure = mn > 0.955
    pl, pn = ndi.label(pure)
    sizes = ndi.sum(pure, pl, range(1, pn + 1))
    big = ndi.binary_dilation(np.isin(pl, 1 + np.where(sizes > 60)[0]), iterations=1) & white
    Y, X = np.mgrid[0:h, 0:w]
    bx0, by0, bx1, by1 = LOGO_BOOK_BOX
    box = (X >= bx0) & (X <= bx1) & (Y >= by0) & (Y <= by1)
    book = ndi.binary_opening(box & ~(bg | big), iterations=2)
    blab, bn = ndi.label(book)
    book = ndi.binary_fill_holes(blab == (1 + np.argmax(ndi.sum(book, blab, range(1, bn + 1)))))
    alpha = np.where(book, 1.0, alpha)

    aa = np.maximum(alpha, 1e-3)[..., None]
    col = np.where(book[..., None], a, np.clip((a - (1 - aa)) / aa, 0, 1))
    alpha = np.clip(ndi.gaussian_filter(alpha, 0.5), 0, 1)

    rgba = np.dstack([(col * 255).round().astype(np.uint8), (alpha * 255).astype(np.uint8)])
    Image.fromarray(rgba, "RGBA").save(OUT_DIR / "logo-reveal.webp", "WEBP",
                                       quality=82, alpha_quality=70, method=6)
    a = col
    mn, mx = a.min(-1), a.max(-1)
    lum = a @ np.array([0.2126, 0.7152, 0.0722])
    sat = (mx - mn) / (mx + 1e-6)
    grad = np.clip(sobel(lum), 0, 1)
    prob = (alpha > 0.6) * (0.5 + sat + 0.8 * grad)
    prob = prob.ravel() / prob.sum()
    idx = rng.choice(prob.size, LOGO_POINTS, replace=False, p=prob)
    py, px = np.divmod(idx, w)
    fx = px + rng.random(LOGO_POINTS)
    fy = py + rng.random(LOGO_POINTS)
    centers, labels = kmeans(a[py, px], LOGO_COLORS, rng)
    pq = 255.0 / max(w, h)
    pos = np.empty(LOGO_POINTS * 2, dtype=np.uint8)
    pos[0::2] = np.clip(np.round(fx * pq), 0, 255)
    pos[1::2] = np.clip(np.round(fy * pq), 0, 255)
    palette = ["#%02x%02x%02x" % tuple(int(round(c * 255)) for c in col) for col in centers]
    return {"w": w, "h": h, "n": LOGO_POINTS, "pq": round(pq, 6), "palette": palette,
            "pos": b64(pos), "pal": b64(labels.astype(np.uint8))}



def write_framed(img):
    """Full photo (background kept) for the framed intro portrait: same crop/size as the
    reveal image so it lines up with the node data; a soft vignette and a darker foot
    blend it into the green backdrop like the hero portrait."""
    rgb = np.asarray(img, dtype=np.float64) / 255.0
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    u, v = (xx + 0.5) / w - 0.5, (yy + 0.5) / h - 0.45
    d = np.sqrt((u / 0.62) ** 2 + (v / 0.70) ** 2)
    vig = 1.0 - 0.28 * np.clip((d - 0.55) / 0.45, 0, 1) ** 1.6
    foot = np.clip(((yy + 0.5) / h - 0.62) / 0.38, 0, 1)
    tint = np.array([6, 21, 16]) / 255.0                       # --navy-950 (deep green)
    out = rgb * vig[..., None]
    out = out * (1 - 0.45 * foot[..., None]) + tint * (0.45 * foot[..., None])
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(
        OUT_DIR / "portrait-framed.webp", "WEBP", quality=84, method=6)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", help="also write a PNG of the sampled nodes")
    ap.add_argument("--matte", help="also write the reveal image composited on navy")
    args = ap.parse_args()
    rng = np.random.default_rng(SEED)

    src = Image.open(SRC).convert("RGB")
    crop = src.crop(CROP)
    scale = OUT_W / crop.width
    out_h = round(crop.height * scale)
    img = crop.resize((OUT_W, out_h), Image.LANCZOS)
    write_framed(img)
    rgb = np.asarray(img, dtype=np.float64) / 255.0
    h, w = rgb.shape[:2]
    xs = CROP[0] + (np.arange(w) + 0.5) / scale
    ys = CROP[1] + (np.arange(h) + 0.5) / scale

    lum = rgb @ np.array([0.2126, 0.7152, 0.0722])
    grad = np.clip(sobel(lum), 0, 1)
    poly = outline_mask(h, w, scale)
    fg = segment(rgb, poly, rng)
    prior = np.clip(ndi.gaussian_filter(fg.astype(np.float64), 3.0), 0, 1) * bust_fade(h, w)

    fx, fy, frx, fry = FACE
    face = ((xs[None, :] - fx) / frx) ** 2 + ((ys[:, None] - fy) / fry) ** 2
    face_w = 1.0 + (FACE_BOOST - 1.0) * (1.0 - smoothstep(0.75, 1.15, face))

    bright = np.minimum(0.16 + lum ** 1.3, 0.55)
    outline = 1.0 + OUTLINE_BOOST * smoothstep(0.0, 1.0, 4.0 * prior * (1.0 - prior))
    prob = prior * bright * (0.35 + 1.8 * grad) * face_w * outline
    prob = prob.ravel() / prob.sum()
    idx = rng.choice(prob.size, N_POINTS, replace=False, p=prob)
    py, px = np.divmod(idx, w)
    fxp = px + rng.random(N_POINTS)
    fyp = py + rng.random(N_POINTS)

    cols = rgb[py, px]
    centers, labels = kmeans(cols, N_COLORS, rng)
    order = np.argsort(centers @ np.array([0.2126, 0.7152, 0.0722]))
    remap = np.empty_like(order)
    remap[order] = np.arange(N_COLORS)
    centers = centers[order]
    labels = remap[labels]

    o = np.lexsort((fxp, fyp))
    fxp, fyp, labels = fxp[o], fyp[o], labels[o]
    node_lum = lum[py[o], px[o]]

    pos = np.empty(N_POINTS * 2, dtype="<i2")
    pos[0::2] = np.round(fxp * 8)
    pos[1::2] = np.round(fyp * 8)
    pal = labels.astype(np.uint8)
    lu = np.round(np.clip(node_lum, 0, 1) * 255).astype(np.uint8)

    head = [round((HEAD_FOCUS[0] - CROP[0]) * scale, 1), round((HEAD_FOCUS[1] - CROP[1]) * scale, 1)]
    palette = ["#%02x%02x%02x" % tuple(int(round(c * 255)) for c in col) for col in centers]
    data = {"w": w, "h": h, "n": N_POINTS, "q": 8, "head": head, "palette": palette,
            "pos": b64(pos), "pal": b64(pal), "lum": b64(lu)}
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if LOGO_SRC.exists():
        data["logo"] = build_logo(rng)
    js = "/* generated by tools/build_intro_nodes.py, do not edit */\nwindow.__INTRO_NODES__=" + json.dumps(data, separators=(",", ":")) + ";\n"
    (OUT_DIR / "intro-nodes.js").write_text(js, encoding="ascii")

    alpha = np.clip(ndi.gaussian_filter(fg.astype(np.float64), 1.6), 0, 1)
    alpha *= bust_fade(h, w)   # soft bust shape: no straight cut at the bottom or the sides
    alpha8 = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.asarray(img), alpha8]), "RGBA").save(
        OUT_DIR / "portrait-reveal.webp", "WEBP", quality=78, alpha_quality=60, method=6)

    print(f"nodes   {N_POINTS}  ->  intro-nodes.js  {len(js) / 1024:.1f} KB")
    if "logo" in data:
        print(f"logo    {LOGO_POINTS}  ->  logo-reveal.webp  {(OUT_DIR / 'logo-reveal.webp').stat().st_size / 1024:.1f} KB")
    print(f"reveal  {w}x{h}  ->  portrait-reveal.webp  {(OUT_DIR / 'portrait-reveal.webp').stat().st_size / 1024:.1f} KB")

    if args.preview:
        prev = np.zeros((h, w, 3))
        prev[:, :, :] = prior[:, :, None] * 0.18
        yy, xx = fyp.astype(int).clip(0, h - 2), fxp.astype(int).clip(0, w - 2)
        for dy in (0, 1):
            for dx in (0, 1):
                prev[yy + dy, xx + dx] = 0.35 + 0.65 * centers[labels] / max(centers.max(), 1e-6)
        Image.fromarray((prev * 255).astype(np.uint8)).save(args.preview)
    if args.matte:
        navy = np.array([9, 21, 38], dtype=np.float64)
        a = alpha[..., None]
        comp = np.asarray(img, dtype=np.float64) * a + navy * (1 - a)
        Image.fromarray(comp.astype(np.uint8)).save(args.matte)


if __name__ == "__main__":
    main()
