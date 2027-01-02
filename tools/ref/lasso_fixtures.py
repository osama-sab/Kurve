"""Points inside a drawn line (COVERAGE_SPEC C.4): the reference for lassoIn, and fixtures/lasso.json.

Lines that do not cross themselves: matplotlib's Path.contains_points. Lines that do (freehand, ends overlapping): matplotlib counts crossings there (even and
odd), Kurve the winding number, so the reference is the winding number again in exact fractions. Points nearer an edge than 1e-9 are left out.

Usage: PYREF=… python3.13 -I tools/ref/lasso_fixtures.py
"""
import os, sys, json
from fractions import Fraction as Fr
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from matplotlib.path import Path
from shapely.geometry import LineString, Polygon, Point
rng = np.random.default_rng(41); cases = []
def winding(P, x, y):
    w = 0; n = len(P); x, y = Fr(float(x)), Fr(float(y)); Q = [(Fr(float(a)), Fr(float(b))) for a, b in P]
    for i in range(n):
        (a, b), (c, d) = Q[i], Q[(i + 1) % n]; s = (c - a) * (y - b) - (x - a) * (d - b)
        if b <= y < d and s > 0: w += 1
        elif d <= y < b and s < 0: w -= 1
    return w
for k in range(40):
    n = int(rng.integers(3, 60)); r = 80 + 60 * rng.random(n); a = np.sort(rng.random(n)) * 2 * np.pi; P = np.c_[200 + r * np.cos(a), 150 + r * np.sin(a)].round(2)
    if k % 2:   # freehand: gone round one and a quarter times, wobbling
        m = 90; a = np.linspace(0, 2.5 * np.pi, m); r = 110 + 25 * np.sin(3 * a) + 6 * rng.standard_normal(m); P = np.c_[200 + r * np.cos(a), 150 + r * np.sin(a)].round(2)
    X = np.c_[rng.uniform(20, 380, 400), rng.uniform(0, 300, 400)].round(3); ring = LineString(np.r_[P, P[:1]]); X = np.array([q for q in X if ring.distance(Point(q)) > 1e-9]); W = [winding(P, *q) != 0 for q in X]
    if Polygon(P).is_valid: M = Path(np.r_[P, P[:1]], closed=True).contains_points(X); assert list(M) == W, k; by = "matplotlib"
    else: by = "winding"
    cases.append(dict(by=by, p=P.tolist(), x=X[:, 0].tolist(), y=X[:, 1].tolist(), want=[i for i, v in enumerate(W) if v]))
json.dump(cases, open(os.path.join(here, "fixtures", "lasso.json"), "w"), separators=(",", ":")); print(len(cases), "lines,", sum(c["by"] == "matplotlib" for c in cases), "by matplotlib;", sum(len(c["x"]) for c in cases), "points,", sum(len(c["want"]) for c in cases), "inside")
