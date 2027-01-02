/* One fit for many columns (LOOP_SPEC 9, FL.1). A person fits two lines in the first of nine spectra, then every column by it. The lines
   have moved by many widths, the light is three times more or less, and in one spectrum the second line is not there. Each is begun at
   several places and the best kept, so every one comes out right, the lines under their own names; the one without a line says so.
   Usage: node tools/flows/fitmany.mjs [kurve.html] */
import { start, read, W, menu, openProjectFile, dropFiles, FIX } from "./lib.mjs";

const { check, page, done } = await start();
const J = JSON.stringify, near = (a, b, d) => Math.abs(a - b) <= d, rand = k => { const r = () => (k = (k * 16807) % 2147483647) / 2147483647; return () => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); };
// Two Lorentzian lines on a slope, both 6 wide; [light, place of the first, distance to the second, share of the second].
const TRUTH = [[1, 640, 14, 0.6], [0.4, 652, 13, 0.9], [2.5, 628, 15, 0.3], [1.2, 671, 16, 0.5], [0.8, 617, 12, 1.1], [1.9, 660, 15, 0.7], [0.5, 690, 14, 0.4], [1.1, 645, 14, 0], [1.4, 606, 17, 0.8]];
const L = (x, c, h, w) => h / (1 + 4 * ((x - c) / w) ** 2), value = (x, [I, c, d, s]) => 200 + 0.5 * (x - 580) + 4000 * I * (L(x, c, 1, 6) + L(x, c + d, s, 6));
const FILE = (() => { const g = rand(21), rows = ["Wavelength (nm)," + TRUTH.map((_, k) => `Sample ${k + 1} (counts)`).join()]; for (let x = 580; x <= 730; x += 0.5) rows.push([x, ...TRUTH.map(t => { const v = value(x, t); return Math.round(v + Math.sqrt(v) * g()); })].join()); return ["nine_samples.csv", rows.join("\n")]; })();

await page("Every column fitted by the first one's fit, wherever its lines have gone", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await dropFiles(p, p.locator("#ws"), [FILE]); await W(p, 700); await p.locator("#toast button:visible, #sbMsg button:visible", { hasText: /^Plot/ }).first().click(); await W(p, 1200);
  await menu(p, "analyze", "Peak fit…"); await W(p, 700); await p.locator("#pane-fit #fwCol").selectOption({ label: "Sample 1" }); await W(p, 500); await p.locator("#ptype").count() && 0; await p.locator("#pfUse").click(); await W(p, 700);
  await p.locator("#ptype").selectOption({ label: "Lorentzian" }); await W(p, 400); await p.locator("#doPeakFit").click(); await W(p, 1000);
  const one = await read(p, () => ({ n: P().fit && P().fit.spec && P().fit.spec.peaks.length, p: P().fit && P().fit.params, m: P().fit && compileModel(P().fit.spec, P().fit.x0).offsets })); check("the first sample: two lines fitted", one.n === 2 && near(one.p[one.m[0]], 640, 0.2) && near(one.p[one.m[1]], 654, 0.3), J(one));
  await menu(p, "analyze", "Fit tools", "Fit all columns…"); await W(p, 500); check("each is begun at several places, unless one chooses otherwise", (await p.locator("#bfSeed option:checked").innerText()) === "Several places, best kept"); const n = (await p.locator("#formOk").innerText()).match(/\d+/); check("the nine columns of the same X", n && n[0] === "9", String(n));
  await p.locator("#formOk").click(); for (let k = 0; k < 60 && !(await read(p, () => !S.batchRun && !!P().batch)); k++) await W(p, 250); await W(p, 500);
  const R = await read(p, () => P().batch.rows.map(r => { const f = r.fit, o = f && compileModel(f.spec, f.x0).offsets; return f ? { n: colById(r.col).name, c: o.map(i => f.params[i]), e: o.map(i => f.errors[i]), A: o.map(i => f.params[i + 1]), w2: o.map(i => f.params[i + 2]), st: f.start, ok: f.stats.converged, w: fitWarnings(f).map(q => q.kind), b: fitWarnings(f).map(q => q.brief) } : { n: colById(r.col).name, fail: r.fail }; }));
  R.sort((a, b) => a.n.localeCompare(b.n)); const bad = []; TRUTH.forEach(([, c, d, s], k) => { const r = R[k]; if (r.fail || !r.ok || !near(r.c[0], c, 5 * r.e[0]) || s && !near(r.c[1], c + d, 5 * r.e[1])) bad.push([r, c, c + d]); }); check("every sample's lines where they are, the first one first", R.length === 9 && !bad.length, J(bad));
  const gone = R[7]; check("the sample without its second line says so", gone.w.some(k => /zero|unusable|bound|unlike/.test(k)), J(gone)); check("…and only that one", R.filter((r, k) => k !== 7 && r.w.some(q => /zero|unusable|bound|other|conv|unlike/.test(q))).length === 0, J(R.map(r => r.w)));
  check("the table lists all nine", await p.locator("#w-batch tbody tr").count() >= 9, String(await p.locator("#w-batch tbody tr").count()));
  await p.keyboard.press("Control+z"); await W(p, 600); check("one Ctrl+Z takes all nine back", await read(p, () => !P().batch || !P().batch.rows || !P().batch.rows.length));
});
done();
