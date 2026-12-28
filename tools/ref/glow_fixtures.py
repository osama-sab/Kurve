"""Emitters of a size typed, on a scan that glows (FIJI_SPEC F.8b, point 7): the reference for emitterFit's o.size (emitterLocal), written
again from its definition in NumPy and SciPy, and fixtures/glow.json.

The places: the size detector's (detect_fixtures.detect at 1.201 times the smaller FWHM asked for), from the highest, one within 0.7 of the
size of a higher one left out. Each spot is fitted on the cells within two of its FWHMs of its place (Y counted ky = wx/wy times) with
B + b1 u + b2 v + b3 u² + b4 uv + b5 v² + A·pattern, u and v the distances from the place over that radius, plus its neighbours' light as their
own fits have it (those within 4.5 FWHMs, each out to 3), by Poisson's maximum likelihood (least squares weighted by the model, again until it
stands still), or by plain least squares from the scatter; all of them again until no value moves by 1e-9 of its error.
What Kurve does until nothing moves by a fiftieth of an error is so compared to a few hundredths of one where spots are near each other, and to
rounding where they are not.

Usage: PYREF=… python3.13 -I tools/ref/glow_fixtures.py
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy.optimize import least_squares
from emitter_fixtures import pattern, axes
from detect_fixtures import detect

FW = math.sqrt(2) / math.sqrt(2 * math.log(2))   # a diameter 2√2 σ over a Gaussian's FWHM 2√(2 ln 2) σ
def local(m, o):
    nx, ny = m["nx"], m["ny"]; X, Y = np.array(m["xs"]), np.array(m["ys"]); z = np.array(m["z"], float); wx, wy = o["size"]; ky = wx / wy; R = 2 * wx; g = pattern(o["pat"], o.get("deep"))
    S = []
    for s in detect(m, dict(d=min(wx, wy) * FW, snr=o.get("snr", 5), noise=o["noise"], t=o.get("t", 1.0))):
        if all(math.hypot((s["x"] - q["x"]) / wx, (s["y"] - q["y"]) / wy) >= 0.7 for q in S): S.append(s)
    XX, YY = [q.ravel() for q in np.meshgrid(X, Y)]; noise, t = o["noise"], o.get("t", 1.0); s2 = (lambda v: np.maximum(v * t, 1) / (t * t)) if noise == "rate" else (lambda v: np.maximum(v, 1.0))
    light = lambda p, x, y: p[0] * g((x - p[1]) / p[3], (y - p[2]) / p[4], p[5])
    P = [np.array([s["h"], s["x"], s["y"], wx, wy, 0.0]) for s in S]; near = [[j for j in range(len(S)) if j != i and math.hypot(S[i]["x"] - S[j]["x"], ky * (S[i]["y"] - S[j]["y"])) < 4.5 * wx] for i in range(len(S))]; out = [None] * len(S)
    for turn in range(60):
        moved = 0.0
        for i, s in enumerate(S):
            use = (XX - s["x"]) ** 2 + ((YY - s["y"]) * ky) ** 2 <= R * R * (1 + 1e-12); cx, cy, v = XX[use], YY[use], z[use]; u, w = (cx - s["x"]) / R, (cy - s["y"]) * ky / R; nb = np.zeros(len(v))
            for j in near[i]: q = P[j]; nb += np.where(np.hypot(cx - q[1], (cy - q[2]) * ky) < 3 * wx, light(q, cx, cy), 0.0)
            f = lambda p: nb + p[0] + p[1] * u + p[2] * w + p[3] * u * u + p[4] * u * w + p[5] * w * w + light(p[6:], cx, cy)
            big = max(abs(np.quantile(v - nb, 0.3)), P[i][0]); xs = [big] * 6 + [P[i][0], wx, wy, wx, wy, 1.0]; p0 = np.concatenate([out[i]["p"][:6] if out[i] else [np.quantile(v - nb, 0.3), 0, 0, 0, 0, 0], P[i]])
            lo, hi = [-np.inf] * 6 + [0, -np.inf, -np.inf, wx / 3, wy / 3, -0.99], [np.inf] * 9 + [3 * wx, 3 * wy, 0.99]
            solve = lambda w2, p: least_squares(lambda q: (v - f(q)) / np.sqrt(w2), p, bounds=(lo, hi), x_scale=xs, jac="3-point", ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=2000)
            r = solve(s2(v) if noise != "scatter" else np.ones(len(v)), p0)
            if noise != "scatter":
                for k in range(60):
                    n2 = solve(s2(np.maximum(f(r.x), 0)), r.x); mv = np.max(np.abs(n2.x - r.x) / np.array(xs)); r = n2
                    if mv < 1e-12: break
            chi = float(2 * r.cost); dof = len(v) - 12; C = np.linalg.inv(r.jac.T @ r.jac) * (chi / dof if noise == "scatter" else 1); E = np.sqrt(np.diag(C)); moved = max(moved, float(np.max(np.abs(r.x[6:] - P[i]) / E[6:]))) if near[i] or turn == 0 else moved
            P[i] = r.x[6:].copy(); q = P[i]
            if min(abs(q[3] / wx - 1 / 3), abs(q[3] / wx - 3), abs(q[4] / wy - 1 / 3), abs(q[4] / wy - 3)) < 1e-6 or abs(q[5]) > 0.99 - 1e-6: P[i] = np.array([s["h"], s["x"], s["y"], wx, wy, 0.0]); moved = 1.0 if turn < 8 else moved   # no fit: its light is what the detector has
            out[i] = dict(p=r.x, C=C, E=E, chi=chi / dof, n=len(v), s=s)
        if moved < 1e-9 or (turn and not any(near)): break
    rows = []
    for q in out:
        p, C, E, s = q["p"], q["C"], q["E"], q["s"]
        if min(abs(p[9] / wx - 1 / 3), abs(p[9] / wx - 3), abs(p[10] / wy - 1 / 3), abs(p[10] / wy - 3)) < 1e-6 or abs(p[11]) > 0.99 - 1e-6: rows.append(dict(limit=True, x=s["x"], y=s["y"], n=q["n"])); continue   # a width at a third or three times the size: no fit
        ph = np.array([1, (p[7] - s["x"]) / R, (p[8] - s["y"]) * ky / R, 0, 0, 0]); ph[3:] = [ph[1] ** 2, ph[1] * ph[2], ph[2] ** 2]
        r = dict(zip(["A", "x", "y", "wx", "wy", "rho"], p[6:].tolist())); r.update(zip(["sA", "sx", "sy", "swx", "swy", "srho"], E[6:].tolist())); r.update(B=float(ph @ p[:6]), sB=float(math.sqrt(ph @ C[:6, :6] @ ph)), chi2r=q["chi"], n=q["n"]); r.update(axes(p[9], p[10], p[11], C[9:, 9:])); rows.append(r)
    return rows

if __name__ == "__main__":
    rng = np.random.default_rng(2612); K = "conf:1.3157895:1"; cases = []
    def case(name, n, step, spots, glow, pat="peak", noise="counts", t=None, size=None, near=False, ky=1.0, deep=None):
        X, Y = step * np.arange(n), step / ky * np.arange(n); XX, YY = np.meshgrid(X, Y); g = pattern(pat, deep); v = np.full(XX.shape, 12.0)
        for x, y, A, w in glow: v += A * np.exp(-4 * math.log(2) * ((XX - x) ** 2 + ((YY - y) * ky) ** 2) / w ** 2)
        for s in spots: v += s[2] * g((XX - s[0]) / s[3], (YY - s[1]) / s[4], 0.0)
        z = rng.poisson(v * (t or 1)) / (t or 1) if t or noise == "counts" else v + rng.normal(0, 6, v.shape); m = dict(nx=n, ny=n, xs=X.tolist(), ys=Y.tolist(), z=z.ravel().tolist())
        o = dict(pat=pat, noise=noise, size=size or [0.32, 0.32 / ky]); o.update({k: v for k, v in dict(t=t, deep=deep).items() if v}); r = local(m, o); cases.append(dict(name=name, m=m, o=o, near=near, want=r)); print(f"{name}: {len(r)} spots, FWHM {[round(q.get('wx', 0), 3) for q in r]}, chi2/nu {[round(q.get('chi2r', 0), 2) for q in r]}")
    far = [(1.1, 1.2, 260, 0.31, 0.31), (3.4, 1.4, 180, 0.33, 0.30), (2.2, 3.3, 220, 0.30, 0.34)]
    case("three apart on a glow, a Gaussian, in counts", 48, 0.095, far, [(2.0, 2.0, 220, 3.0)])
    case("three apart on a glow, the theory's pattern", 48, 0.095, far, [(2.6, 1.7, 180, 3.2)], pat=K)
    case("the size typed a quarter small, a rate over 10 ms", 48, 0.095, [(a, b, A * 100, c, d) for a, b, A, c, d in far], [(2.0, 2.4, 15000, 3.0)], noise="rate", t=0.01, size=[0.25, 0.25])
    case("from the scatter", 48, 0.095, far, [(1.8, 2.4, 200, 3.0)], noise="scatter", near=True)
    case("two near each other and one apart", 48, 0.095, [(1.4, 1.6, 320, 0.32, 0.32), (1.95, 1.75, 240, 0.32, 0.32), (3.3, 3.2, 200, 0.32, 0.32)], [(2.0, 2.0, 200, 3.0)], near=True)
    json.dump(dict(cases=cases), open(os.path.join(here, "fixtures", "glow.json"), "w"), separators=(",", ":")); print("written")
