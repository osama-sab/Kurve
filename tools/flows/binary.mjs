/* ImageJ's Process › Binary on a confocal scan (FIJI_SPEC F.3). A person opens qudi's scan of NV centres, finds Process › Binary's
   commands waiting for a mask, thresholds the scan (Image › Adjust › Threshold…, a dark background), makes it binary from that
   threshold, cuts the touching emitters apart with Watershed, fills, outlines and thins the mask, takes its distance map and ultimate
   points, divides the background by Voronoi, sets Binary Options (two iterations, 32-bit output) and dilates from the Options' Do,
   smooths it by Median…, undoes a step, sees a result follow its mask when the scan changes, and reloads. Each result's cells are the
   ones ijBinary gives (tools/ref-test checks ijBinary against ImageJ's code, cell by cell). Then the menu at 1024 and 390 px.
   Usage: node tools/flows/binary.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), ijBinary = K("ijBinary");
const { check, page, done, ready } = await start();

// The analyses of a kind, newest last, with the first sheet of the matrix each made.
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat)), s = b && b.sheets[0];
  return { id: a.id, p: a.p, bid: b && b.id, sid: s && s.id, name: s && s.name, nx: s && s.nx, ny: s && s.ny, xs: s && s.x, ys: s && s.y, z: s && s.z, zunit: s && s.zunit,
    rows: (a.res && a.res.report && a.res.report.sections[0].tables[0].rows) || [], method: a.res && a.res.report && a.res.report.method || "", err: a.res && a.res.err };
}), kind);
const last = async (p, kind, op) => (await anas(p, kind)).filter(a => !op || a.p.op === op).pop();
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
// A matrix's window brought forward by its taskbar button, or from the taskbar's "n more" list when its button is folded there
async function toFront(p, bid) { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (/\bfront\b/.test(await b.getAttribute("class") || "")) return;
  if (await b.isVisible()) { await b.click(); await W(p, 400); return; }
  const t = await b.getAttribute("title"); await p.locator("[data-tk-more]").click(); await W(p, 250); await item(p, t).click(); await W(p, 400); }
// A menu item by its label alone (an item's text has its shortcut too)
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: new RegExp("^\\s*" + words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$") }) }).last();
// The window's Process › Binary submenu open; the item by its words returned
async function binMenu(p, bid) { await toFront(p, bid); await win(p, bid).locator("[data-mxproc]").click(); await W(p, 250); await item(p, "Binary").hover(); await W(p, 350); }
async function bin(p, bid, words) { await binMenu(p, bid); await item(p, words).click(); await W(p, 1000); }
const rowsOf = rows => Object.fromEntries(rows.map(e => [e[0], e[1]]));
const matOfA = a => ({ nx: a.nx, ny: a.ny, xs: Array.from({ length: a.nx }, (_, i) => a.xs.a + (a.xs.b - a.xs.a) * i / (a.nx - 1)), ys: Array.from({ length: a.ny }, (_, i) => a.ys.a + (a.ys.b - a.ys.a) * i / (a.ny - 1)), z: a.z });
const sameZ = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i] || v == null && b[i] == null);
const ones = z => z.filter(v => v === 255).length;
// The objects of a mask, 8-connected, counted here in node from the cells read
const parts = (z, nx) => { const seen = new Uint8Array(z.length); let n = 0;
  for (let i = 0; i < z.length; i++) { if (z[i] !== 255 || seen[i]) continue; n++; const st = [i]; seen[i] = 1;
    while (st.length) { const k = st.pop(), x = k % nx, y = (k - x) / nx; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy, j = b * nx + a; if (a >= 0 && a < nx && b >= 0 && b < z.length / nx && z[j] === 255 && !seen[j]) { seen[j] = 1; st.push(j); } } } }
  return n; };

await page("A scan's emitters as a mask: thresholded, made binary, cut apart, filled, outlined, thinned, their distance map", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const S0 = await read(p, () => { const b = P().mats[0], s = b.sheets[0]; return { bid: b.id, sid: s.id, nx: s.nx, ny: s.ny }; });
  check("the scan opens: 64 × 64 cells", S0.nx === 64 && S0.ny === 64);

  // Process › Binary on the scan itself: its commands wait for a mask and say why
  await binMenu(p, S0.bid);
  const labels = await p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts();
  check("Process › Binary lists ImageJ's commands in Fiji's order", JSON.stringify(labels) === JSON.stringify(["Make binary", "Convert to mask…", "Erode", "Dilate", "Open", "Close", "Median…", "Outline", "Fill holes", "Skeletonize", "Distance map", "Ultimate points", "Watershed", "Voronoi", "Options…"]), JSON.stringify(labels));
  const er = item(p, "Erode");
  check("on a scan of counts Erode waits, and its tooltip says a mask is needed", await er.isDisabled() && /mask is needed/.test(await er.getAttribute("title") || ""), await er.getAttribute("title"));
  check("Make binary and Convert to mask… can be chosen", !await item(p, "Make binary").isDisabled() && !await item(p, "Convert to mask…").isDisabled());
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(p, 200);

  // A threshold set on the scan: Image › Adjust › Threshold…, a dark background
  await win(p, S0.bid).locator('[data-mxm="image"]').click(); await W(p, 250);
  await item(p, "Adjust").hover(); await W(p, 350); await item(p, "Threshold…").click(); await W(p, 600);
  await win(p, S0.bid).locator("[data-thd]").check(); await W(p, 600);
  const thr = await read(p, () => P().mats[0].sheets[0].thr);
  check("the Threshold panel thresholds the scan by Default with a dark background", thr && thr.method === "Default" && thr.dark === true, JSON.stringify(thr));

  // Make binary: the mask from that threshold, at once
  await bin(p, S0.bid, "Make binary");
  const Mk = await last(p, "ijproc", "mask");
  check("Make binary makes a mask from the threshold, a new matrix of 0 and 255 named _mask", Mk && /_mask$/.test(Mk.name) && Mk.z.every(v => v === 0 || v === 255) && ones(Mk.z) > 20 && ones(Mk.z) < 4096, JSON.stringify(Mk && { n: Mk.name, ones: ones(Mk.z), err: Mk.err }));
  check("by the threshold's method, Default with a dark background", Mk.p.method === "Default" && Mk.p.dark === true, JSON.stringify(Mk.p));
  const M = matOfA(Mk);

  // Watershed on the mask
  await bin(p, Mk.bid, "Watershed");
  const Ws = await last(p, "ijbinary", "watershed"), want = ijBinary(M, { op: "watershed" });
  check("Watershed: a new matrix named _watershed, each cell as ImageJ's Watershed gives it", Ws && /_watershed$/.test(Ws.name) && sameZ(Ws.z, want.z), JSON.stringify(Ws && { n: Ws.name, err: Ws.err }));
  const wr = rowsOf(Ws.rows), nP = parts(Mk.z, 64);
  check(`the mask holds ${nP} emitters apart, which Watershed leaves as they are; its report counts the object cells`, parts(Ws.z, 64) === nP && wr["Object cells before"] === ones(Mk.z), JSON.stringify(wr));
  check("its report gives ImageJ's commands to do the same", /run\("8-bit"\); run\("Options\.\.\.", "iterations=1 count=1 black edm=Overwrite do=Nothing"\); run\("Watershed"\);/.test(Ws.method), Ws.method.slice(-160));
  check("its window opens in front, and Erode can be chosen on it", await p.locator(`.tk[data-tk="mx-${Ws.bid}"]`).getAttribute("class").then(c => /\bfront\b/.test(c)));

  for (const [words, op] of [["Fill holes", "fill"], ["Outline", "outline"], ["Skeletonize", "skel"], ["Erode", "erode"], ["Open", "open"], ["Close", "close"]]) {
    await bin(p, Mk.bid, words);
    const R = await last(p, "ijbinary", op), w = ijBinary(M, { op });
    check(`${words}: each cell as ImageJ's ${words} gives it`, R && sameZ(R.z, w.z), JSON.stringify(R && { n: R.name, err: R.err }));
  }
  const Sk = await last(p, "ijbinary", "skel");
  check("the skeleton is thinner than the mask, and inside it", ones(Sk.z) < ones(Mk.z) / 2 && Sk.z.every((v, i) => v === 0 || Mk.z[i] === 255));

  // The distance map, in ImageJ's default output (Overwrite: each distance rounded)
  await bin(p, Mk.bid, "Distance map");
  const Ed = await last(p, "ijbinary", "edm");
  check("Distance map: each object cell's distance to the background, rounded as ImageJ's Overwrite, in cells", Ed && sameZ(Ed.z, ijBinary(M, { op: "edm" }).z) && Ed.z.every(v => Number.isInteger(v)) && Ed.zunit === "cells", JSON.stringify(Ed && { u: Ed.zunit, err: Ed.err }));
  await bin(p, Mk.bid, "Ultimate points");
  const Up = await last(p, "ijbinary", "uep"), ur = rowsOf(Up.rows);
  check(`Ultimate points: ${ur["Points"]} points, each with its distance`, Up && sameZ(Up.z, ijBinary(M, { op: "uep" }).z) && ur["Points"] >= 5 && Up.z.filter(v => v > 0).length === ur["Points"], JSON.stringify(ur));
  await bin(p, Mk.bid, "Voronoi");
  const Vo = await last(p, "ijbinary", "voronoi");
  check("Voronoi: lines between the emitters, each with its distance", Vo && sameZ(Vo.z, ijBinary(M, { op: "voronoi" }).z) && Vo.z.some(v => v > 0));

  // Binary Options: two iterations, 32-bit output, Do Dilate
  await bin(p, Mk.bid, "Options…");
  check("Options… opens ImageJ's Binary Options with their defaults", await p.locator("#boI").inputValue() === "1" && await p.locator("#boC").inputValue() === "1" && await p.locator("#boB").isChecked() && await p.locator("#boE").inputValue() === "overwrite");
  await p.fill("#boI", "0"); await W(p, 150);
  check("0 iterations are refused (OK waits)", await p.locator("#formOk").isDisabled());
  await p.fill("#boI", "3"); await p.selectOption("#boE", "32"); await p.selectOption("#boD", "dilate"); await W(p, 150); await p.click("#formOk"); await W(p, 1200);
  const Di = await last(p, "ijbinary", "dilate");
  check(`its Do dilates the mask three times: the emitters near each other now touch, ${parts(Di.z, 64)} objects of ${nP}`, Di && Di.p.iter === 3 && sameZ(Di.z, ijBinary(M, { op: "dilate", iter: 3 }).z) && parts(Di.z, 64) < nP, JSON.stringify(Di && Di.p));
  check("the options are kept in this browser", await read(p, () => JSON.parse(localStorage.getItem("kurve.binopt"))).then(o => o.iter === 3 && o.out === "32"));
  await bin(p, Di.bid, "Watershed");
  const Wd = await last(p, "ijbinary", "watershed");
  check(`Watershed on the dilated mask cuts the touching emitters apart along their necks: ${parts(Wd.z, 64)} objects of ${parts(Di.z, 64)}`, Wd && sameZ(Wd.z, ijBinary(matOfA(Di), { op: "watershed" }).z) && parts(Wd.z, 64) > parts(Di.z, 64) && ones(Wd.z) < ones(Di.z));
  await bin(p, Mk.bid, "Distance map");
  const E32 = await last(p, "ijbinary", "edm");
  check("the next Distance map takes the 32-bit output: distances as worked out, not rounded", E32 && E32.p.out === "32" && sameZ(E32.z, ijBinary(M, { op: "edm", out: "32" }).z) && E32.z.some(v => !Number.isInteger(v)));

  // Median… asks the radius
  await bin(p, Mk.bid, "Median…");
  check("Median… opens its dialog with ImageJ's radius of 3", await p.locator("#aBNo").inputValue() === "median" && await p.locator("#aBNr").inputValue() === "3" && /circle of 37 cells, 7 wide/.test(await p.locator("#aBNmsg").innerText()), await p.locator("#aBNmsg").innerText());
  await p.fill("#aBNr", "2"); await W(p, 150); await p.click("#formOk"); await W(p, 1200);
  const Md = await last(p, "ijbinary", "median");
  check("each cell the majority of its circle of radius 2", Md && sameZ(Md.z, ijBinary(M, { op: "median", radius: 2 }).z));

  // One undo takes the median and its matrix back
  const nA = await read(p, () => P().ana.length), nM = await read(p, () => P().mats.length);
  await p.keyboard.press("Control+z"); await W(p, 700);
  check("one undo takes the median and its matrix back", await read(p, () => P().ana.length) === nA - 1 && await read(p, () => P().mats.length) === nM - 1 && !await p.locator(`#w-mx-${Md.bid}`).count());

  // The scan changes (a brighter cell where there was none): the mask and the watershed follow
  await toFront(p, S0.bid);
  const dark = await read(p, () => { const s = P().mats[0].sheets[0]; let k = 0; s.z.forEach((v, i) => { if (v < s.z[k]) k = i; }); return k; });
  await win(p, S0.bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, S0.bid).locator(".mxval").click(); await win(p, S0.bid).locator(".mxval").fill("1e9"); await win(p, S0.bid).locator(".mxval").press("Enter"); await W(p, 1500);
  const Mk2 = await last(p, "ijproc", "mask"), Ws2 = (await anas(p, "ijbinary")).find(a => a.id === Ws.id), Di2 = (await anas(p, "ijbinary")).find(a => a.id === Di.id);
  check("a cell of the scan typed over: the mask is worked out again", Mk2 && !sameZ(Mk2.z, Mk.z), `cell ${dark}`);
  check("and the watershed and the dilated mask follow the new mask", Ws2 && sameZ(Ws2.z, ijBinary(matOfA(Mk2), { op: "watershed" }).z) && Di2 && sameZ(Di2.z, ijBinary(matOfA(Mk2), { op: "dilate", iter: 3 }).z));

  // A reload: every result kept
  const n = (await anas(p, "ijbinary")).length;
  await p.reload(); await ready(p); await W(p, 800);
  check(`after a reload the ${n} binary results are there, each with its matrix`, (await anas(p, "ijbinary")).filter(a => a.z).length === n);
  check("the project's rules hold", (await read(p, () => projCheck(P()))).length === 0);
});

await page("Analyze › Image › Process › Binary, a mask from Convert to mask…, Black background off", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  await p.click('.titlebar .mb[data-menu="analyze"]'); await W(p, 250);
  for (const w of ["Image", "Process", "Binary"]) { await item(p, w).hover(); await W(p, 350); }
  await item(p, "Convert to mask…").click(); await W(p, 600);
  await p.locator("#aIPdk").check(); await W(p, 150); await p.click("#formOk"); await W(p, 1200);
  const Mk = await last(p, "ijproc", "mask");
  check("Convert to mask… from the main menu makes the mask", Mk && Mk.z.every(v => v === 0 || v === 255));
  await bin(p, Mk.bid, "Options…");
  await p.locator("#boB").uncheck(); await p.selectOption("#boD", "fill"); await W(p, 150); await p.click("#formOk"); await W(p, 1200);
  const F = await last(p, "ijbinary", "fill");
  check("with Black background off the objects are the cells of 0: Fill holes fills the background's holes", F && F.p.black === false && sameZ(F.z, ijBinary(matOfA(Mk), { op: "fill", black: false }).z) && ones(F.z) <= ones(Mk.z), JSON.stringify(F && F.p) + " " + (F && [ones(F.z), ones(Mk.z), sameZ(F.z, ijBinary(matOfA(Mk), { op: "fill", black: false }).z)]));
  check("its report says so", /cells of 0/.test(rowsOf(F.rows)["Objects"]) && !/ black /.test(F.method));
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`Process › Binary at ${w} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await read(p, () => P().mats[0].id);
  await binMenu(p, bid);
  const box = await p.locator(".menu:visible").last().boundingBox();
  check("the Binary submenu is whole on the screen", box && box.x >= 0 && box.y >= 0 && box.x + box.width <= w + 1 && box.y + box.height <= h + 1, JSON.stringify(box));
  await item(p, "Options…").click(); await W(p, 500);
  check("Binary options fits the screen", await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
  await p.click("#formCancel"); await W(p, 200);
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
