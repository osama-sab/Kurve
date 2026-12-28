"""Two scans compared (OBJECTIVE_SPEC O.7): fixtures/compare.json. SciPy's t tests (Welch's, Student's, paired) with their intervals, its rank tests,
and, for a ratio, SciPy's p at each end of Kurve's interval, which is 1 - conf there by definition (Fieller); the emitters of two scans matched by
their places against the pairs they were made of, the shift, scale and turn by NumPy's least squares.
Usage: PYTHONPATH=$PYREF python3.13 tools/ref/compare_fixtures.py"""
import json, math, os
import numpy as np
from scipy import stats
from scipy.optimize import brentq

here = os.path.dirname(os.path.abspath(__file__))

def tests(a, b, sa, sb, pairs, conf=0.95):
    """What emitterCompare gives of two lists of widths (diff) and of heights (ratio), by SciPy: {by, p, pr, lo, hi, rlo, rhi}."""
    a, b, na, nb = np.array(a), np.array(b), len(a), len(b)
    by = "pairs" if pairs and na > 1 else "welch" if na > 1 and nb > 1 else "one" if na + nb > 2 else "fits"
    def p(R):
        if by == "pairs": return stats.ttest_1samp(b - R * a, 0).pvalue
        if by == "fits": return 2 * stats.norm.sf(abs(b[0] - R * a[0]) / math.hypot(R * sa[0], sb[0]))
        return stats.ttest_ind(b, R * a, equal_var=by == "one").pvalue
    if by == "fits": d, s = b[0] - a[0], math.hypot(sa[0], sb[0]); z = stats.norm.isf((1 - conf) / 2); lo, hi = d - z * s, d + z * s
    else: ci = (stats.ttest_1samp(b - a, 0) if by == "pairs" else stats.ttest_ind(b, a, equal_var=by == "one")).confidence_interval(conf); lo, hi = ci.low, ci.high
    pr = None if na < 2 or nb < 2 else stats.wilcoxon(b - a, method="exact").pvalue if by == "pairs" else stats.mannwhitneyu(b, a, method="exact").pvalue
    R0 = b.mean() / a.mean(); g = lambda R: p(R) - (1 - conf); ends = []
    for f in (1 / 1.02, 1.02):
        x = R0; e = None
        for _ in range(400):
            y = x * f
            if g(y) < 0: e = brentq(g, min(x, y), max(x, y), xtol=1e-15 * R0, rtol=8.9e-16); break
            x = y
        ends.append(e)
    return dict(by=by, p=p(1.0), pr=pr, lo=lo, hi=hi, ratio=R0, rlo=ends[0], rhi=ends[1])

if __name__ == "__main__":
    rng = np.random.default_rng(2512); cases = []; D = dict
    for name, na, nb, pairs in [("nine and seven emitters", 9, 7, False), ("two and twenty", 2, 20, False), ("thirteen in both", 13, 13, True), ("three in both", 3, 3, True), ("one against eight", 1, 8, False), ("six against one", 6, 1, False), ("one against one", 1, 1, False), ("one in both", 1, 1, True), ("forty and forty-five", 40, 45, False)]:
        em = rng.lognormal(0, 0.35, na); w = rng.normal(0.36, 0.02, na)
        a = w + rng.normal(0, 0.004, na); A = 400 * em * (1 + rng.normal(0, 0.02, na)); sa = rng.uniform(0.003, 0.006, na); sA = rng.uniform(5, 12, na)
        if pairs: b = 0.82 * w + rng.normal(0, 0.004, nb); B = 560 * em * (1 + rng.normal(0, 0.02, nb))
        else: b = rng.normal(0.30, 0.015, nb); B = 560 * rng.lognormal(0, 0.35, nb) if na + nb > 2 else 1.1 * A   # else p is under 1e-300
        sb = rng.uniform(0.003, 0.006, nb); sB = rng.uniform(5, 12, nb); row = lambda x, sx, y, sy: [D(wx=float(p), swx=float(q), A=float(r), sA=float(s)) for p, q, r, s in zip(x, sx, y, sy)]
        cases.append(D(name=name, a=row(a, sa, A, sA), b=row(b, sb, B, sB), pairs=pairs, wx=tests(a, b, sa, sb, pairs), A=tests(A, B, sA, sB, pairs)))
    match = []
    for name, n, sc, th, sh, extra in [("moved", 13, 1.0, 0.0, (0.31, -0.22), 2), ("moved, a scale a tenth off and turned by 1 degree", 24, 1.1, 1.0, (0.4, 0.7), 3), ("a quarter larger", 30, 1.25, 0.0, (-0.6, 0.2), 0)]:
        P = rng.uniform(-3.4, 3.4, (n, 2)); c, s = sc * math.cos(math.radians(th)), sc * math.sin(math.radians(th)); Q = P @ np.array([[c, s], [-s, c]]) + np.array(sh) + rng.normal(0, 0.006, (n, 2)); A = rng.uniform(100, 900, n)
        o = rng.permutation(n + extra); allq = np.vstack([Q, rng.uniform(-3.4, 3.4, (extra, 2))]); B = np.concatenate([A * 1.4, rng.uniform(100, 900, extra)]); keep = [i for i in o if np.all(np.abs(allq[i]) < 4.2)]; pairs = sorted([int(i), k] for k, i in enumerate(keep) if i < n)
        pa, pb = P[[i for i, _ in pairs]], allq[keep][[k for _, k in pairs]]; m = len(pairs); ma, mb = pa.mean(0), pb.mean(0); u, v = pa - ma, pb - mb
        M = np.zeros((2 * m, 2)); M[:m, 0], M[:m, 1], M[m:, 0], M[m:, 1] = u[:, 0], -u[:, 1], u[:, 1], u[:, 0]; y = np.concatenate([v[:, 0], v[:, 1]]); (cc, ss), *_ = np.linalg.lstsq(M, y, rcond=None); res = y - M @ np.array([cc, ss]); se = math.sqrt(float(res @ res) / (2 * m - 4) / float((u ** 2).sum())); r = math.hypot(cc, ss)
        match.append(D(name=name, a=[D(x=float(x), y=float(y), A=float(q)) for (x, y), q in zip(P, A)], b=[D(x=float(allq[i][0]), y=float(allq[i][1]), A=float(B[i])) for i in keep], pairs=pairs, dx=float(mb[0] - ma[0]), dy=float(mb[1] - ma[1]), scale=r, sscale=se, turn=math.degrees(math.atan2(ss, cc)), sturn=math.degrees(se / r)))
    json.dump(D(cases=cases, match=match), open(os.path.join(here, "fixtures", "compare.json"), "w"), indent=0, default=float)
    print("wrote fixtures/compare.json")
