/* What COVERAGE_SPEC adds, its pure parts (ux/spec/COVERAGE_SPEC.md): closed forms, properties and refusals. The pure blocks cut out of
   kurve.html as tools/ref/run.mjs does. What is compared with SciPy, NumPy, shapely and matplotlib is in tools/ref-test.mjs.

   Usage: node tools/cover-test.mjs [kurve.html]; ONLY=C.2 runs one section. */
import { loadKurve } from "./ref/run.mjs";

const get = loadKurve(process.argv[2] && !process.argv[2].startsWith("-") ? process.argv[2] : undefined), ONLY = process.env.ONLY || "";
let pass = 0, fail = 0;
const ok = (msg, c, extra) => { if (c) { pass++; console.log(`  ok   ${msg}`); } else { fail++; console.log(`  FAIL ${msg}${extra !== undefined ? ": " + (typeof extra === "string" ? extra : JSON.stringify(extra)) : ""}`); } };
const section = (t, f) => { if (ONLY && !t.startsWith(ONLY)) return; console.log(t); f(); };
const maxOf = a => a.reduce((m, v) => Math.max(m, v), -Infinity), sum = a => a.reduce((s, v) => s + v, 0);

section("C.2 a formula's curve, and made-up data", () => {
  const C = get("funcCurve"), Z = get("funcSurf"), N = get("addNoise"), K = get("anaRunKind"), M = get("MODELS");
  // the formula, at each point
  const A = C({ mode: "y", src: "u = (x - xc)/w\ny = A*exp(-u^2/2) + y0", pv: { xc: 5, w: 0.3, A: 2.5, y0: 0.1 }, a: 0, b: 10 });
  ok("y of x with a named value on a line above: the formula at every point, to the last digits", A.x[0] === 0 && A.x[A.x.length - 1] === 10 && A.x.every((x, i) => Math.abs(A.y[i] - (2.5 * Math.exp(-(((x - 5) / 0.3) ** 2) / 2) + 0.1)) < 1e-15 * 3));
  ok("its parameters in the order they are written", A.F.params.join() === "xc,w,A,y0", A.F.params);
  // sampling
  const dev = (r, f) => { const h = maxOf(r.y) + maxOf(r.y.map(v => -v)); let w = 0; for (let i = 0; i + 1 < r.x.length; i++) for (const s of [0.25, 0.5, 0.75]) { const x = r.x[i] + s * (r.x[i + 1] - r.x[i]); w = Math.max(w, Math.abs(f(x) - (r.y[i] + s * (r.y[i + 1] - r.y[i]))) / h); } return w; };
  for (const [src, a, b, f] of [["sin(40*x)", 0, 20, x => Math.sin(40 * x)], ["1/(1 + ((x-3)/0.01)^2)", 0, 10, x => 1 / (1 + ((x - 3) / 0.01) ** 2)], ["exp(-x/0.02)", 0, 10, x => Math.exp(-x / 0.02)]]) { const r = C({ mode: "y", src, a, b }); ok(`${src}: ${r.x.length} points, straight lines between them within a thousandth of its height`, !r.fail && dev(r, f) < 1.3e-3 && r.x.length <= 16001, dev(r, f)); }
  const L = C({ mode: "y", src: "x^-2", a: 1e-3, b: 1e3, log: true }); ok("evenly on a log scale: the ratio of neighbours is one number", L.x.slice(1).every((x, i) => Math.abs(x / L.x[i] - L.x[1] / L.x[0]) < 1e-12) && L.x[0] === 1e-3 && L.x[L.x.length - 1] === 1e3);
  ok("the points asked for, and no more", C({ mode: "y", src: "sin(40*x)", a: 0, b: 20, n: 37 }).x.length === 37); ok("a range typed from high to low is the same range", C({ mode: "y", src: "x", a: 4, b: 1 }).x[0] === 1);
  // a pole, a root of a negative
  const P = C({ mode: "y", src: "1/(x-5)", a: 0, b: 10 }); ok("a pole leaves one value out", P.y.filter(v => !Number.isFinite(v)).length === 1); const R = C({ mode: "y", src: "sqrt(x)", a: -1, b: 1 }); ok("where there is no number there is none", R.y.every((v, i) => R.x[i] < 0 ? Number.isNaN(v) : Math.abs(v - Math.sqrt(R.x[i])) < 1e-15));
  const out = K("func", [], { mode: "y", src: "1/(x-5)", a: 0, b: 10 }); ok("…an empty cell in its column", out.tables[0].cols[1].vals.filter(v => v === null).length === 1);
  // x and y of t, r of θ
  const E = C({ mode: "xy", sx: "a*cos(t) + x0", sy: "b*sin(t)", pv: { a: 3, x0: 1, b: 2 }, a: 0, b: 2 * Math.PI }); ok("x and y of t: an ellipse, its parameters together", E.F.params.join() === "a,x0,b" && E.x.every((x, i) => Math.abs(((x - 1) / 3) ** 2 + (E.y[i] / 2) ** 2 - 1) < 1e-14));
  for (const [tu, full, unit] of [["deg", 360, "°"], ["rad", 2 * Math.PI, "rad"], ["grad", 400, "gon"]]) { const r = C({ mode: "polar", src: "1 + cos(theta)", tu, a: 0, b: full }), t = K("func", [], { mode: "polar", src: "1 + cos(θ)", tu, a: 0, b: full }).tables[0].cols; ok(`r of θ, the graph in ${tu}: radians in the formula`, r.x.every((x, i) => Math.abs(r.y[i] - (1 + Math.cos(x / full * 2 * Math.PI))) < 1e-13) && t[0].unit === unit && t[1].vals.length === r.y.length, [t[0].unit]); }
  // models
  const G = C({ mode: "model", set: { model: "gauss" }, pv: { y0: 0, xc: 1, w: 2, A: 3 }, a: -5, b: 7 }); ok("a model with its parameters: the model's own values", !G.fail && G.x.every((x, i) => G.y[i] === M.gauss.f(x, M.gauss.params.map(n => ({ y0: 0, xc: 1, w: 2, A: 3 })[n]))), G.fail);
  const U = C({ mode: "model", set: { model: "u:1", fn: { name: "Mine", expr: "y = a*x^b" } }, pv: { a: 2, b: 3 }, a: 0, b: 2, n: 3 }); ok("a function of yours", U.y.join() === "0,2,16", U);
  // at a column's X
  const at = K("func", [{ id: "q", name: "Time", vals: [3, 1, 2], rows: [0, 1, 2] }], { mode: "y", src: "2*x", at: "q" }); ok("at the X of a column, in its order", at.tables[0].cols[1].vals.join() === "6,2,4" && /3 values of Time/.test(at.report.method), at.report && at.report.method); ok("the column gone: said", /gone/.test(K("func", [], { mode: "y", src: "2*x", at: "q" }).fail));
  // noise
  const n = 100000, flat = { mode: "y", src: "m", pv: { m: 50 }, a: 0, b: 1, n };
  const s = r => { const d = r.y.map(v => v - 50), m = sum(d) / n; return { m, sd: Math.sqrt(sum(d.map(v => (v - m) ** 2)) / (n - 1)) }; };
  { const r = s(C({ ...flat, noise: { kind: "norm", sd: 2, seed: 7 } })); ok("normal noise of SD 2 over 100 000 points: the mean within 4 standard errors, the SD too", Math.abs(r.m) < 4 * 2 / Math.sqrt(n) && Math.abs(r.sd - 2) < 4 * 2 / Math.sqrt(2 * n), r); }
  { const r = s(C({ ...flat, noise: { kind: "rel", sd: 4, seed: 7 } })); ok("4 % of a value of 50 is an SD of 2", Math.abs(r.sd - 2) < 4 * 2 / Math.sqrt(2 * n), r); }
  { const c = C({ ...flat, noise: { kind: "pois", seed: 3 } }), r = s(c); ok("counts: whole numbers, the mean 50 and the SD √50", c.y.every(Number.isInteger) && Math.abs(r.m) < 4 * Math.sqrt(50 / n) && Math.abs(r.sd - Math.sqrt(50)) < 4 * Math.sqrt(50) / Math.sqrt(2 * n) * 1.1, r); }
  { const a = { ...flat, n: 50, noise: { kind: "norm", sd: 1, seed: 5 } }, b = C(a), c = C(a), d = C({ ...a, noise: { kind: "norm", sd: 1, seed: 6 } }); ok("a seed gives the same noise again, another seed another, and what it was without is kept", b.y.join() === c.y.join() && b.y.join() !== d.y.join() && b.y0.every(v => v === 50)); }
  ok("counts of a curve below 0 are refused in words", /never below 0/.test(C({ mode: "y", src: "x", a: -1, b: 1, noise: { kind: "pois" } }).fail)); ok("an SD of −1 too", /SD of 0 or more/.test(C({ ...flat, noise: { kind: "norm", sd: -1 } }).fail));
  // a fit to noise-free made-up data gives the parameters back
  const F = get("fitByDesc"); let worst = 0, who = ""; for (const k of ["linear", "poly3", "expdec", "gauss", "lorentz", "voigt", "boltz", "hill", "mm", "sine", "power"]) { const m = M[k], X0 = m.sketch.x, P0 = m.sketch.p, pv = {}; m.params.forEach((q, i) => { pv[q] = P0[i]; }); const lo = m.xpos ? Math.max(X0[0], (X0[1] - X0[0]) / 100) : X0[0]; const r = C({ mode: "model", set: { model: k }, pv, a: lo, b: X0[1], n: 101 });
    if (r.fail) { worst = Infinity; who = k + ": " + r.fail; continue; } const q = F({ model: k }, r.x, r.y, null, "none"); const e = q.fail ? Infinity : maxOf(P0.map((v, i) => Math.abs(q.res.params[i] - v) / Math.max(Math.abs(v), 1e-3))); if (e > worst) { worst = e; who = k; } }
  ok(`eleven models made without noise and fitted from their own guess: every parameter back to 1e-9 (${who} ${worst.toExponential(1)})`, worst < 1e-9, who);
  // z of x and y
  const S = Z({ src: "a*x + y^2", pv: { a: 2 }, a: 0, b: 1, c: -1, d: 1, nx: 3, ny: 5 }); ok("z of x and y on a grid: the formula in every cell", S.m.nx === 3 && S.m.ny === 5 && S.m.z.every((v, i) => { const x = (i % 3) * 0.5, y = -1 + Math.floor(i / 3) * 0.5; return Math.abs(v - (2 * x + y * y)) < 1e-15; }), S.fail);
  const S2 = Z({ surf: "gauss2d", pv: { z0: 0, A: 1, xc: 0, yc: 0, wx: 1, wy: 2, theta: 0 }, a: -3, b: 3, c: -3, d: 3, nx: 61, ny: 61 }); ok("a surface of the library: its height at its centre", !S2.fail && Math.abs(maxOf(S2.m.z) - S2.m.z[30 * 61 + 30]) < 1e-12 && S2.m.z[30 * 61 + 30] > 0, S2.fail);
  // refusals
  const no = (p, re, nm) => { const r = C(p); ok(`${nm}: “${r.fail}”`, re.test(r.fail || ""), r.fail || "accepted"); };
  no({ mode: "y", src: "", a: 0, b: 1 }, /Write a formula/, "nothing typed"); no({ mode: "y", src: "a*x", a: 0, b: 1 }, /Give a a value/, "a parameter without a value"); no({ mode: "y", src: "a*(x", a: 0, b: 1 }, /./, "a bracket missing"); no({ mode: "y", src: "x", a: 1, b: 1 }, /two different numbers/, "no range");
  no({ mode: "y", src: "x", a: 0, b: 1, log: true }, /above 0/, "a log scale from 0"); no({ mode: "xy", sx: "cos(x)", sy: "sin(t)", a: 0, b: 1 }, /written in t/, "x where t belongs"); no({ mode: "y", src: "sqrt(-1-x^2)", a: 0, b: 1 }, /no number/, "nowhere a number"); no({ mode: "y", src: "x", a: 0, b: 1, n: 1 }, /2 to 1 000 000/, "one point");
  { const r = C({ mode: "polar", src: "1 + cos(theta) + )", a: 0, b: 1 }), q = C({ mode: "y", src: "1 + cos(xxxxx) + )", a: 0, b: 1 }); ok("a mistake after θ is shown where it is", r.fail && r.col === q.col, [r.col, q.col]); }
});

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
