"""Random cases for Kurve's numerics, against 40-digit references (refs.py, mpmath) and NumPy
(PARITY_SPEC.md, wave 0.2).

    PYREF=<dir> python3.13 -I tools/ref/diff-fuzz.py [seed] [cases per function]

Each function below has a generator of random inputs (from the seed), the reference's answer and a
tolerance. Every case goes through one `node tools/ref/run.mjs`; a case past its tolerance, a
non-number where the reference has one (or the reverse), or an error, is printed with the seed and
the case's number, which make it again. Ends 1 when anything failed.
"""
import json, math, os, subprocess, sys, warnings

here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"):
    sys.path.insert(0, os.environ["PYREF"])
warnings.filterwarnings("ignore")
import numpy as np
from scipy import special, stats
sys.path.insert(0, here)  # -I leaves the script's own folder off the path
import refs

seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
per = int(sys.argv[2]) if len(sys.argv) > 2 else 400
rng = np.random.default_rng(seed)
TARGET = json.load(open(os.path.join(here, "targets.json"), encoding="utf-8"))

def lognum(lo, hi):
    """A number spread evenly over the orders of magnitude from 10^lo to 10^hi."""
    return float(10 ** rng.uniform(lo, hi))

def edge(xs, f):
    """Now and then an edge case instead of the random one (f makes the random one)."""
    return xs[int(rng.integers(len(xs)))] if rng.random() < 0.08 else f()

GEN = {}
SHARE = {}
def gen(name, tol, share=1.0):
    """A generator for Kurve's function `name`; its tolerance is targets.json's (tol here is the fallback);
    share, the part of the cases a function it gets (a slow reference, a third)."""
    def deco(f):
        GEN[name] = (f, TARGET.get(name, {}).get("tol", tol)); SHARE[name] = share
        return f
    return deco

@gen("erfFn", 1e-13)
def _():
    x = edge([0.0, 0.46875, -0.46875, 4.0, -4.0, 1e-300, 26.0], lambda: float(rng.choice([-1, 1]) * lognum(-12, 1.5)))
    return [x], refs.erf(x)

@gen("erfcFn", 1e-13)
def _():
    x = edge([0.0, 0.46875, 4.0, 26.5, -26.0], lambda: float(rng.uniform(-6, 26.5)))
    return [x], refs.erfc(x)

@gen("probit", 1e-12)
def _():
    p = edge([0.5, 0.02425, 0.97575, 1e-300], lambda: (lognum(-300, -0.31) if rng.random() < 0.5 else 1 - lognum(-15, -0.31)))
    return [p], refs.ndtri(p, special.ndtri(p))

@gen("lgammaFn", 1e-13)
def _():
    x = edge([1.0, 2.0, 0.5, 1e-10], lambda: lognum(-4, 9))
    return [x], refs.gammaln(x)

@gen("betai", 1e-12)
def _():
    a, b = lognum(-1, 6), lognum(-1, 4)
    x = edge([0.0, 1.0], lambda: float(rng.random()))
    return [a, b, x], refs.betainc(a, b, x)

@gen("tPvalue", 1e-6)
def _():
    dof = edge([1.0, 2.0, 1e7], lambda: float(rng.choice([rng.integers(1, 40), lognum(0, 7)])))
    t = float(rng.choice([-1, 1]) * lognum(-3, 2.5))
    return [t, dof], refs.t_two_sided(t, dof)

@gen("tCrit", 1e-9)
def _():
    dof = float(rng.choice([rng.integers(1, 40), lognum(0, 6)]))
    lev = float(1 - lognum(-9, -0.05))
    return [lev, dof], refs.t_crit(lev, dof, stats.t.isf((1 - lev) / 2, dof))

@gen("fPvalue", 1e-6)
def _():
    d1, d2 = float(rng.integers(1, 200)), float(rng.choice([rng.integers(1, 200), lognum(0, 6)]))
    F = lognum(-3, 4)
    return [F, d1, d2], refs.f_sf(F, d1, d2)

@gen("lbeta", 1e-13)
def _():
    a, b = lognum(-1, 7), lognum(-1, 7)
    return [a, b], refs.lbeta(a, b)

@gen("igamPQ#0", 1e-12)
def _():
    a = lognum(-0.5, 4); x = a * float(rng.uniform(0.2, 2.5)) if rng.random() < 0.8 else lognum(-3, 4.5)
    return [a, x], refs.igam(a, x, False)

@gen("igamPQ#1", 1e-12)
def _():
    a = lognum(-0.5, 4); x = a * float(rng.uniform(0.2, 2.5)) if rng.random() < 0.8 else lognum(-3, 4.5)
    return [a, x], refs.igam(a, x, True)

@gen("DIST.t.sf", 1e-12)
def _():
    nu = float(rng.choice([rng.integers(1, 40), lognum(0, 7)])); t = float(rng.choice([-1, 1]) * lognum(-3, 2.5))
    return [t, nu], refs.t_sf(t, nu)

@gen("DIST.t.isf", 1e-11)
def _():
    nu = float(rng.choice([rng.integers(1, 40), lognum(0, 6)])); q = lognum(-12, -0.31)
    return [q, nu], refs.t_isf(q, nu, stats.t.isf(q, nu))

@gen("DIST.chi2.isf", 1e-11)
def _():
    nu = float(rng.choice([rng.integers(1, 60), lognum(0, 4)])); q = lognum(-12, -0.31)
    return [q, nu], refs.chi2_isf(q, nu, stats.chi2.isf(q, nu))

@gen("DIST.binom.cdf", 1e-12)
def _():
    n = int(rng.integers(1, 5000)); p = float(rng.random()); k = int(rng.integers(0, n + 1))
    return [k, n, p], refs.binom_cdf(k, n, p)

@gen("DIST.pois.cdf", 1e-12)
def _():
    lam = lognum(-2, 5); k = max(0, int(lam + rng.normal() * 3 * lam ** 0.5))
    return [k, lam], refs.igam(k + 1, lam, True)

@gen("quantileSorted", 1e-12)
def _():
    n = int(rng.integers(1, 60))
    s = np.sort(rng.normal(0, lognum(-3, 3), n) + (rng.integers(0, 3) * 1e6 if rng.random() < 0.2 else 0))
    if rng.random() < 0.2: s = np.sort(np.round(s))  # ties
    p = edge([0.0, 1.0, 0.5], lambda: float(rng.random()))
    return [list(map(float, s)), p], np.quantile(s, p, method="linear")

def rand_vals():
    """A column as people have them: normal or log-normal, rounded so values tie, or offset far from
    zero with a small spread (as NumAcc's), 1 to 80 values."""
    n = int(rng.integers(1, 80)); kind = int(rng.integers(0, 5))
    if kind == 0: v = rng.normal(0, lognum(-3, 3), n)
    elif kind == 1: v = rng.lognormal(0, 1.5, n) * lognum(-5, 5)
    elif kind == 2: v = np.round(rng.normal(5, 3, n))
    elif kind == 3: v = float(rng.choice([1e6, 1e13, -1e9])) + rng.normal(0, 0.1, n)
    else: v = rng.normal(float(rng.choice([1, 100, -40])), lognum(-2, 1), n)
    return [float(x) for x in v]

@gen("quantileType", 1e-13)
def _():
    s = sorted(rand_vals()); t = [1, 2, 3, 4, 5, 6, 7, 8, 9, "tukey"][int(rng.integers(10))]
    p = float(rng.choice([0.25, 0.5, 0.75])) if t == "tukey" else edge([0.0, 1.0, 0.5, 0.25, 0.75], lambda: round(float(rng.random()), 3))
    return [s, p, t], refs.fl(refs.hf([refs.Fr(x) for x in s], refs.Fr(str(p)), t))

def desc_gen(key):
    def f():
        v = rand_vals(); w = refs.desc_ref(v, keys=(key,)).get(key)
        if w is None: raise ValueError("no such statistic for these values")
        return [v, {}], w
    return f
for key, tol in [("mean", 1e-15), ("sd", 1e-15), ("skew", 1e-14), ("kurt", 1e-14), ("gmean", 1e-14), ("med", 1e-15), ("mad", 1e-15)]:
    gen("descStats@" + key, tol)(desc_gen(key))

def norm_vals(lo=8, hi=120):
    """Values a normality test meets: normal, skewed, heavy-tailed, offset far from zero, one outlier."""
    n = int(rng.integers(lo, hi)); k = int(rng.integers(0, 5))
    if k == 0: v = rng.normal(0, lognum(-2, 2), n)
    elif k == 1: v = rng.lognormal(0, 0.8, n)
    elif k == 2: v = rng.standard_t(3, n)
    elif k == 3: v = 1e8 + rng.normal(0, 1, n)
    else: v = np.append(rng.normal(0, 1, n - 1), float(rng.choice([-1, 1]) * rng.uniform(3, 8)))
    return [float(x) for x in v]

@gen("swTest@w", 1e-14, 0.3)
def _():
    v = norm_vals(3, 200); return [v], refs.sw_ref(v)[0]

@gen("swTest@p", 1e-11, 0.3)
def _():
    v = norm_vals(3, 200); return [v], refs.sw_ref(v)[1]

@gen("lfTest@d", 1e-14, 0.3)
def _():
    v = norm_vals(4, 200); return [v], refs.ksnorm_d_ref(v)

@gen("adTest@a2", 1e-11, 0.3)
def _():
    v = norm_vals(8, 200); return [v], refs.ad_ref(v)[0]

@gen("dagoTest@k2", 1e-13, 0.3)
def _():
    v = norm_vals(8, 200); return [v], refs.dago_ref(v)[2]

@gen("kolmogN", 1e-12, 0.3)
def _():
    n = int(rng.integers(1, 400)); x = float(rng.uniform(0.6, 3.5) / math.sqrt(n))
    if not 0 < x < 1 or 2 * math.ceil(n * x) - 1 > 61: raise ValueError("matrix too large for the reference")
    return [n, x, True], float(refs.kolm_dmtw(n, x))

def t_sets():
    n1, n2 = int(rng.integers(2, 60)), int(rng.integers(2, 60)); loc = float(rng.choice([0, 10, 1e6]))
    a = [float(v) for v in rng.normal(loc, lognum(-1, 1), n1)]; b = [float(v) for v in rng.normal(loc + rng.normal(), lognum(-1, 1), n2)]
    return a, b, str(rng.choice(["two", "less", "greater"]))

@gen("tTest2@p", 1e-13, 0.3)
def _():
    a, b, alt = t_sets(); eq = bool(rng.random() < 0.5); return [a, b, {"alt": alt, "equal": eq}], refs.t_ref("two", a, b, alt=alt, equal=eq)["p"]

@gen("tTest1@t", 1e-14, 0.3)
def _():
    a, b, alt = t_sets(); mu = float(round(np.mean(a) + rng.normal(), 3)); return [a, {"mu0": mu}], refs.t_ref("one", a, mu0=mu)["t"]

@gen("nctCdf", 1e-12, 0.3)
def _():
    nu = float(rng.choice([1, 2, 4, 9, 30, 120])); dl = float(rng.uniform(-10, 10)); t = float(rng.uniform(-12, 12))
    w = stats.nct.cdf(t, nu, dl)
    if math.isnan(w): raise ValueError("no reference here")
    return [t, nu, dl], w

@gen("fisher22@p", 1e-13, 0.3)
def _():
    t = [int(v) for v in rng.integers(0, 25, 4)]
    if sum(t) == 0 or (t[0] + t[1]) * (t[2] + t[3]) * (t[0] + t[2]) * (t[1] + t[3]) == 0: raise ValueError("empty margin")
    alt = str(rng.choice(["two", "less", "greater"])); AM = {"two": "two-sided", "less": "less", "greater": "greater"}
    return [*t, {"alt": alt}], stats.fisher_exact([[t[0], t[1]], [t[2], t[3]]], alternative=AM[alt]).pvalue

def num(v):
    if isinstance(v, (str, dict)): return v
    v = float(v)
    return "NaN" if math.isnan(v) else ("Infinity" if v > 0 else "-Infinity") if math.isinf(v) else v

def anova_gen(key):
    """Random groups: 2 to 9, of 1 to 30 values (a group of one now and then), about an offset up to 1e12,
    spread from 1e-6 to 100, against the exact rational table."""
    def g():
        k = int(rng.integers(2, 10)); off = 0.0 if rng.random() < 0.4 else float(rng.choice([-1, 1]) * lognum(0, 12)); sd = lognum(-6, 2)
        gs = [[float(off + x) for x in rng.normal(rng.normal(0, sd), sd * lognum(-0.5, 0.5), int(rng.integers(1, 31)) if rng.random() > 0.1 else 1)] for _ in range(k)]
        if sum(len(x) for x in gs) - k < 1 or len(set(v for x in gs for v in x)) < 2: raise ValueError("too few")
        return [gs], refs.anova_ref(gs)[key]
    return g
for key in ["F", "p", "ssw"]:
    gen("anova1@" + key, 1e-13, 0.3)(anova_gen(key))

@gen("tukeySf", 1e-13, 0.3)
def _():
    """Against SciPy's studentized range, judged absolutely at 1e-12: SciPy is off by up to 5e-13 so (four
    cases it and Kurve disagreed on were settled in 40 digits, Kurve right to 2e-15 relative, SciPy 7e-6 off
    on a p of 3e-8). ν from 3 to 1000: past 1e4 SciPy drifts further, and past 1e5 it takes the normal's;
    range.json has 40-digit values there."""
    from scipy.stats import studentized_range as SR
    k = int(rng.integers(3, 30)); nu = float(rng.choice([rng.integers(3, 60), lognum(0.5, 3)])); q = float(rng.uniform(0.3, 9))
    return [q, k, nu], float(SR.sf(q, k, nu))

def _samp(n, ties):
    """n values, rounded to a few levels when ties are asked for."""
    v = rng.normal(rng.normal(0, 1), lognum(-1, 1), n)
    return [float(x) for x in (np.round(v * 2) / 2 if ties else v)]

@gen("mwTest@p", 1e-13, 0.3)
def _():
    m, n = int(rng.integers(1, 60)), int(rng.integers(1, 60)); ties = rng.random() < 0.3; x, y = _samp(m, ties), _samp(n, ties)
    alt = str(rng.choice(["two", "less", "greater"])); ex = len(set(x + y)) == m + n and m < 50 and n < 50
    if not ex and len(set(x + y)) < 2: raise ValueError("all equal")
    r = stats.mannwhitneyu(x, y, alternative={"two": "two-sided"}.get(alt, alt), method="exact" if ex else "asymptotic", use_continuity=True)
    return [x, y, {"alt": alt}], float(r.pvalue)

@gen("wsrTest@p", 1e-13, 0.3)
def _():
    n = int(rng.integers(1, 80)); ties = rng.random() < 0.3; v = _samp(n, ties); alt = str(rng.choice(["two", "less", "greater"])); z = str(rng.choice(["wilcox", "pratt"]))
    nz = [t for t in v if t != 0]; ex = len(nz) == n and len(set(abs(t) for t in v)) == n and n < 50
    if ex and z == "pratt": z = "wilcox"
    if len(nz) < 1 or (not ex and len(set(abs(t) for t in nz)) < 2 and len(nz) < 3): raise ValueError("degenerate")
    r = stats.wilcoxon(v, alternative={"two": "two-sided"}.get(alt, alt), zero_method=z, correction=True, method="exact" if ex else "approx")
    return [v, {"alt": alt, "zero": z}], float(r.pvalue)

@gen("ks2Test@p", 1e-12, 0.3)
def _():
    m, n = int(rng.integers(1, 120)), int(rng.integers(1, 120)); ties = rng.random() < 0.2; x, y = _samp(m, ties), _samp(n, ties); alt = str(rng.choice(["two", "less", "greater"]))
    return [x, y, {"alt": alt}], float(stats.ks_2samp(x, y, alternative={"two": "two-sided"}.get(alt, alt), method="exact").pvalue)

@gen("kwTest@H", 1e-13, 0.3)
def _():
    k = int(rng.integers(2, 7)); ties = rng.random() < 0.4; gs = [_samp(int(rng.integers(1, 25)), ties) for _ in range(k)]
    if len(set(v for g in gs for v in g)) < 2: raise ValueError("all equal")
    return [gs, {}], float(stats.kruskal(*gs).statistic)

def _pairs():
    """Paired values: 4 to 200, correlated anywhere from −1 to 1 (a third within 10⁻¹ to 10⁻¹³ of ±1), about an offset up to 1e12, spread 1e-6 to
    100, rounded to a few levels now and then (ties)."""
    n = int(rng.integers(4, 201)); rho = float(rng.uniform(-0.98, 0.98)) if rng.random() < 0.7 else float(rng.choice([-1, 1]) * (1 - lognum(-13, -1))); off = 0.0 if rng.random() < 0.5 else float(rng.choice([-1, 1]) * lognum(0, 12)); sd = lognum(-6, 2)
    x = rng.normal(0, 1, n); y = rho * x + math.sqrt(1 - rho * rho) * rng.normal(0, 1, n)
    if rng.random() < 0.25: x, y = np.round(x * 2) / 2, np.round(y * 2) / 2
    x, y = [float(off + sd * v) for v in x], [float(off + sd * v) for v in y]
    if len(set(x)) < 2 or len(set(y)) < 2: raise ValueError("no spread")
    return x, y

for key in ["r", "p"]:
    @gen("corrTest@" + key, 1e-13, 0.3)
    def _(key=key):
        x, y = _pairs(); alt = str(rng.choice(["two", "less", "greater"])); w = refs.corr_ref(x, y, alt)
        if abs(w["r"]) >= 1: raise ValueError("r of 1")
        return [x, y, {"alt": alt}], w[key]

@gen("spearmanTest@rho", 1e-13, 0.3)
def _():
    x, y = _pairs(); return [x, y, {}], refs.spearman_ref(x, y)["rho"]

@gen("kendallTau@p", 1e-13, 0.3)
def _():
    """Exact counts while untied and under 50 (a sample of 2 to 60, so both ways), else the normal."""
    x, y = _pairs(); n = int(rng.integers(2, 61)); x, y = x[:n], y[:n]
    if len(set(x)) < 2 or len(set(y)) < 2: raise ValueError("no spread")
    alt = str(rng.choice(["two", "less", "greater"])); return [x, y, {"alt": alt}], refs.kendall_ref(x, y, alt)["p"]

@gen("chi2Indep@p", 1e-13, 0.3)
def _():
    """A table of 2 to 5 rows and columns, counts 0 to 60 (a small total now and then), against the exact χ² and its
    40-digit tail."""
    r, c = int(rng.integers(2, 6)), int(rng.integers(2, 6)); hi = int(rng.choice([6, 20, 60]))
    T = [[int(v) for v in rng.integers(0, hi + 1, c)] for _ in range(r)]
    if any(sum(row) == 0 for row in T) or any(sum(row[j] for row in T) == 0 for j in range(c)): raise ValueError("an empty margin")
    y = bool(rng.random() < 0.5); return [T, {"yates": y}], refs.xtab_ref(T, y)["p"]

@gen("fisherRC@p", 1e-12, 0.3)
def _():
    """Small tables (2 to 3 rows, 2 to 4 columns, 25 counts at most), against Freeman–Halton in rationals."""
    r, c = int(rng.integers(2, 4)), int(rng.integers(2, 5)); T = [[int(v) for v in rng.integers(0, 6, c)] for _ in range(r)]
    if sum(map(sum, T)) > 25 or any(sum(row) == 0 for row in T) or any(sum(row[j] for row in T) == 0 for j in range(c)): raise ValueError("too large or empty")
    return [T], refs.fisher_rc_ref(T)

# the linear model (STATS_SPEC 2.5): random designs of numbers (about an offset up to 1e6) and factors (2 to 4 levels),
# interactions, powers, either coding, with or without an intercept, each sum of squares' type; one number a case,
# chosen at random (a coefficient, its error, a row of the analysis of variance, the model's p), against exact rationals
def lm_design():
    n = int(rng.integers(8, 41)); k = int(rng.integers(1, 4)); vars_ = []
    for i in range(k):
        if rng.random() < 0.45:
            L = int(rng.integers(2, 5)); code = [int(v) for v in rng.integers(0, L, n)]
            if len(set(code)) < 2: raise ValueError("one level")
            vars_.append({"name": "F%d" % i, "num": False, "code": code, "levels": ["l%d" % j for j in range(L)]})
        else:
            off = 0.0 if rng.random() < 0.5 else float(rng.choice([-1, 1]) * lognum(0, 6)); sc = lognum(-2, 2)
            vars_.append({"name": "x%d" % i, "num": True, "x": [float(off + v) for v in rng.normal(0, sc, n)]})
    spec = {"inter": str(rng.choice(["none", "pairs"])), "pow": int(rng.choice([1, 1, 2, 3])), "coding": str(rng.choice(["treat", "effect"])),
            "ss": int(rng.integers(1, 4)), "icpt": bool(rng.random() < 0.85)}
    # within reach of doubles: the columns, each scaled to length 1, conditioned under 1e11 (NIST's Filip is about 1e7); past
    # about 1e12 Kurve calls a column aliased that exact arithmetic still separates
    X, _, _ = refs._lm_cols(vars_, refs._lm_terms(vars_, spec), spec, n); Xf = np.array([[float(v) for v in c] for c in X]).T
    nr = np.linalg.norm(Xf, axis=0)
    if Xf.shape[1] >= n or not (nr > 0).all() or np.linalg.cond(Xf / nr) > 1e11: raise ValueError("out of reach")
    y = [float(v) for v in rng.normal(lognum(-1, 3), lognum(-2, 1), n)]
    w = refs.lm_ref(vars_, y, spec)
    if w["dfr"] < 1: raise ValueError("no df left")
    return [vars_, y, spec], w
def lm_pick(key):
    def g():
        a, w = lm_design()
        if key == "ss":
            rows = [i for i, r in enumerate(w["anova"]) if r["df"] > 0 and r["ss"] > 1e-300]
            if not rows: raise ValueError("no row")
            i = int(rng.choice(rows)); return a, w["anova"][i]["ss"], f"linModel@anova.rows.{i}.ss"
        if key == "pF":
            if w["pF"] is None: raise ValueError("no model F")
            return a, w["pF"], "linModel@pF"
        js = [j for j, v in enumerate(w[key]) if v is not None and v != 0]
        if not js: raise ValueError("none")
        j = int(rng.choice(js)); return a, w[key][j], f"linModel@{key}.{j}"
    return g
for key, tol in [("b", 1e-14), ("se", 1e-14), ("ss", 1e-14), ("pF", 1e-13)]:
    gen("linModel@" + key, tol, 0.1)(lm_pick(key))

# two- and three-way ANOVA (STATS_SPEC 2.6), through the kind itself (anaRunKind, its report read by path): 2 or 3 factors
# of 2 to 4 levels, no empty cell, about an offset up to 1e6, either type and with or without interactions; a mean's error
# or a simple effect's F, against exact rationals
def nway_design():
    k = int(rng.integers(2, 4)); n = int(rng.integers(20, 61)); vars_ = []
    for i in range(k):
        L = int(rng.integers(2, 5)); vars_.append({"name": "F%d" % i, "num": False, "levels": ["l%d" % j for j in range(L)], "code": [int(v) for v in rng.integers(0, L, n)]})
    if len(set(zip(*[v["code"] for v in vars_]))) < math.prod(len(v["levels"]) for v in vars_): raise ValueError("an empty cell")
    off = 0.0 if rng.random() < 0.5 else float(rng.choice([-1, 1]) * lognum(0, 6)); y = [float(off + v) for v in rng.normal(0, lognum(-2, 1), n)]
    spec = {"inter": str(rng.choice(["all", "none"])), "ss": int(rng.integers(1, 4))}
    ins = [{"id": "y", "name": "y", "vals": y, "rows": list(range(n))}] + [{"id": v["name"], "name": v["name"], "rows": list(range(n)), "cats": {"keys": [v["levels"][c] for c in v["code"]], "order": None}} for v in vars_]
    return vars_, y, spec, ins
def nway_pick(key):
    def g():
        vars_, y, spec, ins = nway_design(); w = refs.nway_ref(vars_, y, spec); k = len(vars_); p = {"y": "y", "inter": spec["inter"], "ss": spec["ss"], "simple": key == "F"}
        if key == "se":
            i = int(rng.integers(k)); l = int(rng.integers(len(vars_[i]["levels"])))
            return ["anovan", ins, p], w["means"][i][l]["se"], f"anaRunKind@report.sections.{2 + i}.tables.0.rows.{l}.2"
        e = int(rng.integers(len(w["simple"]))); q = w["simple"][e]; pairs = [(i, j) for i in range(k) for j in range(k) if i != j]
        return ["anovan", ins, p], q["F"], f"anaRunKind@report.sections.{3 + k + pairs.index((q['f'], q['g']))}.tables.0.rows.{q['l']}.2"
    return g
for key, tol in [("se", 1e-14), ("F", 1e-13)]:
    gen("nway@" + key, tol, 0.08)(nway_pick(key))

# repeated measures (STATS_SPEC 2.7): one or two within factors of 2 to 4 levels, 4 to 20 subjects, a between factor of 2 or 3
# groups now and then, about an offset up to 1e6; an effect's F, Greenhouse–Geisser's ε or its p, against rational projections
def rm_pick(key):
    def g():
        lv = [int(rng.integers(2, 5))] + ([int(rng.integers(2, 4))] if rng.random() < 0.4 else []); c = math.prod(lv); n = int(rng.integers(4, 21))
        gk = int(rng.integers(2, 4)) if rng.random() < 0.35 else 1; grp = [int(v) for v in rng.integers(0, gk, n)] if gk > 1 else None
        if grp and (len(set(grp)) < gk or n - gk < 2): raise ValueError("a group too small")
        off = 0.0 if rng.random() < 0.5 else float(rng.choice([-1, 1]) * lognum(0, 6)); sd = lognum(-2, 1)
        Y = [[float(off + s0 + v) for v in rng.normal(0, sd, c)] for s0 in rng.normal(0, sd * 3, n)]
        w = refs.rm_ref(Y, lv, grp); i = int(rng.integers(len(w["effs"]))); e = w["effs"][i]
        if key == "eps" and e["d"] < 2: raise ValueError("no ε")
        k = {"F": "F", "eps": "gg", "p": "pgg"}[key]; return [Y, lv, grp], e[k], f"rmAnova@effs.{i}.{k}"
    return g
for key, tol in [("F", 1e-14), ("eps", 1e-14), ("p", 1e-13)]:
    gen("rmAnova@" + key, tol, 0.08)(rm_pick(key))

# power (STATS_SPEC 2.11): a random test, its settings and a size (log-uniform), against 60 digits, absolutely; cases whose
# noncentrality passes 500 (power 1 to the last digit) drawn again. The noncentral F's and χ²'s tails, relatively.
def pow_case():
    t = str(rng.choice(["t1", "tp", "t2", "anova", "p1", "p2", "v1", "v2", "chi2"])); o = {"test": t, "alpha": float(rng.choice([0.01, 0.05, 0.1])), "alt": str(rng.choice(["two", "greater", "less"]))}
    if t in ("t1", "tp", "t2"): o.update(d=float(round(rng.normal(0, 1), 3)), sd=float(round(lognum(-1, 1), 3)))
    if t in ("t2", "p2", "v2"): o["r"] = float(rng.choice([0.5, 1, 1, 1.5, 2, 3]))
    if t == "anova": o.update(means=[float(round(v, 3)) for v in rng.normal(0, 1, int(rng.integers(2, 7)))], sd=float(round(lognum(-0.5, 1), 3)))
    if t == "p1": o.update(p0=float(round(rng.uniform(0.05, 0.95), 2)), p1=float(round(rng.uniform(0.05, 0.95), 2)))
    if t == "p2": o.update(p1=float(round(rng.uniform(0.05, 0.95), 2)), p2=float(round(rng.uniform(0.05, 0.95), 2)))
    if t == "v1": o.update(v0=float(round(lognum(-1, 1), 3)), v1=float(round(lognum(-1, 1), 3)))
    if t == "v2": o.update(v1=float(round(lognum(-1, 1), 3)), v2=float(round(lognum(-1, 1), 3)))
    if t == "chi2": o.update(w=float(round(rng.uniform(0, 0.8), 3)), df=int(rng.integers(1, 10)))
    n = int(round(math.exp(rng.uniform(math.log(4 if t == "v2" else 2), math.log(300 if t == "p1" else 2000)))))
    n2 = math.ceil(o.get("r", 1) * n - 1e-9)
    lam = (o["d"] / o["sd"]) ** 2 * (n if t != "t2" else n * n2 / (n + n2)) / 2 if t in ("t1", "tp", "t2") else \
        n * float(np.var(o["means"])) * len(o["means"]) / o["sd"] ** 2 / 2 if t == "anova" else n * o["w"] ** 2 / 2 if t == "chi2" else 0
    if lam > 500: raise ValueError("power 1 to the last digit")
    return o, n
@gen("powerAt@pw", 1e-13, 0.08)
def _():
    o, n = pow_case(); return [o, n], refs.power_ref(o, n)
# ROC (STATS_SPEC 2.12): two groups of 2 to 60 scores, rounded to make ties now and then, about an offset; the area's SE
# against exact pairs
@gen("rocTest@se", 1e-14, 0.08)
def _():
    d = int(rng.choice([0, 1, 3])); off = 0.0 if rng.random() < 0.6 else float(lognum(0, 6)); sh = float(rng.normal(0.5, 0.7))
    P = [round(off + float(v), d) for v in rng.normal(sh, 1, int(rng.integers(2, 61)))]; N = [round(off + float(v), d) for v in rng.normal(0, 1, int(rng.integers(2, 61)))]
    dr = str(rng.choice(["high", "low"])); return [P, N, {"dir": dr}], refs.roc_ref(P, N, dr)["se"]
@gen("DIST.ncf.sf", 1e-13, 0.08)
def _():
    d1, d2, lam = float(rng.integers(1, 12)), float(round(lognum(0, 3))), float(round(lognum(-2, 2.5), 3)); x = float(round(lognum(-1.5, 1.5), 4))
    return [x, d1, d2, lam], refs.nc_tail("f", [x, d1, d2, lam], True)
@gen("DIST.ncx2.cdf", 1e-13, 0.08)
def _():
    k, lam = float(rng.integers(1, 15)), float(round(lognum(-2, 2.5), 3)); x = float(round(lognum(-1, 2.5), 4))
    return [x, k, lam], refs.nc_tail("x2", [x, k, lam], False)

# Worksheet formulas (SHEET_SPEC 3.1): a random expression over columns with gaps (B, C), text (G), an X, a constant (k),
# written out as a formula and worked out here row by row with NaN as missing, every sum exact (math.fsum) and the SD from
# exact fractions; one row of it compared. Each value carries the scale of the error its double arithmetic may make (the sum
# of the magnitudes it was made from), and a comparison whose two sides are within that of each other is not judged.
import statistics
from fractions import Fraction
class Ambiguous(Exception): pass
EPS = 2.0 ** -52
def fx_expr(depth, cond=False):
    r = rng.random()
    if cond or (depth > 0 and r < 0.12):
        k = rng.random()
        if k < 0.2: return ("cmpt", "==" if rng.random() < 0.6 else "!=", str(rng.choice(["a", "b", "c"])))
        if k < 0.45 and depth > 0: return ("logic", str(rng.choice(["and", "or"])), [fx_expr(depth - 1, True), fx_expr(depth - 1, True)])
        if k < 0.55 and depth > 0: return ("not", fx_expr(depth - 1, True))
        if k < 0.62: return ("miss", fx_expr(max(0, depth - 1)))
        return ("cmp", str(rng.choice(["<", "<=", ">", ">=", "==", "!="])), fx_expr(max(0, depth - 1)), fx_expr(max(0, depth - 1)))
    if depth <= 0 or r < 0.25:
        k = rng.random()
        if k < 0.3: return ("par", str(rng.choice(["B", "C"])))
        if k < 0.42: return ("num", float(round(rng.normal(0, 10), int(rng.integers(0, 4)))))
        if k < 0.5: return ("par", "k")
        if k < 0.58: return ("row",)
        if k < 0.65: return ("x",)
        if k < 0.85: return ("idx", str(rng.choice(["B", "C"])), ("bin", "+", ("row",), ("num", float(rng.integers(-2, 3)))))
        return ("idx", str(rng.choice(["B", "C"])), ("num", float(rng.integers(0, 8))))
    if r < 0.55: return ("bin", str(rng.choice(["+", "-", "*", "/"])), fx_expr(depth - 1), fx_expr(depth - 1))
    if r < 0.62: return ("neg", fx_expr(depth - 1))
    if r < 0.68: return ("fn", str(rng.choice(["abs", "sqrt"])), fx_expr(depth - 1))
    if r < 0.75: return ("if", fx_expr(depth - 1, True), fx_expr(depth - 1), fx_expr(depth - 1))
    if r < 0.9: return ("agg", str(rng.choice(["sum", "mean", "count", "min", "max", "median", "sd"])), fx_expr(depth - 1))
    if r < 0.95: return ("agg", "percentile", fx_expr(depth - 1), float(rng.integers(0, 101)))
    return ("cum", fx_expr(depth - 1))
def fx_text(n):
    t = n[0]
    if t == "num": return repr(n[1]) if n[1] >= 0 else f"({n[1]!r})"
    if t == "par": return n[1]
    if t == "row": return "i"
    if t == "x": return "x"
    if t == "idx": return f"{n[1]}[{fx_text(n[2])}]"
    if t == "bin": return f"({fx_text(n[2])} {n[1]} {fx_text(n[3])})"
    if t == "neg": return f"-({fx_text(n[1])})"
    if t == "fn": return f"{n[1]}({fx_text(n[2])})"
    if t == "if": return f"if({fx_text(n[1])}, {fx_text(n[2])}, {fx_text(n[3])})"
    if t == "agg": return f"{n[1]}({fx_text(n[2])}{', ' + repr(n[3]) if n[1] == 'percentile' else ''})"
    if t == "cum": return f"cumsum({fx_text(n[1])})"
    if t == "cmp": return f"({fx_text(n[2])} {n[1]} {fx_text(n[3])})"
    if t == "cmpt": return f'(G {n[1]} "{n[2]}")'
    if t == "logic": return f"{n[1]}({fx_text(n[2][0])}, {fx_text(n[2][1])})"
    if t == "not": return f"not({fx_text(n[1])})"
    if t == "miss": return f"missing({fx_text(n[1])})"
def fx_names(n, inagg=False, acc=None):
    acc = acc if acc is not None else {"row": set(), "all": set(), "rowx": False}
    t = n[0]
    if t in ("par", "idx") and n[1] != "k":
        acc["all"].add(n[1])
        if not inagg: acc["row"].add(n[1])
    if t == "x" and not inagg: acc["rowx"] = True
    if t == "cmpt":
        acc["all"].add("G")
        if not inagg: acc["row"].add("G")
    for c in n[1:]:
        if isinstance(c, tuple): fx_names(c, inagg or t == "agg", acc)
        if isinstance(c, list): [fx_names(q, inagg or t == "agg", acc) for q in c]
    return acc
def fx_usesx(n):
    return n[0] == "x" or any(fx_usesx(c) for c in n[1:] if isinstance(c, tuple)) or any(fx_usesx(q) for c in n[1:] if isinstance(c, list) for q in c)
def fx_eval_case(tree, D):
    names = fx_names(tree); L = {k: len(D[k]) for k in ("B", "C", "G")}
    n = max([L[k] for k in names["row"]] + ([len(D["X"])] if names["rowx"] else []) + [0]) if (names["row"] or names["rowx"]) else D["nDef"]
    N = max([L[k] for k in names["all"]] + ([len(D["X"])] if fx_usesx(tree) else []) + [n])
    cache = {}
    def cell(k, r):
        a = D[k]
        if r < 0 or r >= len(a) or a[r] is None: return math.nan
        return a[r]
    def rowof(v):
        if not math.isfinite(v): return -1
        q = round(v)
        if abs(v - q) > 1e-9 * max(1, abs(v)) or q < 1: return -1
        return int(q) - 1
    def ev(nd, r):  # (value, magnitude)
        t = nd[0]
        if t == "num": return nd[1], abs(nd[1])
        if t == "par":
            if nd[1] == "k": return D["k"], abs(D["k"])
            v = cell(nd[1], r); return v, abs(v)
        if t == "row": return float(r + 1), float(r + 1)
        if t == "x": v = cell("X", r); return v, abs(v)
        if t == "idx":
            j = rowof(ev(nd[2], r)[0]); v = cell(nd[1], j) if j >= 0 else math.nan; return v, abs(v)
        if t == "neg": v, m = ev(nd[1], r); return -v, m
        if t == "bin":
            (a, ma), (b, mb) = ev(nd[2], r), ev(nd[3], r)
            with np.errstate(all="ignore"):
                if nd[1] == "+": return float(np.float64(a) + b), ma + mb
                if nd[1] == "-": return float(np.float64(a) - b), ma + mb
                if nd[1] == "*": return float(np.float64(a) * b), ma * mb
                v = float(np.float64(a) / np.float64(b)); return v, (ma / abs(b) + abs(a) * mb / b ** 2) if b != 0 else math.inf
        if t == "fn":
            a, m = ev(nd[2], r)
            if math.isnan(a): return math.nan, math.nan
            if nd[1] == "abs": return abs(a), m
            v = math.sqrt(a) if a >= 0 else math.nan; return v, (m / (2 * v) + v if v > 0 else math.inf)
        if t in ("cmp", "cmpt"):
            if t == "cmpt":
                g = D["Gt"].get(r)
                if g is None and (r >= len(D["G"]) or D["G"][r] is None): return math.nan, 0.0
                same = g is not None and g == nd[2]; return (1.0 if same != (nd[1] == "!=") else 0.0), 0.0
            (a, ma), (b, mb) = ev(nd[2], r), ev(nd[3], r)
            if math.isnan(a) or math.isnan(b): return math.nan, 0.0
            if abs(a - b) <= 256 * EPS * (ma + mb) and (ma + mb) > 0 and not (a == b and ma == 0 and mb == 0): raise Ambiguous()
            return (1.0 if {"<": a < b, "<=": a <= b, ">": a > b, ">=": a >= b, "==": a == b, "!=": a != b}[nd[1]] else 0.0), 0.0
        if t == "if":
            c, _ = ev(nd[1], r)
            if math.isnan(c): return math.nan, math.nan
            return ev(nd[2] if c != 0 else nd[3], r)
        if t == "logic":
            vs = [ev(q, r)[0] for q in nd[2]]
            if any(math.isnan(v) for v in vs): return math.nan, 0.0
            return (1.0 if (all(v != 0 for v in vs) if nd[1] == "and" else any(v != 0 for v in vs)) else 0.0), 0.0
        if t == "not":
            v, _ = ev(nd[1], r); return (math.nan if math.isnan(v) else 1.0 if v == 0 else 0.0), 0.0
        if t == "miss":
            v, m = ev(nd[1], r)
            if math.isfinite(v) and abs(v) > 1e300: raise Ambiguous()
            return (0.0 if math.isfinite(v) else 1.0), 0.0
        if t == "agg":
            key = id(nd)
            if key not in cache:
                sub = fx_names(nd[2]); ux = fx_usesx(nd[2]); m = max([L[k] for k in sub["all"]] + ([len(D["X"])] if ux else []) + [0]) if (sub["all"] or ux) else n
                vals = []; mags = []
                for j in range(m):
                    v, mg = ev(nd[2], j)
                    if math.isfinite(v): vals.append(v); mags.append(mg)
                f = nd[1]; cnt = len(vals); M = max(mags) if mags else 0.0
                if f == "count": res = (float(cnt), 0.0)
                elif f == "sum": res = (math.fsum(vals), math.fsum(mags))
                elif not cnt: res = (math.nan, math.nan)
                elif f == "mean": res = (math.fsum(vals) / cnt, math.fsum(mags) / cnt)
                elif f == "min": res = (min(vals), M)
                elif f == "max": res = (max(vals), M)
                elif f in ("median", "percentile"):
                    q = 50.0 if f == "median" else nd[3]; res = (float(np.percentile(vals, q, method="linear")), M)
                elif f == "sd":
                    res = (float(statistics.stdev([Fraction(v) for v in vals])), 2 * M + 0.0) if cnt > 1 else (math.nan, math.nan)
                cache[key] = res
            return cache[key]
        if t == "cum":
            key = id(nd)
            if key not in cache:
                arr, run, rm = [], [], []
                for j in range(N):
                    v, mg = ev(nd[1], j)
                    if not math.isfinite(v): arr.append((math.nan, math.nan)); continue
                    run.append(v); rm.append(mg); arr.append((math.fsum(run), math.fsum(rm)))
                cache[key] = arr
            a = cache[key]; return a[r] if r < len(a) else (math.nan, math.nan)
        raise ValueError(t)
    return n, ev
def fx_data():
    n = int(rng.integers(1, 40)); gap = float(rng.choice([0, 0.1, 0.4])); mag = lognum(-3, 4)
    def col(m):
        if rng.random() < 0.3: return [None if rng.random() < gap else float(rng.integers(-5, 6)) for _ in range(m)]
        return [None if rng.random() < gap else float(rng.normal(0, mag)) for _ in range(m)]
    B, C = col(n), col(max(0, n + int(rng.integers(-3, 4))))
    G, Gt = [], {}
    for r in range(n + int(rng.integers(-2, 3))):
        u = rng.random()
        if u < 0.6: G.append(None); Gt[r] = str(rng.choice(["a", "b", "c"]))
        elif u < 0.8: G.append(float(rng.integers(0, 3)))
        else: G.append(None)
    X = [None if rng.random() < gap / 3 else float(r * 0.25) for r in range(n)]
    return {"B": B, "C": C, "G": G, "Gt": Gt, "X": X, "k": float(rng.normal(0, 3)), "nDef": n + int(rng.integers(0, 3))}
@gen("fxCalcAt", 1e-13, 0.6)
def _():
    tree = fx_expr(int(rng.integers(1, 5))); D = fx_data(); n, ev = fx_eval_case(tree, D)
    r = int(rng.integers(0, max(1, n) + 2))
    v, m = ev(tree, r) if r < n else (math.nan, 0.0)
    if not math.isfinite(v): v, m = math.nan, 0.0
    floor = 64 * EPS * (m if math.isfinite(m) else math.inf)
    if not math.isfinite(floor): raise Ambiguous()
    return [fx_text(tree), {"B": D["B"], "C": D["C"], "G": D["G"], "k": D["k"]}, {"G": {str(q): t for q, t in D["Gt"].items()}}, D["X"], D["nDef"], r, floor], v

# Kurve's workbooks read back (SHEET_SPEC 3.7): random sheets of numbers, text (some that reads as a number,
# some with XML's characters, _xHHHH_, spaces at the ends), dates and times written by xlsxBytes, then read by
# openpyxl and pandas; every cell compared. The output is the workbook's bytes, compared in POST.
import io, base64, datetime as _dt
POST = {}
def xl_sheet():
    n, m = int(rng.integers(0, 30)), int(rng.integers(1, 6)); cols = []
    for j in range(m):
        kind = str(rng.choice(["num", "num", "text", "date", "time"])); vals, txt = [], {}
        for r in range(n):
            u = rng.random()
            if u < 0.15: vals.append(None); continue
            if kind == "num": vals.append(float(rng.choice([rng.normal(0, lognum(-300, 300)), float(rng.integers(-1000, 1000)), 0.1 + 0.2, 1 / 3])))
            elif kind == "date": vals.append(float(rng.integers(-2203891200, 4102444800)) + float(rng.integers(0, 1000)) / 1000)
            elif kind == "time": vals.append(float(rng.integers(0, 3600 * 900)) + float(rng.integers(0, 1000)) / 1000)
            else:
                vals.append(None); txt[str(r)] = str(rng.choice(["007", "1.5", "a & b <c>", "_x0041_", " lead", "trail ", 'q"uote', "naïve 日本", "#N/A", "x" * int(rng.integers(1, 40))]))
        cols.append({"name": str(rng.choice(["", "Time", "Signal", "2019", "a&b"])) , "unit": str(rng.choice(["", "", "s", "°C"])), "comm": str(rng.choice(["", "", "note"])), "vals": vals, "txt": txt, "tfmt": kind if kind in ("date", "time") else None})
    return {"name": str(rng.choice(["Sheet", "Data", "a:b", "History", "x" * 40])), "cols": cols}
@gen("xlsxBytes", 0, 0.25)
def _():
    sheets = [xl_sheet() for _ in range(int(rng.integers(1, 4)))]
    return [sheets], sheets
def xl_post(c, out):
    data = bytes(out); sheets = c["want"]
    try: wb = __import__("openpyxl").load_workbook(io.BytesIO(data))
    except Exception as e: return math.inf, f"openpyxl cannot read it: {e}"
    import pandas as pd
    if len(wb.worksheets) != len(sheets): return math.inf, f"{len(wb.worksheets)} sheets for {len(sheets)}"
    xls = pd.read_excel(io.BytesIO(data), sheet_name=None, header=None, na_filter=False)  # "#N/A" is a text here, not pandas' missing value
    for ws, sh in zip(wb.worksheets, sheets):
        cols = sh["cols"]; k = 0 if not any(q["name"] or q["unit"] or q["comm"] for q in cols) else 3 if any(q["comm"] for q in cols) else 2 if any(q["unit"] for q in cols) else 1
        df = xls[ws.title]
        for j, q in enumerate(cols):
            hd = [q["name"], q["unit"], q["comm"]][:k]
            for r, h in enumerate(hd):
                v = ws.cell(row=r + 1, column=j + 1).value
                if (v or "") != h: return math.inf, f"{ws.title} header {r},{j}: {v!r} for {h!r}"
            n = max(len(q["vals"]), max([int(t) + 1 for t in q["txt"]] or [0]))
            for r in range(n):
                v = q["vals"][r] if r < len(q["vals"]) else None; t = q["txt"].get(str(r)); got = ws.cell(row=r + k + 1, column=j + 1).value
                pv = df.iat[r + k, j] if r + k < df.shape[0] and j < df.shape[1] else None
                if v is not None:
                    if q["tfmt"] == "date": want = _dt.datetime(1970, 1, 1) + _dt.timedelta(seconds=v)
                    elif q["tfmt"] == "time": want = _dt.timedelta(seconds=v)
                    else: want = v
                    if q["tfmt"] == "date":
                        ok = isinstance(got, _dt.datetime) and abs((got - want).total_seconds()) <= 1e-3 and abs((pd.Timestamp(pv).to_pydatetime() - want).total_seconds()) <= 1e-3
                    elif q["tfmt"] == "time":
                        gs = got.total_seconds() if isinstance(got, _dt.timedelta) else (got.hour * 3600 + got.minute * 60 + got.second + got.microsecond / 1e6) if isinstance(got, _dt.time) else None
                        ok = gs is not None and abs(gs - v) <= 1e-3
                    else:  # openpyxl: a double, or a whole number a double holds exactly (past 2^53 Kurve writes the exponent, so it is
                        # not read as an exact integer a few units away); pandas turns a whole double into an int, exactly
                        exact = isinstance(got, float) or (isinstance(got, int) and abs(got) < 2 ** 53)
                        ok = exact and float(got) == want and float(pv) == want and (not isinstance(pv, (int, np.integer)) or int(pv) == int(want))
                    if not ok: return math.inf, f"{ws.title} {r + k + 1},{j + 1}: {got!r} / pandas {pv!r} for {want!r}"
                elif t is not None:
                    # openpyxl keeps a text as written; pandas reads a column's text that looks like a number as that
                    # number (its TextParser's inference), so a text such as "1.5" may come back from it as 1.5
                    def num(x):
                        try: return float(x)
                        except Exception: return None
                    pok = pv == t or (isinstance(pv, (int, float, np.integer, np.floating)) and num(t) is not None and float(pv) == num(t))
                    if got != t or not pok: return math.inf, f"{ws.title} {r + k + 1},{j + 1}: {got!r} / pandas {pv!r} for the text {t!r}"
                elif got is not None: return math.inf, f"{ws.title} {r + k + 1},{j + 1}: {got!r} for an empty cell"
    return 0.0, ""
POST["xlsxBytes"] = xl_post

# Matrices (SHEET_SPEC 3.6): random grids (missing cells, even, uneven and falling axes) turned by NumPy's rot90,
# put through NumPy's arithmetic, and resampled by SciPy's RegularGridInterpolator; the whole grid compared in POST,
# exactly but for resampling (to its error over the grid's largest value).
from scipy.interpolate import RegularGridInterpolator as _RGI
def m_grid(ny, nx, gap):
    Z = np.round(rng.normal(0, lognum(-2, 3), (ny, nx)), int(rng.integers(0, 6)))
    if gap: Z[rng.random((ny, nx)) < gap] = np.nan
    return Z
def m_obj(Z, x, y): ny, nx = Z.shape; return {"nx": nx, "ny": ny, "x": x, "y": y, "z": [None if v != v else float(v) for v in Z.ravel()]}
def m_axis(n):
    u = rng.random()
    if u < 0.4: a, b = float(rng.normal(0, 10)), float(rng.normal(0, 10)); return ({"a": a, "b": b if b != a or n == 1 else a + 1})
    v = np.cumsum(rng.uniform(0.1, 3, n)) + float(rng.normal(0, 5)); v = v[::-1] if u < 0.7 else v
    return {"v": [float(q) for q in v]}
def m_vals(ax, n): return np.array(ax["v"]) if "v" in ax else np.linspace(ax["a"], ax["b"], n)
def m_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or out.get("fail"): return math.inf, f"no matrix: {out!r}"[:200]
    if out.get("nx") != w["nx"] or out.get("ny") != w["ny"]: return math.inf, f"size {out.get('ny')} × {out.get('nx')}, the reference {w['ny']} × {w['nx']}"
    scale = max([abs(v) for v in w["z"] if v is not None] or [1.0]) if c["fn"] == "matResample" else 0
    e = 0.0
    for i, (g, v) in enumerate(zip(out["z"], w["z"])):
        if g is None or v is None or g == "NaN":
            if not ((g is None or g == "NaN") and v is None): return math.inf, f"cell {i}: {g!r}, the reference {v!r}"
            continue
        d = abs(g - v); e = max(e, d / scale if scale else (0.0 if d == 0 else d / max(abs(v), 1e-300)))
    return e, f"error {e:.2e}"
@gen("matTurn", 0)
def _():
    ny, nx = int(rng.integers(1, 12)), int(rng.integers(1, 12)); Z = m_grid(ny, nx, 0.2); k = int(rng.choice([1, -1, 2, 3, 4, -3]))
    R = np.rot90(Z, k); return [m_obj(Z, m_axis(nx), m_axis(ny)), k], {"nx": R.shape[1], "ny": R.shape[0], "z": [None if v != v else float(v) for v in R.ravel()]}
POST["matTurn"] = m_post
@gen("matArith", 0)
def _():
    ny, nx = int(rng.integers(1, 9)), int(rng.integers(1, 9)); A = m_grid(ny, nx, 0.15); op = str(rng.choice(["+", "-", "*", "/"]))
    B = float(rng.choice([0.0, rng.normal(0, 4)])) if rng.random() < 0.3 else m_grid(ny, nx, 0.15)
    if not isinstance(B, float) and rng.random() < 0.3: B[rng.random((ny, nx)) < 0.3] = 0.0
    with np.errstate(all="ignore"): R = {"+": np.add, "-": np.subtract, "*": np.multiply, "/": np.divide}[op](A, B)
    R[~np.isfinite(R)] = np.nan
    return [m_obj(A, {"a": 1, "b": nx}, {"a": 1, "b": ny}), B if isinstance(B, float) else m_obj(B, {"a": 1, "b": nx}, {"a": 1, "b": ny}), op], {"nx": nx, "ny": ny, "z": [None if v != v else float(v) for v in R.ravel()]}
POST["matArith"] = m_post
# Against exact fractions Kurve is within 3.3e-16 of the largest value and SciPy within 2.4e-16, so the two may differ by their sum.
@gen("matResample", 6e-16, 0.5)
def _():
    ny, nx = int(rng.integers(1, 10)), int(rng.integers(1, 10)); Z = m_grid(ny, nx, 0.15 if rng.random() < 0.3 else 0)
    x, y = m_axis(nx), m_axis(ny); X, Y = m_vals(x, nx), m_vals(y, ny)
    nx2 = 1 if nx == 1 else int(rng.integers(1, 16)); ny2 = 1 if ny == 1 else int(rng.integers(1, 16))
    if (nx > 1 and X[0] == X[-1]) or (ny > 1 and Y[0] == Y[-1]): raise ValueError("flat")
    Xq, Yq = np.linspace(X[0], X[-1], nx2), np.linspace(Y[0], Y[-1], ny2)
    Xs, Ys, Zs = X, Y, Z
    if nx > 1 and Xs[-1] < Xs[0]: Xs, Zs = Xs[::-1], Zs[:, ::-1]
    if ny > 1 and Ys[-1] < Ys[0]: Ys, Zs = Ys[::-1], Zs[::-1, :]
    G = np.meshgrid(Yq, Xq, indexing="ij"); P = np.stack([G[0].ravel(), G[1].ravel()], axis=1)
    def at(V):
        if ny == 1 and nx == 1: return np.full(len(P), V[0, 0])
        if ny == 1: return np.interp(P[:, 1], Xs, V[0])
        if nx == 1: return np.interp(P[:, 0], Ys, V[:, 0])
        return _RGI((Ys, Xs), V, method="linear")(P)
    miss = np.isnan(Zs); V = at(np.where(miss, 0.0, Zs)); M = at(miss.astype(float)); R = np.where(M > 0, np.nan, V)
    return [m_obj(Z, x, y), nx2, ny2], {"nx": nx2, "ny": ny2, "z": [None if v != v else float(v) for v in R]}
POST["matResample"] = m_post

# ---- Polynomials by QR (FIT2_SPEC 4.1): the least-squares solution of the doubles, in rationals; Kurve's centred
# coefficients evaluated exactly at the points, so the error measured is the solve's, not the evaluation's ----
from fractions import Fraction as Fr
def fr_solve(G, g):
    m = len(g); A = [row[:] + [g[i]] for i, row in enumerate(G)]
    for c in range(m):
        p = next(r for r in range(c, m) if A[r][c] != 0); A[c], A[p] = A[p], A[c]
        for r in range(m):
            if r != c and A[r][c] != 0:
                f = A[r][c] / A[c][c]; A[r] = [a - f * b for a, b in zip(A[r], A[c])]
    return [A[i][m] / A[i][i] for i in range(m)]
@gen("polyLsq", 1e-13, 0.3)
def _():
    n, k = int(rng.integers(6, 40)), int(rng.integers(1, 9)); k = min(k, n - 2)
    off = float(rng.choice([0.0, 1e3, -1e4, 1e6, 1.7e9])); span = float(10 ** rng.uniform(-2, 3)) * (1 if off == 0 else float(rng.choice([1e-3, 1e-1, 1])) * max(1.0, abs(off)) ** 0.5)
    X = sorted(set(float(off + span * v) for v in rng.uniform(-1, 1, n)))
    if len(X) < k + 2: raise ValueError("too few")
    n = len(X); t0 = [(x - off) / span for x in X]
    Y = [float(np.cos(2 * v) * 3 + 0.4 * v + rng.normal(0, 10 ** rng.uniform(-8, -1))) for v in t0]
    W = [float(10 ** rng.uniform(-1, 1)) for _ in X] if rng.random() < 0.3 else None
    fixed = [False] * (k + 1); p0 = [0.0] * (k + 1)
    if rng.random() < 0.2 and off == 0: fixed[0] = True; p0[0] = float(rng.normal(0, 2))
    return [X, Y, W, k, {"fixed": fixed, "p0": p0}], {"X": X, "Y": Y, "W": W, "k": k, "fixed": fixed, "p0": p0}
def poly_post(c, out):
    w = c["want"]; X, Y, W, k, fixed, p0 = w["X"], w["Y"], w["W"], w["k"], w["fixed"], w["p0"]
    if not isinstance(out, dict) or "poly" not in out: return float("inf"), f"no fit: {str(out)[:120]}"
    n, m = len(X), k + 1; free = [j for j in range(m) if not fixed[j]]
    Xf, Yf = [Fr(x) for x in X], [Fr(y) for y in Y]; Wf = [Fr(v) for v in W] if W else [Fr(1)] * n
    yr = [Yf[i] - sum(Fr(p0[j]) * Xf[i] ** j for j in range(m) if fixed[j]) for i in range(n)]
    A = [[Wf[i] * Xf[i] ** j for j in free] for i in range(n)]
    G = [[sum(A[i][a] * A[i][b] for i in range(n)) for b in range(len(free))] for a in range(len(free))]
    g = [sum(A[i][a] * Wf[i] * yr[i] for i in range(n)) for a in range(len(free))]
    af = fr_solve(G, g); a = [Fr(v) for v in p0]
    for u, j in enumerate(free): a[j] = af[u]
    fit = [sum(a[j] * Xf[i] ** j for j in range(m)) for i in range(n)]
    P = out["poly"]; cF, sF = Fr(P["c"]), Fr(P["s"]); b = [Fr(v) for v in P["b"]]
    mine = [sum(b[q] * ((Xf[i] - cF) / sF) ** q for q in range(m)) for i in range(n)]
    spread = max(fit) - min(fit) or Fr(1)
    e = float(max(abs(u - v) for u, v in zip(mine, fit)) / spread)
    rss = sum((Yf[i] - fit[i]) ** 2 for i in range(n)); er = abs(out["stats"]["rss"] - float(rss)) / max(float(rss), 1e-300)
    if er > 1e-12 and float(rss) < 1e-20 * float(spread) ** 2 * n: er = 0.0   # an exact fit: the residuals are the rounding of Y
    return max(e, er), f"fitted values {e:.2e} over their spread, RSS {er:.2e}"
POST["polyLsq"] = poly_post

# ---- Best subsets (FIT2_SPEC 4.2): every subset enumerated by lstsq; the best of each size and their residual sums ----
@gen("bestSubsets", 1e-11, 0.3)
def _():
    import itertools
    p, n = int(rng.integers(2, 8)), int(rng.integers(12, 60)); X = rng.normal(0, 1, (n, p)) * 10 ** rng.uniform(-2, 3, p) + rng.normal(0, 5, p)
    if rng.random() < 0.4: X[:, -1] = X[:, 0] * 0.9 + rng.normal(0, 0.05, n) * abs(X[0, 0] + 1)
    y = X @ (rng.normal(0, 1, p) * (rng.random(p) < 0.6)) + rng.normal(0, 1, n)
    best = {}
    for k in range(p + 1):
        for S in itertools.combinations(range(p), k):
            D = np.column_stack([np.ones(n)] + [X[:, j] for j in S]); rss = float(np.sum((y - D @ np.linalg.lstsq(D, y, rcond=None)[0]) ** 2)); best.setdefault(k, []).append((rss, list(S)))
    want = [[S, rss] for k in sorted(best) for rss, S in sorted(best[k])[:2]]
    return [[[float(v) for v in X[:, j]] for j in range(p)], [float(v) for v in y], {"best": 2}], want
def bs_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "rows" not in out: return float("inf"), f"no rows: {str(out)[:120]}"
    R = out["rows"]
    if len(R) != len(w): return float("inf"), f"{len(R)} rows, not {len(w)}"
    e = 0.0
    for r, (S, rss) in zip(R, w):
        if r["cols"] != S:  # a tie in residual sum may come in either order
            if not any(q[0] == r["cols"] and abs(q[1] - r["rss"]) <= 1e-9 * max(rss, 1e-300) for q in w): return float("inf"), f"subset {r['cols']} for {S}"
            continue
        e = max(e, abs(r["rss"] - rss) / max(rss, 1e-300))
    return e, f"residual sums {e:.2e}"
POST["bestSubsets"] = bs_post

# Robust fits (FIT2_SPEC 4.8): a polynomial with outliers planted, against statsmodels' RLM run to its fixed point from least
# squares, as Kurve's reweighting is: the parameters (over their largest), the scale, each point's weight, the H1 errors.
@gen("robustPoly", 1e-9, 0.3)
def _():
    import statsmodels.api as sm
    k, n = int(rng.integers(1, 4)), int(rng.integers(15, 80)); kind = str(rng.choice(["huber", "bisquare"]))
    X = sorted(set(float(v) for v in rng.uniform(-5, 5, n))); n = len(X); c = [float(v) for v in rng.normal(0, 2, k + 1)]
    Y = [float(sum(c[j] * x ** j for j in range(k + 1)) + rng.normal(0, 0.3)) for x in X]
    for i in rng.choice(n, int(rng.integers(0, max(1, n // 8))), replace=False): Y[int(i)] += float(rng.choice([-1, 1]) * rng.uniform(2, 8))
    D = np.column_stack([np.asarray(X) ** j for j in range(k + 1)]); M = sm.robust.norms.HuberT(t=1.345) if kind == "huber" else sm.robust.norms.TukeyBiweight(c=4.685)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore"); r = sm.RLM(np.asarray(Y), D, M=M).fit(maxiter=5000, tol=1e-14, conv="coefs")
    if not np.all(np.isfinite(r.bse)): raise ValueError("no errors")
    return [X, Y, k, kind], {"params": [float(v) for v in r.params], "bse": [float(v) for v in r.bse], "scale": float(r.scale), "w": [float(v) for v in r.weights]}
def robust_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "params" not in out: return float("inf"), f"no fit: {str(out)[:120]}"
    big = max(abs(v) for v in w["params"]) or 1.0
    e = max(abs(a - b) / big for a, b in zip(out["params"], w["params"]))
    e = max(e, abs(out["scale"] - w["scale"]) / max(w["scale"], 1e-300), max(abs(a - b) for a, b in zip(out["w"], w["w"])))
    es = max(abs(a - b) / max(abs(b), 1e-300) for a, b in zip(out["errors"], w["bse"]))
    return max(e, es), f"parameters, scale and weights {e:.2e}, errors {es:.2e}"
POST["robustPoly"] = robust_post

# XPS backgrounds and self-deconvolution (FIT2_SPEC 4.7): random lines on a step, rising or falling X, counts or not, against
# NumPy written from the papers (xps_ref.py); each background over the data's largest, the deconvolved series over its largest.
from xps_ref import shirley_ref, tougaard_ref, fsd_ref
def xps_rand():
    n = int(rng.integers(20, 400)); x0 = float(rng.uniform(-50, 1500)); span = float(rng.uniform(2, 40)); x = np.linspace(x0, x0 + span, n)
    P = np.zeros(n)
    for _ in range(int(rng.integers(1, 5))):
        c, w, a = float(rng.uniform(x0, x0 + span)), float(rng.uniform(span / 60, span / 5)), float(lognum(1, 5)); s = w / 2.3548200450309493
        P += a * np.exp(-(x - c) ** 2 / (2 * s * s)) / (s * math.sqrt(2 * math.pi))
    cum = np.concatenate([[0.0], np.cumsum((x[1:] - x[:-1]) * (P[1:] + P[:-1]) / 2)]); y = float(lognum(0, 4)) + float(rng.uniform(-1, 1)) * float(lognum(0, 4)) * cum / cum[-1] + P
    if rng.random() < 0.5: y = rng.poisson(np.maximum(y, 0)).astype(float)
    if rng.random() < 0.3: x, y = x[::-1].copy(), y[::-1].copy()
    return x, y
@gen("shirleyBg", 1e-12, 0.3)
def _():
    x, y = xps_rand(); ends = int(rng.integers(1, 15))
    return [x.tolist(), y.tolist(), {"ends": ends}], shirley_ref(x, y, ends)
@gen("tougaardBg", 1e-12, 0.3)
def _():
    x, y = xps_rand(); dr = str(rng.choice(["up", "down"])); C = float(rng.choice([1643.0, 551.0, float(rng.uniform(100, 3000))])); D = float(rng.choice([0.0, 0.0, float(rng.uniform(1, 800))]))
    return [x.tolist(), y.tolist(), {"dir": dr, "C": C, "D": D, "ends": 3}], tougaard_ref(x, y, dr, C, D, 3)
def bg_post(c, out):
    w, y = c["want"], c["args"][1]; big = max(abs(v) for v in y) or 1.0
    if not isinstance(out, dict) or "b" not in out: return float("inf"), f"no background: {str(out)[:120]}"
    e = max(abs(a - b) / big for a, b in zip(out["b"], w["b"]))
    if "iter" in w and (out.get("iter") != w["iter"] or out.get("conv") != w["conv"]): return float("inf"), f"{out.get('iter')} rounds, NumPy {w['iter']}"
    if "B" in w: e = max(e, abs(out["B"] - w["B"]) / max(abs(w["B"]), 1e-300) if w["B"] else abs(out["B"]))
    return e, f"background {e:.2e}"
POST["shirleyBg"] = bg_post; POST["tougaardBg"] = bg_post
@gen("fsd", 1e-12, 0.3)
def _():
    n = int(rng.integers(32, 1500)); xs = np.arange(n, dtype=float); g = float(rng.uniform(3, 30)); y = np.zeros(n)
    for _ in range(int(rng.integers(1, 6))):
        c = float(rng.uniform(0, n)); y += float(lognum(0, 4)) * (g / 2) / math.pi / ((xs - c) ** 2 + (g / 2) ** 2)
    y += float(rng.uniform(-10, 10)) + float(rng.uniform(-0.1, 0.1)) * xs
    if rng.random() < 0.5: y += rng.normal(0, float(lognum(-4, -1)) * float(np.max(np.abs(y))), n)
    k = float(rng.uniform(1, 3.5)); apod = str(rng.choice(["bessel", "triangle", "happ"])); w = g * float(rng.uniform(0.8, 1.2))
    return [y.tolist(), {"w": w, "k": k, "apod": apod}], fsd_ref(y, w, k, apod)
def fsd_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "y" not in out: return float("inf"), f"no series: {str(out)[:120]}"
    big = max(abs(v) for v in w["y"]) or 1.0; e = max(abs(a - b) / big for a, b in zip(out["y"], w["y"]))
    if out.get("clamped") != w["clamped"]: return float("inf"), "clamped differs"
    return max(e, abs(out["T"] - w["T"]) / w["T"]), f"series {e:.2e}"
POST["fsd"] = fsd_post

# Polynomial surfaces (FIT2_SPEC 4.4): random points about a random centre, order 1 to 5, against least squares in 40-digit mpmath
# (the normal equations of the centred powers): each point's residual over the data's largest |z|.
@gen("surfFit", 1e-12, 0.15)
def _():
    import mpmath as mpm
    k = int(rng.integers(1, 6)); m = (k + 1) * (k + 2) // 2; n = int(rng.integers(m + 3, m + 120)); cx, cy = float(rng.choice([0, 1, -50, 1000])), float(rng.choice([0, 3, 200]))
    X = [float(round(cx + v, 6)) for v in rng.uniform(-5, 5, n)]; Y = [float(round(cy + v, 6)) for v in rng.uniform(-2, 2, n)]
    Z = [float(round(math.sin(0.7 * (x - cx)) * math.cos(y - cy) + float(rng.normal(0, 0.05)), 6)) for x, y in zip(X, Y)]
    T = [(d - j, j) for d in range(k + 1) for j in range(d + 1)]
    with mpm.workdps(40):
        mx, my = mpm.mpf(sum(X)) / n, mpm.mpf(sum(Y)) / n
        A = mpm.matrix([[(mpm.mpf(x) - mx) ** a * (mpm.mpf(y) - my) ** b for (a, b) in T] for x, y in zip(X, Y)])
        G = A.T * A; g = A.T * mpm.matrix([mpm.mpf(z) for z in Z]); b = mpm.lu_solve(G, g); r = mpm.matrix([mpm.mpf(z) for z in Z]) - A * b
        return [X, Y, Z, "poly" + str(k), {}], {"resid": [float(v) for v in r], "big": max(abs(z) for z in Z)}
def surf_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "res" not in out or not out["res"]: return float("inf"), f"no fit: {str(out)[:120]}"
    R = out["res"]["resid"]; e = max(abs(a - b) for a, b in zip(R, w["resid"])) / max(w["big"], 1e-300)
    return e, f"residuals {e:.2e}"
POST["surfFit"] = surf_post

# Implicit fits (FIT2_SPEC 4.5): random arcs of circles and turned ellipses with noise below a twentieth of the smaller axis (more,
# and points near the major axis make several minima), against SciPy's least_squares on the parametric form from the truth (each
# point's place an unknown of its own), polished on the distances with each foot found globally (impl_ref.py); Kurve starts from its
# own algebraic guess: the sum of squared distances relatively, and each parameter's difference over its standard error.
from impl_ref import impl_polish
@gen("implFit", 1e-5, 0.3)
def _():
    from scipy import optimize
    circle = rng.random() < 0.5; n = int(rng.integers(12, 150)); xc, yc = float(rng.choice([0, 3, -40, 1000])), float(rng.choice([0, -2, 250]))
    a = float(lognum(-1, 2)); b = a if circle else a / float(rng.uniform(1.2, 5)); th = 0.0 if circle else float(rng.uniform(-89, 89)); sd = b * float(lognum(-3, -1.3))
    span = float(rng.uniform(0.4, 1)) * 2 * math.pi if circle else float(rng.uniform(0.75, 1)) * 2 * math.pi; t0 = float(rng.uniform(0, 2 * math.pi))
    T = math.radians(th); c, s = math.cos(T), math.sin(T); ph = rng.uniform(t0, t0 + span, n)
    X = [float(round(xc + a * math.cos(q) * c - b * math.sin(q) * s + float(rng.normal(0, sd)), 9)) for q in ph]
    Y = [float(round(yc + a * math.cos(q) * s + b * math.sin(q) * c + float(rng.normal(0, sd)), 9)) for q in ph]
    Xa, Ya = np.array(X), np.array(Y); m = 3 if circle else 5
    if circle: res = lambda q: np.concatenate([Xa - (q[0] + q[2] * np.cos(q[3:])), Ya - (q[1] + q[2] * np.sin(q[3:]))]); q0 = [xc, yc, a] + list(ph)
    else:
        def res(q):
            t = math.radians(q[4]); cc, ss = math.cos(t), math.sin(t); u, v = q[2] * np.cos(q[5:]), q[3] * np.sin(q[5:])
            return np.concatenate([Xa - (q[0] + u * cc - v * ss), Ya - (q[1] + u * ss + v * cc)])
        q0 = [xc, yc, a, b, th] + list(ph)
    r = optimize.least_squares(res, q0, method="lm", xtol=1e-15, ftol=1e-15, gtol=1e-15, max_nfev=200000, x_scale="jac")
    P, E, rss = impl_polish("circle" if circle else "ellipse", X, Y, [float(v) for v in r.x[:m]])
    P[2] = abs(P[2])
    if not circle:
        P[3] = abs(P[3])
        if P[2] < P[3]: P[2], P[3] = P[3], P[2]; E[2], E[3] = E[3], E[2]; P[4] += 90
        P[4] = ((P[4] + 90) % 180 + 180) % 180 - 90
    return [X, Y, "circle" if circle else "ellipse", {}], {"params": P, "errors": E, "ss": rss}
def impl_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "res" not in out or not out["res"]: return float("inf"), f"no fit: {str(out)[:120]}"
    R = out["res"]; ss = sum(d * d for d in R["dist"]); e1 = abs(ss - w["ss"]) / max(w["ss"], 1e-300)
    e2 = 0.0
    for j, (v, se) in enumerate(zip(w["params"], w["errors"])):
        d = abs(R["params"][j] - v)
        if j == 4: d = min(d, abs(d - 180))   # a turn of ±90° is one turn
        e2 = max(e2, d / max(se, 1e-12 * abs(v), 1e-300))
    return max(e1, e2), f"squared distances {e1:.2e}, parameters {e2:.2e} of an error"
POST["implFit"] = impl_post
# A point's distance to an ellipse against 40 digits (the nearest of 2000 places narrowed by findroot), the point near the curve, near the
# long axis inside, near the centre, far outside, the ellipse near a circle or very thin: relative to the distance, or to 1e-4 of the
# longer half axis for a point nearer the curve than that.
@gen("ellDist", 1e-11, 0.5)
def _():
    import mpmath as mpm
    kind = str(rng.choice(["near", "axis", "centre", "far", "round", "thin", "any"]))
    a = float(10 ** rng.uniform(-2, 3)); b = a / float({"round": 1 + 10 ** rng.uniform(-9, -3), "thin": 10 ** rng.uniform(2, 4)}.get(kind, 1 + 20 * rng.random() ** 2)); t = float(rng.uniform(0, 2 * math.pi))
    r = {"near": 1 + float(rng.choice([-1, 1])) * 10 ** float(rng.uniform(-9, -2)), "centre": 10 ** float(rng.uniform(-9, -2)), "far": 10 ** float(rng.uniform(0.5, 2))}.get(kind, float(rng.uniform(0, 2)))
    u, v = r * a * math.cos(t), r * b * math.sin(t)
    if kind == "axis": v *= 10 ** float(rng.uniform(-14, -6))
    g = np.linspace(0, 2 * math.pi, 2000, endpoint=False); k = int(np.argmin((u - a * np.cos(g)) ** 2 + (v - b * np.sin(g)) ** 2))
    with mpm.workdps(40):
        A, B, U, V = mpm.mpf(a), mpm.mpf(b), mpm.mpf(u), mpm.mpf(v); st = mpm.mpf(2 * math.pi / 2000)
        f = lambda q: (U - A * mpm.cos(q)) ** 2 + (V - B * mpm.sin(q)) ** 2
        df = lambda q: 2 * (U - A * mpm.cos(q)) * A * mpm.sin(q) - 2 * (V - B * mpm.sin(q)) * B * mpm.cos(q)
        best = min(f(mpm.mpf(q)) for q in g[[(k - 1) % 2000, k, (k + 1) % 2000]])
        for q0 in (g[(k - 1) % 2000], g[k], g[(k + 1) % 2000]):
            try: best = min(best, f(mpm.findroot(df, (mpm.mpf(q0) - st, mpm.mpf(q0) + st), solver="anderson")))
            except Exception: pass
        d = mpm.sqrt(best); d = float(-d if (U / A) ** 2 + (V / B) ** 2 < 1 else d)
    return [a, b, u, v], {"d": d, "a": a}
def elld_post(c, out):
    w = c["want"]
    if not isinstance(out, (int, float)): return float("inf"), f"no distance: {str(out)[:80]}"
    e = abs(out - w["d"]) / max(abs(w["d"]), 1e-4 * w["a"]); return e, f"distance {e:.2e}"
POST["ellDist"] = elld_post

# ---- Wave 5, signal processing (SIGNAL_SPEC): the FFT at random lengths (primes and odd sizes most of all, where Bluestein's chirp
# works), Welch's spectrum with random settings, and a random design's sections run forwards and backwards; each array judged by its
# worst error over the reference's largest |value| ----
from scipy import signal as _sig
def _vec_post(key=None, cplx=False):
    def post(c, out):
        w = c["want"]
        if isinstance(out, dict) and out.get("fail"): return float("inf"), f"refused: {out['fail']}"
        if cplx:
            if not isinstance(out, dict) or "re" not in out: return float("inf"), f"no transform: {str(out)[:80]}"
            big = max(math.hypot(a, b) for a, b in zip(w["re"], w["im"])) or 1.0
            e = max(math.hypot(val(a) - b, val(c2) - d) / big for a, b, c2, d in zip(out["re"], w["re"], out["im"], w["im"])); return e, f"transform {e:.2e}"
        g = out[key] if key else out; ww = w[key] if key else w
        if not isinstance(g, list) or len(g) != len(ww): return float("inf"), f"length {len(g) if isinstance(g, list) else '?'} against {len(ww)}"
        big = c.get("scale") or max(abs(v) for v in ww) or 1.0; e = max(abs(val(a) - b) / big for a, b in zip(g, ww)); return e, f"values {e:.2e}"
    return post
@gen("fftC", 1e-13, 0.5)
def _():
    n = int(edge([1, 2, 3, 97, 1009, 4096, 4099, 65537], lambda: int(rng.integers(1, 6000))))
    re_ = rng.normal(0, 1, n) * 10 ** rng.uniform(-3, 3, n); im_ = rng.normal(0, 1, n) * 10 ** rng.uniform(-3, 3, n) if rng.random() < 0.6 else np.zeros(n)
    inv = bool(rng.random() < 0.3); X = (np.fft.ifft if inv else np.fft.fft)(re_ + 1j * im_)
    return [re_.tolist(), im_.tolist(), n, inv], {"re": X.real.tolist(), "im": X.imag.tolist()}
POST["fftC"] = _vec_post(cplx=True)
@gen("welch", 1e-12, 0.3)
def _():
    n = int(rng.integers(8, 4000)); y = rng.normal(0, float(lognum(-3, 3)), n) + float(rng.uniform(-5, 5)); fs = float(lognum(-2, 4))
    win = str(rng.choice(["hann", "hamming", "boxcar", "blackman", "flattop", "bartlett"])); nseg = int(rng.integers(4, max(5, min(n, 600))))
    over = int(rng.integers(0, nseg)); det = str(rng.choice(["constant", "linear", "none"])); sc = str(rng.choice(["density", "spectrum"])); avg = str(rng.choice(["mean", "median"]))
    f, P = _sig.welch(y, fs, window=win, nperseg=nseg, noverlap=over, detrend=False if det == "none" else det, scaling=sc, average=avg)
    # SciPy takes a straight line off by LAPACK's least squares, which leaves rounding of the level beside a spread maybe a thousand
    # times smaller; against 40 digits (18.11) Kurve's line was right to 4e-16 of the largest value, SciPy's to 2e-12. A mean taken off
    # (NumPy's pairwise sum) leaves the same kind of rounding, smaller. So a detrended case is judged on the scale of the level over
    # the spread.
    lvl = max(1.0, float(np.max(np.abs(y)) / np.std(y))) if det != "none" else 1.0
    return [y.tolist(), fs, {"win": win, "nseg": nseg, "over": over, "detrend": det, "scaling": sc, "avg": avg}], {"p": P.tolist(), "lvl": lvl}
POST["welch"] = lambda c, out: (lambda r: (r[0] / c["want"]["lvl"], r[1]))(_vec_post("p")(c, out))
@gen("sosfiltfilt", 1e-12, 0.3)
def _():
    kind = str(rng.choice(["butter", "cheby1", "cheby2", "ellip", "bessel"])); band = str(rng.choice(["lowpass", "highpass", "bandpass", "bandstop"]))
    N = int(rng.integers(1, 9)); a, b = sorted(rng.uniform(0.02, 0.95, 2)); Wn = float(a) if band in ("lowpass", "highpass") else (float(a), float(max(b, a + 0.02)))
    sos = _sig.iirfilter(N, Wn, rp=float(rng.uniform(0.1, 3)), rs=float(rng.uniform(20, 80)), btype=band, ftype=kind, output="sos")
    n = int(rng.integers(3 * (2 * len(sos) + 1) + 2, 3000)); x = np.cumsum(rng.normal(0, 1, n)) + rng.normal(0, 1, n)
    return [sos.tolist(), x.tolist()], _sig.sosfiltfilt(sos, x).tolist()
# A section with poles near the unit circle rings, and carries every rounding for about 1/(1 − |p|) points: an elliptic band-stop with
# poles at 0.9945 lost 5.8e-12 of the largest |x| in Kurve and in SciPy alike against 40 digits (18.11). So the error is judged on
# the scale of max|x| over (1 − the largest |p|).
def _sos_scale(c):
    _, p, _ = _sig.sos2zpk(np.array(c["args"][0])); return max(abs(v) for v in c["args"][1]) / max(1e-6, 1 - float(np.max(np.abs(p))))
POST["sosfiltfilt"] = lambda c, out: _vec_post()(dict(c, scale=_sos_scale(c)), out)

# ---- Wave 5, 5.3 to 5.8: correlation at random lengths and normalisations, the interpolants between random points, LOWESS against
# statsmodels, Simpson's rule on uneven X, and a wavelet decomposition in every family and mode ----
from scipy import interpolate as _ipz, integrate as _intg
@gen("correlate", 1e-13, 0.3)
def _():
    na = int(rng.integers(1, 600)); a = (rng.normal(0, 1, na) * float(lognum(-3, 3)) + float(rng.uniform(-10, 10))).tolist()
    b = None if rng.random() < 0.4 else (rng.normal(0, 1, int(rng.integers(1, 600))) * float(lognum(-3, 3))).tolist()
    norm = str(rng.choice(["none", "biased", "unbiased", "coeff"])); dm = bool(rng.random() < 0.7); ml = None if rng.random() < 0.5 else int(rng.integers(0, 700))
    A = np.array(a); B = np.array(b if b is not None else a)
    # the mean as math.fsum gives it (correctly rounded), not NumPy's pairwise one, whose rounding of a level far above the spread
    # (values near −5.29 that differ by 0.01) would be a difference of the reference's own
    if dm: A = A - math.fsum(A) / len(A); B = B - math.fsum(B) / len(B)
    if norm == "coeff" and (not np.any(A) or not np.any(B)): raise ValueError("a zero column")
    c = np.correlate(A, B, "full"); k = np.arange(-(len(B) - 1), len(A))
    if norm == "biased": c = c / max(len(A), len(B))
    elif norm == "unbiased": c = c / np.array([max(1, min(len(B), len(A) - kk) - max(0, -kk)) for kk in k])
    elif norm == "coeff": c = c / math.sqrt(float(np.sum(A * A)) * float(np.sum(B * B)))
    keep = np.abs(k) <= (ml if ml is not None else 10 ** 9)
    # a sum of products is judged on the scale of the products' sizes (Σ|a||b| at the largest), not of a result that may cancel to 0
    sc = float(np.max(np.correlate(np.abs(A), np.abs(B), "full")))
    if norm == "biased": sc /= max(len(A), len(B))
    elif norm == "unbiased": sc = float(np.max(np.correlate(np.abs(A), np.abs(B), "full") / np.array([max(1, min(len(B), len(A) - kk) - max(0, -kk)) for kk in np.arange(-(len(B) - 1), len(A))])))
    elif norm == "coeff": sc /= math.sqrt(float(np.sum(A * A)) * float(np.sum(B * B)))
    return [a, b, {"norm": norm, "demean": dm, "maxlag": ml}], {"k": k[keep].tolist(), "c": c[keep].tolist(), "sc": sc}
def corr_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "c" not in out: return float("inf"), f"no correlation: {str(out)[:80]}"
    if list(map(int, out["k"])) != w["k"]: return float("inf"), "lags differ"
    e = max([abs(val(a) - b) / (w["sc"] or 1.0) for a, b in zip(out["c"], w["c"])] or [0.0]); return e, f"values {e:.2e}"
POST["correlate"] = corr_post
@gen("interp1", 1e-12, 0.4)
def _():
    m = str(rng.choice(["linear", "notaknot", "natural", "akima", "makima", "pchip"])); n = int(edge([2, 3, 4, 5], lambda: int(rng.integers(2, 400))))
    x = np.cumsum(10 ** rng.uniform(-1, 1, n)) * float(lognum(-3, 3)) + float(rng.uniform(-1e3, 1e3)); y = rng.normal(0, 1, n) * float(lognum(-3, 3))
    F = {"linear": lambda: _ipz.interp1d(x, y, kind="linear"), "notaknot": lambda: _ipz.CubicSpline(x, y, bc_type="not-a-knot"), "natural": lambda: _ipz.CubicSpline(x, y, bc_type="natural"),
         "akima": lambda: _ipz.Akima1DInterpolator(x, y, method="akima"), "makima": lambda: _ipz.Akima1DInterpolator(x, y, method="makima"), "pchip": lambda: _ipz.PchipInterpolator(x, y)}[m]()
    xq = np.sort(rng.uniform(x[0], x[-1], int(rng.integers(1, 300))))
    return [x.tolist(), y.tolist(), xq.tolist(), {"method": m, "ext": "none"}], {"y": F(xq).tolist(), "sc": float(np.max(np.abs(y))) or 1.0}
POST["interp1"] = lambda c, out: _vec_post("y")(dict(c, scale=c["want"]["sc"]), out)
# 1e-11: the robust rounds weight each point by its residual over six times the residuals' median, and on a window of a few points
# that median is a small difference of nearly equal numbers. Seed 1 (19.11), six neighbours and one robust round: Kurve 4.5e-16 of
# max|y| from 40 digits without the round, 1.3e-12 with it; statsmodels 1.8e-9.
# (a generator of its own name, so this tolerance is the fuzzer's and targets.json's 1e-12 still holds the fixtures)
@gen("lowessFz", 1e-11, 0.3)
def _():
    import statsmodels.api as _smz
    n = int(rng.integers(3, 800)); x = np.sort(rng.uniform(0, 1, n)) * float(lognum(-2, 3)) + float(rng.uniform(-100, 100))
    y = np.sin(np.linspace(0, float(rng.uniform(0, 12)), n)) * float(lognum(-2, 2)) + rng.normal(0, 0.3, n) + (rng.random(n) < 0.05) * 5
    frac = float(rng.uniform(0.02, 1)); it = int(rng.integers(0, 5)); delta = 0.0 if rng.random() < 0.5 else float(rng.uniform(0, 0.05)) * float(x[-1] - x[0])
    fit = _smz.nonparametric.lowess(y, x, frac=frac, it=it, delta=delta, return_sorted=False)
    # statsmodels centres X on a weighted mean of values that may lie far from 0 against their span, and carries |x|·ε of rounding into
    # each slope: against 40 digits (18.11, X near 45 over a span of 0.014) it was 4e-11 off where Kurve, which works in each point's
    # own offsets, was 2.4e-15. So a case is judged on max|y| times max|x| over X's span.
    sc = (float(np.max(np.abs(y))) or 1.0) * max(1.0, float(np.max(np.abs(x))) / float(x[-1] - x[0]))
    return [x.tolist(), y.tolist(), {"frac": frac, "it": it, "delta": delta}], {"y": fit.tolist(), "sc": sc}, "lowessY"
# Emitters of a scan (OBJECTIVE_SPEC O.4): one or two in a window, of a random size, lean, brightness and pattern, against SciPy's fit from
# the same definitions (tools/ref/emitter_fixtures.py), each value against its standard error.
@gen("spotCut", 1e-3, 0.05)
def _():
    import emitter_fixtures as EFX
    EFX.rng = rng; d = float(lognum(-2, 2)); nx, ny = int(rng.integers(16, 30)), int(rng.integers(16, 30)); w = float(rng.uniform(2.4, 5)) * d; ky = float(rng.uniform(0.7, 1.4))
    pat = str(rng.choice(["peak", "airy", "conf:1.3157895:1"])); deep = "y" if pat[0] == "c" and rng.random() < 0.3 else None; noise = "scatter" if rng.random() < 0.25 else "counts"; bg = float(lognum(0.3, 2)); x0, y0 = float(rng.uniform(-50, 50)) * d, float(rng.uniform(-50, 50)) * d
    S = [dict(x=x0 + d * (nx / 2 + float(rng.uniform(-2, 2))), y=y0 + d * (ny / 2 + float(rng.uniform(-2, 2))), A=max(100.0, 12 * bg ** 0.5) * float(lognum(0, 1.5)), wx=w * float(rng.uniform(0.9, 1.1)), wy=w / ky * float(rng.uniform(0.9, 1.1)), rho=float(rng.uniform(-0.3, 0.3)))]
    if rng.random() < 0.4: a = float(rng.uniform(0, 2 * math.pi)); S.append(dict(S[0], x=S[0]["x"] + 1.6 * w * math.cos(a), y=S[0]["y"] + 1.6 * w / ky * math.sin(a), A=S[0]["A"] * float(rng.uniform(0.6, 1))))
    zax = "y" if deep or rng.random() < 0.2 else None
    if zax:
        for s in S: s["as"] = float(rng.uniform(-0.3, 0.3))
    m = EFX.scan(nx, ny, d, d, bg, S, pat, deep=deep, x0=x0, y0=y0, zax=zax); X, Y = np.array(m["xs"]), np.array(m["ys"]); at = lambda s: dict(c=int(np.argmin(np.abs(X - s["x"]))), r=int(np.argmin(np.abs(Y - s["y"]))))
    o = dict(shape="cut", split=False, pat=pat, noise=noise, w0=w, ky=ky, seeds=[at(s) for s in S], **({"deep": deep} if deep else {}), **({"zax": zax} if zax else {}))
    return [m, o], EFX.fit(m, o), "spotFit"
def spot_post(c, out):
    if not isinstance(out, dict) or not out.get("spots"): return float("inf"), f"no fit: {str(out)[:80]}"
    e, at = 0.0, ""
    for w in c["want"]:
        s = min(out["spots"], key=lambda q: math.hypot((q.get("x") or 1e99) - w["x"], (q.get("y") or 1e99) - w["y"]))
        for k in ("x", "y", "wx", "wy", "rho", "A", "B", "w1", "w2"):
            if s.get(k) is None or s.get("s" + k) is None: return float("inf"), f"{k} missing"
            for q in (abs(s[k] - w[k]) / w["s" + k], abs(s["s" + k] / w["s" + k] - 1)):
                if q > e: e, at = q, k
        if w.get("sas") is not None and w["sas"] < 0.45 and abs(w["as"]) < 0.9:   # the asymmetry, where it can be told
            if s.get("as") is None: return float("inf"), "no asymmetry"
            for q in (abs(s["as"] - w["as"]) / w["sas"], abs(s["sas"] / w["sas"] - 1)):
                if q > e: e, at = q, "as"
    return e, f"{at} {e:.2e} of its error"
POST["spotCut"] = spot_post
# Spots of a size (FIJI_SPEC F.8a): random scans, cells of either shape and direction, empty cells, dark spots, against tools/ref/detect_fixtures.py: every spot's
# place and height against its standard error, and the errors.
@gen("detectSpots", 2e-4, 0.1)
def _():
    import detect_fixtures as DFX
    d0 = float(lognum(-2, 2)); dx, dy = d0 * (-1 if rng.random() < 0.3 else 1), d0 * float(rng.uniform(0.7, 1.4)); nx, ny = int(rng.integers(12, 34)), int(rng.integers(12, 34)); noise = str(rng.choice(["counts", "rate", "scatter"])); t = 0.01 if noise == "rate" else 1.0
    w = float(rng.uniform(2.6, 6)) * d0; bg = float(lognum(0.5, 3)) / t; x0, y0 = float(rng.uniform(-50, 50)) * d0, float(rng.uniform(-50, 50)) * d0; dark = rng.random() < 0.2
    S = [dict(x=x0 + dx * float(rng.uniform(0, nx - 1)), y=y0 + dy * float(rng.uniform(0, ny - 1)), A=(30 * bg ** 0.5 if noise == "counts" else 0.5 * bg) * float(lognum(0, 1)), w=w * float(rng.uniform(0.7, 1.4))) for _ in range(int(rng.integers(1, 7)))]
    if dark: S = [dict(s, A=min(s["A"], 0.6 * bg)) for s in S]
    m = DFX.scene(rng, nx, ny, dx, dy, S, bg, (float(rng.uniform(-0.5, 0.5)) * bg / (nx * d0), 0.0), noise=noise, x0=x0, y0=y0, t=t, holes=int(rng.integers(0, 12)) if rng.random() < 0.4 else 0, dark=dark)
    if noise != "scatter": m["z"] = [None if v is None else max(v, 0.0) for v in m["z"]]
    o = dict(d=w * 1.2 * float(rng.uniform(0.8, 1.3)), noise=noise, t=t, snr=float(rng.uniform(3, 8)), dark=bool(dark)); return [m, o], DFX.detect(m, o), "detectSpots"
def detect_post(c, out):
    if not isinstance(out, dict) or out.get("spots") is None: return float("inf"), f"no answer: {str(out)[:90]}"
    W, G = c["want"], out["spots"]; e, at = 0.0, ""
    # a place at the very limit (its height a rounding from what is asked, or two at half a diameter) may fall either way
    if len(W) != len(G): return float("inf"), f"{len(G)} spots against {len(W)}"
    for w in W:
        s = min(G, key=lambda q: math.hypot(q["x"] - w["x"], q["y"] - w["y"]))
        for k in ("x", "y", "h"):
            if w["s" + k] is None: continue
            if s.get("s" + k) is None: return float("inf"), f"{k} without its error"
            for q in (abs(s[k] - w[k]) / w["s" + k], abs(s["s" + k] / w["s" + k] - 1)):
                if q > e: e, at = q, k
    return e, f"{at} {e:.2e} of its error"
POST["detectSpots"] = detect_post
# The filters of a stack in three dimensions (FIJI_SPEC F.12), against tools/ref/ij_stack3d.py, ImageJ's code written again: every cell, exactly.
@gen("ijFilter3D", 0, 0.15)
def _():
    import ij_stack3d as S3
    D, H, W = int(rng.integers(1, 7)), int(rng.integers(1, 9)), int(rng.integers(1, 9)); op = str(rng.choice(["median", "mean", "min", "max", "var", "gauss"])); V = (rng.normal(0, 1, (D, H, W)) * float(lognum(-3, 5)) + float(rng.uniform(-100, 100))).astype(np.float32)
    if rng.random() < 0.3: V = np.round(V).astype(np.float32)
    r = [float(rng.choice([0, 0.5, 1, 1.5, 2, 2.5, 3])) for _ in range(3)]
    if not any(r): r[int(rng.integers(0, 3))] = 1.0
    out = S3.gauss(V, r) if op == "gauss" else S3.rank(V, op, r)
    return [[[float(v) for v in s.ravel()] for s in V], W, H, dict(op=op, rx=r[0], ry=r[1], rz=r[2])], [[float(v) for v in s.ravel()] for s in out], "ijFilter3D"
def f3_post(c, out):
    if not isinstance(out, dict) or "out" not in out: return float("inf"), f"no answer: {str(out)[:90]}"
    a, b = np.array([[val(v) for v in s] for s in out["out"]]), np.array(c["want"])
    return (float(np.abs(a - b).max()), f"{c['args'][3]['op']} {int((a != b).sum())} cells differ") if a.shape == b.shape else (float("inf"), f"{a.shape} against {b.shape}")
POST["ijFilter3D"] = f3_post
# ImageJ's Custom Filter and Edit's Invert, Fill, Clear and Clear Outside (FIJI_SPEC F.14), against the port of tools/ref/ij_edit.py: images and filters of
# any size and shape, empty cells in either, a filter over 255 or as it is; selections at random on axes of any step and direction; every cell the same.
def cells_post(c, out):
    if not isinstance(out, dict) or "z" not in out: return float("inf"), f"no answer: {str(out)[:90]}"
    a = [None if v is None else float(np.float32(val(v))) for v in out["z"]]; b = [None if v is None else float(np.float32(v)) for v in c["want"]]; n = sum(x != y for x, y in zip(a, b)) + abs(len(a) - len(b))
    return n, f"{n} cells differ"
@gen("ijCustomFilter", 0, 0.1)
def _():
    import ij_edit as ED
    nx, ny, kx, ky = int(rng.integers(2, 15)), int(rng.integers(2, 15)), int(rng.choice([8, 16, 32, int(rng.integers(2, 40))])), int(rng.choice([8, 16, 32, int(rng.integers(2, 40))]))
    z = [float(v) for v in np.round(rng.normal(0, 1, nx * ny) * float(lognum(-2, 4)) + float(rng.uniform(-50, 500)), 4)]; by = bool(rng.random() < 0.5)
    k = [float(v) for v in (rng.integers(0, 256, kx * ky) if by else rng.normal(0.5, 0.6, kx * ky))]
    if rng.random() < 0.3: z[int(rng.integers(0, nx * ny))] = None
    if rng.random() < 0.3: k[int(rng.integers(0, kx * ky))] = None
    want, _N = ED.custom(z, nx, ny, k, kx, ky, by); m = lambda q, a, b: dict(nx=a, ny=b, xs=list(range(a)), ys=list(range(b)), z=q)
    return [m(z, nx, ny), m(k, kx, ky), dict(bytes=by)], [None if math.isnan(float(v)) else float(v) for v in want], "ijCustomFilter"
POST["ijCustomFilter"] = cells_post
@gen("ijEdit", 0, 0.3)
def _():
    import ij_edit as ED
    nx, ny = int(rng.integers(2, 16)), int(rng.integers(2, 16)); st = [float(rng.choice([0.25, 0.5, 1, 2, 0.1])) for _ in range(2)]; o = [float(rng.integers(-20, 20)) for _ in range(2)]
    xs, ys = [o[0] + st[0] * i for i in range(nx)], [o[1] + st[1] * j for j in range(ny)]; kind = str(rng.choice(["rect", "oval", "poly", "all"])); op = str(rng.choice(["invert", "fill", "clear", "outside"]))
    if kind == "all" and op != "invert": kind = "rect"
    z = [float(v) for v in rng.normal(0, 1, nx * ny) * float(lognum(-3, 6))]
    for _k in range(int(rng.integers(0, 4))): z[int(rng.integers(0, nx * ny))] = None
    if all(v is None for v in z): z[0] = 1.0
    a, b = sorted(int(v) for v in rng.integers(0, nx, 2)); c, d = sorted(int(v) for v in rng.integers(0, ny, 2)); reg = dict(kind=kind)
    if kind in ("rect", "oval"): reg.update(x0=xs[a], x1=xs[b], y0=ys[c], y1=ys[d])
    if kind == "poly": reg["pts"] = [[float(rng.uniform(xs[0] - st[0], xs[-1] + st[0])), float(rng.uniform(ys[0] - st[1], ys[-1] + st[1]))] for _k in range(int(rng.integers(3, 8)))]
    if kind == "poly":                                             # a polygon between the cells' centres is refused in words, by Kurve alone
        try: ok = any(any(r) for r in ED.RD.roi_of(reg, ED.geom(xs, ys)[0], nx, ny)[4])
        except Exception: ok = False
        if not ok: reg = dict(kind="rect", x0=xs[a], x1=xs[b], y0=ys[c], y1=ys[d])
    if rng.random() < 0.3: xs = xs[::-1]
    if rng.random() < 0.3: ys = ys[::-1]
    p = dict(op=op, reg=reg)
    if op == "invert" and rng.random() < 0.5: p["lo"], p["hi"] = sorted(float(v) for v in rng.normal(0, 10, 2))
    if op != "invert": p["value"] = None if rng.random() < 0.5 else float(rng.normal(0, 10))
    return [dict(nx=nx, ny=ny, xs=xs, ys=ys, z=z), p], ED.edit(z, xs, ys, p), "ijEdit"
POST["ijEdit"] = cells_post
# A local threshold (FIJI_SPEC F.8c), against tools/ref/local_fixtures.py: every rule with its settings at random on scans of counts, rates or real numbers, cells of either
# shape and direction, empty ones, flat parts: the levels against the scan's range, the mask cell by cell, its areas.
@gen("localThreshold", 1e-11, 0.25)
def _():
    import local_fixtures as LFX
    d0 = float(lognum(-2, 2)); dx, dy = d0 * (-1 if rng.random() < 0.3 else 1), d0 * float(rng.uniform(0.6, 1.6)); nx, ny = int(rng.integers(5, 24)), int(rng.integers(5, 24)); kind = str(rng.choice(["counts", "rate", "real"])); t = 0.01 if kind == "rate" else 1.0; bg = float(lognum(0, 3)) / t
    S = [dict(x=dx * float(rng.uniform(0, nx - 1)), y=dy * float(rng.uniform(0, ny - 1)), A=bg * float(lognum(-1, 1.5)), w=d0 * float(rng.uniform(2, 6))) for _ in range(int(rng.integers(0, 5)))]
    m = LFX.scene(rng, nx, ny, dx, dy, S, bg, bg * float(rng.uniform(0, 3)), t=t, holes=int(rng.integers(0, 10)) if rng.random() < 0.4 else 0, whole=kind != "real")
    if rng.random() < 0.15: c = m["z"][0] or 0.0; m["z"] = [c if i % nx < nx // 2 and v is not None else v for i, v in enumerate(m["z"])]
    o = dict(rule=str(rng.choice(LFX.RULES)), dark=bool(rng.random() < 0.3), min=int(rng.integers(1, 5)))
    if rng.random() < 0.3: o["rc"] = float(rng.integers(1, 9)) if rng.random() < 0.5 else float(rng.uniform(1, 9))
    else: o["r"] = float(rng.uniform(1.7, 9)) * d0
    if rng.random() < 0.4: o["k"] = float(rng.uniform(0, 1))
    if rng.random() < 0.3: o["R"] = float(rng.uniform(0.1, 1))
    if rng.random() < 0.4: o["con"] = float(rng.uniform(0, 0.6))
    if rng.random() < 0.7:
        if kind != "real" and rng.random() < 0.7: o.update(by=float(rng.integers(1, 5)), byn=True, noise=kind, t=t)
        elif nx > 4 and rng.random() < 0.5: o.update(by=float(rng.uniform(0.5, 4)), byn=True, noise="scatter")
        else: o["by"] = bg * float(rng.uniform(0, 1))
    # a scan with no scatter to tell its noise from is asked for nothing past the level
    if o.get("noise") == "scatter" and (len([v for v in m["z"] if v is not None]) < 30 or min(nx, ny) < 6 or not LFX.scatters(m)): o.pop("by")
    return [m, o], LFX.threshold(m, o), "localThreshold"
def local_post(c, out):
    if not isinstance(out, dict) or out.get("T") is None: return float("inf"), f"no answer: {str(out)[:90]}"
    w, e = c["want"], 0.0
    for a, b in zip(w["T"], out["T"]):
        if a is None or isinstance(a, str) or isinstance(b, str) or b is None:
            if (a if a is not None else "NaN") != (b if b is not None else "NaN"): return float("inf"), f"level {b} against {a}"
            continue
        e = max(e, abs(a - b) / (w["rg"] or 1))
    n = sum(p != q for p, q in zip(w["mask"], out["mask"]))
    if n or out["areas"] != w["areas"] or out["small"] != w["small"]: return float("inf"), f"{n} cells of the mask, {out['areas']} areas against {w['areas']}"
    return e, f"levels {e:.2e} of the range"
POST["localThreshold"] = local_post
# Two scans of the same cells (FIJI_SPEC F.8d), against tools/ref/coloc_fixtures.py: counts, rates or real numbers, cells of either shape and direction, empty ones, regions,
# the three ways to say what is bright, spots shared or not, B moved.
@gen("colocFit", 1e-9, 0.12)
def _():
    import coloc_fixtures as CLX
    d0 = float(lognum(-2, 2)); dx, dy = d0 * (-1 if rng.random() < 0.3 else 1), d0 * float(rng.uniform(0.7, 1.4)); nx, ny = int(rng.integers(12, 24)), int(rng.integers(12, 24)); kind = str(rng.choice(["counts", "rate", "real"])); t = (0.01, 0.03) if kind == "rate" else (1.0, 1.0); bg = float(lognum(0.5, 2)) / t[0]
    S = []
    for _ in range(int(rng.integers(1, 7))):
        a = bg * float(lognum(0.3, 1.3)); q = rng.random(); S.append(dict(x=dx * float(rng.uniform(0, nx - 1)), y=dy * float(rng.uniform(0, ny - 1)), A=a if q < 0.8 else 0, B=a * float(rng.uniform(0.3, 2)) if q > 0.3 else 0, w=d0 * float(rng.uniform(2.2, 4))))
    M = CLX.pair(rng, nx, ny, dx, dy, S, bg, glow=(bg * float(rng.uniform(0, 3)), bg * float(rng.uniform(0, 3))), t=t, holes=tuple(int(rng.integers(0, 9)) for _ in "AB") if rng.random() < 0.4 else (0, 0), whole=kind != "real")
    if rng.random() < 0.3: M[1]["w2"] = float(rng.uniform(0.25, 1))
    o = dict(by=float(rng.integers(1, 6)), R=20); lev = rng.random()
    if rng.random() < 0.25: o["dc"] = float(rng.uniform(2, 5))
    else: o["d"] = d0 * float(rng.uniform(2, 5)) * (1.4 if dy > d0 else 1)
    if lev < 0.25: o["lev"] = "costes"
    elif lev < 0.5: o.update(lev="typed", la=bg * float(rng.uniform(1, 4)), lb=bg * float(rng.uniform(1, 4)))
    if rng.random() < 0.35: f = lambda n, d: sorted((float(rng.uniform(-0.4, 0.3 * n)), float(rng.uniform(0.7 * n, n))), key=lambda v: v * d); (a, b), (c, e) = f(nx, 1), f(ny, 1); o["region"] = dict(kind="rect", x0=a * dx, x1=b * dx, y0=c * dy, y1=e * dy)
    w = CLX.coloc(M[0], M[1], o) if o.get("lev") != "costes" or CLX.costes(*[np.array([p[i] for p in zip(M[0]["z"], M[1]["z"]) if None not in p]) for i in (0, 1)]) else None
    return ([M[0], M[1], o], w, "colocFit") if w else None
def coloc_post(c, out):
    if not isinstance(out, dict) or out.get("fail") or out.get("c2") is None: return float("inf"), f"no answer: {str(out)[:90]}"
    w = c["want"]; e, at = 0.0, ""
    def tell(k, g, v, n=1.0):
        nonlocal e, at
        q = 0.0 if g is None and v is None else float("inf") if g is None or v is None else abs(g - v) / n
        if q > e: e, at = q, k
    for k in ("n", "na", "nb", "nab"): tell(k, out[k], w[k], 1e-9)
    for k in ("r", "m1", "m2"): tell(k, out[k], w[k], max(1.0, abs(w[k] or 0)))
    for i in range(3):
        tell(f"error {i}", out["se"][i], w["se"][i], max(w["se"][i] or 1, 1e-3)); g, v = (out["chance"] or [None] * 3)[i], w["chance"][i]
        if g is None or v is None: tell(f"chance {i}", None if g is None else 1, None if v is None else 1); continue
        tell(f"shifts {i}", g["n"], v["n"], 1e-9); tell(f"chance {i}", g["mean"], v["mean"], max(1.0, abs(v["mean"]))); tell(f"spread {i}", g["sd"], v["sd"], max(1.0, v["sd"])); tell(f"reached {i}", g["ge"], v["ge"], 1e-9)
    if w["best"]: tell("best r", out["best"]["r"], w["best"]["r"], max(1.0, abs(w["best"]["r"])))
    for k, v in w["c2"].items(): tell("c2 " + k, out["c2"].get(k), v, max(1.0, abs(v or 0)))
    return e, at
POST["colocFit"] = coloc_post
# The same spots from scan to scan (FIJI_SPEC F.8b), against tools/ref/follow_fixtures.py: links against scipy's linear_sum_assignment on Jaqaman's whole matrix, the
# drift against lstsq on the design written out, scans of random grids laid on each other with every shift tried one by one, a scan moved.
@gen("linkSpots", 0)
def _():
    import follow_fixtures as FFX
    n, m, r = int(rng.integers(2, 8)), int(rng.integers(1, 30)), float(rng.uniform(0.1, 0.8)); gap = int(rng.integers(0, 4)); P = rng.uniform(0, 4, (m, 2)); F = [[[float(a), float(b)] for a, b in P + rng.normal(0, 0.3 * r, P.shape) if rng.random() > 0.25] for _ in range(n)]
    return [[[dict(x=a, y=b) for a, b in f] for f in F], dict(r=r, gap=gap)], FFX.link(F, r, gap), "linkSpots"
def link_post(c, out):
    if not isinstance(out, list): return float("inf"), f"no answer: {str(out)[:90]}"
    k = lambda T: sorted(json.dumps(t) for t in T); return (0.0, "") if k(out) == k(c["want"]) else (1.0, f"{len(out)} tracks against {len(c['want'])}, not the same")
POST["linkSpots"] = link_post
@gen("driftFit", 1e-7)
def _():
    import follow_fixtures as FFX
    while True:
        n, m = int(rng.integers(2, 9)), int(rng.integers(1, 25)); own = float(rng.choice([0, lognum(-3, -1)])); P = rng.uniform(0, 10, (m, 2)) + float(rng.choice([0, 1e3])); D = np.cumsum(rng.normal(0, 0.4, (n, 2)), 0); miss = float(rng.uniform(0, 0.4)); Q = []
        for k in range(n):
            for i in range(m):
                if rng.random() < miss: continue
                e = 10 ** rng.uniform(-3, -1, 2); x = P[i] + D[k] + rng.normal(0, 1, 2) * np.hypot(e, own); Q.append(dict(t=i, k=k, x=float(x[0]), y=float(x[1]), sx=float(e[0]), sy=float(e[1])))
        cnt = {}
        for q in Q: cnt[q["t"]] = cnt.get(q["t"], 0) + 1
        Q = [q for q in Q if cnt[q["t"]] > 1]; ref = int(rng.integers(0, n)); reach = {ref}   # every scan joined to the reference by some spot
        for _ in range(n): reach |= {q["k"] for q in Q if any(p["t"] == q["t"] and p["k"] in reach for p in Q)}
        if Q and len(reach) == n: return [Q, n, ref], dict(FFX.drift(Q, n, ref), ref=ref), "driftFit"
def drift_post(c, out):
    if not isinstance(out, dict) or not out.get("D"): return float("inf"), f"no answer: {str(out)[:90]}"
    w = c["want"]; e = max(abs(out["tau"] - w["tau"]) / max(w["tau"], 1e-4), abs(out["chi2"] - w["chi2"]) / max(w["chi2"], 1), abs(out["dof"] - w["dof"])); at = "the scatter"
    for k, v in enumerate(w["D"]):
        if k == w["ref"]: continue
        g = out["D"][k]
        for q in (abs(g["x"] - v[0]) / v[2], abs(g["y"] - v[1]) / v[3], abs(g["sx"] / v[2] - 1), abs(g["sy"] / v[3] - 1)):
            if q > e: e, at = q, f"scan {k}"
    return e, f"{at} {e:.2e}"
POST["driftFit"] = drift_post
@gen("layScans", 1e-6, 0.05)
def _():
    import follow_fixtures as FFX
    d0 = float(rng.uniform(0.07, 0.13)); gr = [dict(nx=int(rng.integers(34, 48)), ny=int(rng.integers(34, 48)), dx=d0, dy=d0, x0=float(rng.uniform(-9, 9)), y0=float(rng.uniform(-9, 9)))]
    if rng.random() < 0.6: g = gr[0]; h = d0 * float(rng.uniform(0.6, 1.2)); L = min(g["nx"], g["ny"]) * d0; gr.append(dict(nx=int(L / h), ny=int(L / h), dx=-h, dy=h, x0=g["x0"] + L, y0=g["y0"] - 0.1, holes=int(rng.integers(0, 12))))
    Ms, D = FFX.series(rng, 2 if rng.random() < 0.6 else 3, int(rng.integers(5, 10)), gr, bg=float(rng.uniform(5, 40)), drift_=0.4); d = 0.35 * float(rng.uniform(1.05, 1.5)); return [Ms, dict(d=d)], FFX.lay(Ms, d), "layScans"
def lay_post(c, out):
    w = c["want"]
    if any(p["z"] < 1.5 * p["z2"] or math.hypot(p["x"] - w["D"][p["b"]][0] + w["D"][p["a"]][0], p["y"] - w["D"][p["b"]][1] + w["D"][p["a"]][1]) > c["args"][1]["d"] / 2 for p in w["P"]): return 0.0, ""   # not told apart by the images alone: Kurve has more to go by
    if not isinstance(out, dict) or out.get("fail") or len(out["P"]) != len(w["P"]): return float("inf"), f"{out.get('fail') if isinstance(out, dict) else out} {len(out.get('P', []))} pairs"
    e = max(max(abs(g["dx"] - v[0]) / out["hx"], abs(g["dy"] - v[1]) / out["hy"]) if g else float("inf") for g, v in zip(out["D"], w["D"])); return e, f"{e:.2e} of a cell"
POST["layScans"] = lay_post
@gen("scanMoved", 1e-10, 0.3)
def _():
    import follow_fixtures as FFX, detect_fixtures as DFX
    nx, ny = int(rng.integers(2, 20)), int(rng.integers(2, 20)); m = DFX.scene(rng, nx, ny, float(rng.choice([-1, 1])) * 0.1, 0.13, [dict(x=0.5, y=0.5, A=100, w=0.4)], 30, holes=int(rng.integers(0, 3))); X = [float(q) for q in np.sort(rng.uniform(-0.3, 2.2, 9))]; Y = [float(q) for q in np.sort(rng.uniform(-0.3, 2.8, 8))]; how = str(rng.choice(["bilinear", "bicubic", "none"])); a, b = float(rng.uniform(-0.5, 0.5)), float(rng.uniform(-0.5, 0.5))
    if m["xs"][0] > m["xs"][-1]: X = [-q for q in X]
    return [m, a, b, X, Y, how], FFX.moved(m, a, b, X, Y, how), "scanMoved"
def moved_post(c, out):
    if not isinstance(out, list): return float("inf"), f"no answer: {str(out)[:90]}"
    e = 0.0
    for g, w in zip(out, c["want"]): e = max(e, float("inf") if (g is None) != (w is None) else 0.0 if w is None else abs(g - w) / 100)
    return e, f"{e:.2e}"
POST["scanMoved"] = moved_post
# Emitters averaged (OBJECTIVE_SPEC O.4): 1 to 9 of random size, brightness and place, against the same surface solved with SciPy's B-splines
# (tools/ref/average_fixtures.py), each profile's values, its errors and widths where cells lie.
@gen("emitterMean", 1e-7, 0.02)
def _():
    import average_fixtures as AFX
    AFX.E.rng = rng; n = int(rng.integers(1, 10)); d = float(rng.uniform(0.07, 0.15)); w = float(rng.uniform(0.26, 0.36)); side = int(math.ceil(math.sqrt(n))); N = min(60, int((1.2 + 1.5 * side) / d)); L = N * d; bg = float(rng.uniform(5, 60))
    S = [dict(x=1.2 + 1.5 * (i % side) + float(rng.uniform(-0.2, 0.2)), y=1.2 + 1.5 * (i // side) + float(rng.uniform(-0.2, 0.2)), A=float(rng.uniform(100, 900)), wx=w * float(rng.uniform(0.9, 1.1)), wy=w * float(rng.uniform(0.9, 1.1))) for i in range(n)]
    m = AFX.E.scan(N, N, d, d, bg, S, "peak"); noise = "scatter" if rng.random() < 0.3 else "counts"; rows = [dict(x=s["x"], y=s["y"], A=s["A"], B=bg, wx=s["wx"], wy=s["wy"], rho=0.0, chi2r=float(rng.uniform(0.5, 2)) if noise == "counts" else float(rng.uniform(20, 60))) for s in S]
    use = [int(i) for i in rng.permutation(n)[: max(1, n - int(rng.integers(0, 3)))]]; lam = float(lognum(-4, -1)); return [m, rows, dict(use=use, lam=lam, noise=noise, pat="peak", th=dict(x=0.29, y=0.3), thpat="peak")], AFX.average(m, rows, use, lam, noise, (0.29, 0.3)), "emitterMean"
def mean_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or out.get("fail"): return float("inf"), f"none: {str(out)[:80]}"
    if out["cells"] != w["cells"]: return float("inf"), f"{out['cells']} cells against {w['cells']}"
    e, at = 0.0, ""
    for k in ("x", "y"):
        q, v = out[k], w[k]; big = max(float(np.nanmax(v["e"])), 1e-6); L = [("v", max(abs(a - float(b)) for a, b in zip(q["v"], v["v"]) if a is not None)), ("th", max(abs(a - float(b)) for a, b in zip(q["th"], v["th"]) if a is not None)), ("e", max(abs(a - float(b)) for a, b, s in zip(q["e"], v["e"], q["v"]) if s is not None and a is not None) / big)]
        for f in ("w50", "w10", "t50", "t10"):
            if q[f] is not None: L.append((f, abs(q[f] / v[f] - 1)))
        if q.get("as") is not None: L.append(("as", abs(q["as"] - v["as"])))
        for n1, d1 in L:
            if not d1 <= e: e, at = d1, f"{k}.{n1}"
    return e, at
POST["emitterMean"] = mean_post
# What lies inside a shape taken together (OBJECTIVE_SPEC O.2b): a shape of any kind, size and turn on a noisy scan with one to three spots, off centre or over
# the scan's edge, against NumPy and SciPy's spline (tools/ref/encircled_fixtures.py). The rings' spline rounds its far weights at 1e-9 and the reference's does not.
def shape_case():
    import encircled_fixtures as NFX
    NFX.E.rng = rng; d = float(lognum(-2, 2)); nx, ny = int(rng.integers(12, 40)), int(rng.integers(12, 40)); ay = float(rng.choice([1.0, 0.6, 1.5])) * d; w = float(rng.uniform(2.4, 5)) * d; x0, y0 = float(rng.uniform(-50, 50)) * d, float(rng.uniform(-50, 50)) * ay
    S = [dict(x=x0 + d * nx * float(rng.uniform(0.3, 0.7)), y=y0 + ay * ny * float(rng.uniform(0.3, 0.7)), A=float(lognum(1.5, 3.5)), wx=w, wy=w * float(rng.uniform(0.8, 1.2))) for _ in range(int(rng.integers(1, 4)))]
    m = NFX.E.scan(nx, ny, d, ay, float(lognum(0.5, 2.5)), S, "peak", x0=x0, y0=y0); k = str(rng.choice(["circle", "square", "rect", "ellipse", "poly"])); size = min(nx * d, ny * ay) * float(rng.uniform(0.25, 0.8)); sh = dict(k=k, w=size, h=size * float(rng.uniform(0.5, 1.2)), turn=float(rng.uniform(-90, 90)))
    if k == "poly": a = np.sort(rng.uniform(0, 2 * math.pi, 5)) + np.arange(5) * 1e-3; r = size * rng.uniform(0.3, 0.6, 5); sh["pts"] = [[float(q * math.cos(b)), float(q * math.sin(b))] for q, b in zip(r, a)]
    if rng.random() < 0.2: m["z"][int(rng.integers(0, nx * ny))] = None
    noise = str(rng.choice(["counts", "scatter", "rate"])); o = dict(x=S[0]["x"] + float(rng.uniform(-1, 1)) * d, y=S[0]["y"] + float(rng.uniform(-1, 1)) * ay, sh=sh, noise=noise, t=0.01 if noise == "rate" else None); return NFX, m, o
def level_or(NFX, m, o):
    try: q = NFX.level(m, o); return q if q["n"] >= 12 and q["sb"] > 0 else None
    except Exception: return None
@gen("regSum", 1e-9, 0.2)
def _():
    NFX, m, o = shape_case(); L = level_or(NFX, m, o) or dict(b=1.0, sb=0.1, sd=1.0); return [m, dict(o, b=L["b"], sb=L["sb"], sd=L["sd"], fit=dict(x="none", y="none"))], NFX.plain(NFX.sums(m, o, L)), "regSum"
def region_post(c, out):
    w = c["want"]
    if w is None or not isinstance(out, dict): return (0.0, "") if w is None and isinstance(out, dict) and out.get("fail") else (float("inf"), f"none: {str(out)[:80]}")
    if out.get("fail"): return (0.0, "said") if min(len(w["x"]["d"]), len(w["y"]["d"])) < 3 else (float("inf"), out["fail"])
    e, at = 0.0, ""
    for k in ("x", "y"):
        q, v = out[k], w[k]
        if len(q["d"]) != len(v["d"]) or list(q["cells"]) != list(v["cells"]): return float("inf"), f"{k}: other cells"
        for f in ("d", "v", "e"):
            big = max(max(abs(t) for t in v[f]), 1e-300); u = max(abs(a - b) for a, b in zip(q[f], v[f])) / big
            if not u <= e: e, at = u, f"{k}.{f}"
    return e, at
POST["regSum"] = region_post
@gen("regRings", 1e-6, 0.03)
def _():
    NFX, m, o = shape_case(); L = level_or(NFX, m, o) or dict(b=1.0, sb=0.1, sd=1.0); X, Y = np.array(m["xs"]), np.array(m["ys"]); R = NFX.inner(o["sh"]); a = np.linspace(0, 2 * math.pi, 721); clear = holdsall = True
    # only circles that lie inside the scan with no empty cell near: the rest is refused or cut (as is one under two cells in radius), which the page says and img-test reads
    mx, my = abs(X[1] - X[0]), abs(Y[1] - Y[0]); clear = o["x"] - R > X[0] and o["x"] + R < X[-1] and o["y"] - R > Y[0] and o["y"] + R < Y[-1] and None not in m["z"] and R > 2.01 * min(mx, my) and bool(NFX.holds(o["sh"], np.array(0.0), np.array(0.0)))   # a polygon beside its own centre holds no circle about it
    if not clear: o = dict(o, x=float(X.mean()), y=float(Y.mean()), sh=dict(k="circle", w=0.6 * min(np.ptp(X), np.ptp(Y)), h=0, turn=0)); m["z"] = [1.0 if v is None else v for v in m["z"]]
    try: want = NFX.plain(NFX.rings(m, o, L, "peak", 0.3 * R))
    except Exception: want = None
    return [m, dict(o, b=L["b"], sb=L["sb"], sd=L["sd"], th="peak", w=0.3 * R)], want, "regRings"
def ring_post(c, out):
    w = c["want"]
    if w is None or w["light"] <= 0: return 0.0, "no light"
    if not isinstance(out, dict): return float("inf"), "none"
    if out.get("fail"): return (0.0, "said") if w["light"] < 6 * w["slight"] else (float("inf"), out["fail"])
    if len(out["r"]) != len(w["r"]): return float("inf"), f"{len(out['r'])} circles against {len(w['r'])}"
    top = lambda k: max(abs(t) for t in w[k]); far = lambda k: max(abs(a - b) for a, b in zip(out[k], w[k])); f = max(1.0, top("f")); cond = max(1.0, (max(abs(v) for v in c["args"][0]["z"]) * len(w["r"])) / max(abs(w["light"]), 1e-300)) if "args" in c else 1.0
    L = [("p", far("p") / top("p")), ("e", far("e") / top("e")), ("f", far("f") / f / cond), ("ef", far("ef") / top("ef") / cond), ("light", abs(out["light"] / w["light"] - 1) / cond)] + [(k, abs(out[k] / w[k] - 1) / cond) for k in ("r50", "r80") if out.get(k) and w.get(k)]
    n, e = max(L, key=lambda q: q[1]); return e, n
POST["regRings"] = ring_post
# A quantity of the emitters across the field (OBJECTIVE_SPEC O.6): 1 to 60 of them anywhere, along a line or over a plane, against statsmodels (tools/ref/field_fixtures.py).
@gen("fieldFit", 1e-7, 0.5)
def _():
    import field_fixtures as FFX
    n, line = int(rng.integers(1, 60)), bool(rng.random() < 0.3); size = float(lognum(-1, 4)); v0 = float(lognum(-2, 5)) * (1 if rng.random() < 0.8 else -1); s = abs(v0) * float(lognum(-3, -0.5))
    P = FFX.places(rng, n, line, v0, s * float(rng.normal(0, 3)), s * float(rng.normal(0, 8)), s, size=size, at=(size * float(rng.uniform(-100, 100)), size * float(rng.uniform(-5, 5)))); return [P, dict(line=line)], FFX.field(P, line), "fieldFit"
def field_post(c, out):
    w = c["want"]
    if w is None: return (0.0, "") if isinstance(out, dict) and out.get("fail") else (float("inf"), "a trend from too few")
    if not isinstance(out, dict) or out.get("fail"): return float("inf"), f"none: {str(out)[:80]}"
    L = [("fit", max(abs(a - b) for a, b in zip(out["fit"], w["fit"])) / w["sd"]), ("s", abs(out["s"] / w["s"] - 1)), ("pF", abs(out["pF"] - w["pF"]))]
    for k in ("x", "y", "r"):
        if (w[k] is None) != (out[k] is None): return float("inf"), f"{k} missing"
        if w[k]: L += [(k + ".d", abs(out[k]["d"] - w[k]["d"]) / w[k]["e"]), (k + ".e", abs(out[k]["e"] / w[k]["e"] - 1)), (k + ".p", abs(out[k]["p"] - w[k]["p"]))]
    if w["at"] and out["at"]:
        for k in ("x", "y", "v"):
            if w["at"][k] is not None: L += [("at." + k, abs(out["at"][k] - w["at"][k]) / w["at"]["s" + k]), ("at.s" + k, abs(out["at"]["s" + k] / w["at"]["s" + k] - 1))]
    elif bool(w["at"]) != bool(out["at"]) and abs(abs(w["r"]["d"] / w["r"]["e"]) - 3) > 1e-6: return float("inf"), "the bowl's place told by one alone"
    n1, e = max(L, key=lambda q: q[1]); return e, n1
POST["fieldFit"] = field_post
# Brightness against the laser's power (OBJECTIVE_SPEC O.6): saturation curves of 2 to 12 powers over up to three decades, from far below saturation to far above, their heights off by up to
# several of their errors; and emitters followed through a series of scans, the saturation in their pattern (tools/ref/laser_fixtures.py).
@gen("satFit", 1e-4, 0.4)
def _():
    import laser_fixtures as PFX
    n = int(rng.integers(2, 13)); pm = float(lognum(-6, 4)); P = pm * np.sort(10 ** rng.uniform(-float(rng.uniform(0.5, 3)), 0, n)); Ps = pm * float(lognum(-1.5, 1.2)); Is = float(lognum(-2, 6)); A0 = Is * P / (P + Ps); S = np.hypot(A0 * float(lognum(-2.5, -1)), Is * float(lognum(-4, -2))); A = A0 + S * rng.standard_normal(n) * float(rng.choice([1.0, 1.0, 3.0]))
    return [P.tolist(), A.tolist(), S.tolist()], PFX.curve(P, A, S), "satFit"
def flat_too(A, S, chi2):   # heights no higher at more power: no finite q is best, so a refusal is right, when one level fits them as well as the reference's curve does
    A, S = np.array(A, float), np.array(S, float); ok = np.isfinite(A) & (S > 0); A, w = A[ok], 1 / S[ok] ** 2; m = (w * A).sum() / w.sum(); return m > 0 and (w * (A - m) ** 2).sum() <= chi2 * (1 + 1e-3) + 1e-3
def sat_post(c, out):
    w = c["want"]
    if w is None: return (0.0, "") if isinstance(out, dict) and out.get("fail") else (float("inf"), "a curve from too few powers")
    if not isinstance(out, dict) or out.get("fail"): return (0.0, "said") if w["q"] <= 0 or w["a"] <= 0 or flat_too(c["args"][1], c["args"][2], w["chi2"]) else (float("inf"), f"none: {str(out)[:80]}")
    if w["a"] <= 0 or 1 + w["q"] * max(c["args"][0]) < 1e-3: return 0.0, "no curve to speak of"
    if out["chi2"] < w["chi2"] * (1 - 1e-7) - 1e-9: return 0.0, "a better curve than the reference's"
    L = [("a", abs(out["a"] - w["a"]) / w["sa"]), ("q", abs(out["q"] - w["q"]) / w["sq"]), ("sa", abs(out["sa"] / w["sa"] - 1)), ("sq", abs(out["sq"] / w["sq"] - 1)), ("chi2", abs(out["chi2"] - w["chi2"]) / (1 + w["chi2"]))]
    if out["told"] != w["told"] and abs(w["q"] / w["sq"] - 3) > 1e-3: return float("inf"), "told by one alone"
    if w["told"] and out["told"]: L += [("Is", abs(out["Is"] - w["Is"]) / w["sIs"]), ("Ps", abs(out["Ps"] - w["Ps"]) / w["sPs"]), ("sPs", abs(out["sPs"] / w["sPs"] - 1))]
    n1, e = max(L, key=lambda q: q[1]); return e, n1
POST["satFit"] = sat_post
@gen("emitterPower", 1e-3, 0.01)
def _():
    import laser_fixtures as PFX
    k = int(rng.integers(4, 10)); S = [dict(x=0.8 + 1.35 * (i % 3) + float(rng.uniform(-0.12, 0.12)), y=0.85 + 1.35 * (i // 3) + float(rng.uniform(-0.12, 0.12)), Is=float(rng.uniform(100, 900)), Ps=float(lognum(-0.4, 0.6))) for i in range(k)]; PP = sorted(float(v) for v in 10 ** rng.uniform(-0.8, 1.2, int(rng.integers(4, 7)))); d = float(rng.uniform(0.07, 0.115))
    L = PFX.scans(rng, PP, S, n=int(round(4.4 / d)), d=d, bg=(float(rng.uniform(2, 20)), float(rng.uniform(0, 8))), wide=float(rng.uniform(0.95, 1.2))); ref = int(rng.integers(1, len(PP))); L[0], L[ref] = L[ref], L[0]; use = sorted(int(i) for i in rng.permutation(k)[:3]); w = PFX.follow(L, use, 0, PFX.K); return [PFX.plain(L), use, dict(ref=0, pat=PFX.K, ke=PFX.KE)], w, "emitterPower"
def power_post(c, out):
    if not isinstance(out, dict) or out.get("fail"): return float("inf"), f"none: {str(out)[:80]}"
    e, at = 0.0, ""; top = max(q["P"] for q in c["args"][0])
    for m, w in zip(out["em"], c["want"]):
        # far past saturation the two can come to the end by different roads, with a cell or two at the core's edge (0.9 FWHM) counted on one side alone: 0.62 of one height's error and 0.28 of q's, the largest
        # of 66 such emitters (31.12). There one error is what is allowed (a size that stuck showed as 440 of them); elsewhere a thousandth of one
        far = 1e-3 if w["fit"]["q"] * top > 8 else 1.0
        for k, h in enumerate(m["H"]):
            for n1, q in (("A", abs(h["A"] - w["A"][k]) / w["sA"][k]), ("sA", abs(h["sA"] / w["sA"][k] - 1)), ("b", abs(h["b"] / w["b"][k] - 1))):
                q *= far
                if not q <= e: e, at = q, f"emitter {m['i'] + 1} scan {k + 1} {n1}"
        if m["fit"].get("fail") and flat_too(w["A"], w["sA"], w["fit"]["chi2"]): continue
        if m["fit"].get("q") is None: return float("inf"), f"emitter {m['i'] + 1}: {m['fit']} where the reference has {w['fit']}"
        q = abs(m["fit"]["q"] - w["fit"]["q"]) / w["fit"]["sq"] * far
        if not q <= e: e, at = q, f"emitter {m['i'] + 1} q"
    return e, at
POST["emitterPower"] = power_post
# Two scans' emitters compared (OBJECTIVE_SPEC O.7): SciPy's tests, intervals and p at a ratio's ends (tools/ref/compare_fixtures.py), of 1 to 30 emitters a side.
@gen("emitterCompare", 1e-9, 0.2)
def _():
    import compare_fixtures as CFX
    na, nb = (1 if rng.random() < 0.15 else int(rng.integers(2, 30)) for _ in range(2)); pairs = rng.random() < 0.4; nb = na if pairs else nb; m, s = float(lognum(-3, 5)), float(lognum(-3, -0.7)); f = float(rng.uniform(0.5, 2))
    a = m * (1 + s * rng.standard_normal(na)); b = f * a * (1 + 0.3 * s * rng.standard_normal(nb)) if pairs else f * m * (1 + s * rng.standard_normal(nb)); sa, sb = m * s * rng.uniform(0.1, 1, na), m * s * rng.uniform(0.1, 1, nb)
    A = [dict(q=float(x), sq=float(e)) for x, e in zip(a, sa)]; B = [dict(q=float(x), sq=float(e)) for x, e in zip(b, sb)]
    return [A, B, dict(pairs=[[x, y] for x, y in zip(A, B)] if pairs else None, keys=[["q", "diff"], ["q", "ratio"]])], CFX.tests(a, b, sa, sb, pairs), "emitterCompare"
def cmp_post(c, out):
    if not isinstance(out, list) or len(out) != 2: return float("inf"), f"no comparison: {str(out)[:80]}"
    w, (d, r) = c["want"], out; e, at = 0.0, ""; ends = lambda v: None if v in (0, None, "Infinity") or (isinstance(v, float) and math.isinf(v)) else v
    if d["by"] != w["by"]: return float("inf"), f"by {d['by']} against {w['by']}"
    for k, u, v, s in (("p", d["p"], w["p"], w["p"]), ("lo", d["lo"], w["lo"], w["hi"] - w["lo"]), ("hi", d["hi"], w["hi"], w["hi"] - w["lo"]), ("rlo", ends(r["lo"]), w["rlo"], w["rlo"]), ("rhi", ends(r["hi"]), w["rhi"], w["rhi"]), ("ranks", d["pr"], w["pr"], w["pr"])):
        if (u is None) != (v is None): return float("inf"), f"{k}: {u} against {v}"
        if v is None or v == 0: continue
        q = abs(u - v) / abs(s)
        if q > e: e, at = q, k
    return e, at
POST["emitterCompare"] = cmp_post
# The same algorithm in 40 digits (statsmodels' order of work: sorted X, the window moved along, tricube weights, a weighted line,
# delta's skip, bisquare rounds), for a case where Kurve and statsmodels disagree: a disagreement is settled by a third. Seed 1
# (19.11) found statsmodels 1.8e-9 off on a window of six points far from 0, Kurve 1.3e-12.
def _lowess_mp(x, y, frac, it, delta):
    import mpmath as mpm
    with mpm.workdps(40):
        n = len(x); o = sorted(range(n), key=lambda i: (x[i], i)); X = [mpm.mpf(x[i]) for i in o]; Y = [mpm.mpf(y[i]) for i in o]
        k = max(2, min(n, int(math.floor(frac * n + 1e-10)))); rw = [mpm.mpf(1)] * n; fit = [None] * n
        for rob in range(it + 1):
            fit = [None] * n; mag = [0.0] * n; i = 0; last = -1; le = 0; re = k
            while True:
                xv = X[i]
                while re < n and xv > (X[le] + X[re]) / 2: le += 1; re += 1
                rad = max(xv - X[le], X[re - 1] - xv); w = {}
                for j in range(le, re): d = 1 - (abs(X[j] - xv) / rad) ** 3; w[j] = d ** 3 * rw[j]
                sw = sum(w.values())
                if sum(1 for v in w.values() if v > 1e-12) < 2: fit[i] = Y[i]; mag[i] = float(abs(Y[i]))
                else:
                    for j in w: w[j] /= sw
                    mx = sum(w[j] * X[j] for j in w); sxx = max(sum(w[j] * (X[j] - mx) ** 2 for j in w), mpm.mpf("1e-12"))
                    terms = [w[j] * (1 + (xv - mx) * (X[j] - mx) / sxx) * Y[j] for j in w]; fit[i] = sum(terms); mag[i] = float(sum(abs(v) for v in terms))
                if last < i - 1:
                    a = X[i] - X[last]
                    for j in range(last + 1, i): t = (X[j] - X[last]) / a; fit[j] = t * fit[i] + (1 - t) * fit[last]; mag[j] = max(mag[i], mag[last])
                last = i; q = last; cut = X[last] + mpm.mpf(delta)
                for kk in range(last + 1, n):
                    q = kk
                    if X[kk] > cut: break
                    if X[kk] == X[last]: fit[kk] = fit[last]; mag[kk] = mag[last]; last = kk
                i = max(q - 1, last + 1)
                if last >= n - 1: break
            if rob < it:
                r = [abs(Y[j] - fit[j]) for j in range(n)]; sr = sorted(r); med = sr[n // 2] if n % 2 else (sr[n // 2 - 1] + sr[n // 2]) / 2
                rw = [(1 - min(1, v / (6 * med)) ** 2) ** 2 if med != 0 else (mpm.mpf(0) if v > 0 else mpm.mpf(1)) for v in r]
        out = [None] * n; mg = [None] * n
        for j, i in enumerate(o): out[i] = float(fit[j]); mg[i] = mag[j]
        return out, mg
def lowess_post(c, out):
    if not isinstance(out, list): return float("inf"), f"no fit: {str(out)[:80]}"
    e, msg = _vec_post()(dict(c, want=c["want"]["y"], scale=c["want"]["sc"]), out)
    if e <= c["tol"]: return e, msg
    x, y, o = c["args"]; ref, _ = _lowess_mp(x, y, o["frac"], o["it"], o["delta"]); sc = max(abs(v) for v in y) or 1.0
    e2 = max(abs(val(a) - b) / sc for a, b in zip(out, ref)); return e2, f"{msg} from statsmodels; against 40 digits {e2:.2e} of max|y|"
POST["lowessFz"] = lowess_post
@gen("ruleOn", 1e-13, 0.3)
def _():
    n = int(edge([2, 3, 4, 5], lambda: int(rng.integers(2, 600)))); x = np.cumsum(10 ** rng.uniform(-1, 1, n)) * float(lognum(-3, 3)) + float(rng.uniform(-1e3, 1e3))
    y = rng.normal(0, 1, n) * float(lognum(-3, 3)) + float(rng.uniform(-3, 3)); rule = str(rng.choice(["simpson", "trap"]))
    ref = _intg.simpson(y, x=x) if rule == "simpson" else _intg.trapezoid(y, x=x)
    return [y.tolist(), x.tolist(), rule], {"v": float(ref), "sc": float((x[-1] - x[0]) * np.max(np.abs(y))) or 1.0}
def rule_post(c, out):
    if not isinstance(out, (int, float)): return float("inf"), f"no area: {str(out)[:80]}"
    e = abs(out - c["want"]["v"]) / c["want"]["sc"]; return e, f"area {e:.2e} of the span times the largest |y|"
POST["ruleOn"] = rule_post
@gen("wavedecFlat", 1e-13, 0.3)
def _():
    import pywt
    nm = str(rng.choice(["haar"] + [f"db{k}" for k in range(1, 21)] + [f"sym{k}" for k in range(2, 21)] + [f"coif{k}" for k in range(1, 6)]))
    mode = str(rng.choice(["zero", "constant", "symmetric", "periodic", "smooth", "periodization", "reflect", "antisymmetric", "antireflect"]))
    # one level at least: too few values for one Kurve refuses in words, where PyWavelets returns the values themselves
    F = pywt.Wavelet(nm).dec_len; N = int(rng.integers(2 * (F - 1), 700)); x = (np.cumsum(rng.normal(0, 1, N)) * float(lognum(-3, 3))).tolist()
    c = pywt.wavedec(np.array(x), nm, mode); flat = np.concatenate(c)
    return [x, nm, mode, None], {"c": flat.tolist(), "len": [len(v) for v in c], "sc": float(np.max(np.abs(x))) or 1.0}
def wav_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "c" not in out: return float("inf"), f"no decomposition: {str(out)[:80]}"
    if list(map(int, out["len"])) != w["len"]: return float("inf"), f"levels {out['len']} against {w['len']}"
    e = max(abs(val(a) - b) / w["sc"] for a, b in zip(out["c"], w["c"])); return e, f"coefficients {e:.2e}"
POST["wavedecFlat"] = wav_post

# ---- Wave 6 (MULTI_SPEC): the SVD and the symmetric eigenproblem, against NumPy (LAPACK). A matrix of a random shape (1 to
# 60 a side) and kind: plain, of a lower rank, graded over ten decades by columns, with repeated values, of huge or tiny
# magnitude. Judged by the singular values over the largest (svd.s); the reconstruction and orthogonality from Kurve's own
# answer must also meet their targets (svd.recon, svd.orth), else the case fails.
def _mvmat(square=False):
    m = int(rng.integers(1, 61)); n = m if square else int(rng.integers(1, 61)); kind = rng.choice(["plain", "rank", "graded", "ties", "scale"])
    A = rng.normal(size=(m, n))
    if kind == "rank":
        k = int(rng.integers(1, max(2, min(m, n)))); A = rng.normal(size=(m, k)) @ rng.normal(size=(k, n))
    elif kind == "graded":
        A = A * 10.0 ** (-10 * rng.random(n))
    elif kind == "ties" and min(m, n) > 1:
        Q1, _ = np.linalg.qr(rng.normal(size=(m, m))); Q2, _ = np.linalg.qr(rng.normal(size=(n, n))); d = np.sort(rng.choice([1.0, 2.0, 3.0], min(m, n)))[::-1]
        D = np.zeros((m, n)); np.fill_diagonal(D, d); A = Q1 @ D @ Q2.T
    elif kind == "scale":
        A = A * 10.0 ** rng.uniform(-150, 150)
    if square: A = (A + A.T) / 2
    return A
@gen("svd.s", 1e-13, 0.15)
def _():
    A = _mvmat(); s = np.linalg.svd(A, compute_uv=False)
    return [A.tolist()], {"s": s.tolist(), "A": A.tolist()}, "svd"
def _fac_post(kind):
    def post(c, out):
        w = c["want"]; A = np.array(w["A"])
        if not isinstance(out, dict) or "fail" in out: return float("inf"), f"refused or nothing: {str(out)[:80]}"
        if kind == "svd":
            s = np.array([val(v) for v in out["s"]]); ref = np.array(w["s"]); big = ref[0] if ref[0] > 0 else 1.0
            U = np.array(out["U"], dtype=float); V = np.array(out["V"], dtype=float); k = len(ref)
            rec = np.max(np.abs(U @ np.diag(s) @ V.T - A)) / big; orth = max(np.max(np.abs(U.T @ U - np.eye(k))), np.max(np.abs(V.T @ V - np.eye(k))))
            e = float(np.max(np.abs(s - ref)) / big); tr, to = TARGET["svd.recon"]["tol"], TARGET["svd.orth"]["tol"]
        else:
            vals = np.array([val(v) for v in out["vals"]]); ref = np.array(w["vals"]); big = np.max(np.abs(ref)) or 1.0; Vv = np.array(out["vecs"], dtype=float); k = len(ref)
            rec = np.max(np.abs(Vv @ np.diag(vals) @ Vv.T - A)) / big; orth = np.max(np.abs(Vv.T @ Vv - np.eye(k)))
            e = float(np.max(np.abs(vals - ref)) / big); tr, to = TARGET["symEig.recon"]["tol"], TARGET["symEig.orth"]["tol"]
        if not rec <= tr: return float("inf"), f"reconstruction {rec:.2e} past {tr:.0e}"
        if not orth <= to: return float("inf"), f"orthogonality {orth:.2e} past {to:.0e}"
        return e, f"values {e:.2e}"
    return post
POST["svd.s"] = _fac_post("svd")
@gen("symEig.vals", 1e-13, 0.15)
def _():
    A = _mvmat(True); w = np.linalg.eigvalsh(A)[::-1]
    return [A.tolist()], {"vals": w.tolist(), "A": A.tolist()}, "symEig"
POST["symEig.vals"] = _fac_post("eig")

# PCA against scikit-learn: a random table (3 to 80 observations, 2 to 40 variables, some correlated, scaled at random), a
# scaling and a number of components; judged by its eigenvalues, loadings, scores, T² and Q over each one's largest.
@gen("pcaFlat", 1e-11, 0.15)
def _():
    from sklearn.decomposition import PCA
    n = int(rng.integers(3, 81)); m = int(rng.integers(2, 41)); f = int(rng.integers(1, m + 1))
    X = rng.normal(size=(n, f)) @ rng.normal(size=(f, m)) + rng.normal(size=(n, m)) * float(lognum(-3, 0)); X = X * 10 ** rng.uniform(-3, 3, m) + rng.uniform(-100, 100, m)
    scale = str(rng.choice(["none", "unit", "pareto"])); r = min(n - 1, m); k = int(rng.integers(1, r + 1))
    mu = X.mean(axis=0); sd = X.std(axis=0, ddof=1); fz = sd if scale == "unit" else np.sqrt(sd) if scale == "pareto" else np.ones(m); Z = (X - mu) / fz
    P = PCA(n_components=min(n, m), svd_solver="full").fit(Z); ev = P.explained_variance_[:r]; V = P.components_[:k].T; T = P.transform(Z)[:, :k]
    # vectors of nearly equal eigenvalues are not determined: such a case is made again
    gaps = np.abs(np.diff(P.explained_variance_[:k + 1])) if k < len(P.explained_variance_) else np.abs(np.diff(P.explained_variance_[:k]))
    if len(gaps) and np.min(gaps) < 1e-6 * ev[0]: raise ValueError("near tie")
    t2 = np.sum(T ** 2 / ev[:k], axis=1); q = np.sum((Z - T @ V.T) ** 2, axis=1)
    return [X.tolist(), {"scale": scale, "k": k}], {"ev": ev.tolist(), "V": V.ravel().tolist(), "T": T.ravel().tolist(), "t2": t2.tolist(), "q": q.tolist(), "gap": float(np.min(gaps)) if len(gaps) else float(ev[0]), "zz": float(np.max(np.sum(Z ** 2, axis=1)))}
def pca_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "ev" not in out: return float("inf"), f"refused or nothing: {str(out)[:80]}"
    e = 0.0; why = ""
    for key in ("ev", "V", "T", "t2", "q"):
        a = np.array([val(v) for v in out[key]]); b = np.array(w[key]); big = np.max(np.abs(b)) or 1.0
        if a.shape != b.shape: return float("inf"), f"{key}: {a.shape} against {b.shape}"
        d = float(np.max(np.abs(a - b)) / big)
        if key in ("V", "T"):   # a vector is known to the rounding over its gap; its sign by the rule, tested on fixtures where no tie decides it
            k = c["args"][1]["k"]; A = a.reshape(-1, k); B = b.reshape(-1, k); A = A * np.where(np.sum(A * B, axis=0) < 0, -1, 1)
            d = float(np.max(np.abs(A - B)) / big) * w["gap"] / (abs(w["ev"][0]) or 1.0)
        if key == "t2": d *= np.sqrt(w["ev"][c["args"][1]["k"] - 1] / w["ev"][0])   # each score over √λ: known to ε·s₁/s_k
        if key == "q": d = float(np.max(np.abs(a - b)) / w["zz"])          # Q is what is left of an observation's Σz²: judged against that
        if d > e: e, why = d, key
    return e, f"{why} {e:.2e}"
POST["pcaFlat"] = pca_post

# Clustering: Lloyd's k-means from the same starts as scikit-learn, and SciPy's linkage (every method, both distances), on random
# blobs; labels renumbered by the data must agree exactly, heights and centres over the largest.
def _renum(lab):
    mp = {}; return [mp.setdefault(int(v), len(mp)) for v in lab]
def _blobs():
    n = int(rng.integers(3, 150)); m = int(rng.integers(1, 12)); k = int(rng.integers(1, min(n, 7) + 1)); C = rng.normal(0, 5, size=(k, m))
    return rng.normal(0, float(lognum(-1, 0.6)), size=(n, m)) + C[rng.integers(0, k, n)] + rng.uniform(-1e3, 1e3) , n, m, k
@gen("kmeansFrom", 1e-12, 0.15)
def _():
    from sklearn.cluster import KMeans
    X, n, m, k = _blobs(); init = X[rng.choice(n, k, replace=False)]
    K = KMeans(n_clusters=k, init=init, n_init=1, algorithm="lloyd", tol=0.0, max_iter=300).fit(X)
    if len(set(K.labels_)) < k: raise ValueError("an empty cluster: relocation is not compared")
    order = []; [order.append(int(v)) for v in K.labels_ if int(v) not in order]
    return [X.tolist(), init.tolist()], {"lab": _renum(K.labels_), "C": K.cluster_centers_[order].ravel().tolist(), "inertia": float(K.inertia_), "sc": float(np.max(np.abs(X)))}
def km_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "lab" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    if list(out["lab"]) != w["lab"]: return float("inf"), "the clusters differ"
    e = max(abs(val(a) - b) for a, b in zip(out["C"], w["C"])) / w["sc"]; e = max(e, abs(val(out["inertia"]) - w["inertia"]) / max(w["inertia"], 1e-300))
    return e, f"centres and inertia {e:.2e}"
POST["kmeansFrom"] = km_post
@gen("linkFlat", 1e-12, 0.15)
def _():
    from scipy.cluster import hierarchy as hc
    from scipy.spatial.distance import pdist
    X, n, m, k = _blobs(); n = min(n, 80); X = X[:n]
    method = str(rng.choice(["single", "complete", "average", "ward"])); metric = "euclidean" if method == "ward" or m < 3 else str(rng.choice(["euclidean", "correlation"]))
    D = pdist(X, metric); Z = hc.linkage(D, method=method)
    if len(Z) > 1 and np.min(np.diff(np.sort(Z[:, 2]))) < 1e-9 * np.max(Z[:, 2]): raise ValueError("near ties: the order of merges is not determined")
    return [X.tolist(), method, metric], {"pairs": Z[:, [0, 1, 3]].ravel().tolist(), "h": Z[:, 2].tolist(), "leaves": hc.dendrogram(Z, no_plot=True)["leaves"]}
# The same agglomeration in 50 digits (distances, then Lance and Williams' updates, the closest pair each time), to settle a
# disagreement in the heights: SciPy's pdist takes 1 − r as 1 − d/(‖a‖‖b‖) after a rounded mean, which on rows with a large
# offset loses 3e-12 of the largest height (the suite's seed 1, case 122); Kurve's is within 1e-14 of this.
def _link_mp(X, method, metric):
    import mpmath as mp
    mp.mp.dps = 50; P = [[mp.mpf(v) for v in r] for r in X]; n = len(P)
    def dist(u, v):
        if metric == "euclidean": return mp.sqrt(sum((a - b) ** 2 for a, b in zip(u, v)))
        mu, mv = sum(u) / len(u), sum(v) / len(v); a = [x - mu for x in u]; b = [y - mv for y in v]
        return 1 - sum(x * y for x, y in zip(a, b)) / (mp.sqrt(sum(x * x for x in a)) * mp.sqrt(sum(y * y for y in b)))
    D = {(i, j): dist(P[i], P[j]) for i in range(n) for j in range(i + 1, n)}; size = {i: 1 for i in range(n)}; H = []; nxt = n
    key = lambda a, b: (a, b) if a < b else (b, a)
    while len(size) > 1:
        (i, j), d = min(D.items(), key=lambda t: t[1]); H.append(d); ni, nj = size.pop(i), size.pop(j)
        for k in list(size):
            dki, dkj = D.pop(key(k, i)), D.pop(key(k, j)); nk = size[k]
            if method == "single": v = min(dki, dkj)
            elif method == "complete": v = max(dki, dkj)
            elif method == "average": v = (ni * dki + nj * dkj) / (ni + nj)
            else: v = mp.sqrt(((nk + ni) * dki ** 2 + (nk + nj) * dkj ** 2 - nk * d ** 2) / (nk + ni + nj))
            D[(k, nxt)] = v
        D.pop((i, j)); size[nxt] = ni + nj; nxt += 1
    return sorted(H)
def link_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "h" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    if [int(v) for v in out["pairs"]] != [int(v) for v in w["pairs"]]: return float("inf"), "the merges differ"
    if list(out["leaves"]) != w["leaves"]: return float("inf"), "the leaves' order differs"
    big = max(abs(v) for v in w["h"]) or 1.0; e = max(abs(val(a) - b) for a, b in zip(out["h"], w["h"])) / big
    if e <= c["tol"]: return e, f"heights {e:.2e}"
    H = _link_mp(*c["args"]); e2 = float(max(abs(val(a) - b) for a, b in zip(sorted(out["h"]), H)) / big)
    return e2, f"heights {e:.2e} from SciPy's; against 50 digits {e2:.2e}"
POST["linkFlat"] = link_post

# Discriminant analysis: random groups and variables, against scikit-learn 1.9 with W divided by n as it does (cov "n"): the
# probabilities, the classes and leave one out. Variables within a decade of 1 and near 0: scikit-learn's svd solver drops
# within-group directions whose singular value is below an absolute 1e-4 (its tol), and on variables of 1e-3 about 1e3 it was
# 1.6e-5 off the 40-digit answer where Kurve was 1.8e-11 (seed 1, 19.11); those cases are not its to judge.
@gen("ldaFlat", 1e-10, 0.12)
def _():
    from sklearn.discriminant_analysis import LinearDiscriminantAnalysis as LDA
    from sklearn.model_selection import cross_val_predict, LeaveOneOut
    G = int(rng.integers(2, 6)); p = int(rng.integers(1, 7)); n = int(rng.integers(G * 2 + p + 2, 80))
    g = np.sort(np.concatenate([np.repeat(np.arange(G), 2), rng.integers(0, G, n - 2 * G)])); M = rng.normal(0, float(lognum(-0.5, 0.5)), size=(G, p))
    X = (M[g] + rng.normal(size=(n, p)) @ (np.eye(p) + 0.3 * rng.normal(size=(p, p)))) * 10 ** rng.uniform(-1, 1, p) + rng.uniform(-10, 10, p)
    priors = str(rng.choice(["prop", "equal"])); pri = np.full(G, 1 / G) if priors == "equal" else None
    l = LDA(solver="svd", priors=pri).fit(X, g)
    # it also keeps only the discriminant directions above 1e-4 of the first (its tol again): near that, a weak direction dropped
    # moves its probabilities (1.6e-5 and 1.6e-6 on seeds 1 and 2), so such a case is made again
    if len(l.explained_variance_ratio_) > 1 and min(l.explained_variance_ratio_) < 1e-3 * max(l.explained_variance_ratio_): raise ValueError("a weak direction (in some fold it may fall past the 1e-4)")
    mu = np.array([X[g == k].mean(0) for k in range(G)]); Xc = X - mu[g]; sv = np.linalg.svd(Xc / Xc.std(0) / np.sqrt(n), compute_uv=False)
    if sv[-1] < 1e-2: raise ValueError("near its absolute tolerance within the groups")   # in some fold the 1e-4 would bite
    ploo = cross_val_predict(LDA(solver="svd", priors=pri), X, g, cv=LeaveOneOut(), method="predict_proba")
    return [X.tolist(), g.tolist(), {"priors": priors, "cov": "n"}], {"post": l.predict_proba(X).ravel().tolist(), "ploo": ploo.ravel().tolist(), "pred": l.predict(X).tolist()}
def lda_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "post" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(max(abs(val(a) - b) for a, b in zip(out["post"], w["post"])), max(abs(val(a) - b) for a, b in zip(out["ploo"], w["ploo"])))
    # a class decided where two probabilities tie to the rounding may differ; the probabilities themselves are what is judged
    return e, f"probabilities {e:.2e}"
POST["ldaFlat"] = lda_post

# PLS regression, one response, against scikit-learn's PLSRegression (its power iteration exact for one Y): a random table of a few
# factors with noise, scaled or not, a number of components; NIPALS judged by its weights, scores, coefficients and fitted values,
# SIMPLS (the same model for one Y, its scores of unit length) by its coefficients and fitted values. Cross-validated predictions
# against cross_val_predict, leave one out, contiguous blocks (KFold) or venetian blinds (a split by i mod k).
def _plsdata():
    n = int(rng.integers(4, 61)); p = int(rng.integers(1, 31)); f = int(rng.integers(1, min(p, 4) + 1))
    Fc = rng.normal(size=(n, f)); X = Fc @ rng.normal(size=(f, p)) + rng.normal(size=(n, p)) * float(lognum(-2, 0)); X = X * 10 ** rng.uniform(-2, 2, p) + rng.uniform(-100, 100, p)
    y = Fc @ rng.normal(size=f) + rng.normal(size=n) * float(lognum(-2, 0)) + rng.uniform(-10, 10)
    return X, y, n, p
@gen("plsFlat", 1e-11, 0.15)
def _():
    from sklearn.cross_decomposition import PLSRegression
    X, y, n, p = _plsdata(); scale = bool(rng.integers(0, 2)); a = int(rng.integers(1, min(p, n - 1, 8) + 1)); algo = str(rng.choice(["nipals", "simpls"]))
    m = PLSRegression(n_components=a, scale=scale, tol=1e-15, max_iter=100000).fit(X, y)
    # a later component that takes nothing more of X is not determined: such a case is made again
    if np.min(np.sum(m.x_scores_ ** 2, axis=0)) < 1e-12 * np.sum(m.x_scores_[:, 0] ** 2): raise ValueError("a component of nothing")
    # each weight is Xₐᵀyₐ normalised: where a later one is small beside the first (‖X₀ᵀy₀‖), its direction is known only to the
    # rounding over that ratio, by any method (scikit-learn's own was 1.8e-11 off a 40-digit NIPALS where Kurve's was 3.4e-12, 19.11)
    Z = (X - X.mean(0)) / (X.std(0, ddof=1) if scale else 1); f = (y - y.mean()) / (y.std(ddof=1) if scale else 1); nw = []
    for _ in range(a):
        w = Z.T @ f; nw.append(float(np.linalg.norm(w))); w = w / nw[-1]; t = Z @ w; tt = t @ t; Z = Z - np.outer(t, Z.T @ t / tt); f = f - t * (f @ t / tt)
    return [X.tolist(), y.tolist(), {"a": a, "scale": scale, "algo": algo}], {"coef": m.coef_.ravel().tolist(), "fit": m.predict(X).ravel().tolist(), "xw": m.x_weights_.ravel().tolist(), "xs": m.x_scores_.ravel().tolist(), "algo": algo, "ys": float(np.max(np.abs(y))), "wk": min(nw) / nw[0]}
def pls_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "coef" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    keys = ("coef", "fit", "xw", "xs") if w["algo"] == "nipals" else ("coef", "fit")
    e = 0.0; why = ""
    for key in keys:
        a = np.array([val(v) for v in out[key]]); b = np.array(w[key])
        if a.shape != b.shape: return float("inf"), f"{key}: {a.shape} against {b.shape}"
        big = w["ys"] if key == "fit" else (np.max(np.abs(b)) or 1.0); d = float(np.max(np.abs(a - b)) / big)
        if key in ("xw", "xs"): d *= w["wk"]
        if d > e: e, why = d, key
    return e, f"{why} {e:.2e}"
POST["plsFlat"] = pls_post
@gen("plsCvFlat", 1e-11, 0.1)
def _():
    from sklearn.cross_decomposition import PLSRegression
    from sklearn.model_selection import cross_val_predict, LeaveOneOut, KFold, PredefinedSplit
    X, y, n, p = _plsdata(); scale = bool(rng.integers(0, 2)); kind = str(rng.choice(["loo", "blocks", "venetian"])); k = int(rng.integers(2, min(n, 10) + 1)) if kind != "loo" else 0
    big = 1 if kind == "loo" else max(len(range(f, n, k)) for f in range(k)) if kind == "venetian" else -(-n // k)
    A = min(p, n - big - 1, 6)
    if A < 1: raise ValueError("no fold leaves enough")
    cv = LeaveOneOut() if kind == "loo" else KFold(k) if kind == "blocks" else PredefinedSplit(np.arange(n) % k)
    # each fold's rest must have the components its model is asked for, and a variable that varies there (scikit-learn divides by 1)
    pred = np.array([cross_val_predict(PLSRegression(n_components=a, scale=scale, tol=1e-15, max_iter=100000), X, y, cv=cv) for a in range(1, A + 1)])
    return [X.tolist(), y.tolist(), {"amax": A, "scale": scale, "cv": {"kind": kind, "k": k}}], {"pred": pred.ravel().tolist(), "ys": float(np.max(np.abs(y)))}
def plscv_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "pred" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    a = np.array([val(v) for v in out["pred"]]); b = np.array(w["pred"])
    if a.shape != b.shape: return float("inf"), f"{a.shape} against {b.shape}"
    e = float(np.max(np.abs(a - b)) / w["ys"])
    if e <= 1e-11: return e, f"predictions {e:.2e}"
    # past the limit: which of the two is off is settled by the same model in 60 digits, and Kurve held to the limit against that
    # (seed 1's case 65, 25.12: 1.01e-11 apart, Kurve 9e-13 off and scikit-learn 9.6e-12)
    t = _plscv_mp(*c["args"]); k = max(float(abs(mp.mpf(float(q)) - r)) for q, r in zip(a, t)) / w["ys"]
    return k, f"predictions {k:.2e} from 60 digits, {e:.2e} from scikit-learn"
def _plscv_mp(X, y, o):
    """The cross-validated predictions of one response, by components then rows: PLS1 (NIPALS) from its definition, in 60 digits."""
    with mp.workdps(60):
        n, p, A, k, kind = len(X), len(X[0]), o["amax"], o["cv"]["k"], o["cv"]["kind"]; F = mp.fsum
        if kind == "loo": folds = [[i] for i in range(n)]
        elif kind == "venetian": folds = [list(range(f, n, k)) for f in range(k)]
        else: at = np.cumsum([0] + [n // k + (f < n % k) for f in range(k)]); folds = [list(range(int(at[f]), int(at[f + 1]))) for f in range(k)]
        XX = [[mp.mpf(v) for v in r] for r in X]; yy = [mp.mpf(v) for v in y]; out = [[None] * n for _ in range(A)]
        for te in folds:
            tr = [i for i in range(n) if i not in te]; N = len(tr); m = [F(XX[i][j] for i in tr) / N for j in range(p)]; my = F(yy[i] for i in tr) / N
            sdof = lambda v, c: (mp.sqrt(F((q - c) ** 2 for q in v) / (N - 1)) or mp.mpf(1)) if o["scale"] else mp.mpf(1)
            sd = [sdof([XX[i][j] for i in tr], m[j]) for j in range(p)]; sy = sdof([yy[i] for i in tr], my)
            Z = [[(XX[i][j] - m[j]) / sd[j] for j in range(p)] for i in tr]; f = [(yy[i] - my) / sy for i in tr]; new = {i: [(XX[i][j] - m[j]) / sd[j] for j in range(p)] for i in te}; got = {i: my for i in te}
            for a in range(A):
                w = [F(Z[i][j] * f[i] for i in range(N)) for j in range(p)]; L = mp.sqrt(F(v * v for v in w)); w = [v / L for v in w]
                t = [F(Z[i][j] * w[j] for j in range(p)) for i in range(N)]; tt = F(v * v for v in t); P = [F(Z[i][j] * t[i] for i in range(N)) / tt for j in range(p)]; q = F(f[i] * t[i] for i in range(N)) / tt
                Z = [[Z[i][j] - t[i] * P[j] for j in range(p)] for i in range(N)]; f = [f[i] - t[i] * q for i in range(N)]
                for i in te:
                    s = F(new[i][j] * w[j] for j in range(p)); got[i] += s * q * sy; new[i] = [new[i][j] - s * P[j] for j in range(p)]; out[a][i] = got[i]
        return [v for r in out for v in r]
POST["plsCvFlat"] = plscv_post

import mpmath as mp
import pandas as pd
# ---- wave 7 (PLOT2_SPEC 7.1, 7.2): the charts' numbers against exact rationals, 30-digit mpmath, pandas and SciPy
from fractions import Fraction as _Fr
def _vals7(n):
    """Values as a chart takes them: spread over scales, sometimes on a large offset, with ties now and then."""
    v = rng.normal(0, 1, n) * lognum(-3, 3) + float(edge([0.0, 1e6, -1e3], lambda: rng.uniform(-50, 50)))
    if rng.random() < 0.2: v = np.round(v, int(rng.integers(0, 3)))
    return v
def _tq7(p, nu):
    """Student's t upper quantile at 30 digits (SciPy's t.isf is 7e-15 off at 6 degrees of freedom and p 0.005)."""
    with mp.workdps(30):
        f = lambda t: mp.betainc(mp.mpf(nu) / 2, mp.mpf(1) / 2, 0, nu / (nu + t * t), regularized=True) / 2 - mp.mpf(p)
        return float(mp.findroot(f, mp.mpf(float(stats.t.isf(p, nu)))))
def _msd7(x):
    F = [_Fr(float(t)) for t in x]; n = len(F); m = sum(F) / n
    var = sum((t - m) ** 2 for t in F) / (n - 1) if n > 1 else None
    return float(m), (math.sqrt(float(var)) if var is not None else None), m, var
@gen("catSummary", 1e-14, 0.3)
def _():
    n = int(edge([1, 2, 3], lambda: int(rng.integers(2, 300)))); x = _vals7(n); stat = str(rng.choice(["mean", "median", "sum", "count"]))
    err = str(rng.choice(["sd", "se", "ci"] if stat == "mean" else ["iqr", "ci"] if stat == "median" else ["none"])); conf = float(rng.choice([0.9, 0.95, 0.99]))
    w = {"n": n}
    if stat == "count": w["v"] = n
    elif stat == "sum": w["v"] = float(sum(_Fr(float(t)) for t in x))
    elif stat == "median":
        s = np.sort(x); w["v"] = float(np.median(x))
        if err == "iqr": w["lo"], w["hi"] = float(np.percentile(x, 25)), float(np.percentile(x, 75))
        else:
            a1 = (1 - conf) / 2; k = 0
            while k + 1 <= n and stats.binom.cdf(k, n, 0.5) <= a1: k += 1
            w["lo"], w["hi"] = (float(s[k - 1]), float(s[n - k])) if k >= 1 else (None, None)
    else:
        m, sd, _, _ = _msd7(x); w["v"] = m
        if sd is not None:
            h = sd if err == "sd" else sd / math.sqrt(n) if err == "se" else _tq7((1 - conf) / 2, n - 1) * sd / math.sqrt(n)
            w["lo"], w["hi"] = m - h, m + h
    w["sc"] = float(max(np.max(np.abs(x)), 1e-300))
    return [x.tolist(), {"stat": stat, "err": err, "conf": conf}], w
def cats_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or out.get("n") != w["n"]: return float("inf"), f"refused or N differs: {str(out)[:80]}"
    e = 0.0
    for k in ("v", "lo", "hi"):
        if k not in w: continue
        if (w[k] is None) != (out.get(k) is None): return float("inf"), f"{k}: {out.get(k)} where {w[k]}"
        if w[k] is not None: e = max(e, abs(val(out[k]) - w[k]) / w["sc"])
    return e, f"the statistic and interval {e:.2e} of the largest |value|"
POST["catSummary"] = cats_post
@gen("pieSlices", 1e-15, 0.3)
def _():
    n = int(rng.integers(1, 120)); v = (10 ** rng.uniform(-3, 3, n) * lognum(-200, 200)).tolist()
    for _ in range(int(rng.integers(0, 3))): v[int(rng.integers(n))] = float(rng.choice([0.0, -1.0]))
    sort = str(rng.choice(["data", "desc"])); keep = [(i, x) for i, x in enumerate(v) if x > 0]
    if not keep: raise ValueError("no slice")
    if sort == "desc": keep.sort(key=lambda z: (-z[1], z[0]))
    tot = sum(_Fr(x) for _, x in keep); acc = _Fr(0); sl = []
    for i, x in keep:
        a = acc / tot; acc += _Fr(x); sl.append([i, float(_Fr(x) / tot), float(a), float(acc / tot)])
    return [[{"i": i, "v": x} for i, x in enumerate(v)], sort], {"sl": sl, "left": len(v) - len(keep)}
def pie_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "slices" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    S = out["slices"]
    if [s["i"] for s in S] != [q[0] for q in w["sl"]] or out.get("left") != w["left"]: return float("inf"), "the slices differ"
    e = max(max(abs(val(s["share"]) - q[1]), abs(val(s["a"]) - q[2]), abs(val(s["b"]) - q[3])) for s, q in zip(S, w["sl"]))
    return e, f"shares and ends {e:.2e} of a turn"
POST["pieSlices"] = pie_post
@gen("blandAltman", 1e-14, 0.3)
def _():
    n = int(edge([3, 4], lambda: int(rng.integers(3, 200)))); t = rng.uniform(1, 100, n) * lognum(-2, 4) + float(edge([0.0, 1e6], lambda: 0.0))
    a = t + rng.normal(0, 1, n) * lognum(-3, 0) * np.mean(np.abs(t)) * 0.01; b = t * (1 + rng.normal(0, 0.01)) + rng.normal(0, 1, n) * lognum(-3, 0) * np.mean(np.abs(t)) * 0.01
    mode = str(rng.choice(["diff", "ratio", "pct"])); conf = float(rng.choice([0.9, 0.95, 0.99]))
    d = a - b if mode == "diff" else a / b if mode == "ratio" else (a - b) / ((a + b) / 2) * 100
    m, sd, M, V = _msd7(d)
    if not sd: raise ValueError("no spread")
    z = float(stats.norm.isf((1 - conf) / 2)); t_ = _tq7((1 - conf) / 2, n - 1)
    return [a.tolist(), b.tolist(), {"mode": mode, "conf": conf}], {"bias": m, "sd": sd, "lo": m - z * sd, "hi": m + z * sd, "bci": [m - t_ * sd / math.sqrt(n), m + t_ * sd / math.sqrt(n)],
             "lci": [m - z * sd - t_ * sd * math.sqrt(3 / n), m - z * sd + t_ * sd * math.sqrt(3 / n)], "sc": max(abs(m), sd)}
def ba_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "bias" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(abs(val(out[k]) - w[k]) for k in ("bias", "sd", "lo", "hi")) / w["sc"]
    e = max(e, *(abs(val(out["biasCI"][i]) - w["bci"][i]) / w["sc"] for i in (0, 1)), *(abs(val(out["loCI"][i]) - w["lci"][i]) / w["sc"] for i in (0, 1)))
    return e, f"bias, limits and intervals {e:.2e} of max(|bias|, SD)"
POST["blandAltman"] = ba_post
@gen("metaAnalysis", 1e-13, 0.3)
def _():
    k = int(edge([2, 3], lambda: int(rng.integers(2, 60)))); se = rng.uniform(0.05, 1, k) * lognum(-2, 2); tau = float(edge([0.0], lambda: rng.uniform(0, 2))) * np.median(se)
    y = rng.normal(float(rng.uniform(-3, 3)), 1, k) * tau + rng.normal(0, 1, k) * se + float(rng.uniform(-5, 5)) * np.median(se); conf = float(rng.choice([0.9, 0.95, 0.99]))
    with mp.workdps(40):
        Y = [mp.mpf(float(t)) for t in y]; Vv = [mp.mpf(float(t)) ** 2 for t in se]; W = [1 / t for t in Vv]; sw = mp.fsum(W)
        yF = mp.fsum(w_ * t for w_, t in zip(W, Y)) / sw; Q = mp.fsum(w_ * (t - yF) ** 2 for w_, t in zip(W, Y)); df = k - 1
        C = sw - mp.fsum(w_ * w_ for w_ in W) / sw; tau2 = max(mp.mpf(0), (Q - df) / C); z = mp.mpf(float(stats.norm.isf((1 - conf) / 2)))
        def pool(Ws):
            s = mp.fsum(Ws); est = mp.fsum(w_ * t for w_, t in zip(Ws, Y)) / s; sE = 1 / mp.sqrt(s); return [float(est), float(sE), float(est - z * sE), float(est + z * sE)]
        F = pool(W); R = pool([1 / (t + tau2) for t in Vv]); I2 = float(max(0, (Q - df) / Q) * 100) if Q > 0 else 0.0
    return [y.tolist(), (se ** 2).tolist(), {"conf": conf}], {"F": F, "R": R, "Q": float(Q), "tau2": float(tau2), "I2": I2, "sc": float(np.max(np.abs(y))), "v0": float(np.min(se ** 2))}
def meta_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "fixed" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = 0.0
    for key, W in (("fixed", w["F"]), ("random", w["R"])):
        o = out[key]; e = max(e, *(abs(val(o[k]) - W[i]) / max(w["sc"], W[1]) for i, k in enumerate(("est", "se", "lo", "hi"))))
    e = max(e, abs(val(out["Q"]) - w["Q"]) / max(w["Q"], 1), abs(val(out["tau2"]) - w["tau2"]) / max(w["tau2"], w["v0"]), abs(val(out["I2"]) - w["I2"]) / 100)
    return e, f"pooled estimates, Q, tau2 and I2 {e:.2e}"
POST["metaAnalysis"] = meta_post
@gen("paretoOf", 1e-15, 0.2)
def _():
    n = int(rng.integers(1, 200)); L = [f"k{j}" for j in range(int(rng.integers(1, 15)))]; keys = [str(rng.choice(L)) if rng.random() > 0.05 else None for _ in range(n)]
    vals = None if rng.random() < 0.4 else [float(np.round(rng.uniform(0, 100), int(rng.integers(0, 3)))) if rng.random() > 0.03 else None for _ in range(n)]
    df = pd.DataFrame({"k": keys, "v": vals if vals is not None else [1.0] * n}); df = df[df["k"].notna() & df["v"].notna()]
    if not len(df) or df["v"].sum() == 0: raise ValueError("nothing")
    order = {k: i for i, k in enumerate(dict.fromkeys(df["k"]))}
    g = df.groupby("k", sort=False)["v"].sum().reset_index(); g["o"] = g["k"].map(order); g = g.sort_values(["v", "o"], ascending=[False, True], kind="stable")
    tot = sum(_Fr(float(t)) for t in df["v"]); acc = _Fr(0); rows = []
    for r in g.itertuples():
        s = sum(_Fr(float(t)) for t in df[df["k"] == r.k]["v"]); acc += s; rows.append([r.k, float(s), float(s / tot * 100), float(acc / tot * 100)])
    return [keys, vals], {"rows": rows}
def par_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "rows" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    if [r["key"] for r in out["rows"]] != [q[0] for q in w["rows"]]: return float("inf"), "the order differs"
    e = max(max(abs(val(r["v"]) - q[1]) / max(abs(q[1]), 1e-300), abs(val(r["pct"]) - q[2]) / 100, abs(val(r["cum"]) - q[3]) / 100) for r, q in zip(out["rows"], w["rows"]))
    return e, f"sums and shares {e:.2e}"
POST["paretoOf"] = par_post
@gen("qqData", 3e-14, 0.3)
def _():
    dist = str(rng.choice(["normal", "lognormal", "exp", "weibull", "gamma"])); n = int(edge([3, 4], lambda: int(rng.integers(3, 150))))
    x = np.sort(rng.normal(float(rng.uniform(-5, 5)), 1, n) * lognum(-2, 2) if dist == "normal" else (rng.weibull(float(rng.uniform(0.6, 4)), n) if dist == "weibull" else rng.gamma(float(rng.uniform(0.5, 8)), 1, n) if dist == "gamma" else rng.lognormal(0, float(rng.uniform(0.2, 1.5)), n)) * lognum(-2, 3))
    if len(set(x.tolist())) < 2: raise ValueError("one value")
    pk = str(rng.choice(["r", "blom", "filliben", "weibull", "hazen"])); i = np.arange(1, n + 1)
    p = {"blom": (i - 0.375) / (n + 0.25), "weibull": i / (n + 1), "hazen": (i - 0.5) / n}.get(pk)
    if pk == "filliben": p = np.empty(n); p[-1] = 0.5 ** (1 / n); p[0] = 1 - p[-1]; p[1:-1] = (np.arange(2, n) - 0.3175) / (n + 0.365)
    if pk == "r": a = 0.375 if n <= 10 else 0.5; p = (i - a) / (n + 1 - 2 * a)
    with mp.workdps(30):
        X = [mp.mpf(float(t)) for t in x]
        if dist == "normal": m, s = _msd7(x)[:2]; Q = lambda u: m + s * stats.norm.ppf(u)
        elif dist == "lognormal": L = np.log(x); m, s = _msd7(L)[:2]; Q = lambda u: np.exp(m + s * stats.norm.ppf(u))
        elif dist == "exp": lam = 1 / float(mp.fsum(X) / n); Q = lambda u: -np.log1p(-u) / lam
        elif dist == "weibull":
            Lg = [mp.log(t) for t in X]; mL = mp.fsum(Lg) / n; g = lambda k: mp.fsum(t ** k * l for t, l in zip(X, Lg)) / mp.fsum(t ** k for t in X) - 1 / k - mL
            k = mp.findroot(g, mp.mpf(stats.weibull_min.fit(x, floc=0)[0])); sc = float((mp.fsum(t ** k for t in X) / n) ** (1 / k)); k = float(k); Q = lambda u: stats.weibull_min.ppf(u, k, scale=sc)
        else:
            mm = mp.fsum(X) / n; s_ = mp.log(mm) - mp.fsum(mp.log(t) for t in X) / n; a = mp.findroot(lambda a: mp.log(a) - mp.digamma(a) - s_, mp.mpf(stats.gamma.fit(x, floc=0, method="MLE")[0]))
            sc = float(mm / a); a = float(a); Q = lambda u: stats.gamma.ppf(u, a, scale=sc)
    return [x.tolist(), {"dist": dist, "pos": pk, "conf": 0.95}], {"x": np.asarray(Q(p), float).tolist(), "sc": float(np.max(np.abs(x)))}
def qq_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "x" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(abs(val(a) - b) for a, b in zip(out["x"], w["x"])) / w["sc"]
    return e, f"quantiles {e:.2e} of the largest |value|"
POST["qqData"] = qq_post

# Polar graphs (PLOT2_SPEC 7.3): a random frame (unit, zero, direction, hole, sector, turn of the pan, radial range far from 0 or not,
# a box of any shape), random points and screen points; the places and the inverse against plot2_polar.py's mpmath, relative to the
# largest coordinate (a narrow sector's radius runs to 10^5 px, its centre as far off the box, where a double's last bit is 10^-11 px).
@gen("polarFlat", 4e-15, 0.3)
def _():
    import plot2_polar as PP
    unit = str(rng.choice(["deg", "rad", "grad"])); turn = PP.TURN_D[unit]
    r0 = float(edge([0.0, -3.0], lambda: float(rng.uniform(-1, 1) * lognum(-3, 6)))); r1 = r0 + float(lognum(-4, 4))
    sec = rng.random() < 0.5; t0 = float(rng.uniform(-turn, turn)) if sec else None; t1 = (t0 + float(rng.uniform(0.002, 0.999)) * turn) if sec else None
    o = dict(unit=unit, zero=str(rng.choice(["e", "n", "w", "s"])), cw=bool(rng.random() < 0.5), hole=float(rng.choice([0.0, rng.uniform(0, 0.8)])),
             r0=r0, r1=r1, t0=t0, t1=t1, rot=float(rng.choice([0.0, rng.uniform(-720, 720)])))
    box = [float(rng.uniform(0, 80)), float(rng.uniform(0, 80)), float(lognum(1, 3.5)), float(lognum(1, 3.5))]
    F = PP.frame(o, box); n = int(rng.integers(1, 60))
    pts = [[float(rng.uniform(-2 * turn, 3 * turn)), float(rng.uniform(r0 - 0.1 * (r1 - r0), r1 + 0.1 * (r1 - r0)))] for _ in range(n)]
    xy = []
    for t, r in pts:
        q = PP.fwd(F, t, r); xy.append(None if q is None else [float(q[0]), float(q[1])])
    scr = [[float(F["cx"] + F["R"] * rng.uniform(-1, 1)), float(F["cy"] + F["R"] * rng.uniform(-1, 1))] for _ in range(20)]
    iv = [[float(v) for v in PP.inv(F, x, y)] for x, y in scr]
    return [o, box, pts, scr], {"F": [float(F["cx"]), float(F["cy"]), float(F["R"])], "xy": xy, "iv": iv, "turn": turn, "sp": r1 - r0, "R": float(F["R"])}
def polar_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "xy" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(abs(val(out[k]) - v) for k, v in zip(("cx", "cy", "R"), w["F"])); at = "the frame"
    for q, wq in zip(out["xy"], w["xy"]):
        if (q is None) != (wq is None): return float("inf"), f"a point has a place in one and none in the other: {q} against {wq}"
        if q is not None:
            d = math.hypot(val(q[0]) - wq[0], val(q[1]) - wq[1])
            if d > e: e, at = d, "a place"
    for q, wq in zip(out["iv"], w["iv"]):
        dt = abs(val(q[0]) - wq[0]) % w["turn"]; dt = min(dt, w["turn"] - dt) / w["turn"] * 2 * math.pi * wq[2] * w["R"]
        d = max(dt, max(0.0, abs(val(q[1]) - wq[1]) - math.ulp(wq[1])) / w["sp"] * w["R"] * (1 - c["args"][0]["hole"]))  # r's span is R(1 - hole) px; r far from 0: its own last bit allowed
        if d > e: e, at = d, "an inverse"
    sc = max(abs(w["F"][0]), abs(w["F"][1])) + w["R"]  # the largest coordinate: its last bit is what the doubles can do
    return e / sc, f"{at}: {e:.2e} px, {e / sc:.2e} of the largest coordinate"
POST["polarFlat"] = polar_post
# Ternary graphs (PLOT2_SPEC 7.4): a random box, rows of parts of any size (some below 0, missing, or summing to 0), the grid and ticks
# at random values, screen points inside and out; against plot2_ternary.py's mpmath, relative to the largest coordinate (an inverse's
# parts as the pixels they move a point by: times the side).
@gen("ternFlat", 4e-15, 0.3)
def _():
    import plot2_ternary as PT
    box = [float(rng.uniform(-50, 80)), float(rng.uniform(-50, 80)), float(lognum(0.5, 3.6)), float(lognum(0.5, 3.6))]
    F = PT.frame(box); n = int(rng.integers(1, 50)); sc = lognum(-150, 150)
    rows = [[float(v) for v in rng.dirichlet([float(rng.uniform(0.2, 3))] * 3) * sc * lognum(-3, 3)] for _ in range(n)]
    for _ in range(int(rng.integers(0, 4))):
        r = rows[int(rng.integers(n))]; r[int(rng.integers(3))] = rng.choice([-1.0, 0.0, None]) if rng.random() < 0.7 else -float(lognum(-300, 0))
    vs = sorted(float(v) for v in rng.uniform(0, 1, int(rng.integers(1, 12)))); cw = bool(rng.random() < 0.5)
    scr = [[float(F["B"][0] + F["side"] * rng.uniform(-0.2, 1.2)), float(F["B"][1] - F["h"] * rng.uniform(-0.2, 1.2))] for _ in range(20)]
    W = PT.flat(F, rows, vs, cw, scr)
    return [box, rows, vs, cw, scr], dict(W, sc=float(max(abs(F["A"][0]), abs(F["A"][1]), abs(F["C"][0]), abs(F["C"][1]))), side=float(F["side"]))
def tern_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "xy" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    d2 = lambda a, b: math.hypot(val(a[0]) - b[0], val(a[1]) - b[1])
    e = max(d2(out[k], w[k]) for k in "ABC"); at = "the frame"
    for q, wq in zip(out["xy"], w["xy"]):
        if (q is None) != (wq is None): return float("inf"), f"a row has a place in one and none in the other: {q} against {wq}"
        if q is not None and d2(q, wq) > e: e, at = d2(q, wq), "a place"
    for k in range(3):
        for g, wg, t, wt in zip(out["grid"][k], w["grid"][k], out["tick"][k], w["tick"][k]):
            d = max(d2(g[0], wg[0]), d2(g[1], wg[1]), d2(t, wt), w["side"] * math.hypot(val(t[2]) - wt[2], val(t[3]) - wt[3]))  # a direction: over the side
            if d > e: e, at = d, "a grid line or tick"
    for q, wq in zip(out["inv"], w["inv"]):  # a part off by d is d times the side off on the screen
        d = max(abs(val(a) - b) for a, b in zip(q, wq)) * w["side"]
        if d > e: e, at = d, "an inverse"
    e /= w["sc"]
    return e, f"{at}: {e:.2e} of the largest coordinate"
POST["ternFlat"] = tern_post
# Vectors and radar charts (PLOT2_SPEC 7.5): random arrows (angles of many turns, lengths of either sign and any scale) and radar
# frames (any box, 3 to 60 spokes, values in and out of the range); against plot2_vectors.py's mpmath, relative to the largest coordinate.
@gen("vecFlat", 1.5e-15, 0.3)
def _():
    import plot2_vectors as PV
    unit = str(rng.choice(["deg", "rad"])); k = float(lognum(-3, 2)); n = int(rng.integers(1, 40)); h = float(rng.uniform(2, 20)); w = float(rng.uniform(1, 15))
    T = 360 if unit == "deg" else 2 * math.pi
    rows = [[float(rng.uniform(-100, 3000)), float(rng.uniform(-100, 3000)), float(rng.uniform(-20, 20) * T), float(rng.uniform(-1, 1) * lognum(-3, 3))] for _ in range(n)]
    W = PV.vec_flat(rows, k, unit, h, w)
    sc = max([max(abs(r[0]), abs(r[1])) for r in rows] + [max(abs(q["e"][0]), abs(q["e"][1])) for q in W if q])
    return [rows, k, unit, h, w], {"w": W, "sc": sc}
def vec_post(c, out):
    w = c["want"]
    if not isinstance(out, list): return float("inf"), f"refused: {str(out)[:80]}"
    e = 0.0
    for q, wq in zip(out, w["w"]):
        if (q is None) != (wq is None): return float("inf"), "an arrow has an end in one and none in the other"
        if q is None: continue
        e = max(e, math.hypot(val(q["e"][0]) - wq["e"][0], val(q["e"][1]) - wq["e"][1]))
        if (q["head"] is None) != (wq["head"] is None): return float("inf"), "a head in one and none in the other"
        if q["head"]: e = max(e, max(math.hypot(val(a[0]) - b[0], val(a[1]) - b[1]) for a, b in zip(q["head"], wq["head"])))
    return e / w["sc"], f"ends and heads {e / w['sc']:.2e} of the largest coordinate"
POST["vecFlat"] = vec_post
@gen("radarFlat", 1.5e-15, 0.3)
def _():
    import plot2_vectors as PV
    box = [float(rng.uniform(-50, 80)), float(rng.uniform(-50, 80)), float(lognum(0.5, 3.6)), float(lognum(0.5, 3.6))]; K = int(rng.integers(3, 61))
    lo = float(rng.uniform(-1, 1) * lognum(-3, 6)); hi = lo + float(lognum(-3, 6))
    vals = [[int(rng.integers(K)), float(rng.uniform(lo - 0.1 * (hi - lo), hi + 0.1 * (hi - lo)))] for _ in range(int(rng.integers(1, 60)))]
    F = PV.radar_frame(box); pts = []
    for kk, v in vals:
        q = PV.radar_place(F, kk, K, v, lo, hi); pts.append(None if q is None else [float(q[0]), float(q[1])])
    return [box, K, vals, lo, hi], {"F": [float(F["cx"]), float(F["cy"]), float(F["R"])], "pts": pts, "sc": float(max(abs(F["cx"]), abs(F["cy"])) + F["R"])}
def radar_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "pts" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(abs(val(out["F"][k]) - w["F"][i]) for i, k in enumerate(("cx", "cy", "R")))
    for q, wq in zip(out["pts"], w["pts"]):
        if (q is None) != (wq is None):
            return float("inf"), f"a value has a place in one and none in the other: {q} against {wq}"
        if q is not None: e = max(e, math.hypot(val(q[0]) - wq[0], val(q[1]) - wq[1]))
    return e / w["sc"], f"{e / w['sc']:.2e} of the largest coordinate"
POST["radarFlat"] = radar_post
# 3D graphs (PLOT2_SPEC 7.8): a random view (any azimuth, of several turns, any elevation, perspective or not), proportions, ranges
# of any scale and offset, a plot area; points in and a little out of the box; against plot2_d3.py's mpmath (the rotation by its
# matrices), places relative to the largest coordinate, depths absolutely (the box's half diagonal is 1).
@gen("d3Flat", 2e-15, 0.3)
def _():
    import plot2_d3 as PD
    o = dict(az=float(rng.uniform(-400, 400)), el=float(rng.uniform(-90, 90)), persp=bool(rng.random() < 0.5), asp=[float(rng.uniform(0.2, 3)) for _ in range(3)])
    for q in ("rx", "ry", "rz"):
        off = float(rng.choice([0.0, 1.0, -1.0])) * float(lognum(-3, 9)); sc = float(lognum(-8, 8))
        sc = max(sc, abs(off) * 1e-9); o[q] = [off, off + sc]
    box = [float(rng.uniform(-50, 80)), float(rng.uniform(-50, 80)), float(lognum(1, 3.5)), float(lognum(1, 3.5))]
    F = PD.frame(o, box); pts = [[float(r[0] + u * (r[1] - r[0])) for r, u in zip((o["rx"], o["ry"], o["rz"]), rng.uniform(-0.2, 1.2, 3))] for _ in range(int(rng.integers(1, 40)))]
    want = []
    for q in pts: want += [float(v) for v in PD.proj(F, PD.norm(F, *q))]
    sc = max(abs(v) for i, v in enumerate(want) if i % 3 != 2)
    return [o, *box, pts], {"w": want, "sc": sc}
def d3_post(c, out):
    w = c["want"]
    if not isinstance(out, list) or len(out) != len(w["w"]): return float("inf"), f"refused: {str(out)[:80]}"
    e = 0.0
    for i, (a, b) in enumerate(zip(out, w["w"])):
        d = abs(val(a) - b) / (1 if i % 3 == 2 else w["sc"]); e = max(e, d)
    return e, f"{e:.2e} of the largest coordinate (or of the depth)"
POST["d3Flat"] = d3_post

# --- COVERAGE_SPEC C.10 to C.12: p adjusted, two columns' distribution, lifetimes
@gen("pAdjust", 1e-14, 0.3)
def _():
    from statsmodels.stats.multitest import multipletests
    p = np.minimum(1, rng.uniform(0, 1, int(rng.integers(1, 80))) ** float(rng.uniform(1, 12))); k = str(rng.choice(["bh", "holm", "bonf"])); return [p.tolist(), k], multipletests(p, method={"bh": "fdr_bh", "holm": "holm", "bonf": "bonferroni"}[k])[1].tolist()
def _rel_list(c, out):
    w = c["want"]
    if not isinstance(out, list) or len(out) != len(w): return float("inf"), f"refused: {str(out)[:80]}"
    e = max([abs(val(a) - b) / max(abs(b), 1e-300) if b else abs(val(a)) for a, b in zip(out, w)] or [0]); return e, f"worst {e:.2e}"
POST["pAdjust"] = _rel_list
@gen("hist2d", 0, 0.3)
def _():
    n = int(edge([2, 3], lambda: int(rng.integers(2, 400)))); sx, sy = float(lognum(-6, 6)), float(lognum(-6, 6)); x = rng.normal(float(rng.uniform(-5, 5)), 1, n) * sx; y = rng.normal(float(rng.uniform(-5, 5)), 1, n) * sy
    if rng.random() < 0.4: x = np.round(x / sx * 4) / 4; y = np.round(y / sy * 4) / 4; ox, oy = {"rule": "w", "w": .25, "start": float(x.min())}, {"rule": "w", "w": .5, "start": float(y.min())}
    else: ox, oy = {"rule": "n", "n": int(rng.integers(1, 40))}, {"rule": "n", "n": int(rng.integers(1, 40))}
    return [x.tolist(), y.tolist(), ox, oy], {"x": x.tolist(), "y": y.tolist()}
def _hist2d_post(c, out):   # counted by NumPy on the edges Kurve chose
    if not isinstance(out, dict) or "z" not in out: return (0, "one value") if len(set(c["want"]["x"])) < 2 or len(set(c["want"]["y"])) < 2 else (float("inf"), f"refused: {str(out)[:80]}")
    z, _, _ = np.histogram2d(c["want"]["x"], c["want"]["y"], bins=[out["ex"], out["ey"]]); d = int(np.abs(z.T.ravel() - np.array(out["z"])).sum()); return d, f"{d} counted elsewhere"
POST["hist2d"] = _hist2d_post
@gen("kde2", 2e-12, 0.2)
def _():
    n = int(edge([3, 5], lambda: int(rng.integers(3, 200)))); r = float(rng.uniform(-.97, .97)); u, v = rng.normal(size=n), rng.normal(size=n); sx, sy = float(lognum(-4, 4)), float(lognum(-4, 4)); x, y = (float(rng.uniform(-100, 100)) + u) * sx, (float(rng.uniform(-100, 100)) + r * u + math.sqrt(1 - r * r) * v) * sy
    bw = None if rng.random() < .6 else [float(rng.uniform(.1, 1)) * sx, float(rng.uniform(.1, 1)) * sy]; nx, ny = int(rng.integers(2, 20)), int(rng.integers(2, 20)); g = [float(x.min() - sx * .5), float(x.max() + sx * .5), float(y.min() - sy * .5), float(y.max() + sy * .5)]
    L = np.longdouble; X, Y = x.astype(L), y.astype(L)
    if bw is None: a, b = X - X.mean(), Y - Y.mean(); f2 = L(n) ** (-L(1) / 3) / (n - 1); A, B, C = (a * a).sum() * f2, (b * b).sum() * f2, (a * b).sum() * f2
    else: A, B, C = L(bw[0]) ** 2, L(bw[1]) ** 2, L(0)
    D = A * B - C * C; f = lambda s, t: np.exp(-((s - X) ** 2 * B - 2 * (s - X) * (t - Y) * C + (t - Y) ** 2 * A) / (2 * D)).sum() / (2 * L(np.pi) * np.sqrt(D) * n); gx, gy = np.linspace(g[0], g[1], nx), np.linspace(g[2], g[3], ny)
    return [x.tolist(), y.tolist(), {"bw": bw, "x0": g[0], "x1": g[1], "y0": g[2], "y1": g[3], "nx": nx, "ny": ny, "points": True}], {"z": [float(f(L(s), L(t))) for t in gy for s in gx], "d": [float(f(s, t)) for s, t in zip(X, Y)]}
def _kde2_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "z" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    top = max(w["d"]); e = max(np.abs(np.array(out["z"]) - w["z"]).max(), np.abs(np.array(out["d"]) - w["d"]).max()) / top; return e, f"{e:.2e} of the highest"
POST["kde2"] = _kde2_post
@gen("decimateY", 1e-10, 0.3)
def _():
    from scipy import signal
    q = int(rng.integers(2, 60)); n = int(rng.integers(max(40, 6 * q), 60 * q)); x = float(rng.uniform(-10, 10)) + np.cumsum(rng.normal(size=n)) * .1 + rng.normal(size=n); return [x.tolist(), q], signal.sosfiltfilt(signal.cheby1(9, 0.01, 0.8 / q, output="sos"), x)[::q].tolist()
def _dec_post(c, out):
    w = c["want"]
    if not isinstance(out, list) or len(out) != len(w): return float("inf"), f"refused: {str(out)[:80]}"
    e = max(abs(val(a) - b) for a, b in zip(out, w)) / max(1, max(abs(b) for b in w)); return e, f"{e:.2e} of the largest"
POST["decimateY"] = _dec_post
@gen("kmCurve", 1e-12, 0.3)
def _():
    import life_fixtures as LF
    n = int(edge([1, 2, 3], lambda: int(rng.integers(1, 120)))); h = float(lognum(-3, 6)); T, F = LF.units(n, float(rng.uniform(.5, 4)), h, float(rng.choice([0, .5, 1, 3])), h / 8 if rng.random() < .5 else None, rng=rng); conf, ci = float(rng.choice([.9, .95, .99])), str(rng.choice(["log", "loglog", "plain"])); return [T, F, {"conf": conf, "ci": ci}], LF.km(T, F, conf, ci)
def _rel(a, b): a = val(a); return (0 if a is None and b is None else float("inf")) if a is None or b is None else 0 if a == b else abs(a - b) / max(abs(b), 1e-300)
def _km_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "S" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    if [[a, b, d, e] for a, b, d, e in zip(out["t"], out["risk"], out["d"], out["c"])] != [r[:4] for r in w["rows"]]: return float("inf"), "the counts differ"
    e = max([max(_rel(out["S"][i], r[4]), _rel(out["se"][i], r[5]), abs((out["lo"][i] or 0) - (r[6] or 0)), abs((out["hi"][i] or 0) - (r[7] or 0))) for i, r in enumerate(w["rows"])]); m = max(_rel(out[k], v) for k, v in zip(("med", "mlo", "mhi"), w["med"])); q = max(_rel(out["mean"], w["mean"][0]), abs(out["semean"] - w["mean"][1]) / w["mean"][0]); return max(e, m, q), f"curve {e:.2e}, median {m:.2e}, mean {q:.2e}"
POST["kmCurve"] = _km_post
@gen("logrankTest", 1e-9, 0.2)
def _():
    import life_fixtures as LF
    from statsmodels.duration.survfunc import survdiff
    k = int(rng.integers(2, 5)); G = [LF.units(int(rng.integers(5, 60)), 1.5, 100 * float(rng.uniform(.5, 2)), float(rng.choice([0, 1])), 10 if rng.random() < .5 else None, rng=rng) for _ in range(k)]; kind = str(rng.choice(["logrank", "breslow", "tarone"]))
    if any(sum(f) < 1 for _, f in G): raise ValueError("no failure")
    x, _ = survdiff(np.concatenate([g[0] for g in G]), np.concatenate([g[1] for g in G]).astype(int), np.concatenate([[j] * len(g[0]) for j, g in enumerate(G)]), **({} if kind == "logrank" else {"weight_type": "gb" if kind == "breslow" else "tw"}))
    return [[{"T": g[0], "F": g[1]} for g in G], kind], {"X2": float(x), "p": float(stats.chi2.sf(x, k - 1))}
POST["logrankTest"] = lambda c, out: (float("inf"), str(out)[:80]) if "X2" not in out else ((e := max(_rel(out["X2"], c["want"]["X2"]), _rel(out["p"], c["want"]["p"]))), f"worst {e:.2e}")
@gen("weibLife", 1e-9, 0.04)
def _():
    import life_fixtures as LF
    b = float(lognum(-.4, 1.3)); h = float(lognum(-4, 6)); T, F = LF.units(int(rng.integers(4, 30)), b, h, float(rng.choice([0, 1, 1.5])), rng=rng)
    if sum(F) < 3: raise ValueError("too few failed")
    thr = None if rng.random() < .7 else float(min(t for t in T)) * .5; ci = str(rng.choice(["lr", "wald"])); conf = float(rng.choice([.9, .95, .99])); w = LF.weib(T, F, conf, thr, check=False); w["ci"] = ci; return [T, F, {"thr": thr, "conf": conf, "ci": ci, "shares": [.01, .1, .5]}], w
def _weib_post(c, out):
    w = c["want"]
    if not isinstance(out, dict) or "b" not in out: return float("inf"), f"refused: {str(out)[:80]}"
    e = max(_rel(out["b"], w["b"]), _rel(out["h"], w["h"]), _rel(out["seb"], w["se"][0]), _rel(out["seh"], w["se"][1]), _rel(out["mean"], w["mean"][0]), _rel(out["semean"], w["mean"][1]), *(max(_rel(q["t"], l[0]), _rel(q["se"], l[1])) for q, l in zip(out["life"], w["life"]))); m = 0.0
    if w["ci"] == "lr": m = max(*(_rel(out[k], v) for k, v in zip(("blo", "bhi", "hlo", "hhi"), w["lr"]["b"] + w["lr"]["h"])), *(max(_rel(q["lo"], l[0]), _rel(q["hi"], l[1])) for q, l in zip(out["life"], w["lr"]["life"])))
    return max(e, m), f"values {e:.2e}, limits {m:.2e}"
POST["weibLife"] = _weib_post

cases = []
ONLY = os.environ.get("ONLY")  # ONLY=name,name: those generators alone
for name, (f, tol) in GEN.items():
    if ONLY and name not in ONLY.split(","): continue
    for k in range(max(1, math.ceil(per * SHARE.get(name, 1.0)))):
        for _ in range(20):
            try:
                res = f(); args, want = res[0], res[1]; fn = res[2] if len(res) > 2 else name; break
            except Exception:
                continue
        else:
            continue
        cases.append({"id": len(cases), "fn": fn, "gen": name, "args": [a if isinstance(a, (list, dict)) or a is None else num(a) for a in args], "want": want if name in POST else num(want), "tol": tol, "k": k})

node = subprocess.run(["node", os.path.join(here, "run.mjs")] + sys.argv[3:4], input="\n".join(json.dumps(c) for c in cases),
                      capture_output=True, text=True, cwd=os.path.join(here, "..", ".."))
if node.returncode:
    print(node.stderr); sys.exit(1)
got = {}
for line in node.stdout.splitlines():
    r = json.loads(line)
    got[r["id"]] = r

def val(v):
    return float("nan") if v == "NaN" else float("inf") if v == "Infinity" else float("-inf") if v == "-Infinity" else v

fails, worst, shorts = [], {}, {}
for c in cases:
    r = got.get(c["id"], {"err": "no answer"})
    w = val(c["want"])
    if "err" in r:
        fails.append((c, f"error: {r['err']}")); continue
    if c["gen"] in POST:
        e, why = POST[c["gen"]](c, r["out"])
        if e > worst.get(c["gen"], (0, None))[0]: worst[c["gen"]] = (e, c)
        if not e <= c["tol"]: fails.append((c, why))
        continue
    g = val(r["out"]) if not isinstance(r["out"], (dict, list)) else r["out"]
    if not isinstance(g, float) and not isinstance(g, int):
        fails.append((c, f"not a number: {r['out']}")); continue
    if math.isnan(w) or math.isinf(w) or math.isnan(g) or math.isinf(g):
        ok = (math.isnan(w) and math.isnan(g)) or g == w
        e = 0.0 if ok else float("inf")
    else:
        d = abs(g - w)
        e = 0.0 if d == 0 else d / max(abs(w), 1e-300)
        if c["fn"] in ("lgammaFn", "lbeta"): e = d / max(1.0, abs(w))
        if c["fn"] in ("quantileSorted", "quantileType", "descStats@med", "descStats@mad"):  # a mix of two values: an ulp of the largest
            e = d / max(abs(w), max(abs(x) for x in c["args"][0]) * 2 ** -52, 1e-300)
        if c["fn"] in ("descStats@skew", "descStats@kurt"): e = d / max(abs(w), 1.0)  # differences of terms of order 1: absolute below 1
        if c["fn"] == "dagoTest@k2": e = d / max(abs(w), 1.0)  # a sum of two squared scores: absolute below 1
        if c["fn"] == "nctCdf": e = d  # absolute (targets.json)
        if c["fn"] == "powerAt@pw": e = d  # a power, absolutely (targets.json)
        if c["fn"] == "tukeySf": e = d / 10  # against SciPy: 1e-12 absolutely (the generator says why)
        if c["fn"] == "fxCalcAt": e = 0.0 if d <= c["args"][6] else d / max(abs(w), c["args"][6])  # within the error its double arithmetic may make
    if e > worst.get(c["gen"], (0, None))[0]:
        worst[c["gen"]] = (e, c)
    t = TARGET.get(c["gen"], {})
    if not e <= c["tol"]:
        if t.get("until") and e <= t["now"]:
            shorts[c["gen"]] = shorts.get(c["gen"], 0) + 1
        else:
            fails.append((c, f"error {e:.2e} past {c['tol']:.0e}{' and past ' + format(t['now'], '.0e') + ', where it stood' if t.get('until') else ''}: got {g!r}, the reference {w!r}"))

if os.environ.get("FUZZDUMP"):  # every failing case in full, to make it again
    json.dump([c for c, _ in fails], open(os.environ["FUZZDUMP"], "w"))
print(f"seed {seed}, {per} cases a function")
for name in GEN:
    e, c = worst.get(name, (0.0, None))
    n = sum(1 for f, _ in fails if f["gen"] == name)
    t = TARGET.get(name, {})
    state = "ok" if not n and not shorts.get(name) else (f"{n} FAILED" if n else f"{shorts[name]} short of target until slice {t['until']} (within {t['now']:.0e})")
    print(f"  {name:15} worst {e:.2e}  tolerance {GEN[name][1]:.0e}  {state}")
for name in GEN:
    e, c = worst.get(name, (0.0, None))
    if c is not None and name not in POST and not e <= c["tol"] and not (TARGET.get(name, {}).get("until") and e <= TARGET[name]["now"]):
        print(f"  worst {name}{tuple(c['args']) if len(json.dumps(c['args'])) < 160 else '(…)'}  case {c['k']}: got {val(got[c['id']].get('out'))!r}, the reference {val(c['want'])!r}")
for c, why in fails[:40]:
    print(f"  FAIL {c['fn']}{tuple(c['args']) if len(json.dumps(c['args'])) < 120 else '(…)'}  case {c['k']}: {why}")
if len(fails) > 40:
    print(f"  … and {len(fails) - 40} more")
sys.exit(1 if fails else 0)
