"""ImageJ 1.54f's resize, Make Montage and Reslice (FIJI_SPEC F.5, its second half), written again from its source in Python, NumPy's
float32 where Java's arithmetic is float, as a reference for Kurve's ijResize, ijResizeAvg, ijMontage and ijReslice:

  FloatProcessor.resize(w, h) of a whole image (the destination's centre shifted by a quarter of the scale when interpolating; bilinear
  held within 0 and W - 1.001; bicubic by getBicubicInterpolatedPixel; nearest by (int)), ImageProcessor.resizeLinearly (an image one
  pixel wide or high), ImageProcessor.resize(w, h, true) by FloatProcessor.downsize, downsize1D and DownsizeTable (a kernel 1, 2 or 4
  pixels wide, its weights floats and normalised to 1, the sums float), MontageMaker.makeMontage2 (tiles of (int)(W*scale) by
  (int)(H*scale), averaged when narrower than 200, a border between; the values to fill the montage and its border given, as ImageJ
  takes them from the display), and Slicer's resliceRectOrLine with getSlice (getOrthoLine, getLine by getInterpolatedValue, the rows
  turned with Rotate and reversed with Flip, then resized bilinear to the slices' spacing).

The bilinear and bicubic interpolation are ij_transform.py's (checked in F.4). Cases: a field with empty cells, spots, 3 x 5, a column,
a row and 2 x 2. Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_montage.py (writes fixtures/ij-montage.json)."""
import os, sys, json, math
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import ij_transform as T

F = np.float32

def jint(x):                                     # Java's (int)
    if x != x: return 0
    if x >= 2147483647: return 2147483647
    if x <= -2147483648: return -2147483648
    return int(x)

def resize_lin(px, W, H, W2, H2):                # resizeLinearly: one pixel wide (turned left and back) or high
    rot = W == 1
    w1, w2 = (H, H2) if rot else (W, W2)
    d1 = [px[i * W] for i in range(H)] if rot else [px[i] for i in range(W)]
    sc = (w1 - 1) / (w2 - 1) if w2 != 1 else (math.inf if w1 > 1 else math.nan)
    d2 = []
    for x in range(w2):
        x1 = jint(x * sc if not (x == 0 and math.isinf(sc)) else math.nan)
        x2 = x1 + 1
        if x2 == w1: x2 = w1 - 1
        fr = (x * sc if not (x == 0 and math.isinf(sc)) else math.nan) - x1
        d2.append(F((1.0 - fr) * float(d1[x1]) + fr * float(d1[x2])))
    out = np.zeros(W2 * H2, dtype=F)
    for y in range(H2):
        for x in range(W2): out[y * W2 + x] = d2[y] if rot else d2[x]
    return out

def resize(px, W, H, W2, H2, interp):            # FloatProcessor.resize(dstWidth, dstHeight), the whole image
    px = np.asarray(px, dtype=F)
    if W == W2 and H == H2: return px.copy()
    if (W == 1 or H == 1) and interp != "none": return resize_lin(px, W, H, W2, H2)
    sX, sY, xS, yS = W / 2.0, H / 2.0, W2 / W, H2 / H
    dX, dY = W2 / 2.0, H2 / 2.0
    if interp != "none":
        if W2 != W: dX += xS / 4.0
        if H2 != H: dY += yS / 4.0
    out = np.zeros(W2 * H2, dtype=F)
    for y in range(H2):
        ys = (y - dY) / yS + sY
        if interp == "bilinear":
            if ys < 0.0: ys = 0.0
            if ys >= H - 1.0: ys = H - 1.001
        for x in range(W2):
            xs = (x - dX) / xS + sX
            if interp == "bicubic": out[y * W2 + x] = F(T.bicubic(px, W, H, xs, ys, 0.0))
            elif interp == "bilinear":
                if xs < 0.0: xs = 0.0
                if xs >= W - 1.0: xs = W - 1.001
                out[y * W2 + x] = F(T.bilin(px, W, xs, ys))
            else: out[y * W2 + x] = px[W * int(ys) + int(xs)]
    return out

def down_table(src_size, origin, length, dst_size, interp):   # DownsizeTable
    k = {"none": 1, "bilinear": 2, "bicubic": 4}[interp]; scale = length / dst_size
    si = lambda d: origin - 0.5 + (d + 0.5) * scale
    di = lambda s: (s - origin + 0.5) / scale - 0.5
    def kernel(x):
        if interp == "bilinear": return F(1.0) - F(abs(x))
        if interp == "bicubic": return F(T.cubic(x))
        return F(1.0)
    s0 = max(0, int(math.ceil(1e-8 + si(-0.5 * k)))); s1 = min(src_size - 1, int(math.floor(1e-8 + si(dst_size - 1 + 0.5 * k))))
    n = (s1 - s0 + 1) * k; idx = [-1] * n; w = [F(0.0)] * n
    for d in range(dst_size):
        tot = 0.0
        lo = int(math.ceil(1e-8 + si(d - 0.5 * k))); hi = int(math.floor(-1e-8 + si(d + 0.5 * k)))
        for src in range(lo, hi + 1):
            s = 0 if src < 0 else (src_size - 1 if src >= src_size else src)
            p = (s - s0) * k
            while idx[p] != -1 and idx[p] != d: p += 1
            idx[p] = d; wt = kernel(d - di(src)); tot += float(wt); w[p] = F(w[p] + wt)
        a = max(0, (lo - s0) * k); b = min(n - 1, (hi - s0) * k + (k - 1))
        for i in range(a, b + 1):
            if idx[i] == d: w[i] = F(float(w[i]) / tot)
    idx = [0 if i == -1 else i for i in idx]
    return k, s0, s1, idx, w

def down1(px, W, H, W2, H2, xdir, interp):       # downsize1D
    k, s0, s1, idx, w = down_table(W, 0, W, W2, interp) if xdir else down_table(H, 0, H, H2, interp)
    sP, sL, dP, dL, lines = (1, W, 1, W2, H2) if xdir else (W, 1, W2, 1, W2)
    out = np.zeros(W2 * H2, dtype=F)
    for line in range(lines):
        off = line * dL; tp = 0
        for sp in range(s0, s1 + 1):
            v = px[sp * sP + line * sL]
            for i in range(k):
                q = off + idx[tp] * dP; out[q] = F(out[q] + F(v * w[tp])); tp += 1
    return out

def resize_avg(px, W, H, W2, H2, interp):        # ImageProcessor.resize(w, h, true)
    px = np.asarray(px, dtype=F)
    if W2 >= W and H2 >= H: return resize(px, W, H, W2, H2, interp)
    q, w, h = px, W, H
    if W2 < w: q = down1(q, w, h, W2, h, True, interp); w = W2
    if H2 < h: q = down1(q, w, h, w, H2, False, interp); h = H2
    if w != W2 or h != H2: q = resize(q, w, h, W2, H2, interp)
    return q

def montage(slices, W, H, o):                    # MontageMaker.makeMontage2
    cols, rows, sc, first, last, inc, bw = o["columns"], o["rows"], o["scale"], o["first"], o["last"], o["inc"], o["border"]
    w, h = jint(W * sc), jint(H * sc); MW, MH = w * cols + bw * (cols - 1), h * rows + bw * (rows - 1)
    out = np.full(MW * MH, F(o["bg"]), dtype=F); tiles = []
    x = y = 0; k = first
    while k <= last:
        t = np.asarray(slices[k - 1], dtype=F)
        if sc != 1.0: t = resize_avg(t, W, H, w, h, "bilinear") if w < 200 else resize(t, W, H, w, h, "bilinear")
        for r in range(h):
            if y + r >= MH: break
            for c in range(w):
                if x + c < MW: out[(y + r) * MW + x + c] = t[r * w + c]
        tiles.append([k, x, y]); x += w + bw
        if x >= MW:
            x = 0; y += h + bw
            if y >= MH: break
        k += inc
    if bw > 0:
        fg = F(o["fg"])
        X = w
        while X < MW:
            for yy in range(MH):
                for c in range(X, min(MW, X + bw)): out[yy * MW + c] = fg
            X += w + bw
        Y = h
        while Y < MH:
            for r in range(Y, min(MH, Y + bw)):
                for c in range(MW): out[r * MW + c] = fg
            Y += h + bw
    return out, MW, MH, w, h, tiles

def interp_value(px, W, H, x, y):                 # ImageProcessor.getInterpolatedValue (with getInterpolatedEdgeValue)
    def p(a, b): return float(px[b * W + a])
    def edge(a, b):
        a = 0 if a <= 0 else (W - 1 if a >= W else a); b = 0 if b <= 0 else (H - 1 if b >= H else b); return p(a, b)
    f = p
    if x < 0.0 or x >= W - 1.0 or y < 0.0 or y >= H - 1.0:
        if x < -1.0 or x >= W or y < -1.0 or y >= H: return 0.0
        f = edge
    xb, yb = jint(x), jint(y); xf, yf = x - xb, y - yb
    if xf < 0.0: xf = 0.0
    if yf < 0.0: yf = 0.0
    ll, lr, ur, ul = f(xb, yb), f(xb + 1, yb), f(xb + 1, yb + 1), f(xb, yb + 1)
    ua = ul + xf * (ur - ul); la = ll + xf * (lr - ll)
    return la + yf * (ua - la)

def reslice(slices, W, H, o):                    # Slicer.resliceRectOrLine with getSlice
    N = len(slices); flip, rot, inSp, outSp = o.get("flip", False), o.get("rotate", False), o.get("inSp", 1.0), o["outSp"]
    px = [np.asarray(s, dtype=F) for s in slices]
    xI = yI = 0.0
    if "line" in o:
        x1, y1, x2, y2 = [float(jint(v)) for v in o["line"]]
        dx, dy = x2 - x1, y2 - y1; nrm = math.sqrt(dx * dx + dy * dy) / outSp
        xI, yI = -(dy / nrm), dx / nrm; nOut = max(1, o.get("count", 1))
    else:
        r = o.get("rect", [0, 0, W, H]); st = o.get("start", "top")
        if st == "top": x1, y1, x2, y2, yI, nOut = r[0], r[1], r[0] + r[2], r[1], outSp, jint(r[3] / outSp)
        elif st == "left": x1, y1, x2, y2, xI, nOut = r[0], r[1], r[0], r[1] + r[3], outSp, jint(r[2] / outSp)
        elif st == "bottom": x1, y1, x2, y2, yI, nOut = r[0], r[1] + r[3] - 1, r[0] + r[2], r[1] + r[3] - 1, -outSp, jint(r[3] / outSp)
        else: x1, y1, x2, y2, xI, nOut = r[0] + r[2] - 1, r[1], r[0] + r[2] - 1, r[1] + r[3], -outSp, jint(r[2] / outSp)
        x1, y1, x2, y2 = float(x1), float(y1), float(x2), float(y2)
    def ortho_line(v, a, b, c, d):
        ck = a < 0 or a > W or b < 0 or b > H or c < 0 or c > W or d < 0 or d > H
        dx, dy = c - a, d - b; n = max(abs(dx), abs(dy)); xi, yi = int(dx / n), int(dy / n); L = []
        for i in range(n):
            if ck: L.append(v[b * W + a] if (a > 0 and a < W and b > 0 and b < H) else F(0.0))
            else: L.append(v[b * W + a])
            a += xi; b += yi
        return L
    def get_line(v, a, b, c, d):
        dx, dy = c - a, d - b; n = int(math.floor(math.sqrt(dx * dx + dy * dy) + 0.5)); xi, yi = dx / n, dy / n; L = []; rx, ry = a, b
        for i in range(n): L.append(F(interp_value(v, W, H, rx, ry))); rx += xi; ry += yi
        return L
    out = []; SW = SH = 0; anyI = False
    for s in range(nOut):
        ortho = (int(x1) == x1 and int(y1) == y1 and x1 == x2) or y1 == y2   # getSlice decides it for each slice
        if not ortho: anyI = True
        rows_ = []
        for i in range(N):
            k = N - 1 - i if flip else i
            rows_.append(ortho_line(px[k], int(x1), int(y1), int(x2), int(y2)) if ortho else get_line(px[k], x1, y1, x2, y2))
        L = len(rows_[0]); iw, ih = (N, L) if rot else (L, N); ip = np.zeros(iw * ih, dtype=F)
        for i, Lr in enumerate(rows_):
            for j, v in enumerate(Lr):
                if rot: ip[j * iw + i] = v
                else: ip[i * iw + j] = v
        if inSp != 1.0:
            w2, h2 = (jint(N * inSp), L) if rot else (L, jint(N * inSp))
            ip = resize(ip, iw, ih, w2, h2, "bilinear"); iw, ih = w2, h2
        out.append(ip); SW, SH = iw, ih
        x1 += xI; x2 += xI; y1 += yI; y2 += yI
    return out, SW, SH, not anyI

def js(a): return [None if v != v else float(v) for v in np.asarray(a, dtype=F)]

def cases():
    rng = np.random.default_rng(7); C = []
    W, H = 20, 14; S = []
    for k in range(6):
        z = (rng.normal(100.0, 15.0, W * H) + 40.0 * k).astype(F)
        if k == 2: z[[5, 6, 47, 130]] = np.nan
        S.append(z)
    C.append(("field", W, H, S))
    W, H = 32, 24; yy, xx = np.mgrid[0:H, 0:W]; S = []
    for k in range(5):
        g = 800.0 * np.exp(-((xx - 9.5) ** 2 + (yy - 11.3) ** 2) / (2 * (1.6 + 0.4 * abs(k - 2)) ** 2)) + 600.0 * np.exp(-((xx - 22.2) ** 2 + (yy - 6.7) ** 2) / 8.0)
        S.append(rng.poisson(g + 30.0).astype(F).ravel())
    C.append(("spots", W, H, S))
    C.append(("small", 3, 5, [np.arange(15, dtype=F) * F(1.5 + k) - F(3) for k in range(4)]))
    C.append(("column", 1, 7, [np.array([1, 4, 9, 16, 25, 36, 49], dtype=F) * F(k + 1) for k in range(3)]))
    C.append(("row", 9, 1, [np.array([2, 3, 5, 7, 11, 13, 17, 19, 23], dtype=F) - F(k) for k in range(3)]))
    C.append(("two", 2, 2, [np.array([1.0, 2.0, 3.0, 5.0], dtype=F) * F(k + 1) for k in range(2)]))
    return C

def main():
    out = {"cases": [], "resize": [], "montage": [], "reslice": []}
    for name, W, H, S in cases():
        out["cases"].append({"name": name, "W": W, "H": H, "slices": [js(s) for s in S]})
        sizes = [(jint(W * 1.7) or 1, jint(H * 1.7) or 1), (max(1, jint(W * 0.6)), max(1, jint(H * 0.6))), (W + 3, max(1, H - 2)),
                 (max(1, W // 3), H * 2), (1, H), (W, 1), (W * 2, H * 2)]
        for (W2, H2) in sizes:
            for interp in ("none", "bilinear", "bicubic"):
                for avg in (False, True):
                    fn = resize_avg if avg else resize
                    out["resize"].append({"case": name, "k": 0 if name != "field" else 2, "W2": W2, "H2": H2, "interp": interp, "avg": avg,
                                          "z": js(fn(S[0 if name != "field" else 2], W, H, W2, H2, interp))})
        n = len(S); c0 = int(math.sqrt(n)); r0 = c0; m = n - c0 * r0
        if m > 0: c0 += int(math.ceil(m / r0))
        for o in [dict(columns=c0, rows=r0, scale=1.0, first=1, last=n, inc=1, border=0, bg=0, fg=0),
                  dict(columns=c0, rows=r0, scale=0.5, first=1, last=n, inc=1, border=2, bg=0, fg=255),
                  dict(columns=2, rows=2, scale=1.5, first=2, last=n, inc=2, border=1, bg=-5, fg=999),
                  dict(columns=c0 + 1, rows=r0, scale=0.33, first=1, last=n, inc=1, border=3, bg=0, fg=1),
                  dict(columns=1, rows=1, scale=0.25, first=1, last=n, inc=1, border=0, bg=0, fg=0)]:
            if jint(W * o["scale"]) < 1 or jint(H * o["scale"]) < 1: continue
            z, MW, MH, w, h, tiles = montage(S, W, H, o)
            out["montage"].append(dict(o, case=name, z=js(z), W=MW, H=MH, w=w, h=h, tiles=tiles))
        if n < 2 and False: continue
        rs = [dict(start="top", outSp=1.0), dict(start="left", outSp=1.0), dict(start="bottom", outSp=2.0), dict(start="right", outSp=1.5),
              dict(start="top", outSp=0.5, flip=True), dict(start="left", outSp=0.5, rotate=True), dict(start="top", outSp=1.0, inSp=4.0),
              dict(start="left", outSp=2.0, inSp=2.5, rotate=True, flip=True), ]
        if W > 2 and H > 2: rs.append(dict(rect=[1, 1, W - 2, H - 2], start="bottom", outSp=1.0))   # a selection is inside the image
        if W > 1 and H > 1:
            rs += [dict(line=[0.0, H / 2.0, W - 1.0, H / 2.0], outSp=1.0), dict(line=[W / 3.0, 0.0, W / 3.0, H - 1.0], outSp=1.0, count=3),
                   dict(line=[0.4, 0.7, W - 1.2, H - 1.6], outSp=1.0, count=2, inSp=2.0), dict(line=[W - 1.0, 0.0, 0.0, H - 1.0], outSp=0.75, rotate=True, count=4)]
        for o in rs:
            if "rect" in o and (o["rect"][2] < 1 or o["rect"][3] < 1): continue
            if "line" in o and [jint(v) for v in o["line"][:2]] == [jint(v) for v in o["line"][2:]]: continue   # no length once truncated
            sl, SW, SH, ortho = reslice(S, W, H, o)
            out["reslice"].append(dict(o, case=name, slices=[js(s) for s in sl], W=SW, H=SH, n=len(sl), ortho=ortho))
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fixtures", "ij-montage.json")
    json.dump(out, open(p, "w")); print(len(out["resize"]), "resizes,", len(out["montage"]), "montages,", len(out["reslice"]), "reslices")

if __name__ == "__main__": main()
