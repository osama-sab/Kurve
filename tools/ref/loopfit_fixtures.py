"""Real spectra for a loop with a fit (ux/spec/LOOP_SPEC.md 9): the silicon line of silicon nanoparticles at eight temperatures, as
measured (Zenodo 22792711, CC BY 4.0; tools/ref/files/SOURCES.md), each file cut to its wavenumbers and one laser power.

  python3 -I loopfit_fixtures.py --cut <folder of the record's density-0.50>   writes tools/ref/files/si-raman/
  python3 -I loopfit_fixtures.py [--check]                                     writes (or checks) fixtures/si-raman.json: each line fitted
                                                                                by SciPy's curve_fit, a pseudo-Voigt on a straight line, 470 to 560 cm^-1

$PYREF is the folder with the packages (tools/ref/README.md)."""
import csv, glob, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'files', 'si-raman'); fx = os.path.join(here, 'fixtures', 'si-raman.json')
COL = '10.1 mW'
if '--cut' in sys.argv:
    src = sys.argv[sys.argv.index('--cut') + 1]; os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(src, '*.csv')):
        R = list(csv.reader(open(f, encoding='utf-8-sig'))); j = R[0].index(COL)
        with open(os.path.join(out, os.path.basename(f)), 'w', newline='') as h: h.write('\n'.join(r[0] + ',' + r[j] for r in R if r and r[0]) + '\n')
    sys.exit()
sys.path.insert(0, os.environ.get('PYREF', ''))
import numpy as np
from scipy.optimize import curve_fit
def line(x, a, b, c, A, w, m):
    u = (x - c) / w; return a + b * (x - 520) + A * (m * 2 / np.pi / w / (1 + 4 * u * u) + (1 - m) * np.sqrt(4 * np.log(2) / np.pi) / w * np.exp(-4 * np.log(2) * u * u))
res = {}
for f in sorted(glob.glob(os.path.join(out, '*.csv')), key=lambda s: int(re.search(r'_T(\d+)_', s)[1])):
    d = np.array([[float(v) for v in r] for r in list(csv.reader(open(f)))[1:] if '--' not in r]); x, y = d[(d[:, 0] >= 470) & (d[:, 0] <= 560)].T
    p, C = curve_fit(line, x, y, [y.min(), 0, x[np.argmax(y)], (y.max() - y.min()) * 14, 9, .5], maxfev=20000, ftol=1e-14, xtol=1e-14, gtol=1e-14)
    res[re.search(r'_T(\d+)_', f)[1]] = {k: [float(p[i]), float(C[i, i] ** .5)] for k, i in (('centre', 2), ('area', 3), ('fwhm', 4))}
if '--check' in sys.argv:
    old = json.load(open(fx))['lines']; bad = [(t, k) for t in res for k in res[t] if abs(res[t][k][0] - old[t][k][0]) > 1e-6 * abs(old[t][k][1]) or abs(res[t][k][1] / old[t][k][1] - 1) > 1e-5]
    print('si-raman.json', 'differs ' + str(bad) if bad else 'agrees'); sys.exit(1 if bad else 0)
json.dump({'by': 'SciPy curve_fit', 'range': [470, 560], 'lines': res}, open(fx, 'w'), indent=1); print(json.dumps(res)[:400])
