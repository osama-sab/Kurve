"""Two columns' distribution (COVERAGE_SPEC C.11): the reference for hist2d and kde2, fixtures/dist2.json.

Counts by numpy.histogram2d on the same edges, values on the edges and on the last one among them; densities on a grid and at the points by the sum of the kernels
in extended precision (80 bits), with Scott's rule or a bandwidth typed per axis. scipy.stats.gaussian_kde has to agree to 1e-11 of the highest: on a cloud far from
zero it is 5e-13 off itself (40-digit mpmath), too much to judge the last digits by.

Usage: PYREF=... python3.13 -I tools/ref/dist2_fixtures.py [--check]
"""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(here, "fixtures", "dist2.json")
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy.stats import gaussian_kde
rng = np.random.default_rng(311); H, K = [], []
def cloud(k, n):
    u, v = rng.normal(size=n), rng.normal(size=n); r = [0, .6, -.95, .3][k % 4]; x = [120, 0, 5e5, -3][k % 4] + [20, 1, 300, 1e-3][k % 4] * u; y = [300, 8, 0, 2][k % 4] + [25, 1, 1e-6, 4][k % 4] * (r * u + np.sqrt(1 - r * r) * v)
    return x, y
for k in range(16):
    n = [50, 400, 1200][k % 3]; x, y = cloud(k, n); ox, oy = {"rule": "n", "n": int(rng.integers(3, 30))}, {"rule": "n", "n": int(rng.integers(3, 30))}
    if k % 2: x, y = np.round(rng.integers(0, 20, n) * 0.5, 6), np.round(rng.integers(-10, 10, n) * 0.1, 6); ox, oy = {"rule": "w", "w": 0.5, "start": 0}, {"rule": "w", "w": 0.25, "start": -1}   # values that lie on edges
    def edges(v, o):   # as histBins lays them: start + i w
        a = o.get("start", v.min()); w = o.get("w", (v.max() - a) / o["n"] if "n" in o else None); m = o["n"] if "n" in o else max(1, int(np.ceil((v.max() - a) / w - 1e-9))); return np.array([a + i * w for i in range(m + 1)])
    ex, ey = edges(x, ox), edges(y, oy); z, _, _ = np.histogram2d(x, y, bins=[ex, ey]); H.append({"x": x.tolist(), "y": y.tolist(), "ox": ox, "oy": oy, "ex": ex.tolist(), "ey": ey.tolist(), "z": z.T.astype(int).ravel().tolist()})
for k in range(10):
    n = [5, 60, 500][k % 3]; x, y = cloud(k, n); nx, ny = 24, 17; bw = None if k % 3 < 2 else [float(x.std() * .2), float(y.std() * .4)]
    gx, gy = np.linspace(x.min() - x.std() * .5, x.max() + x.std() * .5, nx), np.linspace(y.min() - y.std() * .5, y.max() + y.std() * .5, ny); X, Y = np.meshgrid(gx, gy)
    L = np.longdouble; u, v = x.astype(L), y.astype(L)
    if bw is None: a, b = u - u.mean(), v - v.mean(); f2 = L(n) ** (-L(1) / 3) / (n - 1); A, B, C = (a * a).sum() * f2, (b * b).sum() * f2, (a * b).sum() * f2
    else: A, B, C = L(bw[0]) ** 2, L(bw[1]) ** 2, L(0)
    D = A * B - C * C; f = lambda p, q: np.array([np.exp(-((s - u) ** 2 * B - 2 * (s - u) * (t - v) * C + (t - v) ** 2 * A) / (2 * D)).sum() for s, t in zip(p.astype(L), q.astype(L))]) / (2 * L("3.14159265358979323846264338327950288") * np.sqrt(D) * n)
    if bw is None: z = f(X.ravel(), Y.ravel()); assert np.abs(gaussian_kde(np.vstack([x, y]))(np.vstack([X.ravel(), Y.ravel()])) - z).max() < 1e-11 * z.max(), k
    K.append({"x": x.tolist(), "y": y.tolist(), "bw": bw, "grid": [float(gx[0]), float(gx[-1]), float(gy[0]), float(gy[-1]), nx, ny], "z": f(X.ravel(), Y.ravel()).astype(float).tolist(), "d": f(x, y).astype(float).tolist()})
doc = json.loads(json.dumps({"hist": H, "kde": K}))
if "--check" in sys.argv: old = json.load(open(OUT)); print("dist2.json", "agrees" if doc == old else "differs"); sys.exit(doc != old)
json.dump(doc, open(OUT, "w")); print("dist2.json", len(H), len(K), os.path.getsize(OUT))
