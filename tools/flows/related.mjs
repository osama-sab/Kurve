/* What belongs together (FRAME_SPEC 8, "Related"; DESKTOP_SPEC D.8, as Prism's family). A person opens last week's project and asks a graph where
   it comes from: one press to its sheet, the columns it draws selected, and Back. A fit is found from its graph and from its sheet; a sample
   with a background from another sheet knows both; a figure its graphs and their sheets; statistics the graph of the same data. qudi's
   scan: the lines taken out of it, what Process made, its map, each with the way back; the scan deleted and had back; a reload. A sheet, a
   workbook and a scan renamed with what is named after them, in one step. The list in the strip, in the menus, by the keys, folded, sized, at
   1440, 1024 and 390 px and on the floating desk.
   Usage: node tools/flows/related.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, menu, row, ctxItem, pickFiles, openProjectFile, mxMb, here, FIX } from "./lib.mjs";

const { check, page, done, ready } = await start();
const J = JSON.stringify, VW = { vw: { width: 1440, height: 900 } }, eq = (a, b) => J(a) === J(b);
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")], SCAN = "Confocal xy 20261120-1405-31";
// The list as a person reads it: whose it is, and under each heading its rows, "name · note".
const list = p => read(p, () => { const b = document.querySelector("#xRel"); if (!b || b.hidden || !b.getClientRects().length) return null; const h = b.querySelector("#xRelH"), o = { of: h.querySelector("span") ? h.querySelector("span").textContent : "", open: h.getAttribute("aria-expanded") === "true" };
  b.querySelectorAll("[role=group]").forEach(g => { o[g.getAttribute("aria-label")] = [...g.querySelectorAll(".xr")].map(r => r.querySelector(".xn").textContent + (r.querySelector(".xnote") ? " · " + r.querySelector(".xnote").textContent : "")); }); const e = b.querySelector(".xempty"); if (e) o.empty = e.textContent; return o; });
const rel = (p, name) => p.locator("#xRel .xr").filter({ has: p.locator(".xn", { hasText: new RegExp("^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$") }) }).first();
const open = async (p, name) => { await rel(p, name).click(); await W(p, 700); };
const front = p => read(p, () => (document.querySelector("#tabs .tk.front .tkn") || {}).textContent || null);
// The worksheet: the sheet shown, the letters selected, and whether the keys are in it.
const ws = p => read(p, () => ({ sheet: sheetName(curSheet()), sel: [...document.querySelectorAll("#ws th.ch.hsel")].map(e => e.textContent.trim()[0]).join(""), keys: !!document.activeElement.closest("#ws") }));
const shut = async p => { for (let i = 0; i < 6 && await p.locator("#dockBar [data-dclose]:visible").count(); i++) { await p.locator("#dockBar [data-dclose]:visible").first().click(); await W(p, 300); } await W(p, 300); };
const names = p => read(p, () => ({ books: bookList().map(b => b.name), sheets: sheetList().map(s => s.name), graphs: graphIds().map(graphName), mats: matBooks().map(b => [b.name, b.sheets.map(s => s.name)]) }));
const undoN = p => read(p, () => document.querySelector("#undoBtn").title);
const errs = p => read(p, () => projCheck(P()));
const key = async (p, k, ms) => { await p.keyboard.press(k); await W(p, ms || 500); };
const plotSel = async p => { await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 900); };

await page("From a graph to the columns it draws, and back", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 800);
  await row(p, "Graph 1").click(); await W(p, 600); let L = await list(p);
  check("Graph 1 in front: under the tree its sheet with the column's letter, and the statistics of the same data", L && L.of === "Graph 1" && eq(L["Made from"], ["A_01 · B"]) && eq(L["Same data"], ["Statistics 1"]) && !L["Used in"] && !L.Fits, J(L));
  const u0 = await undoN(p); await open(p, "A_01"); let s = await ws(p); check("its sheet pressed: A_01, the column it draws selected, the keys in the sheet", s.sheet === "A_01" && s.sel === "B" && s.keys, J(s)); check("…nothing to undo: looking is no change", await undoN(p) === u0);
  L = await list(p); check("the list is the sheet's now: the statistics and the graph, with the column each reads", L.of === "A_01" && eq(L["Used in"], ["Statistics 1 · B", "Graph 1 · B"]) && !L["Made from"], J(L));
  await key(p, "Alt+ArrowLeft", 700); check("Alt+← : Graph 1 again", await front(p) === "Graph 1" && (await list(p)).of === "Graph 1", await front(p));
  await open(p, "Statistics 1"); L = await list(p); check("the statistics: made from A_01, and Graph 1 draws the same", L.of === "Statistics 1" && eq(L["Made from"], ["A_01 · B"]) && eq(L["Same data"], ["Graph 1"]), J(L));
  await row(p, "Figure 1").click(); await W(p, 700); L = await list(p); check("a figure: its graphs, then their sheets", L.of === "Figure 1" && eq(L["Made from"], ["(a) Graph 5", "(b) Graph 6", "C_01", "C_02"]), J(L)); await open(p, "C_02"); L = await list(p); check("…and from the sheet the graph and the figure it is in", (await ws(p)).sheet === "C_02" && eq(L["Used in"], ["(b) Graph 6 · B", "Figure 1"]), J(L));
  await p.locator("#wsTabs .wstab", { hasText: "C_01" }).click(); await W(p, 500); check("another sheet of the workbook by its tab: its own", (await list(p)).of === "C_01" && eq((await list(p))["Used in"], ["(a) Graph 5 · B", "Figure 1"]), J(await list(p)));
  // several columns on one graph
  await pickFiles(p, [["run.csv", "Time,Red,Green,Blue,Dark\n" + Array.from({ length: 40 }, (_, i) => `${i},${i + 1},${i * 2},${i * 3},${5}`).join("\n")]]); await p.click("#impGo"); await W(p, 1200);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="3"]').click({ modifiers: ["Shift"] }); await W(p, 300); await plotSel(p); L = await list(p); const g = L.of;
  check("three columns plotted: their letters as a run", eq(L["Made from"], ["run · B–D"]), J(L)); await open(p, "run"); s = await ws(p); check("…all three selected on the sheet", s.sheet === "run" && s.sel === "BCD", J(s));
  await p.locator('#ws th.ch[data-ch="4"]').click(); await W(p, 300); await plotSel(p); await W(p, 300); L = await list(p); check("a fourth on a graph of its own: E alone, and no graph said to read the same", eq(L["Made from"], ["run · E"]) && !L["Same data"] && L.of !== g, J(L)); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, VW);

await page("A fit, a background of another sheet, an empty sheet", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 800); await row(p, "Graph 2").click(); await W(p, 600);
  await menu(p, "analyze", "Curve fit…"); await W(p, 500); await p.locator("#doFit").click(); await W(p, 1200); await shut(p); let L = await list(p); check("Graph 2 after a fit: its fit, by the column and the model", L.of === "Graph 2" && L.Fits && L.Fits.length === 1 && /^Intensity · Gaussian/.test(L.Fits[0]), J(L));
  await open(p, "Intensity"); check("pressed: Results with that fit", /on Intensity/.test(await p.locator("#pane-res .rtitle").innerText()) && await front(p) === "Graph 2", await p.locator("#pane-res .rtitle").innerText()); await shut(p);
  await open(p, "A_02"); L = await list(p); check("its sheet has the fit too", L.of === "A_02" && L.Fits && L.Fits.length === 1 && eq(L["Used in"], ["Graph 2 · B"]), J(L));
  await rel(p, "Intensity").click({ button: "right" }); await W(p, 300); check("a fit's right-click: its results, its column", eq((await p.locator(".menu:visible .mlab").allInnerTexts()), ["Show in Results", "Go to its column"]), J(await p.locator(".menu:visible .mlab").allInnerTexts())); await ctxItem(p, "Go to its column"); check("…its column", (await ws(p)).sel === "B", J(await ws(p)));
  // B_02 less the background measured on B_01, on the graph
  await row(p, "Graph 4").click(); await W(p, 700); await menu(p, "data", "Transform", "Column arithmetic"); await W(p, 600); const ref = p.locator('#w-tool select[data-pk="ref"]'), to = await read(p, () => { const s = document.querySelector('#w-tool select[data-pk="ref"]'), o = [...s.options].find(o => /B_01/.test(o.textContent)); return o ? o.value : null; }); await ref.selectOption(to); await W(p, 400); await p.click("#tlOk"); await W(p, 900); await shut(p);
  L = await list(p); check("a background of B_01 subtracted on Graph 4: made from both sheets", L.of === "Graph 4" && eq(L["Made from"], ["B_01 · B", "B_02 · B"]), J(L)); await rel(p, "B_01").hover(); await W(p, 900); check("…and its picture says how", /A step reads Intensity/.test(await p.locator("#xPeek .xpc").innerText()), await p.locator("#xPeek .xpc").innerText().catch(() => "no picture"));
  await open(p, "B_01"); L = await list(p); check("B_01 knows the graph that reads it as its background", (L["Used in"] || []).includes("Graph 4 · B") && (L["Used in"] || []).includes("Graph 3 · B"), J(L));
  await p.locator("#wsTabs").getByRole("button").last().click(); await W(p, 700); L = await list(p); check("a new sheet: nothing yet, in two words", L.empty === "Nothing yet.", J(L)); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, VW);

const WIDE = { vw: { width: 1920, height: 1000 } };
await page("A scan, and everything made of it", async p => {
  p.setDefaultTimeout(8000); await pickFiles(p, [NV]); await W(p, 1300); let L = await list(p); check("the scan just opened: nothing yet", L && L.of === SCAN && L.empty === "Nothing yet.", J(L));
  await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 300); await p.locator(".win.mxwin:visible .mximg").last().focus(); await key(p, "k", 1300); L = await list(p); check("a row and a column taken out and plotted: the graph knows its sheet, and the scan behind it", eq(L["Made from"], ["Dev1Ctr0 lines · E", SCAN]), J(L));
  await open(p, SCAN); check("the scan from there in one press", await front(p) === SCAN); L = await list(p); check("the scan: the sheet of lines, then the graphs of it", eq(L["Used in"], ["Dev1Ctr0 lines", "Graph 1", "Graph 2"]), J(L));
  await p.click(mxMb("process")); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Smooth/ }).first().click(); await W(p, 1200); const blur = (await list(p)).of; L = await list(p); check("Process › Smooth: the new image is made from the scan, its numbers beside it", eq(L["Made from"], [SCAN]) && (L["Used in"] || []).length === 1, J(L));
  await open(p, SCAN); await p.click(mxMb("image")); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Plot as graph" }).hover(); await W(p, 350); await ctxItem(p, /^Image$/); await W(p, 900); L = await list(p); check("its map: made from the scan, and the smoothed image reads the same", eq(L["Made from"], [SCAN]) && eq(L["Same data"], [blur]), J(L));
  await open(p, SCAN); L = await list(p); check("the scan lists the image once, without its sheet of numbers", L["Used in"].filter(n => n === blur).length === 1 && L["Used in"].length === 5, J(L));
  await p.reload(); await ready(p); await W(p, 1300); await row(p, "Graph 1").click(); await W(p, 600); L = await list(p); check("a reload: the copy still knows its scan", eq(L["Made from"], ["Dev1Ctr0 lines · B", SCAN]), J(L));
  await row(p, SCAN).click({ button: "right" }); await W(p, 300); await ctxItem(p, "Delete the matrix book"); await p.locator(".modal:visible .btn", { hasText: /^Delete$/ }).click(); await W(p, 900); await row(p, "Graph 1").click(); await W(p, 500); L = await list(p); check("the scan deleted: the sheet alone is left, no dead row", eq(L["Made from"], ["Dev1Ctr0 lines · B"]), J(L)); await key(p, "Control+z", 900); await row(p, "Graph 1").click(); await W(p, 500); L = await list(p); check("…Ctrl+Z: the scan is back in it", eq(L["Made from"], ["Dev1Ctr0 lines · B", SCAN]), J(L)); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, WIDE);

await page("Renamed together, in one step", async p => {
  p.setDefaultTimeout(8000); await pickFiles(p, [NV]); await W(p, 1300); await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 300); await p.locator(".win.mxwin:visible .mximg").last().focus(); await key(p, "k", 1300); await open(p, SCAN);
  const dlg = () => read(p, () => { const d = document.querySelector("#fdRn"); return d && !d.hidden ? [...d.querySelectorAll("li")].map(l => [...l.children].map(e => e.textContent).join(" → ")) : []; }), n0 = await names(p);
  await p.locator(".win.mxwin:visible [data-mxs]").last().dblclick(); await W(p, 400); check("the scan's matrix, its name unchanged: nothing to rename with it", eq(await dlg(), []), J(await dlg())); await p.fill("#mrNm", "NV7"); await W(p, 200); check("a name typed: the sheet of lines would follow, ticked", eq(await dlg(), ["Sheet Dev1Ctr0 lines → NV7 lines"]) && await p.locator("#fdWith").isChecked(), J(await dlg()));
  await p.click("#formOk"); await W(p, 900); let n = await names(p); check("both renamed", n.mats[0][1][0] === "NV7" && n.sheets.includes("NV7 lines"), J(n)); check("…the status bar says so", /Renamed NV7 and NV7 lines/.test(await p.locator("#sbMsg").innerText()), await p.locator("#sbMsg").innerText()); await key(p, "Control+z", 800); check("one Ctrl+Z takes both back", eq(await names(p), n0), J(await names(p)));
  await p.locator(".win.mxwin:visible [data-mxs]").last().dblclick(); await W(p, 400); await p.fill("#mrNm", "NV7"); await p.locator("#fdRn .chk").click(); await p.click("#formOk"); await W(p, 800); n = await names(p); check("the tick taken away: the scan alone", n.mats[0][1][0] === "NV7" && n.sheets.includes("Dev1Ctr0 lines"), J(n));
  // a sheet, its graph named after it, and one whose name only begins alike
  await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); const ren = async (from, to) => { await row(p, from).click(); await W(p, 500); await key(p, "F2", 400); await p.fill("#fdGn", to); await p.click("#formOk"); await W(p, 600); }; await ren("Graph 1", "A_01 cleaned"); await row(p, "A_01").click(); await W(p, 400); await key(p, "F2", 400);
  await p.fill("#fdSn", "Blank"); await W(p, 200); check("A_01 renamed: its graph “A_01 cleaned” with it, not its statistics", eq(await dlg(), ["Graph A_01 cleaned → Blank cleaned"]), J(await dlg())); await p.click("#formOk"); await W(p, 800); n = await names(p); check("…both", n.sheets.includes("Blank") && n.graphs.includes("Blank cleaned"), J(n)); await key(p, "Control+z", 800); n = await names(p); check("…one step back", n.sheets.includes("A_01") && n.graphs.includes("A_01 cleaned"), J(n));
  await ren("A_01 cleaned", "A_012"); await row(p, "A_01").click(); await W(p, 400); await key(p, "F2", 400); await p.fill("#fdSn", "Blank"); await W(p, 200); check("a graph called A_012 is not named after A_01", eq(await dlg(), []), J(await dlg())); await p.click("#formCancel"); await W(p, 300);
  // a result sheet and its analysis
  await row(p, "Statistics 1").click(); await W(p, 400); await key(p, "F2", 400); await p.fill("#fdSn", "Noise of A"); await p.click("#formOk"); await W(p, 700); await menu(p, "window", /^Tool windows/, /^Results$/); await W(p, 500); check("a result sheet renamed: its analysis has the name in Results", (await p.locator("#rShowing option").allInnerTexts()).includes("Noise of A"), J(await p.locator("#rShowing option").allInnerTexts())); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, WIDE);

await page("In the menus, the strip and the search; by the keys; folded and sized", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 800); const sub = async () => { await p.locator(".menu:visible .mi", { hasText: /^Related/ }).last().hover(); await W(p, 400); return p.locator(".menu.sub:visible .mi .mlab").allInnerTexts(); };
  await p.locator("#tabs .tk[data-tk]", { hasText: "Graph 1" }).click({ button: "right" }); await W(p, 300); check("a tab's menu: Related, its list", eq(await sub(), ["A_01", "Statistics 1"])); await ctxItem(p, /^A_01/); check("…which opens it, the column selected", (await ws(p)).sheet === "A_01" && (await ws(p)).sel === "B", J(await ws(p)));
  await row(p, "B_01").click({ button: "right" }); await W(p, 300); check("a row's menu: of that row, not of the one in front", eq(await sub(), ["Graph 3"])); await key(p, "Escape", 150); await key(p, "Escape", 150); await p.locator("#xplTree .xr[data-xbook]").filter({ hasText: "Sample B" }).click({ button: "right" }); await W(p, 300); check("a workbook's: of all its sheets", eq(await sub(), ["Graph 3", "Graph 4"])); await key(p, "Escape", 150); await key(p, "Escape", 150);
  await p.locator("#wsTabs .wstab", { hasText: "A_02" }).click({ button: "right" }); await W(p, 300); check("a sheet's tab too", eq(await sub(), ["Graph 2"])); await key(p, "Escape", 150); await key(p, "Escape", 150);
  // the keys
  await key(p, "Alt+2"); const at = () => read(p, () => { const a = document.activeElement; return a.closest("#xRel") ? (a.querySelector(".xn") || a.querySelector("b")).textContent : a.id || a.tagName; }); check("Alt+2: the keys on its first row, a ring round it", await at() === "Statistics 1" && await read(p, () => getComputedStyle(document.activeElement).boxShadow !== "none"), await at()); await key(p, "ArrowDown"); check("↓", await at() === "Graph 1"); await key(p, "End", 200); await key(p, "ArrowUp", 200); check("↑", await at() === "Statistics 1"); await key(p, "ArrowUp", 200); check("…its heading above", await at() === "Related", await at()); await key(p, "ArrowDown", 200); await key(p, "Shift+F10"); check("Shift+F10: the row's menu", (await p.locator(".menu:visible .mlab").allInnerTexts()).some(t => /^Rename/.test(t))); await key(p, "Escape", 200); await key(p, "Escape", 300); check("Esc gives the keys back to the sheet", (await ws(p)).keys, await at());
  await key(p, "Alt+2"); await key(p, "End", 200); await key(p, "Enter", 700); check("Enter opens it", await front(p) === "Graph 1", await front(p));
  // found by other words
  await key(p, "Control+k"); await p.keyboard.type("where does this graph come from"); await W(p, 400); check("the search: where does this graph come from", /^Related/.test(await p.locator("#cmdkL .cmdk-i.on .lab").innerText()), await p.locator("#cmdkL .cmdk-i.on .lab").innerText()); await key(p, "Enter", 600); check("…goes to it", await at() === "A_01", await at());
  // folded, sized, kept
  const H = () => read(p, () => Math.round(document.querySelector("#xRel").getBoundingClientRect().height)), h0 = await H(); await p.click("#xRelH"); await W(p, 300); check("its heading folds it: the heading stays", !(await list(p)).open && await H() < 34, await H()); await p.reload(); await ready(p); await W(p, 900); check("…kept over a reload", !(await list(p)).open); await p.click("#xRelH"); await W(p, 300); check("…and opens it again as high as it was", await H() === h0, [await H(), h0]);
  const b = await p.locator("#xRelSplit").boundingBox(); await p.mouse.move(b.x + 60, b.y + 2); await p.mouse.down(); await p.mouse.move(b.x + 60, b.y - 80, { steps: 5 }); await p.mouse.up(); await W(p, 300); check("the line over it dragged: 80 px higher", Math.abs(await H() - h0 - 82) <= 4, [await H(), h0]); await row(p, "Figure 1").click(); await W(p, 600); check("…the same height for another document", Math.abs(await H() - h0 - 82) <= 4, await H());
  // the tree folded for a tool window
  await row(p, "Graph 1").click(); await W(p, 500); await menu(p, "analyze", "Curve fit…"); await W(p, 600); check("the Fit window open: the tree folded, the list with it", await list(p) === null); await p.click('#xplRail [data-xrk="rel"]'); await W(p, 400); check("the strip's last icon has it, and says whose", eq(await p.locator(".menu:visible .mlab").allInnerTexts(), ["A_01", "Statistics 1"]) && /Related to Graph 1/.test(await p.locator(".menu:visible").innerText()), await p.locator(".menu:visible").innerText()); await ctxItem(p, /^A_01/); check("…and opens it", (await ws(p)).sheet === "A_01");
}, { ...VW, timeout: 240000 });

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`At ${w} px`, async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await menu(p, "window", "Related"); await W(p, 400); let L = await list(p); check("Window › Related: the tree over the documents, the list in it", !!L && L.open && L.of !== "", J(L)); check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= innerWidth && document.querySelector("#xRel").getBoundingClientRect().bottom <= innerHeight));
  await row(p, "Graph 1").click(); await W(p, 800); await menu(p, "window", "Related"); await W(p, 400); L = await list(p); check("Graph 1's", L && L.of === "Graph 1" && eq(L["Made from"], ["A_01 · B"]), J(L)); await open(p, "A_01"); check("its sheet pressed: the tree gives way, the sheet with its column", await list(p) === null && (await ws(p)).sheet === "A_01" && (await ws(p)).sel === "B", J(await ws(p)));
}, { vw: { width: w, height: h } });

await page("On the floating desk", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 800); await menu(p, "window", "Layout", "Floating windows"); await W(p, 700); await menu(p, "window", "Related"); await W(p, 400); let L = await list(p); check("Window › Related opens the tree with it", !!L && L.open, J(L)); await row(p, "Graph 3").click(); await W(p, 800); await menu(p, "window", "Related"); await W(p, 400); L = await list(p); check("the window in front's", L && L.of === "Graph 3" && eq(L["Made from"], ["B_01 · B"]), J(L)); await open(p, "B_01"); check("…its sheet comes to the front, the column selected", (await ws(p)).sheet === "B_01" && (await ws(p)).sel === "B", J(await ws(p)));
}, { vw: { width: 1700, height: 950 } });

await done();
