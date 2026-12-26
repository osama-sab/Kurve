/* The user's reports, each checked as it was reported, clicked and dragged in a real browser.
   Needs Playwright with Chromium. Usage:
     node tools/review-drive.mjs [path/to/kurve.html]
   Set PLAYWRIGHT=/path/to/playwright/index.mjs if `playwright` is not
   installed where node can find it. */
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(process.argv[2] || join(here, "..", "kurve.html"));
// Served over HTTP, as odd-test does: file:// storage is unreliable in Chromium.
const server = createServer((req, res) => { if (req.url.split("?")[0] === "/kurve.html") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(readFileSync(FILE)); } else { res.writeHead(404); res.end(); } });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const URL = `http://127.0.0.1:${server.address().port}/kurve.html`;
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright")); }
catch (e) { ({ chromium } = await import("/opt/node22/lib/node_modules/playwright/index.mjs")); }

let pass = 0, fail = 0;
const check = (name, cond, detail) => {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (detail == null ? "" : "  — " + String(detail).slice(0, 400))); }
};
const browser = await chromium.launch();
const ready = async (p) => { await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj && S.projects && S.projects.length, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(150); };
async function page(fn, opt = {}) {
  if (process.env.ONLY && !String(opt.name || "").includes(process.env.ONLY)) return;   // ONLY="08.12" runs the sections so named
  const ctx = await browser.newContext({ viewport: opt.vw || { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  await p.route(/fonts\.(googleapis|gstatic)\.com|jsdelivr/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem("kurve.ovAuto", "0"); localStorage.setItem("kurve.pref.anim", "false"); } catch (e) {} });
  if (opt.float) await p.addInitScript(() => { try { if (!localStorage.getItem("kurve.layout")) localStorage.setItem("kurve.layout", JSON.stringify({ v: 3, mode: "float", wins: {}, z: 10, dockOrder: [] })); } catch (e) {} });   // the floating desk (Window › Layout)
  await p.goto(URL); await ready(p);
  await p.evaluate(() => { prefSet("anim", false); applyAnim(); });
  try { await Promise.race([fn(p, ctx), new Promise((_, rej) => setTimeout(() => rej(new Error("timed out: the page hung")), opt.timeout || 90000))]); }
  catch (e) { check(opt.name + ": ran", false, e.message); }
  check(opt.name + ": no page errors", !errors.length, errors.slice(0, 3).join(" | "));
  await ctx.close().catch(() => {});
}
const csv = (n, k) => "Wavelength,Intensity\n" + Array.from({ length: n }, (_, i) => `${400 + i},${(k * Math.sin(i / 5) + 5).toFixed(3)}`).join("\n");
// Each sheet's columns as the worksheet letters them: "A:x:Wavelength:30".
const sheets = p => p.evaluate(() => sheetList().map(s => sheetCols(s.id).map(c => `${colLetter(c)}:${c.role}:${c.name || "—"}:${(c.data || []).filter(v => v != null).length}`).join(" ")));
const viaDialog = async (p, name, text) => { await p.evaluate(([n, t]) => { importText(t, n); }, [name, text]); await p.waitForTimeout(400); await p.evaluate(() => doImport()); await p.waitForTimeout(500); };

console.log("29.10: importing into the sheets of one project put an empty column between a file's columns");
await page(async p => {
  await viaDialog(p, "one.csv", csv(30, 1));
  await p.evaluate(() => { newSheet(); }); await p.waitForTimeout(300);
  let r = await sheets(p);
  check("a new sheet starts with an empty X and an empty Y", r[1] === "A:x:—:0 B:y:—:0", JSON.stringify(r));
  const mode = await p.evaluate(t => { importText(t, "two.csv"); return S.imp.mode; }, csv(30, 2)); await p.waitForTimeout(300);
  await p.evaluate(() => doImport()); await p.waitForTimeout(500);
  r = await sheets(p);
  check("the dialog's Add to the sheet shown: the file takes the empty sheet's place, nothing between its columns", mode === "add" && r[1] === "A:x:Wavelength:30 B:y:Intensity:30", JSON.stringify([mode, r]));
  await p.evaluate(() => undo()); await p.waitForTimeout(300);
  r = await sheets(p);
  check("…and one undo gives the empty sheet back as it was", r[1] === "A:x:—:0 B:y:—:0", JSON.stringify(r));
  await p.evaluate(() => { newSheet(); }); await p.waitForTimeout(300);
  await p.evaluate(async t => { await autoImport([{ name: "three.csv", text: t }], {}); }, csv(30, 3)); await p.waitForTimeout(500);
  r = await sheets(p);
  check("a file dropped on an empty sheet: its own columns only", r[2] === "A:x:Wavelength:30 B:y:three:30", JSON.stringify(r));
  await p.evaluate(() => { newSheet(); }); await p.waitForTimeout(300);
  await p.evaluate(async ([a, b]) => { const it = batchFile("four.csv", a).concat(batchFile("five.csv", b)); await doBatchImport(it, [], { into: "here", graphs: "none", src: "2 files" }); }, [csv(30, 4), csv(30, 5)]); await p.waitForTimeout(500);
  r = await sheets(p);
  check("several files at once onto an empty sheet: one X and their columns", /^A:x:Wavelength:30 B:y:[^ ]+:30 C:y:[^ ]+:30$/.test(r[3]), JSON.stringify(r));
  // A placeholder someone has named is theirs: it stays.
  await p.evaluate(() => { newSheet(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const y = sheetCols(curSheet()).find(c => c.role === "y"); y.name = "Mine"; save({ cols: P().cols }); }); await p.waitForTimeout(200);
  await p.evaluate(t => { importText(t, "six.csv"); }, csv(30, 6)); await p.waitForTimeout(300); await p.evaluate(() => doImport()); await p.waitForTimeout(500);
  r = await sheets(p);
  check("…a column someone named is kept, the file beside it", /B:y:Mine:0/.test(r[4]) && /Intensity:30/.test(r[4]), JSON.stringify(r));
  // Copy from another project onto an empty sheet.
  const other = await p.evaluate(async t => { const keep = S.pid; const n = 20, x = [], y = []; for (let i = 0; i < n; i++) { x.push(i); y.push(i * i); }
    const X = makeCol("x", "Step", "", x), Y = Object.assign(makeCol("y", "Squares", "", y), { pipe: [], mask: [] });
    await createProject(Object.assign(blankProject("Other one"), { cols: [X, Y], activeY: Y.id }), "test"); await new Promise(r => setTimeout(r, 200));
    const q = P(); switchProject(keep); await new Promise(r => setTimeout(r, 300)); return { id: q.id, y: Y.id }; });
  await p.waitForTimeout(300);
  await p.evaluate(() => { newSheet(); }); await p.waitForTimeout(300);
  await p.evaluate(o => { const q = S.projects.find(z => z.id === o.id); bringIn([{ q, cids: [o.y] }], "new", null); }, other); await p.waitForTimeout(500);
  r = await sheets(p);
  check("columns copied from another project onto an empty sheet: theirs only", r[5] === "A:x:Step:20 B:y:Squares:20", JSON.stringify(r));
}, { name: "importing into sheets" });

console.log("29.10: zooming one graph zoomed every graph, without being asked to");
await page(async p => {
  await p.evaluate(async () => { const n = 50, x = [], a = [], b = []; for (let i = 0; i < n; i++) { x.push(i); a.push(Math.sin(i / 5)); b.push(Math.cos(i / 5)); }
    const X = makeCol("x", "t", "s", x), A = Object.assign(makeCol("y", "A", "", a), { pipe: [], mask: [] }), B = Object.assign(makeCol("y", "B", "", b), { pipe: [], mask: [] });
    await createProject(Object.assign(blankProject("Two graphs"), { cols: [X, A, B], activeY: A.id, graphs: [{ id: "ga", name: "Graph 1", cols: [A.id], plot: { style: "auto" } }, { id: "gb", name: "Graph 2", cols: [B.id], plot: { style: "auto" } }] }), "test");
    await new Promise(r => setTimeout(r, 200)); renderAll(); });
  await p.waitForTimeout(400);
  let r = await p.evaluate(() => { const items = graphWinItems(S.gid).filter(i => i && i.label); return { link: S.linkX, item: items.find(i => i.label === "Link X zoom") }; });
  check("in a browser that never chose, the graphs keep their own zoom; the graph's ⋯ menu offers the link", r.link === false && r.item && !r.item.checked, JSON.stringify(r));
  r = await p.evaluate(() => { activateGraph("ga"); S.view = { x0: 10, x1: 20, xu: "s" }; renderPlot(); return viewFor("gb"); });
  check("zooming Graph 1 leaves Graph 2 showing all of it", !r || r.x0 == null, JSON.stringify(r));
  await p.evaluate(() => { graphWinItems(S.gid).find(i => i && i.label === "Link X zoom").run(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ v: viewFor("gb"), keep: localStorage.getItem("kurve.linkX") }));
  check("…linked from the ⋯ menu, Graph 2 follows, and the choice is kept", r.v && r.v.x0 === 10 && r.v.x1 === 20 && r.keep === "1", JSON.stringify(r));
}, { name: "linked zoom" });

console.log("29.10: the reader's card was held inside the graph, and could not be resized");
await page(async p => {
  await p.evaluate(async () => { const n = 60, x = [], y = []; for (let i = 0; i < n; i++) { x.push(i); y.push(Math.sin(i / 6)); }
    const X = makeCol("x", "t", "s", x), Y = Object.assign(makeCol("y", "Wave", "", y), { pipe: [], mask: [] });
    await createProject(Object.assign(blankProject("Reader"), { cols: [X, Y], activeY: Y.id, graphs: [{ id: "g1", name: "Graph 1", cols: [Y.id], plot: { style: "auto" } }] }), "test");
    await new Promise(r => setTimeout(r, 200)); renderAll(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => setMode("reader")); await p.waitForTimeout(300);
  const box = () => p.evaluate(() => { const c = $("#rdCard"), r = c.getBoundingClientRect(), f = $("#figure").getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), inFig: r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1, host: c.parentElement.id, shown: !c.hidden }; });
  let a = await box();
  check("the Reader's card: shown at the graph's top right, in the app rather than inside the graph", a.shown && a.inFig && a.host === "app", JSON.stringify(a));
  // Dragged by its head over the worksheet, outside the graph.
  const ws = await p.evaluate(() => { const r = $("#w-sheet").getBoundingClientRect(); return { x: r.left + 60, y: r.top + 120 }; });
  await p.mouse.move(a.x + 40, a.y + 10); await p.mouse.down(); await p.mouse.move(a.x - 200, a.y + 50, { steps: 4 }); await p.mouse.move(ws.x, ws.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
  let b = await box();
  const ow = await p.evaluate(() => { const c = $("#rdCard").getBoundingClientRect(), w = $("#w-sheet").getBoundingClientRect(); return c.left < w.right && c.right > w.left && c.top < w.bottom && c.bottom > w.top; });
  check("…dragged out of the graph onto the worksheet, it stays there", !b.inFig && ow && Math.abs(b.x - (ws.x - 40)) < 3 && Math.abs(b.y - (ws.y - 10)) < 3, JSON.stringify([a, b, ws]));
  // Resized by its corner.
  await p.mouse.move(b.x + b.w - 5, b.y + b.h - 5); await p.mouse.down(); await p.mouse.move(b.x + b.w + 120, b.y + b.h + 90, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150);
  let c = await box();
  check("…resized by its corner grip", c.w >= b.w + 110 && c.h >= b.h + 80 && c.x === b.x && c.y === b.y, JSON.stringify([b, c]));
  await p.mouse.move(c.x + c.w - 5, c.y + c.h - 5); await p.mouse.down(); await p.mouse.move(c.x + 20, c.y + 20, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
  const small = await box();
  check("…never smaller than its least size", small.w >= 220 && small.h >= 120, JSON.stringify(small));
  await p.mouse.move(small.x + small.w - 5, small.y + small.h - 5); await p.mouse.down(); await p.mouse.move(c.x + c.w, c.y + c.h, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
  c = await box();
  // The X–Y lines use the same card, where it was left.
  await p.evaluate(() => setMode("cross")); await p.waitForTimeout(300);
  const d = await box();
  check("the X–Y lines' card opens where the Reader's was left, at its size", d.shown && d.x === c.x && d.y === c.y && Math.abs(d.w - c.w) < 2, JSON.stringify([c, d]));
  // Kept for the next visit, and kept inside a smaller window.
  await p.reload(); await ready(p); await p.evaluate(() => { prefSet("anim", false); applyAnim(); setMode("reader"); }); await p.waitForTimeout(400);
  const e = await box();
  check("…and after a reload, in the same place and size", e.shown && e.x === c.x && e.y === c.y && Math.abs(e.w - c.w) < 2 && Math.abs(e.h - c.h) < 2, JSON.stringify([c, e]));
  await p.setViewportSize({ width: 900, height: 600 }); await p.waitForTimeout(400);
  const f = await p.evaluate(() => { const r = $("#rdCard").getBoundingClientRect(); return { r: Math.round(r.right), b: Math.round(r.bottom), l: Math.round(r.left), t: Math.round(r.top) }; });
  check("…a smaller window keeps it whole on the screen", f.l >= 0 && f.t >= 0 && f.r <= 900 && f.b <= 600, JSON.stringify(f));
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(300);
  // Double-click its head: back by the graph.
  const g0 = await box(); await p.mouse.dblclick(g0.x + 40, g0.y + 10); await p.waitForTimeout(200);
  const g = await box();
  check("double-clicking its head puts it back at the graph's top right", g.inFig && !(await p.evaluate(() => localStorage.getItem("kurve.rdcard"))), JSON.stringify(g));
  // Under a dialog it cannot be reached; nothing broken comes back from storage.
  await p.evaluate(() => { confirmDlg("Test", "A dialog over the card", "OK"); }); await p.waitForTimeout(200);
  const inert = await p.evaluate(() => !!$("#rdCard").closest("[inert]"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  await p.evaluate(() => { localStorage.setItem("kurve.rdcard", JSON.stringify({ x: "a", y: 1e9, w: -5, h: null })); setMode("zoom"); setMode("reader"); }); await p.waitForTimeout(300);
  const h = await p.evaluate(() => { const r = $("#rdCard").getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width }; });
  check("a dialog makes the card inert; what storage gives back that does not read leaves it on the screen", inert && h.l >= 0 && h.t >= 0 && h.r <= 1440 && h.b <= 900 && h.w >= 220, JSON.stringify([inert, h]));
  await p.evaluate(() => setMode("zoom")); await p.waitForTimeout(150);
  check("with another tool the card goes", await p.evaluate(() => $("#rdCard").hidden));
}, { name: "the readers' card" });

console.log("05.11: a day of lab work: heavy files, two tabs, the keys, windows and rows");
await page(async p => {
  // A file of a million rows: kept, quick to work with, back after a reload (it was "Not saved", and gone after one).
  const n = 1000000, text = "Time (s),Signal (mV)\n" + Array.from({ length: n }, (_, i) => `${(i * 1e-4).toFixed(4)},${(Math.sin(i / 300) * 100).toFixed(3)}`).join("\n");
  await p.evaluate(t => { importText(t, "scan.csv"); }, text); await p.waitForTimeout(1500); await p.evaluate(() => doImport()); await p.waitForTimeout(3000);
  const a = await p.evaluate(async () => { const t = performance.now(); await save({ name: "Big scan" }, "renamed"); return [nRows(), performance.now() - t, $("#status").textContent, $("#ws").closest(".win").querySelector(".ws-foot").textContent]; });
  check("a million-row file is saved, and a change to it saves in a moment", a[0] === n && a[1] < 400 && a[2] === "Saved", JSON.stringify(a.slice(0, 3)));
  check("…its count reads 1 000 000", /1\u202f000\u202f000 rows/.test(a[3]), a[3]);
  await p.reload(); await ready(p);
  const b = await p.evaluate(() => { const q = S.projects.find(q => q.name === "Big scan"), y = q && q.cols.find(c => c.role === "y"); return y ? [y.data.length, y.data[777777]] : null; });
  check("…and is there after a reload", b && b[0] === n && Math.abs(b[1] - +(Math.sin(777777 / 300) * 100).toFixed(3)) < 1e-9, JSON.stringify(b));
}, { name: "a heavy file", timeout: 180000 });
await page(async (p, ctx) => {
  // Two tabs on one project, typing in two columns at once: both columns stay (one was lost).
  await p.evaluate(() => { const n = 12, x = [], y = []; for (let i = 0; i < n; i++) { x.push(i); y.push(i * 2); } save({ cols: [makeCol("x", "X", "", x), Object.assign(makeCol("y", "Y", "", y), { pipe: [], mask: [] })], activeY: null }, "typed"); }); await p.waitForTimeout(400);
  const q = await ctx.newPage(); await q.goto(URL); await ready(q); await q.evaluate(id => switchProject(id), await p.evaluate(() => S.pid)); await q.waitForTimeout(400);
  const typeCol = async (t, col, vals) => { await t.locator(`#ws td[data-r="0"][data-ci="${col}"]`).click(); for (const v of vals) { await t.keyboard.type(v, { delay: 15 }); await t.keyboard.press("Enter"); } };
  await Promise.all([typeCol(p, 2, ["1", "2", "3", "4"]), typeCol(q, 3, ["9", "8", "7", "6"])]);
  await p.waitForTimeout(1600);
  const cols = t => t.evaluate(() => sheetCols(curSheet()).map(c => (c.data || []).filter(v => v != null).join(",")).join(" | "));
  const ca = await cols(p), cb = await cols(q), st = await p.evaluate(async () => (await S.store.stored(S.pid)).cols.filter(c => !c.src).map(c => (c.data || []).filter(v => v != null).join(",")).join(" | "));
  check("two tabs typing in two columns of one project keep both columns, on screen and stored", /1,2,3,4/.test(ca) && /9,8,7,6/.test(ca) && ca === cb && ca === st, JSON.stringify([ca, cb, st]));
  // An undo in one tab took back what the other tab had changed since: a column and a cell.
  await p.locator('#ws td[data-r="1"][data-ci="1"]').click(); await p.keyboard.type("100"); await p.keyboard.press("Enter"); await p.waitForTimeout(1200);
  await q.locator('#ws td[data-r="3"][data-ci="1"]').click(); await q.keyboard.type("300"); await q.keyboard.press("Enter"); await q.waitForTimeout(1200);
  await p.evaluate(() => undo()); await p.waitForTimeout(1200);
  const y = t => t.evaluate(() => sheetCols(curSheet())[1].data.slice(0, 5).join(","));
  const u = [await y(p), await y(q), await cols(p)];
  check("an undo takes back this tab's change and keeps the other tab's, cell by cell and column by column", u[0] === "0,2,4,300,8" && u[1] === u[0] && /9,8,7,6/.test(u[2]), JSON.stringify(u));
  // A tab closed with a value still in its box: the value is stored, and the other tab shows it.
  // Both pages slowed six times (Chrome's CPU throttling): the last flush told the other tab the
  // version from before its write, which the other tab already had, and so read nothing; at full
  // speed a later message hid it, under a loaded machine it did not (07.11).
  for (const t of [p, q]) { const c = await ctx.newCDPSession(t); await c.send("Emulation.setCPUThrottlingRate", { rate: 6 }); }
  await q.locator('#ws td[data-r="8"][data-ci="0"]').click(); await q.keyboard.type("777"); await q.close({ runBeforeUnload: true });
  const got = await p.waitForFunction(() => sheetCols(curSheet())[0].data[8] === 777, null, { timeout: 8000 }).then(() => 777).catch(() => p.evaluate(() => sheetCols(curSheet())[0].data[8]));
  check("a tab closed mid-edit: what it was typing reaches the other tab (both slowed six times)", got === 777, got);
}, { name: "two tabs typing" });
await page(async p => {
  await p.evaluate(() => loadExample("decay")); await p.waitForTimeout(1200); await p.evaluate(() => { tileWins(); }); await p.waitForTimeout(500);
  // A press on a graph's numbers, title bar or bar takes the keys: Delete and typing acted on the worksheet behind.
  const v = () => p.evaluate(() => sheetCols(curSheet()).map(c => c.data.slice(0, 8).join(",")).join(" | ")), v0 = await v();
  for (const sel of ["#plot rect[data-axis='y']", "section.gwin.haslive .win-h .win-t", "#gRibbon"]) {
    await p.locator('#ws td[data-r="5"][data-ci="1"]').click(); const b = await p.locator(sel).first().boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(120); await p.keyboard.press("Delete"); await p.keyboard.type("9"); await p.waitForTimeout(150); await p.keyboard.press("Escape"); }
  check("a press on a graph's numbers, title bar or bar takes the keys from the worksheet", (await v()) === v0 && (await p.evaluate(() => document.activeElement.id)) === "plot", await v());
  // A window's corner dragged past the browser's edge selected every word on the page.
  await p.evaluate(() => openWin("batch")); await p.waitForTimeout(300);
  const c = await p.locator("section.win:not(.docked):not([hidden]) .win-rz.se").first().boundingBox();
  await p.mouse.move(c.x + 3, c.y + 3); await p.mouse.down(); for (let i = 1; i <= 15; i++) await p.mouse.move(c.x - i * 120, c.y - i * 120); await p.mouse.up();
  check("a window's corner dragged past the browser's edge selects nothing", (await p.evaluate(() => getSelection().toString().length)) === 0);
  // Rows sized by the line under a row number, as columns are by their edges.
  await p.evaluate(() => focusWin("sheet")); await p.waitForTimeout(200);
  const r = await p.locator('#ws th.rh[data-rh="1"] .rzr').boundingBox();
  await p.mouse.move(r.x + 20, r.y + 3); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(r.x + 20, r.y + 3 + i * 2.5); await p.mouse.up(); await p.waitForTimeout(1000);
  const h = await p.evaluate(() => [...document.querySelectorAll("#ws tr.dr")].slice(0, 3).map(t => Math.round(t.getBoundingClientRect().height)));
  check("the line under a row number makes the rows taller", h[0] >= 30 && h.every(x => x === h[0]), JSON.stringify(h));
  await p.reload(); await ready(p); await p.evaluate(() => focusWin("sheet")); await p.waitForTimeout(300);
  check("…and they keep that height", (await p.evaluate(() => Math.round(document.querySelector("#ws tr.dr").getBoundingClientRect().height))) === h[0]);
  const r2 = await p.locator('#ws th.rh[data-rh="0"] .rzr').boundingBox(); await p.mouse.dblclick(r2.x + 20, r2.y + 3); await p.waitForTimeout(400);
  check("…until a double click on the line", (await p.evaluate(() => Math.round(document.querySelector("#ws tr.dr").getBoundingClientRect().height))) === 22);
  // An error column in German is error bars; "not plotted" fits its column after a fit to contents.
  check("error columns named Fehler, Std.Abw., erreur or incertitude are error bars", await p.evaluate(() => ["Fehler", "Std.Abw.", "erreur", "incertitude (mg/L)", "errore"].every(h => ERR_NAME.test(h)) && !ERR_NAME.test("Device")));
}, { name: "keys, windows and rows", float: true });
await page(async (p, ctx) => {
  // A graph in a window of its own narrower than 860 px took the phone layout and filled half of it.
  await p.evaluate(() => loadExample("decay")); await p.waitForTimeout(1200);
  const [pop] = await Promise.all([ctx.waitForEvent("page"), p.evaluate(() => detachWin(graphWinIds()[0]))]); await pop.waitForTimeout(1200);
  await pop.setViewportSize({ width: 600, height: 700 }); await pop.waitForTimeout(1500);
  const r = await pop.evaluate(() => { const b = document.querySelector(".dwin-w>.win-b"); return [innerHeight, b.clientHeight]; });
  check("a graph in a window of its own 600 px wide fills its height", r[1] > r[0] - 60, JSON.stringify(r));
}, { name: "a narrow window of its own" });
await page(async p => {
  // The dock's edge dragged to the far left made the dock a drawer over the whole desk, with no edge to drag back.
  await p.evaluate(() => loadExample("decay")); await p.waitForTimeout(1000); await p.evaluate(() => { openWin("stats", { render: true }); }); await p.waitForTimeout(500);
  const st = () => p.evaluate(() => { const g = dockGeo(); return { dw: g.dw, drawer: g.drawer, docsW: g.docsW, sheet: Math.round(document.getElementById("w-sheet").getBoundingClientRect().width) }; });
  const edge = () => p.evaluate(() => { const r = document.getElementById("dockEdge").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const a = await st(); let e = await edge(); const x0 = e[0];
  await p.mouse.move(...e); await p.mouse.down(); for (let i = 1; i <= 15; i++) await p.mouse.move(e[0] + (10 - e[0]) * i / 15, e[1]); await p.mouse.up(); await p.waitForTimeout(300);
  const b = await st();
  check("the dock's edge dragged to the far left stops where the documents keep 780 px, beside them", !b.drawer && b.docsW === 780, JSON.stringify(b));
  check("…and selects nothing", (await p.evaluate(() => getSelection().toString().length)) === 0);
  e = await edge(); await p.mouse.move(...e); await p.mouse.down(); for (let i = 1; i <= 15; i++) await p.mouse.move(e[0] + (x0 - e[0]) * i / 15, e[1]); await p.mouse.up(); await p.waitForTimeout(300);
  const c = await st();
  check("…and dragged back, the desk is as it was", c.dw === a.dw && c.sheet === a.sheet && !c.drawer, JSON.stringify([a, c]));
  await p.evaluate(() => { LAYOUT.dockW = 5000; applyWins(); }); await p.waitForTimeout(200);
  check("a width kept from before that would cover the desk is held to the same limit", (await st()).docsW === 780, JSON.stringify(await st()));
}, { name: "the dock's edge" });

console.log("05.11: known gaps closed: drags past the grid's edge, an undo beside another tab");
await page(async p => {
  await p.evaluate(() => { const n = 12, x = [], y = []; for (let i = 0; i < n; i++) { x.push(i); y.push(i * 2); } save({ cols: [makeCol("x", "X", "", x), Object.assign(makeCol("y", "Y", "", y), { pipe: [], mask: [] })], activeY: null }, "typed"); prefSet("anim", false); applyAnim(); }); await p.waitForTimeout(500);
  await p.evaluate(() => focusWin("sheet")); await p.waitForTimeout(300);
  // The fill handle held past the grid's bottom: it went no further than the last row in view unless the pointer moved.
  await p.locator('#ws td[data-r="0"][data-ci="2"]').click(); await p.keyboard.type("1"); await p.keyboard.press("Enter"); await p.keyboard.type("2"); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  await p.locator('#ws td[data-r="0"][data-ci="2"]').click(); await p.keyboard.press("Shift+ArrowDown"); await p.waitForTimeout(200);
  const fh = await p.evaluate(() => { const r = document.querySelector("#ws td.fh").getBoundingClientRect(); return [r.right - 3, r.bottom - 3]; }), wb = await p.locator("#ws").boundingBox();
  await p.mouse.move(fh[0], fh[1]); await p.mouse.down(); await p.mouse.move(fh[0], wb.y + wb.height + 30, { steps: 8 }); await p.waitForTimeout(1500); await p.mouse.up(); await p.waitForTimeout(700);
  const f = await p.evaluate(() => { const d = sheetCols(curSheet())[2].data; let n = 0; while (d[n] != null) n++; return [n, d.slice(0, n).every((v, i) => v === i + 1), Math.floor($("#ws").clientHeight / (S.ws.rowH || 22))]; });
  check("the fill handle held past the grid's bottom goes on filling, the grid scrolling, while the pointer is still", f[0] > f[2] + 5 && f[1], JSON.stringify(f));
  // A range dragged past the bottom grows as the grid scrolls.
  await p.evaluate(() => { $("#ws").scrollTop = 0; }); await p.waitForTimeout(300);
  const c0 = await p.locator('#ws td[data-r="1"][data-ci="0"]').boundingBox();
  await p.mouse.move(c0.x + 10, c0.y + 6); await p.mouse.down(); await p.mouse.move(c0.x + 10, wb.y + wb.height + 40, { steps: 8 }); await p.waitForTimeout(1000); await p.mouse.up(); await p.waitForTimeout(200);
  const sr = await p.evaluate(() => { const r = wsSelRect(); return [r.r0, r.r1, r.c0, r.c1]; });
  check("a range dragged past the grid's bottom grows as the grid scrolls", sr[0] === 1 && sr[1] > f[2] + 5 && sr[2] === 0 && sr[3] === 0, JSON.stringify(sr));
}, { name: "drags past the edge" });
await page(async (p, ctx) => {
  await p.evaluate(() => loadExample("decay")); await p.waitForTimeout(1200);
  const q = await ctx.newPage(); await q.goto(URL); await ready(q); await q.evaluate(id => switchProject(id), await p.evaluate(() => S.pid)); await q.waitForTimeout(500);
  const rename = (t, nm) => t.evaluate(nm => { pushUndo("rename"); save({ graphs: P().graphs.map((g, i) => i ? g : Object.assign({}, g, { name: nm })) }, "renamed"); }, nm);
  const note = (t, id) => t.evaluate(id => { pushUndo("a note"); save({ annos: (P().annos || []).concat([{ id, t: "text", g: P().graphs[0].id, x: 1, y: 1, text: id }]) }, "a note"); }, id);
  const st = t => t.evaluate(() => [P().graphs[0].name, (P().annos || []).map(a => a.id).filter(i => /^n/.test(i)).sort().join(",")]);
  // An undo put back every part of the project as this tab had it, taking back another tab's newer graph name.
  await note(p, "nA"); await p.waitForTimeout(800); await rename(q, "Renamed in B"); await q.waitForTimeout(800);
  await p.evaluate(() => undo()); await p.waitForTimeout(1000);
  const a = await st(p);
  check("an undo takes back this tab's annotation and keeps the other tab's newer graph name", a[0] === "Renamed in B" && a[1] === "", JSON.stringify(a));
  await rename(p, "Named in A"); await p.waitForTimeout(800); await note(q, "nB"); await q.waitForTimeout(800);
  await p.evaluate(() => undo()); await p.waitForTimeout(1000);
  const b = await st(p), b2 = await st(q);
  check("…and this tab's graph name, keeping the other tab's newer annotation, in both tabs", b[0] === "Renamed in B" && b[1] === "nB" && JSON.stringify(b) === JSON.stringify(b2), JSON.stringify([b, b2]));
  // Both tabs on the same graph's name: the undo leaves the other tab's newer one.
  await rename(p, "A again"); await p.waitForTimeout(800); await rename(q, "B again"); await q.waitForTimeout(800);
  await p.evaluate(() => undo()); await p.waitForTimeout(1000);
  check("…and leaves the other tab's newer change to the same graph", (await st(p))[0] === "B again", JSON.stringify(await st(p)));
}, { name: "an undo beside another tab" });

console.log("11.11: the graph's Original/Processed switch, a cramped parameter table, curves hard to hide, a new graph for a step, subtraction and calibration, the Explorer's files");
await page(async p => {
  // Three columns of one file, one with an error column, so the old file row would have said 4 and listed 3.
  const t = "Wavelength,A,A err,B,C\n" + Array.from({ length: 60 }, (_, i) => `${400 + i},${(5 + Math.sin(i / 4)).toFixed(4)},0.1,${(3 + Math.cos(i / 6)).toFixed(4)},${(2 + i / 30).toFixed(4)}`).join("\n");
  await viaDialog(p, "three.csv", t);
  await p.evaluate(() => { toggleXpl(true); renderAll(); }); await p.waitForTimeout(400);
  const x = await p.evaluate(() => [...document.querySelectorAll("#xplTree .xr")].map(r => [r.dataset.xk, r.title || ""]));
  check("the Explorer lists the sheet, and no file of columns beside it", x.some(r => /^ws:/.test(r[0])) && !x.some(r => /^(f|c):/.test(r[0])), JSON.stringify(x));
  const tip = await p.evaluate(() => { const s = sheetList()[0]; return xRows().find(r => r.key === "ws:" + s.id).about(); });
  const nv = await p.evaluate(() => sheetCols(sheetList()[0].id).filter(hasVals).length);
  check("…its count is the columns the sheet shows with values", new RegExp(`^${nv} columns with values`).test(tip) && nv === 5, tip + " / " + nv);
  // Plot two, then a step: the graph shows the processed data, with no Original/Processed/Both switch to get lost in.
  await p.evaluate(() => { const ys = yCols().filter(c => !/err/.test(c.name)).slice(0, 2).map(c => c.id); plotCols(ys); }); await p.waitForTimeout(500);
  check("the graph has no Original / Processed / Both switch", await p.evaluate(() => !document.getElementById("viewSeg") && !menuItems("plot").some(i => i && /Show on the graph/.test(i.label || ""))));
  await p.evaluate(() => { openTool("smooth"); }); await p.waitForTimeout(400);
  await p.evaluate(() => { toolDest("here"); S.pending.dest = "data"; applyTool(); }); await p.waitForTimeout(500);
  const st = await p.evaluate(() => [S.stage, S.cmp, activeYCol().pipe.length, finalOf(activeYCol()).y.length]);
  check("a step applied: the graph shows the processed data", st[0] == null && !st[1] && st[2] === 1 && st[3] === 60, JSON.stringify(st));
  await p.evaluate(() => { setStage(0); renderStages(); }); await p.waitForTimeout(200);
  const chip = await p.evaluate(() => { const b = document.querySelector("#stageChip button, .stchip button, [data-stclear]"); return b ? (b.click(), true) : false; }); await p.waitForTimeout(200);
  check("the chip naming an earlier stage takes the graph back to the processed data", chip && (await p.evaluate(() => S.stage == null)), JSON.stringify(await p.evaluate(() => [S.stage, document.querySelector("#gRibbon") && document.querySelector("#gRibbon").innerText.slice(0, 200)])));
  // Curves: hide, show alone, show every, from the graph's bar.
  check("the graph's bar has Curves", await p.evaluate(() => !!document.querySelector('#gRibbon [data-rmenu="curves"]')));
  const ids = await p.evaluate(() => graphOf(S.gid).cols.slice());
  const drawn = () => p.evaluate(() => [...document.querySelectorAll("#plot g[data-ser]")].map(g => g.getAttribute("data-ser")).filter(s => !/^__/.test(s)));
  await p.evaluate(() => { const b = document.querySelector('#gRibbon [data-rmenu="curves"]'); b.click(); }); await p.waitForTimeout(200);
  const mi = await p.evaluate(() => [...document.querySelectorAll(".menu [role^=menuitem]")].map(e => e.innerText.trim()));
  await p.keyboard.press("Escape");
  check("…listing each curve, Show only… and Show every curve", mi.length >= 4 && mi.some(s => /Show only/.test(s)), JSON.stringify(mi));
  const other = ids.find(i => i !== ids[0]);
  await p.evaluate(id => hideCurve(S.gid, id, true), other); await p.waitForTimeout(300);
  check("a curve hidden is not drawn and stays on the graph", !(await drawn()).includes(other) && (await p.evaluate(id => graphOf(S.gid).cols.includes(id), other)), JSON.stringify(await drawn()));
  await p.evaluate(() => undo()); await p.waitForTimeout(300);
  check("…and an undo shows it again", (await drawn()).includes(other), JSON.stringify(await drawn()));
  const act = await p.evaluate(() => P().activeY);
  await p.evaluate(id => hideCurve(S.gid, id, true), act); await p.waitForTimeout(300);
  const a2 = await p.evaluate(() => [P().activeY, S.gid]);
  check("hiding the active curve makes the shown one active, on the same graph", a2[0] !== act && (await drawn()).length === 1, JSON.stringify([act, a2, await drawn()]));
  const refused = await p.evaluate(() => { const id = P().activeY; return setHiddenCurves(S.gid, graphOf(S.gid).cols.slice(), "hid every curve"); });
  check("the last curve shown cannot be hidden", refused === false && (await drawn()).length === 1);
  await p.evaluate(id => onlyCurve(S.gid, id), act); await p.waitForTimeout(300);
  check("Show only this curve", JSON.stringify(await drawn()) === JSON.stringify([act]), JSON.stringify(await drawn()));
  await p.evaluate(() => showAllCurves(S.gid)); await p.waitForTimeout(300);
  check("Show every curve", (await drawn()).length === ids.length, JSON.stringify(await drawn()));
  const cm = await p.evaluate(id => graphMenuItems(id).map(i => i && i.label).filter(Boolean), other);
  check("a curve's right-click has Hide, Show only and Take it off", cm.includes("Hide this curve") && cm.includes("Show only this curve") && cm.some(l => /Take it off/.test(l)), JSON.stringify(cm));
  // A step onto a new graph: a new column, the original unchanged, one undo.
  const before = await p.evaluate(() => [P().graphs.length, allCols().length, activeYCol().id, activeYCol().pipe.length]);
  await p.evaluate(() => { openTool("deriv"); }); await p.waitForTimeout(400);
  const seg = await p.evaluate(() => [...document.querySelectorAll("#w-tool [data-tldest]")].map(b => b.innerText.trim()));
  check("the tool asks where the step goes: This graph, A new graph or the column itself (08.12)", seg.join("|") === "This graph|A new graph|The column", JSON.stringify(seg));
  await p.evaluate(() => document.querySelector('#w-tool [data-tldest="new"]').click()); await p.waitForTimeout(200);
  await p.evaluate(() => applyTool()); await p.waitForTimeout(700);
  const after = await p.evaluate(b => { const src = colById(b[2]), n = activeYCol(); return [P().graphs.length, allCols().length, src.pipe.length, n.src === b[2], n.pipe.length, n.pipe[0].op, graphOf(S.gid).cols.join(), n.id, /d\(/.test(finalOf(n).yn || "")]; }, before);
  check("a step shown on a new graph: a new column from this one, on a graph of its own, this one untouched", after[0] === before[0] + 1 && after[1] === before[1] + 1 && after[2] === before[3] && after[3] && after[4] === 1 && after[5] === "deriv" && after[6] === after[7] && after[8], JSON.stringify([before, after]));
  await p.evaluate(() => undo()); await p.waitForTimeout(500);
  check("…and one undo takes back the column and the graph", JSON.stringify(await p.evaluate(() => [P().graphs.length, allCols().length])) === JSON.stringify(before.slice(0, 2)));
  await p.evaluate(() => toolDest("here"));
  // Subtracting another column at the scale that cancels it; a data column can be the reference.
  const sub = await p.evaluate(() => { const c = yCols().find(q => q.name === "C"); setColRole(c.id, "ignore"); const a = yCols().find(q => q.name === "A");
    setActiveCol(a.id); openTool("ref", { p: { op: "sub", ref: c.id, use: "raw", fit: "fit" } }); return [...document.querySelectorAll('#w-tool select[data-pk="ref"] option')].map(o => o.textContent); });
  await p.waitForTimeout(400);
  check("the column to subtract can be a data column, not plotted", sub.some(s => /C$/.test(s)), JSON.stringify(sub));
  const sf = await p.evaluate(() => [...document.querySelectorAll('#w-tool [data-pk]')].map(e => e.dataset.pk));
  check("Fitted shows the range it is fitted over, not Scaled by", sf.includes("x0") && sf.includes("x1") && !sf.includes("k"), JSON.stringify(sf));
  await p.evaluate(() => applyTool()); await p.waitForTimeout(500);
  const sn = await p.evaluate(() => { const s = activeYCol().pipe.find(q => q.op === "ref"); return s ? [s.op, stageOfStep(s).note || ""] : activeYCol().pipe.map(q => q.op); });
  check("the fitted scale is said in the step", sn[0] === "ref" && /scaled by .*fitted over 60 points/.test(sn[1]), JSON.stringify(sn));
  // Data › Calibrate.
  const cal = await p.evaluate(() => { const it = menuItems("data").find(i => i && i.label === "Calibrate"); return it ? (typeof it.sub === "function" ? it.sub() : it.sub).map(i => i.label) : null; });
  check("Data › Calibrate: X on reference peaks, lined up with another column (25.11), energy, Y by a reference", cal && cal.length === 4 && /^Response/.test(cal[3]) && cal[1] === "Align to a column…", JSON.stringify(cal));
  // Results: three columns, no time, no cramped second lines, no red rows.
  await p.evaluate(async () => { await loadExample("decay"); }); await p.waitForTimeout(800);
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); chooseModel("expdec"); }); await p.waitForTimeout(250);
  await p.evaluate(() => runFit()); await p.waitForTimeout(500);
  await p.evaluate(() => { openWin("res", { render: true }); focusWin("res"); }); await p.waitForTimeout(400);
  const rs = await p.evaluate(() => { const b = document.querySelector("#w-res"); const t0 = b.querySelector(".rtabw .rtab"); return [t0 ? t0.querySelectorAll("thead th").length : -1, b.querySelectorAll("tr.rmore,tr.badrow,.rhi.bad").length, !!b.querySelector("#fitBy"), b.innerText]; });
  check("Results' parameter table: name, value and error alone, no second lines, nothing red", rs[0] === 3 && rs[1] === 0, JSON.stringify(rs.slice(0, 3)));
  check("…no time of the fit and no counts nobody asked for", !rs[2] && !/Free parameters|AIC|BIC|Residual sum of squares|\b\d{1,2}:\d{2}\b/.test(rs[3]), rs[3].slice(0, 600));
  check("…and no 't · Prob > |t| · 95% · dependency' lines", !/Prob > \|t\|/.test(rs[3]) && !/ · dependency/.test(rs[3]), rs[3].slice(0, 600));
  const ord = await p.evaluate(() => { const g = document.querySelector("#w-res .rgrid"), y = s => { const e = g.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : null; }; return [y(".rmain"), y(".rside"), y(".rrest"), /Fitted over/.test(g.innerText)]; });
  check("…in the dock the statistics come straight after the table, and a range of all the data is not said", ord[0] < ord[1] && ord[1] < ord[2] && !ord[3], JSON.stringify(ord));
  await p.evaluate(() => { openTool("smooth"); }); await p.waitForTimeout(400);
  const chipT = await p.evaluate(() => document.querySelector("#stageChip").innerText.trim());
  await p.evaluate(() => cancelTool());
  check("the stage chip says a preview in two words", chipT === "Preview: Smooth", chipT);
}, { name: "11.11", timeout: 120000 });

console.log("19.11: =9 in the F(x)= row of an empty sheet gave no values; a radius from 280 down to 50 zigzagged as a line");
// The path of a curve's line on the graph: its runs, and how often a run's X turns back.
const lineOf = (p, id) => p.evaluate(i => { const e = document.querySelector(`#plot g[data-ser="${i}"] path[stroke-linejoin]`); return e ? e.getAttribute("d") : ""; }, id);
const runsOf = d => d.split("M").filter(Boolean).map(sub => [...("M" + sub).matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]));
const turns = d => runsOf(d).reduce((r, xy) => { let dir = 0; for (let k = 1; k < xy.length; k++) { const dd = Math.sign(xy[k][0] - xy[k - 1][0]); if (dd && dir && dd !== dir) r++; if (dd) dir = dd; } return r; }, 0);
await page(async p => {
  // As the user did: a new project, 9 typed into column B's F(x)= cell.
  const at = await p.evaluate(() => { const r = [...document.querySelectorAll("#ws tr")].find(tr => /F\(x\)=/.test(tr.textContent)); const b = r.querySelectorAll("td")[1].getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  await p.mouse.click(at[0], at[1]); await p.waitForTimeout(150);
  await p.keyboard.type("9"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  const r1 = await p.evaluate(() => { const c = P().cols.find(c => c.fx); return { n: c ? c.data.length : 0, all: c ? c.data.every(v => v === 9) : false, shown: [...document.querySelectorAll("#ws tbody td")].filter(td => td.textContent.trim() === "9").length, toast: (document.querySelector(".toast") || {}).textContent || "" }; });
  check("=9 on an empty sheet: 32 values of 9, as a new Origin sheet has rows", r1.n === 32 && r1.all, JSON.stringify(r1));
  check("…shown in the cells", r1.shown >= 20, r1.shown);
  check("…and the toast says why 32", /32 rows until/.test(r1.toast), r1.toast);
  // Values typed into column A: the formula takes the sheet's rows.
  await p.evaluate(() => { wsSelect(0, 0, false); }); await p.waitForTimeout(100);
  for (const v of ["1", "2", "3", "4", "5"]) { await p.keyboard.type(v); await p.keyboard.press("Enter"); await p.waitForTimeout(60); }
  await p.waitForTimeout(900);
  check("…values typed into column A: B takes the sheet's 5 rows", await p.evaluate(() => P().cols.find(c => c.fx).data.length) === 5);
  // A column of names alone: its text rows count as the sheet's rows.
  const nm = await p.evaluate(() => { const p = P(), a = p.cols.find(c => c.role === "x"); a.data = []; a.txt = Object.fromEntries("abcdefghij".split("").map((c, i) => [i, c])); a.fmt = "text"; save({ cols: p.cols }, "names"); renderAll(); return P().cols.find(c => c.fx).data.length; });
  check("…a sheet of ten names: B = 9 has ten rows", nm === 10, nm);
  await p.reload(); await ready(p);
  check("…after a reload", await p.evaluate(() => { const c = P().cols.find(c => c.fx); return c && c.data.length === 10 && c.data.every(v => v === 9); }));

  // A radius read from 280 down to 50 with jitter in its positions, as the user's measurement.
  let s0 = 3; const rnd = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 - 0.5; };
  let t = "Radius (mm)\tB (mT)\n"; for (let r = 280; r >= 50; r -= 1) { const rr = r + 3 * rnd(); t += rr.toFixed(2) + "\t" + (100 * Math.exp(-(((rr - 150) / 18) ** 2)) + 20).toFixed(3) + "\n"; }
  await viaDialog(p, "radial.txt", t);
  const roles = await p.evaluate(() => sheetCols(curSheet()).map(c => c.role + ":" + c.name).join(","));
  check("the jittered radius comes in as X, B against it", roles === "x:Radius,y:B", roles);
  const bid = await p.evaluate(() => { const c = sheetCols(curSheet()).find(c => c.name === "B"); plotCols([c.id], { type: "line" }); return c.id; }); await p.waitForTimeout(600);
  let d = await lineOf(p, bid);
  check("…drawn as a line through every point with no step back (in the order of X)", turns(d) === 0 && runsOf(d)[0].length === 231, `${turns(d)} turns, ${runsOf(d).map(r => r.length)}`);
  await p.evaluate(i => setSeriesStyle(i, { lord: "data" }, "as recorded"), bid); await p.waitForTimeout(300);
  d = await lineOf(p, bid);
  check("…In the order recorded gives the zigzags back", turns(d) > 20, turns(d));
  await p.evaluate(i => setSeriesStyle(i, { lord: "x" }, "by X"), bid); await p.waitForTimeout(300);
  check("…In the order of X: none", turns(await lineOf(p, bid)) === 0);
  await p.evaluate(i => setSeriesStyle(i, { lord: "auto" }, "auto"), bid); await p.waitForTimeout(300);
  const menu = await p.evaluate(i => { const it = graphMenuItems(i).find(q => q && q.label === "Join the points"); return it ? it.sub().map(q => q.label + (q.checked ? "*" : "")).join("|") : ""; }, bid);
  check("…the curve's right-click has Join the points, Automatic chosen", menu === "Automatic*|In the order recorded|In the order of X", menu);
  await p.evaluate(i => { openPlotDetails(i, "series"); }, bid); await p.waitForTimeout(400);
  check("…and the Format pane its Order", await p.evaluate(() => { const e = document.getElementById("pdLord"); return !!e && e.value === "auto"; }));
  await p.evaluate(() => closeWin("format"));
  // Masked points: left out, the rest still in the order of X.
  await p.evaluate(i => { const p = P(), c = colById(i); c.mask = [10, 11, 12, 100]; save({ cols: p.cols }, "masked"); renderAll(); }, bid); await p.waitForTimeout(300);
  d = await lineOf(p, bid);
  check("…with four points masked: 227 joined, no step back", turns(d) === 0 && runsOf(d)[0].length === 227, `${turns(d)} ${runsOf(d).map(r => r.length)}`);
  // An export draws it the same way.
  const svg = await p.evaluate(async () => { let out = ""; const keep = window.saveFile; window.saveFile = async (n, data) => { out = typeof data === "string" ? data : await data.text(); return true; }; try { await exportSvg(); } finally { window.saveFile = keep; } return out; });
  const ed = (svg.match(new RegExp(`data-ser="${bid}"[^>]*>[\\s\\S]*?<path d="([^"]+)"[^>]*stroke-linejoin`)) || [])[1] || "";
  check("…an SVG export joins them in the order of X too", ed && turns(ed) === 0, ed.slice(0, 80));

  // 9000 jittered points: drawn per pixel column, still no step back.
  let big = "Radius (mm)\tB (mT)\n"; for (let i = 0; i < 9000; i++) { const r = 280 - i * 0.0255 + 0.08 * rnd(); big += r.toFixed(4) + "\t" + (100 * Math.exp(-(((r - 150) / 18) ** 2)) + 20).toFixed(3) + "\n"; }
  await viaDialog(p, "radial-big.txt", big);
  const b2 = await p.evaluate(() => { const c = sheetCols(curSheet()).find(c => c.name === "B"); plotCols([c.id], { type: "line" }); return c.id; }); await p.waitForTimeout(700);
  d = await lineOf(p, b2);
  check("9000 jittered points, drawn per pixel column: no step back", turns(d) === 0 && runsOf(d).length === 1, `${turns(d)} turns, ${runsOf(d).length} runs`);

  // An angle from 280° through 360° to 50°: no line back across the graph, each run on its own.
  let a = "Angle (deg)\tIntensity\n"; for (let u = 280; u <= 410; u += 0.5) a += (u % 360) + "\t" + (50 + 30 * Math.cos((u - 345) * Math.PI / 60)).toFixed(3) + "\n";
  await viaDialog(p, "angle.txt", a);
  const ai = await p.evaluate(() => { const c = sheetCols(curSheet()).find(c => c.name === "Intensity"); plotCols([c.id], { type: "line" }); return c.id; }); await p.waitForTimeout(600);
  d = await lineOf(p, ai); const pw = await p.evaluate(() => S.geo.pw);
  const longest = Math.max(...runsOf(d).map(xy => Math.max(0, ...xy.slice(1).map((q, k) => Math.abs(q[0] - xy[k][0])))));
  check("an angle past 360°: two runs, no line back across the graph", runsOf(d).length === 2 && longest < pw * 0.05, `${runsOf(d).length} runs, longest step ${longest} of ${pw}`);
  // A hysteresis loop: as recorded, round the loop.
  let lp = "H (A/m)\tM\n"; for (let k = 0; k <= 200; k++) { const h = 100 * Math.cos(k * Math.PI / 100); lp += h.toFixed(3) + "\t" + Math.tanh((h + (k < 100 ? -20 : 20)) / 20).toFixed(4) + "\n"; }
  await viaDialog(p, "loop.txt", lp);
  const li = await p.evaluate(() => { const cs = sheetCols(curSheet()), h = cs.find(c => c.name === "H"), m = cs.find(c => c.name === "M"); setColRole(h.id, "x"); plotCols([m.id], { type: "line" }); return m.id; }); await p.waitForTimeout(600);
  d = await lineOf(p, li);
  check("a hysteresis loop is joined as recorded: one run, round the loop", runsOf(d).length === 1 && turns(d) === 1 && runsOf(d)[0].length === 201, `${runsOf(d).length} runs, ${turns(d)} turns`);
  // 2θ and φ name an axis (they never did: \b after a Greek letter never matched).
  const r2 = await p.evaluate(() => [analyzeFile("I\t2θ (deg)\n" + Array.from({ length: 30 }, (_, i) => `${(Math.sin(i) + 2).toFixed(3)}\t${(10 + i * 0.5 + (i % 3 ? 0.9 : -0.9)).toFixed(2)}`).join("\n")).roles.join(), analyzeFile("I\tφ\n2\t3\n1\t1\n3\t2\n1\t5\n").roles.join()]);
  check("2θ and φ name an axis", r2[0] === "y,x" && r2[1] === "y,x", JSON.stringify(r2));
}, { name: "19.11", timeout: 150000 });

console.log("25.11: a column moved left froze the worksheet, none moved right into empty columns; the Original/Processed bar back; linked zoom a preference; steps on a graph's curves; spectra lined up on all their peaks");
await page(async p => {
  const csv3 = (n, k) => "Wavelength,A,B,C\n" + Array.from({ length: n }, (_, i) => `${400 + i},${i * k},${i + k},${i * 2}`).join("\n");
  await viaDialog(p, "one.csv", csv3(20, 1)); await viaDialog(p, "two.csv", csv3(20, 3));
  const cols = () => p.evaluate(() => sheetCols().map(c => `${colLetter(c)}:${c.name || "—"}`).join(" "));
  const other = () => p.evaluate(() => sheetCols(sheetList()[0].id).map(c => `${colLetter(c)}:${c.name || "—"}`).join(" "));
  const before = await other();
  const r = await p.evaluate(() => { try { wsMoveCols([sheetCols()[2].id], -1); return "ok"; } catch (e) { return e.message; } });
  check("a column between two moved left on the second sheet: the move made, every sheet's list whole", r === "ok" && (await cols()) === "A:Wavelength B:B C:A D:C" && await p.evaluate(() => P().cols.every(Boolean)), r + " " + await cols());
  check("…and the first sheet's columns untouched", (await other()) === before, await other());
  await p.evaluate(() => { wsMoveCols([sheetCols()[3].id], 1); });
  check("the last column moved right goes into the empty column past it (an empty one in its place)", (await cols()) === "A:Wavelength B:B C:A D:— E:C", await cols());
  // A letter dragged into the empty columns, two past the last.
  const th = L => p.evaluate(L => { const t = [...document.querySelectorAll("#ws th[data-ch]")].find(t => t.textContent.trim().startsWith(L)); const b = t.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }, L);
  await p.evaluate(() => { wsFront(); }); await p.waitForTimeout(250);
  const [x, y, w, h] = await th("B"); await p.mouse.click(x + w / 2, y + h / 2); await p.waitForTimeout(150);
  const g = await th("G"); await p.mouse.move(x + w / 2, y + h / 2); await p.mouse.down(); await p.mouse.move(x + w / 2 + 20, y + h / 2, { steps: 3 }); await p.mouse.move(g[0] + 3, y + h / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
  check("column B dragged to the line between F and G lands at F", (await cols()) === "A:Wavelength B:A C:— D:C E:— F:B", await cols());
  await p.evaluate(() => undo()); await p.waitForTimeout(300);
  check("one undo takes the drag back", (await cols()) === "A:Wavelength B:B C:A D:— E:C", await cols());
  // No Original / Processed switch on the bar; a column's processed values when asked for, with a chip back.
  await p.evaluate(() => { setActiveCol(sheetCols()[1].id); openTool("smooth"); }); await p.waitForTimeout(300); await p.evaluate(() => { toolDest("here"); applyTool(); }); await p.waitForTimeout(400);
  const sw = await p.evaluate(() => ({ seg: !$("#wsSheet").hidden || !!$("#wsSheet").offsetParent, chip: $("#wsStage").hidden }));
  check("with a processing step, no Original / Processed switch on the worksheet's bar", !sw.seg && sw.chip, JSON.stringify(sw));
  const it = await p.evaluate(() => { const c = activeYCol(), m = colMenuItems(c.id).find(i => i && i.label === "Show its processed values"); if (!m) return null; m.run(); return [S.sheet, $("#wsStage").hidden, $("#wsStage").textContent]; });
  check("the column's menu shows its processed values, a chip saying whose", it && it[0] === "final" && !it[1] && /Processed: /.test(it[2]), JSON.stringify(it));
  await p.click("#wsStage [data-wsraw]"); await p.waitForTimeout(250);
  check("…and the chip's ✕ goes back to the original data", await p.evaluate(() => S.sheet === "raw" && $("#wsStage").hidden));
  // Linked zoom: a switch in Preferences, off by default.
  await p.evaluate(() => openPrefs()); await p.waitForTimeout(250);
  const lk = await p.evaluate(() => { const i = $("#prLinkX"); return i ? i.checked : null; });
  check("Preferences has Link the X zoom of graphs, off by default", lk === false, lk);
  await p.click("label:has(#prLinkX)"); await p.waitForTimeout(150);
  check("…ticked, the graphs' X zoom is linked and kept", await p.evaluate(() => S.linkX === true && localStorage.getItem("kurve.linkX") === "1"));
  await p.evaluate(() => { $("#prefDone").click(); setLinkX(false); });
}, { name: "25.11 columns, the bar, Preferences", timeout: 120000 });
await page(async p => {
  const bands = [[300, 40, 6], [420, 100, 8], [520.7, 200, 4], [640, 70, 10], [780, 120, 7], [900, 50, 9], [1001, 90, 5], [1100, 60, 12]];
  const yv = (sh, i) => { const v = 200 + i, t = v + sh; let s = 20 + 0.01 * v; bands.forEach(([c, a, w]) => { s += a * Math.exp(-0.5 * (((t - c) / (w / 2.3548)) ** 2)); }); return (s + Math.sin(i * 7.1) * 1.5).toFixed(3); };
  const csv = "Raman shift (cm-1),A,B,C\n" + Array.from({ length: 1001 }, (_, i) => `${200 + i},${yv(0, i)},${yv(1.37, i)},${yv(-0.8, i)}`).join("\n");
  await viaDialog(p, "three.csv", csv);
  await p.evaluate(() => { plotCols(yCols().map(c => c.id)); }); await p.waitForTimeout(500);
  // A step on the graph's curves at once.
  await p.evaluate(() => { toolScope("graph"); toolDest("here"); setActiveCol(yCols()[0].id); openTool("norm"); S.pending.dest = "data"; renderTool(); }); await p.waitForTimeout(350);
  const seg = await p.evaluate(() => [...document.querySelectorAll("[data-tlall]")].map(b => b.textContent + (b.getAttribute("aria-checked") === "true" ? "*" : "")));
  check("the Tool window's Apply to: this column, this graph's curves, every column", seg.join("|") === "This column|This graph's 3 curves*|Every column (3)", seg.join("|"));
  await p.click("#tlOk"); await p.waitForTimeout(400);
  check("…a step for the graph's curves goes on each of them, one undo", await p.evaluate(() => yCols().every(c => (c.pipe || []).some(s => s.op === "norm"))));
  await p.evaluate(() => undo()); await p.waitForTimeout(300);
  await p.evaluate(() => { toolScope("graph"); toolDest("new"); openTool("smooth"); }); await p.waitForTimeout(350);
  await p.click("#tlOk"); await p.waitForTimeout(600);
  const ng = await p.evaluate(() => P().graphs.map(g => g.cols.map(id => specName(colById(id))).join(",")));
  check("on a new graph: a new column from each curve, together on one graph, the curves untouched", ng.length === 2 && ng[1] === "A, smooth,B, smooth,C, smooth" && await p.evaluate(() => yCols().filter(c => !c.src).every(c => !(c.pipe || []).length)), JSON.stringify(ng));
  await p.evaluate(() => undo()); await p.waitForTimeout(300); await p.evaluate(() => toolScope("col"));
  // Lined up with another column on every shared peak, from Data › Calibrate.
  await p.evaluate(() => { toolDest("here"); setActiveCol(yCols()[1].id); const it = menuItems("data").find(i => i && i.label === "Calibrate").sub().find(i => i && i.label === "Align to a column…"); it.run(); S.pending.dest = "data"; }); await p.waitForTimeout(400);
  const pr = await p.evaluate(() => ({ mode: S.pending.step.p.mode, col: specName(colById(S.pending.step.p.col)), rows: [...document.querySelectorAll("#pane-tool table.ptab tbody tr")].length }));
  check("Align to a column… opens on a column of the same graph, its shared peaks listed", pr.mode === "col" && pr.col === "A" && pr.rows === 8, JSON.stringify(pr));
  await p.click("#tlOk"); await p.waitForTimeout(400);
  const sh = await p.evaluate(() => finalOf(yCols()[1]).x[0] - 200);
  check("B lined up with A on its 8 peaks: shifted by 1.37 within 0.02", Math.abs(sh - 1.37) < 0.02, sh);
  const nt = await p.evaluate(() => { const r = pipeOf(yCols()[1]); return r.stages[1].note; });
  check("its note: the pairs, the shift with its error, the residuals", /8 shared peaks/.test(nt) && /±/.test(nt), nt);
  // A known position, centred by a fit (a new step) or by three points (a step from before keeps them).
  const k = await p.evaluate(() => { setActiveCol(yCols()[2].id); openTool("calib"); const c = S.pending.step.p.centre; applyTool({ here: true }); return [c, finalOf(yCols()[2]).x[0] - 200]; }); await p.waitForTimeout(300);
  check("a new reference step centres by a fit, and puts C's silicon peak right (−0.8 within 0.05)", k[0] === "fit" && Math.abs(k[1] + 0.8) < 0.05, JSON.stringify(k));
}, { name: "25.11 graphs' curves and lining up", timeout: 120000 });

await page(async p => {
  const csv = k => "X,A,B\n" + Array.from({ length: 60 }, (_, i) => `${i},${(Math.sin(i / 5) * k + 5).toFixed(4)},${(Math.cos(i / 5) * k + 5).toFixed(4)}`).join("\n");
  for (const n of ["one", "two", "three"]) await viaDialog(p, n + ".csv", csv(n.length));
  await p.evaluate(() => { sheetList().forEach(s => plotCols(sheetCols(s.id).filter(c => c.role === "y").map(c => c.id))); if (!xplShown()) toggleXpl(true); }); await p.waitForTimeout(500);
  const sel = () => p.evaluate(() => [...document.querySelectorAll("#xplTree .xr")].filter(e => e.getAttribute("aria-selected") === "true").map(e => e.querySelector(".xn").textContent));
  const row = t => p.locator("#xplTree .xr", { has: p.locator(".xn", { hasText: new RegExp("^" + t + "$") }) }).first();
  await row("Graph 1").click(); await row("Graph 3").click({ modifiers: ["Shift"] }); await p.waitForTimeout(150);
  check("Shift+click selects the graphs between", (await sel()).join(",") === "Graph 1,Graph 2,Graph 3", (await sel()).join(","));
  await row("Graph 2").click({ modifiers: ["Control"] }); await p.waitForTimeout(150);
  check("Ctrl+click takes one out", (await sel()).join(",") === "Graph 1,Graph 3", (await sel()).join(","));
  await row("Graph 1").click({ button: "right" }); await p.waitForTimeout(200);
  const mi = await p.evaluate(() => [...document.querySelectorAll(".menu [role=menuitem]")].map(e => e.textContent.trim()));
  check("their right-click: one menu for the two, combine, a figure, export, plot, process, move, delete", ["Combine into one graph", "As the panels of a figure", "Export as one picture", "Process their columns", "Move to"].every(t => mi.includes(t)) && mi.some(t => /^Delete them/.test(t)), mi.join(" | "));
  await p.keyboard.press("Escape");
  await p.evaluate(() => { xMultiMenu(xSelRows()).find(i => i && i.label === "Combine into one graph").run(); }); await p.waitForTimeout(500);
  check("Combine into one graph: their four curves on one graph", JSON.stringify(await p.evaluate(() => P().graphs.map(g => g.cols.length))) === "[2,4]", await p.evaluate(() => JSON.stringify(P().graphs.map(g => g.cols.length))));
  await p.evaluate(() => undo()); await p.waitForTimeout(300);
  await row("Sheet 1").click(); await row("three").click({ modifiers: ["Shift"] }); await p.waitForTimeout(150);
  await p.evaluate(() => { const pr = xMultiMenu(xSelRows()).find(i => i && /^Process/.test(i.label)); pr.sub().flatMap(i => i.sub ? i.sub : [i]).find(i => i.op === "norm").run(); }); await p.waitForTimeout(400);
  const seg = await p.evaluate(() => [...document.querySelectorAll("[data-tlall]")].map(b => b.textContent + (b.getAttribute("aria-checked") === "true" ? "*" : "")).join("|"));
  check("Process their columns: the Tool window applies to the 6 chosen", /The 6 chosen\*/.test(seg), seg);
  await p.evaluate(() => { toolDest("here"); applyTool(); }); await p.waitForTimeout(400);
  check("…a step on each of the three sheets' columns, one undo", await p.evaluate(() => yCols().every(c => (c.pipe || []).some(s => s.op === "norm"))) && await p.evaluate(() => { undo(); return yCols().every(c => !(c.pipe || []).length); }));
  await p.waitForTimeout(300);
  await row("Graph 1").click(); await row("Graph 3").click({ modifiers: ["Shift"] }); await row("Graph 2").press("Delete"); await p.waitForTimeout(500);
  check("Delete on three graphs selected: all go", await p.evaluate(() => P().graphs.length) === 0);
  await p.evaluate(() => undo()); await p.waitForTimeout(400);
  check("…one undo brings the three back", await p.evaluate(() => P().graphs.length) === 3);
  await row("two").click(); await row("three").click({ modifiers: ["Shift"] }); await p.evaluate(() => { xDeleteMany(xSelRows()); }); await p.waitForTimeout(400);
  const dlg = await p.evaluate(() => (document.querySelector(".modal:not([hidden])") || {}).innerText || "");
  check("deleting two sheets with values asks once", /Delete 2 sheets\?/.test(dlg) && /360 values/.test(dlg), dlg.slice(0, 160));
  await p.click(".modal:not([hidden]) .btn.danger, .modal:not([hidden]) button:has-text('Delete them')"); await p.waitForTimeout(500);
  check("…and both go, in one undo step", JSON.stringify(await p.evaluate(() => sheetList().map(s => s.name))) === '["Sheet 1"]' && JSON.stringify(await p.evaluate(() => { undo(); return sheetList().map(s => s.name); })) === '["Sheet 1","two","three"]', await p.evaluate(() => sheetList().map(s => s.name).join(",")));
}, { name: "25.11 several selected", vw: { width: 1700, height: 950 }, timeout: 120000 });

console.log("27.11: folders and sheets, the Explorer's one click, messages, same-named columns on other sheets, combining every graph");
await page(async p => {
  const W = ms => p.waitForTimeout(ms || 300);
  const row = n => p.locator("#xplTree .xr").filter({ has: p.locator(".xn", { hasText: new RegExp("^" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$") }) }).first();
  // Where each sheet is: where its workbook is filed (BOOK_SPEC: a sheet goes where its workbook goes).
  const where = () => p.evaluate(() => { const t = treeOf(); return Object.fromEntries(sheetList().map(s => { const f = t.at["wb:" + bookOf(s.id)]; return [s.name, f ? xFolderName(f) : "top"]; })); });
  const spec = (n, x0, k) => "Wavenumber,Intensity\n" + Array.from({ length: n }, (_, i) => `${x0 + i},${(200 + 0.3 * i + 900 * k * Math.exp(-(((i - n / 2) / 9) ** 2))).toFixed(3)}`).join("\n");
  const pick = async (name, text) => { await p.setInputFiles("#fileIn", [{ name, mimeType: "text/csv", buffer: Buffer.from(text) }]); await W(700); };
  const importAs = async mode => { const r = p.locator(`#impModal input[name="impmode"][value="${mode}"]`); const n = await r.count(); if (n) await r.check(); await p.click("#impGo"); await W(800); return n > 0; };
  await p.evaluate(() => { if (!xplShown()) toggleXpl(true); }); await W();
  await p.click("#xplNew"); await W(); await p.fill("#fdXf", "Run 1"); await p.keyboard.press("Enter"); await W();
  for (const sub of ["Raw", "Processed"]) { await row("Run 1").click({ button: "right" }); await W(); await p.locator(".menu [role=menuitem]", { hasText: "New folder here" }).click(); await W(); await p.fill("#fdXf", sub); await p.keyboard.press("Enter"); await W(); }
  await row("Raw").click(); await W();
  await p.click("[data-wstnew]"); await W();
  let w = await where();
  check("a sheet made with + while a subfolder is selected goes into it", w["Sheet 2"] === "Raw", JSON.stringify(w));
  await p.evaluate(() => undo()); await W(400);
  check("…one undo takes it away, folder and all as they were", !("Sheet 2" in await where()) && await p.evaluate(() => treeOf().folders.length) === 3);
  // The first New sheet here takes the project's untouched first workbook into the folder (FOLDER_BUGS 13); the second makes one.
  for (let k = 0; k < 2; k++) { await row("Processed").click({ button: "right" }); await W(); await p.locator(".menu [role=menuitem]", { hasText: "New sheet here" }).click(); await W(); }
  w = await where();
  check("a folder's right-click has New sheet here: the sheet goes into it, the untouched first workbook with the first", w["Sheet 1"] === "Processed" && Object.entries(w).some(([n, f]) => n !== "Sheet 1" && f === "Processed") && !Object.values(w).includes("top"), JSON.stringify(w));
  // One click opens.
  const made = Object.keys(w).find(n => n !== "Sheet 1" && w[n] === "Processed");
  await row("Sheet 1").click(); await W();
  check("one click on a sheet in the Explorer shows it", await p.evaluate(() => sheetName(curSheet())) === "Sheet 1");
  check("…and the keys stay in the tree", await p.evaluate(() => !!document.activeElement.closest("#xplTree")));
  await row(made).click({ modifiers: ["Control"] }); await W();
  check("a Ctrl+click builds a selection and opens nothing", await p.evaluate(() => sheetName(curSheet())) === "Sheet 1" && await p.evaluate(() => xMany().size) === 2);
  await row("Raw").click(); await W();
  check("one click on a folder selects it, its sheets still where they were", await p.evaluate(() => S.xplSel.startsWith("d:")) && await p.evaluate(() => sheetName(curSheet())) === "Sheet 1");
  // The first import keeps the sheets and folders made before it.
  await pick("a.csv", spec(500, 400, 1)); const offered = await importAs("sheet");
  w = await where();
  check("the first import, sheets and folders made before it: the dialog offers New sheet, and they all stay", offered && "Sheet 1" in w && made in w && await p.evaluate(() => treeOf().folders.length) === 3, JSON.stringify(w));
  check("…the new sheet in the folder selected", w.a === "Raw", JSON.stringify(w));
  await row("Processed").click(); await W();
  await pick("b.csv", spec(800, 100, 2)); await importAs("sheet");
  await row("Raw").click(); await W();
  await p.evaluate(() => showSheet(sheetList().find(s => s.name === "b").id)); await W();
  await pick("c.csv", spec(300, 900, 3)); await importAs("add");
  w = await where();
  check("a file added to a sheet in another folder: that sheet stays where it was (it followed the folder selected)", w.b === "Processed" && w.a === "Raw", JSON.stringify(w));
  // Messages: off by default.
  check("Preferences' Messages are off by default", await p.evaluate(() => prefGet("notify")) === false);
  const quiet = await p.evaluate(() => ({ toast: !document.getElementById("toast").hidden, sb: !document.getElementById("sbMsg").hidden, text: document.getElementById("sbMsg").textContent }));
  check("…after an import no message pops up; the status bar says it", !quiet.toast && quiet.sb && /Added/.test(quiet.text), JSON.stringify(quiet));
  await p.evaluate(() => toast("This sheet cannot be deleted: a project keeps one.")); await W(100);
  check("…a refusal still pops up", await p.evaluate(() => !document.getElementById("toast").hidden));
  await p.evaluate(() => { hideToast(); openPrefs(); }); await W(300);
  check("…Preferences has the switch, unticked", await p.evaluate(() => { const b = document.getElementById("prNotify"); return !!b && !b.checked; }));
  await p.locator("#prNotify").check(); await W(200); await p.keyboard.press("Escape"); await W(200);
  await p.evaluate(() => toast("Plotted Intensity in Graph 9.")); await W(100);
  check("…ticked, a message after an action pops up again", await p.evaluate(() => !document.getElementById("toast").hidden));
  await p.evaluate(() => { prefSet("notify", false); hideToast(); });
  // Same-named columns on other sheets: what is selected is what is worked on.
  const ys = await p.evaluate(() => yCols().filter(c => hasVals(c)).map(c => specName(c)));
  check("three columns called Intensity are named apart by where they are (the folder, else the sheet and letter)", JSON.stringify([...ys].sort()) === '["Intensity (Raw)","Intensity (b!B)","Intensity (b!D)"]', JSON.stringify(ys));
  await p.evaluate(() => showSheet(sheetList().find(s => s.name === "a").id)); await W(400);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await W(300);
  await p.click('.mb[data-menu="data"]'); await W(250);
  await p.locator(".menu:visible [role=menuitem]", { hasText: "Subtract baseline" }).last().click(); await W(700);
  const on = await p.evaluate(() => { const c = colById(S.pending && S.pending.col); return c ? sheetName(sheetOf(c)) + "!" + colLetter(c) : null; });
  check("column B of sheet a selected, Data › Baseline › Subtract baseline…: the Tool window works on a!B (it took the column analysed before, on another sheet)", on === "a!B", on);
  await p.locator("#w-tool button", { hasText: /^OK$/ }).click(); await W(800);
  const steps = await p.evaluate(() => yCols().filter(c => hasVals(c)).map(c => `${sheetName(sheetOf(c))}!${colLetter(c)}:${(c.pipe || []).length}`).join(" "));
  check("…the step on a!B and nowhere else", /a!B:1/.test(steps) && (steps.match(/:1/g) || []).length === 1, steps);
  // Combining every graph onto a new graph.
  await p.evaluate(() => { yCols().filter(c => hasVals(c)).forEach(c => plotCols([c.id], {})); }); await W(700);
  const n = await p.evaluate(() => drawGraphIds().length);
  await p.evaluate(() => combineDlg()); await W(400);
  await p.selectOption("#formBody #cgInto", "new"); await W(200);
  const ticked = await p.evaluate(() => [...document.querySelectorAll(".cglist input[type=checkbox]")].filter(b => b.checked).length);
  check("Combine graphs…, Go on: A new graph ticks every graph, the one in front too (it stayed unticked)", ticked === n, `${ticked} of ${n}`);
  await p.click("#formOk"); await W(800);
  check("…and the new graph has every curve", await p.evaluate(() => drawGraphIds().length === 1 && graphCols(drawGraphIds()[0]).length) === n, await p.evaluate(() => drawGraphIds().map(id => graphName(id) + ":" + graphCols(id).length).join(" ")));
}, { name: "27.11 folders and sheets", vw: { width: 1700, height: 1000 }, timeout: 150000 });

console.log("07.12: panning and zooming out with the wheel at once jumped back; twelve curves of combined graphs drawn in eight colours");
await page(async p => {
  const W = ms => p.waitForTimeout(ms || 300);
  await p.evaluate(() => loadExample("decay")); await W(1500);
  await p.evaluate(() => { if (!graphIds().length) plotCols([yCols()[0].id], {}); }); await W(800);
  const geo = () => p.evaluate(() => { const g = S.geo, r = document.getElementById("figure").getBoundingClientRect(); return { L: r.left + g.L, T: r.top + g.T, pw: g.pw, mh: g.mh, v: Object.assign({}, g.v) }; });
  let g = await geo(); const cx = g.L + g.pw / 2, cy = g.T + g.mh / 2;
  // A text dragged by its body through a wheel turn: it moves by the pointer's travel from where the zoom put it, no jump.
  const id = await p.evaluate(([x, y]) => addAnno({ t: "text", x, y, text: "Mark" }, "added a text"), [g.v.x0 + 0.5 * (g.v.x1 - g.v.x0), g.v.y0 + 0.5 * (g.v.y1 - g.v.y0)]); await W(400);
  const at = () => p.evaluate(id => { const e = document.querySelector(`#plot [data-anno="${id}"]`), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  let a = await at(); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + 30, a.y + 10, { steps: 4 }); await W(100);
  await p.mouse.wheel(0, 120); await W(250); const a1 = await at();
  await p.mouse.move(a.x + 50, a.y + 10, { steps: 3 }); await W(100); const a2 = await at(); await p.mouse.up(); await W(300);
  check("a text dragged through a wheel turn moves by the pointer's 20 px from where the zoom left it", Math.abs(a2.x - a1.x - 20) < 2 && Math.abs(a2.y - a1.y) < 2, JSON.stringify([a1, a2]));
  check("…one undo step for the drag", await p.evaluate(() => /moving/.test(undoStack[undoStack.length - 1].label)));
  // A band's strip dragged through a wheel turn: the same.
  await p.click("#resetView"); await W(300); g = await geo();
  await p.evaluate(v => { addBand(v.x0 + 0.3 * (v.x1 - v.x0), v.x0 + 0.45 * (v.x1 - v.x0)); openWin("integ", { render: true }); }, g.v); await W(500);
  const bx = () => p.evaluate(() => { const e = document.querySelector("#plot [data-bb]"), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
  let b = await bx(); await p.mouse.move(b.x, b.y); await p.mouse.down(); await p.mouse.move(b.x + 25, b.y, { steps: 4 });
  await p.mouse.wheel(0, 120); await W(250); const b1 = await bx();
  await p.mouse.move(b.x + 45, b.y, { steps: 3 }); await W(100); const b2 = await bx(); await p.mouse.up(); await W(300);
  check("a band dragged through a wheel turn moves by the pointer's 20 px, keeping its width on the screen", Math.abs(b2.x - b1.x - 20) < 2 && Math.abs(b2.w - b1.w) < 1.5, JSON.stringify([b1, b2]));
  // Colours: a graph whose curves keep colours of their own; the Format pane says so, and gives them the scheme's.
  const cols = await p.evaluate(() => { const n = 10, x = Array.from({ length: 30 }, (_, i) => i), cs = [makeCol("x", "t", "", x)];
    for (let k = 0; k < n; k++) cs.push(Object.assign(makeCol("y", "S" + k, "", x.map(i => Math.sin(i / 5 + k) + k)), { pipe: [], mask: [] }));
    const p = P(); save({ cols: p.cols.concat(cs) }, "test columns"); return cs.slice(1).map(c => c.id); }); await W(400);
  await p.evaluate(ids => { plotCols(ids, { type: "line" }); }, cols); await W(900);
  const st = () => p.evaluate(ids => { const cfg = plotCfg(), pal = readPalette(); return ids.map(id => { const s = serStyle(id, false, pal, false, cfg); return s.color.toLowerCase() + "|" + s.dash; }); }, cols);
  check("ten curves in the table's colours: two drawn like others (eight hues)", (await st()).length === 10 && new Set(await st()).size === 8, JSON.stringify(await st()));
  await p.evaluate(ids => { const pl = GP(); savePlot({ series: Object.assign({}, pl.series, { [ids[0]]: { color: "#ff0000" }, [ids[1]]: { color: "#ff0000", dash: "dot" } }) }, "test colours"); renderPlot(); }, cols); await W(300);
  await p.evaluate(() => openPlotDetails(null, "colours")); await W(600);
  const note = await p.evaluate(() => (document.querySelector("#pdBody [data-pdcolown]") || {}).parentElement?.textContent || "");
  check("the Format pane's Colours: two curves keep colours of their own, said with a button", /2 curves keep colours of its own|2 curves keep colours/.test(note), note);
  await p.selectOption("#pdCb", "graph"); await W(700);
  await p.click("#pdBody [data-pdcolown]"); await W(600);
  const s2 = await st();
  check("…Counted along this graph's curves and the own colours taken off: ten looks", new Set(s2).size === 10 && !s2.some(q => q.startsWith("#ff0000")), JSON.stringify(s2));
  check("…its own undo step", await p.evaluate(() => /colours of their own/.test(undoStack[undoStack.length - 1].label)));
  // Dark theme: the profile's colours are the dark set's.
  await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); renderPlot(); }); await W(300);
  const dk = await p.evaluate(id => serStyle(id, false, readPalette(), false, plotCfg()).color.toLowerCase(), cols[0]);
  check("…in the dark theme its first curve takes the dark set's blue", dk === "#3987e5", dk);
}, { name: "07.12 wheel and colours", vw: { width: 1600, height: 950 } });

console.log("08.12: a qudi scan's axes, named by its file, and the Reader and X–Y lines to find things on it");
await page(async p => {
  const W = ms => p.waitForTimeout(ms || 300), Q = join(here, "ref", "qudi");
  const put = async names => { await p.setInputFiles("#fileIn", names.map(n => ({ name: n.split("/").pop(), mimeType: "text/plain", buffer: readFileSync(join(Q, n)) }))); await W(1600); };
  const front = () => p.evaluate(() => matWinIds().filter(id => winOpen(id)).sort((a, b) => winState(b).z - winState(a).z)[0]);
  const say = async () => p.evaluate(id => document.querySelector(`#w-${id} .mximg`).getAttribute("aria-label"), await front());
  // qudi-iqo's scan of x and z: its axes are x and z as the file has them
  await put(["20261119-1200-56_2D-scan_with_xz_axes_from_channel_SPCM_1.dat"]);
  let id = await front();
  const nm = await p.evaluate(id => { const s = matOf(mxSt(mxBid(id)).sid); return [s.xname, s.yname, s.xunit, s.yunit]; }, id);
  // the user's report of 17.12: the axes and the colour bar are there as the scan opens (they were off until asked for)
  check(`qudi-iqo's xz scan opens with its axes titled from the file, ${nm[0]} (${nm[2]}) across and ${nm[1]} (${nm[3]}) up, and its colour bar`, /colour bar: /.test(await say()) && /\bz\b/i.test(nm[1]) && (await say()).includes(`${nm[0]} (${nm[2]})`) && (await say()).includes(`${nm[1]} (${nm[3]})`), await say());
  // the image stays whole in the room the axes leave: its frame inside the box, square cells kept
  const geo = await p.evaluate(id => { const b = document.querySelector(`#w-${id} .mximg`), g = b._g; return { f: g.f, W: b.clientWidth, H: b.clientHeight, mx: g.mx, my: g.my, port: g.port }; }, id);
  check("at its fit the image lies inside the axes' room, every cell whole", geo.f.x0 >= geo.port.x - 0.5 && geo.f.x1 <= geo.port.x + geo.port.w + 0.5 && geo.f.y0 >= geo.port.y - 0.5 && geo.f.y1 <= geo.port.y + geo.port.h + 0.5 && geo.port.x > 20, JSON.stringify(geo));
  // a zoom on the NV scan (64 × 64 cells): the axes number the part in view
  await put([join("nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat")]); id = await front();
  const rng = t => { const m = String(t).replace(/−/g, "-").match(/from (\S+) to (\S+), .+? from (\S+) to ([^;\s]+)/); return m ? (+m[2] - +m[1]) * (+m[4] - +m[3]) : NaN; };
  const r0 = rng(await say()); await p.locator(`#w-${id} .mximg`).focus(); await p.keyboard.press("+"); await W(300); await p.keyboard.press("+"); await W(300);
  const r1 = rng(await say());
  check(`zoomed in, the axes span what is in view (${r0.toFixed(2)} → ${r1.toFixed(2)} µm²), kept on for this browser's next scan`, r1 < r0 * 0.8, `${r0} ${r1}`);
  // two channels of one scan: the Reader gives each one's value; the colour bar waits while they are a composite
  await put(["20261118-0930-46_confocal_xy_image_Dev1Ctr1.dat", "20261118-0930-46_confocal_xy_image_Dev1Ctr2.dat"]);
  id = await front();
  const book = await p.evaluate(id => matBookOf(mxSt(mxBid(id)).sid).sheets.map(s => s.name), id);
  await p.locator(`.titlebar .mb[data-menu="image"]`).click(); await W(250); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Color/ }).last().hover(); await W(400);   // Image › Color, as Fiji's (FIJI_SPEC F.1)
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Composite/ }).last().click(); await W(500);
  await p.locator(`#mxTools [data-mxt="reader"]`).click(); await W(300);
  const bb = await p.locator(`#w-${id} .mximg`).boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await W(400);
  const two = await p.evaluate(id => { const el = mxPan(id, "mxrd"), st = mxSt(mxBid(id)), b = matBookOf(st.sid), r = st.rd;
    return { rows: [...el.querySelectorAll(".srr .srl")].map(q => q.textContent), vals: [0, 1].map(k => (el.querySelector(`[data-srv="z${k}"]`) || {}).textContent), want: b.sheets.map(s => s.z[r.r * s.nx + r.c]) }; }, id);
  check(`a composite of ${book.join(" and ")}: the Reader gives each channel's value at the cell`, two.vals.length === 2 && two.want.every((w, k) => two.vals[k] && Math.abs(parseFloat(two.vals[k].replace(/−/g, "-")) - w) <= Math.abs(w) * 1e-5), JSON.stringify(two));
  await p.locator(`.titlebar .mb[data-menu="image"]`).click(); await W(250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Axes and colour bar" }).last().hover(); await W(400);
  const barOff = await p.locator(".menu:visible [role^=menuitem]", { hasText: "Colour bar" }).last().isDisabled();
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(200);
  check("…and the colour bar is not offered while they are a composite (each channel has its own range)", barOff === true, barOff);
  // the X–Y lines dragged by the vertical line: it follows, each place a cell's centre
  await p.locator(`#mxTools [data-mxt="cross"]`).click(); await W(300);
  const xh0 = await p.evaluate(id => { const st = mxSt(mxBid(id)), s = matOf(st.sid), g = document.querySelector(`#w-${id} .mximg`)._g, xh = mxXh(st, s, g), q = mxD2S(g, xh.x, xh.y), r = document.querySelector(`#w-${id} .mximg`).getBoundingClientRect(); return { x: xh.x, y: xh.y, sx: r.left + q.x, sy: r.top + q.y, mx: g.mx }; }, id);
  await p.mouse.move(xh0.sx + 1, xh0.sy + 40); await p.mouse.down(); await p.mouse.move(xh0.sx + 1 + 2.2 * xh0.mx, xh0.sy + 40, { steps: 5 }); await p.mouse.up(); await W(300);
  const xh1 = await p.evaluate(id => { const st = mxSt(mxBid(id)), s = matOf(st.sid), { X } = matXYOf(s); return { x: st.xh.x, y: st.xh.y, onCell: X.includes(st.xh.x) }; }, id);
  check("the vertical line dragged two cells and a bit to the right moves two cells, on a cell's centre; the horizontal one stays", xh1.x > xh0.x && xh1.onCell && xh1.y === xh0.y, JSON.stringify([xh0, xh1]));
}, { name: "08.12 a scan's axes and readers", vw: { width: 1440, height: 900 } });

console.log("08.12: with several samples, and projects, a graph repeated another sample's plot");
await page(async p => {
  const W = ms => p.waitForTimeout(ms || 300);
  // One project, two samples on two sheets, each plotted and normalised on its graph (its own processed copy).
  const mk = (c, w) => "Wavenumber,Intensity\n" + Array.from({ length: 150 }, (_, i) => `${400 + i},${(100 + 700 * Math.exp(-(((i - c) / w) ** 2))).toFixed(3)}`).join("\n");
  await viaDialog(p, "alpha.csv", mk(30, 5)); await viaDialog(p, "beta.csv", mk(110, 12));
  const ids = await p.evaluate(() => yCols().filter(c => !c.src).map(c => c.id));
  for (const id of ids) { await p.evaluate(id => { plotCols([id], {}); }, id); await W(700);
    await p.evaluate(id => { const g = graphIds().find(g => graphOf(g).cols.includes(id)); activateGraph(g, id); openTool("norm", { col: id }); S.pending.dest = "graph"; applyTool(); }, id); await W(700); }
  await p.evaluate(() => tileWins()); await W(500);   // side by side, so that both are drawn
  // What every open graph window draws, against its graph's own curves.
  const desk = () => p.evaluate(() => [...document.querySelectorAll(".win.gwin")].filter(w => winOpen(w.dataset.win)).map(w => { const id = w.dataset.win;
    const own = graphCols(id).map(c => c.id).sort(), drawn = [...new Set([...w.querySelectorAll("[data-ser]")].map(e => e.dataset.ser))].sort();
    return { g: graphName(id), own, drawn, ok: drawn.length > 0 && own.join() === drawn.join() }; }));
  const allOwn = async what => { const d = await desk(); check(what, d.length === 2 && d.every(w => w.ok), JSON.stringify(d.filter(w => !w.ok))); };
  await allOwn("two graphs, each drawing its own processed sample");
  // alpha's column in its sheet chosen (it is on no graph: the graph draws its copy) while beta's graph is in front.
  await p.evaluate(id => pickCol(id), ids[0]); await W(600);
  await allOwn("alpha's column in the sheet chosen, beta's graph in front: each graph draws its own curve (beta's graph drew alpha's too)");
  check("…the chosen column is still the one worked on", await p.evaluate(id => P().activeY === id, ids[0]));
  // The graph in front exported draws the same.
  const ser = await p.evaluate(() => [...new Set([...handPic(600, 400).svg.matchAll(/data-ser="([^"]+)"/g)].map(m => m[1]))]);
  const front = await p.evaluate(() => graphCols(S.gid).map(c => c.id));
  check("…the graph in front as an exported picture: its own curve alone", ser.join() === front.join(), JSON.stringify([ser, front]));
  // Another project, and back: the choice is remembered, and the graphs still draw their own.
  const pid = await p.evaluate(() => S.pid); await p.evaluate(() => createProject(blankProject(), "created the project")); await W(900);
  await viaDialog(p, "gamma.csv", mk(70, 20)); await p.evaluate(() => plotCols([yCols()[0].id], {})); await W(700);
  await p.evaluate(id => switchProject(id), pid); await W(1200);
  check("back in the first project, alpha's sheet column still the one worked on", await p.evaluate(id => P().activeY === id, ids[0]));
  await allOwn("…and each graph draws its own curve");
  // A press on the graph in front makes its curve the one worked on.
  const box = await p.locator("#plot").boundingBox(); await p.mouse.click(box.x + box.width / 2, box.y + box.height * 0.45); await W(600);
  check("a press on the graph in front: its own curve is the one worked on", await p.evaluate(() => graphCols(S.gid).some(c => c.id === P().activeY)));
}, { name: "08.12 a graph draws its own curves", vw: { width: 1600, height: 950 } });

/* 10.12, the user's report: the same workflow in two subfolders goes wrong, above all plotting and transforming with other
   columns (ux/spec/FOLDER_BUGS.md; tools/flows/folders.mjs drives the whole session). Here what the flow does not reach: names
   told apart by workbook and by sheet, a step's column read again when the step moves to another folder's column, Every column
   from the top, and a graph's copy shared by two graphs in a project from before split on the next save. */
await page(async p => {
  await p.evaluate(() => { const xs = Array.from({ length: 60 }, (_, i) => 500 + i), y = k => xs.map((x, i) => 100 + k * i + 400 * Math.exp(-(((i - 30) / 4) ** 2)));
    const mk = (id, role, name, sheet, data) => ({ id, role, name, unit: "", sheet, data, pipe: [], mask: [] });
    save({ books: [{ id: "b1", name: "Day 1" }, { id: "b2", name: "Day 2" }, { id: "b3", name: "Spare" }], sheets: [{ id: "s1", name: "sample", book: "b1" }, { id: "s2", name: "sample (Day 2)", book: "b2" }, { id: "s3", name: "run", book: "b3" }, { id: "s4", name: "run 2", book: "b3" }],
      tree: { folders: [{ id: "f1", name: "Day 1", parent: null }, { id: "f2", name: "Day 2", parent: null }], at: { "wb:b1": "f1", "wb:b2": "f2", "wb:b3": "f2" } },
      cols: [mk("x1", "x", "Wavelength", "s1", xs), mk("y1", "y", "sample", "s1", y(1)), mk("g1", "y", "background", "s1", y(0.5)), mk("x2", "x", "Wavelength", "s2", xs), mk("y2", "y", "sample", "s2", y(2)), mk("g2", "y", "background", "s2", y(0.7)),
        mk("x3", "x", "Wavelength", "s3", xs), mk("r1", "y", "run", "s3", y(3)), mk("x4", "x", "Wavelength", "s4", xs), mk("r2", "y", "run", "s4", y(4)), mk("r3", "y", "run", "s4", y(5))], activeY: "y1" }, "set up two days"); });
  await p.waitForTimeout(400);
  const names = await p.evaluate(() => ["y1", "y2", "g2", "r1", "r2", "r3"].map(k => specName(colById(k))));
  check("names say where: the folder, else the workbook, else the sheet, else the letter (with the sheet when another of its name is elsewhere)", JSON.stringify(names) === JSON.stringify(["sample (Day 1)", "sample (Day 2)", "background (Day 2)", "run (run)", "run (run 2!B)", "run (run 2!C)"]), JSON.stringify(names));
  // Subtract set up on Day 1's sample reads Day 1's background; moved to Day 2's sample, Day 2's.
  const ref = await p.evaluate(() => { openTool("ref", { col: "y1" }); const a = S.pending.step.p.ref; retargetTool("y2"); const b = S.pending.step.p.ref; cancelTool(); return [a, b]; });
  check("Subtract starts from the folder's background, and moves with the column to the other folder's", ref.join() === "g1,g2", ref.join());
  const none = await p.evaluate(() => { openTool("ref", { col: "r1" }); const a = S.pending.step.p.ref; cancelTool(); return a; });
  check("…and with more than one column in the folder, from none", none === null, String(none));
  // Every column from Day 1's sample: Day 1's columns alone; the History's item says so.
  const ev = await p.evaluate(() => { openTool("norm", { col: "y1" }); S.pending.all = true; S.pending.dest = "data"; applyTool(); return P().cols.filter(c => c.role === "y").map(c => c.id + ":" + (c.pipe || []).length).join(" "); });
  check("Every column set up on Day 1's sample: Day 1's two columns", ev === "y1:1 g1:1 y2:0 g2:0 r1:0 r2:0 r3:0", ev);
  const lab = await p.evaluate(() => stepMenuItems(colById("y1").pipe[0]).map(i => i && i.label).filter(Boolean).find(l => /^Apply to/.test(l)));
  check("…and the step's menu says Apply to every column in Day 1", lab === "Apply to every column in Day 1", lab);
  // A copy shared by two graphs, as a project from before may have one: the next save gives the second its own.
  const sp = await p.evaluate(() => { plotCols(["y2"], {}); const g = S.gid; openTool("norm", { col: "y2" }); S.pending.dest = "graph"; applyTool();
    const cp = graphCols(g)[0]; save({ graphs: (P().graphs || []).concat([{ id: "gold", name: "Old graph", cols: [cp.id], plot: {} }]) }, "a graph from before");
    const a = graphCols(g)[0], b = graphCols("gold")[0]; return { a: a.gown === g, b: b.gown === "gold", diff: a.id !== b.id, steps: [(a.pipe || []).length, (b.pipe || []).length], check: projCheck() }; });
  check("a copy drawn by two graphs is split on the next save: each graph its own, with the steps", sp.a && sp.b && sp.diff && sp.steps.join() === "1,1" && !sp.check.length, JSON.stringify(sp));
}, { name: "10.12 the same work in two folders", vw: { width: 1600, height: 950 } });

/* 12.12, the user's report: after an import and an analysis, the next import's Windows dialog opened in the browser's cache
   folder. A file box opens where the browser last opened any file box; Kurve's own dialogs keep a folder of their own, for data
   and for projects. No native dialog can be driven here: the pickers are stubbed (kurve.pickfsa), and the files and folders
   they hand back are real handles in the browser's private file system, so what Kurve keeps is what a real dialog would give. */
await page(async p => {
  const W = t => p.waitForTimeout(t);
  let chooser = 0; p.on("filechooser", () => chooser++);
  const stub = () => p.evaluate(() => {
    window.__calls = []; window.__next = null; window.__fail = null; window.__failStart = false; window.__failAll = null;
    const rec = (kind, o) => { __calls.push({ kind, id: o.id, multiple: !!o.multiple, start: o.startIn ? o.startIn.name : null, types: (o.types || []).map(t => Object.values(t.accept).flat().join(" ")).join("|") });
      if (__failAll) throw new DOMException("refused", __failAll);
      if (__fail) { const f = __fail; __fail = null; throw new DOMException("refused", f); }
      if (__failStart && o.startIn) throw new DOMException("gone", "NotFoundError"); return __next; };
    window.showOpenFilePicker = async o => rec("open", o || {});
    window.showSaveFilePicker = async o => rec("save", o || {});
    window.showDirectoryPicker = async o => rec("dir", o || {}); });
  const csvA = "Wavelength,Intensity\n" + Array.from({ length: 40 }, (_, i) => `${500 + i},${(10 + 5 * Math.sin(i / 4)).toFixed(3)}`).join("\n");
  await p.evaluate(async t => { localStorage.setItem("kurve.pickfsa", "1");
    const root = await navigator.storage.getDirectory();
    const put = async (dir, name, text) => { const h = await dir.getFileHandle(name, { create: true }); const w = await h.createWritable(); await w.write(text); await w.close(); return h; };
    const data = await root.getDirectoryHandle("Lab data", { create: true }), run1 = await root.getDirectoryHandle("Run 1", { create: true }), sub = await run1.getDirectoryHandle("sub", { create: true });
    window.__h = { a: await put(data, "first.csv", t), b: await put(data, "second.csv", t.replace(/Intensity/, "Counts")) };
    await put(run1, "a.csv", t); await put(sub, "b.csv", t); await put(run1, ".hidden.csv", t);
    window.__run1 = run1; window.__projDir = await root.getDirectoryHandle("Projects", { create: true }); }, csvA);
  await stub();
  // The first import: Kurve's dialog, the data's id, the data types, from nowhere in particular.
  await p.evaluate(() => { __next = [__h.a]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden, null, { timeout: 8000 });
  let c = await p.evaluate(() => __calls.slice());
  check("Import opens Kurve's own dialog: the data's folder (kurve-data), several files at once, the data's types", c.length === 1 && c[0].kind === "open" && c[0].id === "kurve-data" && c[0].multiple && /\.csv/.test(c[0].types) && /\.kurve/.test(c[0].types) && chooser === 0, JSON.stringify([c, chooser]));
  check("…and the file chosen is read", await p.evaluate(() => S.imp && S.imp.fname === "first.csv"));
  await p.evaluate(() => doImport()); await W(600);
  // An analysis between, as in the report: a step and an export.
  await p.evaluate(() => { const id = yCols().find(y => y.name === "Intensity").id; openTool("norm", { col: id }); S.pending.dest = "data"; applyTool(); }); await W(400);
  await p.evaluate(() => exportCsv()); await W(400);
  // The next import starts where the first file was taken from.
  await p.evaluate(() => { __calls = []; __next = [__h.b]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden && S.imp.fname === "second.csv", null, { timeout: 8000 });
  c = await p.evaluate(() => __calls.slice());
  check("after the import, a step and an export, the next import starts in the folder of the file taken last", c.length === 1 && c[0].start === "first.csv", JSON.stringify(c));
  await p.evaluate(() => doImport()); await W(600);
  // Kept in this browser: after a reload the dialog still starts there.
  await p.reload(); await ready(p); await p.evaluate(() => { prefSet("anim", false); applyAnim(); }); await W(400); await stub();
  await p.evaluate(async () => { const root = await navigator.storage.getDirectory(), d = await root.getDirectoryHandle("Lab data"); window.__h = { a: await d.getFileHandle("first.csv"), b: await d.getFileHandle("second.csv") }; window.__run1 = await root.getDirectoryHandle("Run 1"); window.__projDir = await root.getDirectoryHandle("Projects"); __next = [__h.a]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden, null, { timeout: 8000 });
  c = await p.evaluate(() => __calls.slice());
  check("after a reload, the dialog starts where the last file was taken from (kept in this browser)", c.length === 1 && c[0].start === "second.csv", JSON.stringify(c));
  await p.evaluate(() => closeImport()); await W(300);
  // Cancelled: nothing read, no box opened behind it, Replace forgotten.
  const cols0 = await p.evaluate(() => P().cols.length);
  await p.evaluate(() => { __calls = []; __fail = "AbortError"; replaceData(); }); await W(300);
  await p.click("#dlgOk").catch(() => {}); await W(500);
  check("the dialog cancelled: nothing imported, no file box opened behind it, Replace the data forgotten", await p.evaluate(n => P().cols.length === n && $("#impModal").hidden && S.impReplace === null, cols0) && chooser === 0, JSON.stringify([chooser, await p.evaluate(() => S.impReplace)]));
  // The folder of the last file gone: asked again without it.
  await p.evaluate(() => { __calls = []; __failStart = true; __next = [__h.a]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden, null, { timeout: 8000 });
  c = await p.evaluate(() => __calls.slice());
  check("the folder of the last file gone: the dialog is asked again from the browser's own", c.length === 2 && c[0].start === "first.csv" && c[1].start === null, JSON.stringify(c));
  await p.evaluate(() => { if (!$("#impModal").hidden) closeImport(); }); await W(300);
  // Kurve's dialog refused (as in a frame): the file box, as before.
  await p.evaluate(() => { __failStart = false; __failAll = "SecurityError"; });
  const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 4000 }).catch(() => null), p.click("#importBtn")]);
  check("Kurve's dialog refused by the browser: the file box opens instead", !!fc && await p.evaluate(() => $("#impModal").hidden));
  await p.evaluate(() => { __failAll = null; });
  // A folder: Kurve's dialog for folders, the same folder as data; its files with their paths, the hidden one left out.
  await p.evaluate(() => { __calls = []; __next = __run1; pickFolder(); });
  await p.waitForFunction(() => !$("#formModal").hidden, null, { timeout: 8000 }).catch(() => {});
  c = await p.evaluate(() => __calls.slice());
  const rows = await p.evaluate(() => [...document.querySelectorAll("#formBody tr[data-bik]")].length);
  check("Import folder: the folders' dialog under the data's id, two files read, the hidden one left out", c.length === 1 && c[0].kind === "dir" && c[0].id === "kurve-data" && rows === 2, JSON.stringify([c, rows]));
  await p.click("#formOk"); await W(1200);
  const paths = await p.evaluate(() => P().cols.filter(x => x.file).map(x => x.file).filter((v, i, a) => a.indexOf(v) === i));
  check("…both imported", paths.includes("a.csv") && paths.includes("b.csv") && !paths.some(f => /hidden/.test(f)), JSON.stringify(paths));
  await p.evaluate(() => { __calls = []; __next = [__h.a]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden, null, { timeout: 8000 });
  c = await p.evaluate(() => __calls.slice());
  check("…and the next import starts in that folder", c[0] && c[0].start === "Run 1", JSON.stringify(c));
  await p.evaluate(() => { if (!$("#impModal").hidden) closeImport(); }); await W(300);
  // Projects: a folder of their own, kept apart from the data's.
  await p.evaluate(async () => { const blob = await pfGzip(JSON.stringify(pfDoc(S.pid))); const h = await __projDir.getFileHandle("week.kurve", { create: true }); const w = await h.createWritable(); await w.write(blob); await w.close(); window.__ph = h; });
  const np = await p.evaluate(() => S.projects.length);
  await p.evaluate(() => { __calls = []; __next = [__ph]; pickProjectFile(); });
  await p.waitForFunction(n => S.projects.length > n, np, { timeout: 8000 }).catch(() => {});
  c = await p.evaluate(() => __calls.slice());
  check("Open a project file: the projects' dialog (kurve-projects), .kurve files, not where the data were", c.length === 1 && c[0].id === "kurve-projects" && c[0].types === ".kurve" && c[0].start === null && await p.evaluate(n => S.projects.length === n + 1, np), JSON.stringify(c));
  await W(800);
  await p.evaluate(async () => { __calls = []; __next = await __projDir.getFileHandle("saved.kurve", { create: true }); await saveProjectFile(false); }); await W(400);
  c = await p.evaluate(() => __calls.slice());
  check("Save to a file: the projects' folder, starting where the project file was taken from", c.length === 1 && c[0].kind === "save" && c[0].id === "kurve-projects" && c[0].start === "week.kurve", JSON.stringify(c));
  const written = await p.evaluate(async () => (await (await __projDir.getFileHandle("saved.kurve")).getFile()).size);
  check("…and the file written", written > 100, written);
  await p.evaluate(async () => { __calls = []; __next = await __projDir.getFileHandle("copy.kurve", { create: true }); await saveProjectFile(true); }); await W(400);
  c = await p.evaluate(() => __calls.slice());
  check("Save a copy: starts where the project was saved last", c[0] && c[0].start === "saved.kurve", JSON.stringify(c));
  await p.evaluate(() => { __calls = []; __next = [__h.a]; });
  await p.click("#importBtn"); await p.waitForFunction(() => !$("#impModal").hidden, null, { timeout: 8000 });
  check("…and the data's dialog still starts where the last data file was taken from, not at the projects", await p.evaluate(() => __calls[0] && __calls[0].start === "first.csv"), JSON.stringify(await p.evaluate(() => __calls)));
  await p.evaluate(() => { if (!$("#impModal").hidden) closeImport(); }); await W(300);
  // Under automation without the test's flag: the file box, as every other drive has it.
  await p.evaluate(() => { localStorage.removeItem("kurve.pickfsa"); __calls = []; });
  const [fc2] = await Promise.all([p.waitForEvent("filechooser", { timeout: 4000 }).catch(() => null), p.click("#importBtn")]);
  check("under automation (no flag), the file box as before", !!fc2 && await p.evaluate(() => !__calls.length));
}, { name: "12.12 the import dialog's folder", vw: { width: 1440, height: 900 } });

console.log("15.12: importing several .txt files into workbooks, some came in with a column of row numbers in place of their X");
await page(async p => {
  const W = ms => p.waitForTimeout(ms), N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("\n");
  const sp = i => 1000 + Math.round(300 * Math.exp(-(((i - 40) / 6) ** 2)));
  const cur = () => p.evaluate(() => sheetCols(curSheet()).map(c => ({ role: c.role, name: c.name || "", d: c.data.slice(0, 3), n: c.data.filter(v => v != null).length, comm: c.comm || "" })));
  const find = () => p.evaluate(() => impFindings().map(q => q.id + ": " + q.text));
  // Andor's way: the wavelength with a decimal comma, the counts with a point.
  await p.evaluate(([n, t]) => { importText(t, n); }, ["mixed.txt", N(60, i => (456.75363 + i * 0.21256).toFixed(5).replace(".", ",") + "\t" + (i % 3 ? (229.053 + i).toFixed(3) : (22900.5 + i).toFixed(1)))]); await W(400);
  let f = await find();
  check("a comma in X, a point in Y: the dialog says each column is read with its own mark", f.some(t => /^cdec: Column B is written with a decimal point, the rest with a decimal comma: each is read with its own/.test(t)), JSON.stringify(f));
  await p.evaluate(() => doImport()); await W(600);
  let c = await cur();
  check("…imported: X 456.75363, the counts 22 900.5 and 230.053, not 230 053", c[0].role === "x" && c[0].d[0] === 456.75363 && c[1].d[0] === 22900.5 && c[1].d[1] === 230.053, JSON.stringify(c));
  // Pixel, Wavelength, Intensity.
  await p.evaluate(([n, t]) => { importText(t, n); }, ["pixels.txt", "Pixel\tWavelength\tIntensity\n" + N(60, i => (i + 1) + "\t" + (456.75 + i * 0.21).toFixed(3) + "\t" + sp(i))]); await W(400);
  f = await find(); const use = await p.evaluate(() => S.imp.use.join());
  check("an index first: Column A kept as data, said so, the wavelength X", use === "data,x,y" && f.some(t => /^idx: Column A numbers the points/.test(t)), use + " " + JSON.stringify(f));
  await p.evaluate(() => doImport()); await W(600);
  c = await cur();
  check("…imported: Pixel a data column, X Wavelength", c.map(q => q.role + ":" + q.name).join() === "ignore:Pixel,x:Wavelength,y:Intensity", JSON.stringify(c));
  // Measurements side by side: no X, said so, and no column of row numbers made up.
  const groups = "Control\tDrug\n" + N(20, i => (300 + (i * 37) % 23) + "\t" + (310 + (i * 53) % 29));
  await p.evaluate(([n, t]) => { importText(t, n); }, ["groups.txt", groups]); await W(400);
  f = await find();
  check("two groups side by side: the dialog says no column is taken as X", f.some(t => /^nox: No column runs one way or is named as an axis/.test(t)), JSON.stringify(f));
  await p.evaluate(() => doImport()); await W(600);
  c = await cur();
  check("…imported: an empty X column before them, its comment saying why, no 0, 1, 2…", c.map(q => q.role + ":" + q.name).join() === "x:,y:Control,y:Drug" && c[0].n === 0 && /no X column/.test(c[0].comm), JSON.stringify(c));
  const x0 = await p.evaluate(() => { const y = sheetCols(curSheet()).find(q => q.name === "Control"); plotCols([y.id], {}); const d = finalOf(colById(y.id)); return [d.x[0], d.x[19], d.xn]; }); await W(500);
  check("…plotted against their row numbers, 1 to 20, as the worksheet numbers them", x0.join() === "1,20,Row", JSON.stringify(x0));
  // Dropped: the message says which have no X.
  await p.evaluate(([t]) => { autoImport([{ name: "g1.txt", text: t }, { name: "g2.txt", text: t }], {}); }, [groups]); await W(1200);
  const msg = await p.evaluate(() => (document.getElementById("toastMsg") || {}).textContent || "");
  check("two such files dropped: the message says they have no X column", /the files have no X column, so their columns are plotted against their row numbers/.test(msg), msg);
}, { name: "15.12 a row-number column in place of X" });

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
