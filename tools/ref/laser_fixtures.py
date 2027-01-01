"""Brightness against the laser's power (OBJECTIVE_SPEC O.6): the reference, fixtures/laser.json, worked out again from the definitions with SciPy.

curve: A = a·P/(1 + q·P) by scipy.optimize.least_squares, the errors from its Jacobian (made larger by the root of chi²/dof where that is above 1), I∞ = a/q and Psat = 1/q by the
delta method, Psat's interval the ends of q's.
follow: the emitters of one scan through a series: each scan's shift the mean of the offsets of its emitters from theirs; the level under each the mean of the cells 2.25 to 4 FWHMs
out (as far from any other); its height by the pattern g·(1 + s)/(1 + s·e), s = q·P, over the cells within 0.9 FWHM, the cells those of the place and size of the round before, from the 20th round on the same ones (else a cell on the edge goes in and out for ever); place and size free where it is ten of its errors high (least_squares
with the weights of the counts expected), else held at the shift and the size the others give; the curve fitted to the heights, and again until q stays.
Usage: PYREF=$SC/pyref python3.13 -I tools/ref/laser_fixtures.py   (writes fixtures/laser.json). The fuzzer's satFit and emitterPower take curve() and follow() from here.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy.optimize import least_squares
from scipy.stats import t as T, norm
from scipy.special import j1
import emitter_fixtures as E
D = dict; K = "conf:1.3157895:1"; WT = 0.285542272068815; KE = 2 * math.pi * 0.95 * WT / 0.532   # the theory's FWHM in µm for 532 and 700 nm, NA 0.95, 1 Airy unit
airy = lambda v: np.where(np.abs(v) < 1e-6, 1.0, (2 * j1(np.where(np.abs(v) < 1e-6, 1.0, v)) / np.where(np.abs(v) < 1e-6, 1.0, v)) ** 2)

def curve(P, A, S):
    P, A, S = (np.array(v, float) for v in (P, A, S)); ok = (P > 0) & np.isfinite(A) & (S > 0); P, A, S = P[ok], A[ok], S[ok]
    if len(set(P)) < 3: return None
    pm, am = P.max(), np.abs(A).max(); p, y, s = P / pm, A / am, S / am; best = None
    for q0 in (-0.2, 0.0, 0.3, 1.0, 5.0, 50.0):
        r = least_squares(lambda v: (y - v[0] * p / np.maximum(1 + v[1] * p, 1e-6)) / s, [max(y[0] / p[0], 1e-3) * (1 + q0 * p[0]), q0], ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=4000, jac="3-point", x_scale=[1, max(1, q0)])
        if best is None or r.cost < best.cost: best = r
    a, q = best.x; d = 1 + q * p; J = np.column_stack([p / d, -a * p * p / d ** 2]) / s[:, None]; chi, dof = 2 * best.cost, len(p) - 2; m = max(1.0, chi / dof); C = np.linalg.inv(J.T @ J) * m; sq = math.sqrt(C[1, 1]); tq = T.isf(0.025, dof) if m > 1 else norm.isf(0.025); told = q > 3 * sq
    out = D(a=a * am / pm, sa=math.sqrt(C[0, 0]) * am / pm, q=q / pm, sq=sq / pm, chi2=chi, told=bool(told), lo=pm / (q + tq * sq) if q + tq * sq > 0 else None, hi=pm / (q - tq * sq) if q - tq * sq > 0 else None)
    if told: g = np.array([1 / q, -a / q ** 2]); out.update(Is=a / q * am, sIs=math.sqrt(g @ C @ g) * am, Ps=pm / q, sPs=pm * sq / q ** 2)
    return {k: (float(v) if isinstance(v, (float, np.floating)) else v) for k, v in out.items()}

def follow(L, use, ref, pat):
    G = E.pattern(pat); med = lambda k: float(np.median([r[k] for r in L[ref]["rows"]])); W = (med("wx"), med("wy")); R0 = L[ref]["rows"]; shape = lambda ex, ey, rho, s: (lambda g, u: g * (1 + s) / (1 + s * airy(KE * u)))(G(ex, ey, rho), np.sqrt(np.maximum(0, ex * ex + ey * ey + 2 * rho * ex * ey)))
    for q in L:
        off = np.array([(b["x"] - a["x"], b["y"] - a["y"]) for a, b in zip(R0, q["rows"])]); q["d"] = (0.0, 0.0) if q is L[ref] else tuple(off.mean(axis=0)); q["XX"], q["YY"] = np.meshgrid(np.array(q["M"]["xs"]), np.array(q["M"]["ys"])); q["Z"] = np.array(q["M"]["z"], float).reshape(q["XX"].shape)
    var = lambda v: np.maximum(v, 1.0); out = []
    for i in use:
        r = R0[i]; cs = []
        for q in L:
            o = q["rows"][i]; cx, cy = o["x"], o["y"]; X, Y, Z = q["XX"], q["YY"], q["Z"]; oth = [b for j, b in enumerate(q["rows"]) if j != i]; u2 = ((X - cx) / W[0]) ** 2 + ((Y - cy) / W[1]) ** 2; far = np.all([((X - b["x"]) / W[0]) ** 2 + ((Y - b["y"]) / W[1]) ** 2 >= 2.25 ** 2 for b in oth], axis=0) if oth else np.ones_like(u2, bool); ring = Z[(u2 >= 2.25 ** 2) & (u2 <= 16) & far]; on = u2 <= 2.25
            light = sum((b["A"] * G((X[on] - b["x"]) / b["wx"], (Y[on] - b["y"]) / b["wy"], b["rho"]) for b in oth), np.zeros(on.sum())); cs.append(D(x=X[on], y=Y[on], z=Z[on], l=light, b=float(ring.mean()), sb=float(ring.std() / math.sqrt(len(ring) - 1)), free=o["A"] >= 10 * o["sA"], P=q["P"], p=[o["A"], cx, cy, 1.0], at=(r["x"] + q["d"][0], r["y"] + q["d"][1])))
        qq, kk, last = 0.0, 1.0, None
        for it in range(60):
            H = []
            for c in cs:
                s = max(0.0, qq) * c["P"]
                if not c["free"]: c["p"][1:] = [c["at"][0], c["at"][1], kk]
                def val(p, sel=slice(None)): return shape((c["x"][sel] - p[1]) / (p[3] * r["wx"]), (c["y"][sel] - p[2]) / (p[3] * r["wy"]), r["rho"], s)
                def core(p): ex, ey = (c["x"] - p[1]) / (p[3] * r["wx"]), (c["y"] - p[2]) / (p[3] * r["wy"]); return ex * ex + ey * ey + 2 * r["rho"] * ex * ey <= 0.81
                sel = c["on"] = c["on"] if it >= 20 else core(c["p"]); h = val(c["p"], sel); w = 1 / var(c["b"] + c["l"][sel] + max(0, c["p"][0]) * h); y = c["z"][sel] - c["b"] - c["l"][sel]; A = float((w * h * y).sum() / (w * h * h).sum()); v = float(1 / (w * h * h).sum()); lev = float((w * h).sum() / (w * h * h).sum())
                if c["free"]:
                    w = 1 / np.sqrt(var(c["b"] + c["l"][sel] + max(0, c["p"][0]) * h)); f = least_squares(lambda p: (y - p[0] * val(p, sel)) * w, [A] + c["p"][1:], x_scale=[abs(A), W[0] * 0.1, W[1] * 0.1, 0.1], ftol=1e-15, xtol=1e-15, gtol=1e-15, max_nfev=500, jac="3-point"); C = np.linalg.inv(f.jac.T @ f.jac); c["p"] = list(f.x[:3]) + [abs(f.x[3])]; c["sk"] = math.sqrt(C[3, 3]); H.append((f.x[0], math.sqrt(C[0, 0] + (lev * c["sb"]) ** 2)))
                else: c["p"][0] = A; H.append((A, math.sqrt(v + (lev * c["sb"]) ** 2)))
            fr = [c for c in cs if c["free"]]
            if fr: ww = np.array([1 / c["sk"] ** 2 for c in fr]); kk = float((ww * [c["p"][3] for c in fr]).sum() / ww.sum())
            F = curve([c["P"] for c in cs], [h[0] for h in H], [h[1] for h in H]); qq = F["q"]; now = max(0, qq) * max(c["P"] for c in cs)
            if last is not None and abs(now - last) < 1e-9 * (1 + now) and it > 2: break
            last = now
        out.append(D(A=[float(h[0]) for h in H], sA=[float(h[1]) for h in H], b=[c["b"] for c in cs], fit=F, w=kk))
    return out
def scans(rng, PP, S, n=44, d=0.1, bg=(5.0, 4.0), noise=True, wide=1.0):
    """The scans of emitters S [{x, y, Is, Ps}] at powers PP, each moved a little: spots by the same pattern, and rows as a fit might give them (their true places with small errors)."""
    L, X, G = [], np.arange(n) * d, E.pattern(K); XX, YY = np.meshgrid(X, X)
    for P in PP:
        dx, dy = rng.uniform(-0.1, 0.1, 2) if L else (0.0, 0.0); z = np.full_like(XX, bg[0] + bg[1] * P); rows = []
        for q in S: s = P / q["Ps"]; ex, ey = (XX - q["x"] - dx) / (WT * wide), (YY - q["y"] - dy) / (WT * wide); A = q["Is"] * s / (1 + s); z = z + A * G(ex, ey, 0.0) * (1 + s) / (1 + s * airy(KE * np.hypot(ex, ey))); rows.append(D(x=float(q["x"] + dx + rng.normal(0, 0.003)), y=float(q["y"] + dy + rng.normal(0, 0.003)), wx=float(WT * wide * rng.uniform(0.98, 1.05)), wy=float(WT * wide * rng.uniform(0.98, 1.05)), rho=float(rng.uniform(-0.05, 0.05)), A=float(A), sA=float(max(1.0, math.sqrt(A + bg[0] + bg[1] * P) / 3)), B=float(bg[0] + bg[1] * P), sB=1.0, why=""))
        L.append(D(P=float(P), M=D(nx=n, ny=n, xs=[float(v) for v in X], ys=[float(v) for v in X], z=[float(v) for v in (rng.poisson(z) if noise else z).ravel()]), rows=rows, noise="counts"))
    return L
plain = lambda q: {k: plain(v) for k, v in q.items() if k not in ("XX", "YY", "Z", "d")} if isinstance(q, dict) else [plain(v) for v in q] if isinstance(q, (list, tuple)) else q

if __name__ == "__main__":
    rng = np.random.default_rng(2912); cv = []
    for name, P, Is, Ps, f in [("half a decade either side", [0.2, 0.5, 1, 2, 4, 8], 300, 1.2, 0.02), ("three powers", [0.5, 2, 8], 300, 1.2, 0.02), ("far from saturated", [0.1, 0.2, 0.3, 0.5], 300, 40, 0.03), ("scattering by more than its errors", [0.2, 0.5, 1, 2, 4, 8, 16], 3e4, 1.2e3, 0.2), ("in watts and kilocounts", [1e-4, 3e-4, 1e-3, 3e-3], 88.0, 6e-4, 0.02)]:
        P = np.array(P) * (1e3 if Ps > 1e3 else 1); A0 = Is * P / (P + Ps); S = np.maximum(A0 * 0.02, 1e-3 * Is); A = A0 + rng.standard_normal(len(P)) * A0 * f; cv.append(D(name=name, P=[float(v) for v in P], A=[float(v) for v in A], S=[float(v) for v in S], want=curve(P, A, S))); print(name, cv[-1]["want"])
    PP = [0.1, 0.4, 1, 3, 8]; S = [D(x=0.8 + 1.35 * (i % 3) + float(rng.uniform(-0.1, 0.1)), y=0.85 + 1.35 * (i // 3) + float(rng.uniform(-0.1, 0.1)), Is=float(rng.uniform(150, 400)), Ps=float(rng.uniform(0.8, 1.6))) for i in range(9)]; L = scans(rng, PP, S); use = [0, 2, 4, 7]; w = follow(L, use, 3, K); print("followed:", [(round(q["fit"]["Is"], 1), round(q["fit"]["Ps"], 3), round(q["w"], 4)) for q in w], "made", [(round(S[i]["Is"], 1), round(S[i]["Ps"], 3)) for i in use])
    # an emitter at 23 times its saturation power, found by the fuzzer on 31.12: the size of one scan's spot once stayed at 2.08 after a fit that failed, and Psat came out 20 times too low. The scans are kept as they were found.
    st = json.load(open(os.path.join(here, "fixtures", "laser.json"))).get("stuck"); st["want"] = follow([dict(q, M=dict(q["M"])) for q in st["L"]], st["use"], st["ref"], st["pat"]); print("stuck:", st["want"][0]["fit"]["q"])
    json.dump(D(stuck=dict(st, L=plain(st["L"])), curves=cv, series=D(L=plain(L), use=use, ref=3, pat=K, ke=KE, want=w, made=S)), open(os.path.join(here, "fixtures", "laser.json"), "w"), indent=0); print("wrote fixtures/laser.json", os.path.getsize(os.path.join(here, "fixtures", "laser.json")) // 1024, "KB")
