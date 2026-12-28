"""ImageJ's Process › FFT on a 32-bit image (FIJI_SPEC F.2): the reference for Kurve's ijFFT and ijFdMathM, written again from
ImageJ 1.54f's source (read as text from its sources jar; ImageJ itself is not run here) with NumPy's float32 wherever Java
computes in float and Python's float where it computes in double, into fixtures/ij-fft.json.

  ij.process.FHT                 makeSinCosTables (theta summed in double, each cos and sin a float), makeBitReverseTable,
                                 dfht3 (bit reversal, radix-4 first stages, then the butterflies; here every row of the image at
                                 once, each operation elementwise float32, which is the same arithmetic), transposeR, rc2DFHT
                                 (Bracewell's step), fht2ps, getPowerSpectrum (log, 1–254, at most e^50 shown, (byte)(r+1f)),
                                 getRawPowerSpectrum, FHTreal, FHTimag, multiply, conjugateMultiply, divide
  ij.plugin.FFT                  pad (a power of two, 2 at least, the image at the top left on FloatStatistics' mean),
                                 swapQuadrants (crop and insert), doMasking (changeValuesAndSymmetrize, smooth three times
                                 with the edges wrapped, (sum+4)/9, the quadrants swapped back, fht*mask/255.0), and the inverse
                                 transform cropped to the original size
  ij.plugin.filter.FFTFilter     the size (a power of two at least 1.5 times the image), tileMirror, filterLargeSmall (the
                                 Gaussians and the stripes, compound assignments as Java evaluates them), the filter kept
  ij.plugin.FFTMath              correlate, convolve, deconvolve; the inverse with its quadrants swapped, or the power spectrum
  Kurve's own (decision 10)      an empty cell filled with the mean before the transform (ImageJ's NaN would fill every cell)

Each case is a matrix as Kurve holds it (z row by row from the least Y, X rising), turned into ImageJ's image (the top row the
largest Y, each value rounded to float32). A result of the image's size is mapped back the same way; one of the transform's size
(N × N) is given row by row from ImageJ's bottom row up (Kurve's frequency matrix: Y rising). Arrays are base64 float32 LE, NaN
for an empty cell.

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_fft.py   (writes fixtures/ij-fft.json)
"""
import os, sys, json, math, base64
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
F = np.float32
FMAX = float(np.finfo(np.float32).max)

# ---- FHT ---------------------------------------------------------------------------------------------------------------
def tables(N):
    n = N // 4
    C = np.zeros(n, F); S = np.zeros(n, F); theta = 0.0; dTheta = 2.0 * math.pi / N
    for i in range(n):
        C[i] = F(math.cos(theta)); S[i] = F(math.sin(theta)); theta += dTheta
    L = 31
    while not (N & (1 << L)): L -= 1
    br = np.zeros(N, np.int64)
    for x in range(N):
        t = 0
        for i in range(L + 1):
            if x & (1 << i): t |= 1 << (L - i - 1)
        br[x] = t
    return C, S, br, L

def dfht3_rows(X, inv, T):
    """dfht3 on every row of X (N × N float32), in place."""
    C, S, br, L = T; N = X.shape[1]
    X[:, :] = X[:, br]
    gp = 2; ng = N // 4
    a1 = np.arange(ng) * 4; a2 = a1 + 1; a3 = a1 + gp; a4 = a2 + gp
    r1 = X[:, a1] + X[:, a2]; r2 = X[:, a1] - X[:, a2]; r3 = X[:, a3] + X[:, a4]; r4 = X[:, a3] - X[:, a4]
    X[:, a1] = r1 + r3; X[:, a2] = r2 + r4; X[:, a3] = r1 - r3; X[:, a4] = r2 - r4
    if L > 2:
        gp = 4; nb = 2; ng = ng // 2
        for st in range(2, L):
            a0 = np.arange(ng) * gp * 2
            b1 = a0; b2 = b1 + gp; b3 = b1 + gp // 2; b4 = b3 + gp
            t = X[:, b1].copy(); X[:, b1] = X[:, b1] + X[:, b2]; X[:, b2] = t - X[:, b2]
            t = X[:, b3].copy(); X[:, b3] = X[:, b3] + X[:, b4]; X[:, b4] = t - X[:, b4]
            for k in range(1, nb):
                c1 = k + a0; c2 = c1 + gp; c3 = gp - k + a0; c4 = c3 + gp; cs = k * ng; c = C[cs]; s = S[cs]
                q1 = X[:, c2] * c + X[:, c4] * s
                q2 = X[:, c4] * c - X[:, c2] * s
                X[:, c2] = X[:, c1] - q1; X[:, c1] = X[:, c1] + q1; X[:, c4] = X[:, c3] + q2; X[:, c3] = X[:, c3] - q2
            gp *= 2; nb *= 2; ng = ng // 2
    if inv: X[:, :] = X / F(N)

def rc2dfht(x, inv, N):
    T = tables(N); X = x.reshape(N, N)
    dfht3_rows(X, inv, T); X[:, :] = X.T.copy(); dfht3_rows(X, inv, T); X[:, :] = X.T.copy()
    for r in range(N // 2 + 1):
        for c in range(N // 2 + 1):
            mr = (N - r) % N; mc = (N - c) % N
            A = X[r, c]; B = X[mr, c]; Cc = X[r, mc]; D = X[mr, mc]
            E = ((A + D) - (B + Cc)) / F(2)
            X[r, c] = A - E; X[mr, c] = B + E; X[r, mc] = Cc + E; X[mr, mc] = D - E

def swapq(v, W):
    """FFT.swapQuadrants: crop and insert, size = W/2."""
    s = W // 2; o = v.reshape(W, W).copy(); X = v.reshape(W, W)
    t1 = o[0:s, s:2 * s].copy(); t2 = o[s:2 * s, 0:s].copy(); X[s:2 * s, 0:s] = t1; X[0:s, s:2 * s] = t2
    t1 = o[0:s, 0:s].copy(); t2 = o[s:2 * s, s:2 * s].copy(); X[s:2 * s, s:2 * s] = t1; X[0:s, 0:s] = t2
    return v

def fht2ps(x, N):
    X = x.reshape(N, N); ps = np.zeros((N, N), F)
    for r in range(N):
        for c in range(N):
            a = X[r, c]; q = X[(N - r) % N, (N - c) % N]
            ps[r, c] = (a * a + q * q) / F(2)
    return ps.reshape(-1)

def power_spectrum(x, N):
    ps = fht2ps(x, N); mn = F(FMAX); mx = F(1.401298464324817e-45)
    for r in ps:
        if r < mn: mn = r
        if r > mx: mx = r
    mx = F(math.log(float(mx))); mn = F(math.log(float(mn))) if mn > 0 else F(-math.inf)
    if math.isnan(float(mn)) or (mx - mn) > 50: mn = mx - F(50)
    scale = F(253.999 / float(mx - mn)); out = np.zeros(N * N, F)
    for i in range(N * N):
        p = float(ps[i]); lg = F(math.log(p)) if p > 0 else F(-math.inf)
        r = (lg - mn) * scale
        if math.isnan(float(r)) or r < 0: r = F(0)
        out[i] = F(math.trunc(float(r + F(1))))
    return swapq(out, N)

def fht_out(x, N, what):
    X = x.reshape(N, N)
    if what == "raw": o = fht2ps(x, N)
    elif what == "fht": o = x.copy()
    else:
        o = np.zeros(N * N, F)
        for r in range(N):
            for c in range(N):
                a = X[r, c]; q = X[(N - r) % N, (N - c) % N]
                o[r * N + c] = (a + q) * F(0.5) if what == "re" else (-a + q) * F(0.5)
    return swapq(o, N)

# ---- FFT.pad and doMasking ---------------------------------------------------------------------------------------------
def fmean(v):
    s = 0.0; n = 0
    for q in v:
        q = float(q)
        if q >= -FMAX and q <= FMAX: s += q; n += 1
    return s / n if n else math.nan

def pad(v, W, H):
    mx = max(W, H); N = 2
    while N < mx: N *= 2
    m = F(fmean(v)); x = np.zeros(N * N, F); padded = not (N == mx and W == H)
    if padded: x[:] = m
    for r in range(H):
        for c in range(W):
            q = v[r * W + c]
            x[r * N + c] = q if math.isfinite(float(q)) else m
    return x, N

def do_masking(x, N, cells, passmode):
    v1 = 255 if passmode else 0; v2 = 0 if passmode else 255
    p = [128] * (N * N)
    for i in cells: p[i] = v1
    for i in range(N * N):                     # changeValuesAndSymmetrize
        if p[i] == v1:
            if i % N == 0:
                if i > 0: p[N * N - i] = v1
            elif i < N: p[N - i] = v1
            else: p[N * (N + 1) - i] = v1
        else: p[i] = v2
    iM = [(i - 1 + N) % N for i in range(N)]; iP = [(i + 1) % N for i in range(N)]
    for _ in range(3):                         # smooth
        q = list(p)
        for y in range(N):
            o1 = N * iM[y]; o2 = N * y; o3 = N * iP[y]
            for c in range(N):
                s = q[o1 + iM[c]] + q[o1 + c] + q[o1 + iP[c]] + q[o2 + iM[c]] + q[o2 + c] + q[o2 + iP[c]] + q[o3 + iM[c]] + q[o3 + c] + q[o3 + iP[c]]
                p[o2 + c] = (s + 4) // 9
    m = np.array(p, F); swapq(m, N)
    for i in range(N * N):
        x[i] = F(float(x[i] * m[i]) / 255.0)

# ---- FFTFilter --------------------------------------------------------------------------------------------------------
def tile_mirror(v, W, H, w, x0, y0):
    out = np.zeros((w, w), F); ip = v.reshape(H, W).copy()
    def put(src, dx, dy):
        for r in range(H):
            y = dy + r
            if y < 0 or y >= w: continue
            for c in range(W):
                xx = dx + c
                if 0 <= xx < w: out[y, xx] = src[r, c]
    i1 = math.ceil(x0 / W); i2 = math.ceil((w - x0) / W); j1 = math.ceil(y0 / H); j2 = math.ceil((w - y0) / H)
    if i1 % 2 > 0.5: ip = ip[:, ::-1].copy()
    if j1 % 2 > 0.5: ip = ip[::-1, :].copy()
    for i in range(-i1, i2, 2):
        for j in range(-j1, j2, 2): put(ip, x0 - i * W, y0 - j * H)
    ip = ip[:, ::-1].copy()
    for i in range(-i1 + 1, i2, 2):
        for j in range(-j1, j2, 2): put(ip, x0 - i * W, y0 - j * H)
    ip = ip[::-1, :].copy()
    for i in range(-i1 + 1, i2, 2):
        for j in range(-j1 + 1, j2, 2): put(ip, x0 - i * W, y0 - j * H)
    ip = ip[:, ::-1].copy()
    for i in range(-i1, i2, 2):
        for j in range(-j1 + 1, j2, 2): put(ip, x0 - i * W, y0 - j * H)
    return out.reshape(-1)

def filter_large_small(fht, N, filterLarge, filterSmall, stripes, scaleStripes):
    flt = np.ones(N * N, F)
    ex = lambda a: F(math.exp(a))
    scaleLarge = filterLarge * filterLarge; scaleSmall = filterSmall * filterSmall; scaleStripes = scaleStripes * scaleStripes
    def mul(i, k): fht[i] = fht[i] * k; flt[i] = flt[i] * k
    def zero(i): fht[i] = F(0); flt[i] = F(0)
    h = N // 2
    for j in range(1, h):
        row = j * N; backrow = (N - j) * N
        rowFactLarge = ex(-(j * j) * scaleLarge); rowFactSmall = ex(-(j * j) * scaleSmall)
        for col in range(1, h):
            backcol = N - col
            colFactLarge = ex(-(col * col) * scaleLarge); colFactSmall = ex(-(col * col) * scaleSmall)
            factor = (F(1) - rowFactLarge * colFactLarge) * rowFactSmall * colFactSmall
            if stripes == 1: factor = factor * (F(1) - ex(-(col * col) * scaleStripes))
            elif stripes == 2: factor = factor * (F(1) - ex(-(j * j) * scaleStripes))
            mul(col + row, factor); mul(col + backrow, factor); mul(backcol + row, factor); mul(backcol + backrow, factor)
    rowmid = N * h
    rowFactLarge = ex(-h * h * scaleLarge); rowFactSmall = ex(-h * h * scaleSmall); factStripes = ex(-h * h * scaleStripes)
    mul(h, (F(1) - rowFactLarge) * rowFactSmall); mul(rowmid, (F(1) - rowFactLarge) * rowFactSmall)
    mul(h + rowmid, (F(1) - rowFactLarge * rowFactLarge) * rowFactSmall * rowFactSmall)
    if stripes == 1: mul(h, F(1) - factStripes); zero(rowmid); mul(h + rowmid, F(1) - factStripes)
    elif stripes == 2: zero(h); mul(rowmid, F(1) - factStripes); mul(h + rowmid, F(1) - factStripes)
    rowFactLarge = ex(-h * h * scaleLarge); rowFactSmall = ex(-h * h * scaleSmall)
    for col in range(1, h):
        backcol = N - col
        colFactLarge = ex(-(col * col) * scaleLarge); colFactSmall = ex(-(col * col) * scaleSmall)
        a = (F(1) - colFactLarge) * colFactSmall; b = (F(1) - colFactLarge * rowFactLarge) * colFactSmall * rowFactSmall
        if stripes == 0: mul(col, a); mul(backcol, a); mul(col + rowmid, b); mul(backcol + rowmid, b)
        elif stripes == 1:
            factStripes = ex(-(col * col) * scaleStripes); t = F(1) - factStripes
            mul(col, a * t); mul(backcol, a * t); mul(col + rowmid, b * t); mul(backcol + rowmid, b * t)
        else:
            factStripes = ex(-h * h * scaleStripes); t = F(1) - factStripes
            zero(col); zero(backcol); mul(col + rowmid, b * t); mul(backcol + rowmid, b * t)
    colFactLarge = ex(-h * h * scaleLarge); colFactSmall = ex(-h * h * scaleSmall)
    for j in range(1, h):
        row = j * N; backrow = (N - j) * N
        rowFactLarge = ex(-(j * j) * scaleLarge); rowFactSmall = ex(-(j * j) * scaleSmall)
        a = (F(1) - rowFactLarge) * rowFactSmall; b = (F(1) - rowFactLarge * colFactLarge) * rowFactSmall * colFactSmall
        if stripes == 0: mul(row, a); mul(backrow, a); mul(row + h, b); mul(backrow + h, b)
        elif stripes == 1:
            factStripes = ex(-h * h * scaleStripes); t = F(1) - factStripes
            zero(row); zero(backrow); mul(row + h, b * t); mul(backrow + h, b * t)
        else:
            factStripes = ex(-(j * j) * scaleStripes); t = F(1) - factStripes
            mul(row, a * t); mul(backrow, a * t); mul(row + h, b * t); mul(backrow + h, b * t)
    return flt

def bandpass(v, W, H, large, small, stripes, tol):
    mx = max(W, H); N = 2
    while N < 1.5 * mx: N *= 2
    fL = 2.0 * large / N; fS = 2.0 * small / N; sharp = (100.0 - tol) / 100.0
    x0 = int(math.floor((N - W) / 2.0 + 0.5)); y0 = int(math.floor((N - H) / 2.0 + 0.5))     # Java's Math.round
    x = tile_mirror(v, W, H, N, x0, y0); rc2dfht(x, False, N)
    flt = filter_large_small(x, N, fL, fS, stripes, sharp); rc2dfht(x, True, N)
    X = x.reshape(N, N); out = X[y0:y0 + H, x0:x0 + W].reshape(-1).copy()
    return out, swapq(flt, N), N

# ---- FFTMath ------------------------------------------------------------------------------------------------------------
def fht_mul(h1, h2, N, conj):
    out = np.zeros(N * N, F)
    for r in range(N):
        rm = (N - r) % N
        for c in range(N):
            cm = (N - c) % N; a = r * N + c; b = rm * N + cm
            h2e = float((h2[a] + h2[b]) / F(2)); h2o = float((h2[a] - h2[b]) / F(2))
            out[a] = F(float(h1[a]) * h2e - float(h1[b]) * h2o) if conj else F(float(h1[a]) * h2e + float(h1[b]) * h2o)
    return out

def fht_div(h1, h2, N):
    out = np.zeros(N * N, F)
    for r in range(N):
        rm = (N - r) % N
        for c in range(N):
            cm = (N - c) % N; a = r * N + c; b = rm * N + cm
            mag = float(h2[a] * h2[a] + h2[b] * h2[b])
            if mag < 1e-20: mag = 1e-20
            h2e = float(h2[a] + h2[b]); h2o = float(h2[a] - h2[b])
            out[a] = F((float(h1[a]) * h2e - float(h1[b]) * h2o) / mag)
    return out

def fd_math(v1, v2, N, op, inv):
    h1 = v1.astype(F).copy(); rc2dfht(h1, False, N)
    if v2 is v1: h2 = h1.copy()
    else: h2 = v2.astype(F).copy(); rc2dfht(h2, False, N)
    r = fht_mul(h1, h2, N, False) if op == "convolve" else fht_div(h1, h2, N) if op == "deconvolve" else fht_mul(h1, h2, N, True)
    if not inv: return power_spectrum(r, N)
    rc2dfht(r, True, N); return swapq(r, N)

# ---- Kurve's matrices and ImageJ's images (rising, evenly spaced X and Y here) ------------------------------------------
def to_image(z, nx, ny):
    v = np.zeros(nx * ny, F)
    for py in range(ny):
        for px in range(nx):
            q = z[(ny - 1 - py) * nx + px]
            v[py * nx + px] = F(math.nan) if q is None else F(q)
    return v

def back_same(out, nx, ny, holes):
    """An image-sized result as Kurve's matrix (row from the least Y); a cell empty before stays empty (Kurve's)."""
    z = np.full(nx * ny, F(math.nan), F)
    for py in range(ny):
        for px in range(nx):
            i = py * nx + px
            if i in holes: continue
            q = out[i]
            if math.isfinite(float(q)): z[(ny - 1 - py) * nx + px] = q
    return z

def back_square(out, N):
    """A transform-sized result as the frequency matrix: row j is ImageJ's row N - 1 - j."""
    z = np.zeros(N * N, F)
    for r in range(N):
        z[(N - 1 - r) * N:(N - r) * N] = out[r * N:(r + 1) * N]
    return z

def b64(a): return base64.b64encode(np.asarray(a, "<f4").tobytes()).decode()

def fft_op(z, nx, ny, p):
    v = to_image(z, nx, ny); holes = {i for i in range(nx * ny) if not math.isfinite(float(v[i]))}; op = p["op"]
    if op in ("bandpass", "bpfilter"):
        m = F(fmean(v)); w = np.array([q if math.isfinite(float(q)) else m for q in v], F)
        out, flt, N = bandpass(w, nx, ny, p["large"], p["small"], p.get("stripes", 0), p.get("tol", 5))
        return back_same(out, nx, ny, holes) if op == "bandpass" else back_square(flt, N)
    if op == "swap": return back_same(swapq(v.copy(), nx), nx, ny, holes)
    x, N = pad(v, nx, ny); rc2dfht(x, False, N)
    if op == "ifft":
        if p.get("cells"): do_masking(x, N, p["cells"], p.get("pass", False))
        rc2dfht(x, True, N); X = x.reshape(N, N)
        return back_same(X[0:ny, 0:nx].reshape(-1).copy(), nx, ny, holes)
    if op == "ps": return back_square(power_spectrum(x, N), N)
    return back_square(fht_out(x, N, op), N)

# ---- the cases ------------------------------------------------------------------------------------------------------------
def spots(nx, ny, seed, n=9, bg=200.0, amp=50000.0, w=2.2):
    rng = np.random.default_rng(seed); z = []
    pts = [(rng.uniform(3, nx - 3), rng.uniform(3, ny - 3), rng.uniform(0.2, 1.0)) for _ in range(n)]
    for j in range(ny):
        for i in range(nx):
            s = bg + sum(a * amp * math.exp(-((i - x) ** 2 + (j - y) ** 2) / (2 * w * w)) for x, y, a in pts)
            z.append(float(rng.poisson(s)))
    return z

def stripes(nx, ny, seed, period=6.0, angle=0.0, amp=30.0):
    rng = np.random.default_rng(seed); ca = math.cos(angle); sa = math.sin(angle)
    return [100.0 + amp * math.cos(2 * math.pi * (i * ca + j * sa) / period) + 0.02 * i * j + rng.normal(0, 3) for j in range(ny) for i in range(nx)]

def disk(N, cx, cy, r):
    return [py * N + px for py in range(N) for px in range(N) if (px - cx) ** 2 + (py - cy) ** 2 <= r * r]

def rect(N, x0, y0, w, h):
    return [py * N + px for py in range(y0, y0 + h) for px in range(x0, x0 + w)]

def main():
    cases = []
    def case(name, nx, ny, z, ops):
        c = {"name": name, "nx": nx, "ny": ny, "z": z, "ops": [], "want": []}
        for p in ops:
            c["ops"].append(p); c["want"].append(b64(fft_op(z, nx, ny, p)))
        cases.append(c); print(name, len(ops), "operations", file=sys.stderr)
    fwd = [{"op": "ps"}, {"op": "raw"}, {"op": "fht"}, {"op": "re"}, {"op": "im"}]
    z64 = spots(64, 64, 1)
    case("spots 64 × 64", 64, 64, z64, fwd + [{"op": "ifft"}, {"op": "ifft", "cells": disk(64, 32, 32, 6), "pass": True},
         {"op": "ifft", "cells": rect(64, 40, 20, 5, 7), "pass": False}, {"op": "ifft", "cells": disk(64, 32, 32, 0) + disk(64, 50, 10, 3), "pass": False},
         {"op": "bandpass", "large": 40, "small": 3, "stripes": 0, "tol": 5}, {"op": "bandpass", "large": 10, "small": 1, "stripes": 1, "tol": 5},
         {"op": "bpfilter", "large": 20, "small": 2, "stripes": 2, "tol": 20}, {"op": "swap"}])
    z5037 = stripes(50, 37, 2, period=5.5, angle=0.4)
    case("stripes 50 × 37", 50, 37, z5037, fwd + [{"op": "ifft"}, {"op": "ifft", "cells": disk(64, 32, 32, 8), "pass": True},
         {"op": "bandpass", "large": 40, "small": 3, "stripes": 0, "tol": 5}, {"op": "bandpass", "large": 25, "small": 2, "stripes": 2, "tol": 10},
         {"op": "bandpass", "large": 100, "small": 0.5, "stripes": 1, "tol": 50}])
    zh = spots(40, 40, 3, n=5); rng = np.random.default_rng(4)
    for i in rng.choice(1600, 15, replace=False): zh[int(i)] = None
    case("empty cells 40 × 40", 40, 40, zh, [{"op": "ps"}, {"op": "raw"}, {"op": "ifft"}, {"op": "ifft", "cells": disk(64, 32, 32, 5), "pass": True},
         {"op": "bandpass", "large": 15, "small": 2, "stripes": 0, "tol": 5}, {"op": "swap"}])
    case("small 5 × 3", 5, 3, [3.0, 1.5, -2.0, 7.25, 0.0, 1e3, 2.0, 2.0, 4.5, -1.0, 6.0, 0.5, 8.0, 1.0, 2.5], fwd + [{"op": "ifft"},
         {"op": "bandpass", "large": 4, "small": 1, "stripes": 0, "tol": 5}])
    case("one value 16 × 16", 16, 16, [42.0] * 256, [{"op": "ps"}, {"op": "raw"}, {"op": "ifft"}, {"op": "bandpass", "large": 8, "small": 1, "stripes": 0, "tol": 5}, {"op": "swap"}])
    z128 = stripes(128, 128, 5, period=7.0, angle=0.0, amp=20.0)
    case("stripes 128 × 128", 128, 128, z128, [{"op": "ps"}, {"op": "ifft", "cells": rect(128, 60, 0, 9, 128), "pass": False},
         {"op": "bandpass", "large": 40, "small": 3, "stripes": 2, "tol": 5}, {"op": "swap"}])
    case("odd 5 × 5", 5, 5, [float(i * i % 7) for i in range(25)], [{"op": "swap"}, {"op": "ps"}])
    # FD Math on images of a square power of two: an image with itself, with a copy moved by (3, −2) cells, and two images
    fd = []
    def fdm(name, N, za, zb, ops):
        va = to_image(za, N, N); vb = va if zb is None else to_image(zb, N, N)
        for op, inv in ops:
            r = fd_math(va, vb, N, op, inv); fd.append({"name": name, "N": N, "a": za, "b": zb, "op": op, "inv": inv, "want": b64(back_square(r, N))})
        print(name, len(ops), "operations", file=sys.stderr)
    zs = spots(64, 64, 6, n=4)
    zm = [zs[((j + 2) % 64) * 64 + (i - 3) % 64] for j in range(64) for i in range(64)]   # moved: B(x, y) = A(x − 3, y + 2)
    fdm("spots with itself", 64, zs, None, [("correlate", True), ("convolve", True), ("correlate", False)])
    fdm("spots with a copy moved by 3 and −2 cells", 64, zs, zm, [("correlate", True), ("convolve", True), ("deconvolve", True), ("correlate", False), ("deconvolve", False)])
    fdm("two images 32", 32, spots(32, 32, 7, n=3), stripes(32, 32, 8, period=4.0), [("correlate", True), ("convolve", True), ("deconvolve", True)])
    # Outside ImageJ: the raw power spectrum against NumPy's fft2 of the same padded image (|F|², fftshift, rows from the bottom),
    # and the frequency axes against fftfreq (Y rising: the negated frequencies read from the bottom), with cells that are not square
    npc = []
    for name, nx, ny, z in (("spots 64 × 64", 64, 64, z64), ("stripes 50 × 37", 50, 37, z5037)):
        v = to_image(z, nx, ny); x, N = pad(v, nx, ny)
        P = np.abs(np.fft.fft2(x.reshape(N, N).astype(np.float64))) ** 2
        P = np.fft.fftshift(P)[::-1, :].reshape(-1)
        npc.append({"name": name, "nx": nx, "ny": ny, "z": z, "N": N, "power": [float(q) for q in P]})
    axes = []
    for N, pw, ph in ((64, 0.127, 0.127), (64, 0.127, 0.25), (128, 1.0, 1.0), (8, 0.5, 2.0), (256, 0.03125, 0.03125)):
        fx = np.fft.fftshift(np.fft.fftfreq(N, d=pw)); fy = -np.fft.fftshift(np.fft.fftfreq(N, d=ph))[::-1]
        axes.append({"N": N, "pw": pw, "ph": ph, "x": [float(q) for q in fx], "y": [float(q) for q in fy]})
    out = {"about": "ImageJ 1.54f's Process › FFT on 32-bit images, written again from its source in float32 (tools/ref/ij_fft.py); NumPy's fft2 and fftfreq beside",
           "cases": cases, "fdmath": fd, "numpy": npc, "axes": axes}
    with open(os.path.join(here, "fixtures", "ij-fft.json"), "w") as f: json.dump(out, f, separators=(",", ":"))
    print("wrote", os.path.join(here, "fixtures", "ij-fft.json"), file=sys.stderr)

if __name__ == "__main__":
    main()
