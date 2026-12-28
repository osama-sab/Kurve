"""Spots of a size (FIJI_SPEC F.8a): the reference for detectSpots, written again from its definition in NumPy and SciPy, and
fixtures/detect.json.

The filter along one axis for a place x0 (in cells) of a window of cells i: g_i = exp(−u²/2σ²)/Σ, u = i − x0, and l_i = (p + q·u + r·u²)·g_i
with p, q, r such that Σl = 0, Σu·l = 0, Σu²·l = −4σ² (the moments of −2σ²·G″); σ = d/(2√2) in cells along each axis. The response at
(x0, y0): Σ z·(l_x g_y + g_x l_y), the scan mirrored about its edge cells (numpy's "reflect"). Spots: cells above their eight neighbours
(scipy.ndimage.maximum_filter), each climbed to the top of the response between the cells: Newton's method with the gradient exact by complex
steps (the weights are analytic in x0), the Hessian by central differences of that gradient. Errors: each cell's variance (shot noise, or Immerkær's figure)
through the weights at the top, and through the weights' slopes and the Hessian's inverse for the place.
Beside it, the plain filter by scipy.ndimage.gaussian_laplace for large σ, and noise-free Gaussian spots on a slope, whose places and heights are known.

Usage: PYREF=… python3.13 -I tools/ref/detect_fixtures.py
The fuzzer (tools/ref/diff-fuzz.py, detectSpots) takes detect and scene from here.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
import scipy.ndimage as nd

def kernel(s, h, x0=0.0):
    u = np.arange(-h, h + 1) - x0; g = np.exp(-u * u / (2 * s * s)); g = g / g.sum(); m = [np.sum(u ** k * g) for k in range(5)]
    p, q, r = np.linalg.solve(np.array([[m[0], m[1], m[2]], [m[1], m[2], m[3]], [m[2], m[3], m[4]]]), np.array([0, 0, -4 * s * s], dtype=np.asarray(x0).dtype if np.iscomplexobj(x0) else float))
    return g, (p + q * u + r * u * u) * g
half = lambda s: max(2, math.ceil(5 * s))
def filled(Z, sx, sy):
    bad = ~np.isfinite(Z)
    if not bad.any(): return Z, bad
    m = (~bad).astype(float); v = np.where(bad, 0.0, Z); k = 1
    while bad.any() and k <= 64:
        G = lambda A: nd.correlate1d(nd.correlate1d(A, kernel(sx * k, half(sx * k))[0], axis=1, mode="mirror"), kernel(sy * k, half(sy * k))[0], axis=0, mode="mirror")
        a, b = G(v), G(m); now = bad & (b > 1e-3); v = np.where(now, a / np.where(b > 0, b, 1), v); m = np.where(now, 1.0, m); bad = bad & ~now; k *= 2
    return v, ~np.isfinite(Z)
def immerkaer(Z):
    c = nd.correlate(Z, np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], float))[1:-1, 1:-1]; return math.sqrt(math.pi / 2) * np.abs(c).sum() / (6 * c.size)
def grid(v, sx, sy):
    (gx, lx), (gy, ly) = kernel(sx, half(sx)), kernel(sy, half(sy)); C = lambda A, a, b: nd.correlate1d(nd.correlate1d(A, a, axis=1, mode="mirror"), b, axis=0, mode="mirror")
    return C(v, lx, gy) + C(v, gx, ly)
def detect(M, o):
    nx, ny = M["nx"], M["ny"]; X, Y = np.array(M["xs"], float), np.array(M["ys"], float); Z = np.array([np.nan if q is None else q for q in M["z"]], float).reshape(ny, nx)
    if o.get("dark"): Z = -Z
    dx, dy, d = (X[-1] - X[0]) / (nx - 1), (Y[-1] - Y[0]) / (ny - 1), o["d"]; sx, sy = d / (2 * math.sqrt(2)) / abs(dx), d / (2 * math.sqrt(2)) / abs(dy); snr, hmin = o.get("snr", 5), o.get("hmin") or 0
    v, bad = filled(Z, sx, sy); R = grid(v, sx, sy); k = o.get("t", 1) if o["noise"] == "rate" else 1
    V = np.full_like(v, immerkaer(v) ** 2) if o["noise"] == "scatter" else np.maximum(np.abs(v) * k, 1) / k ** 2
    F = np.ones((3, 3), bool); F[1, 1] = False; top = (R > nd.maximum_filter(R, footprint=F, mode="constant", cval=-np.inf)) & (R > 0) & ~bad; hx, hy = half(sx) + 2, half(sy) + 2; P = []
    ixy = lambda n, c, h: np.array([min(q % (2 * n - 2), (2 * n - 2) - q % (2 * n - 2)) for q in range(c - h, c + h + 1)])   # mirrored about the edge cells
    for r, c in zip(*np.nonzero(top)):
        I, J = ixy(nx, c, hx), ixy(ny, r, hy); W = v[np.ix_(J, I)]
        w = lambda x, y: (lambda A, B: np.outer(B[0], A[1]) + np.outer(B[1], A[0]))(kernel(sx, hx, x), kernel(sy, hy, y))
        f = lambda x, y: np.sum(W * w(x, y)); G = lambda x, y: np.array([f(x + 1e-30j, y).imag, f(x, y + 1e-30j).imag]) / 1e-30
        def H(x, y, e=1e-4): a = (G(x + e, y) - G(x - e, y)) / (2 * e); b = (G(x, y + e) - G(x, y - e)) / (2 * e); return np.array([[a[0], (a[1] + b[0]) / 2], [(a[1] + b[0]) / 2, b[1]]])
        q = np.zeros(2); ok = 0 < c < nx - 1 and 0 < r < ny - 1
        for _ in range(40):
            if not ok: break
            h = H(*q)
            if not (h[0, 0] < 0 and np.linalg.det(h) > 0): ok = False; break
            s = -np.linalg.solve(h, G(*q)); s *= min(1, 0.5 / max(np.abs(s).max(), 1e-300)); q = q + s
            if np.abs(q).max() > 1.5: ok = False
            if np.abs(s).max() < 1e-12: break
        if not ok: q = np.zeros(2)
        def onto(U): A = np.zeros((ny, nx)); np.add.at(A, (np.repeat(J, len(I)), np.tile(I, len(J))), U.ravel()); return A
        k0 = onto(w(*q)); sh = math.sqrt(np.sum(k0 ** 2 * V)); hh = float(f(*q))
        if not (hh >= snr * sh and hh >= hmin): continue
        sp = [None, None]
        if ok: kx, ky = onto(w(q[0] + 1e-30j, q[1]).imag / 1e-30), onto(w(q[0], q[1] + 1e-30j).imag / 1e-30); S = np.array([[np.sum(kx * kx * V), np.sum(kx * ky * V)], [np.sum(kx * ky * V), np.sum(ky * ky * V)]]); C = np.linalg.inv(H(*q)); C = C @ S @ C; sp = [math.sqrt(C[0, 0]) * abs(dx), math.sqrt(C[1, 1]) * abs(dy)]
        P.append(dict(g=float(R[r, c]), x=float(X[c] + q[0] * dx), sx=sp[0], y=float(Y[r] + q[1] * dy), sy=sp[1], h=hh, sh=sh))
    P.sort(key=lambda p: -p["g"]); out = []
    for p in P:
        if all((p["x"] - u["x"]) ** 2 + (p["y"] - u["y"]) ** 2 >= d * d / 4 for u in out): out.append(p)
    out.sort(key=lambda p: -p["h"]); return [{k: v for k, v in p.items() if k != "g"} for p in out]
def scene(rng, nx, ny, dx, dy, S, bg, slope=(0, 0), noise="counts", x0=0.0, y0=0.0, t=1.0, holes=0, dark=False):
    X, Y = x0 + dx * np.arange(nx), y0 + dy * np.arange(ny); XX, YY = np.meshgrid(X, Y); Z = bg + slope[0] * (XX - X.mean()) + slope[1] * (YY - Y.mean())
    for s in S: Z = Z + (-1 if dark else 1) * s["A"] * np.exp(-4 * math.log(2) * ((XX - s["x"]) ** 2 + (YY - s["y"]) ** 2) / s["w"] ** 2)
    if noise in ("counts", "rate"): Z = rng.poisson(np.maximum(Z, 0) * t) / t
    elif noise == "scatter": Z = Z + rng.normal(0, 0.05 * max(s["A"] for s in S), Z.shape)
    z = [float(q) for q in Z.ravel()]
    for i in rng.choice(nx * ny, holes, replace=False) if holes else []: z[int(i)] = None
    return dict(nx=nx, ny=ny, xs=[float(q) for q in X], ys=[float(q) for q in Y], z=z)
def qudi(p):
    H, rows = {}, []
    for l in open(p, encoding="latin-1"):
        if l.startswith("#"): a, _, b = l[1:].partition(":"); H[a.strip()] = b.strip()
        elif l.strip(): rows.append([float(q) for q in l.split()])
    g = lambda k: next(float(b) for a, b in H.items() if a.startswith(k)); f = 1e6 if any(a.startswith("X image min (m)") for a in H) else 1.0
    Z = np.array(rows); ny, nx = Z.shape; return dict(nx=nx, ny=ny, xs=[float(q) for q in np.linspace(g("X image min") * f, g("X image max") * f, nx)], ys=[float(q) for q in np.linspace(g("Y image min") * f, g("Y image max") * f, ny)], z=[float(q) for q in Z.ravel()])
if __name__ == "__main__":
    rng = np.random.default_rng(812); cs = []; put = lambda n, lo, hi: [(float(rng.uniform(lo, hi)), float(rng.uniform(lo, hi))) for _ in range(n)]
    for name, kw, o in [("counts on a slope", dict(nx=40, ny=36, dx=0.1, dy=0.1, bg=60, slope=(25, -10)), dict(d=0.42, noise="counts")), ("a count rate, X falling", dict(nx=36, ny=40, dx=-0.1, dy=0.08, bg=2000, x0=3.5, t=0.01, noise="rate"), dict(d=0.4, noise="rate", t=0.01)),
                        ("no shot noise known, cells not square", dict(nx=44, ny=30, dx=0.08, dy=0.13, bg=10, noise="scatter"), dict(d=0.5, noise="scatter")), ("empty cells", dict(nx=40, ny=40, dx=0.1, dy=0.1, bg=40, holes=60), dict(d=0.42, noise="counts")), ("dark spots", dict(nx=36, ny=36, dx=0.1, dy=0.1, bg=900, dark=True), dict(d=0.42, noise="counts", dark=True)),
                        ("near the edges, a height asked for", dict(nx=30, ny=30, dx=0.1, dy=0.1, bg=20), dict(d=0.42, noise="counts", hmin=60))]:
        A = 150 * (100 if kw.get("noise") == "rate" else 1); L = 3.2 if "edges" not in name else 2.95; S = [dict(x=x, y=y, A=A * float(rng.uniform(0.7, 1.6)), w=0.35) for x, y in put(6, 0.4 if "edges" not in name else 0.02, min(L, 2.9 if kw["ny"] < 34 else L))]
        m = scene(rng, S=S, **kw); cs.append(dict(name=name, m=m, o=o, want=detect(m, o)))
    fs = [dict(name=n, file=f, o=dict(d=d, noise="rate", t=0.01), want=detect(qudi(os.path.join(here, "qudi", *f.split("/"))), dict(d=d, noise="rate", t=0.01))) for n, f, d in [("the real scan", "real/20230330-1113-04__confocal_xy_image_1.dat", 0.46), ("the simulated NV scan", "nv/20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", 0.4)]]
    tr = [];
    for w in (3.0, 3.6, 5.0):
        S = [dict(x=4 * w + float(rng.uniform(-0.5, 0.5)) + 5 * i * w, y=4 * w + float(rng.uniform(-0.5, 0.5)), A=100.0 * (i + 1), w=w) for i in range(3)]; m = scene(rng, int(18 * w), int(8 * w), 1.0, 1.0, S, 500.0, (3.0, -2.0), noise=None); tr.append(dict(name=f"FWHM {w} cells", m=m, o=dict(d=w * 2 * math.sqrt(2) / (2 * math.sqrt(2 * math.log(2))), noise="scatter", hmin=50, snr=0), want=S))
    Z = np.array(cs[0]["m"]["z"]).reshape(36, 40); gl = [dict(s=s, z=cs[0]["m"]["z"], nx=40, ny=36, want=[float(q) for q in (-2 * s * s * nd.gaussian_laplace(Z, s, mode="mirror", truncate=8)).ravel()]) for s in (2.5, 3.5)]
    json.dump(dict(cases=cs, files=fs, truth=tr, laplace=gl), open(os.path.join(here, "fixtures", "detect.json"), "w")); print("wrote fixtures/detect.json", [len(c["want"]) for c in cs + fs])
