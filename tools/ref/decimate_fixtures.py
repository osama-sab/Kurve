"""Decimate (COVERAGE_SPEC C.13): the reference for decimateY, fixtures/decimate.json. SciPy's cheby1(9, 0.01, 0.8/q) as sections and
sosfiltfilt, every q-th point kept: scipy.signal.decimate with an odd order, since its own (8, 0.05 dB) makes a level 1.1 % smaller.

Usage: PYREF=... python3.13 -I tools/ref/decimate_fixtures.py [--check]
"""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(here, "fixtures", "decimate.json")
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy import signal
rng = np.random.default_rng(1301); D = []
for q, n in ((2, 60), (3, 100), (5, 400), (10, 1000), (25, 1500), (60, 3000)):
    t = np.arange(n); x = np.round(5 + np.sin(2 * np.pi * t / (q * 12)) + .3 * np.sin(2 * np.pi * t / (q * 1.3)) + .1 * rng.normal(size=n) + 2e-3 * t, 9)
    D.append({"q": q, "y": x.tolist(), "want": signal.sosfiltfilt(signal.cheby1(9, 0.01, 0.8 / q, output="sos"), x)[::q].tolist()})
if "--check" in sys.argv: old = json.load(open(OUT)); print("decimate.json", "agrees" if D == old else "differs"); sys.exit(D != old)
json.dump(D, open(OUT, "w")); print("decimate.json", len(D), os.path.getsize(OUT))
