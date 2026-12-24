/* Fiji's tools on a confocal scan (FIJI_SPEC F.6, its first half). A person opens qudi's scan of NV centres, outlines an emitter with
   the Wand (one cell at no tolerance, then the emitter with one, then by a threshold), draws round it by hand, measures both, profiles a
   segmented line across two emitters and adds and takes out a corner, draws a freehand line, measures an angle, zooms with the
   magnifying glass, drops the selection and restores it, finds the selections kept after a reload and types a segmented line into the
   profile's dialog. Every number is what the pure functions give (tools/ref-test.mjs checks those against ImageJ's source).
   Usage: node tools/flows/seltools.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), { check, page, done, ready } = await start();
const near = (a, b, t = 1e-9) => a === b || Math.abs(a - b) <= t * Math.max(Math.abs(a), Math.abs(b), 1e-300);
const num = t => parseFloat(String(t).replace(/−/g, "-").replace(/,/g, "").replace(/[^\d.eE+-].*$/, ""));

const scan = p => read(p, () => { const b = P().mats[0], s = b.sheets[0]; return { bid: b.id, sid: s.id, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, xunit: s.xunit }; });
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const tool = async (p, bid, k) => { await win(p, bid).locator(`[data-mxt="${k}"]`).click(); await W(p, 200); };
const foot = async (p, bid) => (await win(p, bid).locator(".mxsel").innerText()).trim();
const roi = (p, bid) => read(p, bid => { const st = S.mxs[S.pid + ":" + bid]; return JSON.parse(JSON.stringify({ roi: st.roi, draft: st.draft, tool: st.tool, mag: st.mag })); }, bid);
// Where a place (cells from the first, fractions too) of a window's image is on the screen.
const at = (p, bid, r, c) => read(p, ([bid, r, c]) => { const box = document.querySelector(`#w-mx-${bid} .mximg`), g = box._g, b = box.getBoundingClientRect(), i = g.fx ? g.nx - 1 - c : c, j = g.fy ? g.ny - 1 - r : r; return [b.left + g.tx + (i + 0.5) * g.mx, b.top + g.ty + (j + 0.5) * g.my]; }, [bid, r, c]);
const click = async (p, bid, r, c, o) => { const q = await at(p, bid, r, c); await p.mouse.click(q[0], q[1], o); await W(p, 200); };
const path = async (p, bid, pts) => { const q = []; for (const [r, c] of pts) q.push(await at(p, bid, r, c)); await p.mouse.move(...q[0]); await p.mouse.down(); for (const a of q.slice(1)) await p.mouse.move(a[0], a[1], { steps: 3 }); await p.mouse.up(); await W(p, 300); };
const mxMenu = async (p, bid, k, ...items) => { await win(p, bid).locator(`[data-mxm="${k}"]`).click(); await W(p, 250);
  for (let i = 0; i < items.length; i++) { const it = p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + items[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).last(); if (i < items.length - 1) { await it.hover(); await W(p, 350); } else { await it.click(); await W(p, 400); } } };
const results = p => read(p, () => { const a = (P().ana || []).find(a => a.kind === "ijrois"); if (!a) return null; const c = k => { const q = P().cols.find(q => q.ana === a.id && q.ak === k); return q ? Array.from({ length: Math.max((q.data || []).length, q.txt ? Math.max(...Object.keys(q.txt).map(Number)) + 1 : 0) }, (_, i) => q.txt && q.txt[i] != null ? q.txt[i] : q.data[i]) : []; };
  return { sheet: a.out.sheet, nm: c("nm"), kind: c("kind"), n: c("n"), mean: c("mean"), max: c("max"), area: c("area"), len: c("len"), ang: c("ang"), raw: c("raw") }; });
const bar = (p, bid) => read(p, bid => { const e = document.querySelector("#w-mx-" + bid), t = [...e.querySelectorAll(".mxbar > *")].filter(c => c.offsetWidth && c.offsetHeight).map(c => c.getBoundingClientRect()), a = [...e.querySelectorAll("[data-mxt]")].map(c => c.getBoundingClientRect()), b = e.getBoundingClientRect();
  return { row: Math.max(...t.map(r => r.top)) < Math.min(...t.map(r => r.bottom)), out: Math.max(...a.map(r => r.right)) - b.right, wide: document.documentElement.scrollWidth - innerWidth }; }, bid);
const M = s => ({ nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z });
const reg = (s, r) => K("ijMeasure")(M(s), { kind: r.kind, sub: r.sub, pts: r.pts }, {});

await page("An emitter outlined by the wand and by hand, lines and an angle drawn, measured and kept", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const s = await scan(p), b = s.bid, w = win(p, b);
  check("the tools stand in Fiji's order, then Kurve's two", (await w.locator("[data-mxt]").evaluateAll(q => q.map(x => x.dataset.mxt))).join(" ") === "rect oval poly free line angle point wand text zoom hand reader cross");
  check("the bar is one row", (await bar(p, b)).row, JSON.stringify(await bar(p, b)));
  // the brightest cell, away from the edge
  let best = 0; s.z.forEach((v, i) => { const r = Math.floor(i / s.nx), c = i % s.nx; if (r > 6 && c > 6 && r < s.ny - 7 && c < s.nx - 7 && v > s.z[best]) best = i; }); const br = Math.floor(best / s.nx), bc = best % s.nx, top = s.z[best];

  // The Wand: one cell at no tolerance, said, with the way to a tolerance
  await tool(p, b, "wand"); await click(p, b, br, bc);
  check("the wand with no tolerance outlines the one cell and says why", /^Traced · N 1 /.test(await foot(p, b)) && /One cell: none beside it has exactly its value/.test(await p.locator("#toast").innerText()), await foot(p, b));
  await p.locator("#toast button", { hasText: "Tolerance" }).click(); await W(p, 300);
  check("Tolerance… opens the wand's settings, its unit the scan's, the values' scatter said", /Tolerance \(c\/s\)/.test(await p.locator("#formBody").innerText()) && /scatter by about/.test(await p.locator("#wdMsg").innerText()), await p.locator("#formBody").innerText());
  const over = await read(p, bid => { const g = document.querySelector(`#w-mx-${bid} .mximg`), b = g.getBoundingClientRect(), st = S.mxs[S.pid + ":" + bid], G = g._g, d = document.querySelector("#formModal .sheet").getBoundingClientRect();
    return st.roi.pts.some(q => { const x = b.left + G.tx + (q[0] - G.e.x0) / (G.e.x1 - G.e.x0) * G.nx * G.mx, y = b.top + G.ty + (G.e.y1 - q[1]) / (G.e.y1 - G.e.y0) * G.ny * G.my; return x > d.left && x < d.right && y > d.top && y < d.bottom; }); }, b);
  check("the dialog stands beside the outline, not over it", over === false);
  const tol = Math.round(top * 0.5); await p.fill("#wdT", String(tol)); await W(p, 300);
  let q = (await roi(p, b)).roi, want = K("ijWandSel")(M(s), { r: br, c: bc, mode: "legacy", tol });
  check("the outline follows the tolerance while the dialog is open: ImageJ's outline", JSON.stringify(q.pts) === JSON.stringify(want.pts.map(a => a.map(v => +v.toPrecision(12)))) && q.sub === "traced", JSON.stringify(q).slice(0, 200));
  await p.fill("#wdT", "abc"); check("what is not a number keeps Done waiting", await p.locator("#formOk").isDisabled()); await p.fill("#wdT", String(tol)); await p.click("#formOk"); await W(p, 300);
  let m = reg(s, q); check(`the foot says its cells, mean, least and greatest (${m.n} cells)`, new RegExp(`^Traced · N ${m.n} · mean`).test(await foot(p, b)) && m.n > 5 && near(num((await foot(p, b)).split("max ")[1]), top, 1e-4), await foot(p, b));
  await w.locator(".mximg").press("m"); await W(p, 700);
  let R = await results(p);
  check("M measures it into the book's Results as Traced 1: ImageJ's numbers", R && R.nm[0] === "Traced 1" && R.kind[0] === "Traced" && R.n[0] === m.n && near(R.mean[0], m.mean) && near(R.area[0], m.area), JSON.stringify(R));
  // a click somewhere else with the wand traces there; Shift+E gives the last one back
  const old = q; await click(p, b, 2, 2); q = (await roi(p, b)).roi; check("a click elsewhere traces there", JSON.stringify(q.pts) !== JSON.stringify(old.pts));
  await w.locator(".mximg").press("Shift+E"); await W(p, 200); check("Shift+E restores the selection before it", JSON.stringify((await roi(p, b)).roi.pts) === JSON.stringify(old.pts));
  await w.locator(".mximg").press("Shift+A"); await W(p, 200); check("Shift+A drops it", (await roi(p, b)).roi === null);
  await mxMenu(p, b, "edit", "Selection", "Restore selection"); check("Edit › Selection › Restore selection brings it back", JSON.stringify((await roi(p, b)).roi.pts) === JSON.stringify(old.pts));

  // By a threshold: the cells in its range, whatever the tolerance
  await mxMenu(p, b, "image", "Adjust", "Threshold…"); await W(p, 500);
  const thr = await read(p, () => { const t = P().mats[0].sheets[0].thr; return { lo: t.lo, hi: t.hi }; });
  await click(p, b, br, bc); q = (await roi(p, b)).roi; want = K("ijWandSel")(M(s), { r: br, c: bc, mode: "legacy", tol, thr });
  check("with a threshold shown the wand outlines the cells in its range", JSON.stringify(q.pts) === JSON.stringify(want.pts.map(a => a.map(v => +v.toPrecision(12)))), JSON.stringify(thr));
  await mxMenu(p, b, "edit", "Options", "Wand tool…"); check("Edit › Options › Wand tool… says the threshold decides", /A threshold is set/.test(await p.locator("#wdMsg").innerText())); await p.keyboard.press("Escape"); await W(p, 300);
  await p.keyboard.press("Control+z"); await W(p, 500); await w.locator(".mxth [aria-label=Close], .mxth [title=Close]").first().click().catch(() => {}); await W(p, 300);

  // Freehand: round the emitter
  await tool(p, b, "free"); const ring = []; for (let k = 0; k <= 24; k++) ring.push([br + 4.3 * Math.sin(k / 24 * 6.2), bc + 4.3 * Math.cos(k / 24 * 6.2)]);
  await path(p, b, ring); q = (await roi(p, b)).roi; m = reg(s, q);
  check(`a freehand area is kept as drawn (${q && q.pts.length} points), its cells said`, q && q.kind === "poly" && q.sub === "free" && q.pts.length > 30 && new RegExp(`^Freehand · N ${m.n} · mean`).test(await foot(p, b)), await foot(p, b));
  await w.locator(".mximg").press("m"); await W(p, 700); R = await results(p);
  check("M: a row Freehand 2 with its cells' mean", R.nm[1] === "Freehand 2" && R.n[1] === m.n && near(R.mean[1], m.mean), JSON.stringify(R.nm));
  await w.locator(".mximg").press("h"); await W(p, 400); check("H is the histogram of its cells", /freehand selection of \d+ corners/i.test(await p.locator("#formBody").innerText()) && new RegExp(`N\\s+${m.n}\\b`).test(await p.locator("#formBody").innerText()), (await p.locator("#formBody").innerText()).slice(0, 200)); await p.click("#formOk"); await W(p, 300);

  // The line tools: a second press lists them
  await tool(p, b, "line"); await tool(p, b, "line");
  check("a second press on the line tool lists Straight, Segmented and Freehand line", (await p.locator(".menu:visible [role=menuitemradio]").allInnerTexts()).map(t => t.trim()).join("|") === "Straight line|Segmented line|Freehand line", (await p.locator(".menu:visible").allInnerTexts()).join("|"));
  await p.locator(".menu:visible [role=menuitemradio]", { hasText: "Segmented line" }).click(); await W(p, 300);
  check("the button takes the segmented line's picture and words", /^Segmented line/.test(await w.locator('[data-mxt="line"]').getAttribute("title")) && (await w.locator('[data-mxt="line"]').getAttribute("aria-checked")) === "true");
  const P0 = [[br - 6.2, bc - 5.4], [br + 0.3, bc + 0.2], [br + 1.4, bc + 6.1]];
  await click(p, b, ...P0[0]); await click(p, b, ...P0[1]); { const a = await at(p, b, br + 1, bc + 3); await p.mouse.move(...a); await W(p, 200); }
  check("its length is said while it is drawn", /^Segmented line · length [\d.]+ µm · 3 points/.test(await foot(p, b)), await foot(p, b));
  { const a = await at(p, b, ...P0[2]); await p.mouse.dblclick(...a); await W(p, 300); }
  q = (await roi(p, b)).roi; const G = K("ijImage")(M(s), true).G;
  check("a double-click finishes it: three points, its length ImageJ's", q && q.kind === "pline" && q.pts.length === 3 && near(num((await foot(p, b)).split("length ")[1]), K("ijLineLen")(G, q.pts, false), 1e-3), await foot(p, b));
  // Shift+click on a point puts another there; Alt+click takes one out
  { const a = await at(p, b, ...P0[1]), c = await at(p, b, br - 2, bc + 3); await p.keyboard.down("Shift"); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...c, { steps: 4 }); await p.mouse.up(); await p.keyboard.up("Shift"); await W(p, 250); }
  check("Shift+drag on a point puts another there", (await roi(p, b)).roi.pts.length === 4);
  { const c = await at(p, b, br - 2, bc + 3); await p.keyboard.down("Alt"); await p.mouse.click(...c); await p.keyboard.up("Alt"); await W(p, 250); }
  q = (await roi(p, b)).roi; check("Alt+click takes one out", q.pts.length === 3);
  await w.locator(".mximg").press("k"); await W(p, 900);
  const prof = await read(p, () => { const a = (P().ana || []).filter(a => a.kind === "ijprofile").pop(), c = k => { const q = P().cols.find(q => q.ana === a.id && q.ak === k); return q && q.data; }; return { p: a.p, err: a.res.err, d: c("d"), v: c("v"), s: c("s"), ksv: c("ksv"), method: a.res.report.method, g: P().graphs.length }; });
  want = K("ijBentProfile")(M(s), { pts: q.pts.map(a => a.map(v => +v.toPrecision(12))) });
  check(`K profiles it and plots it: ${want.n} samples, each ImageJ's, with the distance along the line beside`, !prof.err && prof.v.length === want.n && prof.v.every((v, i) => near(v, want.v[i])) && prof.d.every((v, i) => near(v, want.d[i])) && prof.s.every((v, i) => near(v, want.s[i], 1e-9)) && prof.g === 1, JSON.stringify([prof.err, prof.v && prof.v.length, prof.g]));
  check("each sample carries its shot noise, from the scan's clock", prof.ksv && prof.ksv.every(v => v > 0) && /shot noise/.test(prof.method));
  await p.locator(`.tk[data-tk="mx-${b}"]`).click(); await W(p, 500);

  // A freehand line, an angle, both measured
  await tool(p, b, "line"); await p.keyboard.press("Escape"); await W(p, 150); await w.locator('[data-mxt="line"]').click({ button: "right" }); await W(p, 250); await p.locator(".menu:visible [role=menuitemradio]", { hasText: "Freehand line" }).click(); await W(p, 250);
  await path(p, b, Array.from({ length: 20 }, (_, k) => [30 + 5 * Math.sin(k / 3), 8 + k * 1.7])); q = (await roi(p, b)).roi;
  check("a freehand line's length is of its points' running mean of three, as ImageJ smooths it", q.kind === "pline" && q.sub === "free" && near(num((await foot(p, b)).split("length ")[1]), K("ijLineLen")(G, q.pts, true), 1e-3), await foot(p, b));
  await w.locator(".mximg").press("m"); await W(p, 700);
  await tool(p, b, "angle"); await click(p, b, 20, 40); await click(p, b, 20, 30); await click(p, b, 30, 30); q = (await roi(p, b)).roi;
  check("three clicks make an angle: 90° at the corner", q && q.kind === "angle" && q.pts.length === 3 && Math.abs(num((await foot(p, b)).split("· ")[1]) - 90) < 1.5, await foot(p, b));
  await w.locator(".mximg").press("m"); await W(p, 700); R = await results(p);
  check("both measured: the freehand line's length, the angle's degrees and nothing else for it", R.nm[2] === "Freehand line 3" && R.len[2] > 1 && R.nm[3] === "Angle 4" && near(R.ang[3], K("ijAngleAt")(G, q.pts), 1e-9) && R.mean[3] == null, JSON.stringify([R.nm, R.len, R.ang]));
  await mxMenu(p, b, "analyze", "Tools", "ROI Manager"); if (process.env.SHOT) { await p.locator(".roirow").first().click(); await W(p, 300); await p.screenshot({ path: process.env.SHOT + "/tools-roi.png" }); await p.locator(".roirow").nth(2).click(); await W(p, 300); await p.screenshot({ path: process.env.SHOT + "/tools-line.png" }); }
  check("the manager lists them by name and kind", (await w.locator(".roirow").allInnerTexts()).map(t => t.replace(/\s+/g, " ").trim()).join("|") === "1 Traced 1 Traced|2 Freehand 2 Freehand|3 Freehand line 3 Freehand line|4 Angle 4 Angle", (await w.locator(".roirow").allInnerTexts()).join("|"));

  // The magnifying glass
  await tool(p, b, "zoom"); const m0 = (await roi(p, b)).mag; await click(p, b, br, bc); const m1 = (await roi(p, b)).mag; { const c = await at(p, b, br, bc); await p.keyboard.down("Alt"); await p.mouse.click(...c); await p.keyboard.up("Alt"); await W(p, 200); } const m2 = (await roi(p, b)).mag;
  await click(p, b, br, bc, { button: "right" }); const m3 = (await roi(p, b)).mag; check("a click zooms in, Alt+click and a right-click out, with no menu", m1 > m0 && m2 < m1 && m3 < m2 && !(await p.locator(".menu:visible").count()), [m0, m1, m2, m3].join(" "));
  await w.locator(".mximg").press("0"); await W(p, 200);

  // A value typed over in the cells: the Results follow; a reload keeps the selections
  await w.locator('[data-mxv="cells"]').click(); await W(p, 300); await tool(p, b, "rect").catch(() => {});
  await p.waitForTimeout(900); await p.reload(); await ready(p); await W(p, 900);
  const kept = await read(p, () => P().mats[0].rois.map(r => [r.name, r.kind, r.sub || "", r.pts.length > 2]));
  check("a reload keeps the four selections, each as it was drawn", JSON.stringify(kept) === JSON.stringify([["Traced 1", "poly", "traced", true], ["Freehand 2", "poly", "free", true], ["Freehand line 3", "pline", "free", true], ["Angle 4", "angle", "", true]]), JSON.stringify(kept));
  const R2 = await results(p); check("and their Results", JSON.stringify(R2.nm) === JSON.stringify(R.nm) && near(R2.mean[0], R.mean[0]));
});

await page("A segmented line typed into the profile's dialog, with its refusals", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const s = await scan(p), b = s.bid;
  await mxMenu(p, b, "analyze", "Profile across a width…"); await p.selectOption("#aPLk", "pline"); await W(p, 200);
  check("a segmented line asks for its points; a width and a fit are a straight line's", await p.locator("#aPLp").isVisible() && !(await p.locator("#aPLx0").isVisible()) && !(await p.locator("#aPLw").isVisible()) && !(await p.locator("#aPLf").isVisible()));
  await p.fill("#aPLp", "10 12"); check("one point is refused in words", /two points at least/.test(await p.locator("#aPLmsg").innerText()) && await p.locator("#formOk").isDisabled());
  const X = K("matAxis")(s.x, s.nx), Y = K("matAxis")(s.y, s.ny), pts = [[X[5], Y[5]], [X[40], Y[12]], [X[30], Y[50]]].map(q => q.map(v => +v.toPrecision(12)));
  await p.fill("#aPLp", "a b\n" + pts.map(q => q.join(" ")).join("\n")); check("what is not a point is named", /"a b" is not a point/.test(await p.locator("#aPLmsg").innerText()), await p.locator("#aPLmsg").innerText());
  await p.fill("#aPLp", pts.map(q => q.join(" ")).join("\n")); await W(p, 200); const want = K("ijBentProfile")(M(s), { pts });
  check("the dialog says how many samples and ImageJ's command", new RegExp(`^${want.n} samples: in ImageJ, makeSelection\\("polyline"`).test(await p.locator("#aPLmsg").innerText()), await p.locator("#aPLmsg").innerText());
  await p.click("#formOk"); await W(p, 900);
  const v = await read(p, () => { const a = P().ana.find(a => a.kind === "ijprofile"); return { v: P().cols.find(c => c.ana === a.id && c.ak === "v").data, line: a.p.line, m: a.res.report.method }; });
  check("its samples are ImageJ's", v.line === "pline" && v.v.length === want.n && v.v.every((q, i) => near(q, want.v[i])) && /segmented line of 3 points/.test(v.m), v.m);
  await p.locator('[data-anaact="ijpShow"], button', { hasText: /line on/i }).first().click().catch(() => {}); await W(p, 600);
});

for (const [vw, what] of [[{ width: 1440, height: 900 }, "1440"], [{ width: 1024, height: 768 }, "1024"], [{ width: 390, height: 844 }, "390"]]) await page(`The tools at ${what} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const s = await scan(p);
  const g = await bar(p, s.bid);
  if (what !== "390") check("the window's bar is one row", g.row, JSON.stringify(g)); check("every tool is inside the window, nothing past the screen", g.out <= 0 && g.wide <= 0, JSON.stringify(g));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/tools-${what}.png`, scale: "css" });
}, { vw });

await done();
