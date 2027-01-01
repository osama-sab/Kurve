/* The project tree beside the documents (FRAME_SPEC 6.3, U.5). A person carries on last week's project with the tree in view: sees in it
   what is open, opens a closed graph from it, makes it wider; opens the Fit window, for which the tree folds to a strip of icons, takes a
   graph from the strip's list and opens the tree over the documents; closes the Fit window and has the tree back; rests the pointer on a
   graph, a sheet and a scan to see them; folds the tree by hand; chooses in Preferences to have it over the documents; at 1920, 1440, 1366,
   1024 and 390 px, and on the floating desk.
   Usage: node tools/flows/tree.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { start, read, W, menu, row, ctxItem, pickFiles, openProjectFile, FIX, here } from "./lib.mjs";

const { check, page, done, ready } = await start();
const J = JSON.stringify;
const NV = "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", scan = readFileSync(`${here}/../ref/qudi/nv/${NV}`, "utf8");
// What stands where: the tree (beside, over or folded), the strip, the documents and the dock, in pixels.
const lay = p => read(p, () => { const [tree, strip, dock, btn] = ["#xpl", "#xplRail", "#dockBar", "#xplBtn"].map(s => { const el = document.querySelector(s); if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null; });
  const docs = [...document.querySelectorAll("#tabs > .tabstrip")].map(s => { const on = s.querySelector(".tk.on"), w = on && document.querySelector("#w-" + on.dataset.tk).getBoundingClientRect(); return w ? { name: on.querySelector(".tkn").textContent, x: Math.round(w.x), w: Math.round(w.width) } : null; }).filter(q => q);
  return { tree, strip, dock, btn, over: document.querySelector("#xpl").classList.contains("over"), icons: [...document.querySelectorAll("#xplRail [data-xrk]")].map(b => b.title), docs, scroll: document.documentElement.scrollWidth }; });
const beside = L => !!L.tree && !L.over && !L.strip && L.tree.x === 0 && L.docs[0].x >= L.tree.w && L.docs[0].x - L.tree.w <= 2;
const folded = L => !L.tree && !!L.strip && L.strip.w === 38 && L.docs[0].x === 38;
// How a row is written: bold (in sight), muted (closed) or plain.
const look = (p, name) => read(p, n => { const el = [...document.querySelectorAll("#xplTree .xr")].find(q => q.querySelector(".xn").textContent === n), st = getComputedStyle(el.querySelector(".xn")); return +st.fontWeight >= 600 ? "bold" : el.classList.contains("off") ? "muted" : "plain"; }, name);
const peek = p => read(p, () => { const el = document.querySelector("#xPeek"); if (!el) return null; const r = el.getBoundingClientRect(); return { name: el.querySelector(".xpc b").textContent, say: (el.querySelector(".xpc span") || {}).textContent || "", svg: el.querySelectorAll("svg g[data-ser]").length, cells: el.querySelectorAll("table td").length, canvas: el.querySelectorAll("canvas").length, x: Math.round(r.x), y: Math.round(r.y), r: Math.round(r.right), b: Math.round(r.bottom) }; });
const tab = (p, name) => p.locator("#tabs .tk[data-tk]:not([hidden])").filter({ has: p.locator(".tkn", { hasText: new RegExp("^" + name + "$") }) }).first();
const listed = p => p.locator(".menu:visible [role^=menuitem] .mlab").allInnerTexts();
const errs = p => read(p, () => projCheck(P()));

await page("In view beside the documents: what is open is seen in it, and a closed graph is opened from it", async p => {
  p.setDefaultTimeout(8000); let L = await lay(p); check("a first visit at 1440 px: the tree at the left, 220 px, the worksheet beside it", beside(L) && L.tree.w === 220 && L.docs[0].w >= 1210, J(L)); check("no switch for it in the toolbar: its own button folds it", !L.btn);
  await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); L = await lay(p); check("last week's project: the tree, then the sheet and the graph", beside(L) && L.docs.length === 2, J(L));
  check("Project Explorer, its name whole", await read(p, () => { const h = document.querySelector("#xpl h2"); return h.scrollWidth <= h.clientWidth && h.textContent === "Project Explorer"; }));
  check("in sight: bold; behind a tab: plain", await look(p, "Figure 1") === "bold" && await look(p, "Book 1") === "bold" && await look(p, "C_01") === "bold" && await look(p, "C_02") === "plain" && await look(p, "Graph 3") === "plain" && await look(p, "B_01") === "plain", J([await look(p, "Figure 1"), await look(p, "Book 1"), await look(p, "C_01"), await look(p, "C_02"), await look(p, "Graph 3")]));
  await tab(p, "Graph 3").locator(".tkx").click(); await W(p, 500); check("Graph 3's tab closed: its row in the secondary colour, no crossed-out eye, no word", await look(p, "Graph 3") === "muted" && !(await row(p, "Graph 3").locator(".xnote").count()) && await row(p, "Graph 3").locator('use[href="#i-chart"]').count() === 1);
  check("…and said to a screen reader", /^Graph 3, closed$/.test(await row(p, "Graph 3").getAttribute("aria-label")), await row(p, "Graph 3").getAttribute("aria-label"));
  await row(p, "Graph 3").click(); await W(p, 800); L = await lay(p); check("pressed there: open, in sight and bold, the tree still beside", L.docs.some(d => d.name === "Graph 3") && beside(L) && await look(p, "Graph 3") === "bold" && await look(p, "Figure 1") === "plain", J(L));
  await row(p, "B_02").click(); await W(p, 800); check("a sheet pressed: its workbook in sight with that sheet", await look(p, "B_02") === "bold" && await look(p, "B_01") === "plain" && await look(p, "Book 1") === "plain" && (await lay(p)).docs[0].name === "Sample B");
  // its edge
  const s = await p.locator("#xplSplit").boundingBox(); await p.mouse.move(s.x + 2, 500); await p.mouse.down(); await p.mouse.move(s.x + 102, 500, { steps: 6 }); await p.mouse.up(); await W(p, 500); L = await lay(p); check("its edge dragged 100 px: wider, the documents after it", beside(L) && Math.abs(L.tree.w - 320) <= 2, J(L));
  await p.mouse.move(L.tree.w, 500); await p.mouse.down(); await p.mouse.move(1300, 500, { steps: 6 }); await p.mouse.up(); await W(p, 500); L = await lay(p); check("dragged as far as it goes: the documents keep their room", beside(L) && L.tree.w <= 520 && L.docs.reduce((a, d) => a + d.w, 0) >= 900, J(L));
  await p.locator("#xplSplit").focus(); for (let i = 0; i < 20; i++) await p.keyboard.press("ArrowLeft"); await W(p, 400); const w = (await lay(p)).tree.w; check("the arrow keys on it", w < 260, w);
  await p.reload(); await ready(p); await W(p, 1200); L = await lay(p); check("a reload: beside, as wide as it was", beside(L) && L.tree.w === w, J(L)); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, { vw: { width: 1440, height: 900 } });

await page("A tool window needs the room: folded to a strip of icons, and back", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await row(p, "Sample A").click(); await W(p, 300); let L0 = await lay(p);
  await tab(p, "Graph 1").click(); await W(p, 500); await menu(p, "analyze", "Curve fit"); await W(p, 700); let L = await lay(p);
  check("Curve fit… opened: the tree folds, and the two documents keep 480 px each", folded(L) && !!L.dock && L.docs.length === 2 && L.docs.reduce((a, d) => a + d.w, 0) >= 960, J(L));
  check("the strip: the tree, workbooks, graphs; no icon for what the project has none of", J(L.icons) === J(["Project Explorer (Alt+1)", "Workbooks", "Graphs", "Related"]), J(L.icons));
  // two presses to any document
  await p.click('#xplRail [data-xrk="g"]'); await W(p, 300); const ms = await listed(p), heads = await p.locator(".menu:visible .mgrp").allInnerTexts(); check("Graphs pressed: every graph, under the folder it is in", J(ms) === J(["Figure 1", "Graph 1", "Graph 2", "Graph 3", "Graph 4"]) && J(heads) === J(["Sample A › Raw", "Sample B"]), J([ms, heads]));
  check("…the one in sight ticked", J(await p.locator('.menu:visible [aria-checked="true"] .mlab').allInnerTexts()) === J(["Graph 1"])); check("…beside its icon, not over it", (await p.locator(".menu:visible").boundingBox()).x >= 38);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Graph 4" }).click(); await W(p, 700); L = await lay(p); check("Graph 4 chosen: in sight, the Fit window still open", L.docs.some(d => d.name === "Graph 4") && !!L.dock && folded(L), J(L));
  await p.click('#xplRail [data-xrk="t"]'); await W(p, 300); check("Workbooks: the three of them", J(await listed(p)) === J(["Book 1", "Raw", "Sample B"]), J(await listed(p))); await p.keyboard.press("Escape"); await W(p, 200);
  // the tree over the documents
  await p.click('#xplRail [data-xrk="tree"]'); await W(p, 500); L = await lay(p); check("the tree's own icon: it lies over the documents, beside the strip, nothing else moved", !!L.tree && L.over && L.tree.x === 38 && !!L.strip && L.docs[0].x === 38 && !!L.dock, J(L)); check("…down to the status bar, not over it", await read(p, () => document.querySelector("#xpl").getBoundingClientRect().bottom <= document.querySelector("#status").getBoundingClientRect().top + 1));
  await p.locator("#w-fit .win-b").click({ position: { x: 200, y: 700 } }).catch(() => {}); await W(p, 400); check("a press beside it: gone", folded(await lay(p)));
  await p.keyboard.press("Alt+1"); await W(p, 400); check("Alt+1: over the documents again, the keys in it", (await lay(p)).over && await read(p, () => !!document.activeElement.closest("#xplTree"))); await row(p, "Graph 2").click(); await W(p, 700); L = await lay(p); check("a graph opened from it: it gives way", folded(L) && L.docs.some(d => d.name === "Graph 2"), J(L));
  // what is made meanwhile goes into the folder selected before
  await p.locator("#tabs .tabstrip").first().locator("[data-tabnew]").click(); await W(p, 300); await ctxItem(p, "New workbook"); await W(p, 800); const at = await read(p, () => { const t = treeOf(), b = bookList().slice(-1)[0]; return xFolderName(t.at["wb:" + b.id] || null); });
  check("a workbook made while it is folded: in the folder of what was selected in the tree", at === "Raw" || at === "Sample A", at);
  await p.locator('#dockBar [data-dclose="fit"]').click(); await W(p, 700); L = await lay(p); check("the Fit window closed: the tree is back beside, as wide as before", beside(L) && L.tree.w === L0.tree.w && !L.dock, J(L));
  // the dock put away is room again
  await menu(p, "analyze", "Curve fit"); await W(p, 500); await p.locator("#dockBar [data-dhide]").click(); await W(p, 600); L = await lay(p); check("the dock put away: the tree back", beside(L), J(L)); await p.locator("#dockRail [data-rail=fit]").click(); await W(p, 600); check("…and folded with the dock back", folded(await lay(p)));
  await p.locator('#dockBar [data-dclose="fit"]').click(); await W(p, 500);
  // folded by hand
  await p.click("#xplClose"); await W(p, 500); check("its own button: folded, the keys on the strip", folded(await lay(p)) && await read(p, () => document.activeElement.dataset.xrk === "tree")); await menu(p, "analyze", "Curve fit"); await W(p, 400); await p.locator('#dockBar [data-dclose="fit"]').click(); await W(p, 600); check("folded by hand it stays folded when a tool window comes and goes", folded(await lay(p)));
  await p.reload(); await ready(p); await W(p, 1200); check("…and after a reload", folded(await lay(p))); await p.locator('#xplRail [data-xrk="tree"]').focus(); await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowRight"); await W(p, 300); check("the strip by the keys: ↓ to Workbooks, → its list", (await listed(p)).includes("Raw"), J(await listed(p))); await p.keyboard.press("Escape");
  await p.keyboard.press("Alt+1"); await W(p, 600); check("Alt+1: beside the documents again", beside(await lay(p))); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, { vw: { width: 1440, height: 900 }, timeout: 240000 });

await page("In use when its room goes", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await row(p, "A_01").click(); await W(p, 400); await row(p, "A_02").click({ modifiers: ["Control"] }); await W(p, 200); await row(p, "A_02").click({ button: "right" }); await W(p, 300);
  const it = t => p.locator(".menu:visible [role^=menuitem]", { hasText: t }).last(); await it("Process their columns").hover(); await W(p, 400); await it(/^Clean/).hover(); await W(p, 400); await it(/^Remove spikes/).click(); await W(p, 900); let L = await lay(p);
  check("a step from its own menu: the Tool window opens with the keys in it, the tree folded", folded(L) && !!L.dock && await read(p, () => !!document.activeElement.closest("#w-tool")), J(L));
  await p.locator("#w-tool button", { hasText: "Cancel" }).click(); await W(p, 600); check("cancelled: the tree back beside", beside(await lay(p)));
  await row(p, "Graph 1").click(); await W(p, 500); await p.keyboard.press("F1"); await W(p, 700); L = await lay(p); check("F1 with the keys in the tree: Help in the dock, the tree kept over the documents for the keys", !!L.tree && L.over && !!L.dock, J(L)); await p.keyboard.press("ArrowDown"); await W(p, 200); check("…which still work", await read(p, () => document.querySelector('#xplTree [aria-selected="true"] .xn').textContent) === "Graph 2");
  await p.locator("#w-help .win-b").click({ position: { x: 100, y: 200 } }); await W(p, 400); check("a press in Help: the tree folded", folded(await lay(p)));
}, { vw: { width: 1440, height: 900 } });

await page("What is made next goes beside what is worked on", async p => {
  p.setDefaultTimeout(8000); const sel = () => read(p, () => (document.querySelector('#xplTree [aria-selected="true"] .xn') || {}).textContent), where = () => read(p, () => { const g = P().graphs.slice(-1)[0]; return xFolderName(treeOf().at["g:" + g.id] || null); });
  const plot = async () => { await p.locator("#ws th.ch[data-ch='1'] .cl").click(); await W(p, 200); await p.locator("#wsPlotBtn").click(); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 900); };
  await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await row(p, "Graph 1").click(); await W(p, 600); check("Graph 1 of sample A opened from the tree: selected there", await sel() === "Graph 1", await sel());
  await tab(p, "Sample B").click(); await W(p, 500); check("sample B's workbook by its tab: the tree's selection goes with it", await sel() === "Sample B", await sel()); await plot(); check("its column plotted: the graph is in sample B's folder", await where() === "Sample B", await where()); check("…and is the one selected", /^Graph/.test(await sel()), await sel());
  await row(p, "Reports").click(); await W(p, 300); await tab(p, "Raw").click(); await W(p, 500); check("a folder selected stays selected", await sel() === "Reports", await sel()); await plot(); check("…and a plot goes into it, whichever sheet it is from", await where() === "Reports", await where()); await tab(p, "Sample B").click(); await W(p, 400); await plot(); check("…the next one too", await where() === "Reports", await where());
  check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, { vw: { width: 1440, height: 900 } });

await page("A picture of a document while the pointer rests on its row", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await pickFiles(p, [[NV, scan]]); await W(p, 1200); await row(p, "Graph 1").click(); await W(p, 700); const w0 = await read(p, () => document.querySelector("#xpl").getBoundingClientRect().right);
  await row(p, "Graph 2").hover(); await W(p, 250); check("a quarter of a second: nothing yet", !(await peek(p))); await W(p, 600); let k = await peek(p); check("Graph 2: its curves as drawn, its name and what it shows, beside the tree", !!k && k.name === "Graph 2" && k.svg >= 1 && /Intensity/.test(k.say) && k.x >= w0 && k.b <= 900, J(k));
  await p.locator("#xplTree .xr[data-xbook]").filter({ hasText: "Raw" }).hover(); await W(p, 700); k = await peek(p); check("a workbook: its sheet's names and first rows", !!k && k.name === "Raw" && k.cells > 20 && /sheets: A_01 and A_02|column/.test(k.say), J(k));
  await row(p, "B_01").hover(); await W(p, 700); k = await peek(p); check("a sheet: its own, with its columns and rows counted", !!k && k.name === "B_01" && k.cells > 20 && /column.* rows/.test(k.say), J(k));
  await row(p, "Figure 1").hover(); await W(p, 800); k = await peek(p); check("a figure: its panels", !!k && k.name === "Figure 1" && k.svg >= 2, J(k));
  const sc = p.locator("#xplTree .xr", { has: p.locator('use[href="#i-grid"]') }).first(); await tab(p, "Raw").click(); await W(p, 500); await sc.scrollIntoViewIfNeeded(); await W(p, 200); await sc.hover(); await W(p, 700); k = await peek(p); check("a scan: small, square, with its size", !!k && k.canvas === 1 && /64 × 64/.test(k.say) && k.b <= 900, J(k));
  await row(p, "Graph 1").hover(); await W(p, 800); check("a graph in sight: none, it is there to be seen", !(await peek(p)));
  await row(p, "Graph 2").hover(); await W(p, 800); check("shown again", !!(await peek(p))); await p.mouse.move(900, 500); await W(p, 200); check("gone when the pointer leaves", !(await peek(p)));
  await row(p, "Graph 2").hover(); await W(p, 800); await p.keyboard.press("Escape"); await W(p, 100); check("Escape: gone", !(await peek(p))); await row(p, "Graph 4").hover(); await W(p, 800); await row(p, "Graph 4").click(); await W(p, 900); check("pressed: the graph itself, no picture over it", !(await peek(p)) && (await lay(p)).docs.some(d => d.name === "Graph 4"));
  await p.mouse.move(900, 500); await p.keyboard.press("ArrowUp"); await W(p, 800); k = await peek(p); check("by the arrow keys too", !!k && k.name === "Graph 3", J(k)); check("nothing of it stays in the project", !(await errs(p)).length);
}, { vw: { width: 1440, height: 900 } });

await page("Over the documents, by choice (Preferences › Layout)", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await p.click("#prefBtn"); await W(p, 300); const sec = p.locator("#prefBody section", { has: p.locator("h3", { hasText: "Layout" }) }); check("Preferences › Layout: Project Explorer, Beside or Over", /Project Explorer[\s\S]*Beside[\s\S]*Over/.test(await sec.innerText()) && await sec.locator('[aria-checked="true"]').innerText() === "Beside", await sec.innerText());
  await sec.locator("button", { hasText: "Over" }).click(); await p.click("#prefDone"); await W(p, 500); let L = await lay(p); check("Over: the strip, the documents from it to the right edge", folded(L) && Math.abs(L.docs.reduce((a, d) => a + d.w, 0) - (1440 - 38)) <= 6, J(L));
  await p.click('#xplRail [data-xrk="tree"]'); await W(p, 400); check("its icon opens it over them", (await lay(p)).over); await row(p, "Graph 3").click(); await W(p, 700); L = await lay(p); check("a graph opened: it goes", folded(L) && L.docs.some(d => d.name === "Graph 3"), J(L)); await p.reload(); await ready(p); await W(p, 1000); check("a reload: as chosen", folded(await lay(p)));
  await menu(p, "window", "Project Explorer"); await W(p, 400); check("Window › Project Explorer: over them too", (await lay(p)).over); await p.keyboard.press("Alt+1"); await W(p, 300); await p.click("#prefBtn"); await W(p, 300); await p.locator('[data-pref-explorer="beside"]').click(); await p.click("#prefDone"); await W(p, 500); check("Beside again", beside(await lay(p)));
}, { vw: { width: 1440, height: 900 } });

for (const [w, h] of [[1920, 1080], [1366, 768], [1100, 800], [1024, 768]]) await page(`At ${w} px`, async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); let L = await lay(p); check(w >= 1100 ? "beside the documents" : "a strip, the documents the rest", w >= 1100 ? beside(L) : folded(L), J(L)); check("nothing wider than the screen", L.scroll <= w, L.scroll);
  await menu(p, "analyze", "Curve fit"); await W(p, 700); L = await lay(p); check(w === 1920 ? "the Fit window: room for all, the tree stays" : "the Fit window: the strip", w === 1920 ? beside(L) : folded(L), J(L)); check(w > 1118 ? "…and it stands beside the documents, not over them" : "…it lies over the documents, as before", w > 1118 ? L.docs.every(d => d.x + d.w <= L.dock.x + 1) : L.docs.some(d => d.x + d.w > L.dock.x + 1), J(L));
}, { vw: { width: w, height: h } });

await page("On a phone, and on the floating desk", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await menu(p, "window", "Layout", "Floating windows"); await W(p, 700); let L = await lay(p); check("floating windows at 1440 px: as they were, the switch in the toolbar", !L.tree && !L.strip && !!L.btn, J(L));
  await p.click("#xplBtn"); await W(p, 400); L = await lay(p); check("…the tree over the desk", !!L.tree && L.over && L.tree.x === 0, J(L)); await p.click("#xplBtn"); await W(p, 300); await menu(p, "window", "Layout", /^Tabs$/); await W(p, 700); check("tabs again: beside", beside(await lay(p)));
  await p.setViewportSize({ width: 390, height: 844 }); await W(p, 800); L = await lay(p); check("390 px: no strip, no tree, the switch in the toolbar", !L.tree && !L.strip && !!L.btn && L.scroll <= 390, J(L)); await p.click("#xplBtn"); await W(p, 400); L = await lay(p); check("…a drawer over the screen", !!L.tree && L.over && L.tree.w <= 344, J(L)); await row(p, "Graph 2").click(); await W(p, 800); check("…which gives way to what was opened", !(await lay(p)).tree);
  await p.setViewportSize({ width: 1440, height: 900 }); await W(p, 800); check("the screen wide again: beside", beside(await lay(p)));
}, { vw: { width: 1440, height: 900 } });

await done();
