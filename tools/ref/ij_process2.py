"""The rest of ImageJ's Process menu on a 32-bit image (FIJI_SPEC F.4): the reference for Kurve's ijProcess (Noise, Shadows,
Convolve, Top Hat, Remove Outliers, Remove NaNs, Despeckle, Math's Set, AND, OR, XOR) and its Image Calculator (ANA_KINDS.ijcalc),
written again from ImageJ 1.54f's source (read as text; ImageJ itself is not run here), NumPy's float32 wherever Java computes in
float and Python's float where it computes in double, into fixtures/ij-process2.json.

  java.util.Random                      the 48-bit generator in Python's integers: setSeed (the seed an int, sign-extended to a
                                        long), next, nextDouble, nextGaussian (the polar method, StrictMath.log as fdlibm's
                                        __ieee754_log, written out below, and the square root), nextInt(bound)
  ij.process.FloatProcessor.noise       each value plus (float)(nextGaussian()·sd), seeded by setRandomSeed (a macro's
                                        random("seed", n)), row by row from the top
  ij.plugin.filter.SaltAndPepper        add(ip, 0.05) on an 8-bit image: n = (int)(0.05·W·H), n/2 times x and y by nextInt then 255,
                                        x and y then 0 (ImageJ's Random is not seeded; Kurve's is, the same algorithm)
  ij.process.FloatProcessor.filter3x3   CONVOLVE with Shadows' eight kernels: the sum in float left to right, times 1f/Σk
  ij.plugin.filter.Convolver            convolveFloat: each product in float, summed in double, times 1.0/Σk when normalised
                                        (getScale), the edges repeated by getPixel
  ij.plugin.filter.RankFilters          TOP_HAT (MIN then MAX, or MAX then MIN for a light background; the snapshot less the
                                        result), OUTLIERS (getAreaMax with the sign, then getMedian from a guess carried along the
                                        line and first the line's first pixel), REMOVE_NAN (getNaNAwareMedian, the guess the last
                                        pixel with a value), DESPECKLE (MEDIAN of radius 1); the cache padded with the edge's pixels
  ij.process.ByteProcessor / ShortProcessor.process   AND, OR, XOR on whole numbers, held to 0..255 or 0..65535
  ij.process.FloatProcessor.process     SET (every pixel, NaN ones too)
  ij.process.FloatBlitter.copyBits      the Image Calculator's thirteen modes, image 1 the destination, over the top left
                                        min(W) × min(H) (ImageCalculator's createNewImage); (int) of a float as Java's

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_process2.py   (writes fixtures/ij-process2.json)
"""
import os, sys, json, math, struct
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import ij_process as P

F = np.float32
FMAX = float(np.finfo(np.float32).max)

# ---- fdlibm's __ieee754_log (StrictMath.log) -------------------------------------------------------------------------------
def _hi(x): return struct.unpack("<q", struct.pack("<d", x))[0] >> 32
def _lo(x): return struct.unpack("<q", struct.pack("<d", x))[0] & 0xffffffff
def _sethi(x, hi):
    b = struct.unpack("<Q", struct.pack("<d", x))[0]
    return struct.unpack("<d", struct.pack("<Q", ((hi & 0xffffffff) << 32) | (b & 0xffffffff)))[0]
ln2_hi = 6.93147180369123816490e-01; ln2_lo = 1.90821492927058770002e-10; two54 = 1.80143985094819840000e+16
Lg1 = 6.666666666666735130e-01; Lg2 = 3.999999999940941908e-01; Lg3 = 2.857142874366239149e-01; Lg4 = 2.222219843214978396e-01
Lg5 = 1.818357216161805012e-01; Lg6 = 1.531383769920937332e-01; Lg7 = 1.479819860511658591e-01
def fdlog(x):
    hx = _hi(x); lx = _lo(x); k = 0
    if hx < 0x00100000:
        if ((hx & 0x7fffffff) | lx) == 0: return float("-inf")
        if hx < 0: return float("nan")
        k -= 54; x *= two54; hx = _hi(x)
    if hx >= 0x7ff00000: return x + x
    k += (hx >> 20) - 1023
    hx &= 0x000fffff
    i = (hx + 0x95f64) & 0x100000
    x = _sethi(x, hx | (i ^ 0x3ff00000))
    k += (i >> 20)
    f = x - 1.0
    if (0x000fffff & (2 + hx)) < 3:
        if f == 0.0:
            if k == 0: return 0.0
            dk = float(k); return dk * ln2_hi + dk * ln2_lo
        R = f * f * (0.5 - 0.33333333333333333 * f)
        if k == 0: return f - R
        dk = float(k); return dk * ln2_hi - ((R - dk * ln2_lo) - f)
    s = f / (2.0 + f); dk = float(k); z = s * s
    i = hx - 0x6147a; w = z * z; j = 0x6b851 - hx
    t1 = w * (Lg2 + w * (Lg4 + w * Lg6)); t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7)))
    i |= j; R = t2 + t1
    if i > 0:
        hfsq = 0.5 * f * f
        if k == 0: return f - (hfsq - s * (hfsq + R))
        return dk * ln2_hi - ((hfsq - (s * (hfsq + R) + dk * ln2_lo)) - f)
    if k == 0: return f - s * (f - R)
    return dk * ln2_hi - ((s * (f - R) - dk * ln2_lo) - f)

# ---- java.util.Random --------------------------------------------------------------------------------------------------------
MASK48 = (1 << 48) - 1
class JRandom:
    def __init__(self, seed):                  # setSeed((int) seed): the int sign-extended to a long
        self.seed = (seed ^ 0x5DEECE66D) & MASK48; self.have = False; self.nextg = 0.0
    def next(self, bits):
        self.seed = (self.seed * 0x5DEECE66D + 0xB) & MASK48
        r = self.seed >> (48 - bits)
        r &= 0xffffffff
        return r - (1 << 32) if r >= (1 << 31) else r
    def next_double(self): return ((self.next(26) << 27) + self.next(27)) * 2.0 ** -53
    def next_gaussian(self):
        if self.have: self.have = False; return self.nextg
        while True:
            v1 = 2 * self.next_double() - 1; v2 = 2 * self.next_double() - 1; s = v1 * v1 + v2 * v2
            if not (s >= 1 or s == 0): break
        m = math.sqrt(-2 * fdlog(s) / s)
        self.nextg = v2 * m; self.have = True; return v1 * m
    def next_int(self, bound):
        r = self.next(31); m = bound - 1
        if (bound & m) == 0: return (bound * r) >> 31
        u = r
        while True:
            r = u % bound
            t = (u - r + m) & 0xffffffff
            if t >= (1 << 31): u = self.next(31); continue
            return r

# ---- the operations ------------------------------------------------------------------------------------------------------------
def noise(px, sd, seed):
    R = JRandom(seed); out = []
    for v in px: out.append(F(v) + F(R.next_gaussian() * sd))
    return out

def salt(px, W, H, seed):
    R = JRandom(seed); out = list(px); n = int(0.05 * W * H)
    for _ in range(n // 2):
        rx = R.next_int(W); ry = R.next_int(H); out[ry * W + rx] = F(255)
        rx = R.next_int(W); ry = R.next_int(H); out[ry * W + rx] = F(0)
    return out

SHADOWS = {"north": [1,2,1,0,1,0,-1,-2,-1], "south": [-1,-2,-1,0,1,0,1,2,1], "east": [-1,0,1,-2,1,2,-1,0,1], "west": [1,0,-1,2,1,-2,1,0,-1],
           "northwest": [2,1,0,1,1,-1,0,-1,-2], "southeast": [-2,-1,0,-1,1,1,0,1,2], "northeast": [0,1,2,-1,1,1,-2,-1,0], "southwest": [0,-1,-2,1,1,-1,2,1,0]}
def conv3(px, W, H, kernel):                   # filter3x3(CONVOLVE), roiX = roiY = 0
    k = [F(q) for q in kernel]; scale = F(0)
    for q in kernel: scale = F(scale + F(q))
    if scale == 0: scale = F(1)
    scale = F(1) / scale
    out = list(px)
    for y in range(H):
        p = y * W; p6 = p; p3 = p6 - (W if y > 0 else 0); p9 = p6 + (W if y < H - 1 else 0)
        v2 = px[p3]; v5 = px[p6]; v8 = px[p9]; v3 = px[p3]; v6 = px[p6]; v9 = px[p9]
        for x in range(W):
            if x < W - 1: p3 += 1; p6 += 1; p9 += 1
            v1 = v2; v2 = v3; v3 = px[p3]; v4 = v5; v5 = v6; v6 = px[p6]; v7 = v8; v8 = v9; v9 = px[p9]
            s = k[0] * v1 + k[1] * v2 + k[2] * v3 + k[3] * v4 + k[4] * v5 + k[5] * v6 + k[6] * v7 + k[7] * v8 + k[8] * v9
            out[p] = F(s * scale); p += 1
    return out

def parse_kernel(text):
    rows = [r.strip() for r in text.replace(";", "\n").split("\n") if r.strip()]
    cells = [[float(t) for t in r.replace(",", " ").split()] for r in rows]
    return [F(q) for r in cells for q in r], len(cells[0]), len(cells)

def convolve(px, W, H, kernel, kw, kh, normalize):
    uc = kw // 2; vc = kh // 2
    ssum = 0.0
    for q in kernel: ssum += float(q)
    scale = 1.0 / ssum if (normalize and ssum != 0.0) else 1.0
    out = [F(0)] * (W * H)
    def gp(x, y):
        if x <= 0: x = 0
        if x >= W: x = W - 1
        if y <= 0: y = 0
        if y >= H: y = H - 1
        return px[x + y * W]
    for y in range(H):
        for x in range(W):
            s = 0.0; i = 0
            for v in range(-vc, vc + 1):
                for u in range(-uc, uc + 1):
                    s += float(F(gp(x + u, y + v) * kernel[i])); i += 1
            out[x + y * W] = F(s * scale)
    return out

def tophat(px, W, H, radius, light, dont):
    a = P.rank(px, W, H, radius, "max" if light else "min")
    b = P.rank(a, W, H, radius, "min" if light else "max")
    if dont: return b
    return [F(px[i] - b[i]) for i in range(W * H)]

def _cache(px, W, H, L, y):                    # the kernel's lines about y, each padded with its edge pixels
    kH = (len(L) - 2) // 2; kR = L[-1]
    def line(yy):
        yy = 0 if yy < 0 else (H - 1 if yy >= H else yy)
        row = px[yy * W:(yy + 1) * W]
        return [row[0]] * kR + list(row) + [row[-1]] * kR
    return [line(y - kR + i) for i in range(kH)], [(i, kR + L[2 * i], kR + L[2 * i + 1]) for i in range(kH)]

def _area(C, ptr, x):
    for (i, a, b) in ptr:
        for q in range(a + x, b + x + 1): yield C[i][q]

def _median(vals, kn, guess, nanaware):        # getMedian / getNaNAwareMedian
    above = []; below = []
    for v in vals:
        if nanaware and math.isnan(v): kn -= 1
        elif v > guess: above.append(v)
        elif v < guess: below.append(v)
    if nanaware and kn == 0: return F("nan")
    half = kn // 2
    if len(above) > half: return sorted(above)[len(above) - half - 1]
    if len(below) > half: return sorted(below)[half]
    return guess

def outliers(px, W, H, radius, threshold, bright):
    L = P.line_radii(radius); kN = L[-2]; sign = F(-1) if bright else F(1); thr = F(threshold)
    out = list(px)
    for y in range(H):
        C, ptr = _cache(px, W, H, L, y)
        median = F(0) if math.isnan(px[y * W]) else px[y * W]
        for x in range(W):
            mx = F(-FMAX)
            for v in _area(C, ptr, x):
                v = v * sign
                if mx < v: mx = v
            v = px[y * W + x]
            if v * sign + thr < mx:
                median = _median(list(_area(C, ptr, x)), kN, median, False)
                if v * sign + thr < median * sign: v = median
            out[y * W + x] = v
    return out

def remove_nan(px, W, H, radius):
    L = P.line_radii(radius); kN = L[-2]; out = list(px)
    for y in range(H):
        C, ptr = _cache(px, W, H, L, y)
        median = F(0) if math.isnan(px[y * W]) else px[y * W]
        for x in range(W):
            v = px[y * W + x]
            if math.isnan(v): out[y * W + x] = _median(list(_area(C, ptr, x)), kN, median, True)
            else: median = v
    return out

def bitop(px, op, bits):
    vals = [float(v) for v in px if not math.isnan(v)]
    depth = 8 if max(vals) <= 255 else 16; top = 255 if depth == 8 else 65535; c = int(bits, 2)
    out = []
    for v in px:
        if math.isnan(v): out.append(F("nan")); continue
        a = int(v); r = a & c if op == "and" else (a | c if op == "or" else a ^ c)
        out.append(F(min(max(r, 0), top)))
    return out

def jint_f(x):                                 # Java's (int) of a float
    x = float(x)
    if math.isnan(x): return 0
    if x >= 2147483647: return 2147483647
    if x <= -2147483648: return -2147483648
    return int(x)

def blit(d, s, op):                            # FloatBlitter, d the destination (image 1), s the source (image 2)
    if op == "add": return s + d
    if op == "sub": return d - s
    if op == "mul": return s * d
    if op == "div":
        with np.errstate(divide="ignore", invalid="ignore"): return d / s
    if op == "and": return F(jint_f(s) & jint_f(d))
    if op == "or": return F(jint_f(s) | jint_f(d))
    if op == "xor": return F(jint_f(s) ^ jint_f(d))
    if op == "min": return s if s < d else d
    if op == "max": return s if s > d else d
    if op == "ave": return (s + d) / F(2)
    if op == "diff":
        q = d - s; return -q if q < 0 else q
    if op == "copy": return s
    if op == "zero": return d if s == 0 else s

# ---- the cases -------------------------------------------------------------------------------------------------------------------
def run(case, p):
    W, H = case["nx"], case["ny"]; px, row, col = P.to_image(case); op = p["op"]
    with np.errstate(over="ignore", invalid="ignore"):
        if op == "noise": r = noise(px, p["sd"], p["seed"])
        elif op == "salt": r = salt(px, W, H, p["seed"])
        elif op == "despeckle": r = P.rank(px, W, H, 1, "median")
        elif op == "outliers": r = outliers(px, W, H, p["radius"], p["thr"], p.get("which") != "dark")
        elif op == "nans": r = remove_nan(px, W, H, p["radius"])
        elif op == "shadow": r = conv3(px, W, H, SHADOWS[p["dir"]])
        elif op == "convolve":
            k, kw, kh = parse_kernel(p["kernel"]); r = convolve(px, W, H, k, kw, kh, p.get("norm", True) is not False)
        elif op == "tophat": r = tophat(px, W, H, p["radius"], p.get("light", False), p.get("open", False))
        elif op == "math" and p["mop"] == "set": r = [F(p["value"])] * (W * H)
        elif op == "math": r = bitop(px, p["mop"], p["bits"])
    z = [None] * (W * H)
    for py in range(H):
        for qx in range(W):
            v = float(r[py * W + qx])
            if op == "tophat" and abs(v) == FMAX: continue
            if math.isfinite(v): z[row(py) * W + col(qx)] = v
    return z

def calc(A, B, op):                            # the Image Calculator on two matrices as Kurve holds them
    pa, rowa, cola = P.to_image(A); pb, _, _ = P.to_image(B)
    W = min(A["nx"], B["nx"]); H = min(A["ny"], B["ny"])
    rows = [rowa(py) for py in range(H)]; cols = [cola(px) for px in range(W)]; r0 = min(rows); c0 = min(cols)
    z = [None] * (W * H)
    with np.errstate(over="ignore", invalid="ignore", divide="ignore"):
        for py in range(H):
            for px in range(W):
                q = float(blit(pa[py * A["nx"] + px], pb[py * B["nx"] + px], op))
                if math.isfinite(q): z[(rows[py] - r0) * W + (cols[px] - c0)] = q
    return {"nx": W, "ny": H, "xs": A["xs"][c0:c0 + W], "ys": A["ys"][r0:r0 + H], "z": z}

def main():
    rng = np.random.default_rng(20261221)
    cases = []
    def add(name, nx, ny, z, ops, xs=None, ys=None):
        cases.append({"name": name, "nx": nx, "ny": ny, "xs": xs or [float(i) for i in range(nx)], "ys": ys or [float(i) for i in range(ny)], "z": z, "ops": ops})
    shadows = [{"op": "shadow", "dir": d} for d in SHADOWS]
    kernels = [{"op": "convolve", "kernel": "-1 -1 -1\n-1 8 -1\n-1 -1 -1"}, {"op": "convolve", "kernel": "-1 -1 -1 -1 -1\n-1 -1 -1 -1 -1\n-1 -1 24 -1 -1\n-1 -1 -1 -1 -1\n-1 -1 -1 -1 -1"},
               {"op": "convolve", "kernel": "1 2 1\n2 4 2\n1 2 1"}, {"op": "convolve", "kernel": "1 2 1\n2 4 2\n1 2 1", "norm": False}, {"op": "convolve", "kernel": "1 4 6 4 1"},
               {"op": "convolve", "kernel": "1\n3\n1"}, {"op": "convolve", "kernel": "0.1 -0.3 0.7 2.5 -0.2; 1.1 0 0 -3.3 0.25; 0.5 0.5 0.5 0.5 0.5"},
               {"op": "convolve", "kernel": "; ".join(" ".join(str(round(math.exp(-((i - 3) ** 2 + (j - 3) ** 2) / 4.0), 4)) for j in range(7)) for i in range(7))}]
    noises = [{"op": "noise", "sd": 25, "seed": 7}, {"op": "noise", "sd": 25, "seed": -3}, {"op": "noise", "sd": 0.5, "seed": 0}, {"op": "noise", "sd": 3.7, "seed": 2147483647},
              {"op": "noise", "sd": 1e-3, "seed": -2147483648}]
    ranks = [{"op": "despeckle"}] + [{"op": "outliers", "radius": r, "thr": t, "which": w} for (r, t, w) in ((1, 0.5, "bright"), (2, 0.5, "dark"), (3.3, 2.0, "bright"), (1.5, 0.0, "dark"))] + \
            [{"op": "nans", "radius": r} for r in (0.5, 1, 2.5)] + \
            [{"op": "tophat", "radius": r, "light": l, "open": o} for (r, l, o) in ((1.5, False, False), (3, False, False), (2, True, False), (2, False, True), (2.5, True, True))]
    # 1. a field with offsets, values below zero, a zero, and empty cells (one alone, a row's end, two side by side)
    nx, ny = 23, 17
    z = [round(float(math.sin(i * 0.37) * 2 + math.cos(i * 0.11) + rng.normal(0, 0.4)), 6) for i in range(nx * ny)]
    for k in (5 * nx + 7, 16 * nx + 20, 16 * nx + 21, 16 * nx + 22, 9 * nx + 11, 9 * nx + 12): z[k] = None
    z[3 * nx + 3] = 0.0; z[11 * nx + 5] = 9.5; z[2 * nx + 18] = -7.25
    add("field with gaps", nx, ny, z, noises + shadows + kernels + ranks + [{"op": "math", "mop": "set", "value": 3.5}, {"op": "math", "mop": "set", "value": -1e-3}])
    # 2. the same values on falling Y and falling X
    add("falling axes", nx, ny, z, [{"op": "noise", "sd": 2, "seed": 11}, {"op": "shadow", "dir": "northeast"}, {"op": "convolve", "kernel": "0 1 0\n1 -4 2\n0 1 0"},
        {"op": "outliers", "radius": 2, "thr": 0.5, "which": "bright"}, {"op": "nans", "radius": 1}, {"op": "tophat", "radius": 2}],
        xs=[float(nx - 1 - i) for i in range(nx)], ys=[float(ny - 1 - i) for i in range(ny)])
    # 3. a confocal scan of counts with hot pixels and dead ones: whole numbers with ties
    nx, ny = 32, 28
    lam = np.full((ny, nx), 3.0)
    for (cx, cy, a) in ((8, 7, 60), (20, 15, 90), (25, 22, 40), (9, 21, 25)):
        yy, xx = np.mgrid[0:ny, 0:nx]; lam += a * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 4.5)
    zc = [float(v) for v in rng.poisson(lam).ravel()]
    for k in rng.choice(nx * ny, 12, replace=False): zc[int(k)] = float(rng.integers(150, 250))
    for k in rng.choice(nx * ny, 6, replace=False): zc[int(k)] = 0.0
    add("photon counts", nx, ny, zc, [{"op": "despeckle"}, {"op": "outliers", "radius": 2, "thr": 50, "which": "bright"}, {"op": "outliers", "radius": 1, "thr": 2, "which": "dark"},
        {"op": "tophat", "radius": 3}, {"op": "tophat", "radius": 5, "light": True}, {"op": "salt", "seed": 5}, {"op": "salt", "seed": -9},
        {"op": "math", "mop": "and", "bits": "11110000"}, {"op": "math", "mop": "or", "bits": "101"}, {"op": "math", "mop": "or", "bits": "100000000"}, {"op": "math", "mop": "xor", "bits": "11111111"},
        {"op": "math", "mop": "xor", "bits": "-1"}, {"op": "noise", "sd": 25, "seed": 1}] + shadows[:2])
    # 4. a picture's grey values 0..255, and a 16-bit image
    zp = [float(int(v)) for v in rng.integers(0, 256, 40 * 31)]
    add("8-bit picture", 40, 31, zp, [{"op": "salt", "seed": 0}, {"op": "salt", "seed": 123456789}, {"op": "math", "mop": "and", "bits": "1010"}, {"op": "math", "mop": "xor", "bits": "1000000001"}])
    z16 = [float(int(v)) for v in rng.integers(0, 4096, 17 * 13)]; z16[5] = None
    add("16-bit image", 17, 13, z16, [{"op": "math", "mop": "and", "bits": "111111110000"}, {"op": "math", "mop": "or", "bits": "1111111111111111111"}, {"op": "math", "mop": "xor", "bits": "1"}])
    # 5. small and odd shapes
    add("one row", 6, 1, [1.0, 4.0, None, 8.0, 5.0, 7.0], [{"op": "shadow", "dir": "west"}, {"op": "convolve", "kernel": "1 1 1\n1 1 1\n1 1 1"}, {"op": "nans", "radius": 2}, {"op": "outliers", "radius": 1, "thr": 1, "which": "bright"}, {"op": "tophat", "radius": 1}])
    add("one column", 1, 5, [3.0, 1.0, 4.0, None, 5.0], [{"op": "shadow", "dir": "south"}, {"op": "convolve", "kernel": "1 2 1"}, {"op": "nans", "radius": 1}, {"op": "despeckle"}])
    zn = [None] * 30; zn[0] = 2.0; zn[29] = 6.0
    add("almost empty", 6, 5, zn, [{"op": "nans", "radius": 1}, {"op": "nans", "radius": 3}, {"op": "nans", "radius": 10}, {"op": "tophat", "radius": 1}, {"op": "outliers", "radius": 1, "thr": 0, "which": "bright"}])
    for c in cases: c["want"] = [run(c, p) for p in c["ops"]]
    # the Image Calculator: pairs of matrices
    def mat(nx, ny, z, xr=False, yr=False):
        return {"nx": nx, "ny": ny, "xs": [float(nx - 1 - i if xr else i) * 0.25 for i in range(nx)], "ys": [float(ny - 1 - i if yr else i) * 0.5 for i in range(ny)], "z": z}
    A = mat(23, 17, z); zb = [round(float(v), 5) for v in rng.normal(0, 2, 23 * 17)]
    for k in (0, 7, 40, 100): zb[k] = 0.0
    zb[200] = None; zb[201] = -0.0
    B = mat(23, 17, zb)
    big = [float(v) for v in (1e10, -1e10, 2.5e9, -3e9, 7.9, -7.9, 0.5, -0.5)] * 4 + [None] * 4
    calcs = []
    ops = ["add", "sub", "mul", "div", "and", "or", "xor", "min", "max", "ave", "diff", "copy", "zero"]
    for op in ops: calcs.append({"name": "same size", "A": A, "B": B, "op": op})
    small = mat(11, 9, [round(float(v), 3) for v in rng.normal(5, 3, 99)], xr=True)
    for op in ("add", "div", "min", "zero"):
        calcs.append({"name": "smaller second, falling X", "A": A, "B": small, "op": op}); calcs.append({"name": "smaller first, falling X", "A": small, "B": A, "op": op})
    C = mat(9, 4, big); D = mat(9, 4, list(reversed(big)), yr=True)
    for op in ("and", "or", "xor", "div", "min", "max", "diff"): calcs.append({"name": "large values, falling Y", "A": C, "B": D, "op": op})
    for c in calcs: c["want"] = calc(c["A"], c["B"], c["op"])
    # outside ImageJ: SciPy's correlate (ImageJ's Convolve does not turn the kernel round), grey opening and closing over ImageJ's
    # circle, and its 3 × 3 median, each with the edges repeated (mode "nearest"), on the images with no empty cell
    from scipy import ndimage
    def circle(radius):
        L = P.line_radii(radius); kR = L[-1]; fp = np.zeros((2 * kR + 1, 2 * kR + 1), bool)
        for i in range(2 * kR + 1): fp[i, kR + L[2 * i]:kR + L[2 * i + 1] + 1] = True
        return fp
    sp = []
    nf, mf = 23, 17; zf = [round(float(math.sin(i * 0.37) * 2 + math.cos(i * 0.11) + rng.normal(0, 0.4)), 6) for i in range(nf * mf)]
    for (name, nx, ny, zz) in (("field", nf, mf, zf), ("photon counts", 32, 28, zc), ("8-bit picture", 40, 31, zp)):
        case = {"nx": nx, "ny": ny, "xs": [float(i) for i in range(nx)], "ys": [float(i) for i in range(ny)], "z": zz}
        px, row, col = P.to_image(case); img = np.array(px, dtype=np.float32).reshape(ny, nx)
        def back(a):
            z = [None] * (nx * ny)
            for py in range(ny):
                for qx in range(nx): z[row(py) * nx + col(qx)] = float(a[py, qx])
            return z
        for kt in ("-1 -1 -1\n-1 8 -1\n-1 -1 -1", "1 2 1\n2 4 2\n1 2 1", "0.1 -0.3 0.7 2.5 -0.2; 1.1 0 0 -3.3 0.25; 0.5 0.5 0.5 0.5 0.5", "1 4 6 4 1"):
            k, kw, kh = parse_kernel(kt); K = np.array([float(q) for q in k]).reshape(kh, kw); ssum = float(K.sum()); sc = 1.0 / ssum if ssum != 0 else 1.0
            sp.append({"case": case, "name": name, "p": {"op": "convolve", "kernel": kt}, "kind": "conv", "scale": float(np.abs(K).sum() * np.abs(img).max() * sc if sc > 0 else np.abs(K).sum() * np.abs(img).max()),
                       "want": back(ndimage.correlate(img.astype(np.float64), K, mode="nearest") * sc)})
        for (r, light, dont) in ((1.5, False, False), (3, False, False), (2, True, False), (2, False, True), (2.5, True, True)):
            fp = circle(r)
            op = ndimage.grey_closing(img, footprint=fp, mode="nearest") if light else ndimage.grey_opening(img, footprint=fp, mode="nearest")
            sp.append({"case": case, "name": name, "p": {"op": "tophat", "radius": r, "light": light, "open": dont}, "kind": "morph", "want": back(op if dont else (img - op).astype(np.float32))})
        sp.append({"case": case, "name": name, "p": {"op": "despeckle"}, "kind": "median", "want": back(ndimage.median_filter(img, size=3, mode="nearest"))})
    out = {"about": "ImageJ 1.54f's Process menu's rest and its Image Calculator on 32-bit images, written again from its source (tools/ref/ij_process2.py)",
           "cases": cases, "calc": calcs, "scipy": sp}
    path = os.path.join(here, "fixtures", "ij-process2.json")
    with open(path, "w") as fh: json.dump(out, fh, separators=(",", ":"))
    print(f"wrote {path}: {len(cases)} images, {sum(len(c['ops']) for c in cases)} operations, {len(calcs)} calculations")

if __name__ == "__main__": main()
