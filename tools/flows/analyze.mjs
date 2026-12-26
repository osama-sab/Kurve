/* Fiji's Analyze menu on a confocal scan (FIJI_SPEC F.7, its first half). A person opens qudi's scan of NV centres, outlines three
   emitters and measures them (M), chooses what is measured by Set measurements, summarizes the results, plots how a column of them is
   distributed, sees them numbered on the image, keeps one with T and clears the rest, puts them back; types a cell of the scan over and
   sees results, summary and distribution follow; measures only inside the threshold and in another matrix; plots the profile of a
   rectangle's columns and rows (K, Alt+K); sets the scale from a line drawn; calibrates the scan with a function fitted to values typed;
   and finds all of it after a reload. The numbers are the pure functions' (tools/ref-test.mjs checks those against ImageJ's source).
   Usage: node tools/flows/analyze.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), { check, page, done, ready } = await start();
const near = (a, b, t = 1e-9) => a === b || Math.abs(a - b) <= t * Math.max(Math.abs(a), Math.abs(b), 1e-300), J = JSON.stringify, fin = v => v == null || !Number.isFinite(v) ? null : v;
const sheet = (p, i = 0, k = 0) => read(p, ([i, k]) => { const b = P().mats[i], s = b.sheets[k]; return { bid: b.id, sid: s.id, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, xunit: s.xunit, zunit: s.zunit, zname: s.zname, thr: s.thr, rois: b.rois || [], n: P().mats.length }; }, [i, k]);
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const M = s => ({ nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z });
const tool = async (p, bid, k) => { const b = win(p, bid).locator(`[data-mxt="${k}"]`); if ((await b.getAttribute("aria-checked")) !== "true") { await b.click(); await W(p, 200); } };
const at = (p, bid, r, c) => read(p, ([bid, r, c]) => { const box = document.querySelector(`#w-mx-${bid} .mximg`), g = box._g, b = box.getBoundingClientRect(), i = g.fx ? g.nx - 1 - c : c, j = g.fy ? g.ny - 1 - r : r; return [b.left + g.tx + (i + 0.5) * g.mx, b.top + g.ty + (j + 0.5) * g.my]; }, [bid, r, c]);
const drag = async (p, bid, a, b) => { const q = await at(p, bid, ...a), t = await at(p, bid, ...b); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.move((q[0] + t[0]) / 2, (q[1] + t[1]) / 2, { steps: 3 }); await p.mouse.move(...t, { steps: 3 }); await p.mouse.up(); await W(p, 200); };
const item = (p, name) => p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).last();
const front = async (p, bid) => { if ((await read(p, () => frontWinId())) !== "mx-" + bid) { await p.locator(`.tk[data-tk="mx-${bid}"], .taskbar [data-win="mx-${bid}"]`).first().click().catch(() => {}); await W(p, 300); } };
const open = async (p, bid) => { await p.locator('.titlebar .mb[data-menu="mxanalyze"]').click(); await W(p, 250); };
const cmd = async (p, bid, name) => { await open(p, bid); await item(p, name).click(); await W(p, 500); };
// An analysis's table by its columns' keys.
const table = (p, kind, k) => read(p, ([kind, k]) => { const l = P().ana.filter(a => a.kind === kind), a = l[k || 0]; if (!a) return null; const o = { id: a.id, name: a.name, err: a.res && a.res.err, p: a.p, sheet: a.out.sheet, method: a.res && a.res.report && a.res.report.method, notes: a.res && a.res.report && a.res.report.notes, keys: [], names: [] };
  P().cols.filter(c => c.ana === a.id).forEach(c => { o.keys.push(c.ak); o.names.push(c.name); const n = Math.max(c.data.length, ...Object.keys(c.txt || {}).map(q => +q + 1), 0); o[c.ak] = Array.from({ length: n }, (_, i) => c.txt && c.txt[i] != null ? c.txt[i] : c.data[i] == null ? null : c.data[i]); }); return o; }, [kind, k]);
const brightest = (s, k) => { const out = [], far = (r, c) => out.every(q => Math.hypot(q[0] - r, q[1] - c) > 12); const ord = s.z.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); for (const [, i] of ord) { const r = Math.floor(i / s.nx), c = i % s.nx; if (r > 6 && c > 6 && r < s.ny - 7 && c < s.nx - 7 && far(r, c)) out.push([r, c]); if (out.length === k) break; } return out; };
const roiOf = (s, kind, a, b) => { const X = K("matAxis")(s.x, s.nx), Y = K("matAxis")(s.y, s.ny); return { kind, x0: X[a[1]], y0: Y[a[0]], x1: X[b[1]], y1: Y[b[0]] }; };
const NAMES = ["Measure", "Analyze particles…", "Summarize", "Distribution…", "Label", "Clear results", "Set measurements…", "Set scale…", "Calibrate…", "Histogram", "Plot profile", "Surface plot", "Gels", "Tools"];
const ticks = async (p, list) => { for (const [k, on] of Object.entries(list)) if ((await p.isChecked("#smT_" + k)) !== on) await p.click("#smT_" + k); };

await page("Emitters measured, summarized, distributed, labelled, cleared and put back", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  let s = await sheet(p); const b = s.bid, w = win(p, b), img = w.locator(".mximg"), sp = brightest(s, 3);
  await open(p, b);
  const names = (await p.locator(".menu:visible").last().locator("[role^=menuitem]").evaluateAll(q => q.map(x => [...x.childNodes].filter(n => !(n.classList && (n.classList.contains("kbd") || n.classList.contains("mi-k") || n.tagName === "KBD"))).map(n => n.textContent).join("").trim()))).map(t => t.replace(/\s*(M|H|K)$/, ""));
  check("Analyze has Fiji's commands in Fiji's order", names.slice(0, NAMES.length).join("|") === NAMES.join("|"), names.join("|"));
  const off = async n => { const e = item(p, n); return [await e.isDisabled(), await e.getAttribute("title")]; };
  const so = await off("Summarize"), dO = await off("Distribution…"), cO = await off("Clear results");
  check("before anything is measured the commands on results wait, and say for what", so[0] && /two rows/.test(so[1]) && dO[0] && /measure/i.test(dO[1]) && cO[0], J([so, dO, cO]));
  await p.keyboard.press("Escape"); await W(p, 200);

  // three emitters: two ovals and a rectangle, each measured by M
  await tool(p, b, "oval"); await drag(p, b, [sp[0][0] - 4, sp[0][1] - 4], [sp[0][0] + 4, sp[0][1] + 4]); await img.press("m"); await W(p, 700);
  await front(p, b); await drag(p, b, [sp[1][0] - 3, sp[1][1] - 4], [sp[1][0] + 3, sp[1][1] + 4]); await img.press("m"); await W(p, 700);
  await front(p, b); await tool(p, b, "rect"); await drag(p, b, [sp[2][0] - 3, sp[2][1] - 3], [sp[2][0] + 3, sp[2][1] + 3]); await img.press("m"); await W(p, 700);
  const R = [roiOf(s, "oval", [sp[0][0] - 4, sp[0][1] - 4], [sp[0][0] + 4, sp[0][1] + 4]), roiOf(s, "oval", [sp[1][0] - 3, sp[1][1] - 4], [sp[1][0] + 3, sp[1][1] + 4]), roiOf(s, "rect", [sp[2][0] - 3, sp[2][1] - 3], [sp[2][0] + 3, sp[2][1] + 3])];
  let r = await table(p, "ijrois"); const m0 = R.map(q => K("ijMeasure")(M(s), q));
  check("three rows, each its selection's area and mean", r.nm.join() === "Oval 1,Oval 2,Rectangle 3" && r.area.every((v, i) => near(v, m0[i].area)) && r.mean.every((v, i) => near(v, m0[i].mean)), J([r.nm, r.area]));
  check("with nothing chosen the columns are the ones Kurve gave before", !r.keys.includes("perim") && r.keys.includes("kurt"), r.keys.join());

  // what is measured
  await front(p, b); await cmd(p, b, "Set measurements…");
  const labs = await p.locator("#formBody .ijsetd .anastats label").allInnerTexts();
  check("Set measurements offers ImageJ's eighteen by its names", labs.length === 18 && ["Area", "Standard deviation", "Center of mass", "Perimeter", "Fit ellipse", "Shape descriptors", "Feret’s diameter", "Integrated density", "Area fraction", "Stack position"].every(n => labs.some(l => l.trim().toLowerCase() === n.toLowerCase().replace("’", "'"))), labs.join("|"));
  await p.click('[data-sm="none"]'); check("None: 0 of 18", /^0 of 18/.test(await p.locator("#smMsg").innerText())); await p.click('[data-sm="fiji"]'); check("ImageJ's own: 3 of 18", /^3 of 18/.test(await p.locator("#smMsg").innerText()));
  await ticks(p, { perimeter: true, shape: true, feret: true, ellipse: true, fraction: true }).catch(() => {}); await p.click('[data-sm="all"]'); await p.click("#formOk"); await W(p, 700);
  r = await table(p, "ijrois"); const m1 = R.map(q => K("ijMeasureSel")(M(s), q, {}));
  check("All: the results already there are measured again, with perimeter, ellipse, shape and Feret's diameters", ["perim", "major", "minor", "circ", "ar", "round", "solidity", "feret", "minferet"].every(k => r[k] && r[k].every((v, i) => near(v, m1[i][k], 1e-12))), J([r.perim, m1.map(q => q.perim), r.keys]));
  check("an oval's perimeter and circularity are ImageJ's, not a pixel count", r.circ[0] > 0.9 && r.circ[0] <= 1 && near(r.perim[0], m1[0].perim), J([r.perim, r.circ]));
  await p.keyboard.press("Control+z"); await W(p, 600); check("Ctrl+Z gives the old columns back", !(await table(p, "ijrois")).keys.includes("perim")); await p.keyboard.press("Control+y"); await W(p, 600);
  check("and Ctrl+Y the new", (await table(p, "ijrois")).keys.includes("perim"));

  // summarize
  await front(p, b); await cmd(p, b, "Summarize"); let q = await table(p, "ijsum"); const mean = a => a.reduce((t, v) => t + v, 0) / a.length;
  check("Summarize: the mean, SD, least, greatest and number of every column, on a sheet that comes forward", q && q.st.join() === "Mean,SD,Min,Max,N" && near(q.c_area[0], mean(r.area), 1e-12) && near(q.c_mean[3], Math.max(...r.mean)) && q.c_mean[4] === 3 && (await read(p, () => curSheet())) === q.sheet, J(q && [q.st, q.c_area]));
  await front(p, b); await cmd(p, b, "Summarize"); check("asked again it shows the same summary, not a second", (await read(p, () => P().ana.filter(a => a.kind === "ijsum").length)) === 1);

  // distribution
  await front(p, b); await cmd(p, b, "Distribution…"); const opts = await p.locator("#aDSk option").allInnerTexts();
  check("Distribution offers the results and their columns", (await p.locator("#aDSr option").allInnerTexts()).join().includes(r.name) && opts.some(o => /^Area/.test(o)) && opts.some(o => /^Mean/.test(o)), opts.join("|"));
  await p.selectOption("#aDSk", "mean"); await p.click("#aDSa"); await p.fill("#aDSb", "0"); await W(p, 200); check("0 bins is refused in words", (await p.locator("#formOk").isDisabled()) && /1 or more/.test(await p.locator("#aDSmsg").innerText()));
  await p.fill("#aDSb", "4"); await W(p, 200); await p.click("#formOk"); await W(p, 900); let d = await table(p, "ijdist"); const dw = K("ijDistribution")(r.mean, { auto: false, bins: 4 });
  check("its four bins are ImageJ's, plotted at once as columns", d && d.hn.slice(0, 4).join() === dw.counts.join() && near(d.hc[0], dw.start + dw.size / 2) && (await read(p, id => P().graphs.some(g => g.cols.some(c => { const q = colById(c); return q && q.ana === id && q.ak === "hn"; })), d.id)), J(d && [d.hn, dw]));
  const nU = await read(p, () => P().ana.length); await p.keyboard.press("Control+z"); await W(p, 600); check("one Ctrl+Z takes back the distribution and its graph", (await read(p, () => P().ana.length)) === nU - 1 && (await read(p, () => (P().graphs || []).length)) === 0); await p.keyboard.press("Control+y"); await W(p, 700);

  // label, keep one with T, a cell typed over, clear, undo
  await front(p, b); const cyan = () => read(p, bid => { const c = document.querySelector(`#w-mx-${bid} .mximg canvas`), x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < x.length; i += 4) if (x[i] < 60 && x[i + 1] > 200 && x[i + 2] > 200) n++; return n; }, b);
  await img.press("Escape"); await W(p, 200); const c0 = await cyan(); await cmd(p, b, "Label"); const c1 = await cyan(); check("Label draws the three selections, numbered, on the image", c1 > c0 + 60, `${c0} → ${c1}`);
  await open(p, b); check("and is ticked while they show", (await item(p, "Label").getAttribute("aria-checked")) === "true"); await item(p, "Label").click(); await W(p, 300); check("again takes them off", (await cyan()) === c0);
  await tool(p, b, "oval"); await drag(p, b, [sp[1][0] - 3, sp[1][1] - 4], [sp[1][0] + 3, sp[1][1] + 4]); await img.press("t"); await W(p, 400);
  check("T on a selection M had kept keeps it for good, not twice", (await sheet(p)).rois.length === 3 && (await sheet(p)).rois.filter(q => !q.m).map(q => q.name).join() === "Oval 2", J((await sheet(p)).rois.map(q => [q.name, q.m])));
  // a cell typed over: results, summary and distribution follow
  await img.press("Escape"); await drag(p, b, sp[0], sp[0]); await w.locator('[data-mxv="cells"]').click(); await W(p, 300); await w.locator(".mxval").click(); await w.locator(".mxval").fill("9e5"); await w.locator(".mxval").press("Enter"); await W(p, 1500);
  s = await sheet(p); r = await table(p, "ijrois"); q = await table(p, "ijsum"); d = await table(p, "ijdist"); const w2 = K("ijMeasureSel")(M(s), R[0], {}), dw2 = K("ijDistribution")(r.mean, { auto: false, bins: 4 });
  check("a cell typed over to 9e5: the results, the summary of them and the distribution are worked out again", r.max[0] === 9e5 && near(r.mean[0], w2.mean, 1e-12) && near(q.c_mean[0], mean(r.mean), 1e-12) && d.hn.slice(0, 4).join() === dw2.counts.join() && near(d.hs[1], dw2.start + dw2.size), J([r.max, q.c_mean, d.hn]));
  await w.locator('[data-mxv="img"]').click(); await W(p, 300);

  await cmd(p, b, "Clear results"); check("clearing asks first when a graph draws from the results", /graph draws from/.test(await p.locator(".modal:visible, #confirmModal").last().innerText())); await p.getByRole("button", { name: "Clear", exact: true }).click(); await W(p, 700); let after = await sheet(p);
  check("Clear results takes away the results, their summary and distribution, and the selections M kept; the one kept with T stays", (await read(p, () => (P().ana || []).length)) === 0 && after.rois.map(q => q.name).join() === "Oval 2", J([await read(p, () => (P().ana || []).map(a => a.name)), after.rois.map(q => q.name)]));
  await p.keyboard.press("Control+z"); await W(p, 700); after = await sheet(p); check("one Ctrl+Z gives all of it back", (await read(p, () => P().ana.map(a => a.kind).sort().join())) === "ijdist,ijrois,ijsum" && after.rois.length === 3);
  await p.reload(); await ready(p); await W(p, 900); r = await table(p, "ijrois"); q = await table(p, "ijsum"); check("after a reload the results, the summary and the distribution are there", r.area.length === 3 && near(q.c_area[0], mean(r.area), 1e-12) && !!(await table(p, "ijdist")) && !r.err && !q.err);
});

await page("Only inside the threshold, and read from another matrix", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); let s = await sheet(p); const b = s.bid, w = win(p, b), img = w.locator(".mximg"), sp = brightest(s, 1)[0];
  // a second matrix of the same size in the book: the scan smoothed
  await p.locator('.titlebar .mb[data-menu="image"]').click(); await W(p, 250); await item(p, "Duplicate…").click(); await W(p, 300); await p.fill("#dpN", "other"); await p.click("#formOk"); await W(p, 700);
  const o = await read(p, () => { const l = P().mats.flatMap(b => b.sheets.map(s => ({ b: b.id, s: s.id, n: s.name, z: s.z }))); return l.find(q => q.n === "other"); }); check("a duplicate to measure in", !!o);
  const cw = win(p, o.b); await cw.locator('[data-mxv="cells"]').click(); await W(p, 300); await read(p, () => 0); await cw.locator(".mxval").click(); await cw.locator(".mxval").fill("123456"); await cw.locator(".mxval").press("Enter"); await W(p, 700); await cw.locator('[data-mxv="img"]').click(); await W(p, 300);
  const same = o.b === b; if (same) { await cw.locator("[data-mxs], .mxtab, [role=tab]").first().click().catch(() => {}); await W(p, 400); } else await front(p, b);
  await img.press("Shift+T"); await W(p, 500); await w.locator("[data-thd]").check(); await W(p, 400); s = await sheet(p); const thr = await read(p, () => { const t = P().mats[0].sheets[0].thr; return t && { lo: t.lo, hi: t.hi }; });
  check("a threshold is set on the scan", !!thr, J(thr));
  await cmd(p, b, "Set measurements…"); await p.click("#smLim"); await p.selectOption("#smRed", o.s); await W(p, 150);
  check("the dialog says the threshold", /threshold/i.test(await p.locator("#smMsg").innerText())); await p.click("#smLim"); await p.click('[data-sm="all"]'); await p.click("#formOk"); await W(p, 500);
  await tool(p, b, "oval"); await drag(p, b, [sp[0] - 5, sp[1] - 5], [sp[0] + 5, sp[1] + 5]); await img.press("m"); await W(p, 800);
  let r = await table(p, "ijrois"); const q = roiOf(s, "oval", [sp[0] - 5, sp[1] - 5], [sp[0] + 5, sp[1] + 5]), z2 = await read(p, id => P().mats.flatMap(b => b.sheets).find(s => s.id === id).z, o.s), m = K("ijMeasure")({ nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: z2 }, q);
  check("Redirect to: the selection of the scan, the values of the other matrix", r && !r.err && near(r.mean[0], m.mean) && near(r.max[0], m.max), J(r && [r.err, r.mean, m.mean, r.p.mat2]));
  await front(p, b); await cmd(p, b, "Set measurements…"); check("it is still chosen", (await p.inputValue("#smRed")) === o.s); await p.selectOption("#smRed", ""); if (!(await p.isChecked("#smLim"))) await p.click("#smLim"); await p.click("#formOk"); await W(p, 800);
  r = await table(p, "ijrois"); const ml = K("ijMeasureSel")(M(s), q, { lim: thr, thr }), all = K("ijMeasureSel")(M(s), q, { thr });
  check("Limit to threshold: only the selection's cells in its range", near(r.mean[0], ml.mean) && near(r.area[0], ml.area) && r.area[0] < all.area && r.min[0] >= Math.fround(thr.lo) * (1 - 1e-6), J([r.area, all.area, r.min, thr]));
  // a selection with no cell in the threshold
  await front(p, b); const out = v => v == null || !(v >= thr.lo && v <= thr.hi); let low = null; for (let r = 1; r < s.ny - 2 && !low; r++) for (let c = 1; c < s.nx - 2 && !low; c++) if ([0, 1, s.nx, s.nx + 1].every(k => out(s.z[r * s.nx + c + k]))) low = [r, c]; await tool(p, b, "rect"); await drag(p, b, low, [low[0] + 1, low[1] + 1]); await img.press("m"); await W(p, 700); r = await table(p, "ijrois");
  check("one with no cell in it has an area of 0 and no mean, and says so", r && !r.err && (r.area[1] === 0 || r.area[1] == null) && r.mean[1] == null, J([r.err, r.area, r.mean, r.notes]));
  // particles take what is measured
  await front(p, b); await cmd(p, b, "Analyze particles…"); await p.click("#formOk"); await W(p, 900); const pa = await table(p, "ijparticles"); check("Analyze particles gives the measurements ticked", pa && !pa.err && pa.keys.includes("frac") && pa.keys.includes("perim") && pa.area.length > 3, J(pa && [pa.err, pa.keys]));
  await front(p, b); await cmd(p, b, "Set measurements…"); await p.click('[data-sm="fiji"]'); await p.click("#formOk"); await W(p, 600); await front(p, b); await cmd(p, b, "Analyze particles…"); await p.click("#formOk"); await W(p, 900); const pb = await table(p, "ijparticles", 1);
  check("and with ImageJ's own ticks only area, mean, least and greatest", pb && pb.keys.filter(k => ["area", "mean", "min", "max"].includes(k)).length === 4 && !pb.keys.includes("perim") && !pb.keys.includes("x"), J(pb && pb.keys));
  // the results are read by Summarize whichever came last
  await front(p, b); await cmd(p, b, "Summarize"); const u = await table(p, "ijsum"); check("Summarize takes the latest results, the particles'", u && u.p.res === pb.id && u.c_area[4] === pb.area.filter(v => v != null).length, J(u && [u.p, u.c_area]));
});

await page("A rectangle's profile, the scale from a line, a calibration", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); let s = await sheet(p); const b = s.bid, w = win(p, b), img = w.locator(".mximg"), sp = brightest(s, 1)[0], A = [sp[0] - 4, sp[1] - 6], B = [sp[0] + 4, sp[1] + 6];
  await tool(p, b, "rect"); await drag(p, b, A, B); await img.press("k"); await W(p, 900); const q = roiOf(s, "rect", A, B);
  let r = await table(p, "ijprofile"), want = K("ijRectProfile")(M(s), Object.assign({}, q, r.p));
  check("K on a rectangle: the mean of each of its 13 columns, ImageJ's, with its error, plotted", r.v.length === 13 && r.v.every((v, i) => near(v, want.v[i])) && r.sv.every((v, i) => near(v, want.e[i])) && (await read(p, id => P().graphs.some(g => g.cols.some(c => { const q = colById(c); return q && q.ana === id && q.ak === "v"; })), r.id)), J([r.err, r.v, want.v]));
  await front(p, b); await img.press("Alt+k"); await W(p, 900); const r2 = await table(p, "ijprofile", 1), w2 = K("ijRectProfile")(M(s), Object.assign({}, q, { vert: true })); check("Alt+K: of each of its 9 rows, from the top", r2.v.length === 9 && r2.v.every((v, i) => near(v, w2.v[i])) && r2.pos[0] > r2.pos[8], J([r2.err, r2.v, r2.pos]));
  await read(p, id => 0, r2.id); await front(p, b); await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await item(p, "Profile with errors…").click(); await W(p, 500); await p.selectOption("#aPLk", "rectv"); await W(p, 200); check("the dialog has a rectangle's columns and rows, without a width or a fit", !(await p.locator("#aPLw").isVisible()) && !(await p.locator("#aPLf").isVisible()) && /^9 samples: in ImageJ, makeRectangle/.test(await p.locator("#aPLmsg").innerText()), await p.locator("#aPLmsg").innerText());
  await p.fill("#aPLx0", ""); await W(p, 100); check("a corner missing is said", (await p.locator("#formOk").isDisabled()) && /corners/.test(await p.locator("#aPLmsg").innerText())); await p.keyboard.press("Escape"); await W(p, 250);

  // a selection kept and measured, then the scale set from a line: both stay on their cells
  await front(p, b); await tool(p, b, "oval"); await drag(p, b, [sp[0] - 4, sp[1] - 4], [sp[0] + 4, sp[1] + 4]); await img.press("m"); await W(p, 700); await img.press("t"); const r0 = await table(p, "ijrois");
  await front(p, b); await tool(p, b, "line"); await drag(p, b, [20, 10], [20, 50]); await cmd(p, b, "Set scale…"); const G = K("ijGeom")(s.x, s.y, s.nx, s.ny);
  check("Set scale starts from the line's 40 pixels and its length now", near(+(await p.inputValue("#ssD")), 40, 1e-6) && near(+(await p.inputValue("#ssK")), 40 * G.pw, 1e-6) && (await p.inputValue("#ssU")) === "µm", J([await p.inputValue("#ssD"), await p.inputValue("#ssK")]));
  await p.fill("#ssK", "x"); check("a distance that is no number is refused", (await p.locator("#formOk").isDisabled()) && /numbers/.test(await p.locator("#ssMsg").innerText())); await p.fill("#ssK", "2000"); await p.fill("#ssU", "nm"); check("it says the pixel's size", /a pixel 50 nm wide/.test(await p.locator("#ssMsg").innerText()), await p.locator("#ssMsg").innerText()); await p.click("#formOk"); await W(p, 900);
  let s1 = await sheet(p); const G1 = K("ijGeom")(s1.x, s1.y, s1.nx, s1.ny), r1 = await table(p, "ijrois");
  check("40 pixels are 2000 nm: every cell 50 nm, the values as they were", s1.xunit === "nm" && near(G1.pw, 50, 1e-12) && near(G1.ph, 50, 1e-12) && J(s1.z) === J(s.z), J([G1.pw, G1.ph, s1.xunit]));
  check("the selection kept and its results are on the same cells: the same mean, the area in nm²", !r1.err && near(r1.mean[0], r0.mean[0]) && near(r1.area[0], r0.area[0] * 2500 / (G.pw * G.ph), 1e-9) && K("ijRegion")(G1, K("matAxis")(s1.x, s1.nx), K("matAxis")(s1.y, s1.ny), s1.rois[0]).macro === K("ijRegion")(G, K("matAxis")(s.x, s.nx), K("matAxis")(s.y, s.ny), s.rois[0] || r0.p.rois[0]).macro, J([r1.err, r1.mean, r0.mean, r1.area, r0.area]));
  await front(p, b); await cmd(p, b, "Set scale…"); await p.click('[data-ss="off"]'); check("Click to remove scale says a cell is a pixel", /No scale/.test(await p.locator("#ssMsg").innerText())); await p.click("#formOk"); await W(p, 700); s1 = await sheet(p); check("without a scale the cells are 1 apart, with no unit", near(K("ijGeom")(s1.x, s1.y, s1.nx, s1.ny).pw, 1, 1e-12) && !s1.xunit);
  await p.keyboard.press("Control+z"); await p.keyboard.press("Control+z"); await W(p, 700); s1 = await sheet(p); check("two Ctrl+Z give the scan's own scale back", s1.xunit === "µm" && J([s1.x, s1.y]) === J([s.x, s.y]));

  // calibrate
  await front(p, b); await cmd(p, b, "Calibrate…"); const m0 = await p.inputValue("#aCLx");
  check("Calibrate starts from the means measured", near(+m0.split("\n")[0], r0.mean[0], 1e-6), m0);
  check("and waits for what each is known to be", (await p.locator("#formOk").isDisabled()) && /needs its known value|what each is known/.test(await p.locator("#aCLmsg").innerText()), await p.locator("#aCLmsg").innerText());
  const xs = [5000, 20000, 60000, 120000, 240000], ys = [0.1, 0.42, 1.2, 2.35, 4.9]; await p.fill("#aCLx", xs.join("\n")); await p.fill("#aCLy", ys.join("\n")); await p.fill("#aCLn", "Emitters"); await p.fill("#aCLu", "per spot"); await W(p, 300);
  const F = K("ijCalFit")(xs, ys, "poly1"); check("the fit is said as it is typed", /R.? 0\.99/.test(await p.locator("#aCLmsg").innerText()), await p.locator("#aCLmsg").innerText());
  await p.click("#formOk"); await W(p, 1100); const c = await read(p, () => { const l = P().mats.flatMap(b => b.sheets), s = l.find(q => /_calibrated$/.test(q.name)); return s && { z: s.z, u: s.zunit, n: s.zname }; });
  check("a new matrix, every value taken through the line, in its unit", c && c.u === "per spot" && c.n === "Emitters" && c.z.every((v, i) => s.z[i] == null ? v == null : near(v, F.p[0] + F.p[1] * s.z[i], 1e-9)), J(c && [c.u, c.n, c.z.slice(0, 3)]));
  check("the scan itself is unchanged", J((await sheet(p)).z) === J(s.z));
  await menu(p, "mxanalyze", "Calibrate…"); await p.selectOption("#aCLf", "od"); await W(p, 200); check("Uncalibrated OD is refused on counts, in words", (await p.locator("#formOk").isDisabled()) && /8-bit/.test(await p.locator("#aCLmsg").innerText())); await p.keyboard.press("Escape"); await W(p, 200);
  await p.reload(); await ready(p); await W(p, 900); const rr = await table(p, "ijcal"); check("after a reload the calibration is there", rr && !rr.err && rr.rr2 && rr.rr2[0] > 0.99, J(rr && [rr.err, rr.keys]));
});

for (const [vw, vh] of [[1024, 768], [390, 844]]) await page(`The dialogs at ${vw} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const s = await sheet(p), b = s.bid, img = win(p, b).locator(".mximg");
  await img.scrollIntoViewIfNeeded(); await tool(p, b, "oval"); await drag(p, b, [20, 20], [34, 36]); await img.press("m"); await W(p, 700); await front(p, b); await img.scrollIntoViewIfNeeded(); await drag(p, b, [40, 20], [50, 30]); await img.press("m"); await W(p, 700);
  for (const name of ["Distribution…", "Set measurements…", "Set scale…", "Calibrate…"]) { await front(p, b); await p.locator('.titlebar .mb[data-menu="mxanalyze"]').scrollIntoViewIfNeeded(); await cmd(p, b, name);
    const g = await read(p, () => { const e = document.querySelector("#formModal .sheet"), r = e.getBoundingClientRect(), wide = [...e.querySelectorAll("input,select,textarea,label,p,button")].filter(x => x.offsetWidth && x.getBoundingClientRect().right > r.right + 1).length; return { in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, wide }; });
    check(`${name} is whole on the screen, nothing cut`, g.in && g.wide === 0, J(g)); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${vw}-${name.replace(/\W/g, "")}.png` }); await p.keyboard.press("Escape"); await W(p, 250); }
}, { vw: { width: vw, height: vh } });

await done();
