"""The asymmetry of a spot along the axis (OBJECTIVE_SPEC O.5): the reference, fixtures/axis.json.

emitters: depth scans fitted by emitter_fixtures.fit with zax (SciPy's least_squares), each spot's asymmetry and its error; and one with no noise against
what it was made of. lines: a column of a depth scan (the cells themselves) fitted with B + A·g(e/w), then with w(1 + a) above its top and w(1 - a) below,
weights from the model until they settle. average: the averaged spot's asymmetry and its error by leaving out an emitter at a time (average_fixtures).
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/axis_fixtures.py   (writes fixtures/axis.json)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import numpy as np
import emitter_fixtures as E, average_fixtures as A
from scipy.optimize import least_squares
D, K, K3 = dict, "conf:1.3157895:1", "conf:1.3157895:0.4"

def line(z, x, kind, bg0):   # x the distances, z the counts
    g = E.table(kind)[0] if kind[0] == "c" else (lambda t: np.exp(-E.L16 * t * t)); f = lambda p: p[2] + p[1] * g(np.abs(E.side((x - p[0]) / p[3], p[4] if len(p) > 4 else 0.0)))
    def settle(p, lo, hi, xs):
        s2 = np.maximum(z, 1.0) if len(p) == 4 else np.maximum(f(p), 1.0)
        for k in range(80):
            q = least_squares(lambda p: (z - f(p)) / np.sqrt(s2), p, bounds=(lo, hi), x_scale=xs, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=3000); mv = np.max(np.abs(q.x - p) / np.array(xs)); p = q.x; s2 = np.maximum(f(p), 1.0)
            if mv < 1e-12 and k: break
        return p, np.sqrt(np.diag(np.linalg.inv(q.jac.T @ q.jac)))
    top = float(z.max()); p, e = settle([x[z.argmax()], top - bg0, bg0, 0.7], [-9, 0, -np.inf, 0.01], [9, np.inf, np.inf, 9], [0.5, top, top, 0.7])
    q, h = settle(list(p) + [0.0], [-9, 0, -np.inf, 0.01, -0.95], [9, np.inf, np.inf, 9, 0.95], [0.5, top, top, 0.7, 1.0]); return D(w=p[3], sw=e[3], a=q[4], sa=h[4], d0=q[0], ws=q[3])

if __name__ == "__main__":
    E.rng = np.random.default_rng(2612); cases, truth, lines, avg = [], [], [], []
    at = lambda m, x, y: D(c=int(np.argmin(np.abs(np.array(m["xs"]) - x))), r=int(np.argmin(np.abs(np.array(m["ys"]) - y))))
    def case(name, m, pat, S, w0, ky, noise="counts", t=None, deep=None, zax="y"):
        o = D(pat=pat, w0=w0, ky=ky, noise=noise, zax=zax, seeds=[at(m, s["x"], s["y"]) for s in S]); o.update({k: v for k, v in D(t=t, deep=deep).items() if v}); r = E.fit(m, o); cases.append(D(name=name, m=m, o=o, want=r)); print(name + ": " + "; ".join(f'{q["as"]:.4f} ± {q["sas"]:.4f} (made {s["as"]})' for q, s in zip(r, S)))
    one = [D(x=0.81, y=0.32, A=500, wx=0.29, wy=0.72, rho=0.08, **{"as": 0.2})]; two = one + [D(x=1.45, y=-0.4, A=350, wx=0.3, wy=0.7, **{"as": 0.12})]
    scan = lambda S, pat, **k: E.scan(34, 36, 0.06, 0.11, 10, S, pat, y0=-1.7, zax="y", **k)
    case("the theory's pattern, longer above", scan(one, K, deep="y"), K, one, 0.28, 0.4, deep="y")
    case("two in one window", scan(two, K, deep="y"), K, two, 0.28, 0.4, deep="y")
    case("a Gaussian from the scatter", scan(one, "peak"), "peak", one, 0.28, 0.4, "scatter"); less = [D(one[0], **{"as": -0.25})]
    case("an Airy pattern, longer below", scan(less, "airy"), "airy", less, 0.28, 0.4)
    rate = [D(one[0], A=50000)]; case("a rate over 10 ms, a pinhole of 0.4", E.scan(34, 36, 0.06, 0.11, 1000, rate, K3, deep="y", y0=-1.7, zax="y", t=0.01), K3, rate, 0.28, 0.4, "rate", 0.01, deep="y")
    zx = [D(x=0.3, y=0.8, A=500, wx=0.75, wy=0.29, rho=-0.1, **{"as": 0.15})]; case("z along X", E.scan(36, 30, 0.12, 0.06, 10, zx, K, deep="x", x0=-1.5, zax="x"), K, zx, 0.75, 2.6, deep="x", zax="x")
    T = [D(x=0.9 + 1.4 * i, y=0.2 - 0.5 * (i % 2), A=300 + 100 * i, wx=0.29 + 0.01 * i, wy=0.7 + 0.03 * i, rho=0.0, **{"as": 0.1 * i - 0.12}) for i in range(4)]
    truth.append(D(name="a depth scan of four, no noise", m=E.scan(100, 46, 0.06, 0.12, 20, T, K, deep="y", noise=False, y0=-2.7, zax="y"), o=D(pat=K, deep="y", zax="y", noise="counts", split=False), want=T))
    for name, pat, kind, S in (("the theory's along z", K, "confz:1.3157895:1", one), ("a Gaussian", "peak", "peak", less)):
        m = scan([D(S[0], x=0.78)], pat, deep="y" if pat == K else None); c = 13; z = np.array(m["z"]).reshape(36, 34)[:, c]; y = np.array(m["ys"]); use = np.abs(y - 0.32) <= 1.2; r = line(z[use], y[use] - 0.32, kind, 10.0); lines.append(D(name=name, m=m, o=D(x=0.78, y=0.32, ang=90, a=-1.2, b=1.2, noise="counts", fit=kind, skew=True), want=r)); print(f"line, {name}:", {k: round(float(v), 5) for k, v in r.items()})
    F = [D(x=1.003 + 1.3 * i, y=0.3 * (-1) ** i, A=300 + 60 * i, wx=0.29, wy=0.7, **{"as": 0.2}) for i in range(5)]; m = E.scan(116, 44, 0.06, 0.1, 10, F, "peak", y0=-2.15, zax="y"); rows = [D(x=s["x"], y=s["y"], A=s["A"], B=10.0, wx=0.29, wy=0.7, rho=0.0, chi2r=1.0) for s in F]
    w = A.average(m, rows, [0, 1, 2, 3, 4], 0.02, "counts", (0.29, 0.6)); avg.append(D(name="five emitters longer above", m=m, rows=rows, o=D(use=[0, 1, 2, 3, 4], lam=0.02, noise="counts", pat="peak", th=D(x=0.29, y=0.6), thpat="peak"), want=D(x={k: w["x"][k] for k in ("as", "eas")}, y={k: w["y"][k] for k in ("as", "eas")}))); print("averaged:", avg[0]["want"])
    json.dump(D(emitters=cases, truth=truth, lines=lines, average=avg), open(os.path.join(here, "fixtures", "axis.json"), "w"), indent=0, default=lambda q: float(q) if isinstance(q, np.floating) else int(q) if isinstance(q, np.integer) else q); print("wrote fixtures/axis.json")
