/* Drawings on images (FIJI_SPEC F.9), the user's request of 28.12: "I currently want to draw something on the image stack to compare both
   of them, I also want to export these images separately with the drawings". Two of qudi's scans of one place, the second half as bright, in
   a stack: an oval round an emitter drawn with B, seen on both slices; its colour, line and label; an arrow from the line tools, drawn as soon
   as it is let go; a drawing taken up by a press on its line, moved, sized, nudged by the arrows, deleted, each undone; one on a slice alone;
   a text on every slice; Measure leaving the arrow out; the drawings hidden and shown. Then Export › Image sequence…: a file a slice, every
   picture opened again and its pixels looked at (the oval's four sides, the arrow's head, what is on the other slice alone), one contrast for
   both, a selection not drawn yet offered and drawn, one picture through File › Save image as, a reload. A folder written into where the
   browser has one, asked before a file is replaced. The stack taken apart and put together with its drawings; two scans that start at
   different places marked at the same X and Y; a slice deleted with its own drawing. The panel and the dialog at 1024 and 390 px.
   Usage: node tools/flows/drawings.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inflateSync, inflateRawSync } from "node:zlib";
import { start, read, W, pickFiles, here, mxMb } from "./lib.mjs";

const NV = readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8");
const half = t => t.split("\n").map(l => /^[0-9]/.test(l) ? l.split("\t").map(v => { const x = +v; return Number.isFinite(x) ? Math.round(1200 + (x - 1200) * 0.5).toExponential(6) : v; }).join("\t") : l).join("\n");
const movedBy = (t, um) => t.replace(/^(#X image (?:min|max) \(m\): )(.*)$/gm, (_, a, v) => a + (+v + um * 1e-6).toExponential(16));
const A = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", NV], B = ["20261120-1505-31_confocal_xy_image_Dev1Ctr0.dat", half(NV)];
const { check, page, done, ready } = await start();
const J = JSON.stringify;

// A PNG as pixels: 8 bits a channel, as a canvas writes it.
function png(buf) { let o = 8, w = 0, h = 0, type = 0; const parts = [];
  while (o < buf.length) { const n = buf.readUInt32BE(o), k = buf.toString("latin1", o + 4, o + 8); if (k === "IHDR") { w = buf.readUInt32BE(o + 8); h = buf.readUInt32BE(o + 12); type = buf[o + 17]; } if (k === "IDAT") parts.push(buf.subarray(o + 8, o + 8 + n)); o += 12 + n; }
  const c = type === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(parts)), L = w * c, px = Buffer.alloc(L * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (L + 1)]; for (let x = 0; x < L; x++) { const a = x >= c ? px[y * L + x - c] : 0, b = y ? px[(y - 1) * L + x] : 0, d = x >= c && y ? px[(y - 1) * L + x - c] : 0, p = a + b - d, pa = Math.abs(p - a), pb = Math.abs(p - b), pd = Math.abs(p - d);
    px[y * L + x] = raw[y * (L + 1) + 1 + x] + (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pd ? a : pb <= pd ? b : d) & 255; } }
  return { w, h, at: (x, y) => [...px.subarray((y * w + x) * c, (y * w + x) * c + 3)], count: f => { let n = 0; for (let i = 0; i < w * h; i++) if (f(px[i * c], px[i * c + 1], px[i * c + 2])) n++; return n; } }; }
// A .zip's files, by its central directory.
function unzip(buf) { let e = buf.length - 22; while (buf.readUInt32LE(e) !== 0x06054b50) e--; let o = buf.readUInt32LE(e + 16); const out = [];
  for (let i = 0; i < buf.readUInt16LE(e + 10); i++) { const m = buf.readUInt16LE(o + 10), n = buf.readUInt32LE(o + 20), a = buf.readUInt16LE(o + 28), b = buf.readUInt16LE(o + 30), c = buf.readUInt16LE(o + 32), l = buf.readUInt32LE(o + 42), name = buf.toString("utf8", o + 46, o + 46 + a), s = l + 30 + buf.readUInt16LE(l + 26) + buf.readUInt16LE(l + 28), d = buf.subarray(s, s + n); out.push([name, m ? inflateRawSync(d) : d]); o += 46 + a + b + c; }
  return out; }
const isRed = (r, g, b) => r > 200 && g < 60 && b < 60, isYellow = (r, g, b) => r > 200 && g > 200 && b < 90, isGreen = (r, g, b) => g > 200 && r < 90 && b < 90;
const near = (im, x, y, f, k = 3) => { for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) { const u = x + i, v = y + j; if (u >= 0 && v >= 0 && u < im.w && v < im.h && f(...im.at(u, v))) return true; } return false; };

const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
async function cmd(p, k, ...path) { await p.locator(mxMb(k)).click(); await W(p, 250); for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); } await item(p, path[path.length - 1]).click(); await W(p, 700); }
const img = p => p.locator(".mximg:visible").first();
// A point of the image shown: i cells from the left, j from the top.
const at = (p, i, j) => read(p, ([i, j]) => { const e = [...document.querySelectorAll(".mximg")].find(x => x.offsetParent), g = e._g, b = e.getBoundingClientRect(); return [b.left + g.tx + i * g.mx, b.top + g.ty + j * g.my]; }, [i, j]);
async function drag(p, i0, j0, i1, j1) { const a = await at(p, i0, j0), c = await at(p, i1, j1); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, { steps: 3 }); await p.mouse.move(...c, { steps: 4 }); await p.mouse.up(); await W(p, 350); }
const tool = async (p, k) => { await p.locator(`[data-mxt="${k}"]`).first().click(); await W(p, 200); };
async function arrowTool(p) { await tool(p, "line"); if (!await p.locator(".menu:visible").count()) await tool(p, "line"); await item(p, "Arrow").click(); await W(p, 200); }
const books = p => read(p, () => matBooks().map(b => ({ id: b.id, name: b.name, rois: b.rois || [], sheets: b.sheets.map(s => ({ id: s.id, name: s.name, x: s.x, texts: s.texts || [] })) })));
const rois = async (p, k = 0) => (await books(p))[k].rois;
// The colour drawn on the screen at a point of the image (the canvas's own pixels).
const seen = (p, i, j) => read(p, ([i, j]) => { const e = [...document.querySelectorAll(".mximg")].find(x => x.offsetParent), g = e._g, c = e.querySelector("canvas").getContext("2d"), x = Math.round((g.tx + i * g.mx) * g.dpr), y = Math.round((g.ty + j * g.my) * g.dpr), d = c.getImageData(x - 3, y - 3, 7, 7).data, o = []; for (let k = 0; k < d.length; k += 4) o.push([d[k], d[k + 1], d[k + 2]]); return o; }, [i, j]);
const shows = async (p, i, j, f) => (await seen(p, i, j)).some(q => f(...q));
const slice = p => p.locator(".mxzlab:visible").innerText();
async function stack(p, files = [A, B]) { await pickFiles(p, files); await W(p, 1300); await cmd(p, "image", "Stacks", "Images to stack…"); await p.click("#formOk"); await W(p, 1000); }
async function save(p, act) { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), act()]); return [d.suggestedFilename(), readFileSync(await d.path())]; }
const undo = async p => { await img(p).press("Control+z"); await W(p, 400); };

await page("Two scans marked alike, compared and saved, a picture each", async p => {
  await stack(p);
  check("with a scan in front, Export is not grey", await p.locator("#exportBtn").isEnabled());
  await tool(p, "oval"); await drag(p, 8.5, 19.5, 13.5, 24.5);
  check("the status bar says that B draws what is selected", /B draws it/.test(await p.locator("#hint").innerText()), await p.locator("#hint").innerText());
  await img(p).press("b"); await W(p, 400);
  let R = await rois(p); const ov = R[0];
  check("B keeps the oval and draws it, red, on every slice", R.length === 1 && ov.kind === "oval" && ov.dr && ov.dr.c === "#ff0000" && ov.dr.w === 2 && !ov.dr.on, J(R));
  check("it is seen on the image, all round", await shows(p, 8, 22, isRed) && await shows(p, 14, 22, isRed) && await shows(p, 11, 19, isRed) && await shows(p, 11, 25, isRed));
  await img(p).press("."); await W(p, 300);
  check("and on the second slice, at the same place", (await slice(p)).startsWith("2/2") && await shows(p, 8, 22, isRed) && await shows(p, 14, 22, isRed));
  // the panel: its label, line and colour
  await p.locator("[data-drt]:visible").fill("NV 1"); await p.keyboard.press("Enter"); await W(p, 300);
  await p.locator("[data-drw]:visible").selectOption("3"); await W(p, 300);
  R = await rois(p); check("the Selections panel gives it a label and a line", R[0].dr.t === "NV 1" && R[0].dr.w === 3, J(R[0].dr));
  // an arrow
  await arrowTool(p); await drag(p, 50, 30, 44.5, 38); R = await rois(p);
  check("the line tools' Arrow is drawn as soon as it is let go, its head where it ends, with the line's width", R.length === 2 && R[1].name === "Arrow 1" && R[1].head === 1 && R[1].dr && R[1].dr.w === 3, J(R[1]));
  await p.locator('[data-drc="#ffff00"]:visible').click(); await W(p, 300);
  check("its colour is changed by a square", (await rois(p))[1].dr.c === "#ffff00" && await shows(p, 45, 37.2, isYellow));
  // taken up, moved, sized, nudged, deleted
  await tool(p, "rect"); await drag(p, 8, 22, 12, 26); let M = (await rois(p))[0]; const st = 8 / 63;
  check("pressed on its line and dragged, the oval moves by the cells dragged", Math.abs(M.x0 - ov.x0 - 4 * st) < 1e-9 && Math.abs(M.y0 - ov.y0 + 4 * st) < 1e-9 && (await rois(p)).length === 2, J([ov.x0, M.x0, ov.y0, M.y0]));
  await undo(p); M = (await rois(p))[0]; check("one undo puts it back, on the image too", M.x0 === ov.x0 && M.y0 === ov.y0 && await shows(p, 8, 22, isRed), J(M));
  await drag(p, 14, 25, 16, 27); M = (await rois(p))[0]; check("its corner sizes it", Math.abs(M.x1 - ov.x1 - 2 * st) < 1e-9 && M.x0 === ov.x0, J([ov.x1, M.x1])); await undo(p);
  for (let i = 0; i < 3; i++) await img(p).press("ArrowRight"); await W(p, 300); M = (await rois(p))[0]; check("the arrow keys move it a cell a press", Math.abs(M.x0 - ov.x0 - 3 * st) < 1e-9, J(M));
  await undo(p); check("the three presses are one undo step", (await rois(p))[0].x0 === ov.x0, J((await rois(p))[0]));
  await img(p).press("Delete"); await W(p, 300); check("Delete takes it off", (await rois(p)).length === 1); await undo(p); check("and Undo puts it back", (await rois(p)).length === 2);
  await img(p).press("Escape"); await W(p, 200);
  // on one slice alone, by its right-click
  await tool(p, "rect"); await drag(p, 30.5, 50.5, 34.5, 54.5); await img(p).press("b"); await W(p, 300); await p.locator('[data-drc="#00ff00"]:visible').click(); await W(p, 200);
  const q = await at(p, 30, 52); await p.mouse.click(...q, { button: "right" }); await W(p, 300); await item(p, "On every slice").click(); await W(p, 300);
  let bk = (await books(p))[0]; const rc = bk.rois[2]; check("its right-click puts a drawing on the slice shown alone", rc.kind === "rect" && rc.dr.on === bk.sheets[1].id, J(rc));
  await img(p).press(","); await W(p, 300); check("the other slice has not got it, and has the others", !await shows(p, 30, 52, isGreen) && await shows(p, 8, 22, isRed) && await shows(p, 45, 37.2, isYellow));
  // a text on every slice
  await tool(p, "text"); await p.mouse.click(...await at(p, 3, 58)); await W(p, 200); await p.keyboard.type("sample 4"); await p.keyboard.press("Enter"); await W(p, 300);
  await p.mouse.click(...await at(p, 6, 60), { button: "right" }); await W(p, 300); await item(p, "On every slice").click(); await W(p, 300); bk = (await books(p))[0];
  check("a text is put on every slice by its right-click", bk.sheets.every(s => s.texts.length === 1 && s.texts[0].t === "sample 4" && s.texts[0].id === bk.sheets[0].texts[0].id), J(bk.sheets));
  await drag(p, 6, 60, 12, 58); bk = (await books(p))[0]; check("moved on one, it is moved on both", bk.sheets[0].texts[0].x === bk.sheets[1].texts[0].x && bk.sheets[0].texts[0].y === bk.sheets[1].texts[0].y, J(bk.sheets));
  // measured: the arrow is not
  await p.locator('[data-rma="meas"]:visible').click(); await W(p, 900);
  const res = await read(p, () => { const a = anaList().find(a => a.kind === "ijrois"), c = P().cols.find(c => c.ana === a.id && c.ak === "mean"); return { n: a.p.rois.length, names: a.p.rois.map(r => r.name), mean: c.data.filter(v => v != null).length, err: a.res.err || null }; });
  check("Measure takes the drawings and leaves the arrow out", res.n === 2 && !res.names.includes("Arrow 1") && res.mean === 2 && !res.err, J(res));
  // hidden and shown
  await tool(p, "rect"); await cmd(p, "image", "Overlay", "Show drawings"); check("Image › Overlay › Show drawings takes them out of sight", !await shows(p, 8, 22, isRed)); await cmd(p, "image", "Overlay", "Show drawings"); check("and brings them back", await shows(p, 8, 22, isRed));
  check("the values and their record are as they were", await read(p, () => matBooks()[0].sheets.every(s => s.raw.hist.length === 1)));

  // Export: every slice, a file each
  await p.click("#exportBtn"); await W(p, 250); check("Export has the scan's pictures", (await p.locator(".menu:visible .mlab").allInnerTexts()).join("|") === "TIFF (.tif)|PNG (.png)…|Image sequence…", (await p.locator(".menu:visible .mlab").allInnerTexts()).join("|"));
  await item(p, "Image sequence…").click(); await W(p, 500);
  check("the dialog says how many files, and that the slices differ in contrast", /^2 files of \d+ × \d+ pixels\. Each slice has its own contrast/.test(await p.locator("#pgMsg").innerText()), await p.locator("#pgMsg").innerText());
  const pv = await read(p, () => { const c = document.querySelector("#pgV"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) r++; const b = c.getBoundingClientRect(), s = document.querySelector("#formModal .sheet").getBoundingClientRect(); return { w: c.width, h: c.height, r, inside: b.right <= s.right && b.width > 300 }; });
  check("the preview shows the picture whole, drawings and all", pv.r > 200 && pv.inside, J(pv));
  let [name, buf] = await save(p, () => p.click("#formOk")); let F = unzip(buf).map(([n, b]) => [n, png(b)]);
  check("a .zip with a picture a slice, numbered and named", name === "Stack.zip" && F.map(f => f[0]).join("|") === "Stack_1_Dev1Ctr0.png|Stack_2_Dev1Ctr0_1.png", name + ": " + F.map(f => f[0]).join("|"));
  check("each as large as the preview said, with its axes", F.every(([, im]) => im.w === pv.w && im.h === pv.h && im.w > 832 + 100 && isFinite(im.count(isRed))), J(F.map(([, im]) => [im.w, im.h])));
  check("the oval and the arrow are in both, the green box in the second alone", F.every(([, im]) => im.count(isRed) > 400 && im.count(isYellow) > 200) && F[0][1].count(isGreen) === 0 && F[1][1].count(isGreen) > 200, J(F.map(([, im]) => [im.count(isRed), im.count(isYellow), im.count(isGreen)])));

  // without axes the cells are 13 pixels: every place can be said
  await p.click("#exportBtn"); await W(p, 250); await item(p, "Image sequence…").click(); await W(p, 400); await p.uncheck("#pgA"); await p.uncheck("#pgB"); await p.check("#pgC"); await W(p, 200);
  check("with one contrast for all, no word about it", !/contrast/.test(await p.locator("#pgMsg").innerText()), await p.locator("#pgMsg").innerText());
  [name, buf] = await save(p, () => p.click("#formOk")); F = unzip(buf).map(([n, b]) => png(b));
  check("the image alone is 13 pixels a cell", F.every(im => im.w === 832 && im.h === 832), J(F.map(im => [im.w, im.h])));
  check("the oval's four sides are at the cells' edges it was drawn on, in both", F.every(im => near(im, 8 * 13, 22 * 13, isRed) && near(im, 14 * 13, 22 * 13, isRed) && near(im, 11 * 13, 19 * 13, isRed) && near(im, 11 * 13, 25 * 13, isRed)));
  check("the arrow's head is where it was let go", F.every(im => near(im, Math.round(44.7 * 13), Math.round(37.7 * 13), isYellow, 4)));
  // an emitter's middle (17 µm, 3.7 µm: column 40, row 10 from the top), in grey
  const g = F.map(im => Math.max(...[39, 40, 41].flatMap(c => [9, 10, 11].map(r => im.at(c * 13 + 6, r * 13 + 6)[0])))); check("in one contrast the half as bright scan is about half as bright", g[1] < 0.65 * g[0] && g[1] > 0.35 * g[0], g.join(" and "));

  // a selection not drawn yet is offered
  await tool(p, "oval"); await drag(p, 20.5, 5.5, 26.5, 11.5); await cmd(p, "file", "Save image as", "PNG (.png)…");
  check("a selection not drawn yet is offered, ticked", await p.isChecked("#pgS") && /slice \(1\/2\)/.test(await p.locator("#pgI option:checked").innerText()), await p.locator("#formBody").innerText());
  await p.uncheck("#pgA"); await p.uncheck("#pgB"); [name, buf] = await save(p, () => p.click("#formOk")); const one = png(buf); R = await rois(p);
  check("the one picture has it, and so has the stack now", name === "Stack_Dev1Ctr0.png" && near(one, 20 * 13, Math.round(8.5 * 13), isGreen) && R.length === 4 && !!R[3].dr, name + J(R[3]));
  await undo(p); check("one undo takes it off again", (await rois(p)).length === 3);
  await W(p, 900); await p.reload(); await ready(p); await W(p, 900); bk = (await books(p))[0];
  check("after a reload the drawings are there and seen", bk.rois.length === 3 && bk.rois[0].dr.t === "NV 1" && bk.rois[1].head === 1 && bk.rois[2].dr.on === bk.sheets[1].id && await shows(p, 8, 22, isRed), J(bk.rois));
  await cmd(p, "image", "Overlay", "Remove drawings"); check("Remove drawings takes them all off", (await rois(p)).filter(r => r.dr).length === 0); await undo(p); check("in one undo step", (await rois(p)).filter(r => r.dr).length === 3);
}, { timeout: 240000 });

await page("The pictures into a folder", async p => {
  await stack(p, [1, 2, 3, 4, 5, 6].map(k => [`20261120-140${k}-31_confocal_xy_image_Dev1Ctr0.dat`, k % 2 ? A[1] : B[1]])); await tool(p, "rect"); await drag(p, 20.5, 20.5, 30.5, 30.5); await p.mouse.click(...await at(p, 25, 25), { button: "right" }); await W(p, 300); await item(p, "Draw on image").click(); await W(p, 400);
  check("the image's right-click draws it", (await rois(p)).length === 1 && !!(await rois(p))[0].dr);
  const go = async () => { await cmd(p, "file", "Save image as", "Image sequence…"); await p.click("#formOk"); };
  const t0 = Date.now(); await go(); await p.waitForFunction(() => Object.keys(window.__dir).length === 6, null, { timeout: 20000 }).catch(() => {}); const took = Date.now() - t0;   // until they are there: a busy browser starts on a PNG only after a second
  let D = await read(p, () => Object.entries(window.__dir || {}).map(([k, v]) => [k, v]));
  check("each of six pictures is written into the folder chosen, numbered as the slices", D.length === 6 && D.every(([n, s], i) => n.startsWith(`Stack_${i + 1}_Dev1Ctr0`) && s > 3000), J(D));
  check("four are made at a time, so a busy computer's second is not waited for at each", took < 5500, took + " ms");
  await go(); await p.locator(".modal:visible", { hasText: "Replace" }).waitFor({ timeout: 10000 }).catch(() => {}); check("a file there already is asked about", /Replace 6 files\?/.test(await p.locator(".modal:visible").last().innerText()), await p.locator(".modal:visible").last().innerText());
  await p.locator(".modal:visible").last().locator("button", { hasText: "Cancel" }).click(); await W(p, 300);
}, { setup: async ctx => { await ctx.addInitScript(() => { localStorage.setItem("kurve.pickfsa", "1"); window.__dir = {}; const has = n => n in window.__dir;
  window.showDirectoryPicker = async () => ({ name: "Pictures", kind: "directory", requestPermission: async () => "granted", getFileHandle: async (n, o) => { if (!has(n) && !(o && o.create)) throw new DOMException("no", "NotFoundError"); return { createWritable: async () => ({ write: async b => { window.__dir[n] = b.size; }, close: async () => {} }) }; } }); }); } });

await page("The stack taken apart and put together keeps what is drawn; the same X and Y in two scans that start elsewhere", async p => {
  await stack(p, [A, [B[0], movedBy(B[1], 0.5)]]); await tool(p, "oval"); await drag(p, 8.5, 19.5, 13.5, 24.5); await img(p).press("b"); await W(p, 300);
  let bk = (await books(p))[0]; check("the second scan starts half a µm further on", Math.abs((bk.sheets[1].x.a ?? bk.sheets[1].x.v[0]) - (bk.sheets[0].x.a ?? bk.sheets[0].x.v[0]) - 0.5) < 1e-9, J(bk.sheets.map(s => s.x)));
  await img(p).press("."); await W(p, 300); const dx = 0.5 / (8 / 63); check("the oval is at the same X there, so half a µm to the left on the screen", await shows(p, 8 - dx, 22, isRed) && await shows(p, 14 - dx, 22, isRed) && !await shows(p, 14, 22, isRed));
  await tool(p, "rect"); await drag(p, 40.5, 40.5, 45.5, 45.5); await img(p).press("b"); await W(p, 300); await p.locator("[data-dron]:visible").selectOption({ index: 1 }); await W(p, 300);
  await cmd(p, "image", "Stacks", "Stack to images"); let L = await books(p);
  check("taken apart, each image has its drawings", L.length === 2 && L[0].rois.length === 1 && L[1].rois.length === 2 && L.every(b => b.rois.every(r => r.dr && !r.dr.on)), J(L.map(b => b.rois.map(r => r.name + (r.dr.on || "")))));
  await cmd(p, "image", "Stacks", "Images to stack…"); await p.click("#formOk"); await W(p, 1000); L = await books(p); bk = L[0];
  check("put together, the one alike on both is on every slice, the other on its own", L.length === 1 && bk.rois.length === 2 && !bk.rois.find(r => r.kind === "oval").dr.on && bk.rois.find(r => r.kind === "rect").dr.on === bk.sheets[1].id, J(bk.rois));
  await img(p).press("."); await W(p, 300); await cmd(p, "image", "Stacks", "Delete slice…"); await p.click("#dlgOk"); await W(p, 800); bk = (await books(p))[0];
  check("a slice deleted takes its own drawing with it", bk.sheets.length === 1 && bk.rois.length === 1 && bk.rois[0].kind === "oval", J(bk));
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`At ${w} px`, async p => {
  await stack(p); await img(p).scrollIntoViewIfNeeded(); await tool(p, "oval"); await img(p).scrollIntoViewIfNeeded(); await drag(p, 8.5, 19.5, 20.5, 31.5); await img(p).press("b"); await W(p, 500);
  check("drawn", (await rois(p)).length === 1 && !!(await rois(p))[0].dr, J(await rois(p)));
  const set = p.locator(".drset:visible").first(); await set.scrollIntoViewIfNeeded(); const a = await set.boundingBox(); check("how it is drawn fits the screen", a && a.x >= 0 && a.x + a.width <= w + 0.5, J(a));
  await p.click("#exportBtn"); await W(p, 250); await item(p, "Image sequence…").click(); await W(p, 500); const o = await read(p, () => { const s = document.querySelector("#formModal .sheet"), b = s.getBoundingClientRect(), c = document.querySelector("#pgV").getBoundingClientRect(), k = document.querySelector("#formOk").getBoundingClientRect(); return { l: b.left, r: b.right, cw: c.width, cr: c.right, over: s.scrollWidth - s.clientWidth, ok: k.bottom, W: innerWidth, H: innerHeight }; });
  check("the dialog fits, with its preview and its buttons", o.l >= 0 && o.r <= o.W + 0.5 && o.cr <= o.r && o.cw > 150 && o.over <= 1 && o.ok <= o.H, J(o));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/draw-${w}.png` });
}, { vw: { width: w, height: h } });
await done();
