"""A quantity of the emitters across the field (OBJECTIVE_SPEC O.6): the reference, fixtures/field.json, by statsmodels' ordinary least squares.

v = c + a·x + b·y + k·((x - xm)² + (y - ym)²), xm, ym the middle of the places' extent, in the places' own units: the changes over the extent along x and y and from the
middle to half the longer extent out with their standard errors and p (t tests), the whole trend's F and p, and the bowl's place and value there with errors by
the delta method (k more than three of its errors from 0). Kurve solves it in halves of the extent by its own QR.
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/field_fixtures.py   (writes fixtures/field.json). The fuzzer's fieldFit takes field() from here.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
import statsmodels.api as sm

def field(P, line=False):
    x, v = np.array([p["x"] for p in P], float), np.array([p["v"] for p in P], float); y = np.zeros_like(x) if line else np.array([p["y"] for p in P], float); n = len(x)
    if n < (4 if line else 5): return None
    xm, ym, Rx, Ry = (x.min() + x.max()) / 2, (y.min() + y.max()) / 2, np.ptp(x) / 2, np.ptp(y) / 2; R = max(Rx, Ry); bowl = n >= (5 if line else 7)
    s = 10.0 ** round(math.log10(R)); X = [np.ones(n), (x - xm) / s] + ([] if line else [(y - ym) / s]) + ([((x - xm) ** 2 + (y - ym) ** 2) / s ** 2] if bowl else []); X = np.column_stack(X); m = sm.OLS(v, X).fit(); b, C = m.params, m.cov_params(); kb = X.shape[1] - 1
    term = lambda j, f: dict(d=float(b[j] * f), e=float(m.bse[j] * f), p=float(m.pvalues[j])); q = dict(n=n, mean=float(v.mean()), sd=float(v.std(ddof=1)), s=float(math.sqrt(m.scale)), x=term(1, 2 * Rx / s), F=float(m.fvalue), pF=float(m.f_pvalue), lo=float(m.fittedvalues.min()), hi=float(m.fittedvalues.max()), fit=[float(t) for t in m.fittedvalues], y=None if line else term(2, 2 * Ry / s), r=term(kb, (R / s) ** 2) if bowl else None, at=None)
    if bowl and abs(b[kb]) >= 3 * m.bse[kb]:
        k, a, c = b[kb], b[1], 0.0 if line else b[2]; J = np.zeros((3, kb + 1)); J[0, 1], J[0, kb] = -1 / (2 * k), a / (2 * k * k); J[2, 0], J[2, 1], J[2, kb] = 1, -a / (2 * k), (a * a + c * c) / (4 * k * k)
        if not line: J[1, 2], J[1, kb], J[2, 2] = -1 / (2 * k), c / (2 * k * k), -c / (2 * k)
        e = np.sqrt(np.diag(J @ C @ J.T)); q["at"] = dict(x=float(xm - s * a / (2 * k)), sx=float(s * e[0]), y=None if line else float(ym - s * c / (2 * k)), sy=None if line else float(s * e[1]), v=float(b[0] - (a * a + c * c) / (4 * k)), sv=float(e[2]), top=bool(k < 0))
    return q
def places(rng, n, line, v0, dv, k, noise, size=8.0, at=(12.0, -3.0)):
    x, y = at[0] + size * rng.random(n), at[1] + size * rng.random(n); c = (at[0] + 0.55 * size, at[1] + 0.4 * size); r2 = ((x - c[0]) ** 2 + (0 if line else (y - c[1]) ** 2)) / size ** 2
    return [dict(x=float(a), y=None if line else float(b), v=float(q)) for a, b, q in zip(x, y, v0 + dv * (x - at[0]) / size + k * r2 + noise * rng.standard_normal(n))]

if __name__ == "__main__":
    rng = np.random.default_rng(2812); cases = []
    for name, n, line, a in [("25 widths with a bowl", 25, False, (0.3, 0.0, 0.2, 0.006)), ("13 heights, a slope and a dome", 13, False, (3e4, 4e3, -3e4, 1500)), ("nothing across the field", 18, False, (0.3, 0, 0, 0.01)), ("six emitters: slopes alone", 6, False, (0.3, 0.05, 0, 0.005)), ("a depth scan, the focus bent", 9, True, (0.1, 0.05, 1.5, 0.03)), ("a depth scan of four", 4, True, (0.7, 0.1, 0, 0.02))]:
        P = places(rng, n, line, *a); w = field(P, line); cases.append(dict(name=name, P=P, line=line, want=w)); print(name, {k: w[k] for k in ("x", "y", "r", "at")})
    P = places(rng, 40, False, 0.3, 0.02, 0.1, 0.004, size=8e3, at=(1.2e7, -3e3)); cases.append(dict(name="in nanometres, far from the origin", P=P, line=False, want=field(P)))
    json.dump(dict(cases=cases), open(os.path.join(here, "fixtures", "field.json"), "w"), indent=0); print("wrote fixtures/field.json")
