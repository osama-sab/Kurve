"""ImageJ's Image › Transform › Rotate, Translate and Bin and Image › Adjust › Canvas Size on a 32-bit image (FIJI_SPEC F.4, its second
half): the reference for Kurve's ANA_KINDS.ijtrans, written again from ImageJ 1.54f's source (read as text; ImageJ itself is not run
here), NumPy's float32 wherever Java computes in float and Python's float where it computes in double, into fixtures/ij-transform.json.

  ij.process.FloatProcessor.rotate      about ((W − 1)/2, (H − 1)/2): NONE (the nearest pixel, (int)(xs + 0.5), inside
                                        −0.01 ≤ xs < W), BILINEAR (xs held within 0 and W − 1.001, the private getInterpolatedPixel with
                                        its NaN rule), BICUBIC (getBicubicInterpolatedPixel, Catmull–Rom a = 0.5, near the edges
                                        getBilinearInterpolatedPixel, outside the background); cos and sin of −angle/(180/π) correctly
                                        rounded (40-digit mpmath), as Java's Math.cos and Math.sin give them in practice
  ij.plugin.filter.Rotator.enlargeCanvas, ij.plugin.RoiRotator.rotate   the select-all rectangle's corners turned about (W/2, H/2) by
                                        −angle·π/180 (each corner's distance and atan2, its cos and sin, rounded to float), the bounds'
                                        width and height rounded, no smaller than the image; then Canvas Size, Center, zero
  ij.plugin.CanvasResizer               the nine positions, (wNew − wOld)/2 as Java's int division, the canvas filled with 0
  ij.process.ImageProcessor.translate   whole offsets or NONE: getPixel(x − (int)dx, y − (int)dy), 0 outside; else BILINEAR
                                        (getPixelInterpolated: 0 where x < 0, y < 0, x ≥ W − 1 or y ≥ H − 1) or BICUBIC
  ij.plugin.Binner                      AVERAGE (a float sum over the count), MEDIAN (its own: the largest half and one more set to 0,
                                        then the largest left), MIN, MAX, SUM (float); and Kurve's true median beside (decision 10)

Each case is a matrix as Kurve holds it, turned into ImageJ's image as ijImage does, and each result back with its new X and Y as
Kurve's kind works them out (the same arithmetic: X carried on at the matrix's spacing, a bin at the middle of its cells).

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_transform.py   (writes fixtures/ij-transform.json; needs mpmath beside NumPy)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import mpmath
import ij_process as P

mpmath.mp.dps = 40
F = np.float32
FMAX = float(np.finfo(np.float32).max)

def trig(r):                                    # cos and sin correctly rounded
    return float(mpmath.cos(mpmath.mpf(r))), float(mpmath.sin(mpmath.mpf(r)))

def bilin(px, W, x, y):                         # FloatProcessor's private getInterpolatedPixel
    xb = int(x); yb = int(y); xf = x - xb; yf = y - yb; o = yb * W + xb
    ll = float(px[o]); lr = float(px[o + 1]); ur = float(px[o + W + 1]); ul = float(px[o + W])
    if math.isnan(ul) and xf >= 0.5: ua = ur
    elif math.isnan(ur) and xf < 0.5: ua = ul
    else: ua = ul + xf * (ur - ul)
    if math.isnan(ll) and xf >= 0.5: la = lr
    elif math.isnan(lr) and xf < 0.5: la = ll
    else: la = ll + xf * (lr - ll)
    if math.isnan(la) and yf >= 0.5: return ua
    if math.isnan(ua) and yf < 0.5: return la
    return la + yf * (ua - la)

def cubic(x):
    a = 0.5
    if x < 0.0: x = -x
    z = 0.0
    if x < 1.0: z = x * x * (x * (-a + 2.0) + (a - 3.0)) + 1.0
    elif x < 2.0: z = -a * x * x * x + 5.0 * a * x * x - 8.0 * a * x + 4.0 * a
    return z

def bicubic(px, W, H, x0, y0, bg):
    u0 = math.floor(x0); v0 = math.floor(y0)
    if u0 <= 0 or u0 >= W - 2 or v0 <= 0 or v0 >= H - 2:
        if x0 >= -1 and x0 < W and y0 >= -1 and y0 < H:
            x = x0; y = y0
            if x < 0.0: x = 0.0
            if x >= W - 1.0: x = W - 1.001
            if y < 0.0: y = 0.0
            if y >= H - 1.0: y = H - 1.001
            return bilin(px, W, x, y)
        return bg
    q = 0.0
    for j in range(4):
        v = v0 - 1 + j; p = 0.0
        for i in range(4):
            u = u0 - 1 + i; p = p + float(px[v * W + u]) * cubic(x0 - u)
        q = q + p * cubic(y0 - v)
    return q

def rotate(px, W, H, angle, interp, bg):
    cX = (W - 1) / 2.0; cY = (H - 1) / 2.0
    ca, sa = trig(-angle / (180.0 / math.pi))
    t1 = cY * sa - cX * ca; t2 = -cX * sa - cY * ca
    out = [F(0)] * (W * H)
    for y in range(H):
        t3 = t1 - y * sa + cX; t4 = t2 + y * ca + cY
        for x in range(W):
            xs = x * ca + t3; ys = x * sa + t4
            if interp == "bicubic": q = F(bicubic(px, W, H, xs, ys, float(bg)))
            elif xs >= -0.01 and xs < W and ys >= -0.01 and ys < H:
                if interp == "bilinear":
                    if xs < 0.0: xs = 0.0
                    if xs >= W - 1.0: xs = W - 1.001
                    if ys < 0.0: ys = 0.0
                    if ys >= H - 1.0: ys = H - 1.001
                    q = F(bilin(px, W, xs, ys))
                else:
                    ix = int(xs + 0.5); iy = int(ys + 0.5)
                    if ix >= W: ix = W - 1
                    if iy >= H: iy = H - 1
                    q = px[W * iy + ix]
            else: q = F(bg)
            out[y * W + x] = q
    return out

def enlarge_size(W, H, angle):
    th = -angle * math.pi / 180.0; xc = W / 2.0; yc = H / 2.0; X = []; Y = []
    for (px, py) in ((0, 0), (W, 0), (W, H), (0, H)):
        dx = px - xc; dy = yc - py; rad = math.sqrt(dx * dx + dy * dy); a = math.atan2(dy, dx); c, s = trig(a + th)
        X.append(float(F(xc + rad * c))); Y.append(float(F(yc - rad * s)))
    return max(W, int(math.floor(max(X) - min(X) + 0.5))), max(H, int(math.floor(max(Y) - min(Y) + 0.5)))

def jdiv(a, b): return int(a / b)               # Java's int division, toward 0

def canvas_off(W, H, W2, H2, pos):
    xC = jdiv(W2 - W, 2); xR = W2 - W; yC = jdiv(H2 - H, 2); yB = H2 - H
    return {"tl": (0, 0), "tc": (xC, 0), "tr": (xR, 0), "cl": (0, yC), "c": (xC, yC), "cr": (xR, yC), "bl": (0, yB), "bc": (xC, yB), "br": (xR, yB)}[pos]

def canvas(px, W, H, W2, H2, xo, yo, bg):
    out = [F(bg)] * (W2 * H2)
    for y in range(H):
        Yy = y + yo
        if Yy < 0 or Yy >= H2: continue
        for x in range(W):
            Xx = x + xo
            if 0 <= Xx < W2: out[Yy * W2 + Xx] = px[y * W + x]
    return out

def translate(px, W, H, dx, dy, interp, bg):
    out = [F(0)] * (W * H)
    if (dx == int(dx) and dy == int(dy)) or interp == "none":
        ix = int(dx); iy = int(dy)
        for y in range(H):
            for x in range(W):
                sx = x - ix; sy = y - iy
                out[y * W + x] = px[sy * W + sx] if (0 <= sx < W and 0 <= sy < H) else F(bg)
        return out
    for y in range(H):
        for x in range(W):
            xs = x - dx; ys = y - dy
            if interp == "bicubic": out[y * W + x] = F(bicubic(px, W, H, xs, ys, float(bg)))
            else: out[y * W + x] = F(bg) if (xs < 0.0 or ys < 0.0 or xs >= W - 1 or ys >= H - 1) else F(bilin(px, W, xs, ys))
    return out

def binner(px, W, H, kx, ky, method):
    w = W // kx; h = H // ky; n = kx * ky; out = []
    for y in range(h):
        for x in range(w):
            buf = [px[(y * ky + y2) * W + x * kx + x2] for y2 in range(ky) for x2 in range(kx)]
            if method in ("average", "sum"):
                s = F(0)
                for q in buf: s = F(s + q)
                r = s if method == "sum" else F(s / F(n))
            elif method == "min":
                r = F(FMAX)
                for q in buf:
                    if q < r: r = q
            elif method == "max":
                r = F(-FMAX)
                for q in buf:
                    if q > r: r = q
            elif method == "median":
                buf = list(buf); half = n // 2
                for i in range(half + 1):
                    m = F(0); mj = 0
                    for j in range(n):
                        if buf[j] > m: m = buf[j]; mj = j
                    buf[mj] = F(0)
                r = F(-FMAX)
                for q in buf:
                    if q > r: r = q
            else:                                # Kurve's true median, the empty cells left out
                b = sorted(float(q) for q in buf if not math.isnan(q))
                if not b: r = F("nan")
                else:
                    m = len(b) // 2; r = F(b[m]) if len(b) % 2 else F((b[m - 1] + b[m]) / 2)
            out.append(r)
    return out, w, h

def run(case, p):
    W, H = case["nx"], case["ny"]; px, row, col = P.to_image(case)
    xs = case["xs"]; ys = case["ys"]; xr = xs[0] > xs[-1]; yr = ys[0] > ys[-1]
    xI = lambda q: xs[col(q)]; yI = lambda q: ys[row(q)]
    dX = (xI(W - 1) - xI(0)) / (W - 1) if W > 1 else 1.0          # one cell: ImageJ's pixel of 1, Y counted down its rows
    dY = (yI(H - 1) - yI(0)) / (H - 1) if H > 1 else -1.0
    def ext(xo, yo):
        return (lambda q: xI(q - xo) if 0 <= q - xo < W else xI(0) + (q - xo) * dX), (lambda q: yI(q - yo) if 0 <= q - yo < H else yI(0) + (q - yo) * dY)
    op = p["op"]; bg = float("nan") if p.get("empty") else 0.0; interp = p.get("interp", "none" if op == "translate" else "bilinear")
    with np.errstate(over="ignore", invalid="ignore"):
        if op == "rotate":
            w, h, xo, yo, src = W, H, 0, 0, px
            if p.get("enlarge"):
                w, h = enlarge_size(W, H, p["angle"]); xo, yo = canvas_off(W, H, w, h, "c"); src = canvas(px, W, H, w, h, xo, yo, bg)
            r = rotate(src, w, h, p["angle"], interp, bg); Xf, Yf = ext(xo, yo)
        elif op == "translate":
            w, h = W, H; r = translate(px, W, H, p["dx"], p["dy"], interp, bg); Xf, Yf = ext(0, 0)
        elif op == "bin":
            kx, ky = p["kx"], p["ky"]; r, w, h = binner(px, W, H, kx, ky, p["method"])
            Xf = lambda q: (xI(q * kx) + xI(q * kx + kx - 1)) / 2; Yf = lambda q: (yI(q * ky) + yI(q * ky + ky - 1)) / 2
        else:
            w, h = p["w"], p["h"]; xo, yo = canvas_off(W, H, w, h, p.get("pos", "c")); r = canvas(px, W, H, w, h, xo, yo, bg); Xf, Yf = ext(xo, yo)
    colo = lambda q: w - 1 - q if xr else q; rowo = lambda q: q if yr else h - 1 - q
    X = [None] * w; Y = [None] * h; z = [None] * (w * h)
    for q in range(w): X[colo(q)] = Xf(q)
    for q in range(h): Y[rowo(q)] = Yf(q)
    for py in range(h):
        for qx in range(w):
            v = float(r[py * w + qx])
            if math.isfinite(v) and abs(v) != FMAX: z[rowo(py) * w + colo(qx)] = v
    return {"nx": w, "ny": h, "xs": X, "ys": Y, "z": z}

def main():
    rng = np.random.default_rng(20261222)
    cases = []
    def add(name, nx, ny, z, ops, xs=None, ys=None):
        cases.append({"name": name, "nx": nx, "ny": ny, "xs": xs or [0.25 * i - 1.5 for i in range(nx)], "ys": ys or [0.5 * i + 3.0 for i in range(ny)], "z": z, "ops": ops})
    rots = [{"op": "rotate", "angle": a, "interp": i, **e} for (a, i, e) in ((15, "bilinear", {}), (15, "none", {}), (15, "bicubic", {}), (37.5, "bicubic", {"enlarge": True}),
            (-60, "none", {"enlarge": True}), (90, "bilinear", {"enlarge": True}), (180, "none", {}), (0.1, "bilinear", {}), (400, "bicubic", {}),
            (-123.4, "bilinear", {"enlarge": True, "empty": True}), (33.3, "bicubic", {"empty": True}), (-7.7, "none", {"empty": True}))]
    trans = [{"op": "translate", "dx": dx, "dy": dy, "interp": i, **e} for (dx, dy, i, e) in ((3, -2, "none", {}), (1.5, 0.25, "bilinear", {}), (-2.7, 3.3, "bicubic", {}),
             (-2.7, 3.3, "none", {}), (0.5, 0, "bilinear", {"empty": True}), (40, 0, "none", {}), (-0.25, -0.75, "bicubic", {"empty": True}))]
    bins = [{"op": "bin", "kx": kx, "ky": ky, "method": m} for (kx, ky, m) in ((2, 2, "average"), (2, 2, "median"), (2, 2, "min"), (2, 2, "max"), (2, 2, "sum"), (2, 2, "median2"),
            (3, 3, "average"), (3, 3, "median"), (3, 3, "median2"), (4, 1, "sum"), (1, 5, "max"), (23, 17, "average"), (5, 4, "median"))]
    cans = [{"op": "canvas", "w": w, "h": h, "pos": pos, **e} for (w, h, pos, e) in ((30, 20, "c", {}), (30, 20, "tl", {}), (30, 20, "br", {}), (10, 8, "c", {}), (23, 17, "tr", {}),
            (31, 18, "cl", {"empty": True}), (12, 25, "bc", {}), (24, 9, "tc", {"empty": True}))]
    # 1. a field with offsets, values below zero, a zero and empty cells
    nx, ny = 23, 17
    z = [round(float(math.sin(i * 0.37) * 2 + math.cos(i * 0.11) + rng.normal(0, 0.4)), 6) for i in range(nx * ny)]
    for k in (5 * nx + 7, 16 * nx + 20, 16 * nx + 21, 9 * nx + 11): z[k] = None
    z[3 * nx + 3] = 0.0
    add("field with gaps", nx, ny, z, rots + trans + bins + cans)
    # 2. the same values on falling X and Y
    add("falling axes", nx, ny, z, [{"op": "rotate", "angle": 30, "interp": "bilinear"}, {"op": "rotate", "angle": 30, "interp": "bicubic", "enlarge": True}, {"op": "translate", "dx": 2, "dy": 1},
        {"op": "translate", "dx": 1.25, "dy": -0.5, "interp": "bilinear"}, {"op": "bin", "kx": 2, "ky": 3, "method": "average"}, {"op": "canvas", "w": 30, "h": 20, "pos": "bc"}, {"op": "canvas", "w": 25, "h": 21, "pos": "tr"}],
        xs=[0.25 * (nx - 1 - i) - 1.5 for i in range(nx)], ys=[0.5 * (ny - 1 - i) + 3.0 for i in range(ny)])
    # 3. a confocal scan of counts, whole numbers with ties
    nx, ny = 32, 28
    lam = np.full((ny, nx), 3.0)
    for (cx, cy, a) in ((8, 7, 60), (20, 15, 90), (25, 22, 40), (9, 21, 25)):
        yy, xx = np.mgrid[0:ny, 0:nx]; lam += a * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 4.5)
    zc = [float(v) for v in rng.poisson(lam).ravel()]
    add("photon counts", nx, ny, zc, [{"op": "rotate", "angle": 45, "interp": "bicubic", "enlarge": True}, {"op": "rotate", "angle": -20, "interp": "none"}, {"op": "bin", "kx": 4, "ky": 4, "method": "median"},
        {"op": "bin", "kx": 2, "ky": 2, "method": "median"}, {"op": "bin", "kx": 3, "ky": 3, "method": "median2"}, {"op": "bin", "kx": 4, "ky": 4, "method": "sum"}, {"op": "translate", "dx": -3, "dy": 5}])
    # 4. small and odd shapes
    add("2 × 2", 2, 2, [1.0, 2.0, 3.0, 4.0], [{"op": "rotate", "angle": 45, "interp": "bilinear"}, {"op": "rotate", "angle": 45, "interp": "bicubic", "enlarge": True}, {"op": "bin", "kx": 2, "ky": 2, "method": "median"}, {"op": "canvas", "w": 5, "h": 4, "pos": "c"}])
    add("3 × 5", 3, 5, [float(i * i % 7) for i in range(15)], [{"op": "rotate", "angle": 12, "interp": "bicubic"}, {"op": "translate", "dx": 0.5, "dy": 0.5, "interp": "bicubic"}, {"op": "bin", "kx": 3, "ky": 2, "method": "average"}])
    add("one column", 1, 5, [3.0, 1.0, 4.0, None, 5.0], [{"op": "rotate", "angle": 90, "interp": "none", "enlarge": True}, {"op": "translate", "dx": 0, "dy": 2}, {"op": "canvas", "w": 3, "h": 7, "pos": "cr"}, {"op": "bin", "kx": 1, "ky": 2, "method": "max"}])
    for c in cases: c["want"] = [run(c, p) for p in c["ops"]]
    # outside ImageJ: SciPy's ndimage.rotate and shift (order 1) on a smooth field with no empty cell, compared where the point each cell
    # takes its value from lies a cell inside the edges (ImageJ's edge rules are its own), and block means against NumPy's
    from scipy import ndimage
    nx, ny = 31, 27; yy, xx = np.mgrid[0:ny, 0:nx]
    img = (np.sin(xx * 0.31) * np.cos(yy * 0.23) * 50 + xx * 1.5 - yy + 100).astype(np.float32)
    fcase = {"name": "smooth field", "nx": nx, "ny": ny, "xs": [float(i) for i in range(nx)], "ys": [float(i) for i in range(ny)],
             "z": [float(img[ny - 1 - r, c]) for r in range(ny) for c in range(nx)]}          # Kurve's rows by rising Y: ImageJ's top row last
    sp = []
    def inside(xs, ys): return 1 <= xs <= nx - 2 and 1 <= ys <= ny - 2
    for a in (15.0, -37.5, 120.0):
        ref = ndimage.rotate(img.astype(np.float64), -a, reshape=False, order=1, mode="constant", cval=0.0)
        ca, sa = math.cos(-a * math.pi / 180), math.sin(-a * math.pi / 180); cX, cY = (nx - 1) / 2, (ny - 1) / 2
        cells = []
        for y in range(ny):
            for x in range(nx):
                xs = (x - cX) * ca - (y - cY) * sa + cX; ys = (x - cX) * sa + (y - cY) * ca + cY
                if inside(xs, ys): cells.append([(ny - 1 - y) * nx + x, float(ref[y, x])])
        sp.append({"name": f"rotate {a}", "p": {"op": "rotate", "angle": a, "interp": "bilinear"}, "cells": cells})
    for dx, dy in ((2.3, -1.6), (-0.5, 0.75)):
        ref = ndimage.shift(img.astype(np.float64), (dy, dx), order=1, mode="constant", cval=0.0); cells = []
        for y in range(ny):
            for x in range(nx):
                if inside(x - dx, y - dy): cells.append([(ny - 1 - y) * nx + x, float(ref[y, x])])
        sp.append({"name": f"translate {dx}, {dy}", "p": {"op": "translate", "dx": dx, "dy": dy, "interp": "bilinear"}, "cells": cells})
    for kx, ky in ((2, 3), (5, 5)):
        w, h = nx // kx, ny // ky; blk = img[:h * ky, :w * kx].astype(np.float64).reshape(h, ky, w, kx).mean(axis=(1, 3)); cells = []
        for y in range(h):
            for x in range(w): cells.append([(h - 1 - y) * w + x, float(blk[y, x])])
        sp.append({"name": f"bin {kx} × {ky}", "p": {"op": "bin", "kx": kx, "ky": ky, "method": "average"}, "cells": cells})
    out = {"about": "ImageJ 1.54f's Image › Transform › Rotate, Translate, Bin and Canvas Size on 32-bit images, written again from its source (tools/ref/ij_transform.py)", "cases": cases,
           "scipy": {"case": fcase, "ops": sp}}
    path = os.path.join(here, "fixtures", "ij-transform.json")
    with open(path, "w") as fh: json.dump(out, fh, separators=(",", ":"))
    print(f"wrote {path}: {len(cases)} images, {sum(len(c['ops']) for c in cases)} operations")

if __name__ == "__main__": main()
