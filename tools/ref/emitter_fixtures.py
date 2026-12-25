"""Every emitter of a scan (OBJECTIVE_SPEC O.4): the reference for spotFit's "cut" shape and the theory's own pattern, written again
from their definitions in NumPy and SciPy, and fixtures/emitters.json.

Given the seeds, the width along X w0 and how much wider than along Y a spot is (ky), a window is the cells whose distance from a seed,
Y counted ky times, is within R = 1.5 w0; seeds closer than 2R are one group. The model of a group: B + Σ A·g(q), the elliptical distance
q = ex²/wx² + ey²/wy² + 2ρ·ex·ey/(wx·wy), wx and wy the FWHMs along X and Y through the centre, g(q) a Gaussian exp(−4 ln 2·q), an Airy
pattern (2J₁(u)/u)² with u = 3.2327·√q, a Lorentzian 1/(1 + 4q), or the theory's own pattern across (the excitation's Airy pattern times
the emission's summed over the pinhole, on the scale of its FWHM); on a depth scan (Y the axis) the theory's across times the theory's
along the axis, each of its share of the lean. Fitted by scipy.optimize.least_squares (trf, tolerances 1e-15) with the counts' shot noise,
the weights from the model until they settle (Poisson's maximum likelihood), or from the scatter; errors from (JᵀJ)⁻¹. The long and the
short axis are the form's eigenvectors (numpy.linalg.eigh), their errors by the delta method with the analytic derivatives of a perturbed
eigenvalue. With zax (the axis z is on) each spot's asymmetry along it, as: the same fit once more with a length of its own on either side of each
spot's top, w(1 + as) towards larger z and w(1 - as) towards smaller. The theory's patterns are by Gauss–Legendre sums of 80 and more nodes, on a table of 2401 places read by SciPy's cubic spline;
a few of their values by scipy.integrate.quad.

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/emitter_fixtures.py   (writes fixtures/emitters.json)
The fuzzer (tools/ref/diff-fuzz.py, spotCut) takes fit and scan from here for random cases.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy.optimize import least_squares, brentq
from scipy.special import j0, j1
from scipy.integrate import quad
from scipy.interpolate import CubicSpline

L16, HW = 4 * math.log(2), 1.6163399561827614
def air(v): v = np.abs(v); s = np.where(v < 1e-6, 1.0, v); return np.where(v < 1e-6, 1.0, (2 * j1(s) / s) ** 2)
GX, GW = np.polynomial.legendre.leggauss(80)
# the theory's pattern across (r) and along the axis (z), for an excitation of 1, an emission em, a pinhole of pin Airy units
def across(em, pin, na=0.8):
    kx, km, R = 2 * math.pi * na, 2 * math.pi * na / em, pin * 0.61 * em / na
    s = R * (GX + 1) / 2; th = math.pi * (GX + 1) / 2; W = np.outer(GW * s, GW)
    f = lambda r: air(kx * r) * float(np.sum(W * air(km * np.sqrt(np.maximum(0, r * r + s[:, None] ** 2 - 2 * r * s[:, None] * np.cos(th[None, :]))))))
    return f
def along(em, pin, na=0.8, n=1.0):
    q = 4 * math.pi * (n - math.sqrt(n * n - na * na)); vp = 2 * math.pi * 0.61 * pin; v = vp * (GX + 1) / 2; p = (GX + 1) / 2; J = j0(np.outer(v, p)) * p * GW / 2
    def f(z):
        u = q * z / em; a = J @ np.cos(u * p * p / 2); b = J @ np.sin(u * p * p / 2); x = q * z / 4
        return (1.0 if abs(x) < 1e-9 else (math.sin(x) / x) ** 2) * float(np.sum(GW * v * (a * a + b * b)))
    return f
def scaled(f, top):   # on the scale of its own FWHM, its height 1
    f0 = f(0.0); h = brentq(lambda x: f(x) - f0 / 2, 1e-6, top, xtol=1e-15); return lambda t: f(2 * h * t) / f0
_tab = {}
def table(kind):
    if kind not in _tab:
        k, em, pin = kind.split(":"); g = scaled(along(float(em), float(pin)), 3.0) if k == "confz" else scaled(across(float(em), float(pin)), 0.6)
        x = np.linspace(0, 12, 2401); _tab[kind] = CubicSpline(x, [g(t) for t in x], bc_type=((1, 0.0), (2, 0.0))), g
    return _tab[kind]
def pattern(pat, deep=None):
    if pat == "peak": return lambda e, h, r: np.exp(-L16 * (e * e + h * h + 2 * r * e * h))
    if pat == "airy": return lambda e, h, r: air(2 * HW * np.sqrt(np.maximum(e * e + h * h + 2 * r * e * h, 0)))
    if pat == "lor": return lambda e, h, r: 1 / (1 + 4 * (e * e + h * h + 2 * r * e * h))
    g = table(pat)[0]; cut = lambda s, t: np.where(t < 12, s(np.minimum(t, 12)), 0)
    if not deep: return lambda e, h, r: cut(g, np.sqrt(np.maximum(e * e + h * h + 2 * r * e * h, 0)))
    ga = table(pat.replace("conf:", "confz:"))[0]
    def f(e, h, r):
        a, c = math.sqrt(1 + r) / 2, math.sqrt(1 - r) / 2; u, w = np.abs((a + c) * e + (a - c) * h), np.abs((a - c) * e + (a + c) * h)
        return cut(ga, u) * cut(g, w) if deep == "x" else cut(g, u) * cut(ga, w)
    return f

def axes(wx, wy, r, C):   # the long and short axis of [[1/wx², ρ/(wx wy)], [·, 1/wy²]], errors through each eigenvalue's derivative vᵀ dF v
    F = np.array([[1 / wx ** 2, r / (wx * wy)], [r / (wx * wy), 1 / wy ** 2]]); lam, V = np.linalg.eigh(F)
    dF = [np.array([[-2 / wx ** 3, -r / (wx * wx * wy)], [-r / (wx * wx * wy), 0]]), np.array([[0, -r / (wx * wy * wy)], [-r / (wx * wy * wy), -2 / wy ** 3]]), np.array([[0, 1 / (wx * wy)], [1 / (wx * wy), 0]])]
    w = lam ** -0.5; g = np.array([[-0.5 * lam[k] ** -1.5 * (V[:, k] @ d @ V[:, k]) for d in dF] for k in (0, 1)]); e = np.sqrt(np.einsum("ki,ij,kj->k", g, C, g))
    th = math.degrees(math.atan2(V[1, 0], V[0, 0])); th = (th + 90) % 180 - 90; gt = np.array([(V[:, 1] @ d @ V[:, 0]) / (lam[0] - lam[1]) for d in dF]); et = math.degrees(math.sqrt(gt @ C @ gt))
    return dict(w1=w[0], sw1=e[0], w2=w[1], sw2=e[1], th=th if et < 45 else None, sth=et if et < 45 else None)

side = lambda e, a: np.where(e > 0, e / (1 + a), e / (1 - a))
def fit(m, o):
    nx, ny = m["nx"], m["ny"]; X, Y = np.array(m["xs"]), np.array(m["ys"]); z = np.array(m["z"], float); R, ky = 1.5 * o["w0"], o["ky"]
    XX, YY = [q.ravel() for q in np.meshgrid(X, Y)]; S = [(X[s["c"]], Y[s["r"]], z[s["r"] * nx + s["c"]]) for s in o["seeds"]]
    G = list(range(len(S)))
    for i in range(len(S)):
        for j in range(i + 1, len(S)):
            if math.hypot(S[i][0] - S[j][0], ky * (S[i][1] - S[j][1])) < 2 * R: a, b = G[i], G[j]; G = [min(a, b) if g in (a, b) else g for g in G]
    noise, t = o["noise"], o.get("t"); sig2 = (lambda v: np.maximum(v * t, 1) / (t * t)) if noise == "rate" else (lambda v: np.maximum(v, 1.0)); g = pattern(o["pat"], o.get("deep")); out = {}
    for q in sorted(set(G)):
        ids = [i for i in range(len(S)) if G[i] == q]; use = np.zeros(nx * ny, bool)
        for i in ids: use |= (XX - S[i][0]) ** 2 + ((YY - S[i][1]) * ky) ** 2 <= R * R * (1 + 1e-12)
        cx, cy, v = XX[use], YY[use], z[use]; B0 = float(np.quantile(v, 0.1)); p0, xs, lo, hi = [B0], [abs(B0) + 1], [-np.inf], [np.inf]
        for i in ids: p0 += [S[i][2] - B0, S[i][0], S[i][1], o["w0"], o["w0"] / ky, 0.0]; xs += [S[i][2] - B0, o["w0"], o["w0"] / ky, o["w0"], o["w0"] / ky, 1.0]; lo += [0, -np.inf, -np.inf, 1e-6, 1e-6, -0.99]; hi += [np.inf] * 5 + [0.99]
        def model(p):
            f = np.full(len(v), p[0])
            for b in range(1, len(p), 6): f = f + p[b] * g((cx - p[b + 1]) / p[b + 3], (cy - p[b + 2]) / p[b + 4], p[b + 5])
            return f
        def solve(s2, p): return least_squares(lambda p: (v - model(p)) / np.sqrt(s2), p, bounds=(lo, hi), x_scale=xs, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=3000)
        s = solve(sig2(v) if noise != "scatter" else np.ones(len(v)), p0)
        if noise != "scatter":
            for k in range(60):
                n2 = solve(sig2(np.maximum(model(s.x), 0)), s.x); mv = np.max(np.abs(n2.x - s.x) / np.array(xs)); s = n2
                if mv < 1e-12: break
        chi = float(2 * s.cost); dof = len(v) - len(s.x); C = np.linalg.inv(s.jac.T @ s.jac) * (chi / dof if noise == "scatter" else 1); E = np.sqrt(np.diag(C)); P = s.x
        for k, i in enumerate(ids):
            b = 1 + 6 * k; r = dict(zip(["A", "x", "y", "wx", "wy", "rho"], P[b:b + 6])); r.update(zip(["sA", "sx", "sy", "swx", "swy", "srho"], E[b:b + 6])); r.update(B=P[0], sB=E[0], chi2r=chi / dof, n=len(v)); r.update(axes(P[b + 3], P[b + 4], P[b + 5], C[b + 3:b + 6, b + 3:b + 6])); out[i] = r
        if o.get("zax"):
            nP, zx = len(P), o["zax"] == "x"
            def skewed(p):
                f = np.full(len(v), p[0])
                for j, b in enumerate(range(1, nP, 6)): e, h = (cx - p[b + 1]) / p[b + 3], (cy - p[b + 2]) / p[b + 4]; f = f + p[b] * g(side(e, p[nP + j]) if zx else e, h if zx else side(h, p[nP + j]), p[b + 5])
                return f
            lz, hz, xz = lo + [-0.95] * len(ids), hi + [0.95] * len(ids), xs + [1.0] * len(ids)
            def solvez(s2, p): return least_squares(lambda p: (v - skewed(p)) / np.sqrt(s2), p, bounds=(lz, hz), x_scale=xz, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=3000)
            s = solvez(sig2(np.maximum(model(P), 0)) if noise != "scatter" else np.ones(len(v)), np.concatenate([P, np.zeros(len(ids))]))
            if noise != "scatter":
                for k in range(60):
                    n2 = solvez(sig2(np.maximum(skewed(s.x), 0)), s.x); mv = np.max(np.abs(n2.x - s.x) / np.array(xz)); s = n2
                    if mv < 1e-12: break
            C = np.linalg.inv(s.jac.T @ s.jac) * (2 * s.cost / (len(v) - len(s.x)) if noise == "scatter" else 1)
            for k, i in enumerate(ids): out[i].update({"as": s.x[nP + k], "sas": math.sqrt(C[nP + k, nP + k])})
    return [out[i] for i in range(len(S))]

rng = np.random.default_rng(2412)
def scan(nx, ny, dx, dy, bg, spots, pat, deep=None, t=None, noise=True, x0=0.0, y0=0.0, zax=None):
    X, Y = x0 + dx * np.arange(nx), y0 + dy * np.arange(ny); XX, YY = np.meshgrid(X, Y); m = np.full(XX.shape, float(bg)); g = pattern(pat, deep)
    for s in spots: m += s["A"] * g(side((XX - s["x"]) / s["wx"], s.get("as", 0.0) if zax == "x" else 0.0), side((YY - s["y"]) / s["wy"], s.get("as", 0.0) if zax == "y" else 0.0), s.get("rho", 0.0))
    v = (rng.poisson(m * (t or 1)) / (t or 1)) if noise else m; return dict(nx=nx, ny=ny, xs=X.tolist(), ys=Y.tolist(), z=v.ravel().tolist())
if __name__ == "__main__":
    D = dict; K = "conf:1.3157895:1"; K3 = "conf:1.3157895:0.4"
    at = lambda m, x, y: D(c=int(np.argmin(np.abs(np.array(m["xs"]) - x))), r=int(np.argmin(np.abs(np.array(m["ys"]) - y))))
    cases = []
    def case(name, m, pat, spots, w0, ky, noise="counts", t=None, deep=None): o = D(pat=pat, w0=w0, ky=ky, noise=noise, seeds=[at(m, s["x"], s["y"]) for s in spots]); o.update({k: v for k, v in D(t=t, deep=deep).items() if v}); r = fit(m, o); cases.append(D(name=name, m=m, o=o, want=r)); print(name + ": " + "; ".join(f'wx {q["wx"]:.5f} ± {q["swx"]:.5f}, wy {q["wy"]:.5f} ± {q["swy"]:.5f}, ρ {q["rho"]:.3f}, long {q["w1"]:.4f}, short {q["w2"]:.4f}, χ²/ν {q["chi2r"]:.3f}' for q in r))
    two = [D(x=1.11, y=1.62, A=400, wx=0.31, wy=0.36, rho=0.12), D(x=2.03, y=0.94, A=250, wx=0.33, wy=0.30, rho=-0.2)]
    for pat in ("peak", "airy", "lor", K): case(f"two apart, {pat}, in counts", scan(26, 24, 0.11, 0.11, 15, two, pat), pat, two, 0.31, 1.0)
    near = [D(x=1.2, y=1.2, A=30000, wx=0.3, wy=0.3), D(x=1.62, y=1.41, A=18000, wx=0.3, wy=0.3)]
    case("two in one window, a rate over 10 ms, the theory's at a pinhole of 0.4", scan(28, 26, 0.1, 0.1, 1500, near, K3, t=0.01), K3, near, 0.29, 1.0, "rate", 0.01)
    case("a Gaussian from the scatter", scan(26, 24, 0.11, 0.11, 15, two[:1], "peak"), "peak", two[:1], 0.3, 1.0, "scatter")
    deep = [D(x=0.8, y=0.3, A=500, wx=0.29, wy=0.75, rho=0.1)]
    case("a depth scan, z up Y", scan(30, 34, 0.06, 0.12, 10, deep, K, deep="y", y0=-1.5), K, deep, 0.28, 0.4, deep="y")
    deepx = [D(x=0.3, y=0.8, A=500, wx=0.75, wy=0.29, rho=-0.15)]
    case("a depth scan, z along X", scan(34, 30, 0.12, 0.06, 10, deepx, K, deep="x", x0=-1.5), K, deepx, 0.75, 2.6, deep="x")
    # a scan of twelve with no noise: every width its own, found without a word of help
    field = [D(x=1.0 + 1.55 * (i % 4) + 0.031 * i, y=1.0 + 1.5 * (i // 4) + 0.023 * (i % 5), A=100 + 60 * i, wx=0.28 + 0.004 * i, wy=0.34 - 0.003 * i, rho=0.05 * ((i % 3) - 1)) for i in range(12)]
    truth = [D(name=f"twelve emitters, {pat}", m=scan(64, 50, 0.11, 0.1, 20, field, pat, noise=False), o=D(pat=pat, noise="counts"), want=field) for pat in ("peak", K)]
    dfield = [D(x=0.9 + 1.4 * i, y=0.2 - 0.5 * (i % 2), A=300 + 100 * i, wx=0.29 + 0.01 * i, wy=0.7 + 0.03 * i, rho=0.0) for i in range(4)]
    truth.append(D(name="a depth scan of four", m=scan(100, 40, 0.06, 0.12, 20, dfield, K, deep="y", noise=False, y0=-2.4), o=D(pat=K, deep="y", noise="counts"), want=dfield))
    # the theory's pattern itself, by adaptive quadrature
    def byquad(kind, r):
        k, em, pin = kind.split(":"); em, pin, na = float(em), float(pin), 0.8; A = lambda v: float(air(np.array(v)))
        if k == "conf":
            kx, km, Rp = 2 * math.pi * na, 2 * math.pi * na / em, pin * 0.61 * em / na; return A(kx * r) * quad(lambda s: s * quad(lambda th: A(km * math.sqrt(max(0, r * r + s * s - 2 * r * s * math.cos(th)))), 0, math.pi, epsabs=1e-12, epsrel=1e-11)[0], 0, Rp, epsabs=1e-13, epsrel=1e-10)[0]
        q = 4 * math.pi * (1 - math.sqrt(1 - na * na)); u = q * r / em; h2 = lambda v: quad(lambda p: j0(v * p) * math.cos(u * p * p / 2) * p, 0, 1, epsabs=1e-13)[0] ** 2 + quad(lambda p: j0(v * p) * math.sin(u * p * p / 2) * p, 0, 1, epsabs=1e-13)[0] ** 2
        x = q * r / 4; return (1.0 if x < 1e-9 else (math.sin(x) / x) ** 2) * quad(lambda v: h2(v) * v, 0, 2 * math.pi * 0.61 * pin, epsabs=0, epsrel=1e-10, limit=200)[0]
    shape = []
    for kind in (K, K3, "conf:1.05:2.5", "confz:1.3157895:1", "confz:1.3157895:0.4", "confz:1.05:2.5"):
        f0 = byquad(kind, 0.0); h = brentq(lambda x: byquad(kind, x) - f0 / 2, 0.05, 3.0 if "z" in kind else 0.6, xtol=1e-12); R = [0.1, 0.33, 0.5, 0.77, 1.0, 1.31, 1.9, 2.6, 4.03]; shape.append(D(kind=kind, r=R, want=[byquad(kind, 2 * h * t) / f0 for t in R]))
    json.dump(D(cases=cases, truth=truth, shape=shape), open(os.path.join(here, "fixtures", "emitters.json"), "w"), indent=0, default=lambda q: float(q) if isinstance(q, np.floating) else int(q) if isinstance(q, np.integer) else q)
    print("wrote fixtures/emitters.json")
