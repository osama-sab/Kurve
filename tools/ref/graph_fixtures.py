"""Pictures of graphs whose curves are known (COVERAGE_SPEC C.9), drawn by matplotlib, and where everything in them is: tools/ref/graphs/*.png and
fixtures/graphs.json. Every place comes from matplotlib's own transform, a pixel i being from i to i + 1, y downwards. Some are turned, skewed or
taken through a JPEG afterwards, as a scan or a screenshot is.
Usage: PYREF=<packages> python3.13 -I tools/ref/graph_fixtures.py"""
import json, math, os, sys, io
sys.path.insert(0, os.environ.get("PYREF", ""))
import numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "graphs"); os.makedirs(OUT, exist_ok=True); CASES = []
g = lambda x, c, h, w: h * np.exp(-4 * np.log(2) * (x - c) ** 2 / w ** 2)
spec = lambda x: 4 + g(x, 470, 80, 12) + g(x, 520, 30, 40) + g(x, 610, 55, 5) + g(x, 640, 20, 18)
decay = lambda x: 1200 * np.exp(-x / 1.7) + 3
step = lambda x: 10 + 35 / (1 + np.exp(-(x - 4) / 0.25))
def case(name, draw, marks, size=(4.2, 3.0), dpi=100, turn=0.0, shear=0.0, jpeg=None, log=(False, False), **st):
    plt.rcdefaults(); fig, ax = plt.subplots(figsize=size, dpi=dpi); curves = draw(ax); fig.tight_layout(); fig.canvas.draw()
    b = io.BytesIO(); fig.savefig(b, dpi=dpi); im = Image.open(b).convert("RGB"); W, H = im.size
    at = lambda x, y: (lambda q: (q[:, 0], H - q[:, 1]))(ax.transData.transform(np.column_stack([np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float))])))
    A = np.array([[1, 0, 0], [0, 1, 0.0]])
    if turn or shear:
        # a place q of the picture goes to A q: turned anticlockwise by `turn` about the middle, sheared, in a frame with room for it
        a = math.radians(turn); R = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]) @ np.array([[1, shear], [0, 1]]); C = np.array([[0, 0], [W, 0], [0, H], [W, H]], float) @ R.T; lo = C.min(0); w, h = np.ceil(C.max(0) - lo).astype(int)
        A = np.column_stack([R, -lo]); Ri = np.linalg.inv(R); t = Ri @ lo; im = im.transform((int(w), int(h)), Image.AFFINE, (Ri[0, 0], Ri[0, 1], t[0], Ri[1, 0], Ri[1, 1], t[1]), Image.BICUBIC, fillcolor=(255, 255, 255))
    if jpeg: q = io.BytesIO(); im.save(q, "JPEG", quality=jpeg); im = Image.open(q).convert("RGB")
    to = lambda x, y: (lambda X, Y: [[round(float(v), 2) for v in A @ np.array([p, q, 1.0])] for p, q in zip(X, Y)])(*at(x, y))
    f = name + ".png"; im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB").save(os.path.join(OUT, f), optimize=True) if st.get("few") else im.save(os.path.join(OUT, f), optimize=True)
    x0, x1, y0, y1 = ax.get_xlim() + ax.get_ylim(); (xa, xb), (ya, yb) = marks
    CASES.append({"name": name, "file": f, "lx": log[0], "ly": log[1], "lw": st.get("lw"), "m": {"x1": to(xa, y0)[0] + [xa], "x2": to(xb, y0)[0] + [xb], "y1": to(x0, ya)[0] + [ya], "y2": to(x0, yb)[0] + [yb]}, "curves": [
        {"color": [int(c[1:][i:i + 2], 16) for i in (0, 2, 4)], "kind": k, "px": to(x, y), "xy": [[float(u), float(v)] for u, v in zip(x, y)] if k == "symbols" else None} for c, k, x, y in curves]}); plt.close(fig)
def line(f, a, b, c="#1f77b4", lw=1.5, n=1201, ls="-", geo=False):
    def d(ax): x = np.geomspace(a, b, n) if geo else np.linspace(a, b, n); ax.plot(x, f(x), color=c, lw=lw, ls=ls, label="a curve"); return (c, "line", x, f(x))
    return d
many = lambda *D, **o: (lambda ax: ([d(ax) for d in D], ax.set(**o.get("set", {})), ax.grid(o.get("grid", False)), ax.legend(loc=o["legend"]) if o.get("legend") else 0)[0])
S = {"xlabel": "Wavenumber (cm⁻¹)", "ylabel": "Intensity (a.u.)"}
for d in (72, 120, 220): case(f"spectrum-{d}", many(line(spec, 400, 700), set=S), ((400, 700), (0, 80)), dpi=d, lw=1.5)
case("spectrum-black", many(line(spec, 400, 700, "#000000", 1.0), set=S, grid=True), ((450, 650), (20, 80)), dpi=150, lw=1.0)
for n, a, s in (("left", 3.2, 0), ("right", -5.5, 0), ("skew", 1.5, 0.04)): case(f"spectrum-turned-{n}", many(line(spec, 400, 700, "#d62728"), set=S), ((400, 700), (0, 80)), dpi=150, turn=a, shear=s, lw=1.5)
case("decay-log", many(line(decay, 0, 12, "#2ca02c"), set={"yscale": "log", "xlabel": "Time (ns)", "ylabel": "Counts"}, grid=True), ((0, 12), (10, 1000)), dpi=120, log=(False, True), lw=1.5)
case("power-loglog", many(line(lambda x: 3e-3 * x ** -1.5, 1e-3, 10, "#9467bd", geo=True), set={"xscale": "log", "yscale": "log"}), ((1e-3, 10), (1e-3, 10)), dpi=120, log=(True, True), lw=1.5)
case("two-crossing", many(line(step, 0, 8, "#1f77b4"), line(lambda x: 48 - 5 * x, 0, 8, "#ff7f0e"), line(lambda x: 20 + 8 * np.sin(2 * x), 0, 8, "#2ca02c", 1.0), legend="upper right", grid=True, set={"ylim": (0, 78)}), ((0, 8), (10, 40)), dpi=130, lw=1.5)
case("dashed-jpeg", many(line(step, 0, 8, "#c00000", 2.0, ls="--"), set={"xlabel": "Field (T)"}), ((0, 8), (10, 40)), dpi=130, jpeg=82, lw=2.0)
def dots(ax): r = np.random.default_rng(7); x = np.linspace(0.5, 9.5, 19); y = 3 + 2 * x + r.normal(0, 1.2, 19); ax.plot(x, y, "o", color="#d62728", ms=6); ax.plot(x, 3 + 2 * x, color="#333333", lw=1); return [("#d62728", "symbols", x, y)]
case("symbols", dots, ((2, 8), (5, 20)), dpi=120)
def rings(ax): x = np.arange(1, 13.0); y = 40 * np.exp(-x / 5); ax.errorbar(x, y, yerr=2.0, fmt="s", color="#1f77b4", mfc="white", ms=7, capsize=0, lw=1); return [("#1f77b4", "symbols", x, y)]
case("squares-with-bars", rings, ((2, 12), (10, 30)), dpi=150)
json.dump({"made_by": f"matplotlib {matplotlib.__version__}", "cases": CASES}, open(os.path.join(HERE, "fixtures", "graphs.json"), "w"), separators=(",", ":"))
print(len(CASES), "pictures,", sum(os.path.getsize(os.path.join(OUT, c["file"])) for c in CASES) // 1024, "kB")
