"""ImageJ 1.54f's Wand, its profile along a segmented or freehand line, those lines' lengths and the Angle tool (FIJI_SPEC F.6), written
again from the source in Python as a reference for Kurve's ijWandSel, ijBentProfile, ijLineLen and ijAngleAt:

  ij/gui/Wand.java (autoOutline with a tolerance or a threshold, in the modes Legacy, 4-connected and 8-connected; traceEdge; isLine;
  the hole or neighbour traced first passed over by java.awt.Polygon.contains), ij/gui/ProfilePlot.java (getIrregularProfile, steps of
  0.01 pixel, a sample a pixel from the last, counted from the image's first pixel) with ImageProcessor.getInterpolatedValue
  (ij_transform's), ij/gui/PolygonRoi.java (its float coordinates less their least, getLength, getFloatSmoothedLineLength,
  getAngleAsString with the image's calibration).

Outside ImageJ: the cells inside a 4- or 8-connected outline against scipy.ndimage.label and binary_fill_holes, and a profile's values
against scipy.ndimage.map_coordinates at the samples' places. The pixels' sizes are powers of two, so a place in X and Y and the same
place in pixels are both exact. Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_tools.py (writes fixtures/ij-tools.json)."""
import os, sys, json, math
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy import ndimage
import ij_transform as T

F = np.float32

class Wand:
    def __init__(self, v, W, H): self.v, self.W, self.H = v, W, H
    def px(self, x, y): return F(np.nan) if x < 0 or x >= self.W or y < 0 or y >= self.H else self.v[y * self.W + x]
    def inside(self, x, y):
        if x < 0 or x >= self.W or y < 0 or y >= self.H: return False
        q = self.px(x, y); return bool(q >= self.lo and q <= self.hi)
    def insided(self, x, y, d):
        d &= 3
        return self.inside(*[(x, y), (x, y - 1), (x - 1, y - 1), (x - 1, y)][d])
    def is_line(self, xs, ys):
        r = 5; x1 = min(self.W - 1, xs + 2 * r); y0 = max(0, ys - r); y1 = min(self.H - 1, ys + r); area = n = 0
        for x in range(xs, x1 + 1):
            for y in range(y0, y1 + 1):
                area += 1
                if self.inside(x, y): n += 1
        return area > 0 and n / area < 0.25
    def add(self, x, y): self.xs.append(x); self.ys.append(y); self.xmin = min(self.xmin, x)
    def trace(self, sx, sy, four):
        self.xs, self.ys, self.xmin = [], [], self.W
        if self.inside(sx, sy): sd = 1
        else: sd = 3; sy += 1
        x, y, d = sx, sy, sd
        while True:
            if four:
                nd = d
                while True:
                    if not self.insided(x, y, nd): break
                    nd += 1
                    if not nd < d + 2: break
                nd -= 1
            else:
                nd = d + 1
                while True:
                    if self.insided(x, y, nd): break
                    nd -= 1
                    if not nd >= d: break
            if nd != d: self.add(x, y)
            m = nd & 3
            if m == 0: x += 1
            elif m == 1: y -= 1
            elif m == 2: x -= 1
            else: y += 1
            d = nd
            if not (x != sx or y != sy or (d & 3) != sd): break
        if self.xs[0] != x: self.add(x, y)
        return d <= 0
    def contains(self, x, y):                    # java.awt.Polygon.contains(int, int)
        n = len(self.xs)
        if n <= 2: return False
        bx, by, bw, bh = min(self.xs), min(self.ys), max(self.xs) - min(self.xs), max(self.ys) - min(self.ys)
        if not (bx <= x < bx + bw and by <= y < by + bh): return False
        hits = 0; lx, ly = self.xs[-1], self.ys[-1]
        for cx, cy in zip(self.xs, self.ys):
            if cy != ly:
                skip = False
                if cx < lx: skip = x >= lx; left = cx
                else: skip = x >= cx; left = lx
                if not skip:
                    if cy < ly:
                        if not (y < cy or y >= ly):
                            if x < left: hits += 1
                            elif (x - cx) < ((y - cy) / (ly - cy) * (lx - cx)): hits += 1
                    else:
                        if not (y < ly or y >= cy):
                            if x < left: hits += 1
                            elif (x - lx) < ((y - ly) / (ly - cy) * (lx - cx)): hits += 1
            lx, ly = cx, cy
        return bool(hits & 1)
    def outline(self, sx, sy, mode, tol=0.0, thr=None):
        """'legacy', '4' or '8'; thr (lower, upper) as autoOutline(x, y, lower, upper, mode)"""
        if self.px(sx, sy) != self.px(sx, sy): return None
        if thr: self.lo, self.hi = F(thr[0]), F(thr[1]); tol = 0.0
        else: q = float(self.px(sx, sy)); self.lo, self.hi = F(q - tol), F(q + tol)
        legacy = mode == "legacy" and tol == 0
        x, y = sx, sy
        if self.inside(x, y):
            seed = x
            while True:
                x += 1
                if not self.inside(x, y): break
        else:
            while True:
                x += 1
                if x >= self.W: return None
                if self.inside(x, y): break
            seed = x
        four = (not thr and not self.is_line(x, y)) if legacy else mode == "4"
        first = True
        while True:
            good = self.trace(x, y, four)
            if legacy: return self.xs, self.ys
            if good:
                if first: return self.xs, self.ys
                if self.xmin <= seed and self.contains(seed, sy): return self.xs, self.ys
            first = False
            if not self.inside(x, y):
                while True:
                    x += 1
                    if x > self.W: raise RuntimeError("Wand Malfunction")
                    if self.inside(x, y): break
            while True:
                x += 1
                if not self.inside(x, y): break

def fill(xs, ys, W, H):                          # PolygonFiller: a pixel inside when its centre is
    m = np.zeros((H, W), bool); n = len(xs)
    for y in range(H):
        cy = y + 0.5; ed = [xs[i] for i in range(n) if ys[i] != ys[(i + 1) % n] and min(ys[i], ys[(i + 1) % n]) < cy <= max(ys[i], ys[(i + 1) % n])]
        for x in range(W): m[y, x] = sum(1 for e in ed if e < x + 0.5) & 1 == 1
    return m

def roi(pts):                                    # PolygonRoi's floats: less their least, and getFloatPolygon's
    X = [F(p[0]) for p in pts]; Y = [F(p[1]) for p in pts]; bx, by = min(X), min(Y)
    x = [F(q - bx) for q in X]; y = [F(q - by) for q in Y]
    return X, Y, x, y, [F(q + bx) for q in x], [F(q + by) for q in y]

def profile(v, W, H, pts):                       # getIrregularProfile, interpolated
    _, _, _, _, xp, yp = roi(pts); n = len(xp); inc = 0.01; vals = []; at = []; lx = ly = 0.0
    x2, y2 = float(xp[0]), float(yp[0])
    for i in range(1, n):
        x1, y1 = x2, y2; x, y = x1, y1; x2, y2 = float(xp[i]), float(yp[i]); dx, dy = x2 - x1, y2 - y1
        dist = math.sqrt(dx * dx + dy * dy)
        xi, yi = (dx * inc / dist, dy * inc / dist) if dist else (math.nan, math.nan)
        n2 = int(dist / inc)
        if n == 2: n2 += 1
        while True:
            ex, ey = x - lx, y - ly
            if math.sqrt(ex * ex + ey * ey) >= 1.0 - inc / 2.0: vals.append(T.interp_value(v, W, H, x, y) if hasattr(T, "interp_value") else interp(v, W, H, x, y)); at.append((x, y)); lx, ly = x, y
            x += xi; y += yi; n2 -= 1
            if not n2 > 0: break
    return vals, at

def interp(v, W, H, x, y):                       # ImageProcessor.getInterpolatedValue
    def px(a, b): return float(v[b * W + a])
    def edge(a, b): return px(0 if a <= 0 else W - 1 if a >= W else a, 0 if b <= 0 else H - 1 if b >= H else b)
    out = x < 0.0 or x >= W - 1.0 or y < 0.0 or y >= H - 1.0
    if out and (x < -1.0 or x >= W or y < -1.0 or y >= H): return 0.0
    g = edge if out else px
    xb, yb = int(x), int(y); xf, yf = x - xb, y - yb
    if xf < 0.0: xf = 0.0
    if yf < 0.0: yf = 0.0
    ll, lr, ur, ul = g(xb, yb), g(xb + 1, yb), g(xb + 1, yb + 1), g(xb, yb + 1)
    ua = ul + xf * (ur - ul); la = ll + xf * (lr - ll)
    return la + yf * (ua - la)

def length(pts, pw, ph, free):
    _, _, x, y, _, _ = roi(pts); n = len(x); w2, h2 = pw * pw, ph * ph; s = 0.0
    if not free or n < 3:
        for i in range(n - 1): a, b = float(F(x[i + 1] - x[i])) * pw, float(F(y[i + 1] - y[i])) * ph; s += math.sqrt(a * a + b * b)
        return s
    m3 = lambda a, b, c: float(F(F(a + b) + c)) / 3.0
    def add(dx, dy): return math.sqrt(dx * dx * w2 + dy * dy * h2)
    s += add(m3(x[0], x[1], x[2]) - float(x[0]), m3(y[0], y[1], y[2]) - float(y[0]))
    for i in range(1, n - 2): s += add(float(F(x[i + 2] - x[i - 1])) / 3.0, float(F(y[i + 2] - y[i - 1])) / 3.0)
    s += add(float(x[n - 1]) - m3(x[n - 3], x[n - 2], x[n - 1]), float(y[n - 1]) - m3(y[n - 3], y[n - 2], y[n - 1]))
    return s

def angle(pts, pw, ph):
    X, Y = roi(pts)[:2]
    A = lambda i, j: (180.0 / math.pi) * math.atan2((float(Y[i]) - float(Y[j])) * ph, (float(X[j]) - float(X[i])) * pw)
    d = abs(180 - abs(A(0, 1) - A(1, 2)))
    return 360.0 - d if d > 180.0 else d

def images():
    rng = np.random.default_rng(6); out = []
    W, H = 24, 18; yy, xx = np.mgrid[0:H, 0:W]
    z = (400.0 * np.exp(-((xx - 6.3) ** 2 + (yy - 7.1) ** 2) / 9.0) + 300.0 * np.exp(-((xx - 16.4) ** 2 + (yy - 10.2) ** 2) / 12.0) + rng.normal(20.0, 6.0, (H, W))).astype(F)
    z[3, 20] = z[12, 4] = np.nan
    out.append(("spots", W, H, 0.25, 0.25, z.ravel(), [0.0, 10.0, 25.0, 120.0], [(60.0, 500.0), (0.0, 30.0)]))
    W, H = 20, 16; z = rng.integers(0, 4, (H, W)).astype(F)                       # few levels: joined by sides and by corners differ
    out.append(("levels", W, H, 0.5, 0.25, z.ravel(), [0.0, 1.0], [(2.0, 3.0), (1.0, 1.0)]))
    W, H = 22, 20; yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot(xx - 10, yy - 9); z = np.where((r < 8) & (r > 4), 5.0, 0.0); z[8:11, 9:12] = 5.0; z[2, 18:22] = 5.0; z[:, 0] = 5.0
    out.append(("ring", W, H, 0.125, 0.125, z.astype(F).ravel(), [0.0, 2.0, 6.0], [(4.0, 6.0), (-1.0, 1.0)]))   # a hole, an island in it, a thin line, the edge
    out.append(("small", 3, 2, 1.0, 1.0, np.array([1, 2, 2, 1, 1, 2], F), [0.0, 1.0], [(2.0, 2.0)]))
    return out

def main():
    rng = np.random.default_rng(61); out = {"cases": []}; nw = 0
    for name, W, H, pw, ph, v, tols, thrs in images():
        flipx = name == "levels"
        c = {"name": name, "nx": W, "ny": H, "pw": pw, "ph": ph, "v": [None if q != q else float(q) for q in v], "flipx": flipx, "wand": [], "lines": [], "angles": []}
        starts = [(int(rng.integers(0, W)), int(rng.integers(0, H))) for _ in range(14 if W > 5 else 6)]
        if name == "ring": starts += [(10, 9), (4, 9), (10, 5), (15, 9), (0, 5), (19, 2), (17, 2), (21, 19)]
        w = Wand(v, W, H)
        for (x, y) in starts:
            for mode in ("legacy", "4", "8"):
                for tol in tols + [None]:
                    for thr in (thrs if tol is None else [None]):
                        r = w.outline(x, y, mode, tol or 0.0, thr); q = {"x": x, "y": y, "mode": mode, "tol": tol or 0.0, "thr": thr, "xs": r and r[0], "ys": r and r[1]}
                        if r and mode != "legacy":           # SciPy: the area joined to the seed, its holes filled
                            Z = v.reshape(H, W); ok = (Z >= w.lo) & (Z <= w.hi); st = np.ones((3, 3)) if mode == "8" else None
                            sx = x
                            while not ok[y, sx]: sx += 1
                            lab, _ = ndimage.label(ok, structure=st); a = lab == lab[y, sx]
                            full = ndimage.binary_fill_holes(a, structure=None if mode == "8" else np.ones((3, 3)))
                            q["cells"] = [int(i) for i in np.flatnonzero(full.ravel())]
                            assert np.array_equal(full, fill(r[0], r[1], W, H)), (name, q)
                        c["wand"].append(q); nw += 1
        Lx, Ly = W - 1.0, H - 1.0
        sets = [[(0.0, 0.0), (Lx, Ly)], [(0.0, Ly), (Lx, Ly)], [(0.0, 0.0), (Lx / 2, 0.0), (Lx / 2, Ly)], [(Lx, Ly), (Lx * 0.4, Ly * 0.3), (0.3, Ly * 0.8)],
                [(0.25, 0.25), (Lx * 0.7, Ly * 0.2), (Lx * 0.7, Ly * 0.2), (Lx * 0.5, Ly)], [(-0.5, 0.3), (Lx + 0.5, Ly * 0.6)]]
        if W > 5:
            for k in range(6): sets.append([(float(F(a)), float(F(b))) for a, b in zip(rng.uniform(-0.4, Lx + 0.4, 3 + k), rng.uniform(-0.4, Ly + 0.4, 3 + k))])
            t = np.linspace(0, 2.5 * np.pi, 90); sets.append([(float(F(Lx / 2 + (2 + q) * np.cos(q) * 0.7)), float(F(Ly / 2 + (2 + q) * np.sin(q) * 0.7))) for q in t])   # a freehand spiral
        for p in sets:
            p = [(float(F(a)), float(F(b))) for a, b in p]; V, at = profile(v, W, H, p); q = {"pts": p, "v": [None if u != u else u for u in V], "at": at, "len": length(p, pw, ph, False), "flen": length(p, pw, ph, True)}
            Z = v.reshape(H, W).astype(float); inn = [i for i, (a, b) in enumerate(at) if 0 <= a <= Lx and 0 <= b <= Ly]
            q["inn"] = inn; mc = ndimage.map_coordinates(Z, [[at[i][1] for i in inn], [at[i][0] for i in inn]], order=1, mode="nearest") if inn else []
            q["scipy"] = [None if u != u else float(u) for u in mc]; c["lines"].append(q)
        for _ in range(8): c["angles"].append([(float(F(a)), float(F(b))) for a, b in zip(rng.uniform(0, Lx, 3), rng.uniform(0, Ly, 3))])
        c["angles"] += [[(0.0, 0.0), (1.0, 0.0), (1.0, 1.0)], [(0.0, 0.0), (1.0, 0.0), (2.0, 0.0)], [(0.0, 0.0), (1.0, 1.0), (0.0, 0.0)], [(2.0, 1.0), (0.0, 1.0), (2.0, 0.0)]]
        c["deg"] = [angle(p, pw, ph) for p in c["angles"]]
        out["cases"].append(c)
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fixtures", "ij-tools.json")
    json.dump(out, open(p, "w")); print(nw, "outlines,", sum(len(c["lines"]) for c in out["cases"]), "lines,", sum(len(c["angles"]) for c in out["cases"]), "angles,", os.path.getsize(p) // 1024, "KB")

if __name__ == "__main__": main()
