/* Processing done on a graph is that graph's (the user's report of 08.12: "after doing clean up on a graph and not the
   original data, which I can see to be unaffected, then doing transformation on a graph and not the original data, then
   deleting that graph and plotting a new graph with the data in the sheet, that should be unaffected and look to be so, the
   graph doesn't represent what I was meant to see"). A person imports a spectrum with a spike, plots it, leaves an X range out
   and normalises it from the Data menu with the graph in front, deletes the graph and plots the column again from the sheet: the new graph
   draws the sheet's values. Undo brings the deleted graph back with its processing. Two curves processed on a graph together
   keep their colours; a duplicated graph's processing is its own; a step put on the column on purpose is on every graph of it;
   a tool opened from the worksheet puts it on the column. Usage: node tools/flows/graphsteps.mjs [kurve.html] */
import { start, read, W, pickFiles } from "./lib.mjs";

const { check, page, done } = await start();
// A band on a slope, with a spike at row 60.
const file = (cols) => ["Wavenumber," + cols.join(",")].concat(Array.from({ length: 200 }, (_, i) =>
  [400 + i].concat(cols.map((_, k) => (i === 59 && k === 0 ? 5000 : 200 + 0.3 * i + (900 - 200 * k) * Math.exp(-(((i - 100 - 10 * k) / 9) ** 2)) + 4 * Math.sin(i * 1.7)).toFixed(3))).join(","))).join("\n");

async function importFile(p, name, cols) {
  await pickFiles(p, [[name, file(cols)]]); await W(p, 700);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1200); }
}
// The worksheet's columns selected by their letters, then Plot › Line.
async function plotLetters(p, n) {
  await p.click("#ws th.ch >> nth=0"); await p.click(`#ws th.ch >> nth=${n - 1}`, { modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 400);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 1300);
}
// A tool from the Data menu, with the graph in front.
async function graphTool(p, kind, item) {
  await p.click('.titlebar .mb[data-menu="data"]'); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: new RegExp("^" + kind) }).last().hover(); await W(p, 400);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: item }).last().click(); await W(p, 800);
}
async function field(p, k, v) { const f = p.locator(`#w-tool [data-pk="${k}"]`).first(); await f.fill(v); await f.press("Enter"); await W(p, 300); }
const putOn = p => read(p, () => [...document.querySelectorAll("#w-tool [data-tldest]")].map(b => b.textContent.trim() + (b.getAttribute("aria-checked") === "true" ? "*" : "")).join("|"));
// The project's columns: the sheet's and the graphs' own copies.
const cols = p => read(p, () => P().cols.filter(c => c.role === "y").map(c => ({ id: c.id, name: c.name, own: c.gown || null, src: c.src || null, steps: (c.pipe || []).length, shown: specName(c) })));
// What a graph draws of each of its curves.
const drawn = (p, gid) => read(p, gid => graphCols(gid).map(c => { const f = finalOf(c); return { id: c.id, name: specName(c), n: f.y.length, max: Math.round(Math.max(...f.y) * 1000) / 1000 }; }), gid);
const front = p => read(p, () => drawGraphIds().find(g => winOpen(winOfGraph(g)) && frontWinId() === winOfGraph(g)) || drawGraphIds()[0] || null);
const toastSays = p => read(p, () => (document.querySelector("#toastMsg") || {}).textContent || "");
const logSays = p => read(p, () => (P().log || []).slice(-1).map(l => l.text)[0] || "");

await page("The report: a clean-up and a transform on a graph, the graph deleted, the column plotted again from the sheet", async p => {
  await importFile(p, "sample.csv", ["Intensity"]);
  await plotLetters(p, 2);
  const g1 = await front(p);
  check("the column plotted: 200 points, the spike's 5000 among them", JSON.stringify((await drawn(p, g1)).map(d => [d.n, d.max])) === "[[200,5000]]", JSON.stringify(await drawn(p, g1)));
  // A clean-up from the Data menu, the graph just plotted in front.
  await graphTool(p, "Clean", /Exclude range/);
  check("the Tool window asks where the step goes, This graph chosen when it was set up on the graph", await putOn(p) === "This graph*|A new graph|The column", await putOn(p));
  await field(p, "x0", "455"); await field(p, "x1", "470");
  await p.click("#tlOk"); await W(p, 900);
  let cs = await cols(p);
  const sheetCol = cs.find(c => !c.own), copy = cs.find(c => c.own);
  check("the column in the sheet keeps no step", sheetCol && sheetCol.steps === 0, JSON.stringify(cs));
  check("the graph draws its own processed copy of it, told apart by its graph's name", copy && copy.own === g1 && copy.src === sheetCol.id && copy.steps === 1 && copy.shown === `Intensity (${await read(p, g => graphName(g), g1)})`, JSON.stringify(cs));
  check("…with the range left out: 184 points", JSON.stringify((await drawn(p, g1)).map(d => d.n)) === "[184]", JSON.stringify(await drawn(p, g1)));
  check("the message says it is on that graph only, the sheet unchanged", /on Graph \d+ only: Intensity in the sheet is unchanged/.test(await toastSays(p)), await toastSays(p));
  check("the worksheet still holds the recorded 5000 at row 60, and the column counts as plotted", await read(p, () => { const c = P().cols.find(q => q.role === "y" && !q.gown); return c.data[59]; }) === 5000 && !(await p.locator("#ws .lab.hoff").count()));
  // A transform on the same graph goes on the same copy.
  await graphTool(p, "Transform", /Normalize/);
  check("the Tool window on the graph's copy offers This graph and A new graph, not the column", await putOn(p) === "This graph*|A new graph", await putOn(p));
  await p.click("#tlOk"); await W(p, 900);
  cs = await cols(p);
  check("the transform joins the copy's processing: one copy, two steps; the sheet's column still none", cs.length === 2 && cs.find(c => c.own).steps === 2 && cs.find(c => !c.own).steps === 0, JSON.stringify(cs));
  check("…and the graph draws it normalised", JSON.stringify((await drawn(p, g1)).map(d => d.max)) === "[1]", JSON.stringify(await drawn(p, g1)));
  // The graph deleted from its ⋯ menu.
  await p.locator(`#w-${g1} [data-gmenu]`).first().click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Delete this graph/ }).last().click(); await W(p, 900);
  cs = await cols(p);
  check("deleting the graph takes the processing done on it: the copy has gone, the sheet's column is as recorded", cs.length === 1 && !cs[0].own && cs[0].steps === 0, JSON.stringify(cs));
  check("…said in the message and the log", /and the processing done on it/.test(await toastSays(p)) && /and the processing done on it \(Intensity, 2 steps\)/.test(await logSays(p)), (await toastSays(p)) + " / " + (await logSays(p)));
  // Plotted again from the sheet: the sheet's values.
  await plotLetters(p, 2);
  const g2 = await front(p);
  check("a graph plotted again from the sheet draws the sheet's values: 200 points, the spike at 5000", JSON.stringify((await drawn(p, g2)).map(d => [d.n, d.max])) === "[[200,5000]]", JSON.stringify(await drawn(p, g2)));
  // Undo: the new plot goes, then the deleted graph comes back with its processing.
  await p.click("#undoBtn"); await W(p, 700); await p.click("#undoBtn"); await W(p, 900);
  cs = await cols(p);
  const back = await read(p, () => P().graphs.map(g => g.cols.length + ":" + g.cols.map(k => { const c = colById(k); return c && c.gown ? "own" : "sheet"; }).join()));
  check("undo brings the graph back with its own processed copy, two steps", JSON.stringify(back) === '["1:own"]' && cs.find(c => c.own) && cs.find(c => c.own).steps === 2, JSON.stringify(back) + JSON.stringify(cs));
  check("the rules of the document hold", JSON.stringify(await read(p, () => projCheck())) === "[]", JSON.stringify(await read(p, () => projCheck())));
});

await page("Two curves processed on a graph together keep their colours; a duplicate's processing is its own; the column on purpose", async p => {
  await importFile(p, "pair.csv", ["A", "B"]);
  await plotLetters(p, 3);
  const g1 = await front(p);
  const colour = name => read(p, name => { const c = graphCols().find(q => q.name === name); const el = c && document.querySelector(`#plot g[data-ser="${c.id}"] path[stroke]`); return el ? el.getAttribute("stroke") : null; }, name);
  const before = [await colour("A"), await colour("B")];
  // Apply to: this graph's two curves, on this graph.
  await p.locator("#plot").click({ position: { x: 30, y: 30 } }).catch(() => {}); await W(p, 200);
  await graphTool(p, "Transform", /Normalize/);
  const all = p.locator('#w-tool [data-tlall="graph"]'); if (await all.count()) { await all.click(); await W(p, 300); }
  check("Apply to: this graph's curves, and Put it on: This graph", /This graph\*/.test(await putOn(p)) && await read(p, () => (document.querySelector('#w-tool [data-tlall="graph"]') || {}).getAttribute && document.querySelector('#w-tool [data-tlall="graph"]').getAttribute("aria-checked")) === "true", await putOn(p));
  await p.click("#tlOk"); await W(p, 900);
  let cs = await cols(p);
  check("both curves became the graph's own copies; A and B in the sheet keep no step", cs.filter(c => c.own === g1).length === 2 && cs.filter(c => !c.own).every(c => c.steps === 0), JSON.stringify(cs));
  const after = [await colour("A"), await colour("B")];
  check("each curve keeps its colour", JSON.stringify(before) === JSON.stringify(after) && before[0] && before[0] !== before[1], JSON.stringify([before, after]));
  // Duplicate: the copy's processing is its own.
  await p.locator(`#w-${g1} [data-gmenu]`).first().click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Duplicate/ }).last().click(); await W(p, 1000);
  const g2 = await front(p);
  cs = await cols(p);
  check("a duplicated graph has its own copies, so a step on one does not change the other", g2 !== g1 && cs.filter(c => c.own === g2).length === 2 && cs.filter(c => c.own === g1).length === 2, JSON.stringify(cs));
  // A step put on the column on purpose: every graph of it shows it.
  await graphTool(p, "Clean", /Exclude range/);
  const tl = p.locator('#w-tool [data-tlall="col"]'); if (await tl.count()) { await tl.click(); await W(p, 300); }
  // On a copy, the column itself is not offered: the step is that graph's.
  check("on a graph's own copy: This graph and A new graph", await putOn(p) === "This graph*|A new graph", await putOn(p));
  await p.click("#tlCancel"); await W(p, 500);
  // The worksheet's own menu: a tool set up there goes on the column.
  await p.click("#ws th.ch >> nth=1"); await W(p, 600);
  await p.click('.titlebar .mb[data-menu="data"]'); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Clean/ }).last().hover(); await W(p, 400);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /Exclude range/ }).last().click(); await W(p, 900);
  check("set up from the worksheet, it goes on the column", /The column\*$/.test(await putOn(p)), await putOn(p));
  await field(p, "x0", "455"); await field(p, "x1", "470");
  await p.click("#tlOk"); await W(p, 900);
  cs = await cols(p);
  check("the step is on A itself", cs.find(c => !c.own && c.name === "A").steps === 1, JSON.stringify(cs));
  check("…and every graph's copy of A, made from its processed data, shows it", JSON.stringify((await drawn(p, g1)).map(d => d.n)) === "[184,200]" && JSON.stringify((await drawn(p, g2)).map(d => d.n)) === "[184,200]", JSON.stringify([await drawn(p, g1), await drawn(p, g2)]));
  // A copy taken off its graph goes: the graph's Curves on it.
  await p.locator(`#w-${g2} [data-gmenu]`).first().click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Curves on it/ }).last().hover(); await W(p, 400);
  const bName = `B (${await read(p, g => graphName(g), g2)})`;
  await p.locator(".menu:visible [role^=menuitem]", { hasText: bName }).last().click(); await W(p, 900);
  cs = await cols(p);
  check("a graph's own copy taken off it goes (B's on the duplicate); the other graph's stays", cs.filter(c => c.own === g2).length === 1 && cs.filter(c => c.own === g1).length === 2, JSON.stringify(cs));
  check("the rules of the document hold", JSON.stringify(await read(p, () => projCheck())) === "[]", JSON.stringify(await read(p, () => projCheck())));
});
await done();
