"""The rest of Image > Stacks (FIJI_SPEC F.12): ImageJ 1.54f's 3D filters and stack statistics written again from its source (StackProcessor, ArrayUtil, Filters3D, GaussianBlur3D,
StackStatistics; read as text from its sources jar, ImageJ itself not run here) as the reference for Kurve's ijFilter3D and ijStackStats, with SciPy beside where it means the same.

    PYTHONPATH=<numpy, scipy> python3 tools/ref/ij_stack3d.py
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import ij_process as P   # its GaussianBlur, written from the same source
f32 = np.float32; rng = np.random.default_rng(12)


def ellipsoid(rx, ry, rz):
    rx, ry, rz = f32(rx), f32(ry), f32(rz); inv = lambda r: 0.0 if float(r * r) == 0 else 1.0 / float(r * r)
    a, b, c = inv(rx), inv(ry), inv(rz); vx, vy, vz = (int(math.ceil(float(r))) for r in (rx, ry, rz)); k = np.zeros((2 * vz + 1, 2 * vy + 1, 2 * vx + 1), bool)
    for z in range(-vz, vz + 1):
        for y in range(-vy, vy + 1):
            for x in range(-vx, vx + 1): k[z + vz, y + vy, x + vx] = float(x * x) * a + float(y * y) * b + float(z * z) * c <= 1.0
    return k


def rank(V, op, r):
    K = ellipsoid(*r); vz, vy, vx = (s // 2 for s in K.shape); D, H, W = V.shape; out = np.full(V.shape, np.nan, f32); at = np.argwhere(K) - (vz, vy, vx)
    for z in range(D):
        for y in range(H):
            for x in range(W):
                if np.isnan(V[z, y, x]): continue
                w = [V[z + a, y + b, x + c] for a, b, c in at if 0 <= z + a < D and 0 <= y + b < H and 0 <= x + c < W]; w = [v for v in w if not np.isnan(v)]; n = len(w)
                if op == "mean":
                    t = 0.0
                    for v in w: t += float(v)
                    r0 = t / n
                elif op == "min": r0 = min(float(v) for v in w)
                elif op == "max": r0 = max(float(v) for v in w)
                elif op == "median":
                    s = sorted(float(v) for v in w); r0 = s[n // 2] if n % 2 else float(f32(f32(0.5) * f32(f32(s[n // 2 - 1]) + f32(s[n // 2]))))
                else:
                    t = t2 = 0.0
                    for v in w: t += float(v); t2 += float(f32(v * v))
                    r0 = 0.0 if n == 1 else (t2 - t * t / n) / (n - 1)
                out[z, y, x] = f32(r0)
    return out


def gauss(V, s):
    D, H, W = V.shape; out = np.stack([np.array(P.gauss([f32(q) for q in v.ravel()], W, H, s[0], s[1], 0.0002), f32).reshape(H, W) for v in V])
    if s[2] > 0:
        for y in range(H):
            p = [f32(q) for q in out[:, y, :].ravel()]; P.blur1(p, W, D, s[2], 0.0002, False); out[:, y, :] = np.array(p, f32).reshape(D, W)
    return out


def gauss_skip(V, s):
    m = ~np.isnan(V); a = gauss(np.where(m, V, f32(0)).astype(f32), s).astype(np.float64); b = gauss(m.astype(f32), s).astype(np.float64)
    with np.errstate(all="ignore"): return np.where(m, (a / b), np.nan).astype(f32)


def stats(V):
    v = V[~np.isnan(V)].astype(np.float64); lo, hi = float(v.min()), float(v.max()); size = (hi - lo) / 256; scale = 256 / (hi - lo); k = np.minimum((scale * (v - lo)).astype(int), 255); c = np.bincount(k, minlength=256)
    return dict(n=int(v.size), miss=int(np.isnan(V).sum()), mean=math.fsum(v) / v.size, sd=float(np.std(v, ddof=1)), min=lo, max=hi, mode=lo + int(np.argmax(c)) * size, median=float(np.median(v)), sum=math.fsum(v), counts=c.tolist())


def J(a): return [None if np.isnan(v) else float(v) for v in np.asarray(a, np.float64).ravel()]


if __name__ == "__main__":
    cases = []; st = []; off = {}
    def make(D, H, W, holes=0, kind="noise"):
        z, y, x = np.mgrid[0:D, 0:H, 0:W]; V = 50 + 400 * np.exp(-((x - W / 2) ** 2 + (y - H / 3) ** 2 + 2 * (z - D / 2) ** 2) / 6) + rng.normal(0, 9, (D, H, W))
        if kind == "ties": V = np.round(V / 20)
        V = V.astype(f32)
        for _ in range(holes): V[rng.integers(D), rng.integers(H), rng.integers(W)] = np.nan
        return V
    for D, H, W, holes, kind in [(6, 8, 9, 0, "noise"), (5, 7, 6, 5, "noise"), (4, 6, 7, 0, "ties"), (2, 9, 5, 2, "ties"), (11, 5, 5, 0, "noise")]:
        V = make(D, H, W, holes, kind); q = dict(D=D, H=H, W=W, z=J(V), ops=[])
        for op in ("median", "mean", "min", "max", "var"):
            for r in [(2, 2, 2), (1.5, 2.5, 1), (0, 0, 2), (3, 1, 0), (1, 1, 1)]:
                a = rank(V, op, r); q["ops"].append(dict(op=op, r=r, out=J(a)))
                # SciPy, where it means the same: the partial neighbourhoods at the edges are its constant mode
                K = ellipsoid(*r)
                if not holes:
                    d = V.astype(np.float64)
                    if op in ("min", "max"): s = (ndimage.minimum_filter if op == "min" else ndimage.maximum_filter)(d, footprint=K, mode="constant", cval=np.inf if op == "min" else -np.inf)
                    elif op == "mean": s = ndimage.convolve(d, K[::-1, ::-1, ::-1].astype(float), mode="constant") / ndimage.convolve(np.ones_like(d), K.astype(float), mode="constant")
                    elif op == "var":
                        k = K.astype(float); n = ndimage.convolve(np.ones_like(d), k, mode="constant"); e = d - d.mean(); t = ndimage.convolve(e, k, mode="constant"); t2 = ndimage.convolve(e * e, k, mode="constant"); s = (t2 - t * t / n) / np.maximum(n - 1, 1)
                    else:
                        s = None; c = tuple(slice(m // 2, -(m // 2) or None) for m in K.shape); e = ndimage.median_filter(d, footprint=K)[c]
                        if K.sum() % 2 and e.size: off[op] = max(off.get(op, 0), float(np.abs(e - a[c]).max()))
                    if s is not None: off[op] = max(off.get(op, 0), float(np.abs(s - a).max() / max(1, np.abs(s).max())))
        for s in [(2, 2, 2), (0, 0, 1.5), (1, 0, 3), (0.7, 1.9, 0)]:
            q["ops"].append(dict(op="gauss", r=s, out=J(gauss_skip(V, s) if holes else gauss(V, s))))
        cases.append(q); st.append(dict(D=D, H=H, W=W, z=J(V), want=stats(V)))
    V = make(40, 4, 30); cases.append(dict(D=40, H=4, W=30, z=J(V), ops=[dict(op="gauss", r=(10, 0, 12), out=J(gauss(V, (10, 0, 12))))]))
    print("SciPy beside, greatest difference:", off); assert off["min"] == off["max"] == 0 and off["median"] == 0 and off["mean"] < 1e-6 and off["var"] < 1e-5
    with open(os.path.join(here, "fixtures", "ij-stack3d.json"), "w") as fh: json.dump({"about": "ImageJ 1.54f's 3D filters on 32-bit stacks and its stack statistics, written again from its source (tools/ref/ij_stack3d.py); SciPy agreeing where it means the same", "cases": cases, "stats": st}, fh, separators=(",", ":"))
    print(len(cases), "stacks,", sum(len(c["ops"]) for c in cases), "filters;", os.path.getsize(os.path.join(here, "fixtures", "ij-stack3d.json")) // 1000, "kB")
