"""ImageJ 1.54f's Analyze menu on a 32-bit image (FIJI_SPEC F.7), written again from the source in Python as a reference for Kurve's
ijMeasureSel, ijRectProfile, ijDistribution, ijCalF, ijOD and ijCalFit:

  ij/plugin/filter/Analyzer.java (saveResults: perimeter, circularity, AR, Round, Solidity, Feret, %Area; getArea), ij/gui/Roi.java,
  OvalRoi.java, EllipseRoi.java, PolygonRoi.java, ShapeRoi.java (getLength; getFeretValues, an oval's and an ellipse's own), ij/process/
  FloatStatistics.java (calculateAreaFraction, limitToThreshold), ImageStatistics.java (fitEllipse with a threshold), ij/gui/ProfilePlot.java
  (getColumnAverageProfile, getRowAverageProfile), ij/plugin/Distribution.java with ij/process/StackStatistics.java, ij/measure/
  CurveFitter.java (f), Calibration.java (od).

Known differences, by choice: an oval's FeretX and FeretY are pixels here, as every other selection's (ImageJ multiplies an oval's alone by
the pixel's size); an empty cell is not counted by %Area when there is no threshold (ImageJ counts its NaN as a value that is not 0); the
mean and SD are exact sums (ImageJ's are plain running ones: fixtures/imagej.json says how far those are).
The calibration's fits are SciPy's least squares from many starts: the least sum of squares a fit can reach (ImageJ's simplex stops near it).
The selections, the ellipse and the hull are ij_select's and ij_particles'.
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_analyze.py (writes fixtures/ij-analyze.json)."""
import os, sys, json, math
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from scipy import optimize
import ij_select as S, ij_particles as PA

F = np.float32
W, H = S.W, S.H
fin = lambda v: None if v is None or not math.isfinite(v) else float(v)

# ---------------------------------------------------------------- perimeters
def traced(xs, ys):                                             # PolygonRoi.isTraced, on the floats less their least
    n = len(xs); xs, ys = relative(xs, ys)
    if any(float(v) != int(v) for v in xs + ys): return False
    return all(xs[(i + 1) % n] == xs[i] or ys[(i + 1) % n] == ys[i] for i in range(n))
def relative(xs, ys, whole=False):                              # finishPolygon subtracts the least float; EllipseRoi.makePolygonRelative the whole bounds
    bx, by = min(xs), min(ys)
    if whole: bx, by = F(math.floor(bx)), F(math.floor(by))
    return [F(v - bx) for v in xs], [F(v - by) for v in ys]
def smoothed(x, y, pw, ph):                                     # PolygonRoi.getSmoothedPerimeter
    n = len(x); w2, h2 = pw * pw, ph * ph; t = 0.0; hy = lambda a, b: math.sqrt(a * a * w2 + b * b * h2)
    dx = float(F(F(x[0] + x[1]) + x[2])) / 3.0 - float(x[0]); dy = float(F(F(y[0] + y[1]) + y[2])) / 3.0 - float(y[0]); t += hy(dx, dy)
    for i in range(1, n - 2): t += hy(float(F(x[i + 2] - x[i - 1])) / 3.0, float(F(y[i + 2] - y[i - 1])) / 3.0)
    dx = float(x[n - 1]) - float(F(F(x[n - 3] + x[n - 2]) + x[n - 1])) / 3.0; dy = float(y[n - 1]) - float(F(F(y[n - 3] + y[n - 2]) + y[n - 1])) / 3.0; t += hy(dx, dy)
    return t + hy(float(F(x[n - 1] - x[0])), float(F(y[n - 1] - y[0])))
def plain(x, y, pw, ph):                                        # PolygonRoi.getLength of a closed float polygon
    n = len(x); t = 0.0
    for i in range(n - 1): t += math.sqrt((float(F(x[i + 1] - x[i])) * pw) ** 2 + (float(F(y[i + 1] - y[i])) * ph) ** 2)
    return t + math.sqrt((float(F(x[0] - x[-1])) * pw) ** 2 + (float(F(y[0] - y[-1])) * ph) ** 2)
def perimeter(s, pw, ph):
    t = s["t"]
    if t == "rect": return 2.0 * s["b"][2] * pw + 2.0 * s["b"][3] * ph
    if t == "oval": a = 0.5 * s["b"][2] * pw; b = 0.5 * s["b"][3] * ph; return math.pi * (3 * (a + b) - math.sqrt((3 * a + b) * (a + 3 * b)))
    if t == "comp": return sum(PA.traced_perimeter([int(v) for v in r[0]], [int(v) for v in r[1]], pw, ph) for r in s["rings"])   # ShapeRoi: a path of several, each traced
    xs, ys = [F(v) for v in s["xs"]], [F(v) for v in s["ys"]]
    if t == "traced" or t == "poly" and traced(xs, ys): xs, ys = relative(xs, ys); return PA.traced_perimeter([int(v) for v in xs], [int(v) for v in ys], pw, ph)
    if t == "free": return smoothed(*relative(xs, ys), pw, ph)
    if t == "ellipse":
        x, y = relative(xs, ys, True); n = len(x); u = 0.0
        for i in range(n): u += math.sqrt(float(F(x[(i + 1) % n] - x[i])) ** 2 * pw * pw + float(F(y[(i + 1) % n] - y[i])) ** 2 * ph * ph)
        return u
    return plain(*relative(xs, ys), pw, ph)

# ---------------------------------------------------------------- selections
def ellipse_roi(x1, y1, x2, y2, asp):                          # EllipseRoi.makeEllipse, 72 corners; its aspect ratio kept
    cx, cy = (x1 + x2) / 2.0, (y1 + y2) / 2.0; dx, dy = x2 - x1, y2 - y1; major = math.sqrt(dx * dx + dy * dy); minor = major * asp; alpha = math.atan2(dy, dx) * 180.0 / math.pi; xs, ys = [], []
    for i in range(72):
        b1 = i * 360.0 / 72 / 180.0 * math.pi; ex = math.cos(b1) * major / 2.0; ey = math.sin(b1) * minor / 2.0; b3 = math.atan2(ey, ex) + alpha / 180.0 * math.pi; rad = math.sqrt(ex * ex + ey * ey)
        xs.append(float(F(cx + math.cos(b3) * rad))); ys.append(float(F(cy + math.sin(b3) * rad)))
    return dict(t="ellipse", xs=xs, ys=ys, asp=asp)
def float_poly(s):
    if s["t"] == "comp": return [F(v) for r in s["rings"] for v in r[0]], [F(v) for r in s["rings"] for v in r[1]]
    if s["t"] in ("rect", "oval"): return S.float_poly(s)
    x, y = [F(v) for v in s["xs"]], [F(v) for v in s["ys"]]; whole = s["t"] == "ellipse"; rx, ry = relative(x, y, whole)
    bx, by = (F(math.floor(min(x))), F(math.floor(min(y)))) if whole else (min(x), min(y))
    return [F(v + bx) for v in rx], [F(v + by) for v in ry]
def feret(s, pw, ph):
    if s["t"] == "oval":                                         # OvalRoi.getFeretValues: the axes
        x, y, w, h = s["b"]; up = ph * h > pw * w
        return (h * ph if up else w * pw), (90.0 if up else 0.0), (w * pw if up else h * ph), x + (0.5 * w if up else 0), y + (h if up else 0.5 * h)
    hx, hy = PA.convex_hull([float(v) for v in float_poly(s)[0]], [float(v) for v in float_poly(s)[1]]); f = PA.feret(hx, hy, pw, ph)
    if s["t"] == "ellipse" and pw == ph:                        # EllipseRoi.getFeretValues, for square pixels
        x, y = relative([F(v) for v in s["xs"]], [F(v) for v in s["ys"]], True); mj = math.sqrt((float(x[0]) - float(x[36])) ** 2 + (float(y[0]) - float(y[36])) ** 2); f = (mj * pw, f[1], mj * s["asp"] * pw, f[3], f[4])
    return f
def hull_area(hx, hy):                                          # Analyzer.getArea of getConvexHull: (int)floor(v + 0.5)
    ix, iy = [math.floor(v + 0.5) for v in hx], [math.floor(v + 0.5) for v in hy]; c = 0
    for i in range(len(ix)): c += (ix[i] + ix[i - 1]) * (iy[i] - iy[i - 1])
    return abs(c / 2.0)

def measure(s, v, pw, ph, lim=None, thr=None, v2=None):
    """v the image (H, W) as float32, NaN empty; lim the threshold when Limit to threshold is on; thr the image's threshold; v2 Redirect to's."""
    q = v if v2 is None else v2; m = S.on_image({**s, "t": "poly"} if s["t"] == "ellipse" else s) if s["t"] != "all" else np.ones((H, W), bool)
    J, I = np.nonzero(m); y0, y1, x0, x1 = J.min(), J.max() + 1, I.min(), I.max() + 1
    use = m & np.isfinite(q)
    if lim: use &= (q >= lim[0]) & (q <= lim[1])
    n = int(use.sum())
    if not n: return {"n": 0}
    vals = [float(a) for a in q[use]]; area = n * pw * ph; mean = math.fsum(vals) / n; sd = math.sqrt(math.fsum((a - mean) ** 2 for a in vals) / (n - 1)) if n > 1 else 0.0
    if s["t"] == "all": per = 2.0 * W * pw + 2.0 * H * ph           # Kurve in X's unit (ImageJ: 2W + 2H, in pixels)
    else: per = perimeter(s, pw, ph)
    circ = 0.0 if per == 0.0 else 4.0 * math.pi * (area / (per * per)); circ = min(circ, 1.0)
    sub = m[y0:y1, x0:x1]; plain_rect = s["t"] in ("rect", "all")
    if lim:
        z = q[y0:y1, x0:x1]; sub = sub & ~((z < lim[0]) | (z > lim[1])); plain_rect = False      # fitEllipse: a NaN is neither, and stays
    mj, mn, ang = PA.ellipse(None if plain_rect else [1 if a else 0 for a in sub.ravel()], x1 - x0, y1 - y0, x0, y0)
    ps = pw if abs(pw - ph) / pw < 0.01 else 0.0; mj *= ps; mn *= ps
    r = {"t": "rect", "b": [0, 0, W, H]} if s["t"] == "all" else s; fp = float_poly(r); hx, hy = PA.convex_hull([float(a) for a in fp[0]], [float(a) for a in fp[1]]); fe = feret(r, pw, ph)
    ca = n if s["t"] == "all" else hull_area(hx, hy); tot = int(m.sum())
    k = int((m & (q >= thr[0]) & (q <= thr[1])).sum()) if thr else int((m & np.isfinite(q) & (q != 0)).sum())
    return {"n": n, "area": area, "mean": mean, "sd": sd, "min": min(vals), "max": max(vals), "perim": per, "circ": circ, "ar": fin(mj / mn) if mn else None, "round": fin(4.0 * area / (math.pi * mj * mj)) if mj else None,
            "solidity": fin(n / ca) if ca else None, "major": mj, "minor": mn, "ang": ang, "feret": fe[0], "feretangle": fe[1], "minferet": fe[2], "feretx": fe[3], "ferety": fe[4], "pct": k * 100.0 / tot}

# ---------------------------------------------------------------- a rectangle's profile, a distribution, the calibration
def rect_profile(v, b, vert):
    x, y, w, h = b; n, k = (h, w) if vert else (w, h); out = []
    for i in range(n):
        c = [float(v[y + i, x + j]) if vert else float(v[y + j, x + i]) for j in range(k)]; c = [a for a in c if a == a]; t = 0.0
        for a in c: t += a
        out.append(t / len(c) if c else None)
    return out
def distribution(data, auto, bins=None, lo=0.0, hi=0.0):
    d = [F(a) for a in data]; n = len(d)
    if auto:
        tot = F(0)
        for a in d: tot = F(tot + a)
        ave = F(tot / F(n)); var = F(0)
        for a in d: q = F(a - ave); var = F(var + F(q * q))
        with np.errstate(all="ignore"): var = F(var / F(n - 1)); sd = F(math.sqrt(var)) if var == var else F("nan"); bw = F(3.49 * float(sd) * float(F(math.pow(n, -1.0 / 3.0)))); r = float(F(F(max(d) - min(d)) / bw)) + 0.5
        bins = math.floor(r) if r == r and abs(r) != math.inf else (0 if r != r else 2147483647); lo = hi = 0.0
        if bins < 2: bins = 2
    v = [float(a) for a in d]; fixed = lo != 0 or hi != 0; mn, mx = min(v), max(v)
    if not fixed: lo, hi = mn, mx
    else: mn, mx = max(mn, lo), min(mx, hi)
    sc = bins / (hi - lo); h = [0] * bins; inn = [a for a in v if lo <= a <= hi]
    for a in inn: h[min(int(sc * (a - lo)), bins - 1)] += 1
    m = math.fsum(inn) / len(inn); return {"n": n, "nin": len(inn), "bins": bins, "start": lo, "size": (hi - lo) / bins, "counts": h, "mean": m, "sd": math.sqrt(math.fsum((a - m) ** 2 for a in inn) / (len(inn) - 1)) if len(inn) > 1 else 0.0, "min": mn, "max": mx}
def f(k, p, x):
    if k.startswith("poly"):
        t = 0.0
        for c in reversed(p): t = c + x * t
        return t
    if k == "exp": return p[0] * math.exp(p[1] * x)
    if k == "expoff": return p[0] * math.exp(-p[1] * x) + p[2]
    if k == "exprec": return p[0] * (1 - math.exp(-p[1] * x)) + p[2]
    if k == "gauss": return p[0] + (p[1] - p[0]) * math.exp(-(x - p[2]) * (x - p[2]) / (2.0 * p[3] * p[3]))
    if k == "pow": return p[0] * math.pow(x, p[1])
    if k == "log": return -1000 * p[0] if x == 0 else p[0] * math.log(p[1] * x)
    if k == "rodbard": return p[3] + (p[0] - p[3]) / (1.0 + math.pow(x / p[2], p[1]))
    if k == "gammav": return 0.0 if p[0] >= x else p[1] * math.pow(x - p[0], p[2]) * math.exp(-(x - p[0]) / p[3])
    if k == "log2": return p[0] + p[1] * math.log(x - p[2]) if x > p[2] else float("nan")
CAL = {"poly1": [2.5, -0.04], "poly2": [1, 0.2, -0.0008], "poly3": [3, -0.1, 0.002, -5e-6], "poly4": [0.5, 0.3, -0.004, 2e-5, -4e-8], "exp": [2.0, 0.015], "pow": [0.8, 0.62], "log": [1.7, 0.9], "rodbard": [0.05, 1.6, 90.0, 3.2],
       "gammav": [2.0, 0.05, 1.8, 35.0], "log2": [0.4, 1.2, 3.0], "expoff": [4.0, 0.02, 0.7], "gauss": [0.3, 2.6, 110.0, 40.0], "exprec": [3.1, 0.018, 0.4]}
def least(k, X, Y, p0, rng):                                    # the least sum of squares from the true parameters and many starts about them
    if k.startswith("poly"): A = np.vander(np.array(X) / 128.0, len(p0), increasing=True); c, *_ = np.linalg.lstsq(A, np.array(Y), rcond=None); r = A @ c - Y; return float(r @ r)
    sc = np.array([abs(a) or 1.0 for a in p0]); best = math.inf
    def res(q):
        out = []
        for x, y in zip(X, Y):
            try: a = f(k, list(q * sc), x) - y
            except (ValueError, OverflowError, ZeroDivisionError): a = 1e6
            out.append(a if isinstance(a, float) and math.isfinite(a) else 1e6)
        return np.array(out)
    for i in range(24):
        q0 = np.array(p0) / sc * (1 if i == 0 else np.exp(rng.normal(0, 0.35, len(p0))))
        try: r = optimize.least_squares(res, q0, xtol=1e-15, ftol=1e-15, gtol=1e-15, max_nfev=4000)
        except Exception: continue
        best = min(best, 2.0 * r.cost)
    return best

def main():
    rng = np.random.default_rng(71); yy, xx = np.mgrid[0:H, 0:W]
    v = (40 * np.exp(-((xx - 16) ** 2 + (yy - 13) ** 2) / 40) + rng.normal(8, 3, (H, W))).astype(F); v[rng.random((H, W)) < 0.03] = np.nan; v[rng.random((H, W)) < 0.04] = 0
    v2 = (rng.normal(100, 20, (H, W)) + 2 * xx).astype(F); full = np.where(np.isfinite(v), v, F(9)).astype(F)
    sels = [s for s in S.sels() if S.is_area(s)] + [dict(t="poly", xs=[3.5, 12.5, 12.5, 7.5, 7.5, 3.5], ys=[4.5, 4.5, 9.5, 9.5, 20.5, 20.5]), ellipse_roi(6.0, 9.0, 27.5, 18.25, 0.45), ellipse_roi(15.0, 4.0, 15.0, 24.0, 0.8), dict(t="all")]
    out = {"W": W, "H": H, "z": [fin(a) for a in v.ravel()], "z2": [float(a) for a in v2.ravel()], "full": [float(a) for a in full.ravel()], "thr": [12.0, 31.5], "sels": [], "rects": [], "dists": [], "cal": [], "od": []}
    thr = out["thr"]
    for s in sels:
        w = {"sq": measure(s, v, 0.25, 0.25), "ob": measure(s, v, 0.25, 0.5), "lim": measure(s, full, 0.25, 0.25, lim=thr, thr=thr), "thr": measure(s, v, 0.25, 0.25, thr=thr), "red": measure(s, v, 0.25, 0.25, v2=v2)}
        out["sels"].append({k: q for k, q in s.items() if k != "awt"} | {"want": w})
    for b in ([3, 4, 12, 9], [0, 0, W, H], [20, 10, 1, 14], [5, 20, 25, 1]):
        for vert in (False, True): out["rects"].append({"b": b, "vert": vert, "v": rect_profile(v, b, vert)})
    data = {"spread": rng.lognormal(1.0, 0.6, 180), "few": [3.0, 3.5, 9.25], "one": [4.5, 4.5, 7.0, 8.0, 8.5, 8.5, 8.5], "large": rng.normal(1e6, 40, 60), "neg": rng.normal(0, 1, 500)}
    for nm, d in data.items():
        d = [float(a) for a in d]; lo, hi = sorted([float(np.percentile(d, 10)), float(np.percentile(d, 80))])
        for kw in (dict(auto=True), dict(auto=False, bins=7), dict(auto=False, bins=12, lo=round(lo, 2), hi=round(hi, 2) + 0.5)): out["dists"].append({"name": nm, "v": d, "o": kw, "want": distribution(d, **kw)})
    for k, p in CAL.items():
        xs = [float(a) for a in ((4, 12, 30, 55, 90, 128, 170, 210, 250))]; ev = [0.0, 1.0, 17.0, 64.0, 127.5, 255.0]
        g = lambda x: (fin(f(k, p, x)) if not (k == "pow" and x == 0) else 0.0)
        ys = [f(k, p, x) for x in xs]; sp = max(ys) - min(ys); noisy = [y + sp * 0.02 * float(rng.normal()) for y in ys]
        out["cal"].append({"fn": k, "p": p, "x": ev, "f": [g(x) for x in ev], "X": xs, "Y": ys, "N": noisy, "sse": least(k, xs, noisy, p, rng)})
    out["od"] = [0.434294481 * math.log(255.0 / (0.5 if i == 0 else float(i))) for i in range(256)]
    path = os.path.join(HERE, "fixtures", "ij-analyze.json"); json.dump(out, open(path, "w"), separators=(",", ":"))
    print(len(out["sels"]), "selections,", len(out["rects"]), "profiles,", len(out["dists"]), "distributions,", len(out["cal"]), "functions;", os.path.getsize(path), "bytes")

if __name__ == "__main__": main()
