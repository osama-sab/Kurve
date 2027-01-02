// Process › Batch (FIJI_SPEC F.13), as a person uses it: one image smoothed and its particles counted, then a folder of others the same way: each shown with what was
// found, the damaged one and the one in other units left out with the reason, one unticked, the numbers put in the project and each image's compared with the same steps done by
// hand on it, the images saved; images of the project with nothing done to the example but a measurement; stacks, each projected and measured; 1024 and 390 px.
//   node tools/flows/batch.mjs [path to kurve.html]
import { start, read, W, pickFiles, FILE, mxMb } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const K = loadKurve(FILE), matTiff = K("matTiff"), matTiffStack = K("matTiffStack");
const { check, page, done } = await start();
// Images of discs on a noisy ground, as many as asked; 0.1 µm a pixel.
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function image(n, seed, o = {}) { const w = o.w || 200, h = o.h || 150, r = rnd(seed), pts = [], z = new Array(w * h); while (pts.length < n) { const q = [12 + r() * (w - 24), 12 + r() * (h - 24)]; if (pts.every(t => (t[0] - q[0]) ** 2 + (t[1] - q[1]) ** 2 > 20 ** 2)) pts.push(q); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) z[y * w + x] = Math.round(100 + 12 * (r() + r() + r() - 1.5) + (pts.some(t => (t[0] - x) ** 2 + (t[1] - y) ** 2 < 30) ? 800 * (o.f || 1) : 0)); return { nx: w, ny: h, x: { a: 0.05, b: 0.05 + (w - 1) * 0.1 }, y: { a: 0.05, b: 0.05 + (h - 1) * 0.1 }, z }; }
const file = (name, bytes) => ({ name, mimeType: "image/tiff", buffer: Buffer.from(bytes) }), tif = (name, m, unit = "µm") => file(name, matTiff(m, { xunit: unit, yunit: unit, zunit: "", name: name.replace(/\.tif$/, "") }).bytes);
// A plain 16-bit TIFF that says nothing of its pixels' size.
function bare(name, m) { const w = m.nx, h = m.ny, b = Buffer.alloc(8 + 2 * w * h + 2 + 10 * 12 + 4); b.write("II", 0); b.writeUInt16LE(42, 2); b.writeUInt32LE(8 + 2 * w * h, 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.writeUInt16LE(m.z[(h - 1 - y) * w + x], 8 + 2 * (y * w + x));
  let p = 8 + 2 * w * h; const T = [[256, 3, w], [257, 3, h], [258, 3, 16], [259, 3, 1], [262, 3, 1], [273, 4, 8], [277, 3, 1], [278, 3, h], [279, 4, 2 * w * h], [339, 3, 1]]; b.writeUInt16LE(T.length, p); p += 2; for (const [t, k, v] of T) { b.writeUInt16LE(t, p); b.writeUInt16LE(k, p + 2); b.writeUInt32LE(1, p + 4); if (k === 3) b.writeUInt16LE(v, p + 8); else b.writeUInt32LE(v, p + 8); p += 12; } return file(name, b); }
const N = { a: 6, b: 9, c: 4, d: 11 }, IM = { a: image(6, 11), b: image(9, 23), c: image(4, 37), d: image(11, 41) };

const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
const front = async (p, name) => { const id = await read(p, name => { const b = (P().mats || []).find(b => b.sheets.some(s => s.name === name)); return b && b.id; }, name); await p.locator(`#xplTree .xr[data-xk="mx:${id}"]`).click(); await W(p, 500); };
async function mx(p, k, ...path) { await p.locator(mxMb(k)).click(); await W(p, 250); for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); } await item(p, path[path.length - 1]).click(); await W(p, 700); }
const openFile = (p, f) => pickFiles(p, [[f.name, f.buffer]]);
const books = p => read(p, () => (P().mats || []).map(b => ({ name: b.name, ana: !!b.sheets[0].ana, names: b.sheets.map(s => s.name) })));
const settled = p => p.waitForFunction(() => !document.querySelector("#batM .batc.wait, #batM .batc.run") && !document.querySelector("#batBar progress"), null, { timeout: 60000 });
const chosen = async (p, files) => { const [fc] = await Promise.all([p.waitForEvent("filechooser"), p.click("#batF1")]); await fc.setFiles(files); await W(p, 300); await settled(p); await W(p, 200); };
const cards = async p => Object.fromEntries((await p.locator("#batM .batc").evaluateAll(L => L.map(c => [c.querySelector(".nm").textContent, [...c.classList].join(" ") + "|" + (c.querySelector(".batbad") ? c.querySelector(".batbad").textContent.trim() : c.querySelector("figcaption>.lab").textContent)]))));
// a sheet's columns by their long names, the first of a name
const sheet = (p, name) => read(p, name => { const s = sheetList().find(s => s.name === name); return s ? Object.fromEntries(sheetCols(s.id).slice().reverse().map(c => [c.name, c.data.map((v, i) => v == null ? (c.txt && c.txt[i]) ?? null : v)])) : null; }, name);
const cellsLabel = p => p.locator("#aPAu option").evaluateAll(L => L.map(o => o.textContent).find(t => /cell/i.test(t)));
const smoothAndCount = async p => { await mx(p, "process", "Smooth"); await mx(p, "analyze", "Analyze particles…"); await p.fill("#aPAs0", "20"); await p.selectOption("#aPAu", { label: await cellsLabel(p) }); await W(p, 300); await p.click("#formOk"); await W(p, 900); };

await page("One image smoothed and counted, the others of the folder the same way", async p => {
  await openFile(p, tif("a.tif", IM.a)); await W(p, 800); await front(p, "a"); await smoothAndCount(p); await front(p, "a");
  await mx(p, "process", "Batch…"); await settled(p); let c = await cards(p), t = await p.locator("#batL").innerText();
  check("Batch has read the steps off the image: smoothed, its particles counted", /Done to a\s/.test(t) && /Smooth\s/.test(t) && /Particles\s+threshold Default, 20 cells or more/.test(t), t); check("…and shows the image itself first, with its number", /6 particles/.test(c.a || ""), JSON.stringify(c));
  await chosen(p, [tif("b.tif", IM.b), bare("c.tif", IM.c), tif("d.tif", IM.d), file("broken.tif", Buffer.from(matTiff(IM.b, { xunit: "µm" }).bytes).subarray(0, 2500)), tif("other.tif", IM.b, "mm"), { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("no image") }]);
  c = await cards(p); check("every other image is worked out the same way", /9 particles/.test(c.b) && /4 particles/.test(c.c) && /11 particles/.test(c.d), JSON.stringify(c)); check("a damaged file and one in other units are left out, each with its reason", /^batc bad.*\|It ends early/.test(c.broken) && /^batc bad.*\|Its X is in mm, a's in µm/.test(c.other), JSON.stringify([c.broken, c.other]));
  check("…and a file that is no image is said", /1 file is no image/.test(await p.locator("#batSay").innerText()), await p.locator("#batSay").innerText());
  const inked = () => p.locator('#batM canvas[data-batc]').evaluateAll(L => L.map(cv => { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 90 && d[i + 1] > 190 && d[i + 2] > 190) n++; return n; }));
  check("what was found is drawn on each picture", (await inked()).length === 4 && (await inked()).every(n => n > 40), JSON.stringify(await inked()));
  await p.click("#batOnly"); await W(p, 200); check("only those left out are shown when asked", (await p.locator("#batM .batc").count()) === 2); await p.click("#batOnly"); await W(p, 200);
  await p.locator('#batM .batc', { has: p.locator('.nm', { hasText: /^d$/ }) }).locator("input").uncheck(); await W(p, 200);
  await p.click("#batVt"); await W(p, 200); const rows = await p.locator("#batM table tbody tr").evaluateAll(L => L.map(r => [...r.children].slice(0, 2).map(c => c.textContent))); check("the table has a row an image, without the one unticked", JSON.stringify(rows) === JSON.stringify([["a", "6"], ["b", "9"], ["c", "4"]]), JSON.stringify(rows));
  await p.locator("#batM table .lnk", { hasText: /^b$/ }).click(); await W(p, 300); check("one shown large", /^b\s/.test((await p.locator("#batM .bathd .nm").innerText()) + " ") && /2 of 4/.test(await p.locator("#batM .bathd").innerText()), await p.locator("#batM .bathd").innerText()); await p.keyboard.press("ArrowRight"); await W(p, 200); check("…the next by the arrow key", (await p.locator("#batM .bathd .nm").innerText()) === "c"); await p.click("#batBack"); await W(p, 200);
  await p.click("#batPut"); await W(p, 1200); const S0 = await sheet(p, "Batch 1"), S1 = await sheet(p, "Batch 1 particles"); check("the numbers in a workbook: a row an image", S0 && JSON.stringify(S0.Image) === '["a","b","c"]' && JSON.stringify(S0.Count) === "[6,9,4]" && JSON.stringify(S0.File) === '["a.tif","b.tif","c.tif"]', JSON.stringify(S0)); check("…and a row a particle, each with its image's name", S1 && S1.Image.length === 19 && S1.Image.filter(v => v === "b").length === 9, JSON.stringify(S1 && S1.Image));
  // the same by hand on b
  await openFile(p, tif("b.tif", IM.b)); await W(p, 800); await front(p, "b"); await smoothAndCount(p); const H = await sheet(p, "Particles 2"); check("each number is the one the same steps give by hand", H && Object.keys(H).filter(k => S1[k]).length > 6 && Object.keys(H).filter(k => S1[k]).every(k => JSON.stringify(H[k].slice(0, 9)) === JSON.stringify(S1[k].filter((_, i) => S1.Image[i] === "b"))), JSON.stringify([H && Object.keys(H), S1 && Object.keys(S1)]));
  await p.click("#undoBtn"); await W(p, 400); await p.click("#undoBtn"); await W(p, 400); await p.click("#undoBtn"); await W(p, 600); await p.click("#undoBtn"); await W(p, 600); check("one undo takes the workbook away", !(await sheet(p, "Batch 1")) && !(await sheet(p, "Batch 1 particles")), JSON.stringify(await read(p, () => sheetList().map(s => s.name)))); await p.click("#redoBtn"); await W(p, 600); check("…and redo brings it back", !!(await sheet(p, "Batch 1 particles")));
});

await page("The steps chosen, the images made saved", async p => {
  await openFile(p, tif("a.tif", IM.a)); await W(p, 800); await front(p, "a"); await smoothAndCount(p); await front(p, "a"); await mx(p, "process", "Batch…"); await settled(p); await chosen(p, [tif("a.tif", IM.a), tif("b.tif", IM.b)]);
  let c = await cards(p); check("the example's own file among the files: it is counted once", Object.keys(c).join() === "a,b" && /a\.tif is among the files/.test(await p.locator("#batSay").innerText()), JSON.stringify([c, await p.locator("#batSay").innerText()]));
  const st = p.locator("#batL .batst .batck"); await st.nth(0).locator("input").uncheck(); await W(p, 400); await settled(p); check("without Smooth there is nothing to count the particles of: both off", !(await st.nth(1).locator("input").isChecked())); await st.nth(1).locator("input").check(); await W(p, 400); await settled(p); check("…and Particles ticked brings Smooth back", await st.nth(0).locator("input").isChecked() && /9 particles/.test((await cards(p)).b), JSON.stringify(await cards(p)));
  await p.selectOption("#batWhat", { label: "Smooth" }); await W(p, 300); await p.click("#batImgs"); await W(p, 200); check("what can be saved", (await p.locator(".menu:visible .mlab").allInnerTexts()).join() === "TIFF files…,Pictures (.png)…,Into this project", (await p.locator(".menu:visible .mlab").allInnerTexts()).join());
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }).catch(() => null), item(p, "TIFF files…").click()]); await W(p, 600); check("TIFF files go out together", dl && /a batch\.zip$/.test(dl.suggestedFilename()) && /2 files in the \.zip/.test(await p.locator("#batSay").innerText()), dl && dl.suggestedFilename() + " " + await p.locator("#batSay").innerText());
  await p.click("#batImgs"); await item(p, "Into this project").click(); await W(p, 1500); check("…or into the project, a matrix an image", /Smooth batch in the project/.test(await p.locator("#batSay").innerText()), await p.locator("#batSay").innerText()); await p.click("#batClose"); await W(p, 300); const B = (await books(p)).find(b => b.name === "Smooth batch"); check("…in one book, named after the images", B && !B.ana && B.names.length === 2 && /^a/.test(B.names[0]) && B.names[1] === "b", JSON.stringify(await books(p)));
});

await page("Nothing done yet: the images of the project measured", async p => {
  await openFile(p, tif("a.tif", IM.a)); await W(p, 700); await openFile(p, tif("b.tif", IM.b)); await W(p, 700); await openFile(p, tif("c.tif", IM.c)); await W(p, 700); await front(p, "a"); await mx(p, "process", "Batch…"); await settled(p);
  check("with nothing done to the image, Batch measures", /Measure/.test(await p.locator("#batL .batst").innerText())); await p.locator("#batPA").check(); await W(p, 300); await settled(p); const c = await cards(p), m = z => z.reduce((t, v) => t + v, 0) / z.length; check("all three of the project, each with its mean", Object.keys(c).join() === "a,b,c" && ["a", "b", "c"].every(k => Math.abs(+(/Mean ([\d.]+)/.exec(c[k]) || [])[1] - m(IM[k].z)) < 0.05), JSON.stringify(c));
  await p.click("#batPut"); await W(p, 900); const S0 = await sheet(p, "Batch 1"); check("…the means to the last digits in the workbook", S0 && S0.Mean.every((v, i) => Math.abs(v - m(IM["abc"[i]].z)) < 1e-9), JSON.stringify(S0 && S0.Mean)); await p.keyboard.press("Escape");
});

await page("Stacks: each projected and measured", async p => {
  const stack = (seed, f) => matTiffStack([0, 1, 2].map(k => image(3, seed + k, { w: 60, h: 50, f: f * (k + 1) })), { xunit: "µm", yunit: "µm", labels: ["1", "2", "3"], name: "s" }).bytes;
  await openFile(p, file("s1.tif", stack(3, 1))); await W(p, 900); const first = await read(p, () => P().mats[0].sheets[0].name); await front(p, first); await mx(p, "image", "Stacks", "Z project…"); await p.click("#formOk"); await W(p, 900); const made = (await books(p)).find(b => b.ana).names[0]; await front(p, made); await mx(p, "analyze", "Measure"); await p.click("#formOk"); await W(p, 900); await front(p, first); await mx(p, "process", "Batch…"); await settled(p);
  await chosen(p, [file("s2.tif", stack(13, 2)), file("s3.tif", stack(23, 3)), tif("flat.tif", IM.c)]); const c = await cards(p), v = k => +(/Mean ([\d.]+)/.exec(c[k] || "") || [])[1]; check("each stack is one image, projected and measured; a single image says that it is none", Object.keys(c).length === 4 && v("s1") < v("s2") && v("s2") < v("s3") && /One image, where the steps read a stack/.test(c.flat), JSON.stringify(c));
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The window at ${w} px`, async p => {
  await openFile(p, tif("a.tif", IM.a)); await W(p, 800); await p.setViewportSize({ width: w, height: h }); await W(p, 500); if (await p.locator(mxMb("process")).isVisible().catch(() => false)) await mx(p, "process", "Batch…"); else { await p.keyboard.press("Control+k"); await W(p, 300); await p.keyboard.type("batch"); await W(p, 300); await p.keyboard.press("Enter"); await W(p, 700); }
  await settled(p); await chosen(p, [tif("b.tif", IM.b), tif("c.tif", IM.c)]); const o = await read(p, () => { const s = document.querySelector("#batModal .sheet"), r = s.getBoundingClientRect(), out = [...s.querySelectorAll("button,select,canvas,label")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.left < r.left - 1 || q.right > r.right + 1); }).map(e => e.id || e.className); return { in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1, out }; });
  check("the window fits, nothing past its edge", o.in && !o.out.length, JSON.stringify(o)); check("three images shown", (await p.locator("#batM .batc.ok").count()) === 3);
});
await done();
