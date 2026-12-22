/* Image › Transform's Rotate, Translate and Bin, Image › Adjust › Canvas Size and Image › Duplicate on a confocal scan (FIJI_SPEC F.4,
   its second half). A person opens qudi's scan of NV centres and finds Rotate…, Translate… and Bin… under Image › Transform where Fiji
   has them, and Canvas size… under Image › Adjust; turns the scan by 30° bicubic with the canvas enlarged (an angle that is not a number
   refused), moves it by a part of a cell, bins it 4 × 3 by ImageJ's median and then by the middle value (the cells left over said),
   puts it on a larger canvas at the top left with the new cells empty, and on a smaller one in the middle; duplicates a rectangle drawn
   on the image (a name already taken refused) and the whole scan; finds the same commands in Data › Matrix; undoes one; sees the
   results follow when a cell of the scan is typed over; and reloads. Each result's cells, size and positions are the ones Kurve's pure
   kind gives (tools/ref-test checks those against ImageJ's code, cell by cell, and SciPy's). Then the dialogs at 1024 and 390 px.
   Usage: node tools/flows/transform.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), KINDS = K("ANA_KINDS"), MA = K("matAxis");
const { check, page, done, ready } = await start();

// The analyses of a kind, newest last, with the first sheet of the matrix each made.
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat)), s = b && b.sheets[0];
  return { id: a.id, p: a.p, bid: b && b.id, sid: s && s.id, name: s && s.name, nx: s && s.nx, ny: s && s.ny, xs: s && s.x, ys: s && s.y, z: s && s.z,
    rows: (a.res && a.res.report && a.res.report.sections[0].tables[0].rows) || [], method: a.res && a.res.report && a.res.report.method || "", notes: a.res && a.res.notes || [], err: a.res && a.res.err };
}), kind);
const last = async (p, op) => (await anas(p, "ijtrans")).filter(a => a.p.op === op).pop();
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
async function toFront(p, bid) { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (/\bfront\b/.test(await b.getAttribute("class") || "")) return;
  if (await b.isVisible()) { await b.click(); await W(p, 400); return; }
  const t = await b.getAttribute("title"); await p.locator("[data-tk-more]").click(); await W(p, 250); await item(p, t).click(); await W(p, 400); }
// The window's menu k open, the path's submenus hovered, its last item clicked
async function mx(p, bid, k, ...path) { await toFront(p, bid); await win(p, bid).locator(`[data-mxm="${k}"]`).click(); await W(p, 250);
  for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); }
  await item(p, path[path.length - 1]).click(); await W(p, 900); }
async function labels(p, bid, k, ...path) { await toFront(p, bid); await win(p, bid).locator(`[data-mxm="${k}"]`).click(); await W(p, 250);
  for (const w of path) { await item(p, w).hover(); await W(p, 350); }
  return p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts(); }
const esc3 = async p => { for (let i = 0; i < 3; i++) await p.keyboard.press("Escape"); await W(p, 200); };
const ok = async p => { await p.click("#formOk"); await W(p, 1300); };
const rowsOf = rows => Object.fromEntries(rows.map(e => [e[0], e[1]]));
const matOfA = a => ({ nx: a.nx, ny: a.ny, xs: MA(a.xs, a.nx), ys: MA(a.ys, a.ny), z: a.z });
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i] || v == null && b[i] == null);
// What Kurve's kind gives for the matrix: its cells, size and positions
const want = (M, p) => { const r = KINDS.ijtrans.run([{ mat: Object.assign({}, M, { zname: "Z", zunit: "" }), name: "A", which: 1 }], p).mat;
  return { nx: r.nx, ny: r.ny, xs: MA(r.x, r.nx), ys: MA(r.y, r.ny), z: r.z }; };
const agrees = (a, w) => a && a.nx === w.nx && a.ny === w.ny && same(MA(a.xs, a.nx), w.xs) && same(MA(a.ys, a.ny), w.ys) && same(a.z, w.z);

await page("A confocal scan turned, moved, binned, put on a canvas and duplicated, each as ImageJ gives it", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const S0 = await read(p, () => { const b = P().mats[0], s = b.sheets[0]; return { bid: b.id, sid: s.id, name: s.name, nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, xunit: s.xunit }; });
  const M = matOfA(S0);
  check("the scan opens: 64 × 64 cells over 8 µm", S0.nx === 64 && S0.ny === 64 && S0.xunit === "µm", JSON.stringify({ nx: S0.nx, u: S0.xunit }));

  // Where Fiji has them
  const tr = await labels(p, S0.bid, "image", "Transform");
  check("Image › Transform: the flips, the quarter turns, then Rotate…, Translate…, Bin…, as Fiji's", tr.slice(0, 7).join("|") === "Flip horizontally|Flip vertically|Rotate 90 degrees right|Rotate 90 degrees left|Rotate…|Translate…|Bin…", tr.join("|"));
  await esc3(p);
  const adj = await labels(p, S0.bid, "image", "Adjust");
  check("Image › Adjust ends with Canvas size…, as Fiji's after Size…", adj.slice(-2).join("|") === "Size…|Canvas size…", adj.join("|"));
  await esc3(p);
  const im = await labels(p, S0.bid, "image");
  check("Image has Duplicate… after Crop…, as Fiji's", im.indexOf("Duplicate…") === im.indexOf("Crop…") + 1, im.join("|"));
  await esc3(p);

  // Rotate…
  await mx(p, S0.bid, "image", "Transform", "Rotate…");
  check("Rotate… opens with ImageJ's 15° and bilinear", await p.locator("#aTRo").inputValue() === "rotate" && await p.locator("#aTRa").inputValue() === "15" && await p.locator("#aTRi").inputValue() === "bilinear");
  check("only the rotation's settings are shown", await p.locator("#aTRa").isVisible() && !await p.locator("#aTRkx").isVisible() && !await p.locator("#aTRw").isVisible());
  await p.fill("#aTRa", "thirty"); await W(p, 150);
  check("an angle that is not a number is refused (OK waits)", await p.locator("#formOk").isDisabled() && /number of degrees/.test(await p.locator("#aTRmsg").innerText()), await p.locator("#aTRmsg").innerText());
  await p.fill("#aTRa", "30"); await p.selectOption("#aTRi", "bicubic"); await p.locator("#aTRe").check(); await W(p, 200);
  check("with the canvas enlarged it says the new size: 87 × 87 (64 × (cos 30° + sin 30°), rounded)", /A new matrix of 87 × 87/.test(await p.locator("#aTRmsg").innerText()), await p.locator("#aTRmsg").innerText());
  await ok(p);
  const Ro = await last(p, "rotate"), wR = want(M, { op: "rotate", angle: 30, interp: "bicubic", enlarge: true });
  check("a new matrix _rotated of 87 × 87, each cell and position as ImageJ's Rotate gives them", Ro && Ro.name === `${S0.name}_rotated` && Ro.nx === 87 && Ro.ny === 87 && agrees(Ro, wR), JSON.stringify(Ro && { n: Ro.name, nx: Ro.nx, ny: Ro.ny, err: Ro.err }));
  check("its X carries on at the scan's spacing past its ends, the scan in the middle (11 cells either side)", Math.abs(MA(Ro.xs, Ro.nx)[0] - (M.xs[0] - 11 * (M.xs[1] - M.xs[0]))) < 1e-9 && Math.abs(MA(Ro.xs, Ro.nx)[11] - M.xs[0]) < 1e-12, String(MA(Ro.xs, Ro.nx)[0]));
  check("its report counts the corners' new cells as 0, and gives ImageJ's command", rowsOf(Ro.rows)["New cells"] && /0, as ImageJ's/.test(rowsOf(Ro.rows)["New cells"]) && /run\("Rotate\.\.\. ", "angle=30 grid=1 interpolation=Bicubic enlarge"\);/.test(Ro.method), Ro.method.slice(-90));

  // Translate… by a part of a cell
  await mx(p, S0.bid, "image", "Transform", "Translate…");
  check("Translate… opens with ImageJ's 15 and 15 cells, no interpolation", await p.locator("#aTRx").inputValue() === "15" && await p.locator("#aTRy").inputValue() === "15" && await p.locator("#aTRi").inputValue() === "none");
  await p.fill("#aTRx", "2.5"); await p.fill("#aTRy", "-1"); await p.selectOption("#aTRi", "bilinear"); await W(p, 150); await ok(p);
  const Tr = await last(p, "translate");
  check("moved 2.5 cells right and 1 up, bilinear: each cell as ImageJ's, the scan's positions kept", Tr && agrees(Tr, want(M, { op: "translate", dx: 2.5, dy: -1, interp: "bilinear" })) && same(MA(Tr.xs, 64), M.xs));
  check("its report gives the offsets in µm too", /2\.5 cells to the right \(0\.31/.test(rowsOf(Tr.rows)["Offsets"] || ""), rowsOf(Tr.rows)["Offsets"]);

  // Bin…: ImageJ's median and the middle value
  await mx(p, S0.bid, "image", "Transform", "Bin…");
  check("Bin… opens with ImageJ's 2 × 2 average", await p.locator("#aTRkx").inputValue() === "2" && await p.locator("#aTRky").inputValue() === "2" && await p.locator("#aTRb").inputValue() === "average");
  await p.fill("#aTRkx", "65"); await W(p, 150);
  check("a shrink factor past the scan is refused", await p.locator("#formOk").isDisabled() && /whole numbers from 1 to 64/.test(await p.locator("#aTRmsg").innerText()));
  await p.fill("#aTRkx", "4"); await p.fill("#aTRky", "3"); await p.selectOption("#aTRb", "median"); await W(p, 150);
  check("it says the row left over before OK", /21 × 16 that follows [^;]+; 1 row left over\./.test(await p.locator("#aTRmsg").innerText()), await p.locator("#aTRmsg").innerText());
  await ok(p);
  const B1 = await last(p, "bin");
  check("4 × 3 by ImageJ's median: 21 × 16 cells, each as ImageJ's Binner gives it, each at the middle of its block", B1 && agrees(B1, want(M, { op: "bin", kx: 4, ky: 3, method: "median" })) && B1.name === `${S0.name}_binned`);
  check("its notes say the row left over and how ImageJ's median differs", B1.notes.some(n => /1 row at the bottom/.test(n)) && B1.notes.some(n => /just below the lower of the two middle ones/.test(n)), JSON.stringify(B1.notes));
  await mx(p, S0.bid, "image", "Transform", "Bin…"); await p.fill("#aTRkx", "4"); await p.fill("#aTRky", "3"); await p.selectOption("#aTRb", "median2"); await ok(p);
  const B2 = await last(p, "bin");
  check("by the middle value (Kurve's): the median of each block, and not ImageJ's", B2 && agrees(B2, want(M, { op: "bin", kx: 4, ky: 3, method: "median2" })) && !same(B2.z, B1.z));

  // Canvas size…: larger at the top left, empty; smaller in the middle
  await mx(p, S0.bid, "image", "Adjust", "Canvas size…");
  check("Canvas size… opens with the scan's own size, centred", await p.locator("#aTRw").inputValue() === "64" && await p.locator("#aTRh").inputValue() === "64" && await p.locator("#aTRp").inputValue() === "c");
  await p.fill("#aTRw", "80"); await p.fill("#aTRh", "72"); await p.selectOption("#aTRp", "tl"); await p.locator("#aTRz").check(); await W(p, 150); await ok(p);
  const C1 = await last(p, "canvas"), e1 = C1 && C1.z.filter(v => v == null).length;
  check("80 × 72 at the top left: the scan's cells where they were, the 1 024 new ones empty", C1 && agrees(C1, want(M, { op: "canvas", w: 80, h: 72, pos: "tl", empty: true })) && e1 === 80 * 72 - 64 * 64, String(e1));
  check("the report says the new cells are left empty (beyond ImageJ) and gives ImageJ's command without zero", /left empty/.test(rowsOf(C1.rows)["New cells"] || "") && /position=Top-Left"\);/.test(C1.method));
  await mx(p, S0.bid, "image", "Adjust", "Canvas size…"); await p.fill("#aTRw", "40"); await p.fill("#aTRh", "30"); await ok(p);
  const C2 = await last(p, "canvas");
  check("40 × 30 in the middle: the scan cut to its middle cells", C2 && agrees(C2, want(M, { op: "canvas", w: 40, h: 30, pos: "c" })) && C2.nx === 40 && C2.ny === 30);

  // Duplicate…: a rectangle drawn on the image, then the whole scan
  await toFront(p, S0.bid);
  await win(p, S0.bid).locator('[data-mxt="rect"]').click(); await W(p, 200);
  const box = await win(p, S0.bid).locator(".mximg canvas").boundingBox();
  await p.mouse.move(box.x + box.width * 0.30, box.y + box.height * 0.30); await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.50, { steps: 6 }); await p.mouse.up(); await W(p, 300);
  await mx(p, S0.bid, "image", "Duplicate…");
  check("Duplicate… offers the scan's name with _1, ready to take, and Only the selection, ticked", await p.locator("#dpN").inputValue() === `${S0.name}_1` && !await p.locator("#formOk").isDisabled() && await p.locator("#dpS").isChecked(), await p.locator("#dpN").inputValue());
  await p.fill("#dpN", S0.name); await W(p, 150);
  check("a name already taken is refused, saying so (OK waits)", await p.locator("#formOk").isDisabled() && /Another matrix is called/.test(await p.locator("#dpMsg").innerText()));
  await p.fill("#dpN", "NV corner"); await W(p, 150);
  check("a name a formula cannot read is refused, saying why", await p.locator("#formOk").isDisabled() && /letters, digits and single _/.test(await p.locator("#dpMsg").innerText()));
  await p.fill("#dpN", "NV_corner"); await W(p, 150); await ok(p);
  const D1 = await read(p, () => { const s = P().mats.flatMap(b => b.sheets).find(s => s.name === "NV_corner"); return s && { nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, zname: s.zname, raw: !!(s.raw && s.raw.hist && s.raw.hist.length) }; });
  const ok1 = D1 && D1.nx > 3 && D1.nx < 64 && D1.ny > 3 && D1.ny < 64;
  check(`the selection's ${D1 && D1.ny} × ${D1 && D1.nx} cells as a matrix of its own, each the scan's value at its X and Y`, ok1 && (() => { const xs = MA(D1.xs, D1.nx), ys = MA(D1.ys, D1.ny);
    for (let r = 0; r < D1.ny; r++) for (let c = 0; c < D1.nx; c++) { const i = M.xs.indexOf(xs[c]), j = M.ys.indexOf(ys[r]); if (i < 0 || j < 0 || M.z[j * 64 + i] !== D1.z[r * D1.nx + c]) return false; } return true; })(), JSON.stringify(D1 && { nx: D1.nx, ny: D1.ny }));
  check("it keeps the scan's names and units, and is original data with a record of where it came from", D1.zname && D1.raw);
  await esc3(p); await toFront(p, S0.bid); await p.keyboard.press("Shift+A"); await W(p, 200);
  await mx(p, S0.bid, "image", "Duplicate…");
  check("with nothing selected there is no selection to take", !await p.locator("#dpS").isVisible() || !await p.locator("#dpS").isChecked());
  await ok(p);
  const D2 = await read(p, nm => { const s = P().mats.flatMap(b => b.sheets).find(s => s.name === nm); return s && { nx: s.nx, ny: s.ny, z: s.z }; }, S0.name + "_1");
  check("the whole scan duplicated, every cell", D2 && D2.nx === 64 && D2.ny === 64 && same(D2.z, M.z), JSON.stringify(D2 && { nx: D2.nx }));

  // Data › Matrix has them too
  await toFront(p, S0.bid);
  await menu(p, "data", "Matrix", "Rotate, translate, bin", "Bin…");
  check("Data › Matrix › Rotate, translate, bin › Bin… opens the same dialog", await p.locator("#aTRo").inputValue() === "bin" && await p.locator("#aTRkx").isVisible());
  await p.selectOption("#aTRb", "sum"); await ok(p);
  const B3 = await last(p, "bin");
  check("2 × 2 summed: 32 × 32 cells, each the sum of its four in single precision", B3 && B3.p.method === "sum" && agrees(B3, want(M, { op: "bin", kx: 2, ky: 2, method: "sum" })));

  // One undo takes the last result back
  const nA = await read(p, () => P().ana.length), nM = await read(p, () => P().mats.length);
  await p.keyboard.press("Control+z"); await W(p, 700);
  check("one undo takes the sum and its matrix back", await read(p, () => P().ana.length) === nA - 1 && await read(p, () => P().mats.length) === nM - 1);

  // A cell of the scan typed over: the results follow
  await toFront(p, S0.bid);
  await win(p, S0.bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, S0.bid).locator(".mxval").click(); await win(p, S0.bid).locator(".mxval").fill("5e6"); await win(p, S0.bid).locator(".mxval").press("Enter"); await W(p, 1800);
  const S1 = await read(p, () => { const s = P().mats[0].sheets[0]; return { nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z }; }), M1 = matOfA(S1);
  check("the scan has the cell typed", S1.z.includes(5e6));
  const all = await anas(p, "ijtrans"), byId = id => all.find(a => a.id === id);
  check("Rotate is worked out again with it", agrees(byId(Ro.id), want(M1, { op: "rotate", angle: 30, interp: "bicubic", enlarge: true })));
  check("so are Translate, both Bins and both canvases", agrees(byId(Tr.id), want(M1, { op: "translate", dx: 2.5, dy: -1, interp: "bilinear" })) && agrees(byId(B1.id), want(M1, { op: "bin", kx: 4, ky: 3, method: "median" }))
    && agrees(byId(B2.id), want(M1, { op: "bin", kx: 4, ky: 3, method: "median2" })) && agrees(byId(C1.id), want(M1, { op: "canvas", w: 80, h: 72, pos: "tl", empty: true })) && agrees(byId(C2.id), want(M1, { op: "canvas", w: 40, h: 30, pos: "c" })));
  check("a duplicate is a copy: it keeps the values it was made with", same((await read(p, () => P().mats.flatMap(b => b.sheets).find(s => s.name === "NV_corner").z)), D1.z));

  // A reload
  const n = all.length;
  await p.reload(); await ready(p); await W(p, 800);
  check(`after a reload the ${n} results are there`, (await anas(p, "ijtrans")).length === n);
  check("the project's rules hold", (await read(p, () => projCheck(P()))).length === 0);
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The transform dialogs at ${w} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await read(p, () => P().mats[0].id);
  for (const path of [["Transform", "Rotate…"], ["Transform", "Translate…"], ["Transform", "Bin…"], ["Adjust", "Canvas size…"], ["Duplicate…"]]) {
    await mx(p, bid, "image", ...path);
    check(`${path[path.length - 1]} fits the screen`, await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
    await p.click("#formCancel"); await W(p, 250);
  }
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
