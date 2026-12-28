"""ImageJ 1.54f's Edit › Selection commands (FIJI_SPEC F.6, its second half), written again from the source in Python as a reference for
Kurve's ijSelect and ijSelFrom:

  ij/plugin/Selection.java (fitCircle with Pratt's fit, createEllipse, fitRectangle, fitSpline with trimPolygon and trimFloatPolygon,
  interpolate, convexHull, toBoundingBox, areaToLine, makeBand), ij/plugin/RoiEnlarger.java (enlarge255, shrink255 and their float road past
  255), RoiScaler.java, RoiRotator.java, ij/plugin/filter/ThresholdToSelection.java (the Outline deque, a row at a time), ij/measure/
  SplineFitter.java, ij/gui/PolygonRoi.java (getSpline, the smoothed and the traced perimeters), Roi.java (getInterpolatedPolygon,
  lineCircleIntersection, convertLineToArea, getInverse), EllipseRoi.java (makeEllipse), RotatedRectRoi.java (makeRectangle).

ThresholdToSelection joins cells that touch by a corner in some places and not in others (its outlines are a deque each, a row at a time);
Kurve joins them always. The boundary is the same set of the cells' edges, which is what is compared, and the number of outlines is
compared with SciPy's: the areas joined by a side or a corner, and the holes joined by sides.

The oval's outline and a composite selection turned or scaled are the JDK's own java.awt.geom's (ij/AwtRef.java, run with `java`). The
distance map is ij_binary's, the ellipse and the convex hull ij_particles', the Wand and the filler ij_tools'.
Selections are given in ImageJ's pixels (y down). Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_select.py (writes fixtures/ij-select.json)."""
import os, sys, json, math, subprocess
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from scipy import ndimage
import ij_binary as B, ij_particles as PA, ij_tools as T

F = np.float32
W, H = 34, 28
jround = lambda v: math.floor(v + 0.5)

def awt(jobs):
    r = subprocess.run(["java", os.path.join(HERE, "ij", "AwtRef.java")], input="\n".join(jobs) + "\n", capture_output=True, text=True, check=True)
    out = []
    for ln in r.stdout.strip().split("\n"):
        t = ln.split(); k = int(t[0]); i = 1; R = []
        for _ in range(k):
            n = int(t[i]); v = [float(q) for q in t[i + 1:i + 1 + 2 * n]]; i += 1 + 2 * n; R.append([v[0::2], v[1::2]])
        out.append(R)
    return out

def fill(xf, yf, w, h):                                          # PolygonFiller's edge table on floats: each edge's rows from round(y1) to round(y2)
    m = np.zeros((h, w), bool); n = len(xf); ed = []
    for i in range(n):
        x1, y1, x2, y2 = float(xf[i]), float(yf[i]), float(xf[(i + 1) % n]), float(yf[(i + 1) % n]); a, b = jround(y1), jround(y2)
        if a == b: continue
        if a > b: a, b = b, a; x1, x2 = x2, x1; y1, y2 = y2, y1
        k = (x2 - x1) / (y2 - y1); ed.append((a, b, x1 + (a - y1 + 0.5) * k + 1e-8, k))
    for y in range(h):
        c = sorted(e + k * (y - a) for a, b, e, k in ed if a <= y < b)
        for p, q in zip(c[0::2], c[1::2]): m[y, max(0, min(w, int(p + 0.5))):max(0, min(w, int(q + 0.5)))] = True
    return m

# ---------------------------------------------------------------- ThresholdToSelection
class Outline:
    def __init__(self): self.p = []
    @staticmethod
    def col(a, b, c): return (b[0] - a[0]) * (c[1] - b[1]) == (b[1] - a[1]) * (c[0] - b[0])
    def append(self, x, y):
        if len(self.p) >= 2 and self.col(self.p[-2], self.p[-1], (x, y)): self.p[-1] = (x, y)
        else: self.p.append((x, y))
    def prepend(self, x, y):
        if len(self.p) >= 2 and self.col(self.p[1], self.p[0], (x, y)): self.p[0] = (x, y)
        else: self.p.insert(0, (x, y))
    def append_o(self, o): self.p = self.p + o.p
    def prepend_o(self, o): self.p = o.p + self.p
    def polygon(self):                                          # its corners, the points on a straight stretch left out
        q = self.p[:]; ch = True
        while ch:
            ch = False; n = len(q)
            for i in range(n):
                if n > 2 and self.col(q[i - 1], q[i], q[(i + 1) % n]): q.pop(i); ch = True; break
        return [[a for a, _ in q], [b for _, b in q]]

def to_selection(sel, w, h):
    """sel(x, y) -> bool; the polygons in ThresholdToSelection's order"""
    prev = [False] * (w + 2); this = [False] * (w + 2); ol = [None] * (w + 1); polys = []
    for y in range(h + 1):
        prev, this = this, prev; xa = -1; oa = None
        this[1] = sel(0, y) if y < h else False
        for x in range(w + 1):
            if y < h and x < w - 1: this[x + 2] = sel(x + 1, y)
            elif x < w - 1: this[x + 2] = False
            if x >= w - 1 and x + 2 < len(this): this[x + 2] = False
            def merged(keep, gone):
                for x1 in range(w + 1):
                    if x1 != x + 1 and ol[x1] is gone:
                        ol[x1] = keep; ol[x + 1] = None; ol[x] = oa if x == xa else None; return
            if this[x + 1]:
                if not prev[x + 1]:
                    L, R = ol[x], ol[x + 1] if x + 1 <= w else None
                    if L is None:
                        if R is None:
                            o = Outline(); ol[x] = ol[x + 1] = o; o.append(x + 1, y); o.append(x, y)
                        else: ol[x] = R; ol[x + 1] = None; ol[x].append(x, y)
                    elif R is None:
                        if x == xa: ol[x + 1] = L; ol[x] = oa; ol[x].append(x, y); ol[x + 1].prepend(x + 1, y)
                        else: ol[x + 1] = L; ol[x] = None; ol[x + 1].prepend(x + 1, y)
                    elif R is L:
                        if x < w - 1 and y < h and x != xa and not this[x + 2] and prev[x + 2]:
                            ol[x] = None; ol[x + 1].prepend(x + 1, y); xa = x + 1; oa = ol[x + 1]
                        else: polys.append(L.polygon()); ol[x + 1] = None; ol[x] = oa if x == xa else None
                    else: L.prepend_o(R); merged(L, R)
                if not this[x]: ol[x].append(x, y + 1)
            else:
                if x < w and prev[x + 1]:
                    L, R = ol[x], ol[x + 1]
                    if L is None:
                        if R is None: o = Outline(); ol[x] = ol[x + 1] = o; o.append(x, y); o.append(x + 1, y)
                        else: ol[x] = R; ol[x + 1] = None; ol[x].prepend(x, y)
                    elif R is None:
                        if x == xa: ol[x + 1] = L; ol[x] = oa; ol[x].prepend(x, y); ol[x + 1].append(x + 1, y)
                        else: ol[x + 1] = L; ol[x] = None; ol[x + 1].append(x + 1, y)
                    elif R is L:
                        if x < w - 1 and y < h and x != xa and this[x + 2] and not prev[x + 2]:
                            ol[x] = None; ol[x + 1].append(x + 1, y); xa = x + 1; oa = ol[x + 1]
                        else: polys.append(L.polygon()); ol[x + 1] = None; ol[x] = oa if x == xa else None
                    else:
                        if x < w - 1 and y < h and x != xa and this[x + 2] and not prev[x + 2]:
                            L.append(x + 1, y); R.prepend(x + 1, y); xa = x + 1; oa = L; ol[x] = None
                        else: L.append_o(R); merged(L, R)
                if this[x]: ol[x].prepend(x, y + 1)
    return polys

def rings_of(m): h, w = m.shape; return to_selection(lambda x, y: bool(m[y, x]), w, h)

# ---------------------------------------------------------------- selections: {"t", ...} in pixels
def fl(a): return [F(v) for v in a]
def is_area(s): return s["t"] in ("rect", "oval", "poly", "free", "traced", "comp")
def float_poly(s):                                              # getFloatPolygon
    if s["t"] == "rect": x, y, w, h = s["b"]; return fl([x, x + w, x + w, x]), fl([y, y, y + h, y + h])
    if s["t"] == "oval": return fl(s["awt"][0]), fl(s["awt"][1])
    return fl(s["xs"]), fl(s["ys"])
def mask_box(s):                                                # (mask, x, y): over its own bounding rectangle, past the image too
    if s["t"] == "rect": x, y, w, h = s["b"]; return np.ones((h, w), bool), x, y
    if s["t"] == "oval":
        x, y, w, h = s["b"]; a, b = w / 2.0, h / 2.0; a2, b2 = a * a, b * b; a -= 0.5; b -= 0.5
        return np.array([[((i - a) * (i - a) / a2 + (j - b) * (j - b) / b2) <= 1.0 for i in range(w)] for j in range(h)]), x, y
    R = s["rings"] if s["t"] == "comp" else [[s["xs"], s["ys"]]]
    xs = [v for r in R for v in r[0]]; ys = [v for r in R for v in r[1]]; x, y = math.floor(min(xs)), math.floor(min(ys)); w, h = math.ceil(max(xs)) - x, math.ceil(max(ys)) - y
    m = np.zeros((h, w), bool)
    for r in R: m ^= fill([float(F(v)) - x for v in r[0]], [float(F(v)) - y for v in r[1]], w, h)
    return m, x, y
def on_image(s):
    m, x, y = mask_box(s); out = np.zeros((H, W), bool)
    for j in range(m.shape[0]):
        for i in range(m.shape[1]):
            if m[j, i] and 0 <= j + y < H and 0 <= i + x < W: out[j + y, i + x] = True
    return out
def centroid(m): j, i = np.nonzero(m); return sum(i.tolist()) / len(i) + 0.5, sum(j.tolist()) / len(j) + 0.5
def poly(xs, ys): return {"pts": [[float(v) for v in xs], [float(v) for v in ys]]}
def int_bounds(s):
    if s["t"] in ("rect", "oval"): return s["b"]
    xs, ys = float_poly(s); x, y = math.floor(min(xs)), math.floor(min(ys)); return [x, y, math.ceil(max(xs)) - x, math.ceil(max(ys)) - y]
HALF = lambda s: 0.0 if is_area(s) else 0.5                     # Kurve: a line's or a point's whole number is a pixel's centre

def pratt(x, y):
    n = len(x); mx, my = sum(x) / n, sum(y) / n; X = [a - mx for a in x]; Y = [a - my for a in y]
    Mxx = Myy = Mxy = Mxz = Myz = Mzz = 0.0
    for a, b in zip(X, Y): z = a * a + b * b; Mxy += a * b; Mxx += a * a; Myy += b * b; Mxz += a * z; Myz += b * z; Mzz += z * z
    Mxx /= n; Myy /= n; Mxy /= n; Mxz /= n; Myz /= n; Mzz /= n
    Mz = Mxx + Myy; cov = Mxx * Myy - Mxy * Mxy
    A2 = 4 * cov - 3 * Mz * Mz - Mzz; A1 = Mzz * Mz + 4 * cov * Mz - Mxz * Mxz - Myz * Myz - Mz * Mz * Mz
    A0 = Mxz * Mxz * Myy + Myz * Myz * Mxx - Mzz * cov - 2 * Mxz * Myz * Mxy + Mz * Mz * cov
    ynew, xnew = 1e20, 0.0
    for it in range(1, 21):
        yold = ynew; ynew = A0 + xnew * (A1 + xnew * (A2 + 4.0 * xnew * xnew))
        if abs(ynew) > abs(yold): xnew = 0.0; break
        dy = A1 + xnew * (2 * A2 + 16 * xnew * xnew); xold = xnew; xnew = xold - ynew / dy
        if abs((xnew - xold) / xnew) < 1e-12: break
        if it >= 20: xnew = 0.0
        if xnew < 0: xnew = 0.0
    det = xnew * xnew - xnew * Mz + cov
    cx = (Mxz * (Myy - xnew) - Myz * Mxy) / (2 * det); cy = (Myz * (Mxx - xnew) - Mxz * Mxy) / (2 * det)
    return cx + mx, cy + my, math.sqrt(cx * cx + cy * cy + Mz + 2 * xnew)

def fit_circle(s):
    if is_area(s):
        m = on_image(s); xc, yc = centroid(m); r = math.sqrt(int(m.sum()) / math.pi); d = jround(2.0 * r)
        return {"oval": [jround(xc - r), jround(yc - r), d, d]}
    x, y, r = pratt([float(v) for v in fl(s["xs"])], [float(v) for v in fl(s["ys"])]); d = jround(2 * r)
    return {"oval": [jround(x + 0.5 - r), jround(y + 0.5 - r), d, d]}

def fit_ellipse(s):
    m = on_image(s); j, i = np.nonzero(m); x0, y0, w, h = min(i), min(j), max(i) - min(i) + 1, max(j) - min(j) + 1
    if s["t"] == "rect": mj, mn, ang = PA.ellipse(None, int(w), int(h), int(x0), int(y0))
    else: mj, mn, ang = PA.ellipse([int(v) for v in m[y0:y0 + h, x0:x0 + w].ravel()], int(w), int(h), int(x0), int(y0))
    xc, yc = centroid(m); dx = mj * math.cos(ang / 180.0 * math.pi) / 2.0; dy = -mj * math.sin(ang / 180.0 * math.pi) / 2.0
    x1, y1, x2, y2 = xc - dx, yc - dy, xc + dx, yc + dy; asp = mn / mj
    cx, cy = (x1 + x2) / 2.0, (y1 + y2) / 2.0; dx, dy = x2 - x1, y2 - y1; major = math.sqrt(dx * dx + dy * dy); minor = major * asp; alpha = math.atan2(dy, dx) * 180.0 / math.pi
    xs, ys = [], []
    for k in range(72):
        b1 = (k * 360.0 / 72) / 180.0 * math.pi; ex, ey = math.cos(b1) * major / 2.0, math.sin(b1) * minor / 2.0
        b3 = math.atan2(ey, ex) + alpha / 180.0 * math.pi; rad = math.sqrt(ex * ex + ey * ey); xs.append(F(cx + math.cos(b3) * rad)); ys.append(F(cy + math.sin(b3) * rad))
    return {"pts": poly(xs, ys)["pts"], "near": 1}

def hull(s):
    xs, ys = float_poly(s); k = HALF(s); return PA.convex_hull([float(F(v + F(k))) for v in xs], [float(F(v + F(k))) for v in ys])

def turned(x1, y1, x2, y2, w):
    with np.errstate(divide="ignore"): ang = math.atan(float(np.float64(x2 - x1) / np.float64(y2 - y1)))
    a = (w / 2.0) * math.sin(math.pi / 2.0 + ang); b = (w / 2.0) * math.cos(math.pi / 2 + ang)
    return poly([F(x1 + a), F(x2 + a), F(x2 - a), F(x1 - a)], [F(y1 + b), F(y2 + b), F(y2 - b), F(y1 - b)])

def fit_rect(s):
    hx, hy = hull(s); xp, yp = fl(hx), fl(hy); n = len(xp); k = F(HALF(s))
    x, y, w, h = int_bounds(s) if is_area(s) else int_bounds({"t": "free", "xs": [v + k for v in fl(s["xs"])], "ys": [v + k for v in fl(s["ys"])]})
    best = 2 * w * h; mfd = 0.0; im = i2m = jm = -1; mh0 = mh1 = 0.0
    for i in range(n):
        mx = 0.0; ii = i22 = jj = -1; i2 = 0 if i == n - 1 else i + 1
        for j in range(n):
            num = float((xp[i2] - xp[i]) * (yp[j] - yp[i]) - (xp[j] - xp[i]) * (yp[i2] - yp[i])); d = abs(num / math.sqrt(float(xp[i2] - xp[i]) ** 2 + float(yp[i2] - yp[i]) ** 2))
            if mx < d: mx = d; ii = i; jj = j; i22 = i2
        h0 = h1 = 0.0
        for q in range(n):
            hd = float((xp[i22] - xp[ii]) * (xp[q] - xp[ii]) + (yp[q] - yp[ii]) * (yp[i22] - yp[ii])) / math.sqrt(float(xp[i22] - xp[ii]) ** 2 + float(yp[i22] - yp[ii]) ** 2)
            h0 = min(h0, hd); h1 = max(h1, hd)
        area = mx * (h1 - h0)
        if best > area: best = area; mfd = mx; mh0 = h0; mh1 = h1; im = ii; i2m = i22; jm = jj
    pd = float((xp[i2m] - xp[im]) * (yp[jm] - yp[im]) - (xp[jm] - xp[im]) * (yp[i2m] - yp[im])) / math.sqrt(float(xp[i2m] - xp[im]) ** 2 + float(yp[i2m] - yp[im]) ** 2)
    pa = math.atan2(float(yp[i2m] - yp[im]), float(xp[i2m] - xp[im])); ma = pa + math.pi / 2
    xm = float(xp[im]) + math.cos(pa) * (mh1 + mh0) / 2 + math.cos(ma) * pd / 2; ym = float(yp[im]) + math.sin(pa) * (mh1 + mh0) / 2 + math.sin(ma) * pd / 2
    hm = mh1 - mh0
    if mfd > abs(hm): pa -= math.pi / 2; mfd = abs(hm); hm = pd
    if pa * hm > 0: hm = -hm
    r = turned(xm + math.cos(pa) * hm / 2, ym + math.sin(pa) * hm / 2, xm - math.cos(pa) * hm / 2, ym - math.sin(pa) * hm / 2, mfd); r["near"] = 1; return r

# ---------------------------------------------------------------- Fit Spline
def rodbard(x): ex = 5.0 if x == 0 else math.exp(math.log(x / 700.0) * 0.88); return (3.9 - 44.0) / (1.0 + ex) + 44.0
def conv5(a):                                                   # Convolver.convolveFloat1D, five ones over five, the ends repeated
    n = len(a); sc = 1.0 / 5.0; return [F(sum(float(a[min(n - 1, max(0, i + u))] * F(1)) for u in range(-2, 3)) * sc) for i in range(n)]
def smooth_len(x, y, closed):
    n = len(x); t = 0.0; third = lambda a, b, c: float(F(F(a + b) + c)) / 3.0
    t += math.hypot(third(x[0], x[1], x[2]) - float(x[0]), third(y[0], y[1], y[2]) - float(y[0]))
    for i in range(1, n - 2): t += math.hypot(float(x[i + 2] - x[i - 1]) / 3.0, float(y[i + 2] - y[i - 1]) / 3.0)
    t += math.hypot(float(x[n - 1]) - third(x[n - 3], x[n - 2], x[n - 1]), float(y[n - 1]) - third(y[n - 3], y[n - 2], y[n - 1]))
    if closed: t += math.hypot(float(x[n - 1] - x[0]), float(y[n - 1] - y[0]))
    return t
def traced_len(x, y):
    n = len(x); sx = sy = nc = 0; dx1, dy1 = x[0] - x[-1], y[0] - y[-1]; s1 = abs(dx1) + abs(dy1); corner = False
    for i in range(n):
        j = (i + 1) % n; dx2, dy2 = x[j] - x[i], y[j] - y[i]; sx += abs(dx1); sy += abs(dy1); s2 = abs(dx2) + abs(dy2)
        if s1 > 1 or not corner: corner = True; nc += 1
        else: corner = False
        dx1, dy1, s1 = dx2, dy2, s2
    return sx + sy - nc * (2.0 - math.sqrt(2.0))
def trim(x, y, length, line):                                   # trimPolygon (whole numbers) or trimFloatPolygon
    whole = isinstance(x[0], int); n = len(x)
    def smooth(a):
        o = [F(v) for v in a]; b = [F(v) for v in a]
        for i in range(1, n - 1): o[i] = F(F(F(F(0) + b[i - 1]) + b[i]) + b[i + 1]) / F(3)
        return [jround(float(v)) for v in o] if whole else o
    x, y = smooth(x), smooth(y); cx, cy = conv5([F(v) for v in x]), conv5([F(v) for v in y])
    cur = [F(math.sqrt(float((a - F(p)) * (a - F(p)) + (b - F(q)) * (b - F(q))))) for a, b, p, q in zip(cx, cy, x, y)]
    if not whole: x, y = cx, cy                                 # the FloatProcessor holds the array itself: the convolved points go on
    lim = rodbard(length); d0 = (x[1] - x[0]) * (x[1] - x[0]) + (y[1] - y[0]) * (y[1] - y[0]); dist = math.sqrt(float(d0)); ox, oy = [x[0]], [y[0]]; x2 = y2 = 0
    for i in range(1, n - 1):
        x1, y1, x2, y2 = float(x[i]), float(y[i]), float(x[i + 1]), float(y[i + 1])
        dist += math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) + 1; dist += float(cur[i] * F(2))
        if dist >= lim: ox.append(x[i + 1]); oy.append(y[i + 1]); dist = 0.0
    if line and dist > 0.0: ox.append(x[n - 1]); oy.append(y[n - 1])
    return ox, oy
class Spline:                                                   # SplineFitter with floats
    def __init__(self, x, y, closed):
        n = len(x)
        if closed:
            e = min(7, n - 1); xx = [x[n - (e - i + 1)] - x[n - 1] for i in range(e)] + list(x) + [x[i + 1] - x[0] + x[n - 1] for i in range(e)]
            yy = [y[n - (e - i + 1)] for i in range(e)] + list(y) + [y[i + 1] for i in range(e)]; x, y = xx, yy; n = len(x)
        y2 = [0.0] * n; c = [0.0] * n; nx, ny = float(x[1]), float(y[1]); cj = float(x[1] - x[0]); dj = float(y[1] - y[0]) / cj
        for j in range(1, n - 1):
            ox, oy, aj, od = nx, ny, cj, dj; nx, ny = float(x[j + 1]), float(y[j + 1]); cj = nx - ox; dj = (ny - oy) / cj
            inv = 1.0 / (2.0 * (cj + aj) - aj * c[j - 1]); y2[j] = (6.0 * (dj - od) - aj * y2[j - 1]) * inv; c[j] = cj * inv
        for j in range(n - 2, -1, -1): y2[j] = y2[j] - c[j] * y2[j + 1]
        self.x, self.y, self.y2, self.n = x, y, y2, n
    def at(self, t):
        x, y, y2 = self.x, self.y, self.y2; l, r = 0, self.n - 1
        while r > 1 + l:
            m = math.floor(0.5 * (l + r))
            if x[m] < t: l = m
            else: r = m
        ba = float(x[r] - x[l]); xa = t - float(x[l]); bx = float(x[r]) - t; b2 = ba * ba; low = xa * float(y[r]) + bx * float(y[l])
        return (low + ((xa * xa - b2) * xa * y2[r] + (bx * bx - b2) * bx * y2[l]) / 6.0) / ba
def poly_len(x, y, closed):
    n = len(x); t = 0.0
    for i in range(n - 1): t += math.sqrt(float(F(x[i + 1]) - F(x[i])) ** 2 + float(F(y[i + 1]) - F(y[i])) ** 2)
    if closed: t += math.sqrt(float(F(x[0]) - F(x[n - 1])) ** 2 + float(F(y[0]) - F(y[n - 1])) ** 2)
    return t
def spline(s):
    line = s["t"] in ("pline", "fline")
    if s["t"] == "traced": X, Y = [int(v) for v in s["xs"]], [int(v) for v in s["ys"]]
    else: X, Y = fl(s["xs"]), fl(s["ys"])
    bx, by = min(X), min(Y); x, y = [v - bx for v in X], [v - by for v in Y]
    if s["t"] in ("traced", "free", "fline") and len(x) > 3:
        L = traced_len(x, y) if s["t"] == "traced" else smooth_len(x, y, not line)
        if s["t"] == "traced": tx, ty = trim(x, y, L, line); tx, ty = [v + bx for v in tx], [v + by for v in ty]
        else: tx, ty = trim([v + bx for v in x], [v + by for v in y], L, line)
        bx, by = min(tx), min(ty); x, y = [v - bx for v in tx], [v - by for v in ty]
    x, y = fl(x), fl(y); n = len(x); pos = [F(0)]; last = F(0)
    def add(dx, dy):
        d = F(math.sqrt(math.sqrt(float(dx * dx + dy * dy)))); return F(0.001) if d < F(0.001) else d
    for i in range(1, n): last = last + add(x[i] - x[i - 1], y[i] - y[i - 1]); pos.append(last)
    N = max(100, int(poly_len(x, y, not line) / 2.0))
    if not line: last = last + add(x[n - 1] - x[0], y[n - 1] - y[0]); pos.append(last); x = x + [x[0]]; y = y + [y[0]]
    sx, sy = Spline(pos, x, not line), Spline(pos, y, not line); sc = float(last) / (N - 1)
    r = poly([F(sx.at(i * sc)) + F(bx) for i in range(N)], [F(sy.at(i * sc)) + F(by) for i in range(N)]); r["near"] = 1; return r

# ---------------------------------------------------------------- Interpolate
def cross(ax, ay, bx, by, cx, cy, rad):
    dxC, dyC = cx - ax, cy - ay; L = math.sqrt(dxC * dxC + dyC * dyC); dxB, dyB = bx - ax, by - ay; xB2 = math.sqrt(dxB * dxB + dyB * dyB)
    p1 = math.atan2(dyB, dxB); p3 = p1 - math.atan2(dyC, dxC); xC2, yC2 = L * math.cos(p3), L * math.sin(p3)
    if abs(yC2) > rad: return None
    hc = math.sqrt(rad * rad - yC2 * yC2)
    for t in (xC2 - hc, xC2 + hc):
        if 0 <= t <= xB2: return math.cos(p1) * t + ax, math.sin(p1) * t + ay
    return None
def interpolate(s, step, smooth, adjust):
    line = s["t"] in ("line", "pline", "fline"); xs, ys = float_poly(s); n = len(xs)
    if smooth and s["t"] in ("traced", "free", "fline"):
        for i in range(1, n - 2): xs[i] = (xs[i - 1] + xs[i] + xs[i + 1]) / F(3); ys[i] = (ys[i - 1] + ys[i] + ys[i + 1]) / F(3)
        if s["t"] != "fline":
            for a in (xs, ys): a[0] = (a[n - 1] + a[0] + a[1]) / F(3); a[n - 1] = (a[n - 2] + a[n - 1] + a[0]) / F(3)
    px, py = [float(v) for v in xs], [float(v) for v in ys]
    if not line: px.append(px[0]); py.append(py[0])
    n = len(px); tr = step; mind = 1e9; best = 0.0; trial = 0
    while trial <= 50:
        dx, dy = [px[0]], [py[0]]; k = 0; xA, yA = px[0], py[0]
        while k < n - 1:
            q = cross(xA, yA, px[k + 1], py[k + 1], dx[-1], dy[-1], tr)
            if q: xA, yA = q; dx.append(xA); dy.append(yA)
            else: k += 1; xA, yA = px[k], py[k]
        dx.append(px[n - 1]); dy.append(py[n - 1])
        if not adjust:
            if line: dx.pop(); dy.pop()
            break
        a, b = dx[-2] - dx[-1], dy[-2] - dy[-1]; diff = math.sqrt(a * a + b * b) - tr
        if abs(diff) < mind: mind = abs(diff); best = tr
        tr = tr + 0.66 * diff / (len(dx) - 1)
        if (tr < 0.8 * step or abs(diff) < 0.05 or trial == 49) and trial < 50: trial = 50; tr = best
        else: trial += 1
    if not line: dx.pop(); dy.pop()
    r = poly([F(v) for v in dx], [F(v) for v in dy]); r["near"] = 1; return r

# ---------------------------------------------------------------- by the distance map
def edm8(px, w, h, bg, n):
    e = B.make_float_edm(px, w, h, bg)
    return [min(255, int(F(v + F(0.5)))) for v in e] if n < 256 else [float(v) for v in e]
def enlarge(s, n):
    if s["t"] in ("rect", "oval"):
        x, y, w, h = s["b"]; b = [x - n, y - n, w + 2 * n, h + 2 * n]; return {s["t"]: b} if b[2] > 0 and b[3] > 0 else {"none": 1}
    m, bx, by = mask_box(s); a = abs(n); p = n + 1 if n > 0 else 1; w, h = m.shape[1] + 2 * p, m.shape[0] + 2 * p
    px = [255 if n > 0 else 0] * (w * h)
    for j, i in zip(*np.nonzero(m)): px[(j + p) * w + i + p] = 0 if n > 0 else 255
    e = np.array(edm8(px, w, h, 0, a)).reshape(h, w); R = rings_of(e <= n if n > 0 else e >= a + 1)
    return {"rings": [[[v + bx - p for v in r[0]], [v + by - p for v in r[1]]] for r in R]} if R else {"none": 1}
def band(s, n):
    m = on_image(s); e = np.array(edm8([255 if v else 0 for v in m.ravel()], W, H, 255, 0)).reshape(H, W); j, i = np.nonzero(m); y0 = int(j.min()); x0 = int(i[j == y0].min())
    xs, ys = T.Wand(e.astype(F).ravel(), W, H).outline(x0, y0, "legacy", 0.0, (0, n)); inn = fill(xs, ys, W, H)      # doWand(edm, x, y, 0, null) in the range 0 to n
    b = ~m & (e <= n); return {"rings": rings_of(b), "same": bool((b == (inn & ~m)).all())} if b.any() else {"none": 1}   # Kurve: every cell within n; ImageJ: the first part's, a pocket it closes off filled

# ---------------------------------------------------------------- moved, turned, scaled, lines and areas
def rotate(s, ang, image):
    xs, ys = float_poly(s)
    if image: xc, yc = W / 2.0, H / 2.0
    elif s["t"] in ("rect", "oval"): x, y, w, h = s["b"]; xc, yc = x + w / 2.0, y + h / 2.0
    elif s["t"] == "line": xc, yc = s["xs"][0] + (s["xs"][1] - s["xs"][0]) / 2.0, s["ys"][0] + (s["ys"][1] - s["ys"][0]) / 2.0
    else: xc, yc = float(min(xs)) + float(max(xs) - min(xs)) / 2.0, float(min(ys)) + float(max(ys) - min(ys)) / 2.0
    th = -ang * math.pi / 180.0; ox, oy = [], []
    for a, b in zip(xs, ys):
        dx, dy = float(a) - xc, yc - float(b); r = math.sqrt(dx * dx + dy * dy); q = math.atan2(dy, dx); ox.append(F(xc + r * math.cos(q + th))); oy.append(F(yc - r * math.sin(q + th)))
    r = poly(ox, oy); r["near"] = 1; return r
def scale(s, sx, sy, centred):
    xs, ys = float_poly(s)
    if not centred: return poly([F(float(v) * sx) for v in xs], [F(float(v) * sy) for v in ys])
    xc, yc = centroid(on_image(s)); r = poly([F(jround((float(v) - xc) * sx + xc)) for v in xs], [F(jround((float(v) - yc) * sy + yc)) for v in ys]); r["round"] = 1; return r
def to_area(s, w):
    if s["t"] == "line": xs, ys = float_poly(s); r = turned(float(xs[0]) + 0.5, float(ys[0]) + 0.5, float(xs[1]) + 0.5, float(ys[1]) + 0.5, w); r["near"] = 1; return r   # ImageJ leaves the half pixel out
    xp, yp = float_poly(s); n = len(xp); rad = w / 2.0; m = np.zeros((H, W), bool)
    unit = lambda i: (lambda a, b: (a / math.sqrt(a * a + b * b), b / math.sqrt(a * a + b * b)))(float(xp[i + 1] - xp[i]), float(yp[i + 1] - yp[i]))
    put = lambda a, b: fill([float(F(v)) + 0.5 for v in a], [float(F(v)) + 0.5 for v in b], W, H)
    dx1, dy1 = unit(0); dx0, dy0 = dx1, dy1; xf, yf = float(xp[0]) - 0.5 * dx1, float(yp[0]) - 0.5 * dy1
    for i in range(1, n):
        xt, yt = float(xp[i]), float(yp[i])
        if i == n - 1: xt += 0.5 * dx1; yt += 0.5 * dy1
        m |= put([xf + rad * dy1, xf - rad * dy1, xt - rad * dy1, xt + rad * dy1], [yf - rad * dx1, yf + rad * dx1, yt + rad * dx1, yt - rad * dx1])
        if i > 1:
            g = F(0.5 * (rad * dy0 + rad * dy1)); k = F(0.5 * (rad * dx0 + rad * dx1))
            if dx1 * dy0 > dx0 * dy1: m |= put([F(xf) + g, xf - rad * dy0, xf - rad * dy1], [F(yf) - k, yf + rad * dx0, yf + rad * dx1])
            else: m |= put([F(xf) - g, xf + rad * dy0, xf + rad * dy1], [F(yf) + k, yf - rad * dx0, yf - rad * dx1])
        dx0, dy0 = dx1, dy1; xf, yf = xt, yt
        if i < n - 1: dx1, dy1 = unit(i)
    return {"rings": rings_of(m)}
def to_line(s):
    if s["t"] == "oval":
        m, x, y = mask_box(s); h, w = m.shape; xs, ys = T.Wand(np.where(m, 255, 0).astype(F).ravel(), w, h).outline(w // 2, h // 2, "legacy", 0.0, (255, 255)); xs, ys = [v + x for v in xs], [v + y for v in ys]
    else: xs, ys = float_poly(s)
    if s["t"] == "traced": xs, ys = [min(v, W - 1) for v in xs], [min(v, H - 1) for v in ys]
    return poly([float(v) - 0.5 for v in xs], [float(v) - 0.5 for v in ys])
def box(s):
    k = HALF(s)
    if s["t"] in ("rect", "oval"): return {"rect": s["b"]}
    xs, ys = float_poly(s); x, y = math.floor(min(xs) + k), math.floor(min(ys) + k); return {"rect": [x, y, math.ceil(max(xs) + k) - x, math.ceil(max(ys) + k) - y]}

# ---------------------------------------------------------------- the selections and what is asked of each
def sels():
    rng = np.random.default_rng(64); S = []
    for b in ([5, 4, 12, 9], [0, 0, 6, 5], [20, 11, 1, 1], [9, 9, 3, 16]): S.append(("rect", dict(t="rect", b=b)))
    for b in ([6, 5, 11, 8], [14, 10, 4, 4], [22, 14, 9, 13], [2, 3, 2, 3]): S.append(("oval", dict(t="oval", b=b)))
    P = lambda t, xs, ys: S.append((t, dict(t=t, xs=[float(F(v)) for v in xs], ys=[float(F(v)) for v in ys])))
    P("poly", [6, 25, 14], [4, 9, 23]); P("poly", [5.25, 24.5, 22.75, 17.5, 15.125, 9.75], [6.5, 4.25, 21.75, 19.5, 9.25, 22.25]); P("poly", [4, 26, 26, 21, 21, 9, 9, 21, 21, 26, 26, 4], [3, 3, 9, 9, 7, 7, 21, 21, 17, 17, 25, 25])
    for n, r, noise in ((90, 8.0, 0.25), (200, 9.5, 0.1), (40, 5.0, 0.4)):
        t = np.arange(n) / n * 2 * math.pi; q = r * (1 + 0.25 * np.sin(3 * t)) + rng.normal(0, noise, n); P("free", 16 + q * np.cos(t), 14 + 0.8 * q * np.sin(t))
    yy, xx = np.mgrid[0:H, 0:W]; blob = np.hypot((xx - 15) / 1.3, yy - 13) + rng.normal(0, 0.6, (H, W)) < 8
    v = blob.astype(F).ravel(); xs, ys = T.Wand(v, W, H).outline(15, 13, "8", 0.0); P("traced", xs, ys)
    big = (np.hypot(xx - 16, yy - 13) < 11.5) & ~((xx > 17) & (abs(yy - 12) < 3)); xs, ys = T.Wand(big.astype(F).ravel(), W, H).outline(8, 13, "8", 0.0); P("traced", xs, ys)
    ring = (np.hypot(xx - 14, yy - 13) < 9) & (np.hypot(xx - 14, yy - 13) > 5); S.append(("comp", dict(t="comp", rings=rings_of(ring))))
    two = ((np.hypot(xx - 8, yy - 8) < 5) | (np.hypot(xx - 24, yy - 18) < 6)); S.append(("comp", dict(t="comp", rings=rings_of(two))))
    P("line", [4.5, 27.25], [21.0, 6.5]); P("line", [6, 6], [4, 19])
    P("pline", [4, 15, 28], [20, 5, 17]); P("pline", [3.5, 10.25, 17.5, 22, 29.75], [6.25, 15.5, 8.75, 21, 12.5])
    t = np.linspace(0, 1, 120); P("fline", 3 + 27 * t + rng.normal(0, 0.08, 120), 14 + 8 * np.sin(6 * t) + rng.normal(0, 0.08, 120))
    P("point", [8, 21, 25, 14, 9], [9, 5, 16, 22, 17]); P("point", [6.25, 19.5, 24.125], [8.5, 4.75, 18.25])
    ov = [s for k, s in S if k == "oval"]
    for s, r in zip(ov, awt(["oval %d %d %d %d" % tuple(s["b"]) for s in ov])): s["awt"] = r[0]
    return [s for _, s in S]

def main():
    S = sels(); out = {"W": W, "H": H, "pw": 0.25, "ph": 0.5, "sels": [], "masks": []}; jobs, where = [], []
    line = lambda R: " ".join([str(len(R))] + [str(len(r[0])) + " " + " ".join(f"{a!r} {b!r}" for a, b in zip(r[0], r[1])) for r in R])
    for s in S:
        ops = []; add = lambda op, o, w: ops.append({"op": op, "o": o, "want": w}); t = s["t"]; ar = is_area(s)
        if ar or len(s["xs"]) >= 3: add("circle", {}, fit_circle(s))
        if ar: add("ellipse", {}, fit_ellipse(s)); add("inverse", {}, {"rings": rings_of(~on_image(s))})
        if t not in ("line", "comp"):
            hx, hy = hull(s); add("hull", {}, {"pts": [hx, hy]}); add("rectfit", {}, fit_rect(s))
        if t in ("poly", "free", "traced", "pline", "fline"): add("spline", {}, spline(s))
        if t not in ("comp", "point"):
            for step, sm, ad in ((1.0, False, False), (0.7, True, False), (3.0, False, True), (8.5, True, True)): add("interp", {"step": step, "smooth": sm, "adjust": ad}, interpolate(s, step, sm, ad))
        if t != "comp": add("box", {}, box(s))
        if ar:
            for n in (1, 3, 7, -1, -2, -5): add("enlarge", {"n": n}, enlarge(s, n))
            for n in (1, 4): add("band", {"n": n}, band(s, n))
        if t != "comp":
            for a, im in ((30, False), (-90, False), (12.5, True)): add("rotate", {"angle": a, "image": im}, rotate(s, a, im))
            add("scale", {"sx": 1.5, "sy": 0.75, "centred": False}, scale(s, 1.5, 0.75, False))
            if ar: add("scale", {"sx": 1.4, "sy": 0.6, "centred": True}, scale(s, 1.4, 0.6, True))
        else:
            x, y = min(v for r in s["rings"] for v in r[0]), min(v for r in s["rings"] for v in r[1]); w, h = max(v for r in s["rings"] for v in r[0]) - x, max(v for r in s["rings"] for v in r[1]) - y
            for a in (30, -75.5): where.append((ops, "rotate", {"angle": a, "image": False})); jobs.append(f"turn {a} {x + w / 2.0} {y + h / 2.0} " + line(s["rings"]))
            where.append((ops, "scale", {"sx": 0.8, "sy": 0.6, "centred": False})); jobs.append("scale 0.8 0.6 0 " + line(s["rings"]))
        if t in ("line", "pline", "fline"):
            for w in (1, 3.5): add("toarea", {"width": w}, to_area(s, w))
        if ar and t != "comp": add("toline", {}, to_line(s))
        out["sels"].append({k: v for k, v in s.items() if k != "awt"} | {"ops": ops})
    for (ops, op, o), R in zip(where, awt(jobs)): ops.append({"op": op, "o": o, "want": {"rings": R, "near": 1}})
    rng = np.random.default_rng(65)
    for w, h, p in ((9, 7, 0.5), (14, 11, 0.35), (20, 16, 0.6), (30, 24, 0.5), (5, 5, 1.0), (12, 9, 0.8), (1, 4, 0.7), (40, 3, 0.5)):
        for _ in range(6):
            m = rng.random((h, w)) < p
            if m.any():                                          # SciPy: the areas joined by a corner too, and the holes joined by sides
                parts = ndimage.label(m, structure=np.ones((3, 3)))[1] + ndimage.label(np.pad(~m, 1, constant_values=True))[1] - 1
                out["masks"].append({"w": w, "h": h, "m": "".join("1" if v else "0" for v in m.ravel()), "rings": rings_of(m), "parts": int(parts)})
    path = os.path.join(HERE, "fixtures", "ij-select.json"); json.dump(out, open(path, "w"), separators=(",", ":"))
    print(len(out["sels"]), "selections,", sum(len(s["ops"]) for s in out["sels"]), "commands,", len(out["masks"]), "masks;", os.path.getsize(path), "bytes")

if __name__ == "__main__": main()
