"""ImageJ's Process › FFT › Custom Filter and Edit › Invert, Fill, Clear, Clear Outside on a 32-bit image (FIJI_SPEC F.14): the
reference for Kurve's ijCustomFilter and ijEdit, written again from ImageJ 1.54f's source (read as text; ImageJ itself is not run here),
into fixtures/ij-edit.json.

  ij.plugin.filter.FFTCustomFilter   the image mirrored into a power-of-two square at least 1.5 times its longer side (FFTFilter.tileMirror),
                                     the filter resized to the square (ImageProcessor.resize, no interpolation) and its quadrants swapped,
                                     fhtPixels[i]*filter.getf(i) for a 32-bit filter, (float)(fhtPixels[i]*(filter.get(i)/255.0)) for an
                                     8-bit one, the inverse transform cropped
  ij.process.FloatProcessor          INVERT: max2 - (v1 - min2), min2 and max2 the display range as floats, over the selection and its mask
  ij.plugin.filter.Filler            fill and clear over the selection's mask, clearOutside over the rest
  Kurve's own                        an empty cell of the image filled with the mean first and left empty after, one of the filter taken as 0;
                                     Clear empties where ImageJ puts its background colour (a value given is ImageJ's fill)

The transform, the mirror image, the resize and the selections' masks are the ports of ij_fft.py, ij_montage.py and ij_read.py. Beside
them, filters that are the same at a frequency and its opposite are applied by NumPy's own fft2 in double precision ("numpy").

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_edit.py   (writes fixtures/ij-edit.json)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import ij_fft as FT, ij_montage as MO, ij_read as RD
F = np.float32

def custom(z, nx, ny, k, kx, ky, as_bytes):
    v = FT.to_image(z, nx, ny); holes = {i for i in range(nx * ny) if not math.isfinite(float(v[i]))}
    m = F(FT.fmean(v)); w = np.array([q if math.isfinite(float(q)) else m for q in v], F)
    N = 2
    while N < 1.5 * max(nx, ny): N *= 2
    x0 = int(math.floor((N - nx) / 2.0 + 0.5)); y0 = int(math.floor((N - ny) / 2.0 + 0.5))
    x = FT.tile_mirror(w, nx, ny, N, x0, y0); FT.rc2dfht(x, False, N)
    q = FT.to_image(k, kx, ky); q = np.array([F(0) if not math.isfinite(float(t)) else t for t in q], F)
    q = FT.swapq(MO.resize(q, kx, ky, N, N, "none").astype(F), N)
    for i in range(N * N): x[i] = F(float(x[i]) * (float(q[i]) / 255.0)) if as_bytes else x[i] * q[i]
    FT.rc2dfht(x, True, N); X = x.reshape(N, N)
    return FT.back_same(X[y0:y0 + ny, x0:x0 + nx].reshape(-1).copy(), nx, ny, holes), N

def by_numpy(z, nx, ny, k, kx, ky, as_bytes):
    """The same filter by NumPy's transform in double precision, the mirrored square from scipy-free indexing (reflections)."""
    N = 2
    while N < 1.5 * max(nx, ny): N *= 2
    x0 = int(math.floor((N - nx) / 2.0 + 0.5)); y0 = int(math.floor((N - ny) / 2.0 + 0.5))
    v = FT.to_image(z, nx, ny).astype(float).reshape(ny, nx)
    ref = lambda i, n: (lambda t: t if t < n else 2 * n - 1 - t)(i % (2 * n))     # mirrored about the edges, the edge cell twice
    T = np.array([[v[ref(r - y0, ny), ref(c - x0, nx)] for c in range(N)] for r in range(N)])
    q = MO.resize(FT.to_image(k, kx, ky), kx, ky, N, N, "none").astype(float).reshape(N, N)
    H = np.fft.ifftshift(q) / (255.0 if as_bytes else 1.0)
    out = np.fft.ifft2(np.fft.fft2(T) * H).real[y0:y0 + ny, x0:x0 + nx]
    return [float(out[ny - 1 - j, i]) for j in range(ny) for i in range(nx)]

def geom(xs, ys):
    """Kurve's axes as ImageJ's calibration on the TIFF Kurve writes: X rising to the right, the largest Y at the top."""
    X = sorted(xs); Y = sorted(ys, reverse=True); W, H = len(X), len(Y)
    pw = (X[-1] - X[0]) / (W - 1); ph = (Y[0] - Y[-1]) / (H - 1)
    return {"pw": pw, "ph": ph, "xo": 0.5 - X[0] / pw, "yo": Y[0] / ph + 0.5, "cx": X, "cy": Y}, X, Y

def edit(z, xs, ys, p):
    nx, ny = len(xs), len(ys); ij, X, Y = geom(xs, ys); reg = p.get("reg") or {"kind": "all"}
    x0, y0, w, h, mask, _ = RD.roi_of(reg, ij, nx, ny); inside = set()
    for r in range(h):
        for c in range(w):
            if mask is None or mask[r][c]: inside.add((y0 + r, x0 + c))
    row = {v: j for j, v in enumerate(ys)}; col = {v: i for i, v in enumerate(xs)}; out = list(z)
    vals = [q for q in z if q is not None]; lo = p.get("lo"); hi = p.get("hi"); lo = min(vals) if lo is None else lo; hi = max(vals) if hi is None else hi
    for py in range(ny):
        for px in range(nx):
            i = row[Y[py]] * nx + col[X[px]]; inn = (py, px) in inside
            if p["op"] == "invert":
                if inn and z[i] is not None: out[i] = float(F(F(hi) - F(F(z[i]) - F(lo))))
            elif inn == (p["op"] != "outside"): out[i] = p.get("value")
    return out

def main():
    cases, nump, edits = [], [], []
    def cf(name, nx, ny, z, kx, ky, k, as_bytes, sym=False):
        want, N = custom(z, nx, ny, k, kx, ky, as_bytes)
        cases.append({"name": name, "nx": nx, "ny": ny, "z": z, "kx": kx, "ky": ky, "k": k, "bytes": as_bytes, "N": N, "want": FT.b64(want)})
        if sym: nump.append({"name": name, "nx": nx, "ny": ny, "z": z, "kx": kx, "ky": ky, "k": k, "bytes": as_bytes, "want": by_numpy(z, nx, ny, k, kx, ky, as_bytes)})
    # a filter given by f(u, v) in cells from the middle, u to the right, v up; the middle is ImageJ's cell N/2, N/2 from the top left
    def filt(kx, ky, f): return [f(i - kx // 2, (ky - 1 - j) * -1 + ky // 2) for j in range(ky) for i in range(kx)]
    sp = FT.spots(40, 30, 3); z = [float(q) for q in sp]
    disc = lambda R: (lambda u, v: 255 if u * u + v * v <= R * R else 0)
    gauss = lambda s: (lambda u, v: math.exp(-(u * u + v * v) / (2 * s * s)))
    cf("spots 40 × 30, a disc of 0 and 255", 40, 30, z, 64, 64, filt(64, 64, disc(9)), True, True)
    cf("spots 40 × 30, the same disc taken as it is", 40, 30, z, 64, 64, filt(64, 64, disc(9)), False)
    cf("spots 40 × 30, a Gaussian", 40, 30, z, 64, 64, filt(64, 64, gauss(6.5)), False, True)
    cf("spots 40 × 30, a disc of 32 × 32 stretched", 40, 30, z, 32, 32, filt(32, 32, disc(5)), True)
    cf("spots 40 × 30, one side alone, 51 × 37 stretched", 40, 30, z, 51, 37, filt(51, 37, lambda u, v: 1.5 if u > 2 else 0.25), False)
    h = list(z)
    for i in (0, 7, 41, 600, 1199): h[i] = None
    k = filt(64, 64, gauss(8)); k[100] = None; k[2080] = None
    cf("spots with empty cells, a filter with empty cells", 40, 30, h, 64, 64, k, False)
    cf("16 × 16 against a filter larger than its square", 16, 16, [float((7 * i * i + 3 * i) % 101) for i in range(256)], 70, 70, filt(70, 70, gauss(9)), False)
    cf("5 × 3", 5, 3, [float(q) for q in (3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9)], 8, 8, filt(8, 8, gauss(1.7)), False, True)

    rng = np.random.default_rng(11); nx, ny = 23, 17; xs = [1.5 + 0.25 * i for i in range(nx)]; ys = [-2.0 + 0.5 * j for j in range(ny)]
    a = [float(q) for q in np.round(rng.gamma(3.0, 211.37, nx * ny), 3)]
    for i in (5, 60, 222): a[i] = None
    shapes = {"all": {"kind": "all"}, "rect": {"kind": "rect", "x0": 2.5, "x1": 4.3, "y0": -1, "y1": 3}, "oval": {"kind": "oval", "x0": 2, "x1": 6, "y0": -1.5, "y1": 4.5},
              "poly": {"kind": "poly", "pts": [[2.1, -1.2], [6.4, 0.3], [4.0, 5.2], [3.3, 1.1]]}}
    def ed(name, z, xs, ys, **p): edits.append({"name": name, "z": z, "xs": xs, "ys": ys, "p": p, "want": edit(z, xs, ys, p)})
    for s, r in shapes.items():
        ed("invert, " + s, a, xs, ys, op="invert", reg=r); ed("invert over a range, " + s, a, xs, ys, op="invert", reg=r, lo=100.1, hi=900.7)
        if s == "all": continue
        ed("fill, " + s, a, xs, ys, op="fill", reg=r, value=12.5); ed("clear, " + s, a, xs, ys, op="clear", reg=r, value=None)
        ed("clear outside, " + s, a, xs, ys, op="outside", reg=r, value=None); ed("outside 0, " + s, a, xs, ys, op="outside", reg=r, value=0)
    for s in ("oval", "poly"):                                   # the axes running the other way: the same places, other cells
        ed("X and Y falling, clear outside, " + s, a, xs[::-1], ys[::-1], op="outside", reg=shapes[s], value=None)
        ed("X falling, invert, " + s, a, xs[::-1], ys, op="invert", reg=shapes[s])
    out = {"what": "ImageJ 1.54f's Custom Filter and Edit's Invert, Fill, Clear, Clear Outside, ported (tools/ref/ij_edit.py)", "numpyv": np.__version__, "custom": cases, "numpy": nump, "edits": edits}
    with open(os.path.join(here, "fixtures", "ij-edit.json"), "w") as f: json.dump(out, f, separators=(",", ":"))
    print(len(cases), "filters,", len(nump), "by NumPy,", len(edits), "edits")

if __name__ == "__main__": main()
