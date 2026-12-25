/* Confocal scans as qudi writes them, made for the objective test's stories (OBJECTIVE_SPEC): Poisson counts at a 100 Hz clock of emitters whose
   spots are what a microscope makes of a point, worked out here from the scalar theory and not taken from Kurve. Not a story itself. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { here } from "./lib.mjs";

const Q = join(here, "..", "ref", "qudi"), file = (...a) => readFileSync(join(Q, ...a), "utf8");
export const poisson = seed => { let k = seed; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647; const f = m => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()))); let L = Math.exp(-m), p = 1, n = 0; do { n++; p *= rnd(); } while (p > L); return n - 1; }; f.rnd = rnd; return f; };
const put = (H, set) => H.filter(l => l.startsWith("#")).map(l => { const k = l.slice(1).split(": ")[0]; return k in set ? `#${k}: ${typeof set[k] === "number" && set[k] && Math.abs(set[k]) < 1 ? set[k].toExponential(16) : set[k]}` : l; });
const cells = (nx, ny, X, Y, f, pois) => Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => (pois(f(X(i), Y(j))) * 100).toFixed(6)).join("\t"));
// A depth scan: emitters [[x, z, counts at the top]], spot(dx, dz) its value 1 at the top; x and z in µm.
export function depth(name, { E, spot, seed = 5, bg = 10, nx = 91, dx = 0.07, nz = 51, dz = 0.1 }) { const w = dx * (nx - 1) / 2, h = dz * (nz - 1) / 2;
  const set = { "X image min (m)": -w * 1e-6, "X image max (m)": w * 1e-6, "X image range (m)": 2 * w * 1e-6, "Z image min": -h * 1e-6, "Z image max": h * 1e-6, "Z image range": 2 * h * 1e-6, "XY resolution (samples per range)": nx, "Z resolution (samples per range)": nz };
  return [name, put(file("20261118-0930-08_confocal_depth_image_Dev1Ctr1.dat").split(/\r?\n/), set).concat(cells(nx, nz, i => -w + dx * i, j => -h + dz * j, (x, z) => bg + E.reduce((s, [a, b, A]) => s + A * spot(x - a, z - b), 0), poisson(seed))).join("\n") + "\n"]; }
const J0 = (() => { const C = Array.from({ length: 20 }, (_, i) => Math.cos(Math.PI * (i + 0.5) / 20)); return x => { let s = 0; for (const c of C) s += Math.cos(x * c); return s / 20; }; })();
/* The spot along x and z of a confocal microscope (532 nm in, 700 nm out, NA 0.95 in air, a pinhole of 1 Airy unit) with sa radians of spherical
   aberration (the Zernike polynomial √5(6ρ⁴ − 6ρ² + 1), root mean square, at 532 nm): the excitation's intensity times the emission's summed over
   the pinhole, each |∫ exp(i(uρ²/2 + W(ρ))) J₀(vρ) ρ dρ|². → {spot(dx, dz), w50, w10, as}: its widths along z and its asymmetry, the middle at
   a tenth of the height less the middle at a half over half the width at a tenth, read off its own profile. */
export function aberrated(sa) { const N = 40, R = Array.from({ length: N }, (_, i) => (i + 0.5) / N), nv = 90, hv = 0.17, hz = 0.025, mz = 141, q = 4 * Math.PI * (1 - Math.sqrt(1 - 0.95 ** 2)), W = R.map(r => Math.sqrt(5) * (6 * r ** 4 - 6 * r * r + 1)), B = Array.from({ length: nv }, (_, i) => R.map(r => J0(i * hv * r) * r / N));
  const field = (lam, s) => { const T = []; for (let j = 0; j < mz; j++) { const u = q * (j - 70) * hz / lam, c = R.map((r, k) => Math.cos(u * r * r / 2 + s * W[k])), d = R.map((r, k) => Math.sin(u * r * r / 2 + s * W[k])); T.push(B.map(b => { let a = 0, e = 0; for (let k = 0; k < N; k++) { a += b[k] * c[k]; e += b[k] * d[k]; } return 4 * (a * a + e * e); })); } return (v, j) => { const x = v / hv, i = Math.floor(x); if (i >= nv - 1) return 0; return T[j][i] * (1 - x + i) + T[j][i + 1] * (x - i); }; };
  const ex = field(0.532, sa), em = field(0.7, sa * 0.532 / 0.7), kx = 2 * Math.PI * 0.95 / 0.532, km = 2 * Math.PI * 0.95 / 0.7, Rp = 0.61 * 0.7 / 0.95, hx = 0.025, mx = 45, P = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 8; b++) { const r = Rp * (a + 0.5) / 5, t = Math.PI * (b + 0.5) / 8; P.push([r * Math.cos(t), r * Math.sin(t), r]); }
  const T = []; for (let j = 0; j < mz; j++) for (let i = 0; i < mx; i++) { const x = i * hx; let s = 0; for (const [c, d, w] of P) s += w * em(km * Math.hypot(x - c, d), j); T.push(s * ex(kx * x, j)); } const top = Math.max(...T);
  const spot = (dx, dz) => { const a = Math.abs(dx) / hx, b = dz / hz + 70, i = Math.floor(a), j = Math.floor(b); if (i >= mx - 1 || j < 0 || j >= mz - 1) return 0; const f = a - i, h = b - j, w = (p, q) => T[q * mx + p]; return ((w(i, j) * (1 - f) + w(i + 1, j) * f) * (1 - h) + (w(i, j + 1) * (1 - f) + w(i + 1, j + 1) * f) * h) / top; };
  const L = Array.from({ length: mz }, (_, j) => T[j * mx] / top), m = L.indexOf(Math.max(...L)), cross = (f, d) => { let j = m; while (L[j + d] > f * L[m]) j += d; return (j - 70 + d * (L[j] - f * L[m]) / (L[j] - L[j + d])) * hz; }, h = [cross(0.5, -1), cross(0.5, 1)], t = [cross(0.1, -1), cross(0.1, 1)];
  return { spot, w50: h[1] - h[0], w10: t[1] - t[0], as: (t[0] + t[1] - h[0] - h[1]) / (t[1] - t[0]) }; }
/* A scan of the plane: emitters [[x, y, counts at the top, FWHM along x, along y]] (Gaussian spots), a background in counts that may differ from place to
   place, nx cells of step µm from x0, y0 to the right and up; what the numbers across a field are told from. */
export function plane(name, { E, bg = 15, nx = 64, step = 0.127, x0 = 12, y0 = -3, seed = 7 }) { const L4 = 4 * Math.log(2), w = step * (nx - 1), b = typeof bg === "function" ? bg : () => bg, near = 3;
  const set = { "X image min (m)": x0 * 1e-6, "X image max (m)": (x0 + w) * 1e-6, "X image range (m)": w * 1e-6, "Y image min": y0 * 1e-6, "Y image max": (y0 + w) * 1e-6, "Y image range": w * 1e-6, "XY resolution (samples per range)": nx };
  return [name, put(file("nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat").split(/\r?\n/), set).concat(cells(nx, nx, i => x0 + step * i, j => y0 + step * j, (x, y) => b(x, y) + E.reduce((s, [a, c, A, wx, wy]) => Math.abs(x - a) > near || Math.abs(y - c) > near ? s : s + A * Math.exp(-L4 * ((x - a) ** 2 / wx ** 2 + (y - c) ** 2 / (wy || wx) ** 2)), 0), poisson(seed))).join("\n") + "\n"]; }
