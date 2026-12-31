/* The light two scans share (FIJI_SPEC F.8d; the user's choice of 31.12: Coloc 2 for scans). A person has one scan by two detectors, each with a glow of its own, and asks how much of the
   light is in both. The dialog starts from the two channels and shows what is bright in each on the image, in two colours; what cannot be is refused in words; cancelled, nothing stays.
   Worked out, the shares are what the scans were made with, chance gives next to nothing, and Coloc 2's own Pearson says there is no correlation. Both scans carry the outlines; the cells and r
   by shift come out as graphs; a cell typed over is followed and undone; a reload. Two unrelated scans on one glow; Costes' levels and typed ones; a rectangle of the scan; a second scan that lies
   three cells off is refused where its places differ, and laid on the first by Align scans; 1024 and 390 px.
   Usage: node tools/flows/coloc.mjs [kurve.html] */
import { start, read, W, pickFiles, mxMb } from "./lib.mjs";
import { plane } from "./scans.mjs";

const { check, page, done, ready } = await start(), J = JSON.stringify;
const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
const open = async p => { await p.locator(mxMb("analyze")).click(); await W(p, 300); await item(p, "Colocalization…").click(); await W(p, 900); };
const msg = p => p.locator("#aCLmsg").innerText(), set = async (p, id, v) => { await p.fill(id, String(v)); await W(p, 350); };
const nums = t => t.match(/-?\d+\.\d+/g).map(Number);
const ana = p => read(p, () => { const a = (P().ana || []).filter(a => a.kind === "coloc").pop(); if (!a) return null; const c = {}; P().cols.filter(q => q.ana === a.id).forEach(q => { c[q.ak] = { n: q.name, u: q.unit, v: q.data, role: q.role }; }); return { name: a.name, p: a.p, err: a.res.err, sec: (a.res.report || {}).sections, m: (a.res.report || {}).method, notes: (a.res.report || {}).notes, clo: (a.res.report || {}).clo && { a: a.res.report.clo.a, b: a.res.report.clo.b, na: a.res.report.clo.pa.length, nb: a.res.report.clo.pb.length }, c }; });
const table = (a, t) => a.sec.find(s => s.title === t).tables[0];
// how much of the image in front is drawn in each of the two outlines' colours
const inks = p => read(p, () => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), c = b.querySelector("canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let m = 0, k = 0, y = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 225 && d[i + 1] < 120 && d[i + 2] > 190) m++; if (d[i] < 70 && d[i + 1] > 170 && d[i + 2] > 205) k++; if (d[i] > d[i + 2] + 60 && d[i + 1] > d[i + 2] + 30) y++; } return { a: m, b: k, both: y }; });

// one scan by two detectors: five emitters in both, five in A alone, two in B alone; each on a glow of its own
const E = [[13.5, -1.5, 180], [15.2, 0.4, 120], [17.1, -0.9, 220], [18.6, 2.1, 90], [14.4, 2.9, 150]], EA = [[16.4, 3.6, 200], [19, 4.1, 130], [12.9, 4.3, 100], [13, 1.2, 150], [17.9, 0.6, 170]], EB = [[15.6, -2.2, 110], [19.2, -1.8, 140]];
const w = 0.36, sp = (L, k = 1) => L.map(([x, y, a]) => [x, y, a * k, w, w]), sum = L => L.reduce((s, q) => s + q[2], 0);
const gA = (x, y) => 10 + 60 * Math.exp(-((x - 14) ** 2 + (y - 3) ** 2) / 8), gB = (x, y) => 8 + 50 * Math.exp(-((x - 18) ** 2 + (y + 1) ** 2) / 8);
const F = (n, ch) => `20261231-${n}_confocal_xy_image_Dev1Ctr${ch}.dat`;
const A = plane(F("1000-00", 1), { E: sp(E).concat(sp(EA)), bg: gA, seed: 11 }), B = plane(F("1000-00", 2), { E: sp(E, 0.8).concat(sp(EB)), bg: gB, seed: 12 });
const T1 = sum(E) / (sum(E) + sum(EA)), T2 = 0.8 * sum(E) / (0.8 * sum(E) + sum(EB));

await page("Two detectors, half of the light in both, a glow in each", async p => {
  await pickFiles(p, [A, B]); await W(p, 1500); await open(p);
  check("Analyze › Colocalization… starts from the two channels: A the one in front, B the other, spots of 0.42 µm, three times the noise", await p.locator("#aCLa option:checked").innerText() === "Dev1Ctr1" && await p.locator("#aCLb option:checked").innerText() === "Dev1Ctr2" && await p.inputValue("#aCLd") === "0.42" && await p.inputValue("#aCLk") === "3" && await p.inputValue("#aCLw") === "local", await p.inputValue("#aCLd"));
  const m0 = await msg(p), [r0, a0, b0] = nums(m0); check(`it says at once how much: ${m0}`, Math.abs(a0 - T1) < 0.06 && Math.abs(b0 - T2) < 0.06 && r0 > 0.5 && r0 < 0.7, J([T1, T2]));
  const k0 = await inks(p); check("what is bright in A and in B is outlined on the image in two colours, what is bright in both filled", k0.a > 300 && k0.b > 100 && k0.both > 1000, J(k0));
  const ticks = await p.locator(".clpv svg text").allTextContents(); check("the small graph has its axes: A and B in 10³ c/s, numbered", ticks.some(t => /^A \(10.*c\/s\)$/.test(t.replace(/\s+/g, " "))) && ticks.some(t => /^B \(10/.test(t)) && ticks.filter(t => /^\d+$/.test(t)).length > 6, J(ticks));
  // what cannot be
  await p.selectOption("#aCLb", { label: "Dev1Ctr1" }); await W(p, 300); check("a scan against itself: refused in words, nothing drawn", /two different scans/.test(await msg(p)) && await p.locator("#formOk").isDisabled() && (await inks(p)).a === 0 && !(await p.locator(".clpv").isVisible()), await msg(p)); await p.selectOption("#aCLb", { label: "Dev1Ctr2" });
  for (const [id, v, re] of [["#aCLd", "0", /size is a number above 0/], ["#aCLd", "wide", /size is a number above 0/], ["#aCLk", "-1", /a number, 0 or more/], ["#aCLd", "0.05", /a cell at least/]]) { const was = await p.inputValue(id); await set(p, id, v); check(`${id === "#aCLd" ? "a size" : "times the noise"} of ${v}: refused in words`, re.test(await msg(p)), await msg(p)); await set(p, id, was); }
  await p.selectOption("#aTKn", "rate"); await W(p, 300); check("the noise from a pixel time typed: asked for", /pixel time, above 0/.test(await msg(p)) && await p.locator("#aTKt").isVisible(), await msg(p)); await set(p, "#aTKt", "0.002"); check("five times too short: more noise than there is, so no r, said in words", /^r none/.test(await msg(p)) && /varies no more than its noise/.test(await msg(p)), await msg(p)); await p.selectOption("#aTKn", "own"); await W(p, 300);
  await p.selectOption("#aCLw", "typed"); await W(p, 300); check("levels typed, none given: asked for", /Type a level for each/.test(await msg(p)) && !(await p.locator("#aCLk").isVisible()), await msg(p));
  await set(p, "#aCLp", "9000"); await set(p, "#aCLq", "8000"); check("given: the numbers, and the levels as lines in the graph", nums(await msg(p)).length === 3 && await p.locator('.clpv svg path[stroke-dasharray]').count() === 1, await msg(p));
  await p.selectOption("#aCLw", "costes"); await W(p, 400); check("Costes' levels: with a glow in each there are none, said in words", /Costes' line gives no levels/.test(await msg(p)), await msg(p)); await p.selectOption("#aCLw", "local"); await W(p, 400);
  await p.locator("#formCancel").click(); await W(p, 500); const k1 = await inks(p); check("Cancel: nothing on the image, nothing made", k1.a === 0 && k1.b < 20 && !(await ana(p)), J(k1));
  // worked out
  await open(p); await p.locator("#formOk").click(); await W(p, 1400); let R = await ana(p), S1 = table(R, "Shared light").rows.map(q => q.slice(1).map(t => t.replace(/\u00a0/g, " ")));
  const [r, sr] = nums(S1[0][0]), [m1, s1] = nums(S1[1][0]), [m2, s2] = nums(S1[2][0]);
  check(`Results opens with three numbers: r ${S1[0][0]}, A's light shared ${S1[1][0]}, B's ${S1[2][0]}`, await p.locator("#w-res").isVisible() && Math.abs(m1 - T1) < s1 && Math.abs(m2 - T2) < s2 && r === r0 && s1 > 0.05 && s1 < 0.25 && sr > 0.05, J([T1, T2]));
  check("…each beside what chance gives, next to nothing, reached by none of the 3,999 shifts", S1.every(q => Math.abs(nums(q[1])[0]) < 0.05 && q[2] === "0 of 3,999"), J(S1));
  const co = table(R, "As Coloc 2 gives them"), at = k => co.rows[0][co.head.indexOf(k)]; check(`Coloc 2's own numbers under them: its Pearson's r says ${at("Pearson's r")} here, its P ${at("Costes' P")}`, at("Pearson's r") < 0 && at("Costes' P") < 0.05 && !co.head.includes("Manders' tM1") && R.notes.some(n => /Costes' line gives no levels/.test(n)), J(co));
  const off = table(R, "Where B fits best").rows[0]; check("B fits best where it is", Math.abs(+off[0]) < 0.02 && Math.abs(+off[1]) < 0.02, J(off)); check("the method says how, and that it is not the plugin's code", /B moved by every shift/.test(R.m) && /not from Coloc 2's code/.test(R.m) && R.m.startsWith("A is Dev1Ctr1, B is Dev1Ctr2."), R.m.slice(0, 80));
  await p.locator('[data-anaact="show"]').click(); await W(p, 600); const k2 = await inks(p); await p.locator(".mxwin:visible .mxtabw [role=tab]", { hasText: "Dev1Ctr2" }).click(); await W(p, 500); const k3 = await inks(p);
  check("Show on the scans: the outlines on both", k2.a > 300 && k2.b > 100 && k3.a > 300 && k3.b > 100, J([k2, k3]));
  // graphs
  await p.locator('[data-anaact="plot"]').click(); await W(p, 1200); let g = await read(p, () => { const g = P().graphs.slice(-1)[0]; return { n: P().graphs.length, c: g.cols.map(id => { const c = colById(id); return [c.name, c.data.filter(v => v != null).length]; }), ax: g.plot.ax, x: finalOf(colById(g.cols[3])).x.length }; });
  check("Plot A against B: a point a cell in four curves, its axes named after the scans", g.n === 1 && g.c.length === 4 && g.c.reduce((s, q) => s + q[1], 0) === 4096 && g.c[3][1] === +table(R, "Bright cells").rows[0][2] && g.ax.x.title === "A: Dev1Ctr1 (c/s)" && g.ax.y.title === "B: Dev1Ctr2 (c/s)", J(g));
  await p.locator('[data-anaact="shift"]').click(); await W(p, 1000); g = await read(p, () => { const g = P().graphs.slice(-1)[0], c = colById(g.cols[0]), d = finalOf(c); let k = 0; d.y.forEach((v, i) => { if (v > d.y[k]) k = i; }); return { n: P().graphs.length, x: d.x[k], y: d.y[k], u: d.xu, ax: g.plot.ax }; });
  check("Plot r by shift: a peak at 0, as high as r", g.n === 2 && Math.abs(g.x) < 1e-9 && Math.abs(g.y - r) < 0.006 && /µm/.test(g.ax.x.title), J(g));
  await p.keyboard.press("Control+z"); await W(p, 700); await p.locator('[data-anaact="plot"]').click(); await W(p, 700); check("undone, it goes; asked again, the graph of the cells is made at once", await read(p, () => P().graphs.length) === 2);
  // followed
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 500); await p.locator(".mxwin:visible .mxtabw [role=tab]", { hasText: "Dev1Ctr1" }).click(); await W(p, 300); await p.locator('.mxwin:visible [data-mxv="cells"]').click(); await W(p, 300);
  await p.keyboard.press("Control+Home"); await p.keyboard.type("90000"); await p.keyboard.press("Enter"); await W(p, 200); await p.keyboard.type("90000"); await p.keyboard.press("Enter"); await W(p, 1400); const R2 = await ana(p);
  check("two cells of A typed over: worked out again, less of A's light is shared", R2.c.v.v[1] < R.c.v.v[1] - 0.05 && Math.abs(R2.c.v.v[2] - R.c.v.v[2]) < 1e-9, J([R.c.v.v.slice(0, 3), R2.c.v.v.slice(0, 3)]));
  await p.keyboard.press("Control+z"); await W(p, 700); await p.keyboard.press("Control+z"); await W(p, 1400); check("Ctrl+Z twice: as it was", J((await ana(p)).c.v.v) === J(R.c.v.v));
  await p.reload(); await ready(p); await W(p, 1300); R = await ana(p); check("after a reload it is there, with its sheet", R && Math.abs(R.c.v.v[1] - T1) < s1 && R.c.rx.v.filter(v => v != null).length > 20);
}, { timeout: 170000 });

await page("Two unrelated scans on one glow, and a region", async p => {
  const g = (x, y) => 12 + 70 * Math.exp(-((x - 16) ** 2 + (y - 1) ** 2) / 10), C = plane(F("1100-00", 1), { E: sp(E.concat(EA)), bg: g, seed: 21 }), D = plane(F("1100-00", 2), { E: sp([[12.7, 0.2, 160], [14.4, -0.6, 140], [16.2, 1.3, 120], [17.4, 3.1, 180], [18.2, -2.1, 150], [19.3, 0.9, 110], [15.3, 4.4, 170]]), bg: (x, y) => 0.8 * g(x, y), seed: 22 });
  await pickFiles(p, [C, D]); await W(p, 1500); await open(p); const [r, a, b] = nums(await msg(p)); check(`nothing shared: r ${r}, ${a} and ${b} of the light`, Math.abs(r) < 0.1 && a < 0.12 && b < 0.12);
  await p.locator("#formOk").click(); await W(p, 1300); const R = await ana(p), co = table(R, "As Coloc 2 gives them"), at = k => co.rows[0][co.head.indexOf(k)], ch = table(R, "Shared light").rows.map(q => +q[3].replace(/,/g, "").split(" ")[0]);
  check(`…and many of the shifts of B do as well (${ch.join(", ")} of 3,999), where Costes' P is ${at("Costes' P")}`, ch.every(v => v > 100) && at("Costes' P") > 0.95, J(co)); check(`by his levels ${at("Manders' tM1")} of A's light lies where B is bright`, at("Manders' tM1") > 0.3, J(co));
  await p.locator(".mxwin:visible .mximg").first().click({ position: { x: 5, y: 5 } }).catch(() => {}); await open(p); await p.selectOption("#aCLw", "costes"); await W(p, 400); check("Costes' levels here: lines in the graph, the glow in both taken for light", nums(await msg(p))[1] > 0.5 && await p.locator(".clpv svg path[stroke-dasharray]").count() === 1, await msg(p)); await p.locator("#formCancel").click(); await W(p, 300);
});

await page("A part of the scan, drawn on the image", async p => {
  await pickFiles(p, [A, B]); await W(p, 1500); await open(p); check("with nothing selected the whole scan counts", await p.inputValue("#aCLr") === "all" && await p.locator('#aCLr option[value="sel"]').isDisabled()); await p.locator("#formCancel").click(); await W(p, 300);
  // the left lower part: three emitters in both, one in A alone, none in B alone
  const q = await read(p, () => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), r = b.getBoundingClientRect(), g = b._g; return { x: r.left, y: r.top, tx: g.tx, ty: g.ty, mx: g.mx, my: g.my, e: g.e, nx: g.nx, ny: g.ny }; }), at = (x, y) => [q.x + q.tx + (x - q.e.x0) / (q.e.x1 - q.e.x0) * q.nx * q.mx, q.y + q.ty + (q.e.y1 - y) / (q.e.y1 - q.e.y0) * q.ny * q.my];
  await p.mouse.move(...at(12.2, 1.9)); await p.mouse.down(); await p.mouse.move(...at(15, 0), { steps: 4 }); await p.mouse.move(...at(17.75, -1.7), { steps: 4 }); await p.mouse.up(); await W(p, 300); await open(p);
  const t1 = sum(E.slice(0, 3)) / (sum(E.slice(0, 3)) + 150), [, a, b] = nums(await msg(p)); check(`The selection is taken to begin with: ${a} of A's light and ${b} of B's shared in it`, await p.inputValue("#aCLr") === "sel" && Math.abs(a - t1) < 0.07 && b > 0.93, J([t1, await msg(p)]));
  await p.locator("#formOk").click(); await W(p, 1300); const R = await ana(p); check("kept with it and said in its method", R.p.region === "rect" && /within the rectangle/.test(R.m) && +table(R, "Bright cells").rows[0][3].replace(",", "") < 1500, R.m.slice(0, 120));
  await p.selectOption("#rShowing", { label: R.name }).catch(() => {}); await p.locator(".mxwin:visible").first().click({ position: { x: 300, y: 8 } }).catch(() => {});
});

await page("A second scan that lies elsewhere: laid on the first, then compared", async p => {
  const L = sp(E.concat(EA)), M = plane(F("1200-00", 1), { E: L, bg: 12, seed: 31 }), N = plane(F("1230-00", 1), { E: L.map(([x, y, a, u, v]) => [x + 0.38, y - 0.25, a, u, v]), bg: 12, seed: 32 }), O = plane(F("1300-00", 1), { E: L, bg: 12, x0: 12.6, seed: 33 });
  await pickFiles(p, [M]); await W(p, 1200); await p.locator(mxMb("analyze")).click(); await W(p, 300); check("one scan alone: the command waits, and says for what", await item(p, "Colocalization…").isDisabled() && /second scan of the same cells/.test(await item(p, "Colocalization…").getAttribute("title")), await item(p, "Colocalization…").getAttribute("title")); await p.keyboard.press("Escape");
  await pickFiles(p, [N, O]); await W(p, 1500); await p.locator(".tk", { hasText: "1200-00" }).first().click(); await W(p, 400); await open(p);
  const opts = await read(p, () => [...document.querySelectorAll("#aCLb option")].map(o => [o.textContent, o.disabled])); check("a scan of other cells is listed, not to be chosen", opts.length === 3 && opts.some(([t, d]) => /1300-00.*other cells/.test(t) && d) && opts.filter(q => !q[1]).length === 2, J(opts));
  const [r] = nums(await msg(p)); await p.locator("#formOk").click(); await W(p, 1300); let R = await ana(p); const off = table(R, "Where B fits best").rows[0]; check(`the sample moved by 0.38 and −0.25 µm: r is ${r} as they lie, and ${off[2]} with B off by ${off[0]} and ${off[1]} µm`, r < 0.35 && Math.abs(+off[0] - 0.38) < 0.03 && Math.abs(+off[1] + 0.25) < 0.03 && +off[2] > 0.85, J(off));
  await p.locator(".tk", { hasText: "1200-00" }).first().click(); await W(p, 300); await p.locator(mxMb("plugins")).click(); await W(p, 250); await item(p, "Registration").hover(); await W(p, 350); await item(p, "Align scans…").click(); await W(p, 700); for (const c of await p.locator(".scanpick .anarow").all()) if (/1300/.test(await c.innerText())) await c.locator("input").uncheck({ force: true }); await W(p, 300);
  await p.locator("#formOk").click(); await W(p, 2500); check("Align scans… makes a stack of the two on one grid", (await p.locator(".tk", { hasText: "Aligned" }).count()) > 0); await p.locator(".tk", { hasText: "Aligned" }).first().click(); await W(p, 500); await open(p);
  const m = await msg(p), v = nums(m); check(`in it, the second scan is B: ${m}`, v[0] > 0.93 && v[1] > 0.9 && v[2] > 0.9, m); await p.locator("#formOk").click(); await W(p, 1500); R = await ana(p); check("the cells the second does not reach are left out, and said", R.notes.some(n => /cells without a value in both scans left out/.test(n)) && !R.err, J([R.notes, R.p, table(R, "Bright cells")]));
});

for (const [w, h] of [[1024, 768], [390, 800]]) await page(`The dialog and its results at ${w} px`, async p => {
  await pickFiles(p, [A, B]); await W(p, 1500); await open(p); const b = await p.locator("#formModal .sheet").boundingBox(), ok = await p.locator("#formOk").boundingBox();
  check("whole on the screen, nothing wider than it, its button in reach", b.x >= 0 && b.x + b.width <= w && b.y >= 0 && b.y + b.height <= h && ok.y + ok.height <= h && await read(p, () => { const d = document.querySelector(".cldlg"); return d.scrollWidth <= d.clientWidth + 1; }), J([b, ok]));
  await p.locator("#formOk").click(); await W(p, 1500); const R = await ana(p); check("and it works there; its table fits the panel", R && !R.err && await read(p, () => { const t = document.querySelector("#w-res table.rtab.ana"), q = t && t.parentElement; return !!t && q.scrollWidth <= q.clientWidth + 1; }));
}, { vw: { width: w, height: h } });

await page("Found by what people call it", async p => {
  await pickFiles(p, [A, B]); await W(p, 1300); for (const q of ["coloc 2", "manders", "overlap of two channels"]) { await p.keyboard.press("Control+k"); await W(p, 300); await p.keyboard.type(q); await W(p, 400); const t = await p.locator("#cmdkModal [role=option]").first().innerText(); check(`“${q}” finds it first`, /^Colocalization…/.test(t.trim()), t); await p.keyboard.press("Escape"); await W(p, 200); }
  await p.locator(".mxwin:visible [data-whelp]").first().click(); await W(p, 500); check("the window's ? explains it", /The light two scans share/.test(await p.locator("#w-help").innerText()));
});

await done();
