/* Each graph draws its own curves (the user's report of 08.12: "when running multiple projects, the app gets confused and
   repeats the same plot of a different processed graph, so it simply duplicates a different graph of a different dataset within
   the project"). A person has two samples in one project, each processed on a graph of its own; imports a third file; clicks a
   column in each sheet; opens another project and comes back; exports the graph in front; uses a tool with the graph in front and presses on
   it. Every graph window draws the curves of its own graph and nothing else (it drew the column chosen in the sheet, or the file
   just imported, over its own); the column chosen stays the one worked on until the graph is pressed, which makes the graph's
   curve the one. Usage: node tools/flows/datasets.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { start, read, W, pickFiles, menu } from "./lib.mjs";

const { check, page, done } = await start();
// A band at its own place on a sloping floor, a sample each.
const spec = (c, w) => "Wavenumber,Intensity\n" + Array.from({ length: 200 }, (_, i) => `${400 + i},${(100 + 0.2 * i + 800 * Math.exp(-(((i - c) / w) ** 2)) + 3 * Math.sin(i * 1.3)).toFixed(3)}`).join("\n");
async function importFile(p, name, text) { await pickFiles(p, [[name, text]]); await W(p, 700); if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1200); } }
// The sheet shown: its two columns selected by their letters, then Plot › Line.
async function plotSheet(p) {
  await p.click("#ws th.ch >> nth=0"); await p.click("#ws th.ch >> nth=1", { modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 400); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 1300);
}
// A tool from the Data menu, with the graph in front.
async function graphTool(p, kind, item) {
  await p.click('.titlebar .mb[data-menu="data"]'); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: new RegExp("^" + kind) }).last().hover(); await W(p, 400);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: item }).last().click(); await W(p, 900);
}
// A sheet's tab by its name, then a cell of its Y column (B, row 6).
async function clickSheetY(p, sheet) {
  await p.locator("#wsTabs [role=tab]", { hasText: sheet }).first().click(); await W(p, 600);
  await p.click('#ws td[data-r="5"][data-ci="1"]'); await W(p, 1200);
}
// Every graph window on the desk: its graph's curves, and the curves it draws (live or as a picture).
const desk = p => read(p, () => [...document.querySelectorAll(".win.gwin")].filter(w => winOpen(w.dataset.win)).map(w => {
  const id = w.dataset.win, g = graphOf(id), own = graphCols(id).map(c => c.id).sort(), drawn = [...new Set([...w.querySelectorAll("[data-ser]")].map(e => e.getAttribute("data-ser")))].sort();
  return { name: g ? g.name : id, live: w.classList.contains("haslive"), own, drawn, ok: drawn.length > 0 && JSON.stringify(own) === JSON.stringify(drawn), say: (g ? g.name : id) + ": draws " + drawn.map(d => specName(colById(d) || { name: d })).join(", ") + " (its own: " + own.map(c => specName(colById(c))).join(", ") + ")" }; }));
const allOwn = async (p, what) => { const d = await desk(p); check(what, d.length && d.every(w => w.ok), JSON.stringify(d.filter(w => !w.ok).map(w => w.say))); return d; };
const active = p => read(p, () => { const c = activeYCol(); return c ? { id: c.id, own: c.gown || null, name: specName(c), sheet: sheetName(sheetOf(c)) } : null; });
const status = p => read(p, () => (document.querySelector("#sbSubj") || {}).textContent || "");

await page("Two samples, each processed on its own graph; a file imported, a column chosen in each sheet, another project and back", async p => {
  await importFile(p, "alpha.csv", spec(40, 6));
  await plotSheet(p);
  await graphTool(p, "Transform", /Normalize/); await p.click("#tlOk"); await W(p, 900);
  const gA = (await desk(p))[0];
  check("alpha's graph draws its own processed copy of alpha", gA && gA.own.length === 1 && await read(p, id => !!colById(id).gown, gA.own[0]), JSON.stringify(gA));
  // A second file, on a sheet of its own: the import makes its column the one worked on, and it is on no graph yet.
  await importFile(p, "beta.csv", spec(140, 15));
  const a1 = await active(p);
  check("the file imported is the column worked on, on its own sheet", a1 && a1.sheet === "beta" && !a1.own, JSON.stringify(a1));
  await allOwn(p, "…and alpha's graph draws its own curve alone, not beta's over it (it drew both)");
  await plotSheet(p);
  await graphTool(p, "Transform", /Normalize/); await p.click("#tlOk"); await W(p, 900); await menu(p, "window", "Layout", "Side by side");   // both graphs in sight
  let d = await allOwn(p, "two graphs, each drawing its own processed sample");
  check("…the second graph is in front, the first a picture", d.length === 2 && d.filter(w => w.live).length === 1, JSON.stringify(d.map(w => [w.name, w.live])));
  const gB = d.find(w => w.live);

  // A column of alpha's sheet clicked: the one worked on, while beta's graph stays in front.
  await clickSheetY(p, "Sheet 1");
  const a2 = await active(p);
  check("a cell of alpha's sheet clicked: alpha's column in the sheet is the one worked on", a2 && a2.sheet === "Sheet 1" && !a2.own, JSON.stringify(a2));
  check("…the status bar says so", /Working on Intensity/.test(await status(p)), await status(p));
  d = await allOwn(p, "…beta's graph in front draws beta alone, not alpha's original over it (it repeated the other sample)");
  check("…and beta's graph is still the one in front", d.find(w => w.live).name === gB.name, JSON.stringify(d.map(w => [w.name, w.live])));
  // The graph in front exported: what it draws, not the column chosen in the sheet.
  const dl = p.waitForEvent("download"); await menu(p, "publish", "Graph (.svg)"); const svg = readFileSync(await (await dl).path(), "utf8");
  const ser = [...new Set([...svg.matchAll(/data-ser="([^"]+)"/g)].map(m => m[1]))];
  check("Publish › Graph as SVG: beta's curve alone in the file", ser.length === 1 && ser[0] === gB.own[0], JSON.stringify(ser));
  await clickSheetY(p, "beta");
  await allOwn(p, "a cell of beta's sheet clicked: still each graph its own curve");

  // Another project, and back.
  await menu(p, "file", /^New project/); await W(p, 1200);
  await importFile(p, "gamma.csv", spec(100, 30)); await plotSheet(p);
  await allOwn(p, "another project: its graph draws gamma");
  await p.click("#projMenu"); await W(p, 400); await p.locator(".menu:visible [role^=menuitem]", { hasText: /alpha/ }).first().click(); await W(p, 1500);
  check("back in alpha's project, beta's sheet column still the one worked on", (await active(p) || {}).sheet === "beta", JSON.stringify(await active(p)));
  await allOwn(p, "…and each graph draws its own curve, none the column chosen in the sheet");

  // With the graph brought to the front, the Data menu works on what the graph draws.
  await p.locator(`#tabs .tk[data-tk="${await read(p, () => document.querySelector("section.gwin.haslive").dataset.win)}"]`).click(); await W(p, 400);
  await graphTool(p, "Transform", /Normalize/);
  const pd = await read(p, () => { const c = colById(S.pending && S.pending.col); return c ? { id: c.id, own: c.gown || null } : null; });
  check("a tool from the Data menu with the graph in front is set up on the graph's curve, not the column chosen in the sheet", pd && pd.own && pd.id === (await desk(p)).find(w => w.live).own[0], JSON.stringify(pd));
  await p.click("#tlCancel"); await W(p, 600);
  // A press on the graph makes its curve the one worked on.
  await clickSheetY(p, "Sheet 1");
  const box = await p.locator("#plot").boundingBox(); await p.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.45); await W(p, 800);
  const a3 = await active(p), front = (await desk(p)).find(w => w.live);
  check("a press on the graph in front: its curve is the one worked on", a3 && front && a3.id === front.own[0], JSON.stringify([a3, front && front.own]));
  check("…and the status bar says so", new RegExp("Working on " + a3.name.replace(/[()]/g, "\\$&")).test(await status(p)), await status(p) + " / " + a3.name);
  await allOwn(p, "…each graph still its own curve");
});
await done();
