/* Image › Stacks on a z series of confocal scans (FIJI_SPEC F.5, its first half). A person imports five of qudi's scans of NV centres taken
   at z = 1.5 to 3.5 µm, a file each, and finds Image › Stacks in the matrix window where Fiji has it, its items in ImageJ's order; gathers
   the five into one stack with Images to stack… (they move into it as they are), and steps through its slices with the slider, the keys
   (> and . on, < and , back, Alt ten) and the animation (\); the slices' positions are the scans' own, from their headers. Z project… makes
   the brightest, the average and, over slices 2 to 4, the standard deviation, each the cells Kurve's pure kind gives; a cell of a slice
   cleared leaves the sum's cell empty and says so, and Leave empty cells out works it out. Plot Z-axis profile of a rectangle round an
   emitter plots its mean against z in µm, the means the kind's; Image › Properties spaces the slices evenly and the profile follows; a
   slice added follows into the projections; Brightness/Contrast's All slices shows every slice in one range; Stack to images takes it
   apart and Undo puts it back; a reload. Then (F.5's second half) Make montage… from ImageJ's defaults with a border and labels, every
   cell the kind's and the border ImageJ's white (the display's highest); Reslice… along a line drawn, two slices stretched by the slices'
   0.5 µm spacing, and of the whole matrix from the top without interpolation, 64 slices named and placed; a cell cleared followed by both;
   Images to stack… of the scan and a smaller duplicate, scaled to the largest, the duplicate's cells ImageJ's resize; Undo, a reload.
   Then the dialogs at 1024 and 390 px.
   Usage: node tools/flows/stacks.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE, mxMb } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV0 = readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8");
// The scan at another z: the emitters in focus at 2.5 µm (a Gaussian of 0.6 µm), the background of 1200 c/s kept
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
async function toFront(p, bid) { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (/\bfront\b/.test(await b.getAttribute("class") || "")) return;
  if (await b.isVisible()) { await b.click(); await W(p, 400); return; }
  const t = await b.getAttribute("title"); await p.locator("[data-tk-more]").click(); await W(p, 250); await item(p, t).click(); await W(p, 400); }
async function mx(p, bid, k, ...path) { await toFront(p, bid); await p.locator(mxMb(k)).click(); await W(p, 250);
  for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); }
  await item(p, path[path.length - 1]).click(); await W(p, 900); }
async function labels(p, bid, k, ...path) { await toFront(p, bid); await p.locator(mxMb(k)).click(); await W(p, 250);
  for (const w of path) { await item(p, w).hover(); await W(p, 350); }
  return p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts(); }
const esc3 = async p => { for (let i = 0; i < 3; i++) await p.keyboard.press("Escape"); await W(p, 200); };
const ok = async p => { await p.click("#formOk"); await W(p, 1300); };
const books = p => read(p, () => (P().mats || []).map(b => ({ id: b.id, name: b.name, zpos: b.zpos || null, sheets: b.sheets.map(s => ({ id: s.id, name: s.name, nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, disp: s.disp || null, meta: s.meta || null, ana: s.ana || null })) })));
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat)), s = b && b.sheets[0];
  return { id: a.id, p: a.p, sid: s && s.id, name: s && s.name, z: s && s.z, notes: a.res && a.res.notes || [], err: a.res && a.res.err,
    cols: (P().cols || []).filter(c => c.ana === a.id).map(c => ({ k: c.ak, name: c.name, unit: c.unit, role: c.role, data: c.data, of: c.of })) };
}), kind);
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i] || v == null && b[i] == null);
// What Kurve's kinds give for the stack's slices (positions zv, named zn in zu)
const insOf = (sheets, zn, zu, zv) => sheets.map((s, k) => ({ id: "mat:" + s.id, name: s.name, which: "s", k, zv: zv ? zv[k] : k + 1, zn, zu, book: "Stack",
  mat: { nx: s.nx, ny: s.ny, xs: MA(s.xs, s.nx), ys: MA(s.ys, s.ny), z: s.z, zname: "Z", zunit: "c/s" } }));
const proj = (sheets, p) => KINDS.ijzproject.run(insOf(sheets, "Slice", ""), p).mat.z;
const slider = p => p.locator(".mxwin:not([hidden]) .mxstk:not([hidden])").first();
const sliceLab = async (p, bid) => `${(await win(p, bid).locator(".mxznum").innerText()).trim()} · ${(await win(p, bid).locator(".mxzlab").innerText()).trim()}`;

await page("A z series of confocal scans made a stack, stepped through, projected and profiled, each as ImageJ gives it", async p => {
  await pickFiles(p, FILES); await W(p, 2000);
  let B = await books(p);
  check("five scans come in, a book each", B.length === 5 && B.every(b => b.sheets.length === 1 && b.sheets[0].nx === 64), B.map(b => b.sheets.length).join(","));
  const b0 = B[0].id;
  const st = await labels(p, b0, "image", "Stacks");
  check("Image › Stacks in ImageJ's order: Add slice, Delete slice, Next, Previous, Set slice…, Images to stack…, Stack to images, Make montage…, Reslice…, Orthogonal views, Z project…, Plot Z-axis profile, Measure stack, Label…, Statistics, Animation, Tools",
    st.slice(0, 17).join("|") === "Add slice|Delete slice…|Next slice|Previous slice|Set slice…|Images to stack…|Stack to images|Make montage…|Reslice…|Orthogonal views|Z project…|Plot Z-axis profile|Measure stack|Label…|Statistics|Animation|Tools", st.join("|"));
  await esc3(p);
  const img = await labels(p, b0, "image");
  check("Stacks comes after Color, as Fiji's Image menu has it", img.indexOf("Stacks") === img.indexOf("Color") + 1, img.join("|"));
  await esc3(p);

  // Images to Stack: every scan alone in its book ticked, they move into the new book
  await mx(p, b0, "image", "Stacks", "Images to stack…");
  const ticked = await p.locator("#formBody [data-its]:checked").count();
  check("Images to stack… ticks the five scans, and names the stack Stack", ticked === 5 && (await p.inputValue("#itsN")) === "Stack", ticked);
  check("it says they move into it", /moved into it/.test(await p.locator("#itsMsg").innerText()), await p.locator("#itsMsg").innerText());
  await ok(p);
  B = await books(p);
  const SB = B.find(b => b.name === "Stack");
  check("one book, Stack, of five slices, the scans moved into it (their ids kept)", B.length === 1 && SB && SB.sheets.length === 5 && SB.sheets.every((s, k) => s.z === undefined || s.nx === 64), B.map(b => b.name + ":" + b.sheets.length).join(","));
  const bid = SB.id, sheets = SB.sheets;
  await W(p, 600);
  check("the slider shows under the image, at the first slice, its z from the scan's header", await slider(p).isVisible() && /^1\/5 · .* · z = 1\.5 µm$/.test(await sliceLab(p, bid)), await sliceLab(p, bid));
  check("the size line names the slice first, as ImageJ's subtitle", /^1\/5; /.test(await win(p, bid).locator(".mxdim").innerText()), await win(p, bid).locator(".mxdim").innerText());

  // The keys and the slider
  await win(p, bid).locator(".mximg").click({ position: { x: 20, y: 20 } }); await W(p, 200); await p.keyboard.press("Escape");
  await p.keyboard.press("."); await W(p, 300);
  check(". goes to the next slice", /^2\/5 .* z = 2 µm$/.test(await sliceLab(p, bid)), await sliceLab(p, bid));
  await p.keyboard.press(">"); await W(p, 300); await p.keyboard.press(","); await W(p, 300);
  check("> on and , back", /^2\/5/.test(await sliceLab(p, bid)), await sliceLab(p, bid));
  await p.keyboard.press("Alt+."); await W(p, 300);
  check("Alt+. ten on stops at the last", /^5\/5 .* z = 3\.5 µm$/.test(await sliceLab(p, bid)), await sliceLab(p, bid));
  await win(p, bid).locator('[data-mxz="prev"]').click(); await W(p, 300);
  check("the ◀ button goes back one", /^4\/5/.test(await sliceLab(p, bid)), await sliceLab(p, bid));
  await win(p, bid).locator(".mxzsl").fill("3"); await W(p, 400);
  check("the slider to 3 shows the third scan", (await sliceLab(p, bid)).startsWith(`3/5 · ${sheets[2].name} · `), await sliceLab(p, bid));
  // The animation
  await win(p, bid).locator(".mximg").focus(); await p.keyboard.press("\\"); await W(p, 1000);
  const moved = await sliceLab(p, bid); await p.keyboard.press("\\"); await W(p, 300);
  const stopped = await sliceLab(p, bid); await W(p, 600);
  check("\\ plays the slices, and \\ again stops them", !/^3\/5/.test(moved) && stopped === await sliceLab(p, bid), moved + " / " + stopped);

  // Z project: the brightest, the average, the SD over 2 to 4
  await mx(p, bid, "image", "Stacks", "Z project…");
  check("Z project… offers the stack of five and ImageJ's six projections", /Stack: 5 slices of 64 × 64/.test(await p.locator("#aZPm option:checked").innerText()) && (await p.locator("#aZPo option").allInnerTexts()).join("|") === "Average Intensity|Max Intensity|Min Intensity|Sum Slices|Standard Deviation|Median");
  await p.selectOption("#aZPo", "max"); await W(p, 200);
  check("its note gives ImageJ's command", /run\("Z Project\.\.\.", "projection=\[Max Intensity\]"\);/.test(await p.locator("#aZPmsg").innerText()), await p.locator("#aZPmsg").innerText());
  await ok(p);
  let ZP = await anas(p, "ijzproject");
  check("Max Intensity: a matrix MAX_Stack, each cell the kind's", ZP.length === 1 && /^MAX_Stack/.test(ZP[0].name) && same(ZP[0].z, proj(sheets, { method: "max" })), ZP[0] && ZP[0].name);
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "avg"); await ok(p);
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "sd"); await p.fill("#aZPa", "2"); await p.fill("#aZPb", "4"); await W(p, 200);
  check("a range of slices in the command", /start=2 stop=4 projection=\[Standard Deviation\]/.test(await p.locator("#aZPmsg").innerText()), await p.locator("#aZPmsg").innerText());
  await ok(p);
  ZP = await anas(p, "ijzproject");
  check("Average and the SD of slices 2 to 4, each the kind's", ZP.length === 3 && same(ZP[1].z, proj(sheets, { method: "avg" })) && same(ZP[2].z, proj(sheets, { method: "sd", start: 2, stop: 4 })));
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "sd"); await p.fill("#aZPa", "3"); await p.fill("#aZPb", "3"); await W(p, 200);
  check("an SD of one slice refused in words", /two slices or more/.test(await p.locator("#aZPmsg").innerText()) && await p.locator("#formOk").isDisabled(), await p.locator("#aZPmsg").innerText());
  await p.click("#formCancel"); await W(p, 300);

  // A cell of slice 3 cleared: the sum's cell empty and said; Leave empty cells out works it out
  await mx(p, bid, "image", "Stacks", "Set slice…"); await p.fill("#ssN", "3"); await ok(p);
  await win(p, bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, bid).locator(".mxgrid").focus(); await p.keyboard.press("Delete"); await W(p, 1200);
  const s3 = (await books(p)).find(b => b.id === bid).sheets[2];
  check("the cell is cleared in the third slice", s3.z[0] == null, s3.z[0]);
  await win(p, bid).locator('[data-mxv="img"]').click(); await W(p, 300);
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "sum"); await p.fill("#aZPa", ""); await p.fill("#aZPb", ""); await ok(p);
  ZP = await anas(p, "ijzproject"); let sumA = ZP[ZP.length - 1];
  const sh2 = (await books(p)).find(b => b.id === bid).sheets;
  check("Sum Slices: the cell empty in a slice left empty, and said", sumA.z[0] == null && sumA.notes.some(n => /left empty: ImageJ's sum is NaN there/.test(n)) && same(sumA.z, proj(sh2, { method: "sum" })), sumA.notes.join(" | "));
  await mx(p, bid, "image", "Stacks", "Z project…"); await p.selectOption("#aZPo", "sum"); await p.check("#aZPk"); await ok(p);
  ZP = await anas(p, "ijzproject"); sumA = ZP[ZP.length - 1];
  check("with Leave empty cells out, the four slices' sum there", sumA.z[0] === proj(sh2, { method: "sum", skip: true })[0] && sumA.z[0] != null);
  check("the other projections followed the cleared cell", same(ZP[0].z, proj(sh2, { method: "max" })) && same(ZP[1].z, proj(sh2, { method: "avg" })));

  // Plot Z-axis profile of a rectangle round an emitter
  await toFront(p, bid); await p.locator('#mxTools [data-mxt="rect"]').click(); await W(p, 200);
  const box = await win(p, bid).locator(".mximg canvas").boundingBox();
  await p.mouse.move(box.x + box.width * 0.30, box.y + box.height * 0.30); await p.mouse.down(); await p.mouse.move(box.x + box.width * 0.42, box.y + box.height * 0.42, { steps: 6 }); await p.mouse.up(); await W(p, 400);
  await mx(p, bid, "image", "Stacks", "Plot Z-axis profile"); await W(p, 800);
  let ZF = await anas(p, "ijzprofile");
  const a = ZF[0], col = k => a && a.cols.find(c => c.k === k);
  check("Plot Z-axis profile: a profile of the rectangle, plotted at once", ZF.length === 1 && a.p.region === "rect" && await read(p, () => (P().graphs || []).length) >= 1, a && a.p.region);
  const zv = ZS.slice(), want = KINDS.ijzprofile.run(insOf(sh2, "z", "µm", zv), a.p).tables[0].cols.find(c => c.k === "mean").vals;
  check("each slice's mean the kind's, against z in µm from the headers", col("mean") && same(col("mean").data, want) && col("z") && col("z").role === "x" && col("z").name === "z (µm)" && col("z").data.every((v, i) => Math.abs(v - zv[i]) < 1e-12), col("z") && JSON.stringify(col("z").data));
  check("the emitter's mean is highest in focus, at 2.5 µm", col("mean") && col("mean").data.indexOf(Math.max(...col("mean").data)) === 2, col("mean") && col("mean").data.join(","));

  // Properties: the slices evenly spaced, and the profile follows
  await mx(p, bid, "image", "Properties…");
  check("Properties shows the stack's slices, at their header field", await p.locator("#mdKb").isVisible() && (await p.inputValue("#mdKb")) === "key", await p.inputValue("#mdKb"));
  await p.selectOption("#mdKb", "step"); await p.fill("#mdK0", "0"); await p.fill("#mdKd", "0.5"); await p.fill("#mdKn", "depth"); await W(p, 200); await ok(p);
  ZF = await anas(p, "ijzprofile");
  const zc = ZF[0].cols.find(c => c.k === "z");
  check("evenly spaced from 0 by 0.5: the profile's X follows, named depth, in µm", zc && same(zc.data, [0, 0.5, 1, 1.5, 2]) && zc.name === "depth (µm)", zc && JSON.stringify([zc.name, zc.unit, zc.data]));
  check("the slider says the new position", / · depth = /.test(await sliceLab(p, bid)), await sliceLab(p, bid));

  // A slice added: empty, so every cell's SD is left empty, said; the maximum is the same
  await mx(p, bid, "image", "Stacks", "Add slice"); await W(p, 800);
  B = await books(p); const sh3 = B.find(b => b.id === bid).sheets;
  check("Add slice: an empty slice after the one shown, six now", sh3.length === 6 && sh3[3].z.every(v => v == null), sh3.length);
  ZP = await anas(p, "ijzproject");
  check("the projections follow it: the maximum the same", same(ZP[0].z, proj(sh2, { method: "max" })) && same(ZP[0].z, proj(sh3, { method: "max" })));
  await mx(p, bid, "image", "Stacks", "Delete slice…"); await p.click("#dlgOk"); await W(p, 900);
  check("Delete slice: five again", (await books(p)).find(b => b.id === bid).sheets.length === 5);

  // Brightness/Contrast's All slices
  await win(p, bid).locator(".mximg").focus(); await p.keyboard.press("c"); await W(p, 400);
  await p.locator('[data-bca="auto"]').click(); await W(p, 500);
  await p.locator('[data-bca="all"]').click(); await W(p, 700);
  const ds = (await books(p)).find(b => b.id === bid).sheets.map(s => JSON.stringify(s.disp));
  check("All slices: every slice in the range Auto set", ds.every(d => d === ds[0]) && /"lo":/.test(ds[0]), ds[0]);

  // Stack to images, and undo
  await mx(p, bid, "image", "Stacks", "Stack to images"); await W(p, 800);
  const own = async () => (await books(p)).filter(b => !b.sheets.some(s => s.ana));
  check("Stack to images: five books again, a scan each", (await own()).length === 5 && (await own()).every(b => b.sheets.length === 1), (await own()).map(b => b.name).join(","));
  await p.keyboard.press("Control+z"); await W(p, 900);
  check("Undo: the stack again", (await own()).length === 1 && (await own())[0].sheets.length === 5);

  // A reload
  const n = (await anas(p, "ijzproject")).length + (await anas(p, "ijzprofile")).length;
  await p.reload(); await ready(p); await W(p, 800);
  check(`after a reload the ${n} results are there, and the slices' positions`, (await anas(p, "ijzproject")).length + (await anas(p, "ijzprofile")).length === n && (await books(p)).find(b => b.name === "Stack").zpos && (await books(p)).find(b => b.name === "Stack").zpos.by === "step");
  check("the project's rules hold", (await read(p, () => projCheck(P()))).length === 0);
});

// What the stacks' analyses made: each analysis's settings, report, notes and its book's every matrix
const anaBooks = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat));
  return { id: a.id, p: a.p, err: a.res && a.res.err, notes: a.res && a.res.notes || [], report: a.res && a.res.report, bid: b && b.id, zpos: b && b.zpos || null,
    sheets: b ? b.sheets.map(s => ({ id: s.id, name: s.name, nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, xname: s.xname, yname: s.yname })) : [] };
}), kind);
// The kinds' inputs with the slices' units, as the page gives them
const insU = (sheets, zn, zu, zv) => insOf(sheets, zn, zu, zv).map(q => Object.assign(q, { mat: Object.assign(q.mat, { xunit: "µm", yunit: "µm", xname: "x position", yname: "y position" }) }));
const scaled = (s, Wd, Hd, interp) => { const I = K("ijImage")({ nx: s.nx, ny: s.ny, xs: MA(s.xs, s.nx), ys: MA(s.ys, s.ny), z: s.z }, true), r = K("ijResize")(I.v, s.nx, s.ny, Wd, Hd, interp);
  const xI = px => I.xs[I.G.col(px)], yI = py => I.ys[I.G.row(py)], sp = (a, b, k, n) => n > 1 ? a + (b - a) * k / (n - 1) : a;
  return K("ijOut")(I.G, r, Wd, Hd, px => sp(xI(0), xI(s.nx - 1), px, Wd), py => sp(yI(0), yI(s.ny - 1), py, Hd)).z; };
const drag = async (p, bid, tool, a, b) => { await toFront(p, bid); await p.locator(`#mxTools [data-mxt="${tool}"]`).click(); await W(p, 200);
  const box = await win(p, bid).locator(".mximg canvas").boundingBox();
  await p.mouse.move(box.x + box.width * a[0], box.y + box.height * a[1]); await p.mouse.down(); await p.mouse.move(box.x + box.width * b[0], box.y + box.height * b[1], { steps: 8 }); await p.mouse.up(); await W(p, 400); };

await page("A stack made a montage and resliced, and scans of two sizes stacked by scaling, each as ImageJ gives it", async p => {
  await pickFiles(p, FILES); await W(p, 2000);
  let B = await books(p); await mx(p, B[0].id, "image", "Stacks", "Images to stack…"); await ok(p);
  B = await books(p); const SB = B.find(b => b.name === "Stack"), bid = SB.id, sheets = SB.sheets;

  // Make Montage: ImageJ's defaults for five slices 64 wide (3 × 2 at a scale of 1), a border of 2, labelled
  await mx(p, bid, "image", "Stacks", "Make montage…");
  const v = async id => p.inputValue(id);
  check("Make montage… starts from ImageJ's defaults: 3 columns, 2 rows, scale 1, slices 1 to 5, every one, no border",
    [await v("#aMOc"), await v("#aMOr"), await v("#aMOs"), await v("#aMOa"), await v("#aMOb"), await v("#aMOi"), await v("#aMOw")].join(",") === "3,2,1,1,5,1,0",
    [await v("#aMOc"), await v("#aMOr"), await v("#aMOs"), await v("#aMOa"), await v("#aMOb")].join(","));
  await p.fill("#aMOw", "2"); await p.check("#aMOl"); await W(p, 250);
  check("its note gives the montage's size with the border", /a montage of 130 × 196/.test(await p.locator("#aMOmsg").innerText()), await p.locator("#aMOmsg").innerText());
  await ok(p);
  let MO = await anaBooks(p, "ijmontage"); const m = MO[0];
  check("a montage of 130 × 196 in a book of its own, its window open", m && m.sheets.length === 1 && m.sheets[0].nx === 196 && m.sheets[0].ny === 130 && await read(p, id => winOpen("mx-" + id), m.bid), m && m.err);
  const mw = KINDS.ijmontage.run(insU(sheets, "z", "µm", ZS), m.p).mat.z;
  check("every cell the kind's: each slice in its tile, the spare tile 0, the border the display's highest", same(m.sheets[0].z, mw));
  const hi = Math.fround(Math.max(...sheets[0].z.filter(x => x != null)));
  check("the border holds ImageJ's white on a 32-bit stack, the display's highest value", m.p.fg === hi && m.p.bg === 0 && m.sheets[0].z.filter(x => x === hi).length >= 2 * 130 + 2 * 196 - 8, `${m.p.fg} against ${hi}`);
  check("the labels are kept for the image, a tile each, named after the scans", m.report.mtg.labels && m.report.mtg.tiles.length === 5 && m.report.mtg.tiles[0].label === sheets[0].name);
  check("its report gives ImageJ's command", /run\("Make Montage\.\.\.", "columns=3 rows=2 scale=1 increment=1 border=2 font=12 label"\);/.test(m.report.method), m.report.method.slice(-140));

  // Reslice along a line drawn across an emitter, two slices; then the whole matrix from the top without interpolation
  await drag(p, bid, "line", [0.32, 0.42], [0.68, 0.52]);
  await mx(p, bid, "image", "Stacks", "Reslice…");
  check("Reslice… takes the line drawn, and the slices' own spacing for the output", (await v("#aRSs")) === "line" && (await v("#aRSo")) === "" && /2? ?new slice/.test(await p.locator("#aRSmsg").innerText()), await p.locator("#aRSmsg").innerText());
  await p.fill("#aRSn", "2"); await W(p, 250); await ok(p);
  let RS = await anaBooks(p, "ijreslice"); const r1 = RS[0];
  const k1 = KINDS.ijreslice.run(insU(sheets, "z", "µm", ZS), r1.p);
  const X0 = MA(sheets[0].xs, 64), pw = (X0[63] - X0[0]) / 63, rows = Math.trunc(5 * 0.5 / pw);   // the scan's cells 8/63 µm apart
  check(`two new slices in a book of their own, each ${rows} rows: five slices 0.5 µm apart stretched to the cells' ${pw.toFixed(4)} µm`, r1.sheets.length === 2 && r1.sheets.every(s => s.ny === rows && s.nx === k1.mats[0].nx), r1.sheets.map(s => s.ny + "×" + s.nx).join(", "));
  check("every cell the kind's", r1.sheets.every((s, i) => same(s.z, k1.mats[i].z)));
  const ya = r1.sheets[0].ys;
  check("its Y is z, from 1.5 µm, the first slice's, a cell's width a row, named after the slices' positions", r1.sheets[0].yname === "z" && Math.abs(Math.min(ya.a, ya.b) - 1.5) < 1e-9 && Math.abs(Math.abs(ya.b - ya.a) - (rows - 1) * pw) < 1e-9 && r1.sheets[0].xname === "Distance", JSON.stringify(ya));
  check("the two slices are a stack of their own, 0.5 µm apart across the line", r1.zpos && r1.zpos.by === "step" && Math.abs(r1.zpos.d - 0.5) < 1e-12, JSON.stringify(r1.zpos));
  await mx(p, bid, "image", "Stacks", "Reslice…"); await p.selectOption("#aRSs", "all"); await p.check("#aRSv"); await W(p, 300);
  check("from the top of the whole matrix without interpolation: 64 slices of 5 × 64", /64 new slices of 5 × 64/.test(await p.locator("#aRSmsg").innerText()), await p.locator("#aRSmsg").innerText());
  await ok(p); RS = await anaBooks(p, "ijreslice"); const r2 = RS[1], k2 = KINDS.ijreslice.run(insU(sheets, "z", "µm", ZS), r2.p);
  check("every cell of the 64 slices the kind's, a row a slice", r2.sheets.length === 64 && r2.sheets.every((s, i) => same(s.z, k2.mats[i].z)), r2.sheets.length);
  check("their sheets are named Reslice2_Stack_1 to _64, and placed down the scan's y", r2.sheets[0].name === "Reslice2_Stack_1" && r2.sheets[63].name === "Reslice2_Stack_64" && r2.zpos && r2.zpos.name === "y position" && r2.zpos.d < 0, r2.sheets[0].name + " " + JSON.stringify(r2.zpos));
  check("its report gives ImageJ's command", /run\("Reslice \[\/\]\.\.\.", "output=0\.5 start=Top avoid"\);/.test(r2.report.method), r2.report.method.slice(-90));

  // A cell of the first slice cleared: the montage and the cuts follow
  await toFront(p, bid); await mx(p, bid, "image", "Stacks", "Set slice…"); await p.fill("#ssN", "1"); await ok(p);
  await win(p, bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, bid).locator(".mxgrid").focus(); await p.keyboard.press("Delete"); await W(p, 1500);
  await win(p, bid).locator('[data-mxv="img"]').click(); await W(p, 300);
  const sh2 = (await books(p)).find(b => b.id === bid).sheets;
  MO = await anaBooks(p, "ijmontage"); RS = await anaBooks(p, "ijreslice");
  check("the montage followed the cleared cell", sh2[0].z[0] == null && same(MO[0].sheets[0].z, KINDS.ijmontage.run(insU(sh2, "z", "µm", ZS), MO[0].p).mat.z));
  check("the cut from the top followed it too", same(RS[1].sheets[0].z, KINDS.ijreslice.run(insU(sh2, "z", "µm", ZS), RS[1].p).mats[0].z));

  // Images to stack of two sizes, scaled to the largest: a duplicate of a rectangle beside the first slice
  await drag(p, bid, "rect", [0.3, 0.3], [0.6, 0.55]);
  await mx(p, bid, "image", "Duplicate…"); await ok(p);
  B = await books(p); const dup = [B[B.length - 1].sheets[0]].find(s => !s.ana && s.nx < 64 && s.ny < 64);   // the newest book, the duplicate
  check("a duplicate of the rectangle, smaller than the scan", !!dup, B.slice(-1).map(b => b.name + ":" + b.sheets.map(s => s.name + " " + s.ny + "×" + s.nx + " " + s.ana).join("/")).join(","));
  await mx(p, bid, "image", "Stacks", "Images to stack…");
  await p.locator("#formBody [data-its]").evaluateAll(els => els.forEach(e => { if (e.checked) e.click(); }));
  for (const s of [sh2[1], dup]) await p.locator(`#formBody [data-its="${s.id}"]`).check();
  await p.fill("#itsN", "Scaled"); await p.selectOption("#itsM", "large"); await W(p, 250);
  check("Images to stack… offers Scale (smallest) and Scale (largest), with Bicubic interpolation for them",
    (await p.locator("#itsM option").allInnerTexts()).join("|") === "Copy (center)|Copy (top-left)|Scale (smallest)|Scale (largest)" && await p.locator("#itsB").isVisible() && !await p.locator("#itsE").isVisible(), (await p.locator("#itsM option").allInnerTexts()).join("|"));
  check("its note says the duplicate is scaled to 64 × 64", /scaled to 64 × 64, bilinear/.test(await p.locator("#itsMsg").innerText()), await p.locator("#itsMsg").innerText());
  await ok(p);
  const SC = (await books(p)).find(b => b.name === "Scaled");
  check("a stack of two slices of 64 × 64, copies, the scan kept where it was", SC && SC.sheets.length === 2 && SC.sheets.every(s => s.nx === 64 && s.ny === 64) && (await books(p)).find(b => b.id === bid).sheets.length === 5, SC && SC.sheets.map(s => s.ny + "×" + s.nx).join(","));
  check("the scan's copy is the scan, and the duplicate's every cell ImageJ's resize to 64 × 64, bilinear", same(SC.sheets[0].z, sh2[1].z) && same(SC.sheets[1].z, scaled(dup, 64, 64, "bilinear")));
  const ex1 = SC.sheets[1], dx = MA(dup.xs, dup.nx), sx = MA(ex1.xs, 64);
  check("over the duplicate's own X and Y", Math.abs(sx[0] - dx[0]) < 1e-9 && Math.abs(sx[63] - dx[dup.nx - 1]) < 1e-9, `${sx[0]}…${sx[63]} against ${dx[0]}…${dx[dup.nx - 1]}`);

  // Undo, and a reload
  await p.keyboard.press("Control+z"); await W(p, 900);
  check("Undo: the scaled stack gone", !(await books(p)).some(b => b.name === "Scaled"));
  await p.reload(); await ready(p); await W(p, 800);
  MO = await anaBooks(p, "ijmontage"); RS = await anaBooks(p, "ijreslice");
  check("after a reload the montage and both cuts are there, their matrices too", MO.length === 1 && MO[0].sheets.length === 1 && RS.length === 2 && RS[0].sheets.length === 2 && RS[1].sheets.length === 64);
  check("the project's rules hold", (await read(p, () => projCheck(P()))).length === 0);
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The stack's dialogs at ${w} px`, async p => {
  await pickFiles(p, FILES.slice(0, 3)); await W(p, 1500);
  const b0 = await read(p, () => P().mats[0].id);
  await mx(p, b0, "image", "Stacks", "Images to stack…");
  check("Images to stack… fits the screen", await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
  await ok(p);
  const bid = await read(p, () => P().mats[0].id);
  check("the slider fits the window", await read(p, bid => { const e = document.querySelector(`#w-mx-${bid} .mxstk`), r = e.getBoundingClientRect(), wr = document.querySelector(`#w-mx-${bid}`).getBoundingClientRect(); return !e.hidden && r.right <= wr.right + 1 && r.left >= wr.left - 1; }, bid));
  for (const path of [["Stacks", "Z project…"], ["Stacks", "Make montage…"], ["Stacks", "Reslice…"], ["Properties…"]]) {
    await mx(p, bid, "image", ...path);
    check(`${path[path.length - 1]} fits the screen`, await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
    await p.click("#formCancel"); await W(p, 250);
  }
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
