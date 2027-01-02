/* Images opened, as Fiji's File › Open and Image Sequence (FIJI_SPEC F.11). A person brings in a stack a microscope wrote with its pixel size and its
   step, sees it in µm, steps through it and reads a slice's position; a photograph in three colours; a camera's picture with no size in it, and gives
   it one from the message; ten files numbered one after the other, which come as one stack in the order of their numbers, kept apart when asked; a
   folder of them dropped with a table beside; files that cannot be opened, each said by name and why. A stack larger than Kurve takes at once asks
   which slices and how fine. The stack is saved as one TIFF and opened again with the same numbers in the same places; all of it undone, and there
   after a reload and in a project file. Then the dialog at 1024 and 390 px. Files of tools/ref/tiff (tifffile's and Pillow's) and made here.
   Usage: node tools/flows/images.mjs [kurve.html] */
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs"; import { join } from "node:path"; import { tmpdir } from "node:os";
import { start, read, W, pickFiles, dropFiles, menu, here, FILE, openProjectFile } from "./lib.mjs"; import { loadKurve } from "../ref/run.mjs";
const { check, page, done, ready } = await start(), K = loadKurve(FILE), open = K("tiffOpen"), ser = K("imgSeries"), T = f => readFileSync(join(here, "..", "ref", "tiff", f)), dir = mkdtempSync(join(tmpdir(), "kimg-")), J = JSON.stringify;
// A small TIFF, 8 bits: `pages` images of w × h. With `same` every page is the one stored, so a huge stack is a small file.
function tif(w, h, pages, at, same) { const n = same ? 1 : pages, px = w * h, ifd = 2 + 8 * 12 + 4, u = Buffer.alloc(8 + n * px + pages * ifd + 2); u.write("II", 0); u.writeUInt16LE(42, 2); const base = 8 + n * px + (n * px & 1); u.writeUInt32LE(base, 4);
  for (let k = 0; k < n; k++) for (let i = 0; i < px; i++) u[8 + k * px + i] = at(i % w, Math.floor(i / w), k);
  for (let k = 0; k < pages; k++) { const o = base + k * ifd; u.writeUInt16LE(8, o); [[256, w], [257, h], [258, 8], [259, 1], [262, 1], [273, 8 + (same ? 0 : k) * px], [278, h], [279, px]].forEach(([t, v], j) => { const e = o + 2 + j * 12; u.writeUInt16LE(t, e); u.writeUInt16LE(4, e + 2); u.writeUInt32LE(1, e + 4); u.writeUInt32LE(v, e + 8); }); u.writeUInt32LE(k < pages - 1 ? o + ifd : 0, o + ifd - 4); }
  return u; }
const books = p => read(p, () => (P().mats || []).map(b => ({ id: b.id, name: b.name, comp: !!(b.comp && b.comp.on), zpos: b.zpos || null, sheets: b.sheets.map(s => ({ name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, xunit: s.xunit || "", zname: s.zname, zunit: s.zunit || "", disp: s.disp || null, z: s.nx * s.ny < 5000 ? s.z : null, meta: s.meta || {} })) })));
const last = async p => (await books(p)).pop(), said = p => read(p, () => document.querySelector("#toastMsg").textContent), act = async (p, words) => { await p.locator("#toastAct:visible, #sbMsg button:visible").filter({ hasText: words }).first().click(); await W(p, 900); };
const want = f => ser(open(new Uint8Array(f))), same = (s, v) => s.z.every((q, i) => q === v[(s.ny - 1 - Math.floor(i / s.nx)) * s.nx + i % s.nx]);

await page("images opened", async p => {
  let f = T("i-stack.tif"), q = want(f); await pickFiles(p, [["NV stack.tif", f]]); await W(p, 700); let b = await last(p);
  check("a stack: one book, a matrix a slice, in order, named after the file", b.name === "NV stack" && b.sheets.length === 5 && b.sheets[0].name === "NV_stack_1" && b.sheets[4].name === "NV_stack_5", J(b.sheets.map(s => s.name)));
  check("every value of every slice, the picture's top row at the largest Y", b.sheets.every((s, k) => same(s, q.at(0, k))));
  check("the file's pixel size and unit: 23 pixels of 0.065 µm, their middles", b.sheets[0].xunit === "µm" && Math.abs(b.sheets[0].x.a - 0.0325) < 1e-9 && Math.abs(b.sheets[0].x.b - 1.4625) < 1e-9, J(b.sheets[0].x));
  check("its display range for every slice, and the slice's own name in its header", b.sheets.every(s => s.disp.lo === 50 && s.disp.hi === 3000) && b.sheets[2].meta.Slice === "slice c", J(b.sheets[2].meta));
  check("the message says what came in", /NV stack: 5 slices of 23 × 17/.test(await said(p)), await said(p));
  await p.locator('[data-mxz="next"]:visible').click(); await p.locator('[data-mxz="next"]:visible').click(); await W(p, 300);
  check("stepped to the third: 0.6 µm, by the file's step", /3\/5/.test(await p.locator(".mxznum:visible").innerText()) && /z position = 0\.6 µm/.test(await p.locator(".mxzlab:visible").innerText()), await p.locator(".mxzlab:visible").innerText());

  f = T("k-rgb.tif"); q = want(f); await pickFiles(p, [["photo.tif", f]]); await W(p, 600); b = await last(p);
  check("a picture in colours: red, green and blue, shown together, each to measure", b.comp && b.sheets.map(s => s.zname).join() === "Red,Green,Blue" && b.sheets.every((s, c) => same(s, q.at(c, 0))) && b.sheets[1].disp.lut === "ij:green" && b.sheets[1].disp.hi === 255, J(b.sheets.map(s => [s.zname, s.disp])));
  await pickFiles(p, [["grey.png", T("g-uint16.png")]]); await W(p, 600); b = await last(p); check("a PNG of 16 bits keeps its 16 bits", b.sheets.length === 1 && Math.max(...b.sheets[0].z) > 20000, Math.max(...b.sheets[0].z));

  await pickFiles(p, [["camera.tif", tif(64, 48, 1, (x, y) => (x * 3 + y) % 250)]]); await W(p, 600); check("no pixel size in the file: said, with a way to give one", /camera: 64 × 48, no pixel size in the file/.test(await said(p)), await said(p));
  await act(p, "Set scale"); await p.fill("#ssD", "10"); await p.fill("#ssK", "2.5"); await p.fill("#ssU", "um"); await p.click("#formOk"); await W(p, 700); b = await last(p); check("…ten pixels are 2.5 µm", Math.abs((b.sheets[0].x.b - b.sheets[0].x.a) / 63 - 0.25) < 1e-9, J(b.sheets[0].x));

  const n0 = (await books(p)).length, seq = [3, 1, 10, 2, 9, 4, 5, 6, 7, 8].map(k => [`run_${k}.tif`, tif(20, 12, 1, (x, y) => (x + y + 10 * k) % 256)]); await pickFiles(p, seq); await W(p, 900); b = await last(p);
  check("ten numbered files: one stack, 10 after 9", (await books(p)).length === n0 + 1 && b.name === "run" && b.sheets.length === 10 && b.sheets.map(s => s.meta.File).join() === [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `run_${k}.tif`).join() && b.sheets[9].z[0] === (11 + 100) % 256, J([b.name, b.sheets.map(s => s.meta.File)]));
  check("…more than eight slices: the one shown has the only tab", await p.locator("#w-mx-" + b.id + " .mxtabs [data-mxs]").count() === 1);
  await act(p, "Keep them apart"); await W(p, 800); let L = await books(p); check("kept apart: ten images of their own", L.length === n0 + 10 && L.slice(n0).every(q => q.sheets.length === 1) && L[n0 + 9].name === "run_10", J(L.slice(n0).map(q => q.name)));
  await p.keyboard.press("Control+z"); await W(p, 800); check("one step of undo takes all ten back", (await books(p)).length === n0);

  await pickFiles(p, [["a_1.tif", tif(20, 12, 1, () => 3)], ["a_2.tif", tif(20, 12, 1, () => 4)]]); await W(p, 800); L = await books(p); check("two files are two images", L.length === n0 + 2 && L[n0].name === "a_1"); await p.keyboard.press("Control+z"); await W(p, 600);
  await pickFiles(p, [["packed.tif", T("x-jpeg.tif")]]); await W(p, 700); check("one it cannot open: by name, why, and what to do", /Not opened: packed\.tif: its images are packed as JPEG: save it uncompressed/.test(await said(p)), await said(p));
  await pickFiles(p, [["half.tif", T("x-short.tif")], ["good.tif", T("v-uint16.tif")]]); await W(p, 800); check("one of two damaged: the other opens, and both are said", (await last(p)).name === "good" && /good: 23 × 17\. Not opened: half/.test(await said(p)), await said(p));
  check("nothing of it broke the project's own table", await read(p, () => (P().cols || []).length) >= 0 && (await books(p)).length === n0 + 1);
}, { vw: { width: 1440, height: 900 } });

await page("a folder, a stack too large, saved and back", async p => {
  // images and a table dropped together on the Explorer's folder
  await p.locator("#xplTree .xr").first().click({ button: "right" }); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /New folder/ }).first().click(); await W(p, 300); if (await p.locator("#formModal:visible input[type=text]").count()) { await p.locator("#formModal input[type=text]").first().fill("Day 1"); await p.click("#formOk"); } await W(p, 500); await p.keyboard.press("Enter"); await W(p, 300);
  const fold = await read(p, () => treeOf().folders.map(f => f.id)); await pickFiles(p, [["run_1.tif", tif(8, 6, 1, () => 1)], ["run_2.tif", tif(8, 6, 1, () => 2)], ["run_3.tif", tif(8, 6, 1, () => 3)], ["table.csv", Buffer.from("x,y\n1,2\n2,4\n3,5\n4,8\n")]]); await W(p, 1500);
  if (await p.locator("#impModal:visible").count()) { await p.locator("#impModal:visible #impGo, #impModal:visible .btn.primary").last().click(); await W(p, 900); }
  let L = await books(p); check("images and a table chosen together: the stack and the columns", L.length === 1 && L[0].sheets.length === 3 && await read(p, () => P().cols.some(c => c.data && c.data[3] === 8)), J(L.map(b => [b.name, b.sheets.length])));
  check("filed in the folder worked in", !fold.length || await read(p, () => Object.keys(treeOf().at).some(k => k.startsWith("mx:"))));

  const big = join(dir, "long run.tif"); writeFileSync(big, tif(1024, 1024, 900, (x, y) => (x ^ y) & 255, true)); await p.setInputFiles("#fileIn", big); await p.waitForSelector("#igA", { timeout: 20000 });
  check("a stack of 944 million values asks: which slices, how fine", /900 slices of 1024 × 1024: 944 million values\. Kurve opens 32 million at a time/.test(await p.locator(".imgask").innerText()), await p.locator(".imgask").innerText());
  const s0 = await p.locator("#igMsg").innerText(), ok = async () => !(await p.locator("#formOk").isDisabled()); check("what it proposes fits", await ok() && !/too many/.test(s0), s0);
  await p.fill("#igE", "1"); await p.selectOption("#igN", "1"); await W(p, 150); check("all of it is too many: said, and no Open", /900 slices of 1024 × 1024: 944 million values, too many/.test(await p.locator("#igMsg").innerText()) && !(await ok()), await p.locator("#igMsg").innerText());
  await p.fill("#igA", "11"); await p.fill("#igB", "950"); await W(p, 150); check("a slice that is not there: said", /The slices are 1 to 900/.test(await p.locator("#igMsg").innerText()) && !(await ok())); await p.fill("#igB", "50"); await p.fill("#igE", "10"); await p.selectOption("#igN", "4"); await W(p, 150); check("slices 11 to 50, every tenth, four cells by four averaged", /4 slices of 256 × 256: 262,144 values\./.test(await p.locator("#igMsg").innerText()), await p.locator("#igMsg").innerText());
  await p.click("#formOk"); await p.waitForFunction(() => P().mats.length === 2, null, { timeout: 30000 }); await W(p, 500); let b = await last(p); const z = await read(p, () => P().mats[1].sheets[1].z.slice(0, 3)), avg = (X, Y) => { let t = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) t += ((X * 4 + i) ^ (Y * 4 + j)) & 255; return t / 16; };
  check("…the four, each cell the mean of its sixteen, in the same field of view", b.sheets.length === 4 && b.sheets[0].nx === 256 && [0, 1, 2].every(i => z[i] === avg(i, 255)) && b.sheets[0].x.a === 2 && b.sheets[0].x.b === 1022 && b.sheets[1].name === "long_run_021", J([z, avg(0, 255), b.sheets[0].x, b.sheets.map(s => s.name)]));

  // saved as one file, and back
  await pickFiles(p, [["focus.tif", T("i-stack.tif")]]); await W(p, 700); const a = await last(p), [dl] = await Promise.all([p.waitForEvent("download"), menu(p, "file", "Save image as", "TIFF (.tif)")]); const out = join(dir, "focus.tif"); await dl.saveAs(out); await W(p, 400);
  check("the whole stack is one TIFF", dl.suggestedFilename() === "focus.tif" && /Saved focus\.tif: 5 slices/.test(await said(p)) && want(readFileSync(out)).n === 5, await said(p));
  await p.setInputFiles("#fileIn", out); await W(p, 1000); b = await last(p); check("opened again: the same numbers in the same places, the same step", b.name === "focus (2)" && b.sheets.length === 5 && b.sheets.every((s, k) => J(s.z) === J(a.sheets[k].z) && Math.abs(s.x.a - a.sheets[k].x.a) < 1e-12 && Math.abs(s.y.b - a.sheets[k].y.b) < 1e-12 && s.disp.hi === 3000) && Math.abs(b.zpos.d - 0.3) < 1e-12, J([b.name, b.zpos, b.sheets[0].x]));
  const [d2] = await Promise.all([p.waitForEvent("download"), menu(p, "file", "Save image as", "TIFF of this slice")]); const o2 = join(dir, "one.tif"); await d2.saveAs(o2); check("one slice alone too", want(readFileSync(o2)).n === 1);

  const before = J(await books(p)); await p.reload(); await ready(p); await W(p, 600); check("there after a reload", J(await books(p)) === before);
  const [d3] = await Promise.all([p.waitForEvent("download"), menu(p, "file", "Save project…")]), pf = join(dir, "p.kurve"); await d3.saveAs(pf); const old = await read(p, () => S.pid); await openProjectFile(p, pf);
  await p.waitForFunction(o => S.pid !== o && P() && P().mats && P().mats.length === 4, old, { timeout: 20000 }); check("and in a project file", J((await books(p)).map(b => b.sheets)) === J(JSON.parse(before).map(b => b.sheets)));
}, { vw: { width: 1440, height: 900 }, setup: ctx => ctx.addInitScript(() => { delete window.showSaveFilePicker; }) });

for (const [w, h] of [[1024, 700], [390, 800]]) await page(`${w} px`, async p => {
  const big = join(dir, "long run.tif"); await p.setInputFiles("#fileIn", big); await p.waitForSelector("#igA", { timeout: 20000 }); await W(p, 300);
  const r = await p.locator("#formModal .sheet").boundingBox(), cut = await p.locator("#formModal .imgask label, #formModal .imgask p, #formModal .imgask input, #formModal .imgask select").evaluateAll(l => l.filter(e => e.scrollWidth > e.clientWidth + 2).map(e => e.id || e.textContent)); check("the question fits", r.x >= 0 && r.x + r.width <= w + 1 && !cut.length, J([r, cut]));
  await p.locator("#formCancel").click(); await W(p, 400); check("cancelled: nothing made", !(await books(p)).length); await pickFiles(p, [["NV stack.tif", T("i-stack.tif")]]); await W(p, 700); check("a stack opens, its player in sight", await p.locator('[data-mxz="play"]:visible').count() === 1);
}, { vw: { width: w, height: h } });
await done();
