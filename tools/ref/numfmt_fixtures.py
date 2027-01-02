"""How numbers are shown (COVERAGE_SPEC C.6): the reference for numFmt, nfOfCode and the formats of a workbook, and fixtures/numfmt.json.

Numbers written from their exact decimal value (Python's Decimal of the double), rounded half away from zero. Excel's format codes and the formats a workbook
holds by openpyxl: tools/ref/xlsx/formats.xlsx is written by openpyxl with one format a column, which Kurve has to read; and a workbook Kurve writes (through
tools/ref/run.mjs) is read back here, each column's format code and every value.

Usage: PYREF=… python3.13 -I tools/ref/numfmt_fixtures.py
"""
import os, sys, json, subprocess, tempfile, math
from decimal import Decimal as D, ROUND_HALF_UP, localcontext
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np, openpyxl
rng = np.random.default_rng(53)
def sciparts(v, n):   # digits with n after the first, and the exponent
    a = abs(D(v)); e = a.adjusted(); q = (a.scaleb(-e)).quantize(D(1).scaleb(-n), ROUND_HALF_UP)
    if q >= 10: e += 1; q = (a.scaleb(-e)).quantize(D(1).scaleb(-n), ROUND_HALF_UP)
    return q, e
def exp(e): return ("-" if e < 0 else "+") + str(abs(e))
def show(v, k, n):
    with localcontext() as c:
        c.prec = 800; neg = "-" if v < 0 else ""
        if k == "dec":
            if abs(v) < 1e21: return neg + format(abs(D(v)).quantize(D(1).scaleb(-n), ROUND_HALF_UP), "f")
            k = "sci"
        if k == "sig":
            if v == 0: return "0" + ("." + "0" * (n - 1) if n > 1 else "")
            q, e = sciparts(v, n - 1)
            if e < -6 or e >= n: return neg + format(q, "f") + "E" + exp(e)
            return neg + format(q.scaleb(e).quantize(D(1).scaleb(e - n + 1)) if e - n + 1 < 0 else q.scaleb(e).quantize(D(1)), "f")
        if v == 0: return "0" + ("." + "0" * n if n else "") + "E+0"
        if k == "sci": q, e = sciparts(v, n); return neg + format(q, "f") + "E" + exp(e)
        a = abs(D(v)); e = a.adjusted() // 3 * 3; q = a.scaleb(-e).quantize(D(1).scaleb(-n), ROUND_HALF_UP)
        if q >= 1000: e += 3; q = a.scaleb(-e).quantize(D(1).scaleb(-n), ROUND_HALF_UP)
        return neg + format(q, "f") + "E" + exp(e)
V = [0.0, 1.0, -1.0, 0.5, 2.5, -2.5, 0.125, 1.005, 999.9996, 999.5, 0.00099999, 1e-300, 1e300, -1e300, 1e21, 123456789.0, 1 / 3, 5e-324, 1.7976931348623157e308, 99999.5, 0.1 + 0.2, 6.02214076e23, 1.380649e-23]
V += [float(s * 10 ** e) for s, e in zip(rng.uniform(-10, 10, 260), rng.uniform(-30, 30, 260))] + [float(x) for x in np.round(rng.uniform(-1000, 1000, 60), 2)]
F = [("dec", n) for n in (0, 1, 2, 3, 6, 15)] + [("sig", n) for n in (1, 2, 3, 5, 8, 17)] + [("sci", n) for n in (0, 2, 3, 16)] + [("eng", n) for n in (0, 1, 2, 5)]
out = [dict(k=k, n=n, want=[show(v, k, n) for v in V]) for k, n in F]
# the codes
C = {"0": ["dec", 0], "0.00": ["dec", 2], "#,##0": ["dec", 0], "#,##0.000": ["dec", 3], "0.00E+00": ["sci", 2], "0E+0": ["sci", 0], "##0.0E+0": ["eng", 1], "##0.000E+00": ["eng", 3], "0.00;[Red]-0.00": ["dec", 2], '0.0" nm"': ["dec", 1], "_(0.00_)": ["dec", 2],
     "General": None, "0.00%": None, "# ?/?": None, "yyyy-mm-dd": None, "0.0##": None, "@": None, "": None, "h:mm": None}
# a workbook by openpyxl
wb = openpyxl.Workbook(); ws = wb.active; ws.title = "formats"; cols = [("plain", "General", None), ("two", "0.00", ["dec", 2]), ("thousands", "#,##0", ["dec", 0]), ("sci", "0.00E+00", ["sci", 2]), ("eng", "##0.0E+0", ["eng", 1]), ("percent", "0.0%", None), ("date", "yyyy-mm-dd", None), ("mixed", None, ["dec", 3])]
for j, (nm, code, _) in enumerate(cols, 1):
    ws.cell(1, j, nm)
    for i in range(2, 12): c = ws.cell(i, j, 45000 + i if nm == "date" else float(np.round(rng.uniform(0, 9000), 4))); c.number_format = code if code else ("0.000" if i < 10 else "0.0")
wb.save(os.path.join(here, "xlsx", "formats.xlsx"))
json.dump(dict(v=V, fmts=out, codes=[dict(code=c, want=w) for c, w in C.items()], book=[w for _, _, w in cols]), open(os.path.join(here, "fixtures", "numfmt.json"), "w"), separators=(",", ":"))
# a workbook by Kurve, read here
tmp = tempfile.mkdtemp(); js = os.path.join(tmp, "w.mjs"); x = [1.23456, -7.5, 1e-9, 120000.0]
open(js, "w").write('import { loadKurve } from "file://%s/run.mjs"; import { writeFileSync } from "node:fs"; const g = loadKurve(), B = g("xlsxBytes"); writeFileSync("%s/k.xlsx", B([{ name: "S", cols: %s }], {}));' % (here, tmp, json.dumps([dict(name=f"{k}{n}", unit="", comm="", vals=x, nf=dict(k=k, n=n)) for k, n in F] + [dict(name="plain", unit="", comm="", vals=x)])))
subprocess.run(["node", js], check=True); s = openpyxl.load_workbook(os.path.join(tmp, "k.xlsx")).active; want = dict(dec=lambda n: "0" + ("." + "0" * n if n else ""), sci=lambda n: "0" + ("." + "0" * n if n else "") + "E+00", eng=lambda n: "##0" + ("." + "0" * n if n else "") + "E+0", sig=lambda n: "General")
for j, (k, n) in enumerate(F + [("sig", 0)], 1):
    for i, v in enumerate(x): c = s.cell(i + 2, j); assert c.value == v and c.number_format == want[k](n), (k, n, c.value, c.number_format)
print(len(V), "numbers,", len(F), "formats,", len(C), "codes; Kurve's workbook read by openpyxl: every value and", len(F) + 1, "formats right")
