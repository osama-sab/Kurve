/* Graph templates (PLOT2_SPEC 7.7), the story. Three loggers' files, one a sheet each, their columns in different orders. The
   first file's graph made as the thesis wants it (lines; the pressure on the right axis; the flow in another colour; the
   temperature as symbols; the journal's saved style; the legend at the top left) and saved as a template from the graph's ⋯
   menu. The second file's columns, in another order, plotted into it from Plot › Templates: the same graph setting by setting,
   each curve found by its name. Two columns only: what is missing said first, Cancel making nothing, then what there is. The
   template made the default for line graphs: the third file's columns plotted as lines take it. Renamed, kept in the browser
   too, deleted and undone; a figure of two graphs saved as a template and four columns plotted into it; a reload. Through the
   interface only; state only read. Usage: node tools/flows/templates.mjs [kurve.html] */
import { start, read, W, row, menu, ctxItem } from "./lib.mjs";

const { page, check, done } = await start();
const N = 40, file = (order, k) => { const col = { Temperature: i => (20 + k + 5 * Math.sin(i / 7)).toFixed(3), Pressure: i => (1000 + 50 * k + 300 * Math.cos(i / 9)).toFixed(2), Flow: i => (0.05 + 0.002 * i + 0.01 * (k + 1) * Math.sin(i / 3)).toFixed(5) };
  return "Time (min)," + order.map(n => n + ({ Temperature: " (°C)", Pressure: " (hPa)", Flow: " (L/s)" })[n]).join(",") + "\n" + Array.from({ length: N }, (_, i) => [i].concat(order.map(n => col[n](i))).join(",")).join("\n"); };
const files = [["sampleA.csv", file(["Temperature", "Pressure", "Flow"], 0)], ["sampleB.csv", file(["Flow", "Temperature", "Pressure"], 1)], ["sampleC.csv", file(["Pressure", "Flow", "Temperature"], 2)]];

async function importOne(p, name, text) {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name, mimeType: "text/csv", buffer: Buffer.from(text) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1000); }
}
// The columns of a sheet by name, in the sheet's order.
const colsOf = (p, sheet) => read(p, s => { const sh = sheetList().find(q => q.name === s); return sh ? sheetCols(sh.id).map(c => ({ id: c.id, name: c.name, role: c.role })) : null; }, sheet);
// A sheet's columns selected by their letters (the worksheet in front with that sheet).
async function selectCols(p, sheet, names) {
  await row(p, sheet).click(); await W(p, 600);
  const cs = await colsOf(p, sheet), idx = names.map(n => cs.findIndex(c => c.name === n)), a = Math.min(...idx), b = Math.max(...idx);
  if (b - a + 1 !== idx.length) throw new Error("not side by side: " + names.join(", "));   // letters selected as a range, as a person drags across them
  await p.locator(`#ws th.ch[data-ch="${a}"]`).click(); if (b > a) await p.locator(`#ws th.ch[data-ch="${b}"]`).click({ modifiers: ["Shift"] }); await W(p, 400);
}
// A curve's place on the screen.
const at = (p, name, i) => read(p, ({ name, i }) => { const c = graphCols(S.gid).find(c => c.name === name), d = finalOf(c), r = document.getElementById("plot").getBoundingClientRect(), g = S.geo;
  const A = { y: (g.yOf && g.yOf[c.id]) || g.Y }; return { x: r.left + g.X(d.x[i]), y: r.top + A.y(d.y[i]) }; }, { name, i });
async function curveMenu(p, name, i, ...path) {
  const q = await at(p, name, i); await p.mouse.click(q.x, q.y, { button: "right" }); await W(p, 300);
  for (let k = 0; k < path.length - 1; k++) { await p.locator(".menu:visible [role^=menuitem]", { hasText: path[k] }).last().hover(); await W(p, 350); }
  if (path.length) await ctxItem(p, path[path.length - 1]);
}
// What a template would keep of a graph: equal for two graphs means the same graph setting by setting, its data apart.
const kept = (p, gid) => read(p, gid => JSON.stringify(tplOfGraph(gid || S.gid)), gid);
const graphsNow = p => read(p, () => (P().graphs || []).map(g => g.id));
const tpls = p => read(p, () => ({ proj: projTemplates().map(t => [t.name, !!t.def, t.kind]), lib: tplLib().map(t => [t.name, !!t.def]), undo: undoStack.length }));

await page("A template made from one graph, three samples plotted into it", async p => {
  for (const [n, t] of files) await importOne(p, n, t);
  if (!(await p.locator("#xplTree").isVisible())) { await p.click("#xplBtn"); await W(p); }
  // Each sample's sheet, found by its file (the first file into a blank project keeps the sheet's name).
  const SN = await read(p, () => { const o = {}; ["sampleA", "sampleB", "sampleC"].forEach(f => { const s = sheetList().find(s => sheetCols(s.id).some(c => c.file === f + ".csv")); o[f] = s ? s.name : null; }); return o; });
  check("three files, a sheet each", Object.values(SN).every(Boolean) && new Set(Object.values(SN)).size === 3, JSON.stringify(SN));

  // Sample A's graph, as the thesis wants it.
  await selectCols(p, SN.sampleA, ["Temperature", "Pressure", "Flow"]);
  await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  const gA = await read(p, () => S.gid);
  await curveMenu(p, "Pressure", 20, "Y axis", "Right");
  await curveMenu(p, "Flow", 30); await p.locator(".menu:visible .mswrow button").nth(4).click(); await W(p, 400);
  await curveMenu(p, "Temperature", 10, "Plot type", /^\s*Symbols\s*$/);
  await menu(p, "figure", "Saved styles", "Journal"); await W(p, 300);
  await menu(p, "figure", "Legend", "Place", "Top left"); await W(p, 300);
  const look = await read(p, gid => { const g = graphOf(gid), pl = g.plot, ids = g.cols; return { right: ((pl.use || {})[ids[1]] || {}).ax, flow: ((pl.series || {})[ids[2]] || {}).color, temp: ((pl.series || {})[ids[0]] || {}).type, frame: pl.frame, legend: pl.legend }; }, gA);
  check("sample A's graph made: pressure on the right, the flow recoloured, the temperature as symbols, the journal's frame, the legend top left", look.right === "r" && !!look.flow && look.temp === "scatter" && look.frame === "l" && look.legend === "tl", JSON.stringify(look));

  // Saved as a template from its ⋯ menu.
  const wid = await read(p, gid => winOfGraph(gid), gA);
  await p.locator(`#w-${wid} [data-gmenu]`).click(); await W(p, 300); await ctxItem(p, "Save as a template");
  await p.fill("#tpN", "Three sensors"); await p.click("#formOk"); await W(p, 600);
  let t = await tpls(p);
  check("⋯ › Save as a template…: \"Three sensors\" kept in the project, one undo step", t.proj.length === 1 && t.proj[0][0] === "Three sensors" && t.proj[0][2] === "line", JSON.stringify(t));
  const u0 = t.undo;

  // Sample B's columns, in another order, into the template.
  await selectCols(p, SN.sampleB, ["Flow", "Temperature", "Pressure"]);
  let g0 = await graphsNow(p);
  await menu(p, "plot", "Templates", "Three sensors"); await W(p, 900);
  let g1 = await graphsNow(p), gB = g1.find(id => !g0.includes(id));
  const kA = await kept(p, gA), kB = await kept(p, gB);
  check("Plot › Templates › Three sensors: a new graph of sample B, the same as sample A's setting by setting, its curves found by name",
    !!gB && kA === kB, gB ? (kA.length + " / " + kB.length + " " + [...kA].findIndex((ch, i) => ch !== kB[i])) : "no graph");
  const names = await read(p, gid => graphCols(gid).map(c => specName(c)), gB);
  check("…its curves sample B's own, in the template's order", names.length === 3 && names.every(n => /sampleB/.test(n)) && /Temperature/.test(names[0]) && /Pressure/.test(names[1]) && /Flow/.test(names[2]), JSON.stringify(names));
  check("…one undo step", (await tpls(p)).undo === u0 + 1, String((await tpls(p)).undo));

  // Two columns only: what is missing said first.
  await selectCols(p, SN.sampleC, ["Pressure", "Flow"]);
  g0 = await graphsNow(p);
  await menu(p, "plot", "Templates", "Three sensors"); await W(p, 500);
  const msg = await read(p, () => (document.getElementById("dlgText") || {}).textContent || "");
  check("two columns into a template of three: the dialog says what is missing before anything is made", /Missing/.test(msg) && /Temperature/.test(msg), msg);
  await p.click("#dlgCancel"); await W(p, 400);
  check("…Cancel: no graph made", (await graphsNow(p)).length === g0.length);
  await menu(p, "plot", "Templates", "Three sensors"); await W(p, 500); await p.click("#dlgOk"); await W(p, 900);
  g1 = await graphsNow(p); const gC2 = g1.find(id => !g0.includes(id));
  check("…Plot what there is: a graph of the two", !!gC2 && (await read(p, gid => graphCols(gid).length, gC2)) === 2);
  await p.keyboard.press("Control+z"); await W(p, 600);

  // The default for line graphs.
  await menu(p, "plot", "Templates", "Rename, copy or delete", "Three sensors", "The default for line graphs"); await W(p, 500);
  t = await tpls(p);
  check("…made the default for line graphs", t.proj[0][1] === true, JSON.stringify(t));
  await selectCols(p, SN.sampleC, ["Pressure", "Flow", "Temperature"]);
  g0 = await graphsNow(p);
  await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  g1 = await graphsNow(p); const gC = g1.find(id => !g0.includes(id));
  const kC = await kept(p, gC);
  check("sample C's columns plotted as lines: the new graph takes the default template, setting by setting", !!gC && kC === kA, gC ? [...kA].findIndex((ch, i) => ch !== kC[i]) : "none");

  // Renamed, kept in the browser too, deleted and undone.
  await menu(p, "figure", "Templates", "Rename, copy or delete", "Three sensors", "Rename"); await W(p, 400);
  await p.fill("#tpR", "Sensors, thesis"); await p.click("#formOk"); await W(p, 500);
  await menu(p, "figure", "Templates", "Rename, copy or delete", "Sensors, thesis", "Keep it in this browser too"); await W(p, 400);
  t = await tpls(p);
  check("renamed in the project, and kept in this browser too (not its default there)", t.proj[0][0] === "Sensors, thesis" && t.lib.length === 1 && t.lib[0][0] === "Sensors, thesis" && t.lib[0][1] === false, JSON.stringify(t));
  await menu(p, "plot", "Templates", "Rename, copy or delete", /Sensors, thesis\s*project/, "Delete"); await W(p, 500);
  t = await tpls(p);
  check("…the project's deleted: the browser's stays", t.proj.length === 0 && t.lib.length === 1, JSON.stringify(t));
  await p.keyboard.press("Control+z"); await W(p, 600);
  check("…Ctrl+Z: back in the project", (await tpls(p)).proj.length === 1);

  // A figure of two graphs of sample A (the temperature alone; the pressure and the flow), saved as a template; sample C into it.
  const plotAs = async (sheet, names, kind) => { await selectCols(p, sheet, names); const b = await graphsNow(p); await p.click("#wsPlotBtn"); await W(p, 300);
    await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + kind.replace(/[+]/g, "\\+") + "\\s*$") }).last().click(); await W(p, 900); return (await graphsNow(p)).find(id => !b.includes(id)); };
  const gT = await plotAs(SN.sampleA, ["Temperature"], "Line + symbols"), gPF = await plotAs(SN.sampleA, ["Pressure", "Flow"], "Line + symbols");
  const wPF = await read(p, gid => winOfGraph(gid), gPF);
  await p.locator(`#w-${wPF} [data-gmenu]`).click(); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Put in a figure" }).last().hover(); await W(p, 350);
  await ctxItem(p, "A new figure, with other graphs"); await W(p, 500);
  await p.check(`#nfG_${gT}`); await p.click("#formOk"); await W(p, 1200);
  const fid = await read(p, ids => { const f = (P().graphs || []).find(g => g.fig && g.fig.cells.some(c => c.gid === ids[0])); return f ? f.id : null; }, [gT]);
  check("a figure of the two graphs", !!fid, String(fid));
  const fw = await read(p, f => winOfGraph(f), fid);
  await p.locator(`#w-${fw} [data-gmenu]`).click(); await W(p, 300); await ctxItem(p, "Save as a template"); await p.fill("#tpN", "Two panels"); await p.click("#formOk"); await W(p, 600);
  t = await read(p, () => projTemplates().map(t => [t.name, t.kind, t.panels.map(P => P.curves.length).join("+")]));
  check("the figure's ⋯ › Save as a template…: a figure of two panels, of 1 and 2 curves", t.some(q => q[0] === "Two panels" && q[1] === "figure" && q[2] === "1+2"), JSON.stringify(t));
  await selectCols(p, SN.sampleC, ["Pressure", "Flow", "Temperature"]);
  g0 = await graphsNow(p);
  await menu(p, "plot", "Templates", "Two panels"); await W(p, 1200);
  const nf = await read(p, before => { const f = (P().graphs || []).find(g => g.fig && !before.includes(g.id)); return f ? { rows: f.fig.rows, cols: f.fig.cols, panels: f.fig.cells.map(c => graphCols(c.gid).map(q => q.name + " " + specName(q))) } : null; }, g0);
  const want = await read(p, () => projTemplates().find(t => t.name === "Two panels").panels.map(P => P.curves.map(q => q.name)));
  check("…sample C plotted into it: a figure laid out as the template's, each panel's curves sample C's of the same names",
    !!nf && JSON.stringify(nf.panels.map(a => a.map(q => q.split(" ")[0]))) === JSON.stringify(want) && nf.panels.every(a => a.every(q => /sampleC/.test(q))), JSON.stringify([nf, want]));
  const nfid = await read(p, before => { const f = (P().graphs || []).find(g => g.fig && !before.includes(g.id)); return f ? f.id : null; }, g0);
  const same = await read(p, ([a, b]) => JSON.stringify(tplOfGraph(a)) === JSON.stringify(tplOfGraph(b)), [fid, nfid]);
  check("…the new figure the same as the first, setting by setting", same);

  // Plot setup's gallery: the templates in a row of their own; one chosen there makes the graph.
  await selectCols(p, SN.sampleB, ["Flow", "Temperature", "Pressure"]);
  await menu(p, "plot", "Plot setup"); await W(p, 600);
  await p.click("#psuKind"); await W(p, 500);
  const row = await read(p, () => ({ sep: [...document.querySelectorAll(".kindpick .pdlg-sep")].map(e => e.textContent), cards: [...document.querySelectorAll(".kindpick [data-ptpl]")].map(b => b.textContent.trim()) }));
  check("Plot setup's Kind gallery has the project's templates and the browser's, each under its heading", row.sep.includes("Templates in this project") && row.sep.includes("Templates in this browser") && row.cards.includes("Sensors, thesis") && row.cards.includes("Two panels"), JSON.stringify(row));
  await p.locator(".kindpick [data-ptpl]", { hasText: "Sensors, thesis" }).first().click(); await W(p, 500);
  const kn = await read(p, () => (document.getElementById("psuKindN") || {}).textContent);
  check("…chosen: the Kind button names it", kn === "Sensors, thesis", kn);
  g0 = await graphsNow(p); await p.click("#formOk"); await W(p, 1000);
  const gS = (await graphsNow(p)).find(id => !g0.includes(id));
  check("…Plot: sample B's graph made from it, the same as sample A's setting by setting", !!gS && (await kept(p, gS)) === kA, String(gS));

  // A reload.
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1200);
  t = await read(p, () => projTemplates().map(t => t.name).sort());
  check("after a reload the project's templates are there", JSON.stringify(t) === JSON.stringify(["Sensors, thesis", "Two panels"]), JSON.stringify(t));
}, { setup: async ctx => { await ctx.addInitScript(() => { try { localStorage.removeItem("kurve.templates"); } catch (e) {} }); } });

await done();
