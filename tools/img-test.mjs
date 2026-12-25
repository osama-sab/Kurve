/* Kurve's image analyses beyond ImageJ (ux/spec/QUDI_SPEC.md, Q.5 to Q.8): the properties no single reference shows.
   Spots: Poisson scans of known spots, each error against the spread of its value over 300 repeats (pulls with SD 1, no bias,
   a quarter of a cell off the centres), the reduced χ² near 1, a lone spot rarely split, an elliptical one fitted round not
   split, a pair closer than its FWHM found as two and biased when fitted as one, the axes' origin and units changing nothing
   but the numbers' units, the NV scan of tools/ref/qudi/nv against its truth, refusals in words, and its time.
   Usage: node tools/img-test.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadKurve } from "./ref/run.mjs";
const here = dirname(fileURLToPath(import.meta.url));
const get = loadKurve(process.argv[2] || join(here, "..", "kurve.html"));
const spotFit = get("spotFit"), mul = get("mulberry32"), pois = get("poissonRand"), matAxis = get("matAxis");
// the sections, each in a process of its own and four at once (ONLY="A line" runs those so named, here)
const SECTIONS = ["Shapes by their size, and what stands out on a line", "Spots: honest errors", "Spots: splitting", "Spots: the axes", "Spots: the NV scan", "Spots: refusals", "Intensities with their noise", "Every emitter of a scan: honest errors", "Every emitter of a scan: one or two", "A line read across a scan, fitted", "The shift between two scans", "Reading a scan (IMAGE_SPEC I.8): the Reader's top, the X–Y lines' profiles", "Edit › Selection (FIJI_SPEC F.6): random selections through random chains of its commands", "Asymmetry along the axis", "Projections and encircled energy", "Across the field"];
if (!process.env.ONLY) { const { spawn } = await import("node:child_process"); const out = [], left = SECTIONS.map((n, i) => [n, i]); let bad = 0, good = 0;
  const one = ([n, i]) => new Promise((done) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { env: { ...process.env, ONLY: n } }); let t = ""; p.stdout.on("data", (d) => t += d); p.stderr.on("data", (d) => t += d);
    p.on("close", (code) => { const m = /(\d+) passed, (\d+) failed/.exec(t); if (m) { good += +m[1]; bad += +m[2]; } else { bad++; t += `\n  FAIL the section stopped (code ${code})\n`; } out[i] = t.replace(/\n*\d+ passed, \d+ failed\s*$/, "\n"); done(); }); });
  await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) await one(left.shift()); }));
  console.log(out.join("") + `\n${good} passed, ${bad} failed`); process.exit(bad ? 1 : 0); }
const want = (n) => n === process.env.ONLY || n.toLowerCase().includes(process.env.ONLY.toLowerCase());
let pass = 0, fail = 0;
const check = (name, cond, detail) => { if (cond) { pass++; console.log("  ok   " + name); } else { fail++; console.log("  FAIL " + name + (detail == null ? "" : "  — " + String(detail).slice(0, 400))); } };
const L16 = 4 * Math.LN2;
const grid = (n, a, step) => [...Array(n)].map((_, i) => a + i * step);
// a scan: μ = bg + Σ A·exp(−4 ln 2·(u²/w1² + v²/w2²)) turned by θ, as a count rate over t (Poisson counts / t), or noise-free
function scan(X, Y, bg, spots, t, rnd) { const z = [];
  for (const y of Y) for (const x of X) { let m = bg;
    for (const s of spots) { const a = (s.th || 0) * Math.PI / 180, ex = x - s.x, ey = y - s.y, u = ex * Math.cos(a) + ey * Math.sin(a), v = -ex * Math.sin(a) + ey * Math.cos(a);
      m += s.A * Math.exp(-L16 * (u * u / (s.w1 || s.w) ** 2 + v * v / (s.w2 || s.w) ** 2)); }
    z.push(rnd ? pois(m * t, rnd) / t : m); }
  return z; }
const stat = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return { m, sd: Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)) }; };
const fit = (X, Y, z, o) => spotFit({ nx: X.length, ny: Y.length, xs: X, ys: Y, z }, o);

if (want("Spots: honest errors")) { console.log("Spots: honest errors");
{ const X = grid(24, 0, 0.1), Y = grid(24, 0, 0.1), t = 0.01, s0 = { x: 1.125, y: 1.175, A: 20000, w: 0.35 }, rnd = mul(101), pl = { x: [], y: [], w: [], A: [], B: [] }, chi = [], bias = [];
  let n = 0, extra = 0;
  for (let k = 0; k < 300; k++) { const r = fit(X, Y, scan(X, Y, 2000, [s0], t, rnd), { prom: 8000, noise: "rate", t, R: 0.5 }); const ok = r.spots.filter((q) => q.x != null);
    if (ok.length !== 1) { extra++; continue; } const q = ok[0]; n++;
    pl.x.push((q.x - s0.x) / q.sx); pl.y.push((q.y - s0.y) / q.sy); pl.w.push((q.w - s0.w) / q.sw); pl.A.push((q.A - s0.A) / q.sA); pl.B.push((q.B - 2000) / q.sB); chi.push(q.chi2r); bias.push((q.x - s0.x) / 0.1); }
  for (const k of ["x", "y", "w", "A", "B"]) { const s = stat(pl[k]); check(`a spot's ${k === "w" ? "FWHM" : k === "A" ? "peak" : k === "B" ? "background" : k} over ${n} Poisson repeats: its error the spread of its value (pull SD ${s.sd.toFixed(3)}) and no bias (pull mean ${s.m.toFixed(3)})`, s.sd > 0.9 && s.sd < 1.1 && Math.abs(s.m) < 0.2, JSON.stringify(s)); }
  const c = stat(chi), b = stat(bias);
  check(`the reduced χ² of shot noise near 1 (mean ${c.m.toFixed(3)})`, Math.abs(c.m - 1) < 0.05, JSON.stringify(c));
  check(`a quarter of a cell off the centres, the position unbiased to a hundredth of a cell (${b.m.toExponential(1)} cells)`, Math.abs(b.m) < 0.01, JSON.stringify(b));
  check(`a lone spot split or lost in at most 1 % of the repeats (${extra} of 300)`, extra <= 3, extra); }
}

if (want("Spots: splitting")) { console.log("Spots: splitting");
{ const X = grid(32, 0, 0.1), Y = grid(32, 0, 0.1), t = 0.01, rnd = mul(202);
  let el = 0; for (let k = 0; k < 100; k++) { const r = fit(X, Y, scan(X, Y, 1500, [{ x: 1.55, y: 1.6, A: 30000, w1: 0.38, w2: 0.33, th: 30 }], t, rnd), { prom: 8000, noise: "rate", t, shape: "round" }); if (r.spots.filter((q) => q.x != null).length > 1) el++; }
  check(`an elliptical spot (axes 1.15 : 1) fitted round is not split, beaten by one elliptical spot (split in ${el} of 100)`, el <= 5, el);
  const pair = [{ x: 1.4, y: 1.6, A: 25000, w: 0.35 }, { x: 1.68, y: 1.6, A: 20000, w: 0.35 }];   // 0.28 apart, 0.8 of the FWHM
  let two = 0, near = 0, far = 0; const n = 100;
  for (let k = 0; k < n; k++) { const z = scan(X, Y, 1500, pair, t, rnd), r = fit(X, Y, z, { prom: 8000, noise: "rate", t }), ok = r.spots.filter((q) => q.x != null);
    if (ok.length === 2) { two++; const [a, b] = ok.slice().sort((p, q) => p.x - q.x); if (Math.abs(a.x - 1.4) < 4 * a.sx + 0.01 && Math.abs(b.x - 1.68) < 4 * b.sx + 0.01) near++; }
    const r1 = fit(X, Y, z, { prom: 8000, noise: "rate", t, split: false }), one = r1.spots.filter((q) => q.x != null);
    if (one.length === 1 && Math.abs(one[0].x - 1.4) > 5 * one[0].sx && Math.abs(one[0].x - 1.68) > 5 * one[0].sx) far++; }
  check(`two spots 0.8 of their FWHM apart, one maximum: found as two in ${two} of ${n}, each within 4 errors of its truth in ${near}`, two >= 90 && near >= 0.9 * two, JSON.stringify({ two, near }));
  check(`fitted as one spot they are a spot between them, more than 5 errors from either (in ${far} of ${n})`, far >= 95, far); }
}

if (want("Spots: the axes")) { console.log("Spots: the axes");
{ const X = grid(30, 0, 0.1), Y = grid(30, 0, 0.1), t = 0.01, z = scan(X, Y, 1500, [{ x: 1.03, y: 1.57, A: 30000, w: 0.36 }, { x: 2.2, y: 0.8, A: 20000, w: 0.36 }], t, mul(303)), o = { prom: 8000, noise: "rate", t };
  const r0 = fit(X, Y, z, o), r1 = fit(X.map((v) => v + 1000), Y.map((v) => v - 250), z, o), r2 = fit(X.map((v) => v * 1000), Y.map((v) => v * 1000), z, o);
  let e1 = 0, e2 = 0;
  r0.spots.forEach((s, i) => { const a = r1.spots[i], b = r2.spots[i];
    e1 = Math.max(e1, Math.abs(a.x - 1000 - s.x) / s.sx, Math.abs(a.y + 250 - s.y) / s.sy, Math.abs(a.w - s.w) / s.sw, Math.abs(a.A - s.A) / s.sA, Math.abs(a.sx - s.sx) / s.sx);
    e2 = Math.max(e2, Math.abs(b.x / 1000 - s.x) / s.sx, Math.abs(b.w / 1000 - s.w) / s.sw, Math.abs(b.A - s.A) / s.sA, Math.abs(b.I / 1e6 - s.I) / s.sI, Math.abs(b.sx / 1000 - s.sx) / s.sx); });
  check(`the axes moved by 1000 and −250: every position moved by as much, the rest the same (within ${e1.toExponential(1)} of the errors)`, r1.spots.length === r0.spots.length && e1 < 1e-5, e1);
  check(`the axes in nm, not µm: positions and widths a thousand times, the volume a million, the peak the same (within ${e2.toExponential(1)})`, r2.spots.length === r0.spots.length && e2 < 1e-5, e2); }
}

if (want("Spots: the NV scan")) { console.log("Spots: the NV scan");
{ const F = JSON.parse(readFileSync(join(here, "ref", "fixtures", "spots.json"), "utf8")), m = F.scan, tr = m.truth;
  const s0 = F.cases[0].m, X = matAxis(s0.x, s0.nx), Y = matAxis(s0.y, s0.ny);
  let T = performance.now(); const r = fit(X, Y, s0.z, { prom: 7500, noise: "rate", t: F.scan.t }); T = performance.now() - T;
  const ok = r.spots.filter((q) => q.x != null); let worst = 0;
  const used = new Set(); for (const q of tr) { let best = null, bd = Infinity; ok.forEach((s, i) => { const d = Math.hypot(s.x - q.x, s.y - q.y); if (d < bd && !used.has(i)) { bd = d; best = i; } });
    if (best == null) { worst = Infinity; continue; } used.add(best); const s = ok[best]; worst = Math.max(worst, Math.abs(s.x - q.x) / s.sx, Math.abs(s.y - q.y) / s.sy); }
  check(`the NV scan's 13 emitters (a pair 0.30 µm apart among them) found, ${ok.length} spots, each within ${worst.toFixed(1)} errors of its truth`, ok.length === tr.length && worst < 5, JSON.stringify({ n: ok.length, worst }));
  check(`…in ${T.toFixed(0)} ms (under 4 s)`, T < 4000, T); }
}

if (want("Spots: refusals")) { console.log("Spots: refusals");
{ const X = grid(10, 0, 0.1), z = scan(X, X, 100, [{ x: 0.5, y: 0.5, A: 1000, w: 0.3 }], 1, null), ms = (o, zz, XX) => fit(XX || X, XX || X, zz || z, o).fail || "";
  check("the shot noise of a count rate with no pixel time: refused in words", /needs the pixel time/.test(ms({ prom: 10, noise: "rate" })));
  check("shot noise of counts below zero: refused, the scatter said instead", /below zero/.test(ms({ prom: 10, noise: "counts" }, z.map((v, i) => i === 3 ? -5 : v))));
  check("a matrix of two cells by two: refused", /three cells by three/.test(ms({ prom: 10 }, [1, 2, 3, 4], [0, 1])));
  check("a window's radius below a cell: refused", /below a cell's size/.test(ms({ prom: 10, R: 0.05 })));
  const none = fit(X, X, X.flatMap(() => X.map(() => 100)), { prom: 10 });
  check("a flat matrix: no spot, said", none.spots.length === 0 && /No maximum stands out/.test(none.notes.join(" ")), JSON.stringify(none.notes)); }
}

if (want("Intensities with their noise")) { console.log("Intensities with their noise");
{ const kMeasure = get("kMeasure"), X = grid(24, 0, 0.1), Y = grid(24, 0, 0.1), t = 0.01, s0 = { x: 1.15, y: 1.2, A: 20000, w: 0.35 }, reg = { kind: "oval", x0: 0.75, x1: 1.55, y0: 0.8, y1: 1.6 };
  const mu = scan(X, Y, 2000, [s0], t, null), K0 = kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: mu }, reg, { noise: "rate", t, ring: 0.3 });
  // what the method gives on the noise-free scan (the spot's tails in the ring raise its background: that is the measurement, and
  // Help says to take a region that holds the spot's light)
  const truth = K0.net, rnd = mul(404), pn = [], pb = [];
  for (let k = 0; k < 2000; k++) { const K = kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: scan(X, Y, 2000, [s0], t, rnd) }, reg, { noise: "rate", t, ring: 0.3 }); pn.push((K.net - truth) / K.snet); pb.push((K.bg - K0.bg) / K.sbg); }
  const a = stat(pn), b = stat(pb);
  check(`a spot's sum less its ring's background over 2000 Poisson repeats: its error the spread (pull SD ${a.sd.toFixed(3)}), no bias (${a.m.toFixed(3)})`, a.sd > 0.95 && a.sd < 1.05 && Math.abs(a.m) < 0.08, JSON.stringify(a));
  check(`…the background per cell likewise (pull SD ${b.sd.toFixed(3)}, mean ${b.m.toFixed(3)})`, b.sd > 0.95 && b.sd < 1.05 && Math.abs(b.m) < 0.08, JSON.stringify(b));
  // the ring's scatter, for additive noise (a faint signal on a noisy background, the noise the same for every cell)
  const gs = (rnd) => { let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }, r2 = mul(505), ps = [];
  const faint = scan(X, Y, 50, [{ x: 1.15, y: 1.2, A: 30, w: 0.35 }], 1, null), tf = kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: faint }, reg, { noise: "scatter", ring: 0.3 }).net;
  for (let k = 0; k < 2000; k++) { const K = kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: faint.map((v) => v + 4 * gs(r2)) }, reg, { noise: "scatter", ring: 0.3 }); ps.push((K.net - tf) / K.snet); }
  const c = stat(ps); check(`the ring's scatter as each cell's noise, additive noise: pull SD ${c.sd.toFixed(3)}, mean ${c.m.toFixed(3)}`, c.sd > 0.93 && c.sd < 1.07 && Math.abs(c.m) < 0.08, JSON.stringify(c));
  const none = kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: mu }, reg, { noise: "scatter" });
  check("no ring and no shot noise: the sums and no errors, said by how", none.ssum == null && none.net == null && none.how === "none" && Math.abs(none.sum - K0.sum) < 1e-9 * K0.sum, JSON.stringify({ ssum: none.ssum, how: none.how }));
  check("a ring too narrow to hold a cell: refused in words", /holds no cell/.test(kMeasure({ nx: 24, ny: 24, xs: X, ys: Y, x: { a: 0, b: 2.3 }, y: { a: 0, b: 2.3 }, z: mu }, { kind: "all" }, { ring: 0.05 }).fail || "")); }
}

/* Every emitter of a scan at once (OBJECTIVE_SPEC O.4): scans of the pattern the theory gives (the excitation's times the emission's through
   the pinhole), so a perfect objective, and of others. */
const emit = () => { const EF = get("emitterFit"), O = { ex: 0.532, em: 0.7, na: 0.95, n: 1, pin: 1 }, K = get("confKind")(O, "x"), W = get("confFwhm")(O).lat, g = get("confShape")(K);
  const make = (nx, ny, d, bg, sp, rnd, f) => { const X = grid(nx, 0, d), Y = grid(ny, 0, d), z = []; for (const y of Y) for (const x of X) { let m = bg; for (const s of sp) m += s.A * (f || g)(Math.hypot((x - s.x) / (s.wx || W), (y - s.y) / (s.wy || W))); z.push(rnd ? pois(m, rnd) : m); } return { nx, ny, xs: X, ys: Y, z }; };
  return { EF, K, W, make, run: (M, o) => EF(M, Object.assign({ noise: "counts", pat: K }, o)) }; };
if (want("Every emitter of a scan: honest errors")) { console.log("Every emitter of a scan: honest errors"); const { K, W, make, run } = emit();
  for (const [nm, d, L, bg, A, n] of [["cells of 0.127 µm, 100 counts", 0.127, 2.8, 15, 100, 400], ["cells of 0.127 µm, 1000 counts", 0.127, 2.8, 15, 1000, 400], ["cells of 0.05 µm, 60 counts", 0.05, 2.2, 5, 60, 200], ["cells of 0.025 µm, 8 counts a cell", 0.025, 2, 2, 8, 60]]) { const rnd = mul(A + n), N = Math.round(L / d), px = [], py = []; let bad = 0;
    for (let k = 0; k < n; k++) { const x = L / 2 + (rnd() - 0.5) * d, y = L / 2 + (rnd() - 0.5) * d, r = run(make(N, N, d, bg, [{ x, y, A, wx: W, wy: 1.2 * W }], rnd)), q = r.rows.filter((s) => !s.why); if (q.length !== 1) { bad++; continue; } px.push((q[0].wx - W) / q[0].swx); py.push((q[0].wy - 1.2 * W) / q[0].swy); }
    const a = stat(px), b = stat(py), ok = (s, m) => s.sd > 1 - m && s.sd < 1 + m && Math.abs(s.m) < Math.max(m, 0.25); check(`${nm}: the FWHM along X and Y over ${n} Poisson repeats, each error the spread (pull SD ${a.sd.toFixed(2)}, ${b.sd.toFixed(2)}), its mean off by under a quarter of the error (${a.m.toFixed(2)}, ${b.m.toFixed(2)}), one emitter each time`, ok(a, n > 100 ? 0.15 : 0.3) && ok(b, n > 100 ? 0.15 : 0.3) && bad === 0, JSON.stringify([a, b, bad])); }
  // what each pattern reads of a perfect spot, no noise: the theory's own its FWHM, a Gaussian a tenth narrower
  { const M = make(24, 24, 0.1, 20, [{ x: 1.13, y: 1.17, A: 1000 }]), w = (pat) => run(M, { pat }).rows[0].wx / W, a = w(K), b = w("peak"), c = w("airy"); check(`a perfect spot read with the theory's pattern ${a.toFixed(4)} of its FWHM, with an Airy pattern ${c.toFixed(3)}, with a Gaussian ${b.toFixed(3)}`, Math.abs(a - 1) < 1e-4 && Math.abs(c - 1) < 0.01 && b > 0.87 && b < 0.93, [a, b, c]); }
  { const r = run(make(48, 48, 0.127, 15, [{ x: 1.3, y: 1.4, A: 900 }, { x: 4.2, y: 1.5, A: 20 }, { x: 2.9, y: 4.4, A: 300 }, { x: 0.1, y: 4.5, A: 600 }], mul(8))), at = (x, y) => r.rows.find((q) => q.x != null && Math.hypot(q.x - x, q.y - y) < 0.2); check("numbered from the brightest; one cut by the scan's edge is said to be, a faint one too or measured with its error", r.rows.every((q, i) => !i || !(q.A > r.rows[i - 1].A)) && at(1.3, 1.4).why === "" && at(0.1, 4.5).why === "edge" && (!at(4.2, 1.5) || at(4.2, 1.5).why === "faint" || at(4.2, 1.5).swx > 0.03), JSON.stringify(r.rows.map((q) => [q.x, q.y, q.A, q.why]))); }
  { const M = make(24, 24, 0.1, 20, [{ x: 1.13, y: 1.17, A: 1000 }]), u = Object.assign({}, M, { xs: M.xs.map((v) => 5000 - 1000 * v), ys: M.ys.map((v) => 1000 * v - 300) }), a = run(M).rows[0], b = run(u).rows[0]; check("in nanometres, from another origin and X falling: the same emitter", Math.abs(b.wx / a.wx - 1000) < 1e-4 && Math.abs(b.x - (5000 - 1000 * a.x)) < 1e-3 && Math.abs(b.y - (1000 * a.y - 300)) < 1e-3 && Math.abs(b.rho + a.rho) < 1e-6, JSON.stringify([a, b])); }
  { const M = make(24, 24, 0.1, 20, [{ x: 1.13, y: 1.17, A: 1000 }]), f = (m, o) => run(m, o).fail || ""; check("refusals in words", /pixel time/.test(f(M, { noise: "rate" })) && /below zero/.test(f(Object.assign({}, M, { z: M.z.map((v, i) => i ? v : -3) }))) && /same value/.test(f(Object.assign({}, M, { z: M.z.map(() => 5) }), { noise: "scatter" })) && /five cells by five/.test(f({ nx: 4, ny: 4, xs: [0, 1, 2, 3], ys: [0, 1, 2, 3], z: Array(16).fill(1) })) && /too few cells/.test(f(Object.assign({}, M, { z: M.z.map(() => null) })))); }
}
if (want("Every emitter of a scan: one or two")) { console.log("Every emitter of a scan: one or two"); const { W, make, run } = emit(), R2 = (rnd) => rnd() - 0.5;
  // nine in a field, all of one shape but not of one brightness: the one in the middle a pair
  const field = (A, d, sep, rnd, k) => { const sp = []; for (let i = 0; i < 9; i++) { const x = 0.9 + 1.9 * (i % 3) + 0.3 * R2(rnd), y = 0.9 + 1.9 * Math.floor(i / 3) + 0.3 * R2(rnd), a = A * (0.4 + 0.6 * rnd()), th = rnd() * Math.PI, h = sep * W / 2; if (i === 4 && sep) sp.push({ x: x + h * Math.cos(th), y: y + h * Math.sin(th), A: a, wy: k * W }, { x: x - h * Math.cos(th), y: y - h * Math.sin(th), A: a * (0.5 + 0.5 * rnd()), wy: k * W }); else sp.push({ x, y, A: a, wy: k * W }); } return make(Math.round(5.6 / d), Math.round(5.6 / d), d, 15, sp, rnd); };
  for (const [A, d, k, n] of [[60, 0.127, 1, 60], [400, 0.127, 1, 120], [400, 0.127, 1.5, 100], [150, 0.07, 1, 40]]) { const rnd = mul(A + n); let c = 0, x = 0; for (let q = 0; q < n; q++) { const r = run(field(A, d, 0, rnd, k)); c += r.rows.filter((s) => !s.why).length; x += r.rows.filter((s) => s.why === "pair" || s.why === "near").length; } check(`${9 * n} lone emitters of ${A} counts, cells of ${d} µm${k > 1 ? ", each half as long again" : ""}: ${c} counted, ${x} taken for two`, x <= 1 && c >= 9 * n * (A > 60 ? 0.96 : 0.9), [c, x]); }
  for (const [A, d, sep, n, least] of [[400, 0.127, 1, 40, 0.8], [400, 0.127, 1.5, 40, 0.85], [150, 0.07, 1, 25, 0.75], [150, 0.07, 1.5, 25, 0.9]]) { const rnd = mul(A + n + 1); let told = 0; for (let q = 0; q < n; q++) { const r = run(field(A, d, sep, rnd, 1)); if (!r.rows.some((s) => !s.why && s.x > 2 && s.x < 3.6 && s.y > 2 && s.y < 3.6)) told++; } check(`a pair ${sep} FWHM apart among them, ${A} counts, cells of ${d} µm: left out ${told} times of ${n}`, told >= least * n, told); }
  // two that overlap: never one of them counted because the other, told by the same fit, had too large an error of its own (24.12: the practice scan's pair 0.75 FWHM apart)
  { const rnd = mul(41); let two = 0, one = 0; for (let q = 0; q < 60; q++) { const th = rnd() * Math.PI, h = (0.6 + 0.5 * rnd()) * W / 2, x = 1.5 + 0.1 * R2(rnd), y = 1.5 + 0.1 * R2(rnd), r = run(make(26, 26, 0.127, 15, [{ x: x + h * Math.cos(th), y: y + h * Math.sin(th), A: 400 }, { x: x - h * Math.cos(th), y: y - h * Math.sin(th), A: 250 + 150 * rnd() }], rnd)), c = r.rows.filter((s) => !s.why).length; if (r.rows.length > 1) { two++; if (c) one++; } } check(`pairs 0.6 to 1.1 FWHM apart told as two ${two} times of 60: one of the two counted ${one} times`, two >= 20 && one === 0, [two, one]); }
  { const rnd = mul(77); let c = 0, m = 0; for (const [bg, d, n] of [[0.3, 0.127, 64], [2, 0.127, 64], [40, 0.127, 64], [3, 0.03, 80]]) for (let q = 0; q < 15; q++) { const r = run(make(n, n, d, bg, [], rnd)); m += r.rows.length; c += r.rows.filter((s) => !s.why).length; } check(`60 empty scans: ${m} maxima, ${c} counted`, c === 0 && m <= 3, [m, c]); }
  { const rnd = mul(31); let ok = 0; for (let q = 0; q < 12; q++) { const r = run(make(48, 48, 0.05, 10, [{ x: 1.2 + 0.05 * R2(rnd), y: 1.2, A: 4000, wy: 2 * W }], rnd)), c = r.rows.filter((s) => !s.why); if (c.length === 1 && Math.abs(c[0].wy / (2 * W) - 1) < 0.02) ok++; } check(`a very bright emitter, its own faint ring among the maxima: one emitter ${ok} times of 12`, ok === 12, ok); }
  { const rnd = mul(5), sp = []; for (let i = 0; i < 100; i++) sp.push({ x: 0.7 + 1.25 * (i % 10) + 0.3 * R2(rnd), y: 0.7 + 1.25 * Math.floor(i / 10) + 0.3 * R2(rnd), A: 80 + 400 * rnd() }); const M = make(200, 200, 0.0635, 15, sp, rnd), t0 = performance.now(), r = run(M), ms = performance.now() - t0; check(`a hundred emitters on 200 × 200 cells: ${r.rows.filter((s) => !s.why).length} counted in ${(ms / 1000).toFixed(1)} s`, r.rows.length >= 95 && ms < 15000, [r.rows.length, ms]); }
}

/* The asymmetry of a spot along the axis (OBJECTIVE_SPEC O.5): each emitter's error against its spread, and spots of real spherical aberration (worked
   out from the scalar theory in tools/flows/scans.mjs): every one counted once though each has a lobe, the asymmetry growing with the aberration and
   turning its sign with it, the averaged spot's what the spot's own profile has. */
if (want("Asymmetry along the axis")) { console.log("Asymmetry along the axis"); const { aberrated } = await import("./flows/scans.mjs"), EF = get("emitterFit"), EM = get("emitterMean"), K = get("confKind")({ ex: 532, em: 700, na: 0.95, n: 1, pin: 1 }, "x"), ps = get("confShape")(K), pz = get("confShape")(K.replace("conf:", "confz:")), rnd = mul(2612), X = grid(100, 0, 0.07), Y = grid(50, -2.45, 0.1);
  const make = (spot, A, bg, noisy) => { const E = [1, 2.33, 3.6, 4.85, 6.05].map((x, i) => [x + (rnd() - 0.5) * 0.14, (i % 2 ? 0.6 : -0.6) + (rnd() - 0.5) * 0.2]), z = []; for (const y of Y) for (const x of X) { const m = bg + E.reduce((s, [a, b]) => s + A * spot(x - a, y - b), 0); z.push(noisy ? pois(m, rnd) : m); } return { E, m: { nx: 100, ny: 50, xs: X, ys: Y, z } }; }, o = { pat: K, deep: "y", zax: "y", noise: "counts" };
  const two = (a) => (dx, dz) => ps(Math.abs(dx) / 0.29) * pz(Math.abs(dz) / 0.62 / (dz > 0 ? 1 + a : 1 - a)), P = [], stats = (V) => { const m = V.reduce((s, v) => s + v, 0) / V.length; return [m, Math.sqrt(V.reduce((s, v) => s + (v - m) ** 2, 0) / (V.length - 1))]; };
  for (let t = 0; t < 40; t++) { const a = t % 2 ? 0.18 : 0, r = EF(make(two(a), 200, 10, true).m, o); r.rows.forEach((q) => { if (!q.why) P.push((q.as - a) / q.sas); }); } const [pm, ps1] = stats(P);
  check(`${P.length} emitters in 40 noisy scans: the asymmetry's error is its spread (pulls ${pm.toFixed(2)} ± ${ps1.toFixed(2)})`, P.length > 185 && Math.abs(pm) < 0.25 && ps1 > 0.85 && ps1 < 1.15);
  const V = []; for (const sa of [-0.6, 0, 0.3, 0.6, 0.8]) { const S = aberrated(sa), { m } = make(S.spot, 400, 10, false), r = EF(m, o), on = r.rows.map((q, i) => q.why ? -1 : i).filter((i) => i >= 0), e = EM(m, r.rows, { use: on, noise: "counts", pat: K, deep: "y", th: null }); V.push({ sa, n: on.length, extra: r.rows.length - 5, as: stats(on.map((i) => r.rows[i].as))[0], mean: e.y && e.y.as, want: S.as, w10: e.y && e.y.w10 / S.w10 }); }
  check(`spherical aberration of ${V.map((v) => v.sa).join(", ")} rad: every spot counted, once`, V.every((v) => v.n === 5 && v.extra === 0), JSON.stringify(V)); check(`each emitter's asymmetry, on average ${V.map((v) => v.as.toFixed(3)).join(", ")}: it grows with the aberration and turns with its sign`, V[0].as < -0.1 && Math.abs(V[1].as) < 0.005 && V[2].as > 0.01 && V[3].as > 2 * V[2].as && V[4].as > V[3].as, JSON.stringify(V));
  check(`the averaged spot's ${V.map((v) => v.mean.toFixed(3)).join(", ")}, the spot's own ${V.map((v) => v.want.toFixed(3)).join(", ")}`, V.every((v) => Math.abs(v.mean - v.want) < 0.02 && Math.abs(v.w10 - 1) < 0.03), JSON.stringify(V));
  let stray = 0, lost = 0, all = 0; const S6 = aberrated(0.6), S3 = aberrated(0.35); for (let t = 0; t < 14; t++) { const { E, m } = make((t % 2 ? S6 : S3).spot, [150, 400, 1200][t % 3], 10, true), r = EF(m, Object.assign({}, o, t % 4 < 2 ? {} : { pat: "peak", deep: null })), on = r.rows.filter((q) => !q.why), at = (q, e) => Math.hypot(q.x - e[0], (q.y - e[1]) / 2) < 0.2; all += 5; stray += on.filter((q) => !E.some((e) => at(q, e))).length; lost += E.filter((e) => !on.some((q) => at(q, e))).length; }
  check(`${all} aberrated emitters in noisy scans, whichever pattern is fitted: none counted where there is none, ${lost} left out`, stray === 0 && lost <= 0.12 * all, `${stray} stray, ${lost} lost`);
}
/* What lies inside a shape taken together (OBJECTIVE_SPEC O.2b): known spots under every shape, the level about it, honest errors, the averaged spot's light. */
if (want("Projections and encircled energy")) { console.log("Projections and encircled energy"); const RL = get("regLevel"), RS = get("regSum"), RR = get("regRings"), { K, W, make, run } = emit(), conf = get("confShape")(K), C = { k: "circle", w: 2, turn: 0 };
  const at = (n, d, bg, L, f, noise) => { const X = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * d), z = []; for (const y of X) for (const x of X) { const m = bg + L.reduce((s, q) => s + q.A * f(Math.hypot(x - q.x, y - q.y) / q.w), 0); z.push(noise ? pois(m, noise) : m); } return { nx: n, ny: n, xs: X, ys: X, z }; }, G = (r) => Math.exp(-L16 * r * r);
  const all = (M, o, fit) => { const L = RL(M, Object.assign({ noise: "counts" }, o)); if (L.fail) return { L }; const q = Object.assign({ noise: "counts" }, o, L); return { L, S: RS(M, Object.assign({}, q, { fit: fit && { x: fit, y: fit } })), R: RR(M, q) }; }, rel = (a, b) => Math.abs(a / b - 1);
  { const w = 0.31, M = at(81, 0.05, 12, [{ x: 0.013, y: -0.021, A: 400, w }], G), sh = [C, { k: "square", w: 2, turn: 20 }, { k: "rect", w: 2.4, h: 1.6, turn: -35 }, { k: "ellipse", w: 2.2, h: 1.7, turn: 60 }, { k: "poly", pts: [[-1, -0.9], [0.9, -1], [1.1, 0.6], [0.1, 1.1], [-0.9, 0.8]], turn: 0 }], light = 400 * Math.PI * w * w / (4 * Math.LN2) / 0.05 ** 2, Q = sh.map((s) => all(M, { x: 0.013, y: -0.021, sh: s }, "peak")), sum = (a) => Array.from(a).reduce((s, v) => s + v, 0);
    check(`a Gaussian of 0.31 with no noise, under ${sh.length} shapes: each projection holds all its light, both widths 0.31, half the light within 0.155, four fifths within ${(w * Math.sqrt(Math.log(5) / L16)).toFixed(4)}`, Q.every(({ L, S, R }) => Math.abs(L.b - 12) < 1e-4 && rel(sum(S.x.v), light) < 1e-3 && rel(sum(S.y.v), light) < 1e-3 && rel(S.x.fit.fwhm, w) < 1e-6 && rel(S.y.fit.fwhm, w) < 1e-6 && rel(R.r50, w / 2) < 0.003 && rel(R.r80, w * Math.sqrt(Math.log(5) / L16)) < 0.003 && rel(R.light, light) < 0.003), JSON.stringify(Q.map(({ L, S, R }) => [L.b, sum(S.x.v) / light, S.x.fit && S.x.fit.fwhm, S.y.fit && S.y.fit.fwhm, R.r50, R.r80, R.light / light])));
    check(`the light within a radius counted in the largest circle the shape holds: ${Q.map((q) => q.R.R.toFixed(2)).join(", ")}`, rel(Q[0].R.R, 1) < 1e-9 && rel(Q[1].R.R, 1) < 1e-9 && rel(Q[2].R.R, 0.8) < 1e-9 && rel(Q[3].R.R, 0.85) < 1e-6 && Q[4].R.R > 0.6 && Q[4].R.R < 1); }
  { const L = [{ x: 0, y: 0, A: 400, w: 0.3 }, { x: 1.25, y: 0.3, A: 900, w: 0.3 }], a = all(at(61, 0.1, 12, L.slice(0, 1), G, mul(3)), { x: 0, y: 0, sh: C }), b = all(at(61, 0.1, 12, L, G, mul(3)), { x: 0, y: 0, sh: C }); check(`a brighter neighbour beside the shape is left out of the level: ${b.L.b.toFixed(2)} ± ${b.L.sb.toFixed(2)} with it, ${a.L.b.toFixed(2)} without, ${b.L.of - b.L.n} cells left out`, Math.abs(b.L.b - 12) < 3 * b.L.sb + 0.1 && b.L.of - b.L.n > 15, JSON.stringify(b.L)); }
  { const M = at(50, 0.08, 20, [{ x: 0.1, y: 0.05, A: 500, w: 0.3 }], conf), u = Object.assign({}, M, { xs: M.xs.map((v) => 5000 - 1000 * v), ys: M.ys.map((v) => 1000 * v - 300) }), a = all(M, { x: 0.1, y: 0.05, sh: C }, K), b = all(u, { x: 4900, y: -250, sh: { k: "circle", w: 2000, turn: 0 } }, K); check("in nanometres, from another origin and X falling: the same widths, radii and light", rel(b.S.x.fit.fwhm, 1000 * a.S.x.fit.fwhm) < 1e-7 && rel(b.R.r50, 1000 * a.R.r50) < 1e-9 && rel(b.R.light, a.R.light) < 1e-9 && rel(b.L.b, a.L.b) < 1e-12, JSON.stringify([a.R.r50, b.R.r50])); }
  // over Poisson scans, a confocal spot anywhere between the cells: each error is the spread
  { const rnd = mul(27), P = {}, push = (k, v) => (P[k] = P[k] || []).push(v), big = at(161, 0.025, 0, [{ x: 0, y: 0, A: 1e6, w: W }], conf), T = RR(big, { x: 0, y: 0, sh: C, noise: "counts", b: 0, sb: 0 }), up = 1e6 * conf(0); let n = 0; for (const [d, A, bg] of [[0.07, 150, 10], [0.12, 400, 20]]) for (let k = 0; k < 90; k++) { const c = { x: (rnd() - 0.5) * d, y: (rnd() - 0.5) * d }, q = all(at(Math.round(4.2 / d), d, bg, [{ ...c, A, w: W }], conf, rnd), { ...c, sh: C }, K); if (!q.S || !q.S.x.fit || q.R.fail) continue; n++;
      push("level", (q.L.b - bg) / q.L.sb); push("width", (q.S.x.fit.fwhm - W) / q.S.x.fit.sfwhm); push("light", (q.R.light - T.light * (0.025 / d) ** 2 * A * conf(0) / up) / q.R.slight); push("half its light", (q.R.r50 - T.r50) / q.R.e50); push("four fifths", (q.R.r80 - T.r80) / q.R.e80); }
    const Z = Object.entries(P).map(([k, v]) => [k, stat(v)]); check(`${n} noisy confocal spots: ${Z.map(([k, q]) => `${k} ${q.m.toFixed(2)} ± ${q.sd.toFixed(2)}`).join(", ")} of its error`, n === 180 && Z.every(([, q]) => Math.abs(q.m) < 0.3 && q.sd > 0.85 && q.sd < 1.2), JSON.stringify(Z)); }
  // the averaged spot's light
  { const EM = get("emitterMean"), nine = (A, rnd) => Array.from({ length: 9 }, (_, i) => ({ x: 0.75 + 1.4 * (i % 3) + 0.1 * rnd(), y: 0.75 + 1.4 * Math.floor(i / 3) + 0.1 * rnd(), A: A * (0.5 + rnd()) })), mean = (M) => { const r = run(M), use = r.rows.map((_, i) => i).filter((i) => !r.rows[i].why); return EM(M, r.rows, { use, noise: "counts", pat: K, th: { x: W, y: W }, thpat: K }); }, m = mean(make(34, 34, 0.127, 20, nine(1500, mul(9)), null)), rnd = mul(22), P = [[], []], V = []; check(`the averaged spot of the theory's own emitters: half its light within ${m.enc.r50.toFixed(4)}, four fifths within ${m.enc.r80.toFixed(4)}; the theory's ${m.enc.t50.toFixed(4)}, ${m.enc.t80.toFixed(4)}`, rel(m.enc.r50, m.enc.t50) < 0.005 && rel(m.enc.r80, m.enc.t80) < 0.006, JSON.stringify(m.enc));
    for (let k = 0; k < 90; k++) { const q = mean(make(34, 34, 0.127, 15, nine(300, rnd), rnd)); if (q.fail || !q.enc || q.enc.e50 == null || q.enc.r80 == null) continue; V.push(q.enc.r80 / m.enc.t80); P[0].push((q.enc.r50 - m.enc.t50) / q.enc.e50); P[1].push((q.enc.r80 - m.enc.t80) / q.enc.e80); } const [a, b] = P.map(stat), v = stat(V); check(`nine emitters averaged over ${V.length} Poisson scans: the radii within ${a.m.toFixed(2)} ± ${a.sd.toFixed(2)} and ${b.m.toFixed(2)} ± ${b.sd.toFixed(2)} of their errors (nine of unequal weight: 1.15 to 1.29); four fifths ${v.m.toFixed(3)} of the true one on average`, V.length > 80 && [a, b].every((s) => Math.abs(s.m) < 0.5 && s.sd > 0.85 && s.sd < 1.5) && Math.abs(v.m - 1) < 0.02, JSON.stringify([a, b, v])); }
  { const M = at(40, 0.1, 20, [{ x: 0, y: 0, A: 500, w: 0.3 }], G), f = (m, o) => { const q = all(m, o); return q.L.fail || q.S.fail || q.R.fail || ""; }; const bad = [f(M, { x: 0, y: 0, sh: { k: "circle", w: 6, turn: 0 } }), f(M, { x: 1.2, y: 1.2, sh: { k: "circle", w: 0.6, turn: 0 } }), f(M, { x: 9, y: 9, sh: C }), f(M, { x: 0, y: 0, sh: C, noise: "rate" }), f(Object.assign({}, M, { z: M.z.map(() => null) }), { x: 0, y: 0, sh: C })]; check(`refusals in words: ${bad.map((t) => t.split(/[.:;]/)[0]).join(" | ")}`, bad.every((t) => /[a-z] .*\.$/.test(t) && !/NaN|undefined|null/.test(t)), JSON.stringify(bad)); }
  { const M = at(400, 0.03, 20, [{ x: 0, y: 0, A: 500, w: 0.3 }], conf, mul(8)), t = performance.now(); all(M, { x: 0, y: 0, sh: { k: "circle", w: 4, turn: 0 } }, K); const ms = performance.now() - t; check(`a shape 4 µm across on a scan of 160 000 cells: ${ms.toFixed(0)} ms`, ms < 2500, ms); }
}
/* Across the field (OBJECTIVE_SPEC O.6): slopes, bowls and their places from scattered emitters, their errors, and whole scans whose spots widen and dim towards the edge. */
if (want("Across the field")) { console.log("Across the field"); const FF = get("fieldFit"), FA = get("fieldAt"), EF = get("emitterFit"), rnd = mul(2812), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const spread = (n, f, s, line) => Array.from({ length: n }, () => { const x = 12 + 8 * rnd(), y = line ? null : -3 + 8 * rnd(); return { x, y, v: f(x, y || 0) + s * gauss() }; }), bowl = (x, y) => 0.3 + 0.004 * (x - 16) + 0.003 * ((x - 16) ** 2 + (y - 1) ** 2);
  { const P = spread(30, bowl, 0), F = FF(P); check(`a bowl with no scatter: its bottom at ${F.at.x.toFixed(4)}, ${F.at.y.toFixed(4)}, ${F.at.v.toFixed(5)} there; the trend is the bowl everywhere`, Math.abs(F.at.x - (16 - 0.004 / 0.006)) < 1e-9 && Math.abs(F.at.y - 1) < 1e-9 && !F.at.top && P.every((q) => Math.abs(FA(F, q.x, q.y) - q.v) < 1e-12) && Math.abs(FA(F, 0, 0) - bowl(0, 0)) < 1e-10, JSON.stringify(F.at)); }
  { const N = { x: [], y: [], r: [], ax: [], ay: [], av: [] }; let told = 0; for (let k = 0; k < 2000; k++) { const F = FF(spread(14, bowl, 0.012)), t = (q, d) => (q.d - d) / q.e; N.x.push(t(F.x, (0.004 + 0.006 * (F.xm - 16)) * 2 * F.Rx)); N.y.push(t(F.y, 0.006 * (F.ym - 1) * 2 * F.Ry)); N.r.push(t(F.r, 0.003 * F.R ** 2)); if (F.at) { told++; N.ax.push((F.at.x - 16 + 2 / 3) / F.at.sx); N.ay.push((F.at.y - 1) / F.at.sy); N.av.push((F.at.v - bowl(16 - 2 / 3, 1)) / F.at.sv); } }
    const Z = Object.entries(N).map(([k, v]) => [k, stat(v)]), cover = (v) => v.filter((q) => Math.abs(q) < 2.228).length / v.length; check(`14 scattered emitters, 2000 times: each change within its error (pulls ${Z.slice(0, 3).map(([, q]) => q.sd.toFixed(2)).join(", ")}, 1.12 for t of 10), its 95 % interval right ${(100 * cover(N.x)).toFixed(1)}, ${(100 * cover(N.y)).toFixed(1)}, ${(100 * cover(N.r)).toFixed(1)} % of the time`, Z.slice(0, 3).every(([, q]) => Math.abs(q.m) < 0.08 && Math.abs(q.sd - 1.12) < 0.08) && [N.x, N.y, N.r].every((v) => Math.abs(cover(v) - 0.95) < 0.015), JSON.stringify(Z)); check(`the bowl's bottom told ${told} times of them, within ${Z.slice(3).map(([, q]) => q.sd.toFixed(2)).join(", ")} of its errors`, told > 1500 && Z.slice(3).every(([, q]) => Math.abs(q.m) < 0.25 && q.sd > 0.8 && q.sd < 1.35), JSON.stringify(Z)); }
  { let n = 0, f = 0; for (let k = 0; k < 4000; k++) { const F = FF(spread(12, () => 0.3, 0.01)); if (F.pF < 0.05) n++; if (F.at) f++; } check(`nothing across the field, 4000 times: a trend at p below 0.05 ${(n / 40).toFixed(1)} % of the time, a bowl's place told ${(f / 40).toFixed(1)} %`, Math.abs(n / 4000 - 0.05) < 0.011 && f / 4000 < 0.025, [n, f]); }
  { const a = FF(spread(6, bowl, 0.01)), b = FF(spread(4, bowl, 0.01)), c = FF(Array.from({ length: 9 }, () => ({ x: 1, y: 2, v: rnd() }))), d = FF(Array.from({ length: 9 }, (_, i) => ({ x: i, y: 2, v: 5 }))), e = FF(spread(5, bowl, 0.01, true), { line: true }); check("six emitters have slopes and no bowl, four are refused, so are nine at one place; in one row along x: no slope along y, none at all of equal values", !a.fail && !a.bowl && a.r === null && /five/.test(b.fail) && /one place/.test(c.fail) && !d.fail && (d.y === null || d.y.d === 0) && Math.abs(d.x.d) < 1e-12 && d.hi - d.lo < 1e-12 && !e.fail && e.y === null && e.r != null, JSON.stringify([a.r, b, c, d.y, d.x, e.y])); }
  // whole scans: 25 spots that widen by a third and dim by a third towards the corners, the middle of the field at (7, 6)
  { const W = [], H = []; let t = 0; for (let k = 0; k < 12; k++) { const E = [], n = 110, d = 0.115, X = Array.from({ length: n }, (_, i) => i * d); for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = 1.2 + 2.4 * i + 0.5 * rnd(), y = 1.2 + 2.4 * j + 0.5 * rnd(), q = ((x - 7) ** 2 + (y - 6) ** 2) / 49; E.push({ x, y, A: 400 * (1 + 0.04 * gauss()) * (1 - 0.35 * q), w: 0.32 * (1 + 0.35 * q) }); }
      const z = []; for (const y of X) for (const x of X) { let m = 20; for (const q of E) { const r2 = (x - q.x) ** 2 + (y - q.y) ** 2; if (r2 < 4) m += q.A * Math.exp(-L16 * r2 / q.w ** 2); } z.push(pois(m, rnd)); } const r = EF({ nx: n, ny: n, xs: X, ys: X, z }, { noise: "counts", pat: "peak" }), on = r.rows.filter((q) => !q.why), g = (f) => FF(on.map((q) => ({ x: q.x, y: q.y, v: f(q) }))), w = g((q) => Math.sqrt(q.wx * q.wy)), h = g((q) => q.A); t += on.length; if (w.at) W.push([(w.at.x - 7) / w.at.sx, (w.at.y - 6) / w.at.sy, w.at.v]); if (h.at) H.push([(h.at.x - 7) / h.at.sx, (h.at.y - 6) / h.at.sy, h.at.v]); }
    const a = stat(W.flatMap((q) => q.slice(0, 2))), b = stat(H.flatMap((q) => q.slice(0, 2))), v = stat(W.map((q) => q[2])), u = stat(H.map((q) => q[2])); check(`12 noisy scans of 25 spots, ${t} counted: the middle of the field found from the widths ${W.length} times (${a.m.toFixed(2)} ± ${a.sd.toFixed(2)} of its errors) and from the heights ${H.length} (${b.m.toFixed(2)} ± ${b.sd.toFixed(2)}); ${v.m.toFixed(4)} wide there, made 0.32, ${u.m.toFixed(0)} high, made 400`, t > 280 && W.length === 12 && H.length === 12 && Math.abs(a.m) < 0.6 && a.sd < 1.6 && Math.abs(b.m) < 0.6 && b.sd < 1.6 && Math.abs(v.m - 0.32) < 0.003 && Math.abs(u.m - 400) < 8, JSON.stringify([a, b, v, u])); }
}
/* The averaged spot (OBJECTIVE_SPEC O.4): what is read off it, whichever pattern was fitted, and its errors over Poisson scans. */
if (want("The averaged spot")) { console.log("The averaged spot"); const EM = get("emitterMean"), { K, W, make, run } = emit(), conf = get("confShape")(K), G = (r) => Math.exp(-L16 * r * r), tail = (r) => 0.9 * G(r) + 0.1 * G(r / 2.2);
  const full = (f, l) => { let a = 0, b = 6; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > l * f(0)) a = m; else b = m; } return 2 * a * W; }, nine = (A, rnd, s) => Array.from({ length: 9 }, (_, i) => ({ x: 0.75 + (s || 1.4) * (i % 3) + 0.1 * rnd(), y: 0.75 + (s || 1.4) * Math.floor(i / 3) + 0.1 * rnd(), A: A * (0.5 + rnd()) }));
  const mean = (M, o, q) => { const r = run(M, q), use = r.rows.map((_, i) => i).filter((i) => !r.rows[i].why); return EM(M, r.rows, Object.assign({ use, noise: "counts", pat: (q && q.pat) || K }, o)); };
  for (const [nm, f] of [["the theory's own spot", conf], ["a Gaussian", G], ["a Gaussian on a wide foot of a tenth", tail]]) { let h = 0, t = 0, p = 0; for (const d of [0.05, 0.127]) for (const pat of [K, "peak"]) { const M = make(Math.round(4.3 / d), Math.round(4.3 / d), d, 20, nine(1500, mul(5)), null, f), m = mean(M, null, { pat, apart: 1 }); for (const k of ["x", "y"]) { h = Math.max(h, Math.abs(m[k].w50 / full(f, 0.5) - 1)); t = Math.max(t, Math.abs(m[k].w10 / full(f, 0.1) - 1)); m[k].v.forEach((v, i) => { if (v != null) p = Math.max(p, Math.abs(v - f(Math.abs(m[k].d[i]) / W) / f(0))); }); } }
    check(`${nm}, no noise, cells of 2.3 to 6 an FWHM, a confocal or a Gaussian pattern fitted: its width at a half to ${(100 * h).toFixed(1)} %, at a tenth to ${(100 * t).toFixed(1)} %, its profile to ${p.toFixed(3)} of its top`, h < 0.015 && t < 0.006 && p < 0.02, [h, t, p]); }
  { const th = { x: W, y: W }, m = mean(make(34, 34, 0.127, 20, nine(1500, mul(9)), null), { th, thpat: K }); check(`the theory's spot laid beside its own: their widths alike (${m.x.w50.toFixed(4)}, ${m.x.t50.toFixed(4)})`, Math.abs(m.x.w50 / m.x.t50 - 1) < 0.002 && Math.abs(m.x.w10 / m.x.t10 - 1) < 0.004, [m.x, m.y].map((q) => [q.w50, q.t50, q.w10, q.t10])); }
  // over Poisson scans the errors, from nine emitters, are the spread: a pull as Student's t with 5 to 8 degrees of freedom (nine of unequal weight), of SD 1.29 to 1.15
  { const rnd = mul(21), P = [[], [], []], w = []; for (let k = 0; k < 110; k++) { const M = make(34, 34, 0.127, 15, nine(300, rnd), rnd), m = mean(M); if (m.fail || m.x.e50 == null) continue; w.push(m.x.w50 / W); P[0].push((m.x.w50 - W) / m.x.e50); if (m.y.w10 != null) P[1].push((m.y.w10 - full(conf, 0.1)) / m.y.e10); const i = 78; if (m.x.v[i] != null) P[2].push((m.x.v[i] - conf(m.x.d[i] / W)) / m.x.e[i]); }
    const [a, b, c] = P.map(stat), q = stat(w); check(`nine emitters of 150 to 450 counts over ${w.length} Poisson scans: the width ${q.m.toFixed(3)} of the true one on average, spread ${(100 * q.sd).toFixed(1)} %; pull SD ${a.sd.toFixed(2)} at a half, ${b.sd.toFixed(2)} at a tenth, ${c.sd.toFixed(2)} of the profile, where nine of unequal brightness are worth t with 5 to 8 degrees of freedom, 1.29 to 1.15`, w.length > 105 && Math.abs(q.m - 1) < 0.012 && [a, b, c].every((s) => s.sd > 0.85 && s.sd < 1.5 && Math.abs(s.m) < 0.5), [q, a, b, c]); }
  // one side longer: a coma's side lobe, that a symmetric pattern cannot show
  { const sp = nine(1500, mul(3)), M = make(34, 34, 0.127, 20, sp.flatMap((s) => [s, { x: s.x + 1.1 * W, y: s.y, A: 0.12 * s.A }]), null, G), r = run(M, { pat: "peak" }), use = r.rows.map((_, i) => i).filter((i) => r.rows[i].A > 500), m = EM(M, r.rows.filter((q) => q.A > 500), { use: use.map((_, i) => i), noise: "counts", pat: "peak" }), at = (k, u) => m[k].v[m[k].d.reduce((b, d, i) => Math.abs(d / W - u) < Math.abs(m[k].d[b] / W - u) ? i : b, 0)]; check(`a side lobe of 12 % one FWHM to the right: ${at("x", 1.05).toFixed(3)} there and ${at("x", -1.05).toFixed(3)} on the other side, ${Math.abs(at("y", 1.05)).toFixed(3)} above`, at("x", 1.05) > 0.1 && at("x", -1.05) < 0.07 && at("x", 1.05) - at("x", -1.05) > 0.05 && Math.abs(at("y", 1.05) - at("y", -1.05)) < 0.01, [at("x", 1.05), at("x", -1.05), at("y", 1.05)]); }
  { const M = make(34, 34, 0.127, 20, nine(1500, mul(8), 0.75), null), m = mean(M, null, { apart: 1 }); check(`neighbours 0.75 µm off, 2.6 FWHMs: their light taken off, the width ${(m.x.w50 / W).toFixed(4)} of its own`, Math.abs(m.x.w50 / W - 1) < 0.01 && Math.abs(m.y.w50 / W - 1) < 0.01, [m.x.w50 / W, m.y.w50 / W]); }
  { const one = make(24, 24, 0.1, 20, [{ x: 1.13, y: 1.17, A: 1000 }]), m = mean(one), n = mean(Object.assign({}, one, { xs: one.xs.map((v) => 5000 - 1000 * v), ys: one.ys.map((v) => 1000 * v) })); check("one emitter: averaged alone, its band the noise's, its widths without an error; in nanometres and X falling the same", m.how === "noise" && m.x.e50 == null && Math.abs(m.x.w50 / W - 1) < 0.01 && Math.abs(n.x.w50 / m.x.w50 / 1000 - 1) < 1e-6 && Math.abs(n.y.w10 / m.y.w10 / 1000 - 1) < 1e-6, [m.x.w50 / W, n.x.w50]); check("none counted: said", /none to average/.test(EM(one, run(one).rows, { use: [], noise: "counts", pat: K }).fail || "")); }
  { const rnd = mul(5), sp = []; for (let i = 0; i < 400; i++) sp.push({ x: 0.7 + 1.25 * (i % 20) + 0.3 * rnd(), y: 0.7 + 1.25 * Math.floor(i / 20) + 0.3 * rnd(), A: 200 + 400 * rnd() }); const M = make(208, 208, 0.127, 15, sp, rnd), r = run(M), use = r.rows.map((_, i) => i).filter((i) => !r.rows[i].why), t0 = performance.now(), m = EM(M, r.rows, { use, noise: "counts", pat: K }), ms = performance.now() - t0; check(`${m.n} emitters, ${m.cells} cells averaged in ${ms.toFixed(0)} ms: ${(m.x.w50 / W).toFixed(4)} of the true width, ± ${(m.x.e50 / W).toFixed(4)}`, m.n > 300 && ms < 4000 && Math.abs(m.x.w50 / W - 1) < 0.006, [m.n, ms, m.x.w50 / W]); }
}

/* Two scans compared (OBJECTIVE_SPEC O.7): the same emitters recognised by their places, never where there are none in common, and the
   differences' intervals over scans made with known widths and brightnesses. */
if (want("The averaged spot", "Two scans compared")) { console.log("Two scans compared"); const EM = get("emitterMatch"), EC = get("emitterCompare"), { EF, K, W, make, run } = emit(), ext = { x0: 0, x1: 8, y0: 0, y1: 8 }, o = { tol: [0.15, 0.15], ext, scale: true }, nrm = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const pts = (n, rnd, clump) => { const L = []; while (L.length < n) { const x = 8 * rnd(), y = 8 * rnd(); L.push({ x, y, A: 100 * Math.exp(0.5 * nrm(rnd)) }); if (clump && rnd() < 0.3) L.push({ x: x + 0.3 * nrm(rnd), y: y + 0.3 * nrm(rnd), A: 100 }); } return L.slice(0, n); };
  { const rnd = mul(12); let f = 0, n = 0; for (const [m, N] of [[4, 150], [8, 150], [13, 150], [30, 60]]) for (let k = 0; k < N; k++) { n++; if (EM(pts(m, rnd, k % 2), pts(m, rnd, k % 2), o).pairs.length) f++; } check(`${n} pairs of scans with no emitter in common: ${f} taken to have some`, f <= 0.015 * n, f); }
  for (const [nm, sc, sh, th, m, least] of [["moved by 0.7 µm", 1, 0.7, 0, 9, 0.9], ["moved, the µm 3 % off", 1.03, 0.5, 0, 9, 0.9], ["moved, the µm a quarter off, turned by 1°", 1.25, 0.4, 1, 16, 0.85]]) { const rnd = mul(m * 7 + 3), z = []; let right = 0, wrong = 0; const N = 80;
    for (let k = 0; k < N; k++) { const A = pts(m, rnd), c = sc * Math.cos(th * Math.PI / 180), s = sc * Math.sin(th * Math.PI / 180), B = A.map((q, i) => ({ i, x: 4 + c * (q.x - 4) - s * (q.y - 4) + sh + 0.006 * nrm(rnd), y: 4 + s * (q.x - 4) + c * (q.y - 4) - 0.6 * sh + 0.006 * nrm(rnd), A: 1.4 * q.A })).filter((q) => rnd() < 0.9 && q.x > 0 && q.x < 8 && q.y > 0 && q.y < 8).concat(pts(2, rnd)).sort((a, b) => b.A - a.A), r = EM(A, B, o); if (!r.pairs.length) continue; if (r.pairs.filter(([i, j]) => B[j].i !== i).length > 0.1 * r.pairs.length) wrong++; else { right++; z.push((r.scale - sc) / r.sscale); } }
    const a = stat(z); check(`${m} emitters, ${nm}, a tenth lost and two strangers: found ${right} times of ${N}, wrongly ${wrong}; the scale within its error (pull SD ${a.sd.toFixed(2)}, mean ${a.m.toFixed(2)})`, right >= least * N && wrong <= 2 && a.sd < 1.5 && Math.abs(a.m) < 0.35, [right, wrong, a.m, a.sd]); }
  { const A = pts(2500, mul(3)).map((q) => ({ x: 10 * q.x, y: 10 * q.y, A: q.A })), t0 = performance.now(), r = EM(A, A.map((q) => ({ x: q.x + 0.3, y: q.y - 0.2, A: q.A })), { tol: [0.15, 0.15], ext: { x0: 0, x1: 80, y0: 0, y1: 80 }, scale: true }), ms = performance.now() - t0; check(`2 500 emitters matched in ${ms.toFixed(0)} ms`, r.pairs.length === 2500 && ms < 1000, [r.pairs.length, ms]); }
  // whole scans: nine emitters of differing brightness and width, the second scan a tenth sharper and 1.4 times as bright; the truth in the 95 % intervals
  { const rnd = mul(90); let pw = 0, pA = 0, uw = 0, uA = 0, n = 0, wide = 0; const N = 80, d = 0.11; for (let k = 0; k < N; k++) { const E = Array.from({ length: 9 }, (_, i) => { const w = W * (1.2 + 0.05 * nrm(rnd)); return { x: 0.8 + 1.5 * (i % 3) + 0.2 * rnd(), y: 0.8 + 1.5 * Math.floor(i / 3) + 0.2 * rnd(), A: 300 * Math.exp(0.35 * nrm(rnd)), wx: w, wy: w }; }), E2 = E.map((q) => ({ x: q.x + 0.07, y: q.y - 0.05, A: 1.4 * q.A, wx: 0.9 * q.wx, wy: 0.9 * q.wy }));
      const a = run(make(42, 42, d, 15, E, rnd)).rows, b = run(make(42, 42, d, 15, E2, rnd)).rows, M = EM(a, b, { tol: [0.15, 0.15], ext: { x0: 0, x1: 4.6, y0: 0, y1: 4.6 }, scale: true }), P = M.pairs.map(([i, j]) => [a[i], b[j]]).filter((q) => !q[0].why && !q[1].why); if (P.length < 6) continue; n++;
      // paired: the ratio of widths is 0.9 for each, so the mean difference is that of the widths' truth
      const p = EC(null, null, { pairs: P, keys: [["wx", "ratio"], ["A", "ratio"]] }), u = EC(a.filter((q) => !q.why), b.filter((q) => !q.why), { keys: [["wx", "ratio"], ["A", "ratio"]] }), has = (r, v) => r.lo <= v && r.hi >= v; pw += has(p[0], 0.9); pA += has(p[1], 1.4); uw += has(u[0], 0.9); uA += has(u[1], 1.4); wide += (p[1].hi - p[1].lo) / (u[1].hi - u[1].lo) / N; }
    check(`${n} pairs of whole scans, the second a tenth sharper and 1.4 times as bright: the truth in the 95 % interval ${pw} times for the width and ${pA} for the height, emitter by emitter`, n >= 0.95 * N && pw >= 0.87 * n && pA >= 0.87 * n, [n, pw, pA]); check(`…and ${uw} and ${uA} times as two groups, whose interval of the height is ${(1 / wide).toFixed(0)} times as wide`, uw >= 0.9 * n && uA >= 0.9 * n && wide < 0.3, [uw, uA, wide]); }
  { const E = []; for (let i = 0; i < 65; i++) for (let j = 0; j < 65; j++) E.push(j * 4 + 2 + 260 * (i * 4 + 2)); const z = new Array(260 * 260).fill(0); E.forEach((c) => { for (const [d, v] of [[0, 900], [1, 300], [-1, 300], [260, 300], [-260, 300]]) z[c + d] = v; }); const X = grid(260, 0, 0.1), r = EF({ nx: 260, ny: 260, xs: X, ys: X, z }, { noise: "counts", pat: "peak" }); check("more than 3 000 maxima refused in words, not fitted", /maxima stand out, more than 3,000/.test(r.fail || ""), r.fail || r.rows.length); }
  // too few to tell
  { const q = (w, s) => ({ wx: w, swx: s }), r = EC([q(0.4, 0.01)], [q(0.3, 0.01)], { keys: [["wx", "diff"]] })[0]; check("one emitter against one: by the fits' own errors, the interval 1.96 of them wide each way", r.by === "fits" && Math.abs((r.hi - r.lo) / 2 - 1.959964 * Math.hypot(0.01, 0.01)) < 1e-7 && r.a.se === 0.01, r); check("one scan with none counted: nothing to compare", EC([], [q(0.3, 0.01)], {}).length === 0); }
}

if (want("A line read across a scan, fitted")) { console.log("A line read across a scan, fitted");
{ const lineScan = get("lineScan"), kProfile = get("kProfile"), ijProfile = get("ijProfile"), lmFit = get("lmFit"), airy = get("airyPat"), X = grid(40, 0, 0.1), Y = grid(40, 0, 0.1), t = 0.01, M = (z) => ({ nx: 40, ny: 40, xs: X, ys: Y, x: { a: 0, b: 3.9 }, y: { a: 0, b: 3.9 }, z });
  const shape = { peak: (r, w) => Math.exp(-L16 * r * r / w / w), airy: (r, w) => airy(2 * 1.6163399561827614 * r / w), lor: (r, w) => 1 / (1 + 4 * r * r / w / w) }, R = mul(60);
  // no noise: the width is the spot's own at any angle and any place between the cells (ImageJ's bilinear reading made it 11 % too wide at 2.4 cells)
  for (const [k, lim] of [["peak", 1e-6], ["airy", 1e-6], ["lor", 1e-6]]) { let worst = 0, at = "", bi = 0;
    for (let q = 0; q < 40; q++) { const w = 0.2 + 0.4 * R(), x = 1.9 + 0.1 * R(), y = 1.9 + 0.1 * R(), ang = 3 + 84 * R(), z = []; for (const yy of Y) for (const xx of X) z.push(200 + 5000 * shape[k](Math.hypot(xx - x, yy - y), w));
      const r = lineScan(M(z), { x, y, ang, a: -1, b: 1, w: R() < 0.5 ? null : 0.3, noise: "counts", fit: k, mid: true }), d = r.fit ? Math.abs(r.fit.fwhm / w - 1) : Infinity; if (d > worst) { worst = d; at = `FWHM ${w.toFixed(3)} at ${ang.toFixed(0)}°`; } }
    check(`${{ peak: "a Gaussian", airy: "an Airy", lor: "a Lorentzian" }[k]} spot between the cells, a turned line through its centre, no noise: the FWHM its own over 40 places, angles and sizes from 2 cells (worst ${worst.toExponential(1)})`, worst < lim, at); }
  { let worst = 0; for (let q = 0; q < 40; q++) { const w = 0.15 + 0.4 * R(), x = 1.9 + 0.1 * R(), y = 1.9 + 0.1 * R(), z = []; for (const yy of Y) for (const xx of X) z.push(200 + 5000 * shape.peak(Math.hypot(xx - x, yy - y), w));
      const up = R() < 0.5, r = lineScan(M(z), { x: x + 0.1 * (R() - 0.5), y: y + 0.1 * (R() - 0.5), ang: up ? 90 : 0, a: -1, b: 1, w: R() < 0.5 ? null : 0.35, noise: "counts", fit: "peak" }); worst = Math.max(worst, Math.abs(r.fit.fwhm / w - 1)); }
    check(`along the rows and up the columns, half a cell off the spot's centre: a Gaussian's FWHM its own (worst ${worst.toExponential(1)})`, worst < 1e-6, worst); }
  { let s = 0, w1 = 0; for (let q = 0; q < 60; q++) { const w = 0.24, x = 1.9 + 0.1 * R(), y = 1.9 + 0.1 * R(), ang = 3 + 84 * R(), a = ang * Math.PI / 180, e = 0.1 * (R() - 0.5), z = []; for (const yy of Y) for (const xx of X) z.push(200 + 5000 * shape.peak(Math.hypot(xx - x, yy - y), w));
      const r = lineScan(M(z), { x: x - e * Math.sin(a), y: y + e * Math.cos(a), ang, a: -1, b: 1, noise: "counts", fit: "peak" }), d = r.fit.fwhm / w - 1; s += d / 60; w1 = Math.max(w1, Math.abs(d)); }
    check(`a turned line up to half a cell off the centre of a spot of 2.4 cells: ${(100 * s).toFixed(2)} % on average, ${(100 * w1).toFixed(1)} % at worst`, Math.abs(s) < 0.005 && w1 < 0.03, [s, w1]); }
  // Poisson repeats: each value against the truth of the scan over its own error
  const pulls = (mk, o, reps, seed, T) => { const rnd = mul(seed), pl = { d0: [], A: [], B: [], w: [] }, naive = []; let bad = 0;
    for (let k = 0; k < reps; k++) { const r = lineScan(M(mk(rnd)), o); if (!r.fit || !r.fit.conv) { bad++; continue; }
      for (const q of Object.keys(T)) pl[q].push((r.fit.p[q] - T[q]) / r.fit.e[q]);
      if (o.fit === "peak" && o.noise !== "scatter") { const f = (x, p) => p[2] + p[1] * Math.exp(-L16 * (x - p[0]) ** 2 / (p[3] * p[3])), nf = lmFit(f, Array.from(r.d), Array.from(r.v), Array.from(r.e, (s) => 1 / s), [r.fit.p.d0, r.fit.p.A, r.fit.p.B, r.fit.p.w], [false, false, false, false], { scale: false, tol: 1e-15 }); if (!nf.error) naive.push(nf.errors[3] / r.fit.e.w); } }
    return { pl, bad, naive }; };
  const name = { d0: "centre", A: "height", B: "background", w: "FWHM" }, ok = (s) => s.sd > 0.9 && s.sd < 1.1 && Math.abs(s.m) < 0.2;
  const spot = (rnd) => scan(X, Y, 2000, [{ x: 2.03, y: 1.96, A: 20000, w: 0.4 }], t, rnd), line = { x: 2.03, y: 1.96, a: -1.2, b: 1.2, noise: "rate", t, fit: "peak" };
  for (const [ang, w, tag] of [[48, null, "a turned line a cell wide"], [48, 0.3, "a turned line 0.3 wide"], [0, 0.3, "along the rows, 0.3 wide"]]) {
    const P = pulls(spot, { ...line, ang, w }, 300, 61, ang ? (w ? { d0: 0, B: 2000, w: 0.4 } : { d0: 0, A: 20000, B: 2000, w: 0.4 }) : { d0: 0, B: 2000, w: 0.4 });
    for (const k of Object.keys(P.pl)) if (P.pl[k].length) { const s = stat(P.pl[k]); check(`${tag}, the ${name[k]} over ${P.pl[k].length} Poisson repeats against the scan's truth: pull SD ${s.sd.toFixed(3)}, mean ${s.m.toFixed(3)}`, ok(s), JSON.stringify(s)); }
    check("…every repeat settled", P.bad === 0, P.bad); if (ang && !w) { const q = P.naive.reduce((a, b) => a + b, 0) / P.naive.length; console.log(`       (fitted as if its samples shared no cells, the FWHM's error would be ${q.toFixed(2)} of what it is)`); } }
  { const E = (rnd) => { const z = []; for (const y of Y) for (const x of X) { const u = ((x - 2) * Math.cos(0.45) + (y - 2) * Math.sin(0.45)) / 0.12, m = 50 + 400 * 0.5 * get("erfcFn")(-u * Math.SQRT1_2); z.push(rnd ? pois(m, rnd) : m); } return z; };
    const P = pulls(E, { x: 2, y: 2, ang: 0.45 * 180 / Math.PI, a: -1.3, b: 1.3, w: 0.5, noise: "counts", fit: "edge" }, 300, 62, { d0: 0, A: 400, B: 50, w: 2 * 1.2815515655446004 * 0.12 });
    for (const k of ["d0", "A", "B", "w"]) { const s = stat(P.pl[k]); check(`an edge in counts, a line square to it, 0.5 wide, its ${k === "w" ? "10–90 % width" : k === "A" ? "step" : k === "B" ? "level before" : "centre"} over ${P.pl[k].length} repeats against the truth: pull SD ${s.sd.toFixed(3)}, mean ${s.m.toFixed(3)}`, ok(s), JSON.stringify(s)); } }
  { const G = (rnd) => scan(X, Y, 2000, [{ x: 1.97, y: 2.02, A: 20000, w: 0.4 }], 1, null).map((v) => v + 400 * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()));
    const P = pulls(G, { x: 1.97, y: 2.02, ang: -42, a: -1.3, b: 1.3, w: 0.4, noise: "scatter", fit: "peak" }, 300, 64, { d0: 0, w: 0.4 });
    for (const k of ["d0", "w"]) { const s = stat(P.pl[k]); check(`from the scatter (Gaussian noise added), its ${name[k]} over ${P.pl[k].length} repeats against the truth: pull SD ${s.sd.toFixed(3)} (a t of about 20 degrees of freedom), mean ${s.m.toFixed(3)}`, s.sd > 0.9 && s.sd < 1.15 && Math.abs(s.m) < 0.2, JSON.stringify(s)); } }
  // Profile's own columns are the same reading of the line between its ends
  { const z = spot(mul(65)), P0 = { x0: 1.1, y0: 1.0, x1: 2.9, y1: 3.0 }, o = { w: 0.3, noise: "rate", t, fit: "peak" }, a = ijProfile(M(z), P0), b = kProfile(M(z), { ...P0, ...o }), len = Math.hypot(1.8, 2), q = lineScan(M(z), { x: 1.1, y: 1.0, u: [1.8 / len, 2 / len], a: 0, b: len, ...o });
    check("Profile: ImageJ's samples as they were, and Kurve's columns lineScan's of the same line", a.v.every((v, i) => v === b.v[i]) && b.kv.length === q.n && b.kv.every((v, i) => v === q.v[i]) && b.ksv.every((v, i) => v === q.e[i]) && b.fit.p.w === q.fit.p.w);
    const c = lineScan(M(z), { x: 2.0, y: 2.04, ang: 180, a: -1, b: 1, noise: "rate", t }), row = c.v.map((v, i) => z[20 * 40 + (30 - i)]);
    check("a line running back along the rows: the cells of the row it is on, each at its own place, its error √(v t)/t", c.n === 21 && c.v.every((v, i) => v === row[i]) && Math.abs(c.d[0] + 1) < 1e-9 && Math.abs(c.e[10] - Math.sqrt(c.v[10] * t) / t) < 1e-12 * c.e[10]); }
  { const z = spot(mul(66)), o = { x: 2, y: 2, ang: 48, a: -1.2, b: 1.2 };
    check("a width of 0 refused in words", /width is a distance above 0/.test(lineScan(M(z), { ...o, w: 0 }).fail || ""));
    check("a rate without its pixel time refused", /pixel time/.test(lineScan(M(z), { ...o, noise: "rate" }).fail || ""));
    check("a count below zero on the line with shot noise refused", /below zero/.test(lineScan(M(z.map((v, i) => i === 20 * 40 + 20 ? -1 : v)), { ...o, noise: "counts" }).fail || ""));
    check("a fit of fewer than six samples refused in words", /six samples/.test(lineScan(M(z), { ...o, a: -0.15, b: 0.15, noise: "rate", t, fit: "peak" }).fitFail || ""));
    check("a line outside the scan refused in words, one partly outside read as far as it goes and said", /outside the scan/.test(lineScan(M(z), { x: 9, y: 9, ang: 0, a: -1, b: 1 }).fail || "") && /does not cross/.test(lineScan(M(z), { x: 9, y: 9, ang: 30, a: -1, b: 1 }).fail || "") && (() => { const r = lineScan(M(z), { x: 0.5, y: 0.5, ang: 45, a: -2, b: 1 }); return r.out > 0 && r.notes.some((n) => /past the scan's edge/.test(n)); })());
    { const h = z.slice(); h[20 * 40 + 20] = null; const r = lineScan(M(h), o), s = lineScan(M(h), { ...o, ang: 0, y: 2.0 }); check("an empty cell on the line: the samples beside it empty, the rest read, said", r.gap > 0 && r.v.some((v) => v !== v) && r.v.some((v) => v === v) && s.gap === 1 && /beside an empty cell/.test(r.notes.join()), JSON.stringify([r.gap, s.gap])); }
    check("X values not evenly spaced refused in words, ImageJ not named", (() => { const x2 = X.slice(); x2[10] += 0.03; const r = lineScan({ nx: 40, ny: 40, xs: x2, ys: Y, z }, o); return /evenly spaced positions/.test(r.fail || "") && !/ImageJ/.test(r.fail); })());
    const t0 = performance.now(); for (let k = 0; k < 30; k++) lineScan(M(z), { ...o, w: 0.5, noise: "rate", t, fit: "peak" }); const ms = (performance.now() - t0) / 30;
    check(`a turned line 0.5 wide read and fitted in ${ms.toFixed(1)} ms (under 50)`, ms < 50, ms); } }
}

if (want("Shapes by their size, and what stands out on a line")) { console.log("Shapes by their size, and what stands out on a line");
{ const chord = get("regChord"), ring = get("regRing"), holds = get("regHolds"), lineScan = get("lineScan"), R = mul(81);
  const shapes = () => { const w = 0.5 + 3 * R(), h = 0.5 + 3 * R(), turn = 360 * R(); return [{ k: "circle", w }, { k: "square", w, turn }, { k: "rect", w, h, turn }, { k: "ellipse", w, h, turn }, { k: "poly", turn, pts: ring({ k: "ellipse", w, h, turn: 0 }, 5) }, { k: "poly", turn, pts: [[-1, -0.7], [1.2, -0.9], [0.3, 0.1], [0.9, 1.1], [-0.8, 0.8]] }]; };
  let bad = 0, n = 0, area = 0; for (let q = 0; q < 200; q++) for (const s of shapes()) { const a = 360 * R(), c = chord(s, a), u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; n++;
    // the chord's ends are the outline: inside just before them, outside just past; the outline's own corners the same from the centre
    for (const e of c) if (!holds(s, e * 0.9999 * u[0], e * 0.9999 * u[1]) || holds(s, e * 1.0001 * u[0], e * 1.0001 * u[1])) bad++; }
  check(`a line through the centre enters and leaves each of ${n} shapes on its outline, at any turn and angle`, bad === 0, bad);
  for (const s of shapes()) { const r = ring(s, 720); let A = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; A += p[0] * q[1] - q[0] * p[1]; }); A = Math.abs(A) / 2; let m = 0; const N = 200000, g = 5; for (let i = 0; i < N; i++) if (holds(s, g * (R() - 0.5), g * (R() - 0.5))) m++; area = Math.max(area, Math.abs(m / N * g * g / A - 1) * Math.sqrt(m)); }
  check(`the places in a shape fill its outline's area (within ${area.toFixed(1)} of its counting error)`, area < 4, area);
  // the fit reads what is inside the shape, whatever lies further along the line
  const X = grid(60, 0, 0.1), M = (z) => ({ nx: 60, ny: 60, x: { a: 0, b: 5.9 }, y: { a: 0, b: 5.9 }, z }), z = scan(X, X, 2000, [{ x: 2.03, y: 3, A: 20000, w: 0.4 }, { x: 4.2, y: 3, A: 80000, w: 0.4 }], 0.01, mul(82));
  const o = { x: 2, y: 3, ang: 0, noise: "rate", t: 0.01, fit: "peak" }, a = lineScan(M(z), { ...o, a: -1, b: 1, within: [-1, 1] }), b = lineScan(M(z), { ...o, a: -9, b: 9, within: [-1, 1] });
  check("a line drawn over the whole scan is fitted as the same line inside the shape, a brighter spot further on left alone", b.n === 60 && a.n === 21 && Math.abs(b.fit.p.w / a.fit.p.w - 1) < 1e-9 && Math.abs(b.fit.p.d0 - 0.03) < 0.02 && [...b.pv].filter((v) => v === v).length === 21, JSON.stringify([a.fit.p, b.fit.p]));
  // what counts as a spot (obSeen in the page): the same rule on empty scans and faint spots
  const seen = (F, c, step) => F.p.d0 >= c[0] && F.p.d0 <= c[1] && F.fwhm < c[1] - c[0] && F.fwhm >= step && Math.abs(F.p.A) > 3 * F.e.A, rate = (A, seed) => { const rnd = mul(seed); let s = 0; for (let k = 0; k < 300; k++) { const zz = scan(grid(30, 0, 0.127), grid(30, 0, 0.127), 2000, [{ x: 15 * 0.127, y: 15 * 0.127, A, w: 0.305 }], 0.01, rnd); const r = lineScan({ nx: 30, ny: 30, x: { a: 0, b: 29 * 0.127 }, y: { a: 0, b: 29 * 0.127 }, z: zz }, { x: 15 * 0.127, y: 15 * 0.127, ang: 0, a: -1, b: 1, within: [-1, 1], noise: "rate", t: 0.01, fit: "peak" }); if (r.fit && seen(r.fit, [-1, 1], r.step)) s++; } return s / 300; };
  const e0 = rate(0, 83), e1 = rate(6000, 84); check(`on an empty place a spot is seen in ${(100 * e0).toFixed(1)} % of 300 scans, one of three times the background in ${(100 * e1).toFixed(0)} %`, e0 < 0.03 && e1 > 0.98, [e0, e1]); }
}

if (want("The shift between two scans")) { console.log("The shift between two scans");
{ const regShift = get("regShift"), shiftFit = get("shiftFit"), shiftMat = get("shiftMat"), anaRunKind = get("anaRunKind");
  const field = (nx, ny, k) => { const r = mul(k), out = []; for (let i = 0; i < 10; i++) out.push({ x: 5 + r() * (nx - 10), y: 5 + r() * (ny - 10), A: 5000 + 20000 * r(), w: 2.5 + r() }); return out; };
  const F = field(48, 36, 5), img = (s, t, rnd, nx = 48, ny = 36, fs = F, noise) => { const z = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let m = 2000;
      for (const q of fs) m += q.A * Math.exp(-L16 * ((x - q.x - s[0]) ** 2 + (y - q.y - s[1]) ** 2) / q.w ** 2);
      z.push(noise ? m + noise * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()) : rnd ? pois(m * t, rnd) / t : m); } return { nx, ny, z }; };
  // (a spot that leaves the scan pulls it: moved by 3.91 cells, one 1.5 cells from the edge put the shift 0.011 short, so these keep inside)
  { let worst = 0; for (const s of [[0.37, -1.23], [-2.84, 0.61], [0.004, 0.0], [1.5, 1.5], [-0.25, 2.33]]) { const r = regShift(img([0, 0]), img(s), { up: 100 }); worst = Math.max(worst, Math.abs(r.sx - s[0]), Math.abs(r.sy - s[1])); }
    check(`known shifts of noise-free scans found to within half the step of a hundredth of a cell (worst ${worst.toFixed(4)})`, worst <= 0.0050001, worst);
    const r = regShift(img([0, 0]), img([0.004, -0.0007]), { up: 1000 }); check(`…and to a thousandth with that step: (0.004, −0.0007) found as (${r.sx.toFixed(4)}, ${r.sy.toFixed(4)})`, Math.abs(r.sx - 0.004) <= 0.0005 && Math.abs(r.sy + 0.0007) <= 0.0005, JSON.stringify(r)); }
  { const t = 0.01, rnd = mul(71), px = [], py = [], tm = performance.now(); let n = 0;
    for (let k = 0; k < 150; k++) { const q = shiftFit(img([0, 0], t, rnd), img([0.37, -1.23], t, rnd), { up: 100, noise: "rate", t, seed: k + 1 }); if (q.ssx == null) continue; n++; px.push((q.sx - 0.37) / q.ssx); py.push((q.sy + 1.23) / q.ssy); }
    const sx = stat(px), sy = stat(py), ms = (performance.now() - tm) / 150;
    check(`shot noise over ${n} Poisson repeats: each shift's error the spread of its value (pull SD ${sx.sd.toFixed(3)} in X, ${sy.sd.toFixed(3)} in Y), no bias (${sx.m.toFixed(3)}, ${sy.m.toFixed(3)})`, [sx, sy].every((q) => q.sd > 0.85 && q.sd < 1.15 && Math.abs(q.m) < 0.2), JSON.stringify([sx, sy]));
    check(`a 36 × 48 shift with its error in ${ms.toFixed(0)} ms (under 600)`, ms < 600, ms); }
  { const rnd = mul(72), px = [], py = [];
    for (let k = 0; k < 100; k++) { const q = shiftFit(img([0, 0], 1, rnd, 48, 36, F, 300), img([-0.62, 0.41], 1, rnd, 48, 36, F, 300), { up: 100, noise: "scatter", seed: k + 1 }); px.push((q.sx + 0.62) / q.ssx); py.push((q.sy - 0.41) / q.ssy); }
    const sx = stat(px), sy = stat(py);
    check(`from the scatter (Gaussian noise, one figure each scan by Immerkær's estimate) over 100 repeats: pull SD ${sx.sd.toFixed(3)}, ${sy.sd.toFixed(3)}, mean ${sx.m.toFixed(3)}, ${sy.m.toFixed(3)}`, [sx, sy].every((q) => q.sd > 0.85 && q.sd < 1.15 && Math.abs(q.m) < 0.25), JSON.stringify([sx, sy])); }
  { const t = 0.005, rnd = mul(73), cc = [], ph = [];
    for (let k = 0; k < 100; k++) { const A = img([0, 0], t, rnd), B = img([0.37, -1.23], t, rnd); cc.push(regShift(A, B, { up: 100 }).sx - 0.37); ph.push(regShift(A, B, { up: 100, norm: "phase" }).sx - 0.37); }
    const c = stat(cc), p2 = stat(ph);
    check(`with few counts the cross-correlation spreads less than the phase correlation (${c.sd.toFixed(4)} against ${p2.sd.toFixed(4)} cells)`, c.sd < p2.sd, JSON.stringify([c, p2])); }
  { const A = img([0, 0]), B = img([0.37, -1.23]), r = regShift(A, B, { up: 100 }), zm = shiftMat(B, r.sx, r.sy); let e0 = 0, e1 = 0, n = 0;
    for (let i = 0; i < A.z.length; i++) if (zm[i] != null) { e0 += (B.z[i] - A.z[i]) ** 2; e1 += (zm[i] - A.z[i]) ** 2; n++; }
    check(`the second moved onto the first: what is left of their difference ${(100 * Math.sqrt(e1 / e0)).toFixed(1)} % of it (bilinear), cells past its edge empty`, e1 < 0.05 * e0 && zm.some((v) => v == null), [e1 / e0]); }
  { const mk = (z, x0) => ({ id: "m", name: "M", mat: { nx: 48, ny: 36, xs: [...Array(48).keys()].map((i) => x0 + i * 0.1), ys: [...Array(36).keys()].map((i) => 5 + i * 0.1), z, xunit: "µm", yunit: "µm" } });
    const A = img([0, 0]).z, B = img([0.37, -1.23]).z, run = (a, b, p) => anaRunKind("shift", [Object.assign(a, { which: 1 }), Object.assign(b, { which: 2 })], Object.assign({ up: 100, noise: "scatter" }, p));
    const r = run(mk(A, 1), mk(B, 1), {}), col = (k) => r.tables[0].cols.find((c) => c.k === k).vals[0];
    check("the kind: the shift in µm the shift in cells times the cell, its error likewise", Math.abs(col("dx") - 0.037) < 1e-9 && Math.abs(col("dy") + 0.123) < 1e-9 && Math.abs(col("sdx") - col("ssx") * 0.1) < 1e-15, JSON.stringify([col("dx"), col("dy")]));
    const r2 = run(mk(A, 1), mk(B, 1.5), {}), dx2 = r2.tables[0].cols.find((c) => c.k === "dx").vals[0];
    check("grids starting half a µm apart: the shift in µm counts the offset, said", Math.abs(dx2 - 0.537) < 1e-9 && r2.notes.some((n) => /start at different places/.test(n)), dx2);
    const bad = mk(B, 1); bad.mat.xs = bad.mat.xs.map((v, i) => v + (i === 7 ? 0.03 : 0));
    check("uneven X refused in words", /not evenly spaced/.test(run(mk(A, 1), bad, {}).fail || ""));
    const st = mk(B, 1); st.mat.xs = st.mat.xs.map((v) => v * 1.01);
    check("cells of another size refused in words", /not the same size, so they are not scans of one grid/.test(run(mk(A, 1), st, {}).fail || ""));
    check("matrices of different sizes refused", /not the same size/.test(regShift(img([0, 0]), img([0, 0], 0, null, 40, 36)).fail || ""));
    check("a flat matrix refused", /same value everywhere/.test(regShift({ nx: 8, ny: 8, z: Array(64).fill(3) }, { nx: 8, ny: 8, z: Array(64).fill(5) }).fail || ""));
    check("a rate's shot noise without the pixel time refused", /pixel time/.test(shiftFit(img([0, 0]), img([1, 0]), { noise: "rate" }).fail || "")); } }
}

if (want("Reading a scan (IMAGE_SPEC I.8): the Reader's top, the X–Y lines' profiles")) { console.log("Reading a scan (IMAGE_SPEC I.8): the Reader's top, the X–Y lines' profiles");
{ const matClimb = get("matClimb"), matCut = get("matCut");
  // two hills on 9 × 7 cells, X descending, Y rising; a cell empty between them
  const nx = 9, ny = 7, X = grid(nx, 8, -1), Y = grid(ny, 0, 0.5), z = [];
  for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) z.push(100 * Math.exp(-((c - 2) ** 2 + (r - 2) ** 2) / 4) + 60 * Math.exp(-((c - 6) ** 2 + (r - 4) ** 2) / 3));
  z[3 * nx + 4] = null; const m = { nx, ny, x: { v: X }, y: { v: Y }, z };
  const a = matClimb(m, 0, 0), b = matClimb(m, 6, 8), e = matClimb(m, 3, 4), t = matClimb(m, 2, 2);
  check("from a corner, the climb ends on the first hill's top", a && a.r === 2 && a.c === 2 && a.steps === 2, JSON.stringify(a));
  check("from the far corner, on the second hill's top", b && b.r === 4 && b.c === 6, JSON.stringify(b));
  check("from the empty cell, onto a hill", e && e.v != null && (e.r === 2 && e.c === 2 || e.r === 4 && e.c === 6), JSON.stringify(e));
  check("a top stays where it is (no step)", t && t.steps === 0 && t.r === 2 && t.c === 2, JSON.stringify(t));
  let ok = true; for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) { const q = matClimb(m, r, c); if (!q) { ok = false; continue; }
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const i = q.r + di, j = q.c + dj; if (i < 0 || j < 0 || i >= ny || j >= nx || (!di && !dj)) continue; const w = z[i * nx + j]; if (w != null && w > q.v) ok = false; } }
  check("from every cell the climb ends where no neighbour is brighter", ok);
  const flat = matClimb({ nx: 3, ny: 3, z: Array(9).fill(5) }, 1, 1), none = matClimb({ nx: 2, ny: 2, z: [null, null, null, null] }, 0, 1);
  check("a flat matrix: no step; every cell empty: stays, its value none", flat.steps === 0 && none.steps === 0 && none.v === null && none.r === 0 && none.c === 1);
  check("a cell outside the matrix: none", matClimb(m, 7, 0) === null && matClimb(m, 0, -1) === null);
  // with k = 1 a cell's height is the mean of the 3 × 3 about it: the climb ends where no neighbour's mean is higher
  const mean = (r, c) => { let s = 0, n = 0; for (let a = Math.max(0, r - 1); a <= Math.min(ny - 1, r + 1); a++) for (let b = Math.max(0, c - 1); b <= Math.min(nx - 1, c + 1); b++) { const w = z[a * nx + b]; if (w != null) { s += w; n++; } } return n ? s / n : -Infinity; };
  let ok1 = true; for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) { const q = matClimb(m, r, c, { k: 1 }); if (!q || Math.abs(q.h - mean(q.r, q.c)) > 1e-12) { ok1 = false; continue; }
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const i = q.r + di, j = q.c + dj; if (i < 0 || j < 0 || i >= ny || j >= nx || (!di && !dj)) continue; if (mean(i, j) > q.h) ok1 = false; } }
  check("with the 3 × 3 mean: from every cell the climb ends where no neighbour's mean is higher, its height that mean", ok1);
  // a dim spot in shot noise (40 counts at its top over 20 of background), climbed from three cells off its centre on the diagonal:
  // over the 3 × 3 mean the climb ends within a cell of the centre nearly always, over single cells a bright pixel of noise stops it
  { const X2 = grid(21, 0, 0.1), Y2 = grid(21, 0, 0.1), rnd = mul(808), t = 0.01; let k1 = 0, k0 = 0;
    for (let n = 0; n < 200; n++) { const zz = scan(X2, Y2, 2000, [{ x: 1.0, y: 1.0, A: 2000, w: 0.4 }], t, rnd), M = { nx: 21, ny: 21, x: { v: X2 }, y: { v: Y2 }, z: zz };
      const a = matClimb(M, 13, 13, { k: 1 }), b = matClimb(M, 13, 13); if (Math.max(Math.abs(a.r - 10), Math.abs(a.c - 10)) <= 1) k1++; if (Math.max(Math.abs(b.r - 10), Math.abs(b.c - 10)) <= 1) k0++; }
    check(`a dim spot in shot noise, climbed from three cells off: within a cell of its centre ${k1} times of 200 over the 3 × 3 mean, ${k0} over single cells`, k1 >= 185 && k0 <= 120, `${k1} ${k0}`); }
  const row = matCut(m, "row", 3), col = matCut(m, "col", 4);
  check("a row: its positions rising, the values with them (X ran down)", row.u.join() === grid(nx, 0, 1).join() && row.v[8 - 4] === null && row.v[8 - 2] === z[3 * nx + 2] && row.t[0] === 8, row.u.join());
  check("a column: Y rising as stored, the empty cell kept as none", col.u.join() === Y.join() && col.v[3] === null && col.v[0] === z[4], col.v.join());
  check("no such row or column: none", matCut(m, "row", 7) === null && matCut(m, "col", -1) === null); }
}

if (want("Edit › Selection (FIJI_SPEC F.6): random selections through random chains of its commands")) { console.log("Edit › Selection (FIJI_SPEC F.6): random selections through random chains of its commands");
{ const S = get("ijSelect"), Geom = get("ijGeom"), Region = get("ijRegion"), Ax = get("matAxis"), H = get("ijHull"), H2 = get("ijHull2"), R = mul(20261223), I = (a, b) => a + Math.floor(R() * (b - a + 1));
  const ops = ["circle", "ellipse", "rectfit", "hull", "spline", "interp", "inverse", "box", "enlarge", "band", "scale", "rotate", "translate", "toarea", "toline", "add", "cut", "specify"], made = {}, wrong = [], pick = a => a[I(0, a.length - 1)], t0 = Date.now(); let n = 0, words = 0;
  for (let k = 0; k < 4000; k++) { const nx = I(1, 40), ny = I(1, 40), dx = pick([0.1269841, 1, 0.25, 1e-7, 1e5]), dy = R() < 0.6 ? dx : dx * 0.7, sx = R() < 0.3 ? -1 : 1, sy = R() < 0.3 ? -1 : 1;
    const M = { nx, ny, x: nx > 1 ? { a: sx * 3 * dx, b: sx * 3 * dx + sx * dx * (nx - 1) } : { v: [3] }, y: ny > 1 ? { a: -2 * dy, b: -2 * dy + sy * dy * (ny - 1) } : { v: [2] }, z: Array.from({ length: nx * ny }, () => R() < 0.05 ? null : R() * 10) }, G = Geom(M.x, M.y, nx, ny); if (G.fail) continue;
    const X = Ax(M.x, nx), Y = Ax(M.y, ny), px = () => X[0] + (R() * 1.4 - 0.2) * ((X[nx - 1] - X[0]) || dx), py = () => Y[0] + (R() * 1.4 - 0.2) * ((Y[ny - 1] - Y[0]) || dy);
    const mk = () => { const q = I(0, 5); if (q < 2) return { kind: q ? "oval" : "rect", x0: pick(X), x1: pick(X), y0: pick(Y), y1: pick(Y) }; if (q === 2) return { kind: "line", x0: px(), y0: py(), x1: px(), y1: py() };
      return Object.assign({ kind: q === 3 ? "poly" : q === 4 ? "pline" : "point", pts: Array.from({ length: I(3, 9) }, () => R() < 0.1 ? [X[0], Y[0]] : [px(), py()]) }, q < 5 && R() < 0.4 ? { sub: "free" } : {}); };
    const cells = z => { const a = Region(G, X, Y, z), out = new Uint8Array(nx * ny); if (!a.fail) for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) if (!a.mask || a.mask[j * a.w + i]) out[(a.y0 + j) * nx + a.x0 + i] = 1; return out; };
    let r = mk(); for (let j = 0; j < 6; j++) { const op = pick(ops), o = { step: pick([0.5, 1, 3, 9]), smooth: R() < 0.5, adjust: R() < 0.5, n: I(-6, 8), sx: pick([0.01, 0.5, 1, 2.3]), sy: pick([0.3, 1, 4]), centred: R() < 0.5, angle: pick([0, 90, -45, 13.7, 720]), image: R() < 0.5, dx: I(-9, 9) / 2, dy: I(-9, 9) / 2, width: pick([0, 1, 2.5, 8]), b: mk(), x: I(-3, nx), y: I(-3, ny), w: R() * nx, h: R() * ny, oval: R() < 0.5 };
      let q; try { q = S(M, r, op, o); } catch (e) { wrong.push(op + " threw " + e.message); break; } n++;
      if (q.fail) { words++; if (!/[a-z] .*[.]$/.test(q.fail) || /NaN|undefined|null/.test(q.fail)) wrong.push(op + " says " + q.fail); continue; }
      const w = q.roi; made[op] = (made[op] || 0) + 1; if (!(w.pts ? w.pts.flat() : [w.x0, w.x1, w.y0, w.y1]).every(Number.isFinite)) { wrong.push(op + " not finite"); break; }
      if (["inverse", "add", "cut", "band"].includes(op)) { const a = cells(r), c = cells(w), b = op === "add" || op === "cut" ? cells(o.b) : null; if (c.some((v, i) => op === "inverse" ? v === a[i] : op === "band" ? v && a[i] : v !== (op === "add" ? a[i] | b[i] : a[i] & (b[i] ^ 1)))) wrong.push(op + " cells"); }
      r = w; } }
  check(`${n} commands, ${words} refused in words: none throws, every corner a number, an inverse, a band and what is added or cut the right cells`, !wrong.length && Object.keys(made).length === ops.length, wrong.slice(0, 5).join("; ") + " " + JSON.stringify(made));
  check("no slower than a thousand commands a second", n / (Date.now() - t0) > 1, `${n} in ${Date.now() - t0} ms`);
  let bad = 0; for (let k = 0; k < 3000; k++) { const m = I(3, 14), x = Array.from({ length: m }, () => I(0, 8)), y = Array.from({ length: m }, () => I(0, 8)), a = H(x, y), b = H2(x, y); if (JSON.stringify([a.xs, a.ys]) !== JSON.stringify([b.xs, b.ys])) bad++; }
  check("the hull by sorting is ImageJ's walk round 3000 random clouds, corner for corner", bad === 0, bad);
  const far = { nx: 30, ny: 20, x: { a: 0, b: 29 }, y: { a: 0, b: 19 }, z: Array(600).fill(1) }, huge = { kind: "poly", pts: [[-9e6, -9e6], [9e6, -9e6], [9e6, 9.7], [-9e6, 9.7]] }, inv = S(far, huge, "inverse", {});
  check("an outline far past the image still holds the cells it covers: its inverse is the rows it leaves", !inv.fail && inv.roi.kind === "rect" && Math.min(inv.roi.y0, inv.roi.y1) === 10 && Math.max(inv.roi.y0, inv.roi.y1) === 19, JSON.stringify(inv)); }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
