"""ImageJ's Image › Stacks on a stack of 32-bit images (FIJI_SPEC F.5): the reference for Kurve's ANA_KINDS.ijzproject and
ANA_KINDS.ijzprofile, written again from ImageJ 1.54f's source (read as text; ImageJ itself is not run here), NumPy's float32
wherever Java computes in float and Python's float where it computes in double, into fixtures/ij-stacks.json.

  ij.plugin.ZProjector                  Average Intensity (doAverageFloatProjection: the double sum of the slices' values that are
                                        not NaN over their count, cast to float), Max and Min Intensity (from ∓Float.MAX_VALUE, a NaN
                                        never taken), Sum Slices (the float running sum of AverageIntensity, no division), Standard
                                        Deviation (double sums of v and v², (n·Σv² − (Σv)²)/n, Math.sqrt of it over n − 1 cast to
                                        float, 0 where not above 0), Median (Arrays.sort of the floats, NaN last, the middle one, or the
                                        two middle ones' float sum over 2f); start and stop slices
  ij.plugin.ZAxisProfiler               each slice's mean over the selection (FloatStatistics: the double sum of the float values in
                                        the mask, not NaN, row by row, over their count) cast to float; a straight line's mean of its
                                        ProfilePlot samples, each cast to float (getLineStatistics)

Kurve's own rule beside ImageJ's (FIJI_SPEC decision 10): where a cell's slice is empty, ImageJ's Sum is NaN, its SD 0 and its
median takes the empty value as the largest; Kurve leaves those cells empty, and with skip works the three out over the slices
that hold a value. A result here is Kurve's: ImageJ's number wherever ImageJ's arithmetic read no empty value.

The selection's cells come from ij_read.roi_of (ImageJ's OvalRoi mask, PolygonFiller with float corners), on a calibration made
from the case's axes as Kurve's ijGeom makes it (the axes' steps are powers of two, so the TIFF's rational is exact).

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_stacks.py   (writes fixtures/ij-stacks.json)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
sys.path.insert(0, here)
import numpy as np
import ij_read as R

F = np.float32
FMAX = float(np.finfo(np.float32).max)

def to_px(case, z):                                     # Kurve's z (rows by rising Y unless ys falls) → ImageJ's pixels, top row first
    nx, ny = case["nx"], case["ny"]; yrev = case["ys"][0] > case["ys"][-1]; xrev = case["xs"][0] > case["xs"][-1]
    px = []
    for py in range(ny):
        r = py if yrev else ny - 1 - py
        for qx in range(nx):
            c = nx - 1 - qx if xrev else qx
            v = z[r * nx + c]; px.append(F("nan") if v is None else F(v))
    return px

def jsort(a):                                           # Arrays.sort(float[]): numbers rising, -0.0 before 0.0, NaN last
    num = sorted([v for v in a if v == v], key=lambda v: (float(v), math.copysign(1.0, float(v))))
    return num + [v for v in a if v != v]

def zproject(slices, n, method, start, stop, skip):
    S = slices[start - 1:stop]; k = len(S); out = [None] * n
    for i in range(n):
        V = [s[i] for s in S]; has = [v for v in V if v == v]; hole = len(has) < k
        if not has: continue
        if method == "avg":
            s = 0.0
            for v in V:
                if v == v: s += float(v)
            r = F(s / len(has))
        elif method == "max":
            r = F(-FMAX)
            for v in V:
                if v == v and v > r: r = v
            if float(r) == -FMAX: r = F("nan")
        elif method == "min":
            r = F(FMAX)
            for v in V:
                if v < r: r = v
            if float(r) == FMAX: r = F("nan")
        elif hole and not skip:
            continue                                     # ImageJ's NaN, 0 or biased median: Kurve leaves the cell empty
        elif method == "sum":
            r = F(0)
            for v in (has if skip else V): r = F(r + v)
        elif method == "sd":
            W = has if skip else V; m = len(W)
            if m < 2: continue
            s = 0.0; s2 = 0.0
            for v in W: s += float(v); s2 += float(v) * float(v)
            d = (m * s2 - s * s) / m
            r = F(math.sqrt(d / (m - 1.0))) if d > 0.0 else F(0)
        else:
            b = jsort(has if skip else V); h = len(b) // 2
            r = b[h] if len(b) % 2 else F(F(b[h - 1] + b[h]) / F(2))
        x = float(r)
        if math.isfinite(x): out[i] = x
    return out

def ij_calib(case):                                     # ImageJ's calibration of the case's image, as Kurve's ijGeom gives it
    xs, ys, nx, ny = case["xs"], case["ys"], case["nx"], case["ny"]
    pw = abs(xs[-1] - xs[0]) / (nx - 1) if nx > 1 else 1.0; ph = abs(ys[-1] - ys[0]) / (ny - 1) if ny > 1 else 1.0
    lo, hi = min(xs), max(ys)
    yo = hi / ph + 0.5
    return {"pw": pw, "ph": ph, "xo": 0.5 - lo / pw, "yo": yo if yo != 0 else 5e-324, "cx": sorted(xs), "cy": sorted(ys, reverse=True)}

def zprofile(case, slices, reg):
    W, H = case["nx"], case["ny"]; ij = ij_calib(case); out = []
    if reg["kind"] == "line":
        pw, ph, xo, yo = ij["pw"], ij["ph"], ij["xo"], ij["yo"]
        snap = lambda v: float(round(v)) if abs(v - round(v)) <= 1e-9 else v
        l = [snap(reg["x0"] / pw + xo - 0.5), snap(yo - reg["y0"] / ph - 0.5), snap(reg["x1"] / pw + xo - 0.5), snap(yo - reg["y1"] / ph - 0.5)]
        for px in slices:
            pr = R.profile([float(v) for v in px], W, H, *l, pw, ph)
            s = 0.0; c = 0
            for t in pr["v"]:
                if t is None: continue
                v = F(t)
                if v == v: s += float(v); c += 1
            out.append({"mean": float(F(s / c)) if c else None, "n": c})
        return out
    x0, y0, w, h, mask, _ = R.roi_of(reg, ij, W, H)
    for px in slices:
        s = 0.0; c = 0
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                if mask is not None and not mask[y - y0][x - x0]: continue
                v = px[y * W + x]
                if v == v: s += float(v); c += 1
        out.append({"mean": float(F(s / c)) if c else None, "n": c})
    return out

def main():
    rng = np.random.default_rng(20261222)
    cases = []
    def add(name, nx, ny, zs, proj, prof, xs=None, ys=None):
        cases.append({"name": name, "nx": nx, "ny": ny, "xs": xs or [0.25 * i - 1.5 for i in range(nx)], "ys": ys or [0.5 * i + 3.0 for i in range(ny)], "zs": zs, "proj": proj, "prof": prof})
    allp = lambda N: [{"method": m, **e} for m in ("avg", "max", "min", "sum", "sd", "median") for e in ({}, {"skip": True}, {"start": 2, "stop": N - 1})]
    # 1. a field of six slices with offsets, values below zero, a cell empty in one slice, one empty in every slice
    nx, ny, N = 23, 17, 6
    zs = []
    for k in range(N):
        z = [round(float(math.sin(i * 0.37 + k) * 2 + math.cos(i * 0.11 - 0.5 * k) + rng.normal(0, 0.4) + 0.3 * k), 6) for i in range(nx * ny)]
        z[9 * nx + 11] = None
        if k == 2: z[5 * nx + 7] = None; z[16 * nx + 20] = None
        if k == 4: z[3 * nx + 3] = 0.0; z[5 * nx + 7] = None
        zs.append(z)
    regs = [{"kind": "all"}, {"kind": "rect", "x0": 0.25, "x1": 2.0, "y0": 4.0, "y1": 9.0}, {"kind": "oval", "x0": -1.0, "x1": 1.5, "y0": 5.0, "y1": 10.0},
            {"kind": "poly", "pts": [[-1.2, 3.3], [3.1, 4.4], [1.7, 10.6], [-0.6, 8.2]]}, {"kind": "line", "x0": -1.5, "y0": 7.0, "x1": 4.0, "y1": 7.0},
            {"kind": "line", "x0": -1.0, "y0": 4.0, "x1": 3.0, "y1": 10.5}]
    add("field of six slices", nx, ny, zs, allp(N), regs)
    # 2. the same slices on falling X and Y
    add("falling axes", nx, ny, zs, [{"method": "max"}, {"method": "median"}, {"method": "sd"}], [{"kind": "rect", "x0": 0.25, "x1": 2.0, "y0": 4.0, "y1": 9.0}, {"kind": "line", "x0": -1.0, "y0": 4.0, "x1": 3.0, "y1": 10.5}],
        xs=[0.25 * (nx - 1 - i) - 1.5 for i in range(nx)], ys=[0.5 * (ny - 1 - i) + 3.0 for i in range(ny)])
    # 3. a confocal z series of counts, twelve slices, whole numbers with ties (the median's two middle values)
    nx, ny, N = 32, 28, 12
    zc = []
    for k in range(N):
        lam = np.full((ny, nx), 3.0); yy, xx = np.mgrid[0:ny, 0:nx]
        for (cx, cy, a, zc0) in ((8, 7, 60, 3), (20, 15, 90, 6), (25, 22, 40, 9)):
            lam += a * math.exp(-((k - zc0) ** 2) / 4.0) * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 4.5)
        zc.append([float(v) for v in rng.poisson(lam).ravel()])
    add("photon counts in z", nx, ny, zc, allp(N) + [{"method": "median", "start": 3, "stop": 6}, {"method": "avg", "start": 7, "stop": 7}],
        [{"kind": "all"}, {"kind": "rect", "x0": 3.0, "x1": 4.0, "y0": 9.5, "y1": 11.0}, {"kind": "oval", "x0": 3.0, "x1": 5.5, "y0": 9.0, "y1": 12.0}, {"kind": "line", "x0": 0.0, "y0": 6.5, "x1": 6.0, "y1": 13.0}],
        xs=[0.25 * i - 1.0 for i in range(nx)], ys=[0.5 * i for i in range(ny)])
    # 4. two slices (a median of two), large values with a small spread (the SD's cancellation in its double sums)
    big = [[1.0e6 + round(float(rng.normal(0, 3)), 3) for _ in range(20)] for _ in range(2)]
    add("two slices near a million", 5, 4, big, [{"method": m} for m in ("avg", "max", "min", "sum", "sd", "median")], [{"kind": "all"}, {"kind": "line", "x0": -1.5, "y0": 3.0, "x1": -0.5, "y1": 4.5}])
    # 5. values far from 0 against their spread (near 3e7 by 20, near 5e5 by 0.05): ImageJ's SD formula cancels, and its order shows
    far = [[float(F(3.0e7 + rng.normal(0, 20))) for _ in range(30)] for _ in range(6)]
    add("near thirty million", 6, 5, far, [{"method": "sd"}, {"method": "avg"}, {"method": "sum"}, {"method": "median"}], [{"kind": "all"}])
    near = [[float(F(5.0e5 + rng.normal(0, 0.05))) for _ in range(30)] for _ in range(12)]
    add("near half a million", 6, 5, near, [{"method": "sd"}, {"method": "avg"}], [{"kind": "all"}])
    # 6. a column, three slices, a cell empty in two
    add("one column", 1, 5, [[3.0, 1.0, 4.0, None, 5.0], [2.0, None, 7.0, None, 1.0], [6.0, None, 2.0, 8.0, 0.0]], [{"method": m, **e} for m in ("avg", "sum", "sd", "median") for e in ({}, {"skip": True})], [{"kind": "all"}])
    for c in cases:
        P = [to_px(c, z) for z in c["zs"]]; n = c["nx"] * c["ny"]; N = len(c["zs"])
        # the projection is cell by cell, so it is worked out in Kurve's own order of the cells, as Kurve's is
        K = [[F("nan") if v is None else F(v) for v in z] for z in c["zs"]]
        c["wantProj"] = [zproject(K, n, p["method"], p.get("start", 1), p.get("stop", N), p.get("skip", False)) for p in c["proj"]]
        c["wantProf"] = [zprofile(c, P, r) for r in c["prof"]]
    out = {"about": "ImageJ 1.54f's Image › Stacks › Z Project and Plot Z-axis Profile on 32-bit stacks, written again from its source (tools/ref/ij_stacks.py)", "cases": cases}
    path = os.path.join(here, "fixtures", "ij-stacks.json")
    with open(path, "w") as fh: json.dump(out, fh, separators=(",", ":"))
    print(f"wrote {path}: {len(cases)} stacks, {sum(len(c['proj']) for c in cases)} projections, {sum(len(c['prof']) for c in cases)} profiles")

if __name__ == "__main__": main()
