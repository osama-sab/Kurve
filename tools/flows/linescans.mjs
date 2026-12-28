/* A line scan taken out of a scan and analysed as a graph (IMAGE_SPEC I.8; the user on 27.12: "make sure that I can take out the line scan
   graph to analyse the data as a graph in kurve itself"). A person puts the X–Y lines on an emitter of qudi's NV scan, takes the row out by the
   button beside its graph, fits the emitter there with the counts' own noise and finds the peaks along the row; takes both lines out by K and back in
   one step; the scan typed over leaves the copies alone; the same from the scan's map and by a right-click; the objective test's lines and a line
   drawn with K fitted the same way; a phone. Every number against the scan as the file has it and the emitters as they were made.
   Usage: node tools/flows/linescans.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, ctxItem, reveal, mxMb, here } from "./lib.mjs";

const Q = join(here, "..", "ref", "qudi"), NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(Q, "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const T = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth, E = T.reduce((a, b) => b.A > a.A ? b : a);
const { check, page, done, ready } = await start();
const J = JSON.stringify, num = t => parseFloat(String(t).replace(/−/g, "-").replace(/[^\d.eE+-].*$/, ""));
const win = p => p.locator(".win.mxwin:visible").last(), rd = p => p.locator(".mxrd:visible"), said = p => p.locator("#toast:visible, #sbMsg:visible").allInnerTexts().then(a => a.join(" "));
const typeIn = async (p, box, sel, v) => { const f = box.locator(sel); await f.click(); await f.fill(String(v)); await f.press("Enter"); await W(p, 350); };
// The last n graphs: what each draws, its axes, and the sheet its columns are on.
const outs = (p, n) => read(p, n => P().graphs.slice(-n).map(g => { const c = colById(g.cols[0]), all = P().cols.filter(q => q.sheet === c.sheet), i = all.indexOf(c), x = all.slice(0, i).reverse().find(q => q.role === "x"), e = all.find(q => q.role === "e" && q.of === c.id); return { g: g.name, n: g.cols.length, name: c.name, unit: c.unit, comm: c.comm, v: c.data, x: x.data, xn: x.name, xu: x.unit, e: e ? e.data : null, xt: g.plot.ax.x.title, yt: g.plot.ax.y.title, type: g.plot.series[c.id].type, sheet: sheetList().find(s => s.id === c.sheet).name }; }), n);
// The scan as it is in the project: its positions rising, a row or a column of it.
const mat = async p => { const s = await read(p, () => { const s = matBooks()[0].sheets[0]; return { x: s.x, y: s.y, nx: s.nx, ny: s.ny, z: s.z }; }), ax = (a, n) => a.v ? a.v : Array.from({ length: n }, (_, i) => a.a + (a.b - a.a) * i / (n - 1)); return { X: ax(s.x, s.nx), Y: ax(s.y, s.ny), nx: s.nx, z: s.z }; };
const same = (a, b, r = 1e-12) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= r * Math.max(1, Math.abs(b[i])));
const fit = p => p.locator("#pane-fit");
const at = (p, x, y) => read(p, ([x, y]) => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), r = b.getBoundingClientRect(), g = b._g, e = g.e; return [r.left + g.tx + (x - e.x0) / (e.x1 - e.x0) * g.nx * g.mx, r.top + g.ty + (e.y1 - y) / (e.y1 - e.y0) * g.ny * g.my]; }, [x, y]);
// Analyze › Curve fit… on what the graph in front shows, a Gaussian over a range, weighted by the errors.
async function gaussian(p, x0, x1) { await menu(p, "analyze", "Curve fit…"); await W(p, 700);
  await fit(p).locator("#model").click(); await W(p, 300); await p.locator(".fpick.mpick input").first().fill("gaussian"); await W(p, 300); await p.keyboard.press("Enter"); await W(p, 500);
  await fit(p).locator("#fwX0").fill(String(x0)); await fit(p).locator("#fwX1").fill(String(x1)); await fit(p).locator("#fwX1").press("Enter"); await W(p, 500);
  const w = await reveal(fit(p).locator("#wt")); await w.selectOption("yerr"); await W(p, 400); await fit(p).locator("#doFit").click(); await W(p, 1200);
  return read(p, () => { const f = P().fit; return f ? { c: f.params[2], s: f.params[3], w: f.weight || f.weighted, on: colById(f.onCol).name } : null; }); }
const FW = 2 * Math.sqrt(2 * Math.log(2));

await page("The X–Y lines on an emitter: the row taken out, fitted and searched for peaks as any curve", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await win(p).waitFor(); const M = await mat(p);
  await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 300); await typeIn(p, rd(p), '[data-srl="x"]', E.x.toFixed(3)); await typeIn(p, rd(p), '[data-srl="y"]', E.y.toFixed(3));
  check("each line's graph has its own Plot it beside it", await rd(p).locator("[data-srplot]").count() === 2 && await rd(p).locator('[data-srplot="h"]').innerText() === "Plot it" && await rd(p).locator("[data-srplot]").first().isEnabled());
  const seen = await rd(p).locator('[data-srv="pht"]').innerText(), n0 = await read(p, () => P().graphs.length); await rd(p).locator('[data-srplot="h"]').click(); await W(p, 1300);
  const [o] = await outs(p, 1), r = M.Y.reduce((b, y, i) => Math.abs(y - E.y) < Math.abs(M.Y[b] - E.y) ? i : b, 0), row = M.z.slice(r * M.nx, (r + 1) * M.nx);
  check("Plot it: that line alone on a graph of its own, its axes titled as the scan's", await read(p, () => P().graphs.length) === n0 + 1 && o.n === 1 && o.xt === "x position (µm)" && o.yt === "Dev1Ctr0 (c/s)" && o.unit === "c/s" && o.xn === "x position" && o.xu === "µm", J([seen, o.name, o.xt, o.yt]));
  check("every value of the row the line lies on, at its position", same(o.v, row, 0) && same(o.x, M.X), J([o.v.length, o.x[0], M.X[0]]));
  check("named by where the line was, and its comment says it does not follow the scan", o.name === `Line at y position ${seen.match(/y position (\S+ µm)/)[1]}` && /does not follow the scan/.test(o.comm), J([o.name, seen, o.comm]));
  check("with the counts' shot noise, a cell's 0.01 s from the file", o.e && o.e.every((e, i) => Math.abs(e - Math.sqrt(Math.max(row[i] * 0.01, 1)) / 0.01) < 1e-9 * e), J(o.e && o.e.slice(0, 4)));
  check("the status bar works on it, and says so", /^Working on Line at y position/.test(await p.locator("#sbSubj").innerText()) && /is on the sheet .* and plotted: a copy that does not follow the scan/.test(await said(p)), await said(p));
  const F = await gaussian(p, (E.x - 0.7).toFixed(2), (E.x + 0.7).toFixed(2));
  check(`Curve fit, a Gaussian weighted by the noise: the emitter ${F && F.c.toFixed(4)} µm along x (made at ${E.x.toFixed(4)}), ${F && (F.s * FW).toFixed(3)} µm wide (made ${E.w1})`, F && /^Line at/.test(F.on) && Math.abs(F.c - E.x) < 0.03 && Math.abs(F.s * FW - E.w1) < 0.05, J(F));
  // its peaks: the emitters the row passes
  await menu(p, "analyze", "Find peaks…"); await W(p, 1200); const pk = await read(p, () => { const c = activeYCol(); return P().annos.filter(a => a.grp === "pk:" + c.id).map(a => a.x); });
  check("Find peaks…: the emitter among the row's peaks", pk.some(x => Math.abs(x - E.x) < 0.1), J(pk));
});

await page("Both lines by K, taken back in one step; the scan typed over; the scan's map; a right-click", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await win(p).waitFor(); const M = await mat(p);
  await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 300); await typeIn(p, rd(p), '[data-srl="x"]', E.x.toFixed(3)); await typeIn(p, rd(p), '[data-srl="y"]', E.y.toFixed(3));
  const c0 = await read(p, () => [P().graphs.length, sheetList().length]); await win(p).locator(".mximg").focus(); await p.keyboard.press("k"); await W(p, 1500);
  let [h, v] = await outs(p, 2); const near = (A, q) => A.reduce((b, y, i) => Math.abs(y - q) < Math.abs(A[b] - q) ? i : b, 0), r = near(M.Y, E.y), c = near(M.X, E.x), col = M.Y.map((_, i) => M.z[i * M.nx + c]);
  check("K: the row and the column, each on a graph of its own, together on one sheet", await read(p, () => P().graphs.length) === c0[0] + 2 && h.sheet === v.sheet && await read(p, () => sheetList().length) === c0[1] + 1, J([h.name, v.name, h.sheet, v.sheet]));
  check("…the column against its own positions, titled y", same(v.v, col, 0) && same(v.x, M.Y) && v.xt === "y position (µm)" && h.xt === "x position (µm)", J([v.name, v.xt, h.xt]));
  await p.keyboard.press("Control+z"); await W(p, 800); check("Ctrl+Z takes both back, with their sheet, in one step", J(await read(p, () => [P().graphs.length, sheetList().length])) === J(c0));
  await p.keyboard.press("Control+y"); await W(p, 800); [h, v] = await outs(p, 2); check("Ctrl+Y brings them again", same(h.v, M.z.slice(r * M.nx, (r + 1) * M.nx), 0) && same(v.v, col, 0));
  // the scan changes; what was taken out does not
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 500); await win(p).locator('[data-mxv="cells"]').click(); await W(p, 300); await p.keyboard.press("Control+Home"); await p.keyboard.type("77777"); await p.keyboard.press("Enter"); await W(p, 500);
  const [h2, v2] = await outs(p, 2); check("a cell of the scan typed over: the lines taken out keep what they were", J([h2.v, v2.v]) === J([h.v, v.v]) && await read(p, () => matBooks()[0].sheets[0].z.includes(77777))); await p.keyboard.press("Control+z"); await W(p, 500);
  await win(p).locator('[data-mxv="img"]').click(); await W(p, 400);
  // one line only
  await rd(p).locator('[data-srm="v"]').click(); await W(p, 300); check("the vertical line alone: one graph in the panel, one button", await rd(p).locator("[data-srplot]").count() === 1);
  const n1 = await read(p, () => P().graphs.length); await rd(p).locator('svg[data-srp="v"]').click({ button: "right" }); await W(p, 350); const items = await p.locator(".menu:visible [role^=menuitem]").allInnerTexts();
  check("a right-click on a line's graph: Plot it and Copy", items.length === 2 && /^Plot it/.test(items[0]) && /^Copy/.test(items[1]), J(items)); await ctxItem(p, "Plot it"); await W(p, 1200);
  check("…and Plot it there takes the column out", await read(p, () => P().graphs.length) === n1 + 1 && same((await outs(p, 1))[0].v, col, 0));
  // the same from the scan drawn as a graph
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 500); await p.locator(".toolbar [data-mxplot]").click(); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Image$/ }).last().click(); await W(p, 1200);
  await p.click('#modeSeg button[data-mode="cross"]'); await W(p, 400); const card = p.locator("#rdCard"); await card.locator('[data-srm="both"]').click(); await W(p, 300); await typeIn(p, card, '[data-srl="x"]', E.x.toFixed(3)); await typeIn(p, card, '[data-srl="y"]', E.y.toFixed(3));
  const n2 = await read(p, () => P().graphs.length); await card.locator('[data-srplot="h"]').click(); await W(p, 1200); const [m] = await outs(p, 1);
  check("the scan's map: Plot it in the lines' card takes the same row out", await read(p, () => P().graphs.length) === n2 + 1 && same(m.v, h.v, 0) && m.name === h.name.replace(/ \(.*/, ""), J([m.name, h.name]));
  await p.reload(); await ready(p); await W(p, 1200); check("after a reload they are all there", await read(p, () => P().graphs.length) === n2 + 1);
});

await page("The objective test's lines and a line drawn: each taken out and fitted", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await win(p).waitFor();
  await p.locator(mxMb("confocal")).click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).last().click(); await W(p, 600); const ob = p.locator(".mxob:visible");
  await p.mouse.click(...await at(p, E.x, E.y)); await W(p, 800); const n0 = await read(p, () => P().graphs.length);
  await ob.locator(".obchart svg").first().click({ button: "right" }); await W(p, 350); await ctxItem(p, "Plot it"); await W(p, 1300);
  check("a right-click on the objective test's graph: Plot it takes the lines out", await read(p, () => P().graphs.length) === n0 + 1 && (await outs(p, 1))[0].name === "Along x");
  const F = await gaussian(p, -0.7, 0.7); check(`Curve fit on its line along x: ${F && (F.s * FW).toFixed(3)} µm wide (made ${E.w1})`, F && F.on === "Along x" && Math.abs(F.s * FW - E.w1) < 0.05, J(F));
  // a line drawn across the emitter, K, its profile fitted
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 500); await p.locator('#mxTools [data-mxt="line"]').click(); await W(p, 300);
  const a = await at(p, E.x - 0.8, E.y - 0.05), b = await at(p, E.x + 0.8, E.y + 0.05); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...b, { steps: 6 }); await p.mouse.up(); await W(p, 300); await win(p).locator(".mximg").focus(); await p.keyboard.press("k"); await W(p, 1500);
  check("a line drawn and K: its profile on a graph", await read(p, () => P().graphs.length) === n0 + 2 && /^Working on/.test(await p.locator("#sbSubj").innerText()), await p.locator("#sbSubj").innerText());
  await menu(p, "analyze", "Curve fit…"); await W(p, 700); await fit(p).locator("#model").click(); await W(p, 300); await p.locator(".fpick.mpick input").first().fill("gaussian"); await W(p, 300); await p.keyboard.press("Enter"); await W(p, 500); await fit(p).locator("#doFit").click(); await W(p, 1000);
  const G = await read(p, () => { const c = activeYCol(), f = P().fit; return f && f.onCol === c.id ? { c: f.params[2], s: f.params[3] } : null; }); check(`…and fitted there: ${G && (G.s * FW).toFixed(3)} µm wide`, G && Math.abs(G.s * FW - E.w1) < 0.06, J(G));
});

await page("On a phone: the row taken out", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await win(p).waitFor(); await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 500);
  const b = rd(p).locator('[data-srplot="h"]'); await b.scrollIntoViewIfNeeded(); const bx = await b.boundingBox(); check("Plot it is on the screen beside its graph", bx.x >= 0 && bx.x + bx.width <= 390, J(bx));
  const n0 = await read(p, () => P().graphs.length); await b.click(); await W(p, 1300); check("and takes the row out", await read(p, () => P().graphs.length) === n0 + 1);
}, { vw: { width: 390, height: 800 } });

await done();
