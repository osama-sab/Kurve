/* Fiji's menus on the matrix window (FIJI_SPEC F.1, the user's request of 17.12: "the UI is much different from Fiji ImageJ").
   A person who knows Fiji opens qudi's scan of NV centres and looks for the commands where Fiji has them: File, Edit, Image,
   Process, Analyze and Plugins on the window's bar, in Fiji's order and under Fiji's names; the tools in Fiji's order; the magnification
   in the window's title; Fiji's keys with Shift. Every item of the six menus is clicked once (a dialog it opens is left with
   Escape), and the commands of the old buttons are still found in Data › Matrix. The bar is one row at 1440 and 1024 px.
   Usage: node tools/flows/fijimenus.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, mxMb } from "./lib.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const { check, page, done } = await start();

const ex = t => new RegExp("^\\s*" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const scanBid = p => read(p, () => P().mats[0].id);
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
async function toFront(p, bid) {
  const b = p.locator(`.tk[data-tk="mx-${bid}"]`);
  if (await b.count() && !/\bfront\b/.test(await b.getAttribute("class") || "")) { await b.click(); await W(p, 350); }
}
// The last menu open, and an item of it by its label exactly.
const lastMenu = p => p.locator(".menu:visible").last();
const itemOf = (p, label) => lastMenu(p).locator("[role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(label) }) }).first();
// The window's menu k opened, and the submenus of path (all but the last) hovered.
async function openPath(p, bid, k, path) {
  await p.locator(mxMb(k)).click(); await W(p, 220);
  for (const l of path) { await itemOf(p, l).hover(); await W(p, 330); }
}
const labelsNow = p => lastMenu(p).locator("[role^=menuitem]").evaluateAll(bs => bs.map(b => ({ l: (b.querySelector(".mlab") || b).textContent.trim(), sub: b.getAttribute("aria-haspopup") === "menu", dis: b.disabled })));
async function shut(p) {
  for (let i = 0; i < 3; i++) {
    const open = await read(p, () => !![...document.querySelectorAll(".modal")].find(m => !m.hidden) || !!document.querySelector(".menu") || !!document.querySelector(".fpick,.cpick"));
    if (!open) return; await p.keyboard.press("Escape"); await W(p, 250);
  }
}
async function item(p, bid, k, ...path) { await toFront(p, bid); await openPath(p, bid, k, path.slice(0, -1)); await itemOf(p, path[path.length - 1]).click(); await W(p, 600); }
const magTxt = (p, bid) => win(p, bid).locator(".mxmagt").textContent();
const vis = (p, bid, sel) => read(p, ([bid, sel]) => { return [...document.querySelectorAll(sel)].some(e => !e.hidden && e.offsetParent !== null); }, [bid, sel]);
const modalTitle = p => read(p, () => { const m = [...document.querySelectorAll(".modal")].find(m => !m.hidden); return m ? (m.querySelector("h2,h3,[id$=Title]") || m).textContent.trim().slice(0, 80) : null; });
// The tool row's rows: how many distinct lines its items sit on.
const barRows = (p, bid) => read(p, bid => { const bar = document.querySelector(".toolbar"), tops = [];
  [...bar.children].filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 0).forEach(e => { const r = e.getBoundingClientRect(), m = r.top + r.height / 2; if (!tops.some(t => Math.abs(t - m) < 10)) tops.push(m); });
  return { rows: tops.length, over: bar.scrollWidth > bar.clientWidth + 1 }; }, bid);

await page("Fiji's menus on a scan's window: where Fiji has each command, under its name", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await scanBid(p), w = win(p, bid);
  const tops = await p.locator(".titlebar .mb").evaluateAll(bs => bs.map(b => b.textContent.trim()));
  check("with the scan in front the menu bar is Fiji's: File, Edit, Image, Process, Analyze, Plugins, then Confocal, Window and Help", tops.join() === "File,Edit,Image,Process,Analyze,Plugins,Confocal,Window,Help", tops.join());
  check("the scan's window has no menus of its own", await w.locator(".mxmenus, .mb").count() === 0);
  const tools = await p.locator("#mxTools [data-mxt]").evaluateAll(bs => bs.map(b => b.dataset.mxt));
  check("then the tools in Fiji's order: Rectangle, Oval, Polygon, Freehand, the lines, Angle, Point, Wand, Magnifying glass, Hand, then the Reader and the X–Y lines", tools.join() === "rect,oval,poly,free,line,angle,point,wand,zoom,hand,reader,cross", tools.join());
  check("the old buttons are gone (Contrast, Threshold, Selections, the lookup table, the zoom, Axes, Channels, Matrix)", await w.locator("[data-mxbc],[data-mxth],[data-mxrm],[data-mxlut],[data-mxax],[data-mxch],[data-mxmenu],[data-mxt],[data-mxplot]").count() === 0);
  let m0 = await magTxt(p, bid);
  check("the magnification is in the window's title, as Fiji's", /^\(\d[\d.,]*\s?%\)$/.test(m0.trim()), m0);
  const r = await barRows(p, bid);
  check("the bar is one row at 1600 px", r.rows === 1 && !r.over, JSON.stringify(r));

  // Each menu's own items, in Fiji's order
  const want = {
    file: ["New project", "New matrix…", "Open image…", "Import…", "Import folder…", "Curve from picture…", "Import settings…", "Loops", "Open project…", "Save project…", "Save a copy…", "Save image as", "Delete matrix…", "Preferences…"],
    edit: ["Undo", "Redo", "Undo list…", "Copy", "Clear", "Clear outside", "Fill…", "Invert", "Selection", "Wand settings…"],
    image: ["Adjust", "Properties…", "Color", "Stacks", "Crop…", "Duplicate…", "Rename…", "Transform", "Zoom", "Overlay", "Lookup tables", "Plot as graph", "Axes and colour bar", "Show results"],
    process: ["Smooth", "Sharpen", "Find edges", "Find maxima…", "Enhance contrast…", "Noise", "Shadows", "Binary", "Math", "FFT", "Filters", "Batch…", "Image calculator…", "Subtract background…"],
    analyze: ["Measure", "Analyze particles…", "Summarize", "Distribution…", "Label", "Clear results", "Set measurements…", "Set scale…", "Calibrate…", "Histogram", "Plot profile", "Surface plot", "Gels", "Tools", "Colocalization…"],
    plugins: ["Registration", "Tracking"], confocal: ["Objective test…", "Fit spots…", "Detect spots…", "Measure with errors…", "Profile with errors…", "Scan shift…"] };
  for (const k of Object.keys(want)) {
    await openPath(p, bid, k, []); const got = (await labelsNow(p)).map(x => /^(Undo|Redo)\b(?! list)/.test(x.l) ? x.l.slice(0, 4) : x.l); await shut(p);   // Undo names the step, as the toolbar's
    check(`${k[0].toUpperCase() + k.slice(1)}: ${want[k].join(", ")}`, got.join("|") === want[k].join("|"), got.join("|"));
  }
  await openPath(p, bid, "process", ["Filters"]); const flt = (await labelsNow(p)).map(x => x.l); await shut(p);
  check("Process › Filters in Fiji's order: Convolve, Gaussian blur, Median, Mean, Minimum, Maximum, Unsharp mask, Variance, Top hat, then the 3D ones", flt.join("|") === "Convolve…|Gaussian blur…|Median…|Mean…|Minimum…|Maximum…|Unsharp mask…|Variance…|Top hat…|Gaussian blur 3D…|Median 3D…|Mean 3D…|Minimum 3D…|Maximum 3D…|Variance 3D…", flt.join("|"));
  await openPath(p, bid, "image", ["Adjust"]); const adj = (await labelsNow(p)).map(x => x.l); await shut(p);
  check("Image › Adjust: Brightness/Contrast…, Threshold…, Local threshold…, Size…, Canvas size…", adj.join("|") === "Brightness/Contrast…|Threshold…|Local threshold…|Size…|Canvas size…", adj.join("|"));
  await openPath(p, bid, "image", ["Transform"]); const trf = (await labelsNow(p)).map(x => x.l); await shut(p);
  check("Image › Transform in Fiji's order: the flips, the quarter turns, Rotate…, Translate…, Bin…, Image to results", trf.slice(0, 8).join("|") === "Flip horizontally|Flip vertically|Rotate 90 degrees right|Rotate 90 degrees left|Rotate…|Translate…|Bin…|Image to results", trf.join("|"));

  // What a Fiji user does first, through the menus
  await item(p, bid, "image", "Zoom", "In"); const m1 = await magTxt(p, bid);
  check("Image › Zoom › In: the magnification in the title grows", parseFloat(m1.replace(/[^\d.]/g, "")) > parseFloat(m0.replace(/[^\d.]/g, "")), `${m0} → ${m1}`);
  await item(p, bid, "image", "Zoom", "Set", "100 %"); check("Image › Zoom › Set › 100 %", (await magTxt(p, bid)).trim() === "(100 %)", await magTxt(p, bid));
  await item(p, bid, "image", "Zoom", "To fit"); check("Image › Zoom › To fit gives the fit back", (await magTxt(p, bid)).trim() === m0.trim(), await magTxt(p, bid));
  await item(p, bid, "image", "Adjust", "Brightness/Contrast…"); check("Image › Adjust › Brightness/Contrast… opens it beside the image", await vis(p, bid, ".mxbc"));
  await item(p, bid, "image", "Adjust", "Threshold…"); check("Image › Adjust › Threshold… opens it beside the image, the cells in range in red", await vis(p, bid, ".mxth"));
  await item(p, bid, "image", "Lookup tables", "Fire");
  check("Image › Lookup tables › Fire", await read(p, () => P().mats[0].sheets[0].disp && P().mats[0].sheets[0].disp.lut) === "ij:fire");
  await item(p, bid, "edit", "Selection", "Select all"); const all = await w.locator(".mxsel").textContent();
  check("Edit › Selection › Select all: every cell selected", /^N 4096 /.test(all), all);
  await item(p, bid, "edit", "Selection", "Select none"); check("Edit › Selection › Select none", (await w.locator(".mxsel").textContent()) === "");
  await item(p, bid, "analyze", "Tools", "ROI Manager"); check("Analyze › Tools › ROI Manager opens it beside the image", await vis(p, bid, ".mxroi"));
  await item(p, bid, "analyze", "Measure"); const mt = await modalTitle(p); await shut(p);
  check("Analyze › Measure with nothing selected asks for the region (the whole matrix to begin with)", /Measure/i.test(mt || ""), mt);
  const n0 = await read(p, () => anaList().length);
  await item(p, bid, "process", "FFT", "FFT");
  check("Process › FFT › FFT makes the power spectrum", await read(p, () => anaList().some(a => a.kind === "ijfft")), n0);
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 8000 }).catch(() => null), item(p, bid, "file", "Save image as", "TIFF (.tif)")]);
  check("File › Save image as › TIFF (.tif) writes the TIFF ImageJ opens", dl && /\.tif$/.test(dl.suggestedFilename()), dl && dl.suggestedFilename());
  await item(p, bid, "analyze", "Surface plot");
  check("Analyze › Surface plot: a 3D surface on a graph of its own", await read(p, () => P().graphs.some(g => g.plot && g.plot.layout === "3d" && g.plot.mat)));

  // Fiji's keys on the image (with Shift, as Fiji takes them)
  await toFront(p, bid); await item(p, bid, "image", "Adjust", "Threshold…"); // open, then the key closes nothing: it opens it
  const img = w.locator(".mximg"); const bb = await img.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await W(p, 200);
  await p.keyboard.press("Control+a"); await W(p, 200); check("Ctrl+A selects every cell", /^N 4096 /.test(await w.locator(".mxsel").textContent()));
  await p.keyboard.press("Shift+A"); await W(p, 200); check("Shift+A, Select none", (await w.locator(".mxsel").textContent()) === "");
  await p.keyboard.press("Shift+X"); await W(p, 500); const cx = await modalTitle(p); await shut(p); check("Shift+X, Crop…", /Crop/i.test(cx || ""), cx);
  await img.focus(); await p.keyboard.press("Shift+P"); await W(p, 500); const px = await modalTitle(p); await shut(p); check("Shift+P, Properties… (the names, units and positions)", !!px, px);
  await item(p, bid, "image", "Adjust", "Threshold…");
  await img.focus(); await p.keyboard.press("Shift+T"); await W(p, 300); check("Shift+T, Threshold", await vis(p, bid, ".mxth"));

  // One home a command: Kurve's own menus make and open matrices, the scan's own hold what is done to one
  await p.locator(".tk", { hasText: "Worksheet" }).first().click(); await W(p, 500);
  await p.click(`.titlebar .mb[data-menu="data"]`); await W(p, 250); await itemOf(p, "Matrix").hover(); await W(p, 400);
  const dm = (await labelsNow(p)).map(x => x.l); await shut(p);
  check("Data › Matrix makes and opens matrices, nothing else", dm.join("|") === "New matrix…|From columns…|From XYZ points…|From picture…|Open", dm.join("|"));
}, { timeout: 300000 });

// Every item of the six menus, clicked once: dealt out over four pages side by side, each on a scan of its own
const PARTS = 4, clicked = [];
await Promise.all(Array.from({ length: PARTS }, (_, part) => page(`Every item of the window's menus, part ${part + 1} of ${PARTS}`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await scanBid(p);
  await item(p, bid, "image", "Adjust", "Threshold…");   // with a threshold on, as Make binary takes it
  const leaves = [];
  async function walk(k, path) {
    await toFront(p, bid); await openPath(p, bid, k, path); const its = await labelsNow(p); await shut(p);
    for (const it of its) { if (it.dis) continue; if (it.sub) { if (path.length < 3) await walk(k, path.concat([it.l])); } else leaves.push([k, ...path, it.l]); }
  }
  for (const k of ["file", "edit", "image", "process", "analyze", "plugins", "confocal"]) await walk(k, []);
  const ours = /^(New project|Import…|Import folder…|Curve from picture…|Import settings…|Open project…|Save project…|Save a copy…|Preferences…)$/;   // the project's, the same in both bars: menus.mjs, file-drive and import.mjs click them
  for (let i = leaves.length - 1; i >= 0; i--) if (leaves[i][0] === "file" && ours.test(leaves[i][1])) leaves.splice(i, 1);
  // Clicked last: Undo, which takes the threshold away, and Add slice, which shows the new, empty slice (as ImageJ does), where the commands on whole numbers are disabled
  const late = L => L.at(-1) === "Add slice" ? 2 : /^Undo\b/.test(L.at(-1)) ? 1 : 0;
  const mine = leaves.filter((L, i) => i % PARTS === part).sort((a, b) => late(a) - late(b)), ran = [], failed = [];
  for (const L of mine) {
    try {
      if (late(L) === 1) { await toFront(p, bid); await openPath(p, bid, L[0], L.slice(1, -1)); await lastMenu(p).locator("[role^=menuitem]", { hasText: /^Undo\b/ }).first().click(); await W(p, 600); }   // its label names the last step
      else await item(p, bid, L[0], ...L.slice(1));
      ran.push(L.join(" › "));
    } catch (e) { failed.push(L.join(" › ") + ": " + e.message.split("\n")[0]); }
    await shut(p);
  }
  clicked.push(...ran);
  check(`part ${part + 1}: its items run (${ran.length} of ${leaves.length} clicked)`, !failed.length && ran.length === mine.length, failed.slice(0, 4).join(" | "));
  check(`part ${part + 1}: the document's rules hold after them`, await read(p, () => { const e = projCheck(P()); return !e || !e.length; }));
}, { timeout: 600000 })));
if (!process.env.ONLY) check(`every item of the menus clicked once (${clicked.length})`, clicked.length > 80 && new Set(clicked).size === clicked.length, clicked.length);

for (const [w, h] of [[1440, 900], [1024, 768]]) {
  await page(`The bar is one row at ${w} px`, async p => {
    await pickFiles(p, [NV]); await W(p, 1500);
    const bid = await scanBid(p); const r = await barRows(p, bid);
    check(`one row at ${w} px, nothing past its edge`, r.rows === 1 && !r.over, JSON.stringify(r));
  }, { vw: { width: w, height: h } });
}
await page("At 390 px the bar wraps and nothing goes past the screen", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await scanBid(p); const r = await barRows(p, bid);
  check("nothing past the bar's edge", !r.over, JSON.stringify(r));
  await p.locator('.titlebar .mb[data-menu="process"]').click(); await W(p, 300);
  const box = await lastMenu(p).boundingBox(); await shut(p);
  check("its Process menu fits the screen", box && box.x >= 0 && box.x + box.width <= 391, JSON.stringify(box));
}, { vw: { width: 390, height: 800 } });

await done();
