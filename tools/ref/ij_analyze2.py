"""ImageJ 1.54f's Straighten and the rest of Analyze (FIJI_SPEC F.7, its second half), written again from the source in Python as a
reference for Kurve's ijStraighten, ijBoxCount, ijLineGraph, ijGrid, ijCalBar and ijGelLanes:

  ij/plugin/Straightener.java with ij/gui/PolygonRoi.java (fitSplineForStraightening, getEquidistantPoints, setSpline's bounds) and
  ij/plugin/Selection.java (a freehand line's Fit Spline), ij/plugin/filter/FractalBoxCounter.java, ij/plugin/filter/LineGraphAnalyzer.java,
  ij/plugin/Grid.java, ij/plugin/CalibrationBar.java, ij/plugin/GelAnalyzer.java (plotLanes, od) with FloatProcessor.create8BitImage and
  invert. The spline is ij_select's, the bilinear reading ij_tools'. Everything is in ImageJ's pixels (y down).
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_analyze2.py (writes fixtures/ij-analyze2.json)."""
import os, sys, json, math
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
import ij_select as S, ij_tools as T

F = np.float32
jround = lambda v: math.floor(v + 0.5)
fin = lambda v: float(v) if math.isfinite(v) else None

# ---------------------------------------------------------------- Straighten
class Line:                                                     # a PolygonRoi POLYLINE: nodes xpf, ypf less a base; perhaps a spline
    def __init__(self, xs, ys): xs, ys = S.fl(xs), S.fl(ys); self.bx, self.by = min(xs), min(ys); self.x = [F(v - self.bx) for v in xs]; self.y = [F(v - self.by) for v in ys]; self.s = None
    def spline(self, N):                                        # getSpline
        x, y = self.x, self.y; pos = [F(0)]; last = F(0)
        for i in range(1, len(x)):
            dx, dy = F(x[i] - x[i - 1]), F(y[i] - y[i - 1]); d = F(math.sqrt(math.sqrt(float(F(F(dx * dx) + F(dy * dy)))))); d = F(0.001) if d < F(0.001) else d; last = F(last + d); pos.append(last)
        a, b = S.Spline(pos, x, False), S.Spline(pos, y, False); sc = float(last) / (N - 1); return [F(a.at(i * sc)) for i in range(N)], [F(b.at(i * sc)) for i in range(N)]
    def set_spline(self, sx, sy):                               # setSpline: the bounds are the spline's, the nodes moved with them
        X = [F(v + F(self.bx)) for v in sx]; Y = [F(v + F(self.by)) for v in sy]; mx, my = min(X), min(Y); n0, m0 = sx[0], sy[0]
        sx = [F(v - mx) for v in X]; sy = [F(v - my) for v in Y]; self.x = [F(v - F(n0 - sx[0])) for v in self.x]; self.y = [F(v - F(m0 - sy[0])) for v in self.y]; self.bx, self.by = mx, my; self.s = (sx, sy)
def equidistant(xp, yp, seg):
    n = len(xp); length = S.poly_len(xp, yp, False); no = jround(length / seg) + 1; step = length / (no - 1); xo, yo = [xp[0]], [yp[0]]; read = 0.0; x2, y2 = float(xp[0]), float(yp[0])
    for i in range(1, n):
        x1, y1 = x2, y2; x2, y2 = float(xp[i]), float(yp[i]); dx, dy = x2 - x1, y2 - y1; d = math.sqrt(dx * dx + dy * dy); read += d; over = read - len(xo) * step
        while (over >= 0.0 or i == n - 1) and len(xo) < no:
            t = 0.0 if d == 0 else over / d; xo.append(F(x2 - t * dx)); yo.append(F(y2 - t * dy)); over -= step
    return xo, yo, step
def straighten(v, W, H, pts, free, width):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; r = Line(xs, ys)
    if free and len(xs) > 3:                                    # Straightener runs Fit Spline first, then takes the spline off again
        x0, y0 = [F(a + r.bx) for a in r.x], [F(a + r.by) for a in r.y]; tx, ty = S.trim(x0, y0, S.smooth_len(r.x, r.y, False), True); r = Line(tx, ty)
        r.set_spline(*r.spline(max(100, int(S.poly_len(r.x, r.y, False) / 2.0))))
    sx, sy = r.spline(int(S.poly_len(r.x, r.y, False) * 2) + 1); ex, ey, step = equidistant(sx, sy, 1.0); r.set_spline(ex, ey)
    px, py = [F(a + F(r.bx)) for a in r.s[0]], [F(a + F(r.by)) for a in r.s[1]]; n = len(px); out = np.zeros((width, n), F); x2, y2 = float(F(px[0] - F(px[1] - px[0]))), float(F(py[0] - F(py[1] - py[0])))
    for i in range(n):
        x1, y1 = x2, y2; x2, y2 = float(px[i]), float(py[i])
        if width == 1: out[0, i] = T.interp(v, W, H, x2, y2); continue
        dx, dy = x2 - x1, y1 - y2; ln = float(F(math.sqrt(dx * dx + dy * dy))); dx /= ln; dy /= ln; x, y = x2 - dy * (width - 1) / 2.0, y2 - dx * (width - 1) / 2.0
        for j in range(width): out[j, i] = T.interp(v, W, H, x, y); x += dy; y += dx
    return out, step

# ---------------------------------------------------------------- Fractal Box Count
def boxes(m, sizes):
    H, W = m.shape; left = 0
    while not m[:, left].any(): left += 1
    top = 0
    while not m[top, left:].any(): top += 1
    right = W
    while not m[top:, right - 1].any(): right -= 1
    bottom = H
    while not m[bottom - 1, left:right].any(): bottom -= 1
    rw, rh = right - left, bottom - top; out = []
    for size in sizes:
        x, y = left, top; w, h = min(size, rw), min(size, rh); n = 0; done = False
        while not done:
            if m[y:y + h, x:x + w].any(): n += 1
            x += size
            if x + size >= right:
                w = right - x
                if x >= right:
                    w = size; x = left; y += size
                    if y + size >= bottom: h = bottom - y
                    done = y >= bottom
        out.append(n)
    lx = [float(F(math.log(s))) for s in sizes]; ly = [float(F(math.log(c))) for c in out]; n = len(lx); mx, my = math.fsum(lx) / n, math.fsum(ly) / n
    return out, -math.fsum((a - mx) * (b - my) for a, b in zip(lx, ly)) / math.fsum((a - mx) ** 2 for a in lx)

# ---------------------------------------------------------------- Analyze Line Graph
def line_graph(v, W, H, lo, hi, rect):
    data, clo, chi = [], [], []; xs = -1; nan = float("nan"); nX = 0
    def add(n, x, a, b):
        if n < 0: data.append([]); clo.append(a); chi.append(b); n = len(data) - 1
        while len(data[n]) < x: data[n].append(nan)
        data[n].append(float(F(F(0.5) * F(F(a) + F(b))))); clo[n] = a; chi[n] = b
    def ahead(arr, x):
        c = 0; sx = sy = sxy = sx2 = 0.0; fx = 0.0; fy = nan; i = 0; ix = x - 1
        while ix >= 0:
            if ix < len(arr):
                y = arr[ix]
                if y != y and ix < x - 10 and i == 0: return nan
                if ix < x - 10: break
                if y == y:
                    c += 1; sx += ix; sy += y; sxy += ix * y; sx2 += ix * ix; i += 1
                    if fy != fy: fx, fy = float(ix), y
            ix -= 1
        if c <= 0: return nan
        a, b = sxy - sx * sy / c, sx2 - sx * sx / c; s = a / b if b else (nan if a == 0 else math.copysign(math.inf, a))
        if s != s and abs(x - fx) <= 3: s = 0.0
        return float(F(fy + s * (x - fx)))
    rx, ry, rw, rh = rect
    for x in range(rx, rx + rw):
        A, B = [], []; last = False
        for y in range(ry, ry + rh):
            t = float(v[y * W + x]); fg = lo <= t <= hi
            if fg:
                if not last:
                    A.append(float(y)); last = True
                    if xs < 0: xs = x
            elif last: B.append(float(y - 1)); last = False
        if len(A) > len(B): B.append(float(ry + rh - 1))
        if xs >= 0: nX += 1
        X = x - xs
        if A:
            miss = [sum(1 for ix in range(X - 1, max(-1, X - 11), -1) if ix >= len(a) or a[ix] != a[ix]) for a in data]
            for n in sorted(range(len(miss)), key=lambda i: miss[i]):
                e = ahead(data[n], X); best = sys.float_info.max; at = -1
                for j in range(len(A)):
                    yv = float(F(F(0.5) * F(F(A[j]) + F(B[j])))); d = abs(e - yv); tol = B[j] - A[j] + 1; d = math.sqrt(d * d + tol * tol) - tol; ov = nan
                    if clo[n] == clo[n]:
                        ov = min(chi[n] - A[j], B[j] - clo[n])                                # NaN when that point is used already: no continuation
                        if A[j] != A[j]: ov = nan
                        if ov >= -1: d *= 0.2
                    if d < best and (d <= 10 or ov > -1): best = d; at = j
                if at >= 0: add(n, X, A[at], B[at]); A[at] = nan
            for j in range(len(A)):
                if A[j] == A[j]:
                    for n in range(len(data)):
                        if len(data[n]) < X - 10: add(n, X, A[j], B[j]); A[j] = nan; break
                if A[j] == A[j]: add(-1, X, A[j], B[j])
        for n in range(len(data)):
            if len(data[n]) < X: clo[n] = nan
    cnt = [sum(1 for q in a if q == q) for a in data]; order = sorted(range(len(cnt)), key=lambda i: cnt[i])[::-1]
    return {"x0": xs, "curves": [[fin(q) for q in data[i]] for i in order], "n": [cnt[i] for i in order]}

# ---------------------------------------------------------------- Grid, Calibration Bar, Gels
def grid(W, H, pw, ph, t, area, centred, off, bold):
    mn = W * H / 50000.0; mn = 50.0 if t == "crosses" and mn < 50 else (16.0 if mn < 16 else mn)
    if area / (pw * ph) < mn: return None
    ts = math.sqrt(area); tw, th = ts / pw, ts / ph
    if centred: xs, ys = jround(math.fmod(W, tw) / 2.0), jround(math.fmod(H, th) / 2.0)
    elif off: xs, ys = int(off[0] * tw), int(off[1] * th)
    else: xs, ys = int(tw / 2.0 + 0.5), int(th / 2.0 + 0.5)
    nv, nh = int((W - xs) / tw) + 1, int((H - ys) / th) + 1; r = (0.01 if t == "points" else 0.1) * tw; r = max(r, 1.0); r = r * 1.5 if bold and t == "points" else r
    return {"xs": [xs + i * tw for i in range(nv)], "ys": [ys + i * th for i in range(nh)], "arm": max(3.0, 0.1 * tw), "r": r}
def cal_bar(W, H, z, n, font, loc, mn, mx, widths, sel=None):
    pad = max(4, (W + H) // 100); mw = 0
    for w in widths: mw = w + 5 if w > mw else mw
    ww = int(10 * z) + 5 + int(12 * z) + mw + int(5 * z); hh = int(128 * z + 2 * int(10 * z))
    x, y = {"ur": (W - pad - ww, pad), "ul": (pad, pad), "ll": (pad, H - hh - int(pad * z)), "lr": (W - ww - pad, H - hh - pad), "sel": sel}[loc]
    bx, by = int(10 * z) + x, int(10 * z) + y; st = 128 * z / (n - 1) if n > 2 else 128 * z; k = int(128 * z); cols = [None] * k
    for i in range(k): cols[k - 1 - i] = min(255, jround(i * 256.0 / (128 * z)))
    return {"bg": [x, y, ww, hh], "bar": [bx, by, int(12 * z), k], "cols": cols, "ly": [jround(by + 128 * z - i * st - 1) for i in range(n)], "lx": bx + int(12 * z) + 5, "lv": [mn + (mx - mn) / (n - 1) * i for i in range(n)], "font": 9 if font < 9 else int(font * z)}
def gel(v, W, H, first, at, vert, od, invert, lo, hi):
    a = np.array(v, F).reshape(H, W)
    if od:
        d = (a.astype(float) - lo); d = np.where(np.isnan(d), 0, np.maximum(d, 0)); b = np.minimum(255, np.floor(d * (255.0 / (hi - lo)) + 0.5)); a = (255 - b if invert else b).astype(F)
    elif invert: mn, mx = np.nanmin(a), np.nanmax(a); a = (F(mx) - (a - F(mn))).astype(F)
    x0, y0, w, h = first; out = []
    for p in at:
        if vert: q = np.rot90(a)[W - p - w:W - p, y0:y0 + h]                              # rotateLeft, then the lane is a row of columns
        else: q = a[p:p + h, x0:x0 + w]
        pr = []
        for i in range(q.shape[1]):
            t = 0.0; c = 0
            for j in range(q.shape[0]):
                if q[j, i] == q[j, i]: t += float(q[j, i]); c += 1
            m = t / c; pr.append(0.434294481 * math.log(255.0 / (255.0 - m)) if od else m)
        out.append(pr)
    return out

def main():
    rng = np.random.default_rng(83); W, H = 60, 44; yy, xx = np.mgrid[0:H, 0:W]; curve = 22 + 9 * np.sin(xx / 9.0)
    v = (300 * np.exp(-((yy - curve) / 2.2) ** 2 / 2) + rng.normal(20, 5, (H, W))).astype(F); v[4, 7] = np.nan; flat = v.ravel()
    out = {"W": W, "H": H, "v": [fin(a) for a in flat], "straight": [], "boxes": [], "graphs": [], "grids": [], "bars": [], "gels": []}
    t = np.linspace(0, 1, 150); hand = [[float(3 + 52 * q + a), float(22 + 9 * math.sin((3 + 52 * q) / 9) + b)] for q, a, b in zip(t, rng.normal(0, 0.15, 150), rng.normal(0, 0.15, 150))]
    lines = [([[5, 10], [50, 33]], False), ([[8, 30], [8, 5]], False), ([[4, 26], [14, 31], [28, 20], [42, 14], [55, 25]], False), ([[10.25, 5.5], [30.75, 38.125]], False), (hand, True), ([[2, 3], [57, 3]], False)]
    for pts, free in lines:
        for w in (1, 6, 15): z, st = straighten(flat, W, H, pts, free, w); out["straight"].append({"pts": pts, "free": free, "width": w, "n": z.shape[1], "step": st, "z": [fin(a) for a in z.ravel()]})
    disc = np.hypot(xx - 30, yy - 20) < 15; rim = disc & ~(np.hypot(xx - 30, yy - 20) < 14); dust = rng.random((H, W)) < 0.08; carpet = np.array([[not any((x // 3 ** k) % 3 == 1 and (y // 3 ** k) % 3 == 1 for k in range(4)) for x in range(W)] for y in range(H)])
    for m in (disc, rim, dust, carpet, ~disc, yy == 9):
        for sz in ([2, 3, 4, 6, 8, 12, 16, 32, 64], [1, 2, 4, 8]): c, D = boxes(m, sz); out["boxes"].append({"m": "".join("1" if q else "0" for q in m.ravel()), "sizes": sz, "counts": c, "D": D})
    g = np.full((H, W), 255.0, F)
    for k, fn in enumerate((lambda x: 8 + 0.35 * x, lambda x: 36 - 0.5 * x, lambda x: 30 + 6 * math.sin(x / 5))):
        for x in range(W):
            if (k, x // 6) in ((0, 3), (2, 7)): continue                                    # gaps
            c = fn(x); g[max(0, int(c)):int(c) + 2, x] = 10
    g[2, 50:] = 0; g[40:, 0:3] = 0
    sp = np.where(rng.random((H, W)) < 0.02, F(5), g).astype(F)
    for im in (g, sp):
        for rect in ([0, 0, W, H], [6, 3, 40, 30]): out["graphs"].append({"v": [float(a) for a in im.ravel()], "lo": -1.0, "hi": 127.5, "rect": rect, "want": line_graph(im.ravel(), W, H, -1.0, 127.5, rect)})
    for a in ((64, 64, 0.125, 0.125, "lines", 0.8, False, None, False), (640, 480, 1, 1, "crosses", 3000, True, None, False), (100, 80, 0.5, 0.25, "points", 12.5, False, [0.3, 0.9], True), (100, 80, 0.5, 0.25, "circles", 40, True, None, True), (64, 64, 0.125, 0.125, "hlines", 0.1, False, None, False)): out["grids"].append({"a": a, "want": grid(*a)})
    for a in ((512, 400, 1, 5, 12, "ur", 0, 250, [18, 24, 30, 30, 30]), (300, 300, 1.7, 3, 8, "ll", -3, 9, [12, 7, 7]), (64, 64, 0.35, 2, 12, "lr", 200, 58400, [9, 15]), (256, 256, 1, 6, 14, "ul", 0, 1, [25] * 6), (256, 256, 0.8, 5, 12, "sel", 0, 1, [25, 20, 30, 28, 40], [31, 47])): out["bars"].append({"a": a, "want": cal_bar(*a)})
    for od in (False, True):
        for inv in (False, True): out["gels"].append({"first": [6, 3, 7, 36], "at": [6, 20, 41], "vert": True, "od": od, "invert": inv, "lo": -10.0, "hi": 400.0, "want": gel(flat, W, H, [6, 3, 7, 36], [6, 20, 41], True, od, inv, -10.0, 400.0)}); out["gels"].append({"first": [2, 5, 50, 6], "at": [5, 18, 30], "vert": False, "od": od, "invert": inv, "lo": -10.0, "hi": 400.0, "want": gel(flat, W, H, [2, 5, 50, 6], [5, 18, 30], False, od, inv, -10.0, 400.0)})
    path = os.path.join(HERE, "fixtures", "ij-analyze2.json"); json.dump(out, open(path, "w"), separators=(",", ":"))
    print({k: len(q) for k, q in out.items() if isinstance(q, list) and k != "v"}, os.path.getsize(path), "bytes")

if __name__ == "__main__": main()
