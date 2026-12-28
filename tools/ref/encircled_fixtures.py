"""What lies inside a shape taken together (OBJECTIVE_SPEC O.2b): the reference, fixtures/encircled.json, worked out again from the definitions.

level: the cells outside the shape's outline and inside the same outline one and a half times as large; those over 4 SDs (1.4826 times the median distance
from the median, or the counts' shot noise if that is larger) from the median left out until none is; their mean and its error.
sums: each column's and each row's cells inside the shape added up, less the level a cell; the FWHM fitted by scipy.optimize.least_squares with the model
summed over the very cells, its weights from the model until they settle.
rings: the mean about each circle by scipy.ndimage.map_coordinates (order 3, mode mirror) at places a cell apart; the light within a radius by
average_fixtures' ringsum; errors from every cell's weight, had by reading each row's and column's unit responses; the theory's by emitter_fixtures' patterns.
airy: the light of an Airy pattern within a radius in closed form, 1 - J0(v)² - J1(v)², which an open pinhole's pattern has.
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/encircled_fixtures.py   (writes fixtures/encircled.json)
The fuzzer (tools/ref/diff-fuzz.py, regSum and regRings) takes level, sums and rings from here for random cases.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import numpy as np
import emitter_fixtures as E, average_fixtures as A
from scipy.ndimage import map_coordinates
from scipy.optimize import least_squares
from scipy.special import j0, j1
D, K = dict, "conf:1.3157895:1"

def corners(sh):
    if sh["k"] in ("square", "rect"): a, b = sh["w"] / 2, (sh["w"] if sh["k"] == "square" else sh["h"]) / 2; P = np.array([[-a, -b], [a, -b], [a, b], [-a, b]])
    elif sh["k"] == "poly": P = np.array(sh["pts"], float)
    else: return None
    t = math.radians(sh.get("turn", 0)); return P @ np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]])
def holds(sh, x, y):
    P = corners(sh)
    if P is None:
        t = math.radians(sh.get("turn", 0)); u, v = x * math.cos(t) + y * math.sin(t), -x * math.sin(t) + y * math.cos(t); a, b = sh["w"] / 2, (sh["w"] if sh["k"] == "circle" else sh["h"]) / 2; return (u / a) ** 2 + (v / b) ** 2 <= 1 + 1e-9
    on = np.zeros(np.shape(x), bool)
    for (ax, ay), (bx, by) in zip(P, np.roll(P, 1, axis=0)):
        cut = (ay > y) != (by > y)
        with np.errstate(divide="ignore", invalid="ignore"): on ^= cut & (x < (bx - ax) * (y - ay) / (by - ay) + ax)
    return on
def inner(sh):   # the largest circle about the centre inside the outline
    P = corners(sh)
    if P is None: return min(sh["w"], sh["w"] if sh["k"] == "circle" else sh["h"]) / 2
    d = []
    for a, b in zip(P, np.roll(P, -1, axis=0)): e = b - a; t = np.clip(-(a @ e) / (e @ e), 0, 1); d.append(np.hypot(*(a + t * e)))
    return float(min(d))
def shot(v, noise, t): return np.maximum(v * t, 1) / (t * t) if noise == "rate" else np.maximum(v, 1.0)

def parts(m, o):
    X, Y = np.array(m["xs"]), np.array(m["ys"]); XX, YY = np.meshgrid(X, Y); z = np.array([np.nan if v is None else v for v in m["z"]], float).reshape(len(Y), len(X)); return X, Y, XX - o["x"], YY - o["y"], z
def level(m, o):
    X, Y, x, y, z = parts(m, o); use = holds(o["sh"], x / 1.5, y / 1.5) & ~holds(o["sh"], x, y) & np.isfinite(z); V = z[use]; of = len(V)
    while True:
        md = np.median(V); sd = 1.4826 * np.median(np.abs(V - md))
        if o["noise"] != "scatter": sd = max(sd, math.sqrt(float(shot(np.array(md), o["noise"], o.get("t")))))
        W = V[np.abs(V - md) <= 4 * sd] if sd > 0 else V
        if len(W) in (len(V),) or len(W) < 12: break
        V = W
    return D(b=float(V.mean()), sb=float(V.std(ddof=1) / math.sqrt(len(V))), sd=float(V.std(ddof=1)), n=len(V), of=of)
def sums(m, o, L, fit=None, deep=False):
    X, Y, x, y, z = parts(m, o); on = holds(o["sh"], x, y) & np.isfinite(z); s2 = shot(np.where(on, z, 0), o["noise"], o.get("t")) if o["noise"] != "scatter" else np.full(z.shape, L["sd"] ** 2); out = {}
    for ax, nm in ((0, "x"), (1, "y")):
        n = on.sum(axis=ax); k = n > 0; d = (X - o["x"] if nm == "x" else Y - o["y"])[k]; tot = np.where(on, z, 0).sum(axis=ax)[k]; n = n[k]
        r = D(d=d, v=tot - L["b"] * n, e=np.sqrt(np.where(on, s2, 0).sum(axis=ax)[k] + (n * L["sb"]) ** 2), cells=n)
        if fit and len(d) >= 6:
            kind = fit[nm]; g = E.table(kind)[0] if kind[0] == "c" else None; pat = (lambda q: np.where(q < 12, g(np.minimum(q, 12)), 0)) if g else {"peak": lambda q: np.exp(-E.L16 * q * q), "airy": lambda q: E.air(2 * E.HW * q), "lor": lambda q: 1 / (1 + 4 * q * q)}[kind]
            along, cross = (x, y) if nm == "x" else (y, x)
            def cell(p): return p[2] + p[1] * (np.broadcast_to(pat(np.abs(along - p[0]) / p[3]) / np.maximum(on.sum(axis=ax, keepdims=True), 1), z.shape) if deep else pat(np.hypot(along - p[0], cross) / p[3]))
            def model(p): return np.where(on, cell(p), 0).sum(axis=ax)[k]
            var = lambda p: np.where(on, shot(np.maximum(cell(p), 0), o["noise"], o.get("t")), 0).sum(axis=ax)[k] if o["noise"] != "scatter" else n.astype(float)
            v2 = np.where(on, s2, 0).sum(axis=ax)[k] if o["noise"] != "scatter" else n.astype(float); i = int(np.argmax(r["v"])); p = np.array([d[i], 1.0, L["b"], fit["w0"]]); p[1] = r["v"][i] / max(model([p[0], 1.0, 0.0, p[3]])[i], 1e-9); xs = [np.ptp(d), abs(p[1]), max(abs(p[1]), abs(p[2])), p[3]]
            for it in range(80):
                q = least_squares(lambda p: (tot - model(p)) / np.sqrt(v2), p, x_scale=xs, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=3000); mv = np.max(np.abs(q.x - p) / np.array(xs)); p = q.x; v2 = var(p)
                if (mv < 1e-12 and it) or o["noise"] == "scatter": break
            C = np.linalg.inv(q.jac.T @ q.jac) * (2 * q.cost / (len(d) - 4) if o["noise"] == "scatter" else 1); r["p"], r["pe"] = p, np.sqrt(np.diag(C))
        out[nm] = r
    return out
def reach(r, f, lv):
    i = next(i for i in range(1, len(r)) if f[i] >= lv > f[i - 1]); u = (lv - f[i - 1]) / (f[i] - f[i - 1]); return r[i - 1] + u * (r[i] - r[i - 1]), i, u, (f[i] - f[i - 1]) / (r[i] - r[i - 1])
def rings(m, o, L, th=None, w=None):
    X, Y, x, y, z = parts(m, o); nx, ny = len(X), len(Y); sx, sy = (X[-1] - X[0]) / (nx - 1), (Y[-1] - Y[0]) / (ny - 1); cell = min(abs(sx), abs(sy)); R = inner(o["sh"]); N = max(48, min(160, math.ceil(2 * R / cell - 1e-9))); r = R * np.arange(N + 1) / N; bad = ~np.isfinite(z); v = np.where(bad, 0, z)
    s2 = np.where(bad, 0, shot(v, o["noise"], o.get("t")) if o["noise"] != "scatter" else L["sd"] ** 2); Ws = []; lost = asked = 0
    def unit(n, c):   # what each of n values gives the spline through them at the places c
        M = np.empty((len(c), n))
        for i in range(n): u = np.zeros(n); u[i] = 1.0; M[:, i] = map_coordinates(u, [c], order=3, mode="mirror")
        return M
    for q in r:
        na = 1 if q == 0 else max(12, 2 * math.ceil(math.pi * q / cell - 1e-9)); a = 2 * math.pi * (np.arange(na) + 0.5) / na; cx, cy = (o["x"] + q * np.cos(a) - X[0]) / sx, (o["y"] + q * np.sin(a) - Y[0]) / sy; ok = (cx >= 0) & (cx <= nx - 1) & (cy >= 0) & (cy <= ny - 1)
        for j in np.where(ok)[0]:
            fx, fy = int(math.floor(cx[j])), int(math.floor(cy[j])); ok[j] = not bad[max(0, fy - 1): fy + 3, max(0, fx - 1): fx + 3].any()
        asked += na; lost += na - ok.sum(); Ws.append(np.einsum("ki,kj->ij", unit(ny, cy[ok]), unit(nx, cx[ok])) / ok.sum())
    W = np.array(Ws).reshape(N + 1, -1); s2 = s2.ravel(); p = W @ v.ravel(); e = np.sqrt((W ** 2) @ s2); k2 = 2 * math.pi / abs(sx * sy); C = np.array([A.ringsum(u, r) for u in np.eye(N + 1)]).T * k2; Q = C @ W; disc = k2 * r * r / 2
    El = Q @ v.ravel() - L["b"] * disc; light = El[-1]; sl = math.sqrt(float((Q[-1] ** 2) @ s2) + (L["sb"] * disc[-1]) ** 2); f = El / light; J = (Q - f[:, None] * Q[-1]) / light; ef = np.sqrt((J ** 2) @ s2 + ((-disc + f * disc[-1]) / light * L["sb"]) ** 2); out = D(R=R, r=r, p=p, e=e, f=f, ef=ef, light=light, slight=sl, cut=lost / asked)
    for nm, lv in (("50", 0.5), ("80", 0.8)): q, i, u, s = reach(r, f, lv); out["r" + nm] = q; out["e" + nm] = (ef[i - 1] + u * (ef[i] - ef[i - 1])) / s
    if th:
        g = E.pattern(th)(r / w, 0 * r, 0.0); T = C @ g; out["tf"] = T / T[-1]; out["tp"] = L["b"] + light * g / T[-1]; out["t50"], out["t80"] = reach(r, out["tf"], 0.5)[0], reach(r, out["tf"], 0.8)[0]
    return out
plain = lambda q: {k: plain(v) for k, v in q.items()} if isinstance(q, dict) else [plain(v) for v in q] if isinstance(q, (list, tuple, np.ndarray)) else float(q) if isinstance(q, np.floating) else int(q) if isinstance(q, np.integer) else q

if __name__ == "__main__":
    E.rng = np.random.default_rng(2712); cases = []
    def case(name, m, o, fit=None, th=None, w=None, deep=False, ring=True, hole=None):
        if hole is not None: m["z"][hole] = None
        L = level(m, o); c = D(name=name, m=m, o=o, level=L, sums=sums(m, o, L, fit, deep), fit=fit, deep=deep, th=th, w=w); c["rings"] = rings(m, o, L, th, w) if ring else None; cases.append(c); print(name, "level", round(L["b"], 4), "±", round(L["sb"], 4), f'{L["n"]}/{L["of"]}', "FWHM", [round(float(c["sums"][k]["p"][3]), 4) for k in "xy"] if fit else "", "r50", ring and round(c["rings"]["r50"], 5), "±", ring and round(c["rings"]["e50"], 5))
    one = [D(x=1.52, y=1.47, A=400, wx=0.31, wy=0.31)]; near = one + [D(x=2.95, y=2.2, A=600, wx=0.3, wy=0.3)]; circ = D(k="circle", w=2.0, turn=0); at = D(x=1.5, y=1.48)
    case("a circle on a spot, counts", E.scan(30, 29, 0.11, 0.11, 15, one, K), D(at, sh=circ, noise="counts"), D(x=K, y=K, w0=0.3), K, 0.286)
    case("a neighbour in the ring about it, a Gaussian", E.scan(36, 34, 0.1, 0.1, 20, near, "peak"), D(at, sh=circ, noise="counts"), D(x="peak", y="peak", w0=0.3), "peak", 0.29)
    case("a turned rectangle, a rate over 10 ms", E.scan(40, 40, 0.08, 0.08, 1500, [D(one[0], A=40000)], K, t=0.01), D(at, sh=D(k="rect", w=1.9, h=1.3, turn=30), noise="rate", t=0.01), D(x=K, y=K, w0=0.3), K, 0.286)
    case("a polygon, from the scatter", E.scan(30, 30, 0.1, 0.1, 15, one, "peak"), D(at, sh=D(k="poly", pts=[[-0.9, -0.7], [0.8, -0.9], [1.0, 0.5], [0.1, 1.0], [-0.8, 0.6]], turn=10), noise="scatter"), D(x="peak", y="peak", w0=0.3), "airy", 0.3)
    case("at the scan's edge, one cell empty", E.scan(30, 30, 0.1, 0.1, 15, [D(one[0], x=0.6)], K), D(x=0.62, y=1.48, sh=circ, noise="counts"), None, K, 0.286, hole=30 * 18 + 9)
    dp = [D(x=1.2, y=0.1, A=500, wx=0.29, wy=0.7)]; case("a depth scan's projections", E.scan(48, 40, 0.05, 0.1, 10, dp, K, deep="y", y0=-1.9), D(x=1.2, y=0.1, sh=D(k="rect", w=1.4, h=2.8, turn=0), noise="counts"), D(x=K, y="confz:1.3157895:1", w0=0.4), deep=True, ring=False)
    # an Airy pattern on a fine scan with no noise: its light within a radius in closed form
    w = 0.4; m = E.scan(81, 81, 0.05, 0.05, 0, [D(x=2.0, y=2.0, A=1000, wx=w, wy=w)], "airy", noise=False); r = np.array([0.1, 0.2, 0.3, 0.45, 0.6, 0.9, 1.2]); ee = lambda q: 1 - j0(2 * E.HW * q / w) ** 2 - j1(2 * E.HW * q / w) ** 2
    airy = D(m=m, o=D(x=2.0, y=2.0, sh=D(k="circle", w=3.0, turn=0), noise="counts"), r=r, want=ee(r) / ee(1.5))
    # the averaged spot's: the surface's mean about circles, by average_fixtures
    F = [D(x=1.03 + 1.31 * (i % 3), y=1.02 + 1.29 * (i // 3), A=300 + 60 * i, wx=0.3, wy=0.32) for i in range(6)]; m = E.scan(46, 34, 0.1, 0.1, 12, F, "peak"); rows = [D(x=s["x"], y=s["y"], A=s["A"], B=12.0, wx=0.3, wy=0.32, rho=0.0, chi2r=1.0) for s in F]; use = list(range(6)); wa = A.average(m, rows, use, 0.02, "counts", (0.29, 0.29))
    avg = D(m=m, rows=rows, o=D(use=use, lam=0.02, noise="counts", pat="peak", th=D(x=0.29, y=0.29), thpat="peak"), want=wa["enc"]); print("averaged spot:", {k: v for k, v in wa["enc"].items() if k[0] in "re" and k[1:] in ("50", "80")})
    json.dump(plain(D(cases=cases, airy=airy, average=avg)), open(os.path.join(here, "fixtures", "encircled.json"), "w"), indent=0); print("wrote fixtures/encircled.json")
