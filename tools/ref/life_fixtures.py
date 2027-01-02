"""Lifetimes and strengths (COVERAGE_SPEC C.12): the reference for kmCurve, logrankTest, weibLife, medianRanks, weibRank and the Weibull and gamma of distFit,
fixtures/life.json.

Kaplan and Meier's curve, Greenwood's sum, the median's rule (R's survfit) and the mean with its error in exact fractions, the intervals in 40 digits; statsmodels'
SurvfuncRight has to agree to 1e-12. Log-rank, Gehan-Breslow and Tarone-Ware by statsmodels' survdiff. Weibull: the likelihood written out in 40 digits, its top by
mpmath's findroot, the covariance from its second derivatives by mpmath's diff, the likelihood-ratio limits by findroot on the profile; scipy.stats.weibull_min.fit on
CensoredData has to agree to 1e-3. Median ranks in exact fractions.

Usage: PYREF=... python3.13 -I tools/ref/life_fixtures.py [--check]
"""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(here, "fixtures", "life.json")
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
from fractions import Fraction as Q
import numpy as np, mpmath as mp
from scipy import stats
from scipy.optimize import brentq
from statsmodels.duration.survfunc import SurvfuncRight, survdiff
mp.mp.dps = 40; rng = np.random.default_rng(1201); f = lambda v: None if v is None else float(v); M = lambda q: mp.mpf(q.numerator) / q.denominator if isinstance(q, Q) else mp.mpf(q)
Z = lambda c: mp.sqrt(2) * mp.erfinv(mp.mpf(c))

def km(T, F, conf, ci):
    z = Z(conf); ts = sorted(set(T)); at, S, V, R = len(T), Q(1), Q(0), []
    for t in ts:
        d = sum(1 for a, b in zip(T, F) if a == t and b); c = sum(1 for a, b in zip(T, F) if a == t and not b)
        if d: S *= Q(at - d, at); V = None if (V is None or d == at) else V + Q(d, at * (at - d))
        if V is None: se = lo = hi = None
        else:
            s, q = M(S), mp.sqrt(M(V)); se = s * q
            if V == 0: lo = hi = s
            elif ci == "log": lo, hi = s * mp.exp(-z * q), min(mp.mpf(1), s * mp.exp(z * q))
            elif ci == "loglog": a = z * q / mp.log(s); lo, hi = s ** mp.exp(-a), s ** mp.exp(a)
            else: lo, hi = max(mp.mpf(0), s - z * se), min(mp.mpf(1), s + z * se)
        R.append([t, at, d, c, S, se, lo, hi]); at -= d + c
    def half(j):
        for k, r in enumerate(R):
            v = None if r[j] is None else M(r[j])
            if v is not None and v <= mp.mpf(1) / 2:
                if v == mp.mpf(1) / 2:
                    for s in R[k + 1:]:
                        if s[j] is not None and M(s[j]) < v: return (r[0] + s[0]) / 2
                return r[0]
        return None
    X = [Q(t) for t in ts]; m = len(X); A = [sum((R[i][4] * (X[i + 1] - X[i]) for i in range(k, m - 1)), Q(0)) for k in range(m)]
    var = sum((A[i] ** 2 * Q(R[i][2], R[i][1] * (R[i][1] - R[i][2])) for i in range(m) if R[i][2] and R[i][1] > R[i][2]), Q(0))
    sf = SurvfuncRight(np.array(T, float), np.array(F, int)); ev = [r for r in R if r[2]]
    assert np.allclose(sf.surv_prob, [float(r[4]) for r in ev], rtol=1e-12, atol=1e-15); assert all(abs(a - float(r[5])) < 1e-12 for a, r in zip(sf.surv_prob_se, ev) if r[5] is not None)
    return {"rows": [[r[0], r[1], r[2], r[3], f(M(r[4])), f(r[5]), f(r[6]), f(r[7])] for r in R], "med": [half(4), half(6), half(7)], "mean": [float(A[0] + X[0]), float(mp.sqrt(M(var)))]}

def units(n, b, h, stop, step=None, g=0.0, rng=rng):
    t = g + h * rng.weibull(b, n); F = np.ones(n, bool)
    if stop: c = g + h * stop * rng.uniform(0.3, 2, n); F = t <= c; t = np.minimum(t, c)
    if step: t = np.maximum(step, np.round(t / step) * step)
    return [float(v) for v in t], [bool(v) for v in F]

def weib(T, F, conf, thr=None, shares=(.01, .1, .5), thr0=None, check=True):
    T = [mp.mpf(v) for v in T]; r = sum(F); X2 = Z(conf) ** 2; three = thr == "fit"; c0 = mp.mpf(0) if thr in (None, "fit") else mp.mpf(thr); logs = lambda c: sum(mp.log(t - c) for t, e in zip(T, F) if e)
    def L(b, h, c=c0): return r * mp.log(b) - r * b * mp.log(h) + (b - 1) * logs(c) - sum(((t - c) / h) ** b for t in T if t > c)
    eta = lambda b, c=c0: (sum((t - c) ** b for t in T if t > c) / r) ** (1 / mp.mpf(b))
    def score(b, c=c0): x = [(t - c, e) for t, e in zip(T, F) if t > c]; s = [t ** b for t, _ in x]; return sum(a * mp.log(t) for a, (t, _) in zip(s, x)) / sum(s) - 1 / b - logs(c) / r
    def shape(c=c0):
        a, z = mp.mpf("0.05"), mp.mpf(2)
        while score(z, c) < 0: z *= 2
        return mp.findroot(lambda b: score(b, c), (a, z), solver="anderson", tol=1e-60)
    g = c0
    if three:
        def slope(c): b = shape(c); h = eta(b, c); return -(b - 1) * sum(1 / (t - c) for t, e in zip(T, F) if e) + b / h * sum(((t - c) / h) ** (b - 1) for t in T if t > c)
        g = mp.findroot(slope, (mp.mpf(thr0[0]), mp.mpf(thr0[1])), solver="anderson", tol=1e-50)
    b = shape(g); h = eta(b, g); P = [b, h] + ([g] if three else []); n = len(P); H = mp.matrix(n, n)
    def part(i, j): o = [0] * n; o[i] += 1; o[j] += 1; return mp.diff(lambda *a: L(*a) if three else L(a[0], a[1], g), tuple(P), tuple(o), h=mp.mpf(10) ** -12)
    for i in range(n):
        for j in range(i, n): H[i, j] = H[j, i] = -part(i, j)
    V = H ** -1; grad = lambda fn: mp.sqrt(sum(a * d * V[i, j] for i, a in enumerate(q) for j, d in enumerate(q))) if (q := [mp.diff(lambda *a: fn(*a), tuple(P), tuple(int(i == j) for i in range(n))) for j in range(n)]) else None
    life = [lambda b, h, c=g, w=-mp.log(1 - mp.mpf(str(p))): c + h * w ** (1 / b) for p in shares]; mean = lambda b, h, c=g: c + h * mp.gamma(1 + 1 / b)
    out = {"b": f(b), "h": f(h), "g": f(g), "se": [f(mp.sqrt(V[i, i])) for i in range(n)], "mean": [f(mean(*P)), f(grad(mean))], "life": [[f(q(*P)), f(grad(q))] for q in life]}
    if not three:
        top = L(b, h); prof = lambda k: 2 * (top - L(k, eta(k, g), g)) - X2
        def profT(w, t):   # the life t at a share, the shape at its best there
            d = [(mp.log((v - g) / (t - g)), e) for v, e in zip(T, F) if v > g]; sl = lambda k: r / k + sum(q for q, e in d if e) - w * sum(q * mp.exp(k * q) for q, _ in d)
            lo, hi = b, b
            while sl(lo) < 0: lo /= 2
            while sl(hi) > 0: hi *= 2
            k = b if lo == hi else mp.findroot(sl, (lo, hi), solver="anderson", tol=1e-50); return 2 * (top - L(k, (t - g) / w ** (1 / k), g)) - X2
        def ends(fn, x, s):
            o = []
            for d in (-1, 1):
                a, c = x, x * (1 + d * s)
                while fn(c) < 0: a, c = c, c * (1 + d * s)
                o.append(f(mp.findroot(fn, (a, c), solver="anderson", tol=1e-20)))
            return o
        out["lr"] = {"b": ends(prof, b, .2), "h": ends(lambda t: profT(mp.mpf(1), t + g), h, .1), "life": [ends(lambda u, w=-mp.log(1 - mp.mpf(str(p))): profT(w, u + g), q(*P) - g, .15) for p, q in zip(shares, life)]}
        out["lr"]["life"] = [[f(mp.mpf(v) + g) for v in e] for e in out["lr"]["life"]]
        if not check: return out
        x = np.array([float(t - g) for t in T]); e = np.array(F); k, _, lam = stats.weibull_min.fit(stats.CensoredData(uncensored=x[e], right=x[~e]), floc=0); assert abs(k / out["b"] - 1) < 1e-3 and abs(lam / out["h"] - 1) < 1e-3, (k, lam, out)
    return out
def make():
    D = {"km": [], "lr": [], "weib": [], "rank": [], "dist": []}
    aml = ([9, 13, 13, 18, 23, 28, 31, 34, 45, 48, 161], [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0]), ([5, 5, 8, 8, 12, 16, 23, 27, 30, 33, 43, 45], [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1])
    aml = [([float(v) for v in t], [bool(e) for e in F]) for t, F in aml]
    sets = aml + [units(40, 1.5, 100, 1, 10), units(25, 3, 20, 0), units(200, .8, 1e4, .7, 500), units(12, 2, 1, .5), ([1., 2., 3., 4.], [True] * 4), ([2., 4., 4., 6., 8., 9.], [True, True, False, True, False, False])]
    for k, (T, F) in enumerate(sets):
        for ci in ("log", "loglog", "plain"): conf = [.95, .9, .99][k % 3]; D["km"].append({"T": T, "F": F, "ci": ci, "conf": conf, **km(T, F, conf, ci)})
    for k in range(8):
        G = aml if k == 0 else [units(int(rng.integers(8, 60)), 1.4, 100 * (1 + .25 * j * (k % 3)), [1, 0, .6][j % 3], [10, None, 1][k % 3]) for j in range(2 + k % 3)]
        T = np.concatenate([g[0] for g in G]); S = np.concatenate([g[1] for g in G]).astype(int); g = np.concatenate([[j] * len(q[0]) for j, q in enumerate(G)])
        w = {}
        for nm, kw in (("logrank", {}), ("breslow", {"weight_type": "gb"}), ("tarone", {"weight_type": "tw"})): x, p = survdiff(T, S, g, **kw); w[nm] = [float(x), float(stats.chi2.sf(x, len(G) - 1))]
        D["lr"].append({"G": [{"T": q[0], "F": q[1]} for q in G], "want": w})
    nist = ([54., 187., 216., 240., 244., 335., 361., 373., 375., 386.] + [500.] * 10, [True] * 10 + [False] * 10)
    for k, (T, F, thr) in enumerate([(*nist, None), (*units(30, 10, 420, 0), None), (*units(25, .9, 1e4, 1), None), (*units(12, 3, .02, 0), None), (*units(40, 2.5, 50, 1.2, None, 30.), 20.)]): conf = [.95, .9][k % 2]; D["weib"].append({"T": T, "F": F, "thr": thr, "conf": conf, "shares": [.01, .1, .5], "want": weib(T, F, conf, thr)})
    for n, b, h, g in ((60, 3.2, 100, 50.), (45, 4, 20, 200.)):
        T, F = units(n, b, h, 1.5, None, g); lo = min(t for t, e in zip(T, F) if e)   # where the profile turns, from a grid in doubles
        def prof(c):
            x = np.array(T) - c; e = np.array(F)[x > 0]; x = x[x > 0]; m = x.max(); u = x / m; r = e.sum(); k = brentq(lambda k: (u ** k * np.log(u)).sum() / (u ** k).sum() - 1 / k - np.log(u[e]).mean(), .1, 200)
            return r * np.log(k) - r * k * np.log(m * ((u ** k).sum() / r) ** (1 / k)) + (k - 1) * np.log(x[e]).sum() - r
        gr = np.linspace(0, lo * .9999, 400); v = [prof(c) for c in gr]; i = max((i for i in range(1, 399) if v[i] >= v[i - 1] and v[i] >= v[i + 1]), key=lambda i: v[i]); thr0 = (gr[i - 1], gr[i + 1])
        D["weib"].append({"T": T, "F": F, "thr": "fit", "conf": .95, "shares": [.01, .1, .5], "want": weib(T, F, .95, "fit", thr0=thr0)})
    for T, F in [nist, units(15, 5, 300, 0), units(40, 2, 1000, .8), units(20, 1.2, 10, 1, 1)]:
        ix = sorted(range(len(T)), key=lambda i: (T[i], not F[i])); n = len(T); q = Q(0); R = []
        for k, i in enumerate(ix):
            if F[i]: q += (n + 1 - q) / Q(1 + n - k); R.append([T[i], q])
        x = [mp.log(mp.mpf(t)) for t, _ in R]; y = [mp.log(-mp.log(1 - (M(q) - mp.mpf("0.3")) / (n + mp.mpf("0.4")))) for _, q in R]; m = len(x); mx, my = mp.fsum(x) / m, mp.fsum(y) / m; sx, sy, s = (mp.fsum((a - mx) ** 2 for a in x), mp.fsum((c - my) ** 2 for c in y), mp.fsum((a - mx) * (c - my) for a, c in zip(x, y)))
        D["rank"].append({"T": T, "F": F, "i": [float(q) for _, q in R], "y": [f(s / sx), f(mp.exp(mx - my * sx / s))], "x": [f(sy / s), f(mp.exp(mx - my * s / sy))], "r2": f(s * s / (sx * sy))})
    for k, (v, kind) in enumerate([(units(50, 2, 10, 0)[0], "weibull"), (list(map(float, rng.gamma(3, 2, 80))), "gamma"), (list(map(float, rng.gamma(.7, 1e4, 30))), "gamma"), (units(200, 12, 1e-3, 0)[0], "weibull")]):
        x = [mp.mpf(a) for a in v]; n = len(x)
        if kind == "weibull": w = weib(v, [True] * n, .95); D["dist"].append({"v": v, "kind": kind, "p": [w["b"], w["h"]], "e": w["se"], "med": w["life"][2][0], "mean": w["mean"][0]})
        else:
            m = mp.fsum(x) / n; s = mp.log(m) - mp.fsum(map(mp.log, x)) / n; a = mp.findroot(lambda a: mp.log(a) - mp.digamma(a) - s, 1 / (2 * s)); h = m / a; d = n * (a * mp.psi(1, a) - 1); med = mp.findroot(lambda t: mp.gammainc(a, 0, t / h, regularized=True) - mp.mpf(1) / 2, m)
            D["dist"].append({"v": v, "kind": kind, "p": [f(a), f(h)], "e": [f(mp.sqrt(a / d)), f(h * mp.sqrt(mp.psi(1, a) / d))], "med": f(med), "mean": f(m)})
    return D

if __name__ == "__main__":
    D = make(); doc = json.loads(json.dumps(D))
    if "--check" in sys.argv: old = json.load(open(OUT)); print("life.json", "agrees" if doc == old else "differs"); sys.exit(doc != old)
    json.dump(doc, open(OUT, "w")); print("life.json", {k: len(v) for k, v in D.items()}, os.path.getsize(OUT)); print([round(w["want"]["b"], 4) for w in D["weib"]], round(D["weib"][0]["want"]["h"], 3), D["km"][0]["med"], D["lr"][0]["want"])
