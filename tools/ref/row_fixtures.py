"""Across columns (COVERAGE_SPEC C.10): the reference for rowStats, the tests along rows and pAdjust, fixtures/rows.json.

Each row's mean and SD in exact fractions (the SD's root at 50 digits), the median by NumPy; Welch's, Student's and the paired t test in exact
fractions and 50 digits, each checked against SciPy's ttest_ind and ttest_rel and their confidence intervals; p adjusted by statsmodels' multipletests (holm, fdr_bh, bonferroni).

Usage: PYREF=… python3.13 -I tools/ref/row_fixtures.py [--check]
"""
import os, sys, json
from fractions import Fraction as Fr
here = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(here, "fixtures", "rows.json")
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np, mpmath as mp
from scipy import stats
from statsmodels.stats.multitest import multipletests
mp.mp.dps = 50
rng = np.random.default_rng(20270102)
def stat(v):
    x = [Fr(float(a)) for a in v]; n = len(x); m = sum(x) / n; sd = None
    if n > 1: q = sum((a - m) ** 2 for a in x) / (n - 1); sd = mp.sqrt(mp.mpf(q.numerator) / q.denominator)
    return {"n": n, "mean": float(m), "sd": None if sd is None else float(sd), "se": None if sd is None else float(sd / mp.sqrt(n)), "med": float(np.median(v)), "min": float(min(v)), "max": float(max(v)), "sum": float(sum(x))}
mpf = lambda q: mp.mpf(q.numerator) / q.denominator
def ms(x):
    x = [Fr(float(v)) for v in x]; n = len(x); m = sum(x) / n; return m, sum((v - m) ** 2 for v in x) / (n - 1), n
def up(t, df): h = mp.betainc(df / 2, mp.mpf(1) / 2, 0, df / (df + t * t), regularized=True) / 2; return h if t >= 0 else 1 - h   # P(T > t)
def exact(a, b, kind, alt, conf):
    """The test in exact fractions and 50 digits: t, its degrees of freedom, p and the interval of the difference."""
    if kind == "paired":
        d = [Fr(float(u)) - Fr(float(v)) for u, v in zip(a, b)]; n = len(d); m = sum(d) / n; D, v, df = m, sum((x - m) ** 2 for x in d) / (n - 1) / n, mp.mpf(n - 1)
    else:
        (m1, v1, n1), (m2, v2, n2) = ms(a), ms(b); D = m1 - m2
        if kind == "student": v = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2) * (Fr(1, n1) + Fr(1, n2)); df = mp.mpf(n1 + n2 - 2)
        else: q1, q2 = v1 / n1, v2 / n2; v = q1 + q2; df = mpf((q1 + q2) ** 2 / (q1 ** 2 / (n1 - 1) + q2 ** 2 / (n2 - 1)))
    se = mp.sqrt(mpf(v)); t = mpf(D) / se; two = alt == "two-sided"; p = 2 * up(abs(t), df) if two else up(t, df) if alt == "greater" else up(-t, df)
    tail = (1 - mp.mpf(conf)) / (2 if two else 1); z = mp.findroot(lambda x: mp.log(up(x, df)) - mp.log(tail), mp.mpf(stats.t.isf(float(tail), float(df)))) * se
    return {"t": float(t), "df": float(df), "p": float(p), "lo": None if alt == "less" else float(mpf(D) - z), "hi": None if alt == "greater" else float(mpf(D) + z)}
S = []
for k in range(60):
    n = int(rng.integers(1, 9)); off = 10.0 ** rng.integers(-3, 7); v = (off * (1 if k % 3 else 0) + rng.normal(0, 10.0 ** rng.integers(-3, 3), n)).tolist(); S.append({"v": v, "want": stat(v)})
T = []
for k in range(90):
    n1, n2 = int(rng.integers(2, 8)), int(rng.integers(2, 8)); kind = ["welch", "student", "paired"][k % 3]; n2 = n1 if kind == "paired" else n2; off = [0, 1e3, 1e5][k % 5 % 3]; a = off + rng.normal(0, 1, n1); b = off + rng.normal(rng.choice([0, .5, 3]), rng.choice([.3, 1, 4]), n2); alt = ["two-sided", "less", "greater"][k % 7 % 3]; conf = [.95, .9, .99][k % 4 % 3]
    r = stats.ttest_rel(a, b, alternative=alt) if kind == "paired" else stats.ttest_ind(a, b, equal_var=kind == "student", alternative=alt); ci = r.confidence_interval(conf)
    w = exact(a, b, kind, alt, conf); near = lambda g, h: (g is None and not np.isfinite(h)) or abs(g - h) <= 1e-6 * max(abs(h), 1e-12) + 1e-9   # SciPy says the same, as far as its doubles go
    assert all([near(w["t"], r.statistic), near(w["df"], r.df), near(w["p"], r.pvalue), near(w["lo"], ci.low), near(w["hi"], ci.high)]), (k, w, r, ci)
    T.append({"a": a.tolist(), "b": b.tolist(), "kind": kind, "alt": {"two-sided": "two"}.get(alt, alt), "conf": conf, "sd": float(max(np.std(a), np.std(b))), "want": w})
A = []
for k in range(24):
    n = int(rng.choice([1, 2, 5, 40, 300])); p = rng.uniform(0, 1, n) ** rng.choice([1, 4]);
    if k % 4 == 0: p = np.round(p, 2)
    A.append({"p": p.tolist(), "want": {k2: multipletests(p, method=m)[1].tolist() for k2, m in (("holm", "holm"), ("bh", "fdr_bh"), ("bonf", "bonferroni"))}})
doc = {"stats": S, "tests": T, "adjust": A}
if "--check" in sys.argv:
    old = json.load(open(OUT)); print("rows.json", "agrees" if json.loads(json.dumps(doc)) == old else "differs"); sys.exit(json.loads(json.dumps(doc)) != old)
json.dump(doc, open(OUT, "w")); print("rows.json", len(S), len(T), len(A))
