"""Scans of one place laid on each other and their spots followed (FIJI_SPEC F.8b): the reference for layScans, linkSpots, driftFit, followSpots and
scanMoved, written again from their definitions in NumPy and SciPy, and fixtures/follow.json.

Two scans laid on each other: each filtered as detect_fixtures filters it (grid), its variance carried through; both on one grid; a value f of variance q
pressed to f·|f|/(f² + 16q); the cells two σ from the edge and more, with a value. For every shift, one after the other and not by FFT, the correlation
coefficient over the cells both have (numpy, the overlap cut out), counted when they share a quarter of the smaller scan's cells; z = r·√(n/A), A the sum
over all lags of the two autocorrelations' product (scipy.signal.correlate); the best z and the best further than d away. Between the cells: r at 7 × 7
shifts over the cells that count for all of them, the polynomial of degree 6 × 6 through them (a Vandermonde system), its top by scipy.optimize. The scans'
shifts from all pairs by numpy.linalg.lstsq.
Spots linked: Jaqaman's whole matrix of links, births and deaths given to scipy.optimize.linear_sum_assignment; the gaps closed the same way.
The drift: weighted least squares by numpy.linalg.lstsq on the design written out, one column a spot and one a scan; the spots' own scatter by brentq.
A scan moved: scipy.ndimage.map_coordinates, and Keys' cubic convolution written out.

Usage: PYREF=… python3.13 -I tools/ref/follow_fixtures.py
The fuzzer (tools/ref/diff-fuzz.py: linkSpots, driftFit, layScans, scanMoved) takes its functions from here.
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
import scipy.ndimage as nd
import scipy.optimize as so
import scipy.signal as ss
import detect_fixtures as DF

LD = 2 * math.sqrt(2)
def one(M, d):
    nx, ny = M["nx"], M["ny"]; X, Y = np.array(M["xs"], float), np.array(M["ys"], float); Z = np.array([np.nan if q is None else q for q in M["z"]], float).reshape(ny, nx)
    cx, cy = abs(X[-1] - X[0]) / (nx - 1), abs(Y[-1] - Y[0]) / (ny - 1); sx, sy = d / LD / cx, d / LD / cy; v, bad = DF.filled(Z, sx, sy); R = DF.grid(v, sx, sy); k = M["t"] if M["noise"] == "rate" else 1
    V = np.full_like(v, DF.immerkaer(v) ** 2) if M["noise"] == "scatter" else np.maximum(np.abs(v) * k, 1) / k ** 2
    (gx, lx), (gy, ly) = DF.kernel(sx, DF.half(sx)), DF.kernel(sy, DF.half(sy)); C = lambda a, b: nd.correlate1d(nd.correlate1d(V, a, axis=1, mode="mirror"), b, axis=0, mode="mirror")
    q = C(lx * lx, gy * gy) + 2 * C(lx * gx, ly * gy) + C(gx * gx, ly * ly); mx, my = min(2 * sx, nx / 8), min(2 * sy, ny / 8); c, r = np.arange(nx), np.arange(ny)
    ok = ((c >= mx) & (c <= nx - 1 - mx))[None, :] & ((r >= my) & (r <= ny - 1 - my))[:, None] & ~bad; f = lambda A: A[::-1 if Y[-1] < Y[0] else 1, ::-1 if X[-1] < X[0] else 1]
    return dict(R=f(R), q=f(q), ok=f(ok), x0=X.min(), y0=Y.min(), cx=cx, cy=cy, nx=nx, ny=ny)
def cell(cs, s): lo, hi, lim = min(cs), max(cs), s / 1.3; return lo * max(1, math.floor(lim / lo + 1e-9)) if hi - lo <= 1e-6 * lo else max(lo, min(lim, hi))
def axis(n, c, h):
    m = math.floor((n - 1) * c / h + 1e-6) + 1; W = np.zeros((m, n)); near = np.zeros(m, int); k = h / c; whole = abs(k - round(k)) < 1e-6
    for i in range(m):
        p = i * round(k) if whole else min(n - 1, i * k); near[i] = math.floor(p + 0.5)
        if whole: W[i, int(p)] = 1; continue
        a = max(0, min(n - 6, math.floor(p) - 2)); T = np.vander(np.arange(6) - (p - a), increasing=True); W[i, a:a + 6] = np.linalg.solve(T.T, np.eye(6)[0])   # the weights that keep every power up to the fifth
    return W, near
press = lambda f, q: f * np.abs(f) / (f * f + 16 * np.maximum(q, 1e-300))
def pearson(a, b): a = a - a.mean(); b = b - b.mean(); va, vb = (a * a).sum(), (b * b).sum(); return (a * b).sum() / math.sqrt(va * vb) if va > 0 and vb > 0 else 0.0
def grids(Ms, d):
    T = [one(M, d) for M in Ms]; s = d / LD; hx, hy = cell([t["cx"] for t in T], s), cell([t["cy"] for t in T], s); G = []
    for t in T: (wx, ax), (wy, ay) = axis(t["nx"], t["cx"], hx), axis(t["ny"], t["cy"], hy); f = wy @ t["R"] @ wx.T; q = wy @ t["q"] @ wx.T; ok = t["ok"][np.ix_(ay, ax)]; G.append(dict(u=press(f, q), ok=ok, o7=nd.minimum_filter(ok.astype(int), size=7, mode="constant", cval=0) > 0, x0=t["x0"], y0=t["y0"]))
    return G, hx, hy
def pair(A, B, d, hx, hy, share=0.25):
    (na, ma), (nb, mb) = A["u"].shape, B["u"].shape; ua, ub = np.where(A["ok"], A["u"] - A["u"][A["ok"]].mean(), 0), np.where(B["ok"], B["u"] - B["u"][B["ok"]].mean(), 0); ca, cb = ss.correlate(ua, ua, method="direct"), ss.correlate(ub, ub, method="direct")
    # the two autocorrelations over the lags both have, middle on middle
    (p, q), (e, f) = ca.shape, cb.shape; m, n = min(p, e) // 2, min(q, f) // 2; mid = lambda c: c[c.shape[0] // 2 - m:c.shape[0] // 2 + m + 1, c.shape[1] // 2 - n:c.shape[1] // 2 + n + 1]; Ac = max(1.0, (mid(ca) * mid(cb)).sum() / ((ua ** 2).sum() * (ub ** 2).sum()))
    least = max(16, share * min(A["ok"].sum(), B["ok"].sum())); L = []
    for sy in range(-(na - 1), nb):
        for sx in range(-(ma - 1), mb):
            y0, y1, x0, x1 = max(0, -sy), min(na, nb - sy), max(0, -sx), min(ma, mb - sx); k = A["ok"][y0:y1, x0:x1] & B["ok"][y0 + sy:y1 + sy, x0 + sx:x1 + sx]; n = int(k.sum())
            if n >= least: r = pearson(A["u"][y0:y1, x0:x1][k], B["u"][y0 + sy:y1 + sy, x0 + sx:x1 + sx][k]); L.append((r * math.sqrt(n / Ac), r, n, sx, sy))
    b = max(L); z2 = max([0.0] + [q[0] for q in L if ((q[3] - b[3]) / (d / hx)) ** 2 + ((q[4] - b[4]) / (d / hy)) ** 2 > 1]); return dict(z=b[0], r=b[1], n=b[2], sx=b[3], sy=b[4], z2=z2, Ac=Ac, tries=len(L))
def near(A, B, sx, sy):
    na, ma = A["u"].shape; nb, mb = B["u"].shape; I = [(y, x) for y in range(max(0, 3 - sy), min(na, nb - 3 - sy)) for x in range(max(0, 3 - sx), min(ma, mb - 3 - sx)) if A["ok"][y, x] and B["o7"][y + sy, x + sx]]; y, x = np.array(I).T
    return np.array([[pearson(A["u"][y, x], B["u"][y + sy + j, x + sx + i]) for i in range(-3, 4)] for j in range(-3, 4)]), len(I)
def top(r):
    V = np.vander(np.arange(-3.0, 4.0), increasing=True); C = np.linalg.solve(V, np.linalg.solve(V, r).T).T; P = np.polynomial.polynomial; g = lambda p: [P.polyval2d(p[1], p[0], P.polyder(C, axis=1)), P.polyval2d(p[1], p[0], P.polyder(C, axis=0))]
    s = so.root(g, [0.0, 0.0], tol=1e-15).x; return s[0], s[1], P.polyval2d(s[1], s[0], C), P.polyval2d(s[1], s[0], P.polyder(C, 2, axis=1)), P.polyval2d(s[1], s[0], P.polyder(C, 2, axis=0))
def lay(Ms, d):
    G, hx, hy = grids(Ms, d); n = len(G); P = []
    for a in range(n):
        for b in range(a + 1, n):
            p = pair(G[a], G[b], d, hx, hy); ix, iy = p["sx"], p["sy"]
            been = set()
            while True:   # from cell to cell while a neighbour is higher; back to one already looked at (a top half way between two), no further
                been.add((ix, iy)); r, m = near(G[a], G[b], ix, iy); j, i = np.unravel_index(np.argmax(r), r.shape); to = (ix + int(i) - 3, iy + int(j) - 3)
                if to in been: break
                ix, iy = to
            t = top(r); k = m / max(1, p["Ac"]) * t[2] ** 2 / max(1e-6, 1 - t[2] ** 2); P.append(dict(a=a, b=b, z=p["z"], z2=p["z2"], Ac=p["Ac"], x=G[b]["x0"] - G[a]["x0"] + (ix + t[0]) * hx, y=G[b]["y0"] - G[a]["y0"] + (iy + t[1]) * hy, r=float(t[2]), wx=k * -t[3] / t[2] / hx ** 2, wy=k * -t[4] / t[2] / hy ** 2))
    def fit(v, w): A = np.zeros((len(P), n)); A[range(len(P)), [p["b"] for p in P]] = 1; A[range(len(P)), [p["a"] for p in P]] = -1; s = np.sqrt([p[w] for p in P]); return np.concatenate([[0.0], np.linalg.lstsq(A[:, 1:] * s[:, None], np.array([p[v] for p in P]) * s, rcond=None)[0]])
    return dict(P=[{k: float(v) if k not in "ab" else v for k, v in p.items()} for p in P], D=[[float(a), float(b)] for a, b in zip(fit("x", "wx"), fit("y", "wy"))])
def link(F, r, gap):
    nxt, prv = {}, {}; b = 1.05 * r * r
    def join(A, B):
        if not A or not B: return
        m, n = len(A), len(B); C = np.full((m, n), np.inf)
        for i, (k, a) in enumerate(A):
            for j, (l, c) in enumerate(B):
                e = (F[k][a][0] - F[l][c][0]) ** 2 + (F[k][a][1] - F[l][c][1]) ** 2
                if e <= r * r and 0 < l - k <= gap + 1: C[i, j] = e
        big = 1e9 * r * r; Q = np.full((m + n, m + n), big); Q[:m, :n] = np.where(np.isfinite(C), C, big); Q[range(m), [n + i for i in range(m)]] = b; Q[[m + j for j in range(n)], range(n)] = b; Q[m:, n:] = np.where(np.isfinite(C.T), 0.0, big)
        for i, j in zip(*so.linear_sum_assignment(Q)):
            if i < m and j < n and np.isfinite(C[i, j]): nxt[A[i]] = B[j]; prv[B[j]] = A[i]
    for k in range(len(F) - 1): join([(k, i) for i in range(len(F[k]))], [(k + 1, i) for i in range(len(F[k + 1]))])
    if gap: join([(k, i) for k in range(len(F) - 1) for i in range(len(F[k])) if (k, i) not in nxt], [(k, i) for k in range(1, len(F)) for i in range(len(F[k])) if (k, i) not in prv])
    T = []
    for k in range(len(F)):
        for i in range(len(F[k])):
            if (k, i) in prv: continue
            t, q = [], (k, i)
            while q is not None: t.append(list(q)); q = nxt.get(q)
            T.append(t)
    return T
def drift(Q, n, ref):
    t = sorted({q["t"] for q in Q}); K = [k for k in range(n) if k != ref]; m = len(Q); A = np.zeros((m, len(t) + len(K)))
    for i, q in enumerate(Q):
        A[i, t.index(q["t"])] = 1
        if q["k"] != ref: A[i, len(t) + K.index(q["k"])] = 1
    def go(tt):
        out = []
        for v, e in (("x", "sx"), ("y", "sy")): w = 1 / np.sqrt(np.array([q[e] for q in Q]) ** 2 + tt); y = np.array([q[v] for q in Q]); c = y.mean(); b = np.linalg.lstsq(A * w[:, None], (y - c) * w, rcond=None)[0]; C = np.linalg.pinv(A * w[:, None]); out.append((b + np.r_[np.full(len(t), c), np.zeros(len(K))], np.sqrt((C * C).sum(1)), float((((y - c) - A @ b) ** 2 * w * w).sum())))
        return out
    dof = 2 * (m - A.shape[1]); f = lambda tt: go(tt)[0][2] + go(tt)[1][2] - dof; tt = 0.0
    if dof > 0 and f(0.0) > 0:
        hi = max(max(q["sx"], q["sy"]) for q in Q) ** 2
        while f(hi) > 0: hi *= 4
        tt = so.brentq(f, 0, hi, xtol=1e-300, rtol=8.9e-16)
    X, Y = go(tt); z = go(0.0); D = [[0.0] * 4 if k == ref else [float(X[0][len(t) + K.index(k)]), float(Y[0][len(t) + K.index(k)]), float(X[1][len(t) + K.index(k)]), float(Y[1][len(t) + K.index(k)])] for k in range(n)]
    return dict(D=D, P=[[int(h), float(X[0][i]), float(X[1][i]), float(Y[0][i]), float(Y[1][i])] for i, h in enumerate(t)], tau=math.sqrt(tt), chi2=z[0][2] + z[1][2], dof=dof)
def follow(Ms, d, r=None, gap=2):
    r = r or d / 2; S = [DF.detect(M, dict(d=d, noise=M["noise"], t=M.get("t"))) for M in Ms]; D = lay(Ms, d)["D"]; was = None
    for _ in range(12):
        T = link([[(q["x"] - D[k][0], q["y"] - D[k][1]) for q in s] for k, s in enumerate(S)], r, gap); T2 = [t for t in T if len(t) > 1]
        if T2 == was: break
        was = T2; f = drift([dict(S[k][i], t=h, k=k) for h, t in enumerate(T) if len(t) > 1 for k, i in t if S[k][i]["sx"] is not None], len(Ms), 0); D = f["D"]
    return dict(D=f["D"], tau=f["tau"], chi2=f["chi2"], dof=f["dof"], tracks=sorted([[(k, S[k][i]["x"], S[k][i]["y"]) for k, i in t] for t in T2], key=lambda t: (-len(t), t)))
def moved(M, dx, dy, X, Y, how):
    xs, ys = np.array(M["xs"], float), np.array(M["ys"], float); nx, ny = M["nx"], M["ny"]; Z = np.array([np.nan if q is None else q for q in M["z"]], float).reshape(ny, nx); px = (np.array(X) + dx - xs[0]) / ((xs[-1] - xs[0]) / (nx - 1)); py = (np.array(Y) + dy - ys[0]) / ((ys[-1] - ys[0]) / (ny - 1)); out = np.full((len(Y), len(X)), np.nan)
    keys = lambda u: np.where(abs(u) <= 1, 1.5 * abs(u) ** 3 - 2.5 * u * u + 1, np.where(abs(u) < 2, -0.5 * abs(u) ** 3 + 2.5 * u * u - 4 * abs(u) + 2, 0))
    def w(p, n):
        if how == "none": j = math.floor(p + 0.5); return np.eye(n)[j] if 0 <= j < n else None
        if p < -1e-6 or p > n - 1 + 1e-6: return None
        p = min(max(p, 0.0), n - 1.0); p = float(round(p)) if abs(p - round(p)) < 1e-9 else p; j = min(n - 2, math.floor(p)); i = np.arange(n)   # on a cell to 1e-9 is on it
        return keys(i - p) if how == "bicubic" and 1 <= j <= n - 3 else np.maximum(0, 1 - abs(i - p))
    for r, b in enumerate(w(p, ny) for p in py):
        for c, a in enumerate(w(p, nx) for p in px):
            if a is None or b is None: continue
            e = np.outer(b, a); k = e != 0; out[r, c] = (e[k] * Z[k]).sum()
    if how == "bilinear":   # the same by scipy where every cell has a value
        if np.isfinite(Z).all(): g = nd.map_coordinates(Z, np.meshgrid(py, px, indexing="ij"), order=1, mode="constant", cval=np.nan); assert np.nanmax(abs(g - out)[1:-1, 1:-1]) < 1e-9 * abs(Z).max()
    return [None if q != q else float(q) for q in out.ravel()]
def series(rng, n, E, grids_, bg=20, noise="counts", t=1.0, drift_=0.5, glow=0.0):
    x0, y0 = grids_[0]["x0"], grids_[0]["y0"]; w, h = abs(grids_[0]["dx"]) * (grids_[0]["nx"] - 1), abs(grids_[0]["dy"]) * (grids_[0]["ny"] - 1); L = []
    while len(L) < E:
        p = dict(x=x0 + float(rng.uniform(0.1, 0.9)) * w, y=y0 + float(rng.uniform(0.1, 0.9)) * h, A=float(rng.uniform(60, 200)) / t, w=0.35)
        if all(math.hypot(p["x"] - q["x"], p["y"] - q["y"]) > 0.6 for q in L): L.append(p)
    D = [(0.0, 0.0)]; Ms = []
    for k in range(n):
        if k: D.append((D[-1][0] + float(rng.uniform(-drift_, drift_)), D[-1][1] + float(rng.uniform(-drift_, drift_))))
        g = grids_[k % len(grids_)]; m = DF.scene(rng, S=[dict(s, x=s["x"] + D[k][0], y=s["y"] + D[k][1]) for s in L], bg=bg / t, noise=noise, t=t, **g); m["noise"] = "rate" if noise == "rate" else "counts"; m["t"] = t; Ms.append(m)
    return Ms, D
if __name__ == "__main__":
    rng = np.random.default_rng(2612); sq = dict(nx=44, ny=40, dx=0.1, dy=0.1, x0=2.0, y0=-1.0); cs = []
    for name, n, E, g, kw in [("three scans of one grid", 3, 7, [sq], {}), ("ranges and cells of their own, X falling in one, empty cells", 3, 9, [sq, dict(nx=50, ny=36, dx=-0.09, dy=0.12, x0=6.5, y0=-1.1), dict(nx=60, ny=58, dx=0.07, dy=0.07, x0=2.1, y0=-0.9, holes=25)], dict(noise="rate", t=0.01)), ("fine cells", 2, 6, [dict(nx=90, ny=84, dx=0.045, dy=0.045, x0=0.0, y0=0.0)], dict(bg=6))]:
        Ms, D = series(rng, n, E, g, **kw); L = lay(Ms, 0.42); cs.append(dict(name=name, d=0.42, Ms=Ms, truth=D, lay=L, follow=follow(Ms, 0.42) if n > 2 else None)); print(name, "z/z2", [round(p["z"] / p["z2"], 2) for p in L["P"]], "off the truth", max(abs(np.array(L["D"]) - np.array(D)).ravel()))
    lk = []
    for i, (n, m, r, gap) in enumerate([(4, 12, 0.3, 0), (6, 25, 0.35, 2), (5, 60, 0.25, 1), (3, 5, 1.0, 1), (8, 30, 0.3, 3)]):
        P = rng.uniform(0, 5, (m, 2)); F = [[[float(a), float(b)] for a, b in P + rng.normal(0, 0.12, P.shape) if rng.random() > 0.2] for _ in range(n)]; lk.append(dict(F=F, r=r, gap=gap, want=link(F, r, gap)))
    dr = []
    for name, n, m, own, miss in [("errors alone", 5, 8, 0.0, 0.2), ("a scatter of the spots' own", 6, 12, 0.05, 0.3), ("two scans, three spots", 2, 3, 0.0, 0.0), ("bright and faint, far from 0", 4, 20, 0.02, 0.1)]:
        P = rng.uniform(0, 10, (m, 2)) + (1e4 if "far" in name else 0); D = np.cumsum(rng.normal(0, 0.4, (n, 2)), 0); Q = []
        for k in range(n):
            for i in range(m):
                if rng.random() < miss: continue
                s = 10 ** rng.uniform(-2.5, -1.3, 2); x = P[i] + D[k] + rng.normal(0, 1, 2) * np.hypot(s, own); Q.append(dict(t=i, k=k, x=float(x[0]), y=float(x[1]), sx=float(s[0]), sy=float(s[1])))
        seen = {}; [seen.setdefault(q["t"], []).append(q) for q in Q]; Q = [q for q in Q if len(seen[q["t"]]) > 1]; dr.append(dict(name=name, Q=Q, n=n, ref=1 if n > 4 else 0, want=drift(Q, n, 1 if n > 4 else 0)))
    M = DF.scene(rng, 20, 16, 0.1, -0.12, [dict(x=1.0, y=-0.8, A=100, w=0.4)], 30, holes=4); T = [float(q) for q in np.linspace(0.05, 2.1, 23)], [float(q) for q in np.linspace(-1.75, 0.1, 19)]; mv = [dict(M=M, dx=a, dy=b, X=T[0], Y=T[1], how=h, want=moved(M, a, b, *T, h)) for h in ("bilinear", "bicubic", "none") for a, b in ((0.0, 0.0), (0.137, -0.211), (-0.4, 0.33))]
    json.dump(dict(scans=cs, link=lk, drift=dr, moved=mv), open(os.path.join(here, "fixtures", "follow.json"), "w")); print("wrote fixtures/follow.json", os.path.getsize(os.path.join(here, "fixtures", "follow.json")))
