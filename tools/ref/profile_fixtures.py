"""A line read across a scan and fitted (OBJECTIVE_SPEC O.2, QUDI_SPEC Q.6): the reference for Kurve's lineScan and its fits, written
again from their definitions in NumPy and SciPy, and fixtures/profile.json.

A line along the rows or up the columns is the cells themselves, those rows (columns) whose centres lie within the width averaged, at
least the one the line is on. A turned line is read a cell apart (a cell's size along it) by SciPy's map_coordinates of order 3, mode
"mirror", the mean of m values a cell apart across it. Each sample is a sum of cells Σ a_c v_c, its weights here the spline's answer to a
single cell of 1 in turn; with shot noise its variance is Σ a_c² σ_c² (σ_c² = max(v t, 1)/t² for a rate, max(v, 1) for counts). The fit:
the model's value at every cell read with the same weights (a spot's by the distance from its centre on the line, an edge's or a ridge's
by the distance along the line), by SciPy's least_squares on the residuals whitened by the samples' covariance C = A diag(σ²) Aᵀ, the
cells' σ² then from the model until the fit settles; from the scatter σ = 1 for every cell and the covariance times the reduced χ².
The Bessel function J₁ in 40 digits by mpmath. The theory of the objective test (confFwhm: the FWHM of a point's image across and along
the axis for an excitation, an emission, an NA, a refractive index and a pinhole in Airy units) from its integrals by SciPy's quad.

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/profile_fixtures.py   (reads fixtures/spots.json's NV scan, writes fixtures/profile.json)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np, mpmath
from scipy.ndimage import map_coordinates
from scipy.optimize import least_squares, brentq
from scipy.special import erfc, j0, j1
from scipy.integrate import quad

def lin(a, b, n):   # NumPy's linspace, its last value b exactly (as Kurve's matAxis)
    st = (b - a) / (n - 1); return np.array([a + k * st if k < n - 1 else b for k in range(n)])
L16, Z90, HW = 4 * math.log(2), 1.2815515655446004, 1.6163399561827614
def airy(r, w):
    u = 2 * HW * np.abs(r) / w; s = np.where(u < 1e-6, 1.0, u); return np.where(u < 1e-6, 1.0, (2 * j1(s) / s) ** 2)
SHAPE = dict(peak=lambda r, w: np.exp(-L16 * r * r / (w * w)), airy=airy, lor=lambda r, w: 1 / (1 + 4 * r * r / (w * w)),
             ridge=lambda r, w: np.exp(-L16 * r * r / (w * w)), edge=lambda r, w: 0.5 * erfc(-2 * Z90 * r / w / math.sqrt(2)))
ROUND = ("peak", "airy", "lor")
_eye = {}
def weights(n, p):   # the spline's answer at p to a 1 in each cell in turn
    k = (n, float(p))
    if k not in _eye:
        r = round(p)
        if n == 1 or abs(p - r) <= 1e-9: w = np.zeros(n); w[int(min(max(r, 0), n - 1))] = 1.0
        else: w = np.array([map_coordinates(e, [[p]], order=3, mode="mirror")[0] for e in np.eye(n)])
        _eye[k] = w
    return _eye[k]

def linescan(m, o):
    nx, ny = m["nx"], m["ny"]; X, Y = lin(m["x"]["a"], m["x"]["b"], nx), lin(m["y"]["a"], m["y"]["b"], ny)
    sx, sy = (X[-1] - X[0]) / (nx - 1), (Y[-1] - Y[0]) / (ny - 1)
    z = np.array([np.nan if v is None else float(v) for v in m["z"]]).reshape(ny, nx)
    ang = math.radians(o["ang"]); u = np.array([math.cos(ang), math.sin(ang)]); u[np.abs(u) < 1e-9] = 0
    if 0 in u: u = np.sign(u)
    x0, y0, a, b, w = o["x"], o["y"], o["a"], o["b"], o.get("w")
    d, v, sd, A = [], [], [], []
    if 0 in u:
        al = u[1] == 0; P, Q, p0, q0 = (X, Y, x0, y0) if al else (Y, X, y0, x0); st = abs(sx if al else sy); sq = abs(sy if al else sx)
        ks = [k for k in range(len(Q)) if w and abs(Q[k] - q0) <= w / 2 + 1e-9 * sq] or [int(np.argmin(np.abs(Q - q0)))]
        cent = (x0, float(np.mean(Q[ks]))) if al else (float(np.mean(Q[ks])), y0); qs = np.array([Q[k] - np.mean(Q[ks]) for k in ks]); mm = len(ks); wd = mm * sq
        dirn = u[0] if al else u[1]; order = sorted(range(len(P)), key=lambda k: (P[k] - p0) * dirn)
        for k in order:
            t = (P[k] - p0) * dirn
            if t < a - 1e-9 * st or t > b + 1e-9 * st: continue
            vals = np.array([z[q, k] if al else z[k, q] for q in ks]); W = np.zeros((ny, nx))
            for q in ks:
                if al: W[q, k] = 1 / mm
                else: W[k, q] = 1 / mm
            d.append(t); v.append(float(np.mean(vals))); sd.append(float(np.std(vals, ddof=1) / math.sqrt(mm)) if mm > 1 else np.nan); A.append(W)
    else:
        st = 1 / math.hypot(u[0] / sx, u[1] / sy); pa = 1 / math.hypot(u[1] / sx, u[0] / sy); mm = 1 if not w else max(1, int(math.floor(w / pa + 0.5))); wd = mm * pa
        qs = (np.arange(mm) - (mm - 1) / 2) * pa; cent = (x0, y0); filled = z
        for j in range(math.ceil(a / st - 1e-9), math.floor(b / st + 1e-9) + 1):
            t = j * st; cx = (x0 + t * u[0] - qs * u[1] - X[0]) / sx; cy = (y0 + t * u[1] + qs * u[0] - Y[0]) / sy
            if cx.min() < 0 or cx.max() > nx - 1 or cy.min() < 0 or cy.max() > ny - 1: continue
            vals = map_coordinates(filled, [cy, cx], order=3, mode="mirror"); W = sum(np.outer(weights(ny, q), weights(nx, p)) for p, q in zip(cx, cy)) / mm
            d.append(t); v.append(float(np.mean(vals))); sd.append(float(np.std(vals, ddof=1) / math.sqrt(mm)) if mm > 1 else np.nan); A.append(W)
    d, v = np.array(d), np.array(v); A = np.array(A).reshape(len(d), -1)
    noise, t = o["noise"], o.get("t"); var1 = (lambda c: np.maximum(c * t, 1) / (t * t)) if noise == "rate" else (lambda c: np.maximum(c, 1.0))
    use = np.any(A != 0, axis=0); V = np.where(np.isnan(z.ravel()), 0, z.ravel()); e = np.sqrt((A ** 2) @ var1(V)) if noise != "scatter" else np.array(sd)
    e = np.where(np.isnan(v), np.nan, e)
    nul = lambda q: [None if s != s else float(s) for s in q]
    out = dict(n=len(d), m=mm, w=wd, d=nul(d), v=nul(v), e=nul(e)); kind = o.get("fit", "none")
    if kind == "none": return out
    K = ~np.isnan(v); dk, yk = d[K], v[K]; Ak = A[K][:, use]; XX, YY = np.meshgrid(X, Y); ex, ey = (XX.ravel() - cent[0])[use], (YY.ravel() - cent[1])[use]
    pc, qc = ex * u[0] + ey * u[1], ey * u[0] - ex * u[1]; f = SHAPE[kind]; rnd = kind in ROUND
    cell = lambda p: p[2] + p[1] * f(np.hypot(pc - p[0], qc) if rnd else pc - p[0], p[3])
    row = Ak.sum(1); model = lambda p: p[2] * row + p[1] * (Ak @ f(np.hypot(pc - p[0], qc) if rnd else pc - p[0], p[3]))
    span = dk[-1] - dk[0]
    if kind == "edge": k = max(2, len(dk) // 10); a0, b0 = yk[:k].mean(), yk[-k:].mean(); p0 = [dk[0] + span / 2, b0 - a0, a0, span / 5]
    else: im = int(np.argmax(yk)); B0 = float(np.quantile(yk, 0.1)); p0 = [dk[im], yk[im] - B0, B0, span / 6]
    xs = np.array([span, abs(p0[1]), abs(p0[1]), span / 6])
    def gls(var, p):
        C = (Ak * var[None, :]) @ Ak.T; Lc = np.linalg.cholesky(C); s = least_squares(lambda q: np.linalg.solve(Lc, yk - model(q)), p, x_scale=xs, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=2000)
        J = s.jac; return s.x, np.linalg.inv(J.T @ J), float(2 * s.cost)
    P, cov, chi = gls(np.ones(use.sum()) if noise == "scatter" else var1(V[use]), p0); rounds = 0
    if noise != "scatter":
        for rounds in range(1, 60):
            P2, cov, chi = gls(var1(np.maximum(cell(P), 0)), P); moved = np.max(np.abs(P2 - P) / xs); P = P2
            if moved < 1e-12: break
    P[3] = abs(P[3]); dof = len(dk) - 4; cov = cov * (chi / dof) if noise == "scatter" else cov
    H = lambda w: float(np.mean(f(np.abs(qs), w))) if rnd else 1.0
    g = np.array([0, H(P[3]), 0, P[1] * (H(P[3] * (1 + 1e-5)) - H(P[3] * (1 - 1e-5))) / (2e-5 * P[3])])   # the height averaged across the width, its error by the delta method
    out["fit"] = dict(kind=kind, p=[float(P[0]), float(P[1] * H(P[3])), float(P[2]), float(P[3])], e=[math.sqrt(cov[0, 0]), math.sqrt(g @ cov @ g), math.sqrt(cov[2, 2]), math.sqrt(cov[3, 3])], red=chi / dof, dof=dof, rounds=rounds)
    return out

F = json.load(open(os.path.join(here, "fixtures", "spots.json")))
scan, t, truth = F["cases"][0]["m"], F["scan"]["t"], F["scan"]["truth"]
S5, S3, S4 = truth[5], truth[3], truth[4]
rng = np.random.default_rng(611)
def edge_scan():   # a tilted edge in counts: 50 below, 450 above, its line spread a Gaussian of σ 0.12, Poisson
    nx, ny = 50, 40; X, Y = lin(0, 4.9, nx), lin(0, 3.9, ny)
    return dict(nx=nx, ny=ny, x=dict(a=0.0, b=4.9), y=dict(a=0.0, b=3.9), z=[float(rng.poisson(50 + 400 * 0.5 * erfc(-(x - 2.4 - 0.15 * (y - 2)) / 0.12 / math.sqrt(2)))) for y in Y for x in X])
def spot_scan(kind, w, x0, y0, nx=31, ny=31, h=0.1, hy=None, rev=False, poisson=False, hole=None):
    hy = hy or h; X = lin(0, h * (nx - 1), nx); Y = lin(hy * (ny - 1), 0, ny) if rev else lin(0, hy * (ny - 1), ny); z = []
    for y in Y:
        for x in X: m = 100 + 1000 * float(SHAPE[kind](np.array(math.hypot(x - x0, y - y0)), w)); z.append(float(rng.poisson(m)) if poisson else m)
    if hole is not None: z[hole] = None
    return dict(nx=nx, ny=ny, x=dict(a=float(X[0]), b=float(X[-1])), y=dict(a=float(Y[0]), b=float(Y[-1])), z=z)
E = edge_scan(); W = 0.24   # a FWHM of 2.4 cells, the NV scan's
D = lambda **k: k
cases = [
    D(name="the NV scan, along X through a spot, 0.4 wide, a rate, a Gaussian spot", m=scan, o=D(x=S5["x"], y=S5["y"], ang=0, a=-1, b=1, w=0.4, noise="rate", t=t, fit="peak")),
    D(name="the NV scan, up Y through a spot, a cell wide, a rate, an Airy spot", m=scan, o=D(x=S5["x"], y=S5["y"], ang=90, a=-1, b=1, noise="rate", t=t, fit="airy")),
    D(name="the NV scan, turned 41 degrees through a spot, a cell wide, a rate, a Gaussian spot", m=scan, o=D(x=S5["x"], y=S5["y"], ang=41, a=-1, b=1, noise="rate", t=t, fit="peak")),
    D(name="the NV scan, turned -44 degrees, 0.6 wide, from the scatter, a Lorentzian spot", m=scan, o=D(x=S5["x"], y=S5["y"], ang=-44, a=-1.1, b=1.1, w=0.6, noise="scatter", fit="lor")),
    D(name="the NV scan, through the pair, 0.3 wide, a rate, no fit", m=scan, o=D(x=S3["x"], y=S3["y"], ang=math.degrees(math.atan2(S4["y"] - S3["y"], S4["x"] - S3["x"])), a=-0.7, b=1, w=0.3, noise="rate", t=t, fit="none")),
    D(name="a tilted edge in counts, turned 26 degrees, 0.5 wide, an edge", m=E, o=D(x=2.4, y=1.9, ang=26, a=-1.5, b=1.5, w=0.5, noise="counts", fit="edge")),
    D(name="a spot in counts, the cells twice as high as wide, Y running down, turned 60 degrees, a Gaussian spot", m=spot_scan("peak", 0.6, 1.52, 3.1, hy=0.2, rev=True, poisson=True), o=D(x=1.52, y=3.1, ang=60, a=-1.2, b=1.2, noise="counts", fit="peak")),
    D(name="the same up Y, 0.35 wide, a ridge", m=spot_scan("peak", 0.6, 1.52, 3.1, hy=0.2, rev=True, poisson=True), o=D(x=1.52, y=3.1, ang=90, a=-1.6, b=1.6, w=0.35, noise="counts", fit="ridge")),
    # with no noise the width is the spot's own, whatever the angle: the truth is the scan's
    D(name="noise-free, a Gaussian spot of 2.4 cells between the cells, turned 37 degrees", m=spot_scan("peak", W, 1.533, 1.471), o=D(x=1.533, y=1.471, ang=37, a=-1, b=1, noise="scatter", fit="peak"), exact=[0.0, 1000.0, 100.0, W]),
    D(name="noise-free, an Airy spot of 2.4 cells between the cells, turned 45 degrees, 0.3 wide", m=spot_scan("airy", W, 1.533, 1.471), o=D(x=1.533, y=1.471, ang=45, a=-1, b=1, w=0.3, noise="scatter", fit="airy"), exact=[0.0, None, 100.0, W]),
    D(name="noise-free, a Lorentzian spot of 2.4 cells between the cells, turned 120 degrees", m=spot_scan("lor", W, 1.533, 1.471), o=D(x=1.533, y=1.471, ang=120, a=-1, b=1, noise="scatter", fit="lor"), exact=[0.0, 1000.0, 100.0, W]),
    D(name="noise-free, a Gaussian spot between the cells, along X on the row it is nearest", m=spot_scan("peak", W, 1.533, 1.471), o=D(x=1.533, y=1.471, ang=0, a=-1, b=1, noise="scatter", fit="peak"), exact=[0.0, 1000.0 * math.exp(-L16 * 0.029 ** 2 / W ** 2), 100.0, W]),
]
out = []
for c in cases:
    r = linescan(c["m"], c["o"]); out.append(dict(name=c["name"], m=c["m"], o=c["o"], want=r, exact=c.get("exact"))); fp = r.get("fit")
    print(f'{c["name"]}: {r["n"]} samples, {r["m"]} across' + (f', at {fp["p"][0]:.5f} ± {fp["e"][0]:.2e}, w {fp["p"][3]:.6f} ± {fp["e"][3]:.2e}, χ²/ν {fp["red"]:.4f}, {fp["rounds"]} rounds' if fp else ""))
def conf(ex, em, na, n, pin):   # the excitation's pattern times the emission's summed over the pinhole; where it halves, by bisection
    A = lambda v: 1.0 if abs(v) < 1e-9 else (2 * j1(v) / v) ** 2
    kx, km, R = 2 * math.pi * na / ex, 2 * math.pi * na / em, pin * 0.61 * em / na
    D = (lambda r: A(km * r)) if pin == 0 else (lambda r: quad(lambda s: s * quad(lambda th: A(km * math.sqrt(max(0, r * r + s * s - 2 * r * s * math.cos(th)))), 0, math.pi, epsabs=1e-13, epsrel=1e-12)[0], 0, R, epsabs=0, epsrel=1e-11)[0])
    q = 4 * math.pi * (n - math.sqrt(n * n - na * na)); sinc = lambda x: 1.0 if abs(x) < 1e-9 else (math.sin(x) / x) ** 2
    h2 = lambda u, v: quad(lambda p: j0(v * p) * math.cos(u * p * p / 2) * p, 0, 1, epsabs=1e-14)[0] ** 2 + quad(lambda p: j0(v * p) * math.sin(u * p * p / 2) * p, 0, 1, epsabs=1e-14)[0] ** 2
    P = (lambda u: h2(u, 0)) if pin == 0 else (lambda u: quad(lambda v: h2(u, v) * v, 0, km * R, epsabs=0, epsrel=1e-11, limit=200)[0])
    def full(f, top): f0 = f(0); return 2 * brentq(lambda x: f(x) - f0 / 2, 1e-9 * top, top, xtol=1e-13 * top, rtol=1e-14)
    return [full(lambda r: A(kx * r) * D(r), 0.45 * ex / na), full(lambda z: sinc(q * z / ex / 4) * P(q * z / em), 0.8 * ex / (n - math.sqrt(n * n - na * na)))]
theory = [dict(o=dict(ex=ex, em=em, na=na, n=n, pin=pin), want=conf(ex, em, na, n, pin)) for ex, em, na, n, pin in
          [(532, 700, 0.95, 1.0, 1), (532, 700, 0.95, 1.0, 0), (532, 700, 0.95, 1.0, 0.3), (532, 700, 0.95, 1.0, 2.5), (532, 637, 0.7, 1.0, 1), (488, 520, 1.4, 1.518, 0.5), (561, 610, 1.2, 1.33, 1), (640, 670, 0.3, 1.0, 4)]]
mpmath.mp.dps = 40
bess = [[x, float(mpmath.besselj(1, mpmath.mpf(x)))] for x in [1e-9, 1e-3, 0.1, 0.7, 1.5, 1.9999, 2.0, 2.5, 3.8, 5.0, 7.3, 9.99, 12.0, 16.4, 20.0, 24.9, 25.0, 25.1, 31.0, 50.0, 77.7, 120.0, 400.0, -3.3]]
json.dump(dict(cases=out, j1=bess, theory=theory), open(os.path.join(here, "fixtures", "profile.json"), "w"), indent=0,
          default=lambda q: float(q) if isinstance(q, np.floating) else int(q) if isinstance(q, np.integer) else q)
print("wrote fixtures/profile.json")
