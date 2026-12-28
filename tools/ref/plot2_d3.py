"""3D graphs (PLOT2_SPEC 7.8, D3_SPEC): the reference for Kurve's d3Frame, d3Proj (through d3Flat), d3Cells and d3Order,
fixtures/plot2-d3.json.

From the definitions, in mpmath at 40 digits:

  the box's half sizes its proportions over their length (the half diagonal 1); a data point to the box by
  u = hs_x (2 (x - x0)/(x1 - x0) - 1), and v, w the same;
  the view the rotation R = Rx(el - 90°) Rz(-az - 90°), each a rotation matrix written out and multiplied (not Kurve's closed
  form of its rows): R p = (right, up, towards the viewer);
  the scale k = min(pw/2 / r, ph/2 / (hz |cos el| + r |sin el|)), r = sqrt(hx² + hy²), with perspective divided by D/(D - d),
  d = hz |sin el| + r |cos el|, D = 3; the centre the plot area's;
  a place: x = cx + k s R_0 p, y = cy - k s R_1 p, s = D/(D - R_2 p) with perspective, else 1; the depth R_2 p;
  a matrix's cells: corners at the cells' centres, a cell left out with a corner missing or outside the ranges, split along its
  first diagonal into two triangles when its four turns on the screen do not all turn one way (the cross products of
  consecutive edges, taken here at 40 digits); each polygon's depth and value the means of its corners'. A cell whose cross
  products come within 1e-9 of a pixel squared of 0 is marked "either", as rounding may put it either way;
  the painter's order: a stable sort of the reference depths (NumPy's argsort, kind="stable").

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/plot2_d3.py   (writes fixtures/plot2-d3.json)
"""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
import mpmath as mp
mp.mp.dps = 40

rng = np.random.default_rng(20261203)
D = mp.mpf(3)


def rot(az, el):
    a = mp.radians(mp.mpf(-az) - 90); b = mp.radians(mp.mpf(el) - 90)
    Rz = mp.matrix([[mp.cos(a), -mp.sin(a), 0], [mp.sin(a), mp.cos(a), 0], [0, 0, 1]])
    Rx = mp.matrix([[1, 0, 0], [0, mp.cos(b), -mp.sin(b)], [0, mp.sin(b), mp.cos(b)]])
    return Rx * Rz


def frame(o, box):
    L, T, pw, ph = [mp.mpf(v) for v in box]
    asp = [mp.mpf(v) for v in o.get("asp", [1, 1, 0.75])]; n = mp.sqrt(sum(v * v for v in asp)); hs = [v / n for v in asp]
    el = mp.radians(mp.mpf(o["el"])); ce, se = abs(mp.cos(el)), abs(mp.sin(el)); r = mp.sqrt(hs[0] ** 2 + hs[1] ** 2)
    k = min(pw / 2 / r, ph / 2 / (hs[2] * ce + r * se))
    if o.get("persp"): k /= D / (D - (hs[2] * se + r * ce))
    return dict(R=rot(o["az"], o["el"]), hs=hs, k=k, cx=L + pw / 2, cy=T + ph / 2, persp=bool(o.get("persp")),
                rg=[[mp.mpf(v) for v in o[q]] for q in ("rx", "ry", "rz")])


def norm(F, x, y, z):
    return [F["hs"][i] * (2 * (mp.mpf(v) - F["rg"][i][0]) / (F["rg"][i][1] - F["rg"][i][0]) - 1) for i, v in enumerate((x, y, z))]


def proj(F, p):
    q = F["R"] * mp.matrix(p); s = D / (D - q[2]) if F["persp"] else 1
    return [F["cx"] + F["k"] * q[0] * s, F["cy"] - F["k"] * q[1] * s, q[2]]


def cells(F, X, Y, Z, nx, ny):
    g = F["rg"]
    inr = lambda v, i: g[i][0] - mp.mpf("1e-9") * (g[i][1] - g[i][0]) <= v <= g[i][1] + mp.mpf("1e-9") * (g[i][1] - g[i][0])
    V = {}
    for r in range(ny):
        for c in range(nx):
            z = Z[r * nx + c]
            if z is None or not (inr(mp.mpf(X[c]), 0) and inr(mp.mpf(Y[r]), 1) and inr(mp.mpf(z), 2)): continue
            V[(r, c)] = (proj(F, norm(F, X[c], Y[r], z)), mp.mpf(z))
    out = []
    for r in range(ny - 1):
        for c in range(nx - 1):
            ids = [(r, c), (r, c + 1), (r + 1, c + 1), (r + 1, c)]
            if not all(i in V for i in ids): continue
            P = [V[i][0] for i in ids]
            cr = lambda i, j, k: (P[j][0] - P[i][0]) * (P[k][1] - P[j][1]) - (P[j][1] - P[i][1]) * (P[k][0] - P[j][0])
            s = [cr(0, 1, 2), cr(1, 2, 3), cr(2, 3, 0), cr(3, 0, 1)]
            either = any(abs(v) < mp.mpf("1e-9") for v in s)
            fold = any(v > 0 for v in s) and any(v < 0 for v in s)
            def poly(ix):
                return dict(P=[[float(P[i][0]), float(P[i][1])] for i in ix], dep=float(sum(P[i][2] for i in ix) / len(ix)),
                            val=float(sum(V[ids[i]][1] for i in ix) / len(ix)), depx=str(sum(P[i][2] for i in ix) / len(ix)))
            out.append(dict(r=r, c=c, fold=fold, either=either, quad=poly([0, 1, 2, 3]), tris=[poly([0, 1, 2]), poly([0, 2, 3])]))
    return out


def lognum(a, b): return float(10 ** rng.uniform(a, b))


def main():
    views = [(-60, 30, False), (-60, 30, True), (0, 0, False), (-90, 90, False), (-180, -45, True), (179.75, 89.5, False), (37.3, -12.6, True),
             (-123.456, 61.25, False), (45, 0, True), (-90, -90, False)]
    boxes = [[43.5, 31.25, 610.0, 520.0], [0, 0, 300, 900], [12.5, 7.75, 1400.0, 300.0], [0, 0, 40, 40]]
    places = []
    for vi, (az, el, persp) in enumerate(views):
        for bi, box in enumerate(boxes):
            if (vi + bi) % 2: continue
            asp = [[1, 1, 0.75], [2, 0.5, 1], [0.2, 3, 0.4]][(vi + bi) % 3]
            sc = [1, 1e6, 1e-6][vi % 3]; off = [0, 1e6, -3e3][bi % 3]
            rx = [off, off + 8 * sc]; ry = [-2 * sc, 5 * sc]; rz = [200, 58400] if vi % 2 else [-1e-3, 1e-3]
            o = dict(az=az, el=el, persp=persp, asp=asp, rx=rx, ry=ry, rz=rz)
            F = frame(o, box)
            pts = []
            for _ in range(40):
                f = rng.uniform(-0.1, 1.1, 3)
                pts.append([float(rx[0] + f[0] * (rx[1] - rx[0])), float(ry[0] + f[1] * (ry[1] - ry[0])), float(rz[0] + f[2] * (rz[1] - rz[0]))])
            for a in (0, 1):
                for b in (0, 1):
                    for c in (0, 1): pts.append([rx[a], ry[b], rz[c]])
            want = []
            for q in pts: want += [float(v) for v in proj(F, norm(F, *q))]
            places.append(dict(name=f"azimuth {az}°, elevation {el}°{', perspective' if persp else ''}, box {box}, proportions {asp}", o=o, box=box, pts=pts, want=want,
                               k=float(F["k"])))
    grids = []
    def grid(name, nx, ny, x0, x1, y0, y1, fn, o, box, miss=()):
        X = [x0 + (x1 - x0) * i / (nx - 1) for i in range(nx)]; Y = [y0 + (y1 - y0) * j / (ny - 1) for j in range(ny)]
        Z = [None if (r, c) in miss else float(fn(X[c], Y[r])) for r in range(ny) for c in range(nx)]
        zs = [z for z in Z if z is not None]; o = dict(o); o.setdefault("rx", [min(X), max(X)]); o.setdefault("ry", [min(Y), max(Y)]); o.setdefault("rz", [min(zs), max(zs)])
        F = frame(o, box); cs = cells(F, X, Y, Z, nx, ny)
        deps = []
        for q in cs:
            if q["fold"]: deps += [mp.mpf(q["tris"][0]["depx"]), mp.mpf(q["tris"][1]["depx"])]
            else: deps.append(mp.mpf(q["quad"]["depx"]))
        grids.append(dict(name=name, o=o, box=box, X=X, Y=Y, Z=Z, nx=nx, ny=ny, cells=cs, n=len(deps),
                          order=[int(i) for i in np.argsort(np.array([float(d) for d in deps]), kind="stable")]))
    import math
    B = [40.0, 30.0, 700.0, 500.0]
    grid("a Gaussian, the first view", 21, 17, -3, 3, -2, 2, lambda x, y: math.exp(-(x * x + y * y)), dict(az=-60, el=30), B)
    grid("a saddle from the side, in perspective", 15, 15, -1, 1, -1, 1, lambda x, y: x * x - y * y, dict(az=10, el=5, persp=True), B)
    grid("a plane seen edge on (every cell folds or none)", 9, 7, 0, 8, 0, 6, lambda x, y: 0.5 * x + 0.25 * y, dict(az=-90, el=0), B)
    grid("spikes, steep: cells fold", 12, 12, 0, 11, 0, 11, lambda x, y: 50 * math.exp(-((x - 5) ** 2 + (y - 6) ** 2) / 0.6) + 0.1 * math.sin(3 * x), dict(az=-102.35, el=55.9), B)
    grid("missing cells leave holes", 10, 8, 0, 9, 0, 7, lambda x, y: math.cos(x) * math.sin(y), dict(az=-30, el=40), B, miss={(2, 3), (5, 5), (5, 6), (7, 0)})
    grid("a range typed: cells outside left out", 16, 16, -2, 2, -2, 2, lambda x, y: x * y, dict(az=-60, el=30, rx=[-1, 2], rz=[-1, 1]), B)
    grid("from below", 13, 11, 0, 1, 0, 1, lambda x, y: math.sin(6 * x) * y, dict(az=150, el=-35), B)
    grid("far from zero", 11, 11, 1e6, 1e6 + 1, -5e-6, 5e-6, lambda x, y: (x - 1e6) * 3 + y * 1e5, dict(az=-60, el=30), B)
    out = dict(note="3D graphs: mpmath at 40 digits from the definitions, the rotation by matrices, the order by NumPy's stable argsort (tools/ref/plot2_d3.py)",
               places=places, grids=grids)
    with open(os.path.join(here, "fixtures", "plot2-d3.json"), "w") as f: json.dump(out, f, separators=(",", ":"))
    print(len(places), "frames,", sum(len(c["pts"]) for c in places), "points,", len(grids), "grids,", sum(len(g["cells"]) for g in grids), "cells")


if __name__ == "__main__":
    main()
