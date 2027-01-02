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

section("C.3 loops: enclosed area, and points along a curve", () => {
  const E = get("enclosed"), A = get("alongCurve"), K = get("anaRunKind"), T = get("xTurns"), R = get("mulberry32")(11), near = (a, b, e) => Math.abs(a - b) <= e;
  const t = k => Array.from({ length: k }, (_, i) => 2 * Math.PI * i / k);
  // a polygon of n points on an ellipse encloses n/2·a·b·sin(2π/n) exactly
  const el = (n, x0, y0) => [t(n).map(u => x0 + 3 * Math.cos(u)), t(n).map(u => y0 + 2 * Math.sin(u))], want = 250 * 6 * Math.sin(2 * Math.PI / 500);
  { const r = E(...el(500, 0, 0)).rows[0], q = E(...el(500, 1e6, -3e5)).rows[0], [x, y] = el(500, 0, 0), b = E(x.reverse(), y.reverse()).rows[0]; ok("an ellipse: the polygon's own area; moved a million away the same to 1e-10; the other way round its negative", near(r.area / want, 1, 1e-14) && near(q.area / want, 1, 1e-10) && near(b.area / want, -1, 1e-14), [r.area / want - 1, q.area / want - 1]);
    ok("where it passes Y = 0 and X = 0, each way", near(r.xy0[0], 3, 1e-3) && near(r.xy0[1], -3, 1e-3) && near(r.yx0[0], -2, 1e-3) && near(r.yx0[1], 2, 1e-3), [r.xy0, r.yx0]); }
  // random loops: k cycles, started anywhere, either way, with jitter in X and noise in Y
  const sweep = (pts, n, jit, noise) => { const X = [], Y = [], g = () => R() - 0.5; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], m = Math.max(3, Math.round(n * Math.abs(b - a))); for (let i = k ? 1 : 0; i <= m; i++) { const h = a + (b - a) * i / m, s = Math.sign(b - a); X.push(h + jit * g()); Y.push(Math.tanh((h - s * 0.25) * 9) + noise * g()); } } return [X, Y]; };
  let bad = 0, worst = 0, who = ""; for (let q = 0; q < 400; q++) { const k = 1 + Math.floor(R() * 5), up = R() < 0.5 ? 1 : -1, st = R() < 0.4 ? up * -1 : R() * 0.8 - 0.4, atEnd = Math.abs(st) === 1, pts = [st]; for (let j = 0; j < k; j++) pts.push(up, -up); if (!atEnd) pts.push(st); const jit = R() < 0.5 ? 0 : 0.012, [X, Y] = sweep(pts, 60 + R() * 200, jit, jit ? 0.02 : 0), n = atEnd ? k - 1 + 1 : k;
    const r = E(X, Y); const got = r.fail ? 0 : r.rows.length, lose = r.fail ? 1 : (r.before + r.after) / X.length; r.rows && r.rows.forEach(c => { worst = Math.max(worst, Math.abs(c.area - 1) ); }); if (got !== (atEnd ? k - 0.5 | 0 || 1 : n) && got !== n && got !== n - 1 || lose > 1 / k + 0.01) { bad++; who = who || JSON.stringify({ pts, got, n, lose, how: r.how }); } }
  ok(`400 random sweeps of 1 to 5 cycles, half with jitter: every cycle found, each area its 1 to ${worst.toFixed(3)}`, !bad && worst < 0.04, [bad, who]);
  ok("jitter makes no turns", T(Array.from({ length: 2000 }, (_, i) => i / 2000 + 0.01 * (R() - 0.5))).length === 0); ok("turns where it turns", T(sweep([0, 1, -1, 1], 50, 0, 0)[0]).map(q => q.d).join() === "1,-1");
  // lobes
  { const X = t(3000).map(Math.cos), Y = t(3000).map(u => Math.sin(3 * u)), r = E(X, Y).rows[0]; ok("a curve of three lobes: their areas add up to the whole, each with its sign", r.lobes === 3 && near(r.pos + r.neg, r.area, 1e-12), r); }
  { const n = 60000, t0 = performance.now(), [X, Y] = sweep([0, 1, -1, 1, -1, 1, -1, 0], n / 12, 0.0005, 0.01), r = E(X, Y); const ms = performance.now() - t0; ok(`${X.length} noisy points in ${ms.toFixed(0)} ms`, !r.fail && r.rows.length === 3 && ms < 6000, [r.fail, r.rows && r.rows.length]); }
  // the kind
  const Q = (x, y, e) => ({ id: "q", name: "M", unit: "emu", xn: "Field", xu: "Oe", pts: { x, y, e: e || x.map(() => null), rows: x.map((_, i) => i) } });
  { const [X, Y] = sweep([0, 1, -1, 1], 100, 0, 0), y = Y.map((v, i) => i < 100 ? Math.tanh(3 * X[i]) : v), r = K("encl", [Q(X, y)], {}), c = k => r.tables[0].cols.find(q => q.k === k); ok("magnetised from zero: the first branch left out and said, the area in emu·Oe", r.tables[0].cols[0].vals.length === 1 && /first 100 points belong to no whole cycle/.test(r.notes.join()) && c("area").unit === "emu·Oe" && near(c("area").vals[0], 1, 0.01) && !c("err"), r.notes); ok("the coercive fields", near(c("xu0").vals[0], 0.25, 1e-3) && near(c("xd0").vals[0], -0.25, 1e-3)); }
  ok("a curve that runs one way is refused in words", /runs one way/.test(K("encl", [Q([1, 2, 3, 4], [1, 4, 9, 16])], {}).fail)); ok("two points too", /three points/.test(K("encl", [Q([1, 2], [1, 4])], {}).fail));
  ok("Definite integral says so of a loop", /goes out and back/.test(K("integ", [Q(...sweep([1, -1, 1], 20, 0, 0))], {}).notes.join()));
  // along
  { const x = t(9).concat([2 * Math.PI]).map(Math.cos), y = t(9).concat([2 * Math.PI]).map(Math.sin), r = K("interp", [Q(x, y)], { grid: "along", method: "notaknot", n: 200 }), X = r.tables[0].cols[0].vals, Y = r.tables[0].cols[1].vals; ok("ten points of a circle read along it by a spline: within 1 % of the circle all round, which no function of X is", X.length === 200 && X.every((v, i) => near(Math.hypot(v, Y[i]), 1, 0.01)) && near(X[199], x[9], 1e-12)); }
  { const [X, Y] = sweep([0, 1, -1, 1, -1, 1], 100, 0, 0), r = K("interp", [Q(X, Y)], { grid: "along", method: "linear", n: 50, each: true }), c = r.tables[0].cols; ok("each cycle on its own: two cycles in columns of their own, alike row by row", c.length === 6 && c[3].name === "Field, cycle 2" && c[0].vals.every((v, i) => near(v, c[3].vals[i], 1e-9)) && c[1].vals.every((v, i) => near(v, c[4].vals[i], 1e-9)), c.map(q => q.name)); }
  { const r = A([0, 3, 3], [0, 0, 1], 9, { method: "linear" }); ok("straight lines by length: evenly spaced, X and Y each over its range", r.x.map(v => +v.toFixed(9)).join() === "0,0.75,1.5,2.25,3,3,3,3,3", r.x); } ok("points all in one place are refused", /one place/.test(A([1, 1], [2, 2], 5, {}).fail));
});

section("C.5 rows as curves", () => {
  const W = get("rowsWide"), K = get("anaRunKind"), A = get("analyzeFile"), N = get("nameNum"), R = get("nameRest"); const wl = Array.from({ length: 60 }, (_, i) => 400 + 5 * i), T = [0, 10, 20, 30, 40, 50, 80, 120], v = (t, w) => +(Math.exp(-(((w - 520) / 30) ** 2)) * Math.exp(-t / 50) + 1e-4 * t).toFixed(5);
  const body = T.map(t => [t].concat(wl.map(w => v(t, w))).join(",")).join("\n"), of = (txt) => { const r = A(txt, { fname: "a.csv" }); return W(r.cols, r.headerRow || []); }, is = (nm, g, w) => ok(nm, JSON.stringify(g) === JSON.stringify(w), g);
  is("a first line of wavelengths with an empty corner: the columns' names", of("," + wl.join(",") + "\n" + body), { key: true, x: "names" }); is("names with their unit", of("Time (s)," + wl.map(w => w + " nm").join(",") + "\n" + body), { key: true, x: "names" });
  is("a corner that says what the rows are: the first row", of("Time (s)," + wl.join(",") + "\n" + body), { key: true, x: "row" }); is("a corner of 0", of("0," + wl.join(",") + "\n" + body), { key: true, x: "row" }); is("no column of names", of(wl.join(",") + "\n" + T.map(t => wl.map(w => v(t, w)).join(",")).join("\n")), { key: false, x: "row" });
  is("wells down the side", of("Well," + wl.join(",") + "\n" + ["A1", "A2", "B1", "B2"].map((n, i) => n + "," + wl.map(w => v(i * 9, w)).join(",")).join("\n")), { key: true, x: "row" });
  is("repeats numbered run 1 to run 9 are columns", of("x," + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => "run " + k).join(",") + "\n" + T.map(t => [t].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => Math.sin(t + k).toFixed(3))).join(",")).join("\n")), null); is("a table whose every row rises", of("a,b,c,d,e,f,g,h,i,j\n" + T.map(t => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => t + k * k).join(",")).join("\n")), null); is("three columns", of("x,y,z\n1,2,3\n2,3,4\n3,4,9"), null);
  ok("numbers in names: 400 nm, A400, 1.5 (eV), 2,5, −3", N("400 nm") === 400 && N("A400") === 400 && N("1.5 (eV)") === 1.5 && R("1.5 (eV)") === "eV" && N("2,5") === 2.5 && N("-3") === -3 && N("Blank") === null, [N("400 nm"), R("1.5 (eV)"), N("2,5")]);
  const ins = (names, rows, extra) => names.map((n, j) => Object.assign({ id: "c" + j, name: n, unit: "", role: "y", sheet: "s", cells: rows.map(r => r[j] === undefined ? null : r[j]), rows: rows.map((_, i) => i) }, extra && extra[j]));
  const rows = T.map(t => [t].concat(wl.map(w => v(t, w)))), I = ins(["Time"].concat(wl.map(w => w + " nm")), rows, { 0: { unit: "s" } });
  { const r = K("rows", I, { key: "c0", x: "names", yu: "AU" }), c = r.tables[0].cols; ok("each row a curve, named by its time, every value where it belongs", c.length === 9 && c[0].unit === "nm" && c[0].vals.join() === wl.join() && c[3].name === "20 s" && c[3].vals.every((q, j) => q === v(20, wl[j])) && c[3].unit === "AU" && c[3].meta.Time === "20 s", c[3]); }
  { const r = K("rows", ins([""].concat(wl.map(() => "")), [["Time (min)"].concat(wl)].concat(rows)), { key: "c0", x: "row", row: 1, xu: "nm" }), c = r.tables[0].cols; ok("X from the first row, which is no curve itself, its corner naming the key", c.length === 9 && c[0].vals[59] === 695 && c[1].name === "0 min" && c[8].meta.Time === "120 min", c.slice(0, 2)); }
  { const r = K("rows", I, { key: "c0", x: "n", from: 2, to: 7, every: 2 }), c = r.tables[0].cols; ok("counted X, rows 2 to 7, every second", c.slice(1).map(q => q.name).join() === "10 s,30 s,50 s" && c[0].vals[0] === 1, c.map(q => q.name)); }
  { const q = rows.map(r => r.slice()); q[2] = q[2].map((z, j) => j ? null : z); q[1][5] = null; const r = K("rows", ins(["Time"].concat(wl.map((w, j) => j === 3 ? "Blank" : String(w))), q), { key: "c0", x: "names" }), c = r.tables[0].cols; ok("an empty cell stays empty, an empty row and a column with no X are left out and said", c.length === 8 && c[0].vals.length === 59 && c[2].vals.filter(z => z === null).length === 1 && /1 column has no X/.test(r.notes.join()) && /1 row has no numbers/.test(r.notes.join()), r.notes); }
  for (const [nm, i, p, re] of [["names that are no numbers", ins(["a", "b", "c"], [[1, 2, 3]]), { x: "names" }, /not numbers/], ["a row that is not there", I, { key: "c0", x: "row", row: 99 }, /no row 99/], ["rows with nothing in them", ins(["1", "2"], [[null, null]]), { x: "names" }, /hold no numbers/], ["too many", ins(["1", "2"], Array.from({ length: 5000 }, () => [1, 2])), { x: "names" }, /every 3rd row/]]) { const r = K("rows", i, p); ok(`${nm}: “${r.fail}”`, re.test(r.fail || ""), r.fail); }
});

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
