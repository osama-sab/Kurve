"""Loops (COVERAGE_SPEC C.3): the reference for enclosed and alongCurve, and fixtures/loops.json.

Areas and lobes by shapely 2 (GEOS): a cycle's points closed into a line, noded where it crosses itself (unary_union), polygonize's faces, each face's sign and
count the winding number of the line about a point inside it; the sum of winding × face is the signed area. Areas also in exact fractions (the shoelace formula),
against which Kurve is held to a few parts in 10¹⁵. Errors by pushing 4000 draws of the Y errors through the exact sum (to 5 %) and by the weights in NumPy.
Along the curve: SciPy's splprep (k = 3, s = 0, whose knots are not-a-knot's) and numpy.interp with the same parameter.

Usage: PYREF=… python3.13 -I tools/ref/loop_fixtures.py
"""
import os, sys, json
from fractions import Fraction as Fr
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy.interpolate import splprep, splev, PchipInterpolator, Akima1DInterpolator
from shapely.geometry import LineString
from shapely.ops import unary_union, polygonize

def exact(X, Y):
    x, y = [Fr(float(v)) for v in X], [Fr(float(v)) for v in Y]; n = len(x)
    return float(sum(x[i] * y[(i + 1) % n] - x[(i + 1) % n] * y[i] for i in range(n)) / 2)
def winding(X, Y, px, py):
    w, n = 0, len(X)
    for i in range(n):
        a, b = (X[i], Y[i]), (X[(i + 1) % n], Y[(i + 1) % n]); c = (b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])
        if a[1] <= py < b[1] and c > 0: w += 1
        elif b[1] <= py < a[1] and c < 0: w -= 1
    return w
def faces(X, Y):
    P = list(zip(map(float, X), map(float, Y))); F = list(polygonize(unary_union(LineString(P + [P[0]])))); out = []
    for f in F:
        q = f.representative_point(); w = winding(X, Y, q.x, q.y)
        if w: out += [float(np.sign(w)) * f.area] * abs(w)   # a face gone round twice is two loops
    return out
def sweep(pts, n, f):
    X, Y = [], []
    for k in range(len(pts) - 1):
        a, b = pts[k], pts[k + 1]
        for i in range(1 if k else 0, n + 1): h = a + (b - a) * i / n; X.append(h); Y.append(f(h, np.sign(b - a), k))
    return np.array(X), np.array(Y)

rng = np.random.default_rng(31); cases = []
def case(name, X, Y, cyc, e=None, o=None):
    """cyc: the cycles expected, each [i0, i1] in points, both ends in"""
    want = []
    for a, b in cyc:
        x, y = X[a:b + 1], Y[a:b + 1]; L = faces(x, y); big = max(map(abs, L), default=0); r = dict(i0=a, i1=b, area=exact(x, y), pos=sum(v for v in L if v > 0), neg=sum(v for v in L if v < 0), lobes=int(sum(abs(v) >= 0.01 * big for v in L)), scale=float(np.sum(np.abs(np.diff(x))) * (y.max() - y.min())))
        if e is not None: q = e[a:b + 1]; w = (np.roll(x, 1) - np.roll(x, -1)) / 2; r["err"] = float(np.sqrt(np.sum((w * q) ** 2))); d = np.array([np.sum((np.roll(x, 1) - np.roll(x, -1)) / 2 * (rng.standard_normal(len(x)) * q)) for _ in range(4000)]); assert abs(d.std() / r["err"] - 1) < 0.05
        want.append(r)
    cases.append(dict(name=name, x=[float(v) for v in X], y=[float(v) for v in Y], e=None if e is None else [float(v) for v in e], o=o or {}, want=want))
n = 200; t = np.arange(n) * 2 * np.pi / n; th = lambda H, s, k: np.tanh((H - s * 0.2) * 8)
X, Y = np.cos(t) * 3 + 0.5, np.sin(t) * 2 + 1000; case("an ellipse far from Y = 0", X, Y, [[0, n - 1]], e=0.01 + 0.01 * rng.random(n)); case("the same the other way", X[::-1], Y[::-1], [[0, n - 1]])
case("a figure of eight", np.sin(t), np.sin(2 * t) / 2, [[0, n - 1]]); case("a figure of eight, unequal halves", np.cos(t), np.sin(2 * t) * (1 + 0.4 * np.cos(t)), [[0, n - 1]])
X, Y = sweep([0, 1, -1, 1], 100, lambda H, s, k: np.tanh(3 * H) if k == 0 else th(H, s, k)); case("magnetised from zero, then the loop", X, Y, [[100, 300]])
X, Y = sweep([1, -1, 1, -1, 1, -1, 1], 80, lambda H, s, k: th(H, s, k) * (1 + 0.1 * (k // 2))); case("three cycles, each larger", X, Y, [[0, 160], [160, 320], [320, 480]])
X, Y = sweep([0, 1, -1, 1, -1, 0], 60, th); case("a voltammogram of two cycles from 0", X, Y, [[0, 150], [150, 300]]); case("… as one", X, Y, [[0, len(X) - 1]], o=dict(whole=True))
X, Y = sweep([1, -1, 1], 400, th); Y = Y + 0.003 * rng.standard_normal(len(Y)); Y[-1] = Y[0]; case("noise where the branches lie on each other", X, Y, [[0, 800]])
X, Y = sweep([1, -1, 1], 150, lambda H, s, k: np.tanh(4 * H) - s * 0.1 * np.cos(1.5 * np.pi * H)); case("a loop of three lobes", X, Y, [[0, 300]])
X = np.array([0., 4, 4, 0, 0]); Y = np.array([0., 0, 3, 3, 0]); case("a rectangle closed by its own last point", X, Y, [[0, 4]])

along = []
def add(name, x, y, m, by):
    x, y = np.asarray(x, float), np.asarray(y, float); d = np.ones(len(x) - 1) if by == "order" else np.hypot(np.diff(x) / np.ptp(x), np.diff(y) / np.ptp(y)); u = np.concatenate([[0], np.cumsum(d)]); at = np.linspace(0, u[-1], m); out = {}
    tck, _ = splprep([x, y], u=u, k=3, s=0); out["notaknot"] = [v.tolist() for v in splev(at, tck)]; out["linear"] = [np.interp(at, u, x).tolist(), np.interp(at, u, y).tolist()]
    out["pchip"] = [PchipInterpolator(u, x)(at).tolist(), PchipInterpolator(u, y)(at).tolist()]; out["akima"] = [Akima1DInterpolator(u, x)(at).tolist(), Akima1DInterpolator(u, y)(at).tolist()]
    along.append(dict(name=name, x=x.tolist(), y=y.tolist(), n=m, by=by, want=out))
t = np.linspace(0, 2 * np.pi, 14); add("a circle of 14 points", np.cos(t), np.sin(t), 101, "length"); add("the same by order", np.cos(t), np.sin(t), 101, "order")
t = np.linspace(0, 6 * np.pi, 60); add("a spiral, X in thousands", 1000 * t * np.cos(t), t * np.sin(t), 333, "length"); X, Y = sweep([1, -1, 1], 15, th); add("a hysteresis loop", X, Y, 200, "length")
json.dump(dict(cases=cases, along=along), open(os.path.join(here, "fixtures", "loops.json"), "w"), separators=(",", ":"))
print(len(cases), "curves,", len(along), "along;", os.path.getsize(os.path.join(here, "fixtures", "loops.json")), "bytes"); print("\n".join(f"{c['name']}: " + "; ".join(f"{w['area']:.6g} ({w['pos']:.5g} {w['neg']:.5g}, {w['lobes']})" for w in c["want"]) for c in cases))
