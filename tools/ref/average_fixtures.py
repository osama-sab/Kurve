"""The averaged spot (OBJECTIVE_SPEC O.4): fixtures/average.json. The penalised surface through every emitter's cells worked out again from its
definition: SciPy's cubic B-splines on uniform knots a quarter of an FWHM apart as a dense matrix, NumPy's solution of the penalised normal equations,
the widths by brentq on the splines themselves, the theory's profile a Gaussian of its FWHM, the errors by solving again without each emitter, and with
fewer than four from the cells' noise through the weights.
Usage: PYTHONPATH=$PYREF python3.13 tools/ref/average_fixtures.py"""
import json, math, os, sys
import numpy as np
from scipy.interpolate import BSpline
from scipy.optimize import brentq
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emitter_fixtures as E

here = os.path.dirname(os.path.abspath(__file__)); L4 = 4 * math.log(2); G = lambda q: np.exp(-L4 * q)

def ringsum(g, r):
    """The integral of g·r from the centre to each of r (evenly spaced from 0), g even about the centre: over each step the cubic through the four circles nearest, or the last four, integrated by its coefficients."""
    n = len(r) - 1; f = np.concatenate([[-(g[1] * r[1])], g * r]); out = [0.0]   # f[k + 1] at circle k; before the centre f is odd
    for i in range(1, n + 1): k = min(i - 2, n - 3); c = np.linalg.solve(np.vander(np.arange(4.0), 4, increasing=True), f[k + 1: k + 5]); a = i - 1 - k; out.append(out[-1] + (r[1] - r[0]) * sum(c[j] * ((a + 1) ** (j + 1) - a ** (j + 1)) / (j + 1) for j in range(4)))
    return np.array(out)
def average(m, rows, use, lam, noise, th, R=2.0):
    X, Y, Z = np.array(m["xs"]), np.array(m["ys"]), np.array(m["z"], float).reshape(m["ny"], m["nx"])
    med = lambda k: float(np.median([rows[i][k] for i in use])); wx, wy = med("wx"), med("wy"); GX, GY = np.meshgrid(X, Y)
    S = []
    for g, i in enumerate(use):
        q = rows[i]; u, w = (GX - q["x"]) / wx, (GY - q["y"]) / wy; oth = [p for j, p in enumerate(rows) if j != i]; e = u * u + w * w
        far = lambda d: np.all([((GX - p["x"]) / wx) ** 2 + ((GY - p["y"]) / wy) ** 2 >= d * d for p in oth], axis=0) if oth else np.ones_like(u, bool)
        ring = (np.abs(u) <= 4) & (np.abs(w) <= 4) & (e >= 2.25 ** 2) & (e <= 16) & far(2.25); lev = Z[ring].mean() if ring.sum() >= 20 else q["B"]
        on = (np.abs(u) <= R) & (np.abs(w) <= R) & far(1.0); light = sum((p["A"] * G(((GX - p["x"]) / p["wx"]) ** 2 + ((GY - p["y"]) / p["wy"]) ** 2) for p in oth), np.zeros_like(u))
        s = np.sqrt(np.maximum(lev + light + q["A"] * G(((GX - q["x"]) / q["wx"]) ** 2 + ((GY - q["y"]) / q["wy"]) ** 2), 1)) if noise == "counts" else np.full_like(Z, math.sqrt(float(np.median([rows[k]["chi2r"] for k in use]))))
        for r, c in zip(*np.nonzero(on)): S.append((u[r, c], w[r, c], (Z[r, c] - lev - light[r, c]) / q["A"], (q["A"] / s[r, c]) ** 2, g, GX[r, c] - q["x"], GY[r, c] - q["y"]))
    S = np.array(S); U, Wv, V, K, g, dx, dy = S.T; L = round(2 * R / 0.25); h = 2 * R / L; nb = L + 3; t = -R + h * np.arange(-3, L + 4); k = K / K.mean()
    one = lambda p: BSpline.design_matrix(np.clip(p, -R, R), t, 3).toarray(); A = np.einsum("ij,ik->ijk", one(Wv), one(U)).reshape(len(U), -1)
    D = np.diff(np.eye(nb), 3, axis=0); I = np.eye(nb); P = np.kron(I, D.T @ D) + np.kron(D.T @ D, I) + 0.0
    grid = -R + 2 * R * np.arange(121) / 120
    def read(sel, y):
        M = (A[sel].T * k[sel]) @ A[sel] + lam * P + 1e-9 * np.eye(nb * nb); return np.linalg.solve(M, A[sel].T @ (k[sel] * y[sel]))
    def prof(c, ax): return (lambda p: np.einsum("ij,j->i", np.einsum("ij,ik->ijk", one(np.zeros_like(p)) if ax == 0 else one(p), one(p) if ax == 0 else one(np.zeros_like(p))).reshape(len(p), -1), c))
    def nums(c):
        out = []
        for ax, w in ((0, wx), (1, wy)):
            f = prof(c, ax); v = f(grid); top = v[np.abs(grid) < 0.4].max(); d = {"v": v / top}; ends = {}
            fine = np.linspace(-0.4, 0.4, 16001); p0 = fine[f(fine).argmax()]; fine = np.linspace(p0 - 5e-5, p0 + 5e-5, 4001); fv = f(fine); mt, at = fv.max(), fine[fv.argmax()]
            for nm, lv in (("w50", 0.5), ("w10", 0.1)):
                e = []
                for sg in (1, -1):
                    p = at
                    while abs(p) < R and f(np.array([p]))[0] >= lv * mt: p += sg * 0.02
                    e.append(brentq(lambda q: f(np.array([q]))[0] - lv * mt, p - sg * 0.02, p, xtol=1e-13) if abs(p) < R else math.nan)
                d[nm] = (e[0] - e[1]) * w; ends[nm] = e
            d["as"] = (sum(ends["w10"]) - sum(ends["w50"])) / (ends["w10"][0] - ends["w10"][1])   # its middle at a tenth less its middle at a half, over half its width at a tenth
            out.append(d)
        out.append(enclosed(c))
        return out
    # the light within a radius: the surface's mean about 48 places on each of 41 circles out to R of the smaller FWHM, over r·dr
    Rm = R * min(wx, wy); er = Rm * np.arange(41) / 40; ang = (np.arange(48) + 0.5) * math.pi / 24
    def share(g): F = ringsum(g, er); return F / F[-1]
    def hold(F, lv): i = next(i for i in range(1, 41) if F[i] >= lv > F[i - 1]); return er[i - 1] + (lv - F[i - 1]) / (F[i] - F[i - 1]) * (er[i] - er[i - 1])
    def enclosed(c):
        u, w = np.outer(er, np.cos(ang)).ravel() / wx, np.outer(er, np.sin(ang)).ravel() / wy; F = share(np.einsum("ij,j->i", np.einsum("ij,ik->ijk", one(w), one(u)).reshape(len(u), -1), c).reshape(41, 48).mean(axis=1)); return {"f": F, "r50": hold(F, 0.5), "r80": hold(F, 0.8)}
    allc = np.ones(len(U), bool); c = read(allc, V); T = nums(c); n = len(use); res = dict(n=n, cells=len(U), x=T[0], y=T[1], enc=dict(T[2], R=Rm)); tf = share(G((er / th[0]) ** 2)); res["enc"].update(tf=tf, t50=hold(tf, 0.5), t80=hold(tf, 0.8))
    for ax, nm in enumerate("xy"):
        w = (wx, wy)[ax]; res[nm]["th"], res[nm]["t50"], res[nm]["t10"] = G((grid * w / th[ax]) ** 2), th[ax], th[ax] * math.sqrt(math.log2(10))
        if n >= 4:
            if ax == 0: J = [nums(read(g != j, V)) for j in range(n)]
            se = lambda f: np.sqrt((n - 1) / n * np.sum([(f(q[ax]) - np.mean([f(p[ax]) for p in J], axis=0)) ** 2 for q in J], axis=0)); res[nm]["e"], res[nm]["e50"] = se(lambda d: d["v"]), float(se(lambda d: d["w50"])); res[nm]["eas"] = float(se(lambda d: d["as"]))
        else:
            M = np.linalg.inv((A.T * k) @ A + lam * P + 1e-9 * np.eye(nb * nb)); H = np.einsum("ij,ik->ijk", one(np.zeros(121)) if ax == 0 else one(grid), one(grid) if ax == 0 else one(np.zeros(121))).reshape(121, -1) @ M @ (A.T * k); res[nm]["e"] = np.sqrt((H ** 2 / K).sum(1))
    if n >= 4: se = lambda f: np.sqrt((n - 1) / n * np.sum([(f(q[2]) - np.mean([f(p[2]) for p in J], axis=0)) ** 2 for q in J], axis=0)); res["enc"].update(e=se(lambda d: d["f"]), e50=float(se(lambda d: d["r50"])), e80=float(se(lambda d: d["r80"])))
    plain = lambda q: {k: plain(v) for k, v in q.items()} if isinstance(q, dict) else [plain(v) for v in q] if isinstance(q, (list, np.ndarray)) else float(q) if isinstance(q, np.floating) else q
    return plain(res)

if __name__ == "__main__":
    D = dict; out = []
    field = [D(x=1.3 + 1.7 * (i % 3) + 0.037 * i, y=1.3 + 1.6 * (i // 3) + 0.023 * (i % 4), A=150 + 90 * i, wx=0.29 + 0.004 * i, wy=0.33 - 0.004 * i) for i in range(6)]
    for name, spots, use, lam, noise in [("six emitters in counts", field, [5, 4, 3, 2, 1, 0], 3e-4, "counts"), ("five of six, the light of the sixth taken off", field, [5, 4, 2, 1, 0], 2e-3, "counts"), ("three, errors from the noise alone", field[:3], [2, 1, 0], 1e-3, "counts"), ("six from the scatter", field, [0, 1, 2, 3, 4, 5], 1e-3, "scatter")]:
        E.rng = np.random.default_rng(len(name)); m = E.scan(52, 44, 0.12, 0.11, 18, spots, "peak"); rows = [D(x=s["x"] + 0.002, y=s["y"] - 0.003, A=1.01 * s["A"], B=17.6, wx=s["wx"] * 1.01, wy=s["wy"] * 0.99, rho=0.0, chi2r=1.0 if noise == "counts" else 20.0 + i) for i, s in enumerate(spots)]
        w = average(m, rows, use, lam, noise, (0.285, 0.31)); out.append(D(name=name, m=m, rows=rows, o=D(use=use, lam=lam, noise=noise, pat="peak", th=D(x=0.285, y=0.31), thpat="peak"), want=w))
    json.dump(out, open(os.path.join(here, "fixtures", "average.json"), "w"), indent=0)
    print("wrote fixtures/average.json")
