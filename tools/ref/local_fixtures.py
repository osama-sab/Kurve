"""A local threshold (FIJI_SPEC F.8c): the reference for localLevel and localThreshold, written again from the published rules in NumPy, cell by cell,
and fixtures/local.json.

Each cell's level comes from the cells with a value whose centres lie within the radius of it, (dx/rx)² + (dy/ry)² ≤ 1 in cells, none beyond the edge made up:
mean, median (numpy.median), midgrey, niblack (Niblack 1986), bernsen (Bernsen 1986), sauvola (Sauvola and Pietikäinen 2000), phansalkar (Phansalkar and others
2011; the last two on the values turned over for bright objects) and otsu (Otsu 1979, the between-class variance of every split of 256 equal bins in exact fractions).
Means and SDs in long doubles over the window's own values, where Kurve carries running sums. The greatest, least and mean also by scipy.ndimage's
maximum_filter, minimum_filter and correlate with that footprint, on the scans without empty cells. Areas by scipy.ndimage.label.

Usage: PYREF=… python3.13 -I tools/ref/local_fixtures.py
The fuzzer (tools/ref/diff-fuzz.py, localThreshold) takes threshold, scatters and scene from here.
"""
import os, sys, json, math
from fractions import Fraction as Fr
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import scipy.ndimage as nd
LD = np.longdouble
RULES = ["mean", "median", "midgrey", "niblack", "bernsen", "sauvola", "phansalkar", "otsu"]
K = dict(niblack=0.2, sauvola=0.5, phansalkar=0.25)

def disc(rx, ry):
    H, W = int(math.floor(ry + 1e-9)), int(math.floor(rx + 1e-9)); y, x = np.mgrid[-H:H + 1, -W:W + 1]
    return (x / rx) ** 2 + (y / ry) ** 2 <= 1 + 1e-9
def otsu(v):
    lo, hi = v.min(), v.max()
    if not hi > lo: return float(lo)
    F = sorted(Fr(float(q)) for q in v); L, S = F[0], F[-1] - F[0]; B = {}
    for q in F: B.setdefault(min(255, int((q - L) * 256 / S)), []).append(q)
    ks = sorted(B); n, tot = len(F), sum(F); n0, s0, best, at = 0, Fr(0), None, None
    for i, k in enumerate(ks[:-1]):
        n0 += len(B[k]); s0 += sum(B[k]); d = s0 / n0 - (tot - s0) / (n - n0); q = n0 * (n - n0) * d * d
        if best is None or q > best: best, at = q, i
    return float((B[ks[at]][-1] + B[ks[at + 1]][0]) / 2)
def level(M, o):
    nx, ny, rule = M["nx"], M["ny"], o["rule"]; Z = np.array([np.nan if q is None else q for q in M["z"]], float).reshape(ny, nx)
    px, py = abs(M["xs"][-1] - M["xs"][0]) / (nx - 1), abs(M["ys"][-1] - M["ys"][0]) / (ny - 1); rx, ry = (o["rc"], o["rc"]) if o.get("rc") else (o["r"] / px, o["r"] / py)
    D = disc(rx, ry); H, W = D.shape[0] // 2, D.shape[1] // 2; lo, hi = np.nanmin(Z), np.nanmax(Z); rg = hi - lo; T = np.full(Z.shape, np.nan); dark = bool(o.get("dark")); k = o.get("k"); k = K.get(rule) if k is None else k; R = o.get("R") or 0.5
    for j in range(ny):
        for i in range(nx):
            if not np.isfinite(Z[j, i]): continue
            y0, y1, x0, x1 = max(0, j - H), min(ny, j + H + 1), max(0, i - W), min(nx, i + W + 1); w = Z[y0:y1, x0:x1]; v = w[D[y0 - j + H:y1 - j + H, x0 - i + W:x1 - i + W] & np.isfinite(w)]
            if not rg > 0: T[j, i] = lo; continue
            if rule == "median": t = np.median(v)
            elif rule in ("midgrey", "bernsen"):
                a, b = v.max(), v.min(); t = (a + b) / 2; con = o.get("con"); con = 15 / 255 if con is None else con
                if rule == "bernsen" and a - b < con * rg: t = -math.inf if t > (lo + hi) / 2 else math.inf
            elif rule == "otsu": t = otsu(v)
            else:
                q = v.astype(LD); m = q.sum() / len(q); s = np.sqrt(((q - m) ** 2).sum() / len(q))
                if rule == "mean": t = m
                elif rule == "niblack": t = m + (-k if dark else k) * s
                else:
                    u = (m - LD(lo)) / LD(rg); u = u if dark else 1 - u; g = u * (1 + (2 * np.exp(-10 * u) if rule == "phansalkar" else 0) + LD(k) * (s / LD(rg) / LD(R) - 1)); t = LD(lo) + (g if dark else 1 - g) * LD(rg)
            T[j, i] = float(t)
    return Z, T, rg
def threshold(M, o):
    import detect_fixtures as DFX
    Z, T, rg = level(M, o); by = o.get("by", 0); ok = np.isfinite(Z); fin = np.isfinite(T); m = np.zeros(T.shape)
    if by > 0:
        if not o.get("byn"): m[:] = by
        elif o.get("noise", "scatter") == "scatter":
            c = nd.correlate(np.where(ok, Z, 0), np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], float))[1:-1, 1:-1]; whole = nd.minimum_filter(ok, size=3)[1:-1, 1:-1]
            m[:] = by * math.sqrt(math.pi / 2) * np.abs(c[whole]).sum() / (6 * whole.sum())
        else: t = o["t"] if o["noise"] == "rate" else 1.0; m[fin] = by * np.sqrt(np.maximum(T[fin] * t, 1)) / t
    e = 1e-10 * rg; A = np.zeros(Z.shape, bool); A[ok] = (Z[ok] < T[ok] - m[ok] - e) if o.get("dark") else (Z[ok] > T[ok] + m[ok] + e)
    lab, n = nd.label(A, structure=np.ones((3, 3))); small = 0; size = nd.sum_labels(A, lab, range(1, n + 1)) if n else []
    for k, q in enumerate(size, 1):
        if q < o.get("min", 1): A[lab == k] = False; small += 1
    enc = lambda q: None if math.isnan(q) else "Infinity" if q == math.inf else "-Infinity" if q == -math.inf else float(q)
    return dict(T=[enc(float(q)) for q in T.ravel()], mask=[int(255 * a) if b else None for a, b in zip(A.ravel(), ok.ravel())], areas=int(n - small), small=small, inside=int(A.sum()), rg=float(rg))
def scatters(M):   # whether a noise can be told from it: some cell with its eight neighbours, not all on a plane
    Z = np.array([np.nan if q is None else q for q in M["z"]], float).reshape(M["ny"], M["nx"]); ok = np.isfinite(Z); c = nd.correlate(np.where(ok, Z, 0), np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], float))[1:-1, 1:-1]; whole = nd.minimum_filter(ok, size=3)[1:-1, 1:-1]
    return bool(whole.any() and np.abs(c[whole]).sum() > 0)
def scene(rng, nx, ny, dx, dy, spots, bg, glow=0.0, t=1.0, holes=0, x0=0.0, y0=0.0, whole=True):
    X, Y = x0 + dx * np.arange(nx), y0 + dy * np.arange(ny); gx, gy = np.meshgrid(X, Y); z = bg + glow * np.exp(-((gx - X.mean()) ** 2 + (gy - Y.mean()) ** 2) / (2 * (0.3 * abs(dx) * nx) ** 2))
    for s in spots: z = z + s["A"] * np.exp(-4 * math.log(2) * ((gx - s["x"]) ** 2 + (gy - s["y"]) ** 2) / s["w"] ** 2)
    z = rng.poisson(np.maximum(z, 0) * t) / t if whole else z + rng.normal(0, 0.05 * (abs(bg) + 1), z.shape); z = [float(q) for q in z.ravel()]
    for i in rng.choice(nx * ny, size=holes, replace=False) if holes else []: z[int(i)] = None
    return dict(nx=nx, ny=ny, xs=[float(q) for q in X], ys=[float(q) for q in Y], z=z)
def check_scipy(M, o):   # the same circle by scipy.ndimage's filters
    Z, _, _ = level(M, dict(o, rule="mean")); ny, nx = Z.shape; px, py = abs(M["xs"][1] - M["xs"][0]), abs(M["ys"][1] - M["ys"][0]); D = disc(o["r"] / px, o["r"] / py)
    n = nd.correlate(np.ones_like(Z), D.astype(float), mode="constant"); mean = nd.correlate(Z, D.astype(float), mode="constant") / n; mid = (nd.maximum_filter(Z, footprint=D, mode="constant", cval=-1e300) + nd.minimum_filter(Z, footprint=D, mode="constant", cval=1e300)) / 2
    for rule, want in (("mean", mean), ("midgrey", mid)): T = level(M, dict(o, rule=rule))[1]; assert np.abs(T - want).max() < 1e-11 * np.ptp(Z), rule

if __name__ == "__main__":
    rng = np.random.default_rng(20261227); S = [dict(x=1.1, y=0.9, A=180.0, w=0.45), dict(x=2.4, y=2.2, A=60.0, w=0.4), dict(x=2.9, y=0.7, A=35.0, w=0.45)]; cases = []
    M0 = scene(rng, 22, 20, 0.16, 0.16, S, 6.0, 40.0); check_scipy(M0, dict(r=0.8))
    M1 = scene(rng, 18, 20, -0.14, 0.2, S, 12.0, 0.0, holes=12, x0=3.0); M2 = scene(rng, 20, 18, 0.17, 0.17, S, 800.0, 3000.0, t=0.01); M3 = scene(rng, 17, 18, 0.1, 0.1, [], 5.0, 3.0, whole=False)
    flat = dict(M0, z=[7.0] * 120 + [3.0] * 170 + [7.0] * (22 * 20 - 290)); one = dict(M0, z=[4.0] * (22 * 20))
    scans = [M0, M1, M2, M3, flat, one]
    add = lambda name, m, **o: cases.append(dict(name=name, m=scans.index(m), o=o, want=threshold(m, o)))
    for r in RULES:
        add(f"{r}, a glow", M0, rule=r, r=0.8, by=3, byn=True, noise="counts", min=3); add(f"{r}, as published", M0, rule=r, r=0.55); add(f"{r}, dark, empty cells, cells not square", M1, rule=r, r=0.75, dark=True, by=2.0)
        add(f"{r}, a rate", M2, rule=r, r=1.2, by=3, byn=True, noise="rate", t=0.01, min=2); add(f"{r}, real numbers, the scan's noise", M3, rule=r, rc=5, by=1, byn=True, noise="scatter")
        add(f"{r}, flat parts", flat, rule=r, rc=3); add(f"{r}, one value", one, rule=r, rc=4)
    add("niblack, k typed", M0, rule="niblack", r=0.8, k=0.8); add("sauvola, k and R typed", M0, rule="sauvola", r=0.8, k=0.2, R=0.3, dark=True); add("bernsen, contrast typed", M0, rule="bernsen", r=0.6, con=0.4); add("median, wider than the scan", M1, rule="median", r=9.0)
    json.dump(dict(scans=scans, cases=cases), open(os.path.join(here, "fixtures", "local.json"), "w"), separators=(",", ":")); print(len(cases), "cases")
