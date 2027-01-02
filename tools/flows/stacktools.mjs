// The rest of Image › Stacks (FIJI_SPEC F.12), as a person uses it: confocal scans at five depths made a stack; looked at from the side through the X–Y lines;
// the same place measured in every slice; the stack's numbers and histogram; filtered in three dimensions; cut, turned round, joined and put side by side;
// averaged in groups; every slice labelled, in the pictures too. What follows a stack is checked after a cell is typed over, and all of it after a reload.
//   node tools/flows/stacktools.mjs [path to kurve.html]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE, mxMb } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV0 = readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8");
const ZS = [1.5, 2.0, 2.5, 3.0, 3.5];
function scanAt(z, k) { const f = Math.exp(-((z - 2.5) ** 2) / (2 * 0.36));
  const t = NV0.replace(/^#XY Image at z position \(m\):.*$/m, `#XY Image at z position (m): ${(z * 1e-6).toExponential(16)}`)
    .split("\n").map(l => /^[0-9]/.test(l) ? l.split("\t").map(v => { const x = +v; return Number.isFinite(x) ? Math.round(1200 + (x - 1200) * f + 37 * k).toExponential(6) : v; }).join("\t") : l).join("\n");
  return [`20261120-1405-3${2 * k + 1}_confocal_xy_image_Dev1Ctr0.dat`, t]; }
const FILES = ZS.map((z, k) => scanAt(z, k));
const K = loadKurve(FILE), KINDS = K("ANA_KINDS"), MA = K("matAxis");
const { check, page, done, ready } = await start();

const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
async function toFront(p, bid) { const b = p.locator(`.tk[data-tk="mx-${bid}"]`).first(); if (/\bfront\b/.test(await b.getAttribute("class") || "")) return;
  if (await b.isVisible()) { await b.click(); await W(p, 400); return; }
  const r = p.locator(`#xplTree .xr[data-xk="mx:${bid}"]`); if (await r.isVisible().catch(() => false)) { await r.click(); await W(p, 500); return; }
  const t = await b.getAttribute("title"); await p.locator("[data-tk-more]").first().click(); await W(p, 250); await item(p, t).click(); await W(p, 400); }
async function mx(p, bid, k, ...path) { await toFront(p, bid); await p.locator(mxMb(k)).click(); await W(p, 250);
  for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); }
  await item(p, path[path.length - 1]).click(); await W(p, 900); }
async function labels(p, bid, k, ...path) { await toFront(p, bid); await p.locator(mxMb(k)).click(); await W(p, 250);
  for (const w of path) { await item(p, w).hover(); await W(p, 350); }
  return p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts(); }
const esc = async (p, n) => { for (let i = 0; i < (n || 3); i++) await p.keyboard.press("Escape"); await W(p, 200); };
const ok = async p => { await p.click("#formOk"); await W(p, 1300); };
const text = (p, sel) => p.locator(sel).first().innerText();
const books = p => read(p, () => (P().mats || []).map(b => ({ id: b.id, name: b.name, zpos: b.zpos || null, draw: b.draw || [], sheets: b.sheets.map(s => ({ id: s.id, name: s.name, nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, meta: s.meta || null, of: s.of || null, ana: s.ana || null, xunit: s.xunit, zunit: s.zunit })) })));
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => { const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat));
  return { id: a.id, p: a.p, sheet: a.out && a.out.sheet, err: a.res && a.res.err, notes: a.res && a.res.notes || [], report: a.res && a.res.report, bid: b && b.id, zpos: b && b.zpos || null,
    sheets: b ? b.sheets.map(s => ({ id: s.id, name: s.name, nx: s.nx, ny: s.ny, z: s.z })) : [],
    cols: (P().cols || []).filter(c => c.ana === a.id).map(c => ({ k: c.ak, name: c.name, unit: c.unit, role: c.role, data: c.data, txt: c.txt || null })) }; }), kind);
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i] || v == null && b[i] == null);
const col = (a, k) => a && a.cols.find(c => c.k === k);
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-9) * Math.max(1, Math.abs(b));
// the inputs of Kurve's kinds, as the page gives them
const insOf = (sheets, zn, zu, zv) => sheets.map((s, k) => ({ id: "mat:" + s.id, name: s.name, which: "s", k, zv: zv ? zv[k] : k + 1, zn, zu, book: "Stack",
  mat: { nx: s.nx, ny: s.ny, xs: MA(s.xs, s.nx), ys: MA(s.ys, s.ny), z: s.z, zname: "Fluorescence", zunit: "c/s", xunit: "µm", yunit: "µm", xname: "x position", yname: "y position" } }));
const say = p => read(p, () => (document.querySelector("#toastMsg") || {}).textContent || "");
const sliceNo = async (p, bid) => (await win(p, bid).locator(".mxznum").innerText()).trim();
const panel = p => p.locator(".mxrd:visible").first();
const drag = async (p, bid, tool, a, b) => { await toFront(p, bid); await p.locator(`#mxTools [data-mxt="${tool}"]`).click(); await W(p, 200);
  const box = await win(p, bid).locator(".mximg canvas").boundingBox();
  await p.mouse.move(box.x + box.width * a[0], box.y + box.height * a[1]); await p.mouse.down(); await p.mouse.move(box.x + box.width * b[0], box.y + box.height * b[1], { steps: 8 }); await p.mouse.up(); await W(p, 400); };
async function theStack(p, files) { await pickFiles(p, files || FILES); await W(p, 2000); const B = await books(p); await mx(p, B[0].id, "image", "Stacks", "Images to stack…"); await ok(p); return (await books(p)).find(b => b.name === "Stack"); }
const typeCell = async (p, bid, v) => { await toFront(p, bid); await win(p, bid).locator('[data-mxv="cells"]').click(); await W(p, 300); await win(p, bid).locator(".mxgrid").focus(); await p.keyboard.type(String(v)); await p.keyboard.press("Enter"); await W(p, 1500); await win(p, bid).locator('[data-mxv="img"]').click(); await W(p, 300); };
const fits = p => read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1 && r.top >= 0 && r.bottom <= window.innerHeight + 1; });

await page("A stack looked at from the side, the same place measured in every slice, and the stack's numbers", async p => {
  const SB = await theStack(p), bid = SB.id, sheets = SB.sheets;
  const st = await labels(p, bid, "image", "Stacks");
  check("Image › Stacks has Orthogonal views after Reslice, and Measure stack, Label…, Statistics, Animation and Tools", st.indexOf("Orthogonal views") === st.indexOf("Reslice…") + 1 && ["Measure stack", "Label…", "Statistics", "Tools"].every(w => st.includes(w)), st.join("|"));
  await item(p, "Tools").hover(); await W(p, 350);
  const tl = await p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts();
  check("Tools holds Combine…, Concatenate…, Make substack… and Reverse", tl.join("|") === "Combine…|Concatenate…|Make substack…|Reverse", tl.join("|")); await esc(p);

  // From the side
  await mx(p, bid, "image", "Stacks", "Orthogonal views"); await W(p, 500);
  const P0 = panel(p), H = P0.locator('[data-srside="h"]'), V = P0.locator('[data-srside="v"]');
  check("Orthogonal views turns on the X–Y lines; their panel shows the stack along X and along Y", await H.locator("canvas").isVisible() && await V.locator("canvas").isVisible() && await p.locator('#mxTools [data-mxt="cross"]').getAttribute("aria-checked") === "true");
  const th = await H.locator("[data-srst]").innerText(), tv = await V.locator("[data-srst]").innerText();
  check("each says where it cuts", /^x–z at y position .* µm$/.test(th) && /^y–z at x position .* µm$/.test(tv), th + " / " + tv);
  const [cw, ch] = await read(p, () => { const c = [...document.querySelectorAll('[data-srside="h"] canvas')].find(e => e.offsetWidth); return [c.clientWidth, c.clientHeight]; }), xs = MA(sheets[0].xs, 64), pw = (xs[63] - xs[0]) / 63;
  check("the cut is to scale: five slices 0.5 µm apart beside 64 cells of 0.127 µm", Math.abs(ch / cw - 5 * 0.5 / (64 * pw)) < 0.01, `${cw} × ${ch}`);
  check("so it has nothing to say about the scale", (await P0.locator("[data-srsn]").innerText()) === "", await P0.locator("[data-srsn]").innerText());
  // the picture itself: each block of the cut has the colour its cell has on the image
  const lut = await read(p, () => { const s = P().mats[0].sheets[0]; return s.disp ? s.disp.lut || "" : ""; });
  const shades = await read(p, () => { const c = [...document.querySelectorAll('[data-srside="h"] canvas')].find(e => e.offsetWidth), x = c.getContext("2d"), o = []; for (let q = 0; q < 5; q++) { const r = []; for (let i = 0; i < 64; i++) { const d = x.getImageData(Math.floor((i + 0.25) * c.width / 64), Math.floor((q + 0.2) * c.height / 5), 1, 1).data; r.push(d[0]); } o.push(r); } return o; });
  const yAt = parseFloat(th.replace("−", "-").match(/at y position ([-\d.]+)/)[1]), ys = MA(sheets[0].ys, 64), row = ys.reduce((b, v, i) => Math.abs(v - yAt) < Math.abs(ys[b] - yAt) ? i : b, 0);
  const want = q => { const z = sheets[4 - q].z.slice(row * 64, row * 64 + 64), I = z.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); return I; };
  const rank = q => { const I = want(q), hi = I.slice(0, 6).map(e => shades[q][e[1]]), lo = I.slice(-6).map(e => shades[q][e[1]]); return Math.min(...hi) >= Math.max(...lo); };
  check("its rows are the slices, the highest z on top: the brightest cells of each row the brightest there", lut !== "" || [0, 1, 2, 3, 4].every(rank), JSON.stringify([0, 1, 2, 3, 4].map(rank)));
  // a press in a cut moves the line and the slice
  const before = await sliceNo(p, bid), hb = await H.locator("canvas").boundingBox();
  await p.mouse.click(hb.x + hb.width * 0.75, hb.y + hb.height * 0.5); await W(p, 400);
  check("a press in the middle of the cut goes to the third slice, and moves the line along X", (await sliceNo(p, bid)).startsWith("3") && !before.startsWith("3") && (await V.locator("[data-srst]").innerText()) !== tv, `${before} → ${await sliceNo(p, bid)}, ${await V.locator("[data-srst]").innerText()}`);
  const x3 = parseFloat((await V.locator("[data-srst]").innerText()).match(/at x position ([-\d.]+)/)[1]);
  check("the line is where it was pressed", near(x3, xs[Math.floor(0.75 * 64)], 1e-4), `${x3} against ${xs[48]}`);
  const vb = await V.locator("canvas").boundingBox(), tx = await V.locator("[data-srst]").innerText();
  await p.mouse.move(vb.x + vb.width * 0.5, vb.y + vb.height * 0.5); await p.mouse.down(); await p.mouse.move(vb.x + vb.width * 0.25, vb.y + vb.height * 0.1, { steps: 6 }); await p.mouse.up(); await W(p, 400);
  check("dragged in the other cut: the line along Y moves, the last slice shows, the line along X stays", (await sliceNo(p, bid)).startsWith("5") && near(parseFloat((await H.locator("[data-srst]").innerText()).match(/at y position ([-\d.]+)/)[1]), ys[16], 1e-4) && (await V.locator("[data-srst]").innerText()) === tx, await H.locator("[data-srst]").innerText());
  // the keys on the image
  await win(p, bid).locator(".mximg").focus(); await p.keyboard.press("PageUp"); await W(p, 300);
  check("Page up on the image: the slice before, the lines where they were", (await sliceNo(p, bid)).startsWith("4") && (await V.locator("[data-srst]").innerText()) === tx, await sliceNo(p, bid));
  await p.keyboard.press("ArrowRight"); await W(p, 300);
  check("→ moves the line a cell, not the slice", (await sliceNo(p, bid)).startsWith("4") && near(parseFloat((await V.locator("[data-srst]").innerText()).match(/at x position ([-\d.]+)/)[1]), xs[49], 1e-4), await V.locator("[data-srst]").innerText());
  // a cut opened as a matrix
  await H.locator('[data-sropen="h"]').click(); await W(p, 1300);
  let RS = await anas(p, "ijreslice");
  check("Open: the cut a matrix of its own, a Reslice of that row", RS.length === 1 && RS[0].sheets.length === 1 && same(RS[0].sheets[0].z, KINDS.ijreslice.run(insOf(sheets, "z", "µm", ZS), RS[0].p).mats[0].z) && near(RS[0].p.y0, ys[16]), RS[0] && JSON.stringify([RS[0].sheets.map(s => [s.nx, s.ny, s.z.slice(0, 5)]), 0]));

  // Measure stack: a rectangle about an emitter
  await drag(p, bid, "rect", [0.30, 0.30], [0.42, 0.42]);
  await mx(p, bid, "image", "Stacks", "Measure stack"); await W(p, 700);
  let MS = await anas(p, "ijmstack"); const m = MS[0];
  const k1 = KINDS.ijmstack.run(insOf(sheets, "z", "µm", ZS), m.p).tables[0].cols;
  check("Measure stack: a row a slice, its sheet in front", MS.length === 1 && col(m, "mean").data.length === 5 && await read(p, id => curSheet() === id, m.sheet), m && m.cols.map(c => c.k).join(","));
  const off = k1.filter(c => col(m, c.k) && !col(m, c.k).txt && !same(col(m, c.k).data, c.vals)).map(c => [c.k, col(m, c.k).data, c.vals]);
  check("against z in µm, every column the kind's", col(m, "z") && same(col(m, "z").data, ZS) && /µm/.test(col(m, "z").name) && off.length === 0, JSON.stringify([col(m, "z").data, off]));
  const R = m.p, cells = []; for (let r = 0; r < 64; r++) for (let c = 0; c < 64; c++) if (xs[c] >= Math.min(R.x0, R.x1) - 1e-9 && xs[c] <= Math.max(R.x0, R.x1) + 1e-9 && ys[r] >= Math.min(R.y0, R.y1) - 1e-9 && ys[r] <= Math.max(R.y0, R.y1) + 1e-9) cells.push(r * 64 + c);
  const byHand = sheets.map(s => cells.reduce((t, i) => t + s.z[i], 0) / cells.length);
  check("the means are the rectangle's, added up by hand", byHand.every((v, k) => near(col(m, "mean").data[k], v, 1e-12)), byHand.map(v => v.toFixed(2)).join(" ") + " / " + col(m, "mean").data.map(v => v.toFixed(2)).join(" "));
  check("brightest in focus, at 2.5 µm", col(m, "mean").data.indexOf(Math.max(...col(m, "mean").data)) === 2);
  const T = p.locator("#toast:visible button, #sbMsg button", { hasText: "Plot" }).first(); check("the message offers Plot", await T.isVisible(), await say(p)); await T.click(); await W(p, 900);
  check("Plot: the means against z on a graph", await read(p, () => { const g = P().graphs[P().graphs.length - 1], c = g && colById(g.cols[0]); return !!c && c.ak === "mean"; }));

  // Statistics
  await mx(p, bid, "image", "Stacks", "Statistics"); await W(p, 700);
  let SS = await anas(p, "ijsstat"); const all = sheets.flatMap(s => s.z);
  const val = n => { const i = Object.values(col(SS[0], "what").txt || {}).findIndex(w => w === n || w.startsWith(n + " (")); return i < 0 ? null : col(SS[0], "val").data[i]; };
  check("Statistics opens Results with the rectangle's voxels through the stack", SS.length === 1 && await p.locator("#w-res").isVisible() && val("Voxels") === cells.length * 5, `${val("Voxels")} against ${cells.length * 5}`);
  await toFront(p, bid); await p.locator(mxMb("edit")).click(); await W(p, 250); await item(p, "Selection").hover(); await W(p, 350); await item(p, "Select none").click(); await W(p, 400);
  await mx(p, bid, "image", "Stacks", "Statistics"); await W(p, 900);
  SS = (await anas(p, "ijsstat")).slice(1);
  const mean = all.reduce((t, v) => t + v, 0) / all.length, sd = Math.sqrt(all.reduce((t, v) => t + (v - mean) ** 2, 0) / (all.length - 1)), so = all.slice().sort((a, b) => a - b);
  check("with nothing selected every voxel: how many, mean, SD, least and greatest by hand", val("Voxels") === 20480 && near(val("Mean"), mean, 1e-12) && near(val("StdDev"), sd, 1e-10) && val("Min") === so[0] && val("Max") === so[so.length - 1] && near(val("Median"), (so[10239] + so[10240]) / 2), JSON.stringify(Object.values(col(SS[0], "what").txt).map((w, i) => [w, col(SS[0], "val").data[i]])));
  const rt = await text(p, "#w-res .win-b");
  check("Results writes the count whole, and where the greatest is", /20,480/.test(rt) && /Greatest at/.test(rt) && /slice \d \(\d(\.\d)? µm\), x /.test(rt), rt.slice(0, 700).replace(/\s+/g, " "));
  await p.locator("#w-res [data-anaact]", { hasText: "Plot the histogram" }).first().click(); await W(p, 1000);
  check("Plot the histogram: 256 bins that add up to every voxel", col(SS[0], "hn").data.filter(v => v != null).length === 256 && col(SS[0], "hn").data.reduce((t, v) => t + (v || 0), 0) === 20480 && await read(p, () => { const g = P().graphs[P().graphs.length - 1], c = g && colById(g.cols[0]); return !!c && c.ak === "hn"; }));

  // A cell typed over: all of it follows; a reload
  await mx(p, bid, "image", "Stacks", "Set slice…"); await p.fill("#ssN", "2"); await ok(p);
  await typeCell(p, bid, 999999);
  const sh2 = (await books(p)).find(b => b.id === bid).sheets;
  const k = sh2[1].z.indexOf(999999); check("a cell of the second slice typed over", k >= 0, k);
  SS = (await anas(p, "ijsstat")).slice(1);
  check("the stack's statistics followed: the greatest is the cell typed", val("Max") === 999999);
  await p.reload(); await ready(p); await W(p, 900);
  check("after a reload the measurements, statistics and the cut are there, and the project's rules hold", (await anas(p, "ijmstack")).length === 1 && (await anas(p, "ijsstat")).length === 2 && (await anas(p, "ijreslice"))[0].sheets.length === 1 && (await read(p, () => projCheck(P()))).length === 0);
});

await page("A stack filtered in three dimensions, each as ImageJ gives it, and following its stack", async p => {
  const SB = await theStack(p), bid = SB.id; let sheets = SB.sheets;
  const fl = await labels(p, bid, "process", "Filters");
  check("Process › Filters ends with the six in 3D", fl.slice(-6).join("|") === "Gaussian blur 3D…|Median 3D…|Mean 3D…|Minimum 3D…|Maximum 3D…|Variance 3D…", fl.join("|")); await esc(p);
  await mx(p, bid, "process", "Filters", "Median 3D…");
  check("the dialog starts at 2, 2 and 2 and names the stack", (await p.inputValue("#aF3x")) === "2" && (await p.inputValue("#aF3z")) === "2" && /Stack/.test(await text(p, "#aF3m option:checked")), await text(p, "#aF3m option:checked"));
  await p.fill("#aF3x", "-1"); await W(p, 250);
  check("a radius below 0 is refused in words", await p.locator("#formOk").isDisabled() && (await text(p, "#aF3msg")).length > 8, await text(p, "#aF3msg"));
  await p.fill("#aF3x", "1.5"); await p.fill("#aF3y", "1.5"); await p.fill("#aF3z", "1"); await W(p, 250);
  check("its note says how many cells that is, how large, and that a stack of five comes of it", /^11 cells about each\. A new stack of 5 slices/.test(await text(p, "#aF3msg")) && /0\.19 × 0\.19 µm × 0\.5 µm/.test(await text(p, "#aF3msg")), await text(p, "#aF3msg"));
  await ok(p); await p.waitForFunction(() => (P().ana || []).some(a => a.kind === "ij3d" && a.res && (a.res.report || a.res.err)), null, { timeout: 20000 }); await W(p, 400);
  check("the message says a stack of five follows it", /a new stack of 5 that follows Stack/.test(await say(p)), await say(p));
  const OPS = [["Gaussian blur 3D…", "gauss"], ["Mean 3D…", "mean"], ["Minimum 3D…", "min"], ["Maximum 3D…", "max"], ["Variance 3D…", "var"]];
  for (const [w] of OPS) { await mx(p, bid, "process", "Filters", w); await ok(p); }
  await p.waitForFunction(() => (P().ana || []).filter(a => a.kind === "ij3d" && a.res && (a.res.report || a.res.err)).length === 6, null, { timeout: 40000 }); await W(p, 400);
  const right = async sh => { const A = await anas(p, "ij3d"); return A.length === 6 && A.every(a => { const m = KINDS.ij3d.run(insOf(sh, "z", "µm", ZS), a.p).mats; return !a.err && a.sheets.length === 5 && a.sheets.every((s, i) => same(s.z, m[i].z)); }); };
  check("six new stacks of five slices, every cell the kind's", await right(sheets), (await anas(p, "ij3d")).map(a => a.sheets.length + (a.err || "")).join(","));
  const A = await anas(p, "ij3d"), med = A[0];
  check("its report gives ImageJ's command", /run\("Median 3D\.\.\.", "x=1\.5 y=1\.5 z=1"\);/.test(med.report.method), med.report.method);
  check("the radii typed last are the next dialog's", A[1].p.rx === 1.5 && A[1].p.rz === 1, JSON.stringify(A[1].p));
  // the middle by hand: the median over the ellipsoid of 1.5, 1.5, 1 about a cell
  { const c = 30, r = 30, q = 2, G = []; const el = K("ijEllipsoid"); const num = []; for (let dz = -1; dz <= 1; dz++) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { if (dx * dx / 2.25 + dy * dy / 2.25 + dz * dz <= 1) num.push(sheets[q + dz].z[(r + dy) * 64 + c + dx]); }
    num.sort((a, b) => a - b); const v = med.sheets[q].z[r * 64 + c]; check("a cell in the middle lies among the cells about it", v >= num[0] && v <= num[num.length - 1] && num.includes(v), `${v} of ${num.length}, ${typeof el}`); }
  check("the new stack is at the same depths", med.zpos && /µm/.test(JSON.stringify(med.zpos)), JSON.stringify(med.zpos));
  await typeCell(p, bid, 555555); await p.waitForTimeout(2500);
  sheets = (await books(p)).find(b => b.id === bid).sheets;
  check("a cell typed over: all six followed", sheets.some(s => s.z.includes(555555)) && await right(sheets));
  await p.keyboard.press("Control+z"); await W(p, 2500);
  sheets = (await books(p)).find(b => b.id === bid).sheets;
  check("undone, they follow back", !sheets.some(s => s.z.includes(555555)) && await right(sheets));
  await p.reload(); await ready(p); await W(p, 900);
  check("after a reload all six are there, and the project's rules hold", await right(sheets) && (await read(p, () => projCheck(P()))).length === 0);
});

await page("Stacks cut, turned round, joined, put side by side and averaged in groups", async p => {
  const SB = await theStack(p), bid = SB.id, sheets = SB.sheets, ids = sheets.map(s => s.id);
  const bk = async n => (await books(p)).find(b => b.name === n), src = async () => (await books(p)).find(b => b.id === bid);
  // Make substack
  await mx(p, bid, "image", "Stacks", "Tools", "Make substack…");
  check("Make substack… says how many slices there are", /1 to 5/.test(await text(p, "#suMsg")) && await p.locator("#formOk").isDisabled(), await text(p, "#suMsg"));
  await p.fill("#suS", "2-9"); await W(p, 200);
  check("a slice that is not there is refused in words", await p.locator("#formOk").isDisabled() && /5/.test(await text(p, "#suMsg")), await text(p, "#suMsg"));
  await p.fill("#suS", "2, x"); await W(p, 200);
  check("so is what is no number", await p.locator("#formOk").isDisabled() && /x/.test(await text(p, "#suMsg")), await text(p, "#suMsg"));
  await p.fill("#suS", "1-5-2"); await W(p, 200);
  check("1-5-2 is every second: 1, 3, 5", /^3 slices: 1, 3, 5\.$/.test(await text(p, "#suMsg")), await text(p, "#suMsg"));
  await ok(p);
  const s1 = await bk("Stack part");
  check("the substack has those three, the stack keeps its five", s1 && s1.sheets.length === 3 && [0, 2, 4].every((k, i) => same(s1.sheets[i].z, sheets[k].z)) && (await src()).sheets.length === 5);
  check("at the depths they had", /1\.5 µm/.test(await win(p, s1.id).locator(".mxzlab").innerText()) && (await sliceNo(p, s1.id)).startsWith("1/3"), await win(p, s1.id).locator(".mxzlab").innerText());
  await p.keyboard.press("End").catch(() => {}); await win(p, s1.id).locator(".mxzsl").fill("3"); await W(p, 400);
  check("the last at 3.5 µm", /3\.5 µm/.test(await win(p, s1.id).locator(".mxzlab").innerText()), await win(p, s1.id).locator(".mxzlab").innerText());
  // taken out
  await mx(p, bid, "image", "Stacks", "Tools", "Make substack…"); await p.fill("#suS", "5-4"); await p.fill("#suN", "Ends"); await p.check("#suD"); await W(p, 200); await ok(p);
  const s2 = await bk("Ends");
  check("5-4 taken out: the two in that order, three left in the stack", s2 && same(s2.sheets[0].z, sheets[4].z) && same(s2.sheets[1].z, sheets[3].z) && (await src()).sheets.map(s => s.id).join() === ids.slice(0, 3).join());
  await p.keyboard.press("Control+z"); await W(p, 900);
  check("one undo puts both right", !(await bk("Ends")) && (await src()).sheets.map(s => s.id).join() === ids.join());
  // Reverse
  await mx(p, bid, "image", "Stacks", "Tools", "Reverse");
  check("Reverse: the last slice first, each keeping its depth", (await src()).sheets.map(s => s.id).join() === ids.slice().reverse().join() && /1\/5/.test(await sliceNo(p, bid)) === /3\.5 µm/.test(await win(p, bid).locator(".mxzlab").innerText()), `${await sliceNo(p, bid)} ${await win(p, bid).locator(".mxzlab").innerText()}`);
  await p.keyboard.press("Control+z"); await W(p, 900);
  check("undone", (await src()).sheets.map(s => s.id).join() === ids.join());
  // Concatenate
  await mx(p, bid, "image", "Stacks", "Tools", "Concatenate…");
  check("Concatenate… lists the stacks of these slices, the one in front first, both ticked", await p.locator(".ccrow").count() === 2 && /^\s*Stack\s+5 slices/.test(await text(p, ".ccrow")) && /5 \+ 3 = 8 slices of 64 × 64/.test(await text(p, "#ccMsg")), (await p.locator(".ccrow").allInnerTexts()).join("|") + await text(p, "#ccMsg"));
  await p.screenshot({ path: process.env.SHOT ? process.env.SHOT + "/concat.png" : undefined });
  await p.locator("[data-ccup]:not([disabled])").first().click(); await W(p, 250);
  check("the arrow puts the other first", /Stack part/.test(await text(p, ".ccrow")) && /3 \+ 5 = 8/.test(await text(p, "#ccMsg")), await text(p, "#ccMsg"));
  await p.locator(".ccrow input").first().uncheck(); await W(p, 200);
  check("one stack alone is refused in words", await p.locator("#formOk").isDisabled() && /two stacks/.test(await text(p, "#ccMsg")), await text(p, "#ccMsg"));
  await p.locator(".ccrow input").first().check(); await p.fill("#ccN", "Both"); await W(p, 200); await ok(p);
  const jn = await bk("Both");
  check("joined: eight slices in that order, the stacks kept", jn && jn.sheets.length === 8 && same(jn.sheets[0].z, sheets[0].z) && same(jn.sheets[2].z, sheets[4].z) && same(jn.sheets[3].z, sheets[0].z) && !!(await bk("Stack part")));
  check("their depths would go back and forth, so the slices are numbered", await win(p, jn.id).locator(".mxzlab").innerText().then(t => !/µm/.test(t)), await win(p, jn.id).locator(".mxzlab").innerText());
  // Combine with the substack: where it has no slice the cells are empty
  await mx(p, bid, "image", "Stacks", "Tools", "Combine…");
  const opt = await p.locator("#cbB option").allInnerTexts(); await p.selectOption("#cbB", { index: opt.findIndex(t => /^Stack part/.test(t)) }); await W(p, 200);
  check("Combine… says what comes of it", /5 slices of 64 × 128; from slice 4 on one side is empty/.test(await text(p, "#cbMsg")), await text(p, "#cbMsg"));
  await p.fill("#cbN", "Beside"); await ok(p);
  const cb = await bk("Beside"), L = cb && cb.sheets, row = (s, r, a, b) => s.z.slice(r * s.nx + a, r * s.nx + b);
  const rows = Array.from({ length: 64 }, (_, r) => r), sub = [0, 2, 4];
  check("side by side: every slice's left half the stack's, its right half the other's, empty where there is none", L && L.length === 5 && L[0].nx === 128 && L[0].ny === 64 && L.every((s, k) => rows.every(r => same(row(s, r, 0, 64), sheets[k].z.slice(r * 64, r * 64 + 64)) && (k < 3 ? same(row(s, r, 64, 128), sheets[sub[k]].z.slice(r * 64, r * 64 + 64)) : row(s, r, 64, 128).every(v => v == null)))));
  await mx(p, bid, "image", "Stacks", "Tools", "Combine…"); await p.selectOption("#cbB", { index: opt.findIndex(t => /^Stack part/.test(t)) }); await p.selectOption("#cbV", "v"); await W(p, 200);
  check("one above the other: 128 × 64", /5 slices of 128 × 64/.test(await text(p, "#cbMsg")), await text(p, "#cbMsg")); await p.fill("#cbN", "Above"); await ok(p);
  const ab = await bk("Above");
  check("the stack above, the other below it", ab && ab.sheets[0].ny === 128 && same(ab.sheets[0].z.slice(64 * 64), sheets[0].z) && same(ab.sheets[1].z.slice(0, 64 * 64), sheets[2].z));
  // Z project in groups
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "avg"); await p.fill("#aZPg", "2"); await W(p, 250);
  check("Z project's Groups of: 2 says three images, the last of one slice", /3/.test(await text(p, "#aZPmsg")), await text(p, "#aZPmsg")); await ok(p);
  const zp = (await anas(p, "ijzproject"))[0];
  check("a stack of the groups' averages", zp && zp.sheets.length >= 2 && zp.sheets[0].z.every((v, i) => near(v, Math.fround((sheets[0].z[i] + sheets[1].z[i]) / 2), 1e-7)) && zp.sheets[1].z.every((v, i) => near(v, Math.fround((sheets[2].z[i] + sheets[3].z[i]) / 2), 1e-7)), zp && zp.sheets.length + " " + zp.notes.join("|"));
  await p.reload(); await ready(p); await W(p, 900);
  const B = await books(p);
  check("after a reload every stack is there, and the project's rules hold", ["Stack", "Stack part", "Both", "Beside", "Above"].every(n => B.some(b => b.name === n)) && (await read(p, () => projCheck(P()))).length === 0, B.map(b => b.name).join(","));
});

async function save(p, act) { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), act()]); return [d.suggestedFilename(), readFileSync(await d.path())]; }
await page("Every slice labelled with its depth, on the screen and in the pictures, and a project file", async p => {
  const SB = await theStack(p), bid = SB.id;
  await mx(p, bid, "image", "Stacks", "Label…");
  check("Label… starts with the slice's position, and shows the first and the last", (await p.inputValue("#slT")) === "{z}" && /Slice 1 says “1\.5 µm”, slice 5 “3\.5 µm”\./.test(await text(p, "#slMsg")), await text(p, "#slMsg"));
  await p.fill("#slT", ""); await W(p, 200);
  check("no text is refused in words", await p.locator("#formOk").isDisabled() && /Type a text/.test(await text(p, "#slMsg")));
  await p.fill("#slT", "NV  "); await p.locator('[data-slf="{slice}"]').click(); await p.keyboard.type(" of "); await p.locator('[data-slf="{slices}"]').click(); await p.keyboard.type(", "); await p.locator('[data-slf="{z}"]').click(); await W(p, 200);
  check("the buttons put in what changes", /“NV {1,2}1 of 5, 1\.5 µm”, slice 5 “NV {1,2}5 of 5, 3\.5 µm”/.test(await text(p, "#slMsg")), await text(p, "#slMsg"));
  await p.selectOption("#slP", "lr"); await ok(p);
  const d = (await books(p)).find(b => b.id === bid).draw;
  check("one text for every slice, a drawing like any other, taken up to be moved", d.length === 1 && d[0].k === "text" && /\{z\}/.test(d[0].t) && !d[0].on && await p.locator("#drawBar").isVisible(), JSON.stringify(d));
  await esc(p, 2);
  const corner = async () => read(p, bid => { const c = document.querySelector(`#w-mx-${bid} .mximg canvas`), x = c.getContext("2d"), w = c.width, h = c.height, D = x.getImageData(Math.floor(w * 0.4), Math.floor(h * 0.6), Math.floor(w * 0.58), Math.floor(h * 0.3)).data; let t = 0; for (let i = 0; i < D.length; i += 4) t = (t * 31 + D[i] + D[i + 1] * 3 + D[i + 2] * 7) % 1000000007; return t; }, bid);
  const a = await corner(); await win(p, bid).locator('[data-mxz="next"]').click(); await W(p, 400); const b = await corner();
  check("the next slice is drawn with its own", a !== b);
  await p.screenshot({ path: process.env.SHOT ? process.env.SHOT + "/label.png" : undefined });
  // the label in a picture saved of two slices: the same place, other words
  const pic = async k => { await win(p, bid).locator(".mxzsl").fill(String(k)); await W(p, 400); await mx(p, bid, "file", "Save image as", "PNG (.png)…"); await W(p, 500); const [nm, b] = await save(p, async () => { await p.click("#formOk"); });
    if (process.env.SHOT) writeFileSync(`${process.env.SHOT}/pic${k}.png`, b); const f = K("pngOpen")(new Uint8Array(b)), g = f.pages[0], px = K("imgSeries")(f).at(0, 0), on = []; for (let y = Math.floor(g.h * 0.87); y < g.h * 0.93; y++) for (let x = Math.floor(g.w * 0.62); x < g.w * 0.88; x++) if (px[y * g.w + x] > 250) on.push(y * g.w + x); return { nm, n: on.length, key: on.join() }; };
  const p1 = await pic(1), p5 = await pic(5);
  check("saved as pictures, each slice carries its own words", /\.png$/.test(p1.nm) && p1.n > 100 && p5.n > 100 && p1.key !== p5.key, `${p1.nm}: ${p1.n}, ${p5.nm}: ${p5.n}`);
  const [fn, f] = await save(p, async () => { await p.keyboard.press("Control+s"); });
  check("Ctrl+S: a project file", /\.kurve$/.test(fn) && f.length > 1000, fn);
  await p.setInputFiles("#projFileIn", { name: fn, mimeType: "application/octet-stream", buffer: f }); await W(p, 2500);
  const d2 = (await books(p)).find(b => b.name === "Stack");
  check("opened again the label is there, its words following the slices", d2 && d2.draw.length === 1 && d2.draw[0].t === d[0].t && (await read(p, () => projCheck(P()))).length === 0);
}, { setup: ctx => ctx.addInitScript(() => { delete window.showSaveFilePicker; }) });

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The stack's tools at ${w} px`, async p => {
  const SB = await theStack(p, FILES.slice(0, 3)), bid = SB.id;
  await mx(p, bid, "image", "Duplicate…"); await ok(p);
  for (const path of [["Stacks", "Tools", "Make substack…"], ["Stacks", "Tools", "Concatenate…"], ["Stacks", "Tools", "Combine…"], ["Stacks", "Label…"], ["Stacks", "Z project…"]]) {
    await mx(p, bid, "image", ...path); check(`${path[path.length - 1]} fits the screen`, await fits(p)); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${w}-${path[path.length - 1].replace(/\W/g, "")}.png` }); await p.click("#formCancel"); await W(p, 250); }
  await mx(p, bid, "process", "Filters", "Gaussian blur 3D…"); check("Gaussian blur 3D… fits the screen", await fits(p)); await p.click("#formCancel"); await W(p, 250);
  await mx(p, bid, "image", "Stacks", "Orthogonal views"); await W(p, 700);
  const c = panel(p).locator('[data-srside="v"] canvas'); await c.scrollIntoViewIfNeeded(); await W(p, 300);
  check("both cuts are within the screen", await read(p, () => [...document.querySelectorAll("[data-srside] canvas")].filter(e => e.offsetWidth).every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1 && r.width > 100; })));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${w}-ortho.png` });
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
