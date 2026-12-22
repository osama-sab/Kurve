/* Image › Stacks on a z series of confocal scans (FIJI_SPEC F.5, its first half). A person imports five of qudi's scans of NV centres taken
   at z = 1.5 to 3.5 µm, a file each, and finds Image › Stacks in the matrix window where Fiji has it, its items in ImageJ's order; gathers
   the five into one stack with Images to stack… (they move into it as they are), and steps through its slices with the slider, the keys
   (> and . on, < and , back, Alt ten) and the animation (\); the slices' positions are the scans' own, from their headers. Z project… makes
   the brightest, the average and, over slices 2 to 4, the standard deviation, each the cells Kurve's pure kind gives; a cell of a slice
   cleared leaves the sum's cell empty and says so, and Leave empty cells out works it out. Plot Z-axis profile of a rectangle round an
   emitter plots its mean against z in µm, the means the kind's; Image › Properties spaces the slices evenly and the profile follows; a
   slice added follows into the projections; Brightness/Contrast's All slices shows every slice in one range; Stack to images takes it
   apart and Undo puts it back; a reload. Then the dialogs at 1024 and 390 px.
   Usage: node tools/flows/stacks.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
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
async function mx(p, bid, k, ...path) { await toFront(p, bid); await win(p, bid).locator(`[data-mxm="${k}"]`).click(); await W(p, 250);
  for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); }
  await item(p, path[path.length - 1]).click(); await W(p, 900); }
async function labels(p, bid, k, ...path) { await toFront(p, bid); await win(p, bid).locator(`[data-mxm="${k}"]`).click(); await W(p, 250);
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
const sliceLab = async (p, bid) => (await win(p, bid).locator(".mxzlab").innerText()).trim();

await page("A z series of confocal scans made a stack, stepped through, projected and profiled, each as ImageJ gives it", async p => {
  await pickFiles(p, FILES); await W(p, 2000);
  let B = await books(p);
  check("five scans come in, a book each", B.length === 5 && B.every(b => b.sheets.length === 1 && b.sheets[0].nx === 64), B.map(b => b.sheets.length).join(","));
  const b0 = B[0].id;
  const st = await labels(p, b0, "image", "Stacks");
  check("Image › Stacks in ImageJ's order: Add slice, Delete slice, Next, Previous, Set slice…, Images to stack…, Stack to images, Z project…, Plot Z-axis profile, Animation",
    st.slice(0, 10).join("|") === "Add slice|Delete slice…|Next slice|Previous slice|Set slice…|Images to stack…|Stack to images|Z project…|Plot Z-axis profile|Animation", st.join("|"));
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
  await toFront(p, bid); await win(p, bid).locator('[data-mxt="rect"]').click(); await W(p, 200);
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
  await win(p, bid).locator('[data-bca="auto"]').click(); await W(p, 500);
  await win(p, bid).locator('[data-bca="all"]').click(); await W(p, 700);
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

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The stack's dialogs at ${w} px`, async p => {
  await pickFiles(p, FILES.slice(0, 3)); await W(p, 1500);
  const b0 = await read(p, () => P().mats[0].id);
  await mx(p, b0, "image", "Stacks", "Images to stack…");
  check("Images to stack… fits the screen", await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
  await ok(p);
  const bid = await read(p, () => P().mats[0].id);
  check("the slider fits the window", await read(p, bid => { const e = document.querySelector(`#w-mx-${bid} .mxstk`), r = e.getBoundingClientRect(), wr = document.querySelector(`#w-mx-${bid}`).getBoundingClientRect(); return !e.hidden && r.right <= wr.right + 1 && r.left >= wr.left - 1; }, bid));
  for (const path of [["Stacks", "Z project…"], ["Properties…"]]) {
    await mx(p, bid, "image", ...path);
    check(`${path[path.length - 1]} fits the screen`, await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
    await p.click("#formCancel"); await W(p, 250);
  }
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
