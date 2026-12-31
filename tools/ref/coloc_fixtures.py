"""Two scans of the same cells held against each other (FIJI_SPEC F.8d): the reference for colocFit and colocCostes, written again from the definitions
in NumPy and SciPy, and fixtures/coloc.json.

The surroundings' mean cell by cell (local_fixtures.level); the shot noise's variance of a cell less that mean from the sum over the mean's own cells; what is
bright by local_fixtures.threshold; r and Manders' shares as sums over the cells; their errors by making everything again without each piece; what chance gives
by moving B one shift at a time (numpy.roll, no FFT), the cells that meet counted; Costes' levels by trying the level of every cell from the top, each time with
numpy.corrcoef over the cells below either; the slope as scipy.odr's (numpy.linalg.svd of the centred values); Spearman's and Kendall's by scipy.stats; Costes'
shuffles with the same random numbers (mulberry32), the blocks laid out as a picture.

Usage: PYREF=… python3.13 -I tools/ref/coloc_fixtures.py
The fuzzer (tools/ref/diff-fuzz.py, colocFit) takes coloc and pair from here.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import scipy.stats as st
import local_fixtures as LFX
FW = 2 * math.sqrt(2) / (2 * math.sqrt(2 * math.log(2)))   # a spot's diameter over a Gaussian's FWHM

def mulberry(seed):
    a = seed & 0xffffffff
    def r():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xffffffff; t = a; t = ((t ^ (t >> 15)) * (t | 1)) & 0xffffffff; t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xffffffff)) & 0xffffffff
        return ((t ^ (t >> 14)) & 0xffffffff) / 4294967296
    return r
def jround(v): return math.floor(v + 0.5)
def inside(M, reg):   # the cells of a region, by their centres
    x, y = np.meshgrid(M["xs"], M["ys"])
    if not reg or reg["kind"] == "all": return np.ones(x.shape, bool)
    if reg["kind"] == "rect": return (x >= min(reg["x0"], reg["x1"])) & (x <= max(reg["x0"], reg["x1"])) & (y >= min(reg["y0"], reg["y1"])) & (y <= max(reg["y0"], reg["y1"]))
    P, r = reg["pts"], np.zeros(x.shape, bool)
    for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]):
        if y1 != y2: r ^= ((y1 > y) != (y2 > y)) & (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1)
    return r
def costes(a, b):
    X = np.c_[a - a.mean(), b - b.mean()]
    if not (X[:, 0] @ X[:, 1]) > 0: return None
    v = np.linalg.svd(X, full_matrices=False)[2][0]; m = v[1] / v[0]; q = b.mean() - m * a.mean(); t = np.minimum(a, (b - q) / m); last = None
    for T in np.unique(t)[::-1]:
        low = t < T; x, y = a[low], b[low]; last = T
        if low.sum() < 3 or np.ptp(x) == 0 or np.ptp(y) == 0 or np.corrcoef(x, y)[0, 1] <= 1e-11: break
    return dict(m=float(m), q=float(q), a=float(last), b=float(m * last + q), n=int((t >= last).sum()), up=t >= last)
def coloc(A, B, o):
    ny, nx = A["ny"], A["nx"]; px, py = abs(A["xs"][-1] - A["xs"][0]) / (nx - 1), abs(A["ys"][-1] - A["ys"][0]) / (ny - 1); dx, dy = (o["dc"],) * 2 if o.get("dc") else (o["d"] / px, o["d"] / py); fx, fy = dx / FW, dy / FW
    rad = dict(rc=1.5 * o["dc"]) if o.get("dc") else dict(r=1.5 * o["d"]); D = LFX.disc(1.5 * dx, 1.5 * dy); H, W = D.shape[0] // 2, D.shape[1] // 2; Z, f, v = [], [], []
    for M in (A, B):
        z, T, _ = LFX.level(M, dict(rule="mean", **rad)); s = np.full(z.shape, np.nan); noise = M.get("noise", "scatter")
        if noise == "scatter": lit = LFX.threshold(M, dict(rule="mean", by=3, byn=True, noise="scatter", min=1, **rad))["mask"] if LFX.scatters(M) else []; one = sigma(z, np.array([q == 255 for q in lit]).reshape(ny, nx) if lit else np.zeros(z.shape, bool))
        for j in range(ny):
            for i in range(nx):
                if not np.isfinite(z[j, i]): continue
                y0, y1, x0, x1 = max(0, j - H), min(ny, j + H + 1), max(0, i - W), min(nx, i + W + 1); w = z[y0:y1, x0:x1]; k = D[y0 - j + H:y1 - j + H, x0 - i + W:x1 - i + W] & np.isfinite(w); n = k.sum()
                c = np.where(k, -1.0 / n, 0.0); c[j - y0, i - x0] += 1   # the cell less the mean, as weights on the cells
                e = np.full(w.shape, one ** 2) if noise == "scatter" else np.where(k, w, 0) / (M["t"] if noise == "rate" else 1)
                s[j, i] = (c * c * e).sum()
                if noise != "scatter": s[j, i] = max(0.0, s[j, i] + (M.get("w2", 1.0) - 1) * z[j, i] / (M["t"] if noise == "rate" else 1))   # a scan read between its cells: the cell's own share is less
        Z.append(z); f.append(z - T); v.append(s)
    use = np.isfinite(f[0]) & np.isfinite(f[1]) & inside(A, o.get("region")); yy, xx = np.nonzero(use); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1; a, b = Z[0][use], Z[1][use]; C = costes(a, b); lev = o.get("lev", "local"); m, li = [], []
    for k, M in enumerate((A, B)):
        if lev == "local":
            q = LFX.threshold(M, dict(rule="mean", by=o.get("by", 3), byn=True, noise=M.get("noise", "scatter"), t=M.get("t"), min=max(1, jround(0.3 * math.pi / 4 * fx * fy)), **rad)); on = np.array([c == 255 for c in q["mask"]]).reshape(ny, nx) & use; light = f[k]
        else: L = (C["a"], C["b"]) if lev == "costes" else (o["la"], o["lb"]); on = use & (np.where(use, Z[k], -np.inf) >= L[k] - 1e-9 * abs(L[k])); light = Z[k]
        m.append(on); li.append(np.where(on, light, 0.0))
    def three(w, B=1, sh=None):   # over the cells w; sh: B moved by a shift within the box
        g = [q[y0:y1, x0:x1] for q in (w, f[0], v[0], m[0], li[0])]; h = [q[y0:y1, x0:x1] for q in (w, f[1], v[1], m[1], li[1])]
        if sh is not None: h = [np.roll(q, (-sh[1], -sh[0]), (0, 1)) for q in h]
        u = g[0] & h[0]; n = u.sum(); p, q = g[1][u], h[1][u]
        cv = np.mean((p - p.mean()) * (q - q.mean())); return n, cv, p.var(), q.var(), g[2][u].mean(), h[2][u].mean(), g[4][u & h[3]].sum(), g[4][u].sum(), h[4][u & g[3]].sum(), h[4][u].sum()
    div = lambda p, q: float(p / q) if q > 0 else None
    def vals(t): _, cv, p, q, np_, nq, l, L, k, K = t; return [float(cv / math.sqrt((p - np_) * (q - nq))) if p > np_ and q > nq else None, div(l, L), div(k, K)]
    whole = three(use); val = vals(whole); K = 6; h, w = y1 - y0, x1 - x0; J = []
    for r in range(K):
        for c in range(K):
            out = use.copy(); R = [j for j in range(h) if j * K // h == r]; S = [i for i in range(w) if i * K // w == c]
            if not R or not S or not use[y0 + R[0]:y0 + R[-1] + 1, x0 + S[0]:x0 + S[-1] + 1].any(): continue
            out[y0 + R[0]:y0 + R[-1] + 1, x0 + S[0]:x0 + S[-1] + 1] = False; J.append(vals(three(out)))
    se = []
    for k in range(3): q = np.array([j[k] for j in J if j[k] is not None]); se.append(float(math.sqrt((len(q) - 1) / len(q) * ((q - q.mean()) ** 2).sum())) if val[k] is not None and len(q) >= 4 else None)
    gain = math.sqrt(whole[2] * whole[3] / ((whole[2] - whole[4]) * (whole[3] - whole[5]))) if val[0] is not None else 1.0; far, rs = [[], [], []], {}
    for sy in range(-((h - 1) // 2), h // 2 + 1):
        for sx in range(-((w - 1) // 2), w // 2 + 1):
            t = three(use, sh=(sx, sy))
            if t[0] < use.sum() / 2 or not (t[2] > 1e-9 * whole[2] and t[3] > 1e-9 * whole[3]): continue
            r = gain * t[1] / math.sqrt(t[2] * t[3]); rs[sx, sy] = r
            if math.hypot(sx / fx, sy / fy) > 2: far[0].append(r); far[1].append(div(t[6], t[7])); far[2].append(div(t[8], t[9]))
    ch = []
    for k in range(3):
        q = np.array([x for x in far[k] if x is not None]); ch.append(dict(n=len(q), mean=float(q.mean()), sd=float(q.std(ddof=1)) if len(q) > 1 else 0.0, ge=int((q >= val[k] - 1e-9).sum())) if val[k] is not None and len(far[0]) >= 20 and len(q) else None)
    best = None
    if val[0] is not None: (sx, sy), r = max(rs.items(), key=lambda q: q[1]); best = dict(ix=sx, iy=sy, r=float(r))
    pr = lambda p, q: float(np.corrcoef(p, q)[0, 1]) if len(p) > 2 and np.ptp(p) > 0 and np.ptp(q) > 0 else None
    c2 = dict(r=pr(a, b), icq=float(np.mean((a - a.mean()) * (b - b.mean()) > 0) - 0.5), rho=float(st.spearmanr(a, b)[0]), tau=float(st.kendalltau(a, b)[0]))
    if C: up = C["up"]; c2.update(m=C["m"], q=C["q"], a=C["a"], b=C["b"], above=pr(a[up], b[up]), below=pr(a[~up], b[~up]), tm1=div(a[b >= C["b"] - 1e-12 * abs(C["b"])].sum(), a.sum()), tm2=div(b[a >= C["a"]].sum(), b.sum()))
    bw, bh = max(1, jround(fx)), max(1, jround(fy)); tiles = [(y, x) for y in range(y0, y1 - bh + 1, bh) for x in range(x0, x1 - bw + 1, bw) if use[y:y + bh, x:x + bw].all()]
    if len(tiles) >= 8:
        cut = lambda z: np.array([z[y:y + bh, x:x + bw] for y, x in tiles]); P, Q = cut(Z[0]), cut(Z[1]); rnd = mulberry(1); order = list(range(len(tiles))); r0 = np.corrcoef(P.ravel(), Q.ravel())[0, 1]; lt = 0; R = o.get("R", 200)
        for _ in range(R):
            for i in range(len(order) - 1, 0, -1): j = int(rnd() * (i + 1)); order[i], order[j] = order[j], order[i]
            lt += bool(np.corrcoef(P.ravel(), Q[order].ravel())[0, 1] < r0 - 1e-12)
        c2["p"] = lt / R
    return dict(n=int(use.sum()), r=val[0], m1=val[1], m2=val[2], se=se, chance=ch, best=best, na=int(m[0].sum()), nb=int(m[1].sum()), nab=int((m[0] & m[1]).sum()), c2=c2)
def sigma(z, lit):   # Immerkaer's, over the cells with no bright one about them; over all when under a fifth of the scan is left
    import scipy.ndimage as nd
    ok = np.isfinite(z); c = nd.correlate(np.where(ok, z, 0), np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], float))[1:-1, 1:-1]; w = nd.minimum_filter(ok & ~lit, size=3)[1:-1, 1:-1]
    if w.sum() < 0.2 * z.size: w = nd.minimum_filter(ok, size=3)[1:-1, 1:-1]
    return math.sqrt(math.pi / 2) * np.abs(c[w]).sum() / (6 * w.sum())
def pair(rng, nx, ny, dx, dy, spots, bg, glow=(0.0, 0.0), t=(1.0, 1.0), holes=(0, 0), whole=True):   # spots: {x, y, A, B, w}
    M = [LFX.scene(rng, nx, ny, dx, dy, [dict(s, A=s[k]) for s in spots if s[k]], bg, glow[i], t=t[i], holes=holes[i], whole=whole) for i, k in enumerate("AB")]
    for m, q in zip(M, t): m.update(noise="counts" if q == 1 and whole else "rate" if whole else "scatter", t=q)
    return M

if __name__ == "__main__":
    rng = np.random.default_rng(20261231); cases = []
    sp = lambda n, X, Y, both, A=150.0, w=0.4: [dict(x=float(X * rng.uniform(0, 1)), y=float(rng.uniform(0, Y)), A=A * float(rng.uniform(0.3, 1.5)) if both or i % 3 else 0, B=A * float(rng.uniform(0.3, 1.5)) if both or i % 3 != 1 else 0, w=w) for i in range(n)]
    def add(name, M, **o): cases.append(dict(name=name, A=M[0], B=M[1], o=o, want=coloc(M[0], M[1], o))); w = cases[-1]["want"]; print(name, *(None if w[k] is None else round(w[k], 3) for k in ("r", "m1", "m2")), w["best"], w["chance"][0])
    P0 = pair(rng, 30, 26, 0.12, 0.12, sp(5, 3.4, 3.0, True), 8.0); add("two detectors, one light", P0, d=0.48); add("its Costes levels", P0, d=0.48, lev="costes"); add("levels typed", P0, d=0.48, lev="typed", la=40.0, lb=30.0)
    P1 = pair(rng, 28, 27, 0.12, 0.12, sp(6, 3.2, 3.1, False), 6.0, glow=(50.0, 30.0)); add("some shared, a glow", P1, d=0.48); add("a rectangle of it", P1, d=0.48, region=dict(kind="rect", x0=0.3, x1=2.6, y0=0.2, y1=2.7))
    add("a polygon of it", P1, d=0.48, region=dict(kind="poly", pts=[[0.13, 0.17], [3.05, 0.41], [2.71, 2.93], [0.77, 2.63]]))
    P2 = pair(rng, 27, 24, -0.1, 0.14, sp(6, -2.5, 3.2, False, A=9000.0, w=0.42), 900.0, glow=(0.0, 2000.0), t=(0.01, 0.02), holes=(9, 6))
    add("rates, two pixel times, empty cells, X falling, cells not square", P2, d=0.5); add("the same, by five times the noise", P2, d=0.5, by=5)
    P3 = pair(rng, 24, 26, 0.1, 0.1, sp(4, 2.3, 2.5, True, A=40.0), 10.0, whole=False); add("real numbers, the scatter's noise", P3, d=0.45); add("the size in cells", P3, dc=4.5)
    P5 = [dict(M) for M in P0]; P5[1]["w2"] = 0.53; add("B read between its cells", P5, d=0.48)
    P4 = pair(rng, 26, 25, 0.12, 0.12, sp(5, 3, 3, True), 8.0); Q = np.array(P4[1]["z"]).reshape(25, 26); P4[1]["z"] = [float(q) for q in np.roll(Q, (2, -3), (0, 1)).ravel()]; add("B two and three cells off", P4, d=0.48)
    json.dump(dict(cases=cases), open(os.path.join(here, "fixtures", "coloc.json"), "w"), separators=(",", ":")); print(len(cases), "cases")
