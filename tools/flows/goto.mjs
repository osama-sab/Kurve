/* One box to go anywhere, and back (FRAME_SPEC §7, U.6). A person in last week's project of three workbooks and six graphs presses Search in
   the title bar and types: part of a sheet's name, a graph's, a column's with its sheet's, a graph that is closed, one that is a panel, a folder,
   another project; goes back and forth between two documents with Ctrl+K and Enter; runs commands from the same box; finds nothing and goes on to
   Help; then goes back and forward through the documents by the buttons, the keys and the mouse's own buttons; with a scan; at 1024 and 390 px.
   Usage: node tools/flows/goto.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { start, read, W, menu, row, ctxItem, pickFiles, openProjectFile, FIX, here } from "./lib.mjs";

const { check, page, done } = await start();
const J = JSON.stringify;
const NV = "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", scan = readFileSync(`${here}/../ref/qudi/nv/${NV}`, "utf8");
// What the box lists: under which heading, the name, where it is; and which row is marked.
const found = p => read(p, () => { const out = []; let h = ""; [...document.querySelector("#cmdkL").children].forEach(e => { if (e.classList.contains("cmdk-h")) h = e.textContent; else if (e.classList.contains("cmdk-s")) h = ""; else if (e.classList.contains("cmdk-i")) out.push({ h, name: e.querySelector(".lab").textContent, at: e.querySelector(".where").textContent, on: e.classList.contains("on") }); }); return out; });
const open = async p => { await p.keyboard.press("Control+k"); await W(p, 250); };
const type = async (p, q) => { await open(p); await p.keyboard.type(q); await W(p, 200); return found(p); };
const go = async p => { await p.keyboard.press("Enter"); await W(p, 800); };
const sight = p => read(p, () => [...document.querySelectorAll("#tabs .tk.on")].map(t => t.querySelector(".tkn").textContent + (t.classList.contains("front") ? "*" : "")).join(" | "));
const sheet = p => read(p, () => sheetName(curSheet()));
const pic = p => read(p, () => { const e = document.querySelector("#cmdkModal .cmdk-pv"); if (!e) return null; const r = e.getBoundingClientRect(); return { name: e.querySelector("b").textContent, svg: e.querySelectorAll("svg").length, r: Math.round(r.right), l: Math.round(r.left) }; });
const tab = (p, name) => p.locator("#tabs .tk[data-tk]:not([hidden])").filter({ has: p.locator(".tkn", { hasText: new RegExp("^" + name + "$") }) }).first();
const tip = (p, id) => p.locator(id).getAttribute("title");
const errs = p => read(p, () => projCheck(P()));

await page("Anything in the project by part of its name", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900);
  const b = await p.locator("#findBtn").boundingBox(), pj = await p.locator(".titlebar .proj").boundingBox(); check("Search stands in the title bar, right of the project's name, its key on it", /Search\s*Ctrl\+K/.test(await p.locator("#findBtn").innerText()) && b.x >= pj.x + pj.width && b.x + b.width < 1440, J([b, pj]));
  await p.click("#findBtn"); await W(p, 300); let F = await found(p); check("pressed with nothing typed: the documents worked on last, then where to start", F[0].h === "Recent documents" && F.some(r => r.h === "Start here" || r.h === "Recent commands"), J(F.slice(0, 8))); check("…the keys in it", await read(p, () => document.activeElement.id === "cmdkQ"));
  await p.keyboard.type("b_02"); await W(p, 200); F = await found(p); check("“b_02”: that sheet first, with where it is", F[0].name === "B_02" && F[0].h === "This project" && /^Sheet · .*Sample B$/.test(F[0].at) && F[0].on, J(F.slice(0, 3))); await go(p); check("Enter: its workbook in sight, showing it", (await sheet(p)) === "B_02" && /Sample B\*/.test(await sight(p)), await sight(p));
  F = await type(p, "graph 3"); check("“graph 3”: the graph first", F[0].name === "Graph 3" && /^Graph · Sample B/.test(F[0].at), J(F.slice(0, 3))); await W(p, 500); let k = await pic(p); check("its picture beside the box, inside the screen", !!k && k.name === "Graph 3" && k.svg >= 1 && k.r <= 1440, J(k)); await go(p); check("Enter: in sight and worked on; the box and its picture gone", /Graph 3\*/.test(await sight(p)) && !(await pic(p)) && !(await p.locator("#cmdkModal").isVisible()), await sight(p));
  // back and forth between two
  await open(p); F = await found(p); check("opened again: the one before this one first", F[0].name === "B_02" && F[0].on, J(F.slice(0, 3))); await go(p); check("Enter: back in it", (await sheet(p)) === "B_02" && /Sample B\*/.test(await sight(p))); await open(p); await go(p); check("Ctrl+K, Enter again: Graph 3", /Graph 3\*/.test(await sight(p)), await sight(p));
  // a column
  F = await type(p, "intensity"); check("“intensity”: every column so named, each with its sheet and letter", F.filter(r => r.name === "Intensity" && /^Column · .*[A-Z]_0\d B$/.test(r.at)).length >= 5, J(F.slice(0, 7))); await p.keyboard.press("Escape"); await W(p, 200);
  F = await type(p, "c_02 inten"); check("with part of its sheet's name: that one alone of them", F[0].name === "Intensity" && /C_02 B$/.test(F[0].at) && F.filter(r => r.name === "Intensity").length === 1, J(F.slice(0, 3))); await go(p); await W(p, 700);
  check("Enter: its sheet, the column selected, and what is worked on", (await sheet(p)) === "C_02" && await p.locator("#ws th.ch.hsel").count() === 1 && /Intensity/.test(await p.locator("#ws th.ch.hsel").getAttribute("title").catch(() => "") || await p.locator("#sbSubj").innerText()), await p.locator("#sbSubj").innerText());
  // closed, a panel, a folder
  await tab(p, "Graph 2").locator(".tkx").click(); await W(p, 500); F = await type(p, "graph 2"); check("a graph whose tab is closed is found", F[0].name === "Graph 2"); await go(p); check("…and opened", /Graph 2\*/.test(await sight(p)), await sight(p));
  F = await type(p, "graph 6"); check("a figure's panel, with its figure", F[0].name === "Graph 6" && /Figure 1$/.test(F[0].at), J(F[0])); await go(p); check("Enter: the figure in sight, that panel worked on", /Figure 1\*/.test(await sight(p)) && await read(p, () => document.querySelector("#xplTree .xr.live .xn") !== null && [...document.querySelectorAll("#xplTree .xr.live .xn")].some(e => /Graph 6/.test(e.textContent))), await sight(p));
  F = await type(p, "reports"); check("a folder", F[0].name === "Reports" && F[0].at === "Folder", J(F[0])); await go(p); check("Enter: selected in the tree, with the keys", await read(p, () => { const e = document.activeElement; return e.classList.contains("xr") && e.querySelector(".xn").textContent === "Reports"; }));
  // commands from the same box, nothing found
  F = await type(p, "curve fit"); check("a command by its name comes first, as before", F[0].name === "Curve fit…" && F[0].h === "Analyze", J(F.slice(0, 2))); await go(p); check("…and runs", await p.locator("#w-fit").isVisible());
  F = await type(p, "statistics"); check("a word both a command and a sheet have: the commands first, the sheet still there", F[0].h !== "This project" && F.some(r => r.name === "Statistics 1"), J(F.slice(0, 3))); await p.keyboard.press("Escape"); await W(p, 200);
  F = await type(p, "zzqqxx"); check("nothing so called: said, and the way on to Help", F.length === 1 && /Search Help for “zzqqxx”/.test(F[0].name) && /Nothing is called/.test(await p.locator("#cmdkL").innerText()), J(F)); await go(p); check("…Help open, that searched for", await p.locator("#w-help").isVisible() && await read(p, () => [...document.querySelectorAll("#w-help input")].some(i => i.value === "zzqqxx")));
  check("going somewhere is no change: nothing to undo", await p.locator("#undoBtn").isDisabled()); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, { vw: { width: 1440, height: 900 }, timeout: 240000 });

await page("Back and forward through the documents", async p => {
  p.setDefaultTimeout(8000); check("a new page: nowhere to go", await p.locator("#navBack").isDisabled() && await p.locator("#navFwd").isDisabled()); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 1200);
  await row(p, "Graph 1").click(); await W(p, 500); await row(p, "B_01").click(); await W(p, 500); await row(p, "B_02").click(); await W(p, 500); await row(p, "Graph 4").click(); await W(p, 500);
  check("the button says where it leads", await tip(p, "#navBack") === "Back to B_02 (Sample B) (Alt+←)" && await p.locator("#navFwd").isDisabled(), await tip(p, "#navBack")); await p.click("#navBack"); await W(p, 600); check("pressed: that sheet", (await sheet(p)) === "B_02" && /Sample B\*/.test(await sight(p)), await sight(p));
  // the grid has the keys now: Alt+← goes back, not a cell to the left
  await p.locator("#ws td[data-r='2'][data-ci='1']").click(); await W(p, 200); await p.keyboard.press("Alt+ArrowLeft"); await W(p, 600); check("Alt+←: the sheet before it in the same workbook", (await sheet(p)) === "B_01", await sheet(p)); await p.keyboard.press("Alt+ArrowLeft"); await W(p, 600); check("Alt+←: Graph 1", /Graph 1\*/.test(await sight(p)), await sight(p)); check("still the same page", await p.locator("#findBtn").isVisible());
  await p.keyboard.press("Alt+ArrowRight"); await W(p, 500); await p.click("#navFwd"); await W(p, 500); await p.click("#navFwd"); await W(p, 600); check("forward three times: Graph 4 again, and no further", /Graph 4\*/.test(await sight(p)) && await p.locator("#navFwd").isDisabled(), await sight(p));
  // the mouse's own buttons
  const c = await p.context().newCDPSession(p); for (const t of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type: t, x: 900, y: 500, button: "back", buttons: t === "mousePressed" ? 8 : 0, clickCount: 1 }); await W(p, 600); check("the mouse's back button: B_02", (await sheet(p)) === "B_02" && /Sample B\*/.test(await sight(p)), await sight(p));
  // elsewhere from the middle: what was ahead is gone
  await tab(p, "Graph 3").click(); await W(p, 500); check("gone elsewhere from there: nothing ahead", await p.locator("#navFwd").isDisabled());
  // closed, deleted
  await tab(p, "Sample B").locator(".tkx").click(); await W(p, 600); await tab(p, "Graph 3").click(); await W(p, 500); await p.keyboard.press("Alt+ArrowLeft"); await W(p, 600); check("a document closed since opens again", /Sample B/.test(await sight(p)) || /Raw|Book 1/.test(await sight(p)), await sight(p));
  await row(p, "Graph 4").click(); await W(p, 500); await row(p, "Graph 1").click(); await W(p, 500); await row(p, "Graph 4").click({ button: "right" }); await W(p, 250); await ctxItem(p, "Delete the graph"); await W(p, 700); check("one deleted is passed over", !/Graph 4/.test(await tip(p, "#navBack")) && !(await p.locator("#navBack").isDisabled()), await tip(p, "#navBack")); await p.click("#navBack"); await W(p, 600); check("…to the one before it", !/Graph 4|Graph 1\*/.test(await sight(p)), await sight(p));
  await p.click('.titlebar .mb[data-menu="window"]'); await W(p, 250); const it = await p.locator(".menu:visible [role^=menuitem]").allInnerTexts(); check("Window has Back and Forward, with their keys", it.some(t => /^Back\s*Alt\+←/.test(t.trim())) && it.some(t => /^Forward\s*Alt\+→/.test(t.trim())), J(it.slice(0, 14))); await p.keyboard.press("Escape"); check("the document's rules", !(await errs(p)).length, J(await errs(p)));
}, { vw: { width: 1440, height: 900 }, timeout: 240000 });

await page("Another project; a scan", async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await menu(p, "file", "New project"); await W(p, 900); await p.fill("#projName", "NV scans"); await p.keyboard.press("Enter"); await W(p, 500);
  await pickFiles(p, [[NV, scan]]); await W(p, 1300); let F = await type(p, "two samples"); check("another project by its name", F[0].h === "Projects" && /Two samples, last week/.test(F[0].name) && F[0].at === "Project", J(F.slice(0, 2))); await go(p); await W(p, 900); check("Enter: opened", await p.locator("#projName").inputValue() === "Two samples, last week");
  F = await type(p, "nv scans"); await go(p); await W(p, 900); check("and back to the other", await p.locator("#projName").inputValue() === "NV scans"); F = await type(p, "confocal"); check("the scan by a word of its name; the menu of that name is found too", F.some(r => /^Confocal xy/.test(r.name) && r.at === "Matrix"), J(F.slice(0, 4)));
  await p.keyboard.press("Escape"); await W(p, 200); F = await type(p, "threshold"); check("a scan's command first with a scan in front", /^Threshold…$/.test(F[0].name), J(F[0])); await p.keyboard.press("Escape"); await W(p, 200);
  // Alt+← stays the objective test's where it has the keys
  await menu(p, "confocal", "Objective test"); await W(p, 700); const im = await p.locator(".mxwin .mximg").first().boundingBox(); await p.mouse.click(im.x + im.width / 2, im.y + im.height / 2); await W(p, 600); const x0 = await p.locator(".mxob [data-obp], .mxob input").first().inputValue().catch(() => ""); await p.keyboard.press("Alt+ArrowLeft"); await W(p, 400); check("the objective test's shape keeps Alt+← for a tenth of a cell", /Confocal/.test(await sight(p)), J([x0, await sight(p)]));
}, { vw: { width: 1440, height: 900 }, timeout: 240000 });

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`At ${w} px`, async p => {
  p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); const g = await read(p, () => { const r = document.querySelector("#findBtn").getBoundingClientRect(), n = document.querySelector(".navs"), m = [...document.querySelectorAll(".titlebar .mb")].pop().getBoundingClientRect(), q = document.querySelector(".titlebar .proj").getBoundingClientRect(); return { w: Math.round(r.width), l: Math.round(r.left), r: Math.round(r.right), navs: getComputedStyle(n).display, page: document.documentElement.scrollWidth, bar: Math.round(document.querySelector(".titlebar").getBoundingClientRect().height), clear: m.right <= n.getBoundingClientRect().left || n.getBoundingClientRect().width === 0, name: Math.round(q.width) }; });
  check("Search is an icon, on the screen, nothing wider than it", g.w <= 40 && g.r <= w && g.page <= w && g.clear && g.name >= 120, J(g)); check(w === 390 ? "no arrows there" : "the arrows too, one row", w === 390 ? g.navs === "none" : g.navs !== "none" && g.bar <= 41, J(g));
  await p.click("#findBtn"); await W(p, 300); await p.keyboard.type("graph 4"); await W(p, 700); const m = await p.locator(".cmdk").boundingBox(); check("the box inside the screen, no picture where there is no room", m.x >= 0 && m.x + m.width <= w && !(await pic(p)), J(m)); await go(p); await W(p, 400); check("Enter: Graph 4", /Graph 4/.test(await read(p, () => graphName(S.gid))), await read(p, () => graphName(S.gid)));
}, { vw: { width: w, height: h } });

await done();
