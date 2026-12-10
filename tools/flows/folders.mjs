/* The same work in two folders (the user's report of 10.12, ux/spec/FOLDER_BUGS.md: "there are problems with having a subfolder
   in the project and doing the same workflow with two subfolders, especially with plotting and transforming the plot with other
   columns"). A person makes Samples › Day 1 and Day 2, imports the same two files into each, plots each day's sample and
   subtracts that day's background on its graph; then works across the days: a step on every column, Average and Line up on a
   graph, the two graphs combined and a step on the combined one, Plot setup from a sheet opened in the Explorer, a reload. Every
   list a step reads from offers this folder's columns first and never a placeholder or the curve's own data; every column means
   this folder's; a graph's own copy is one graph's; the names say the folder.
   Usage: node tools/flows/folders.mjs [kurve.html] */
import { start, read, W, row, menu, ctxItem } from "./lib.mjs";

const { check, page, done } = await start();
// A day's spectrum: bands on a sloping floor, and its background (a broad hump); the second day's a little higher.
const spec = (bands, k, seed) => { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  return "Wavelength (nm),Intensity (counts)\n" + Array.from({ length: 300 }, (_, i) => { const x = 500 + i; let y = k * (200 + 0.5 * i); for (const [c, h, w] of bands) y += h * Math.exp(-(((x - c) / w) ** 2)); return `${x},${(y + 5 * r()).toFixed(3)}`; }).join("\n"); };
const files = d => [["sample.csv", spec([[560, 900, 5], [640, 400, 8]], 1 + d / 10, 7 + d)], ["background.csv", spec([[600, 50, 20]], 1 + d / 10, 99 + d)]]
  .map(([name, t]) => ({ name, mimeType: "text/csv", buffer: Buffer.from(t) }));
const toolOpen = p => read(p, () => winOpen("tool"));
async function graphTool(p, kind, item) {
  await p.click('#gRibbon [data-rmenu="data"]'); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: new RegExp("^" + kind) }).last().hover(); await W(p, 400);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: item }).last().click(); await W(p, 900);
}
// A sheet's row of the Explorer under a folder, by the names shown.
async function sheetRow(p, folder, sheet) {
  const k = await read(p, ([folder, sheet]) => { let inF = false, lvF = 0;
    for (const r of document.querySelectorAll("#xplTree .xr")) { const lv = +(r.getAttribute("aria-level") || 0), nm = (r.querySelector(".xn") || {}).textContent;
      if (nm === folder) { inF = true; lvF = lv; continue; } if (inF && lv <= lvF) inF = false; if (inF && nm === sheet) return [...document.querySelectorAll("#xplTree .xr")].indexOf(r); } return -1; }, [folder, sheet]);
  return p.locator("#xplTree .xr").nth(k);
}
// What the project holds, by the names a person reads.
const state = p => read(p, () => { const t = treeOf(), q = f => { const a = []; while (f) { const o = t.folders.find(x => x.id === f); if (!o) break; a.unshift(o.name); f = o.parent; } return a.join(" › ") || "top"; };
  return { books: bookList().map(b => ({ name: b.name, in: q(t.at["wb:" + b.id] || null), sheets: bookSheets(b.id).map(s => s.name) })),
    graphs: graphIds().map(id => ({ id, name: graphName(id), curves: graphCols(id).map(c => ({ id: c.id, name: specName(c), gown: c.gown || null, src: c.src || null,
      steps: (c.pipe || []).map(s => s.op + (s.p && s.p.ref ? ":" + sheetName(sheetOf(colById(s.p.ref))) : "")) })) })),
    cols: P().cols.filter(c => c.role === "y").map(c => ({ id: c.id, name: specName(c), sheet: sheetName(sheetOf(c)), gown: c.gown || null, src: c.src || null, steps: (c.pipe || []).map(s => s.op) })) }; });
const subj = p => read(p, () => (document.querySelector("#sbSubj") || {}).textContent || "");
const colIn = (st, sheet) => st.cols.find(c => c.sheet === sheet && !c.src);

await page("Samples › Day 1 and Day 2: the same files, the same work, then across the days", async p => {
  // The folders: Samples from the Explorer's button, the days from its menu (FOLDER_BUGS 14: New folder here…).
  await p.locator("#xplTree .xr").first().click(); await W(p, 200);
  await p.click("#xplNew"); await W(p, 300); await p.fill("#fdXf", "Samples"); await p.click("#formOk"); await W(p, 500);
  for (const d of ["Day 1", "Day 2"]) {
    await row(p, "Samples").click({ button: "right" }); await W(p, 300);
    const items = await read(p, () => [...document.querySelectorAll(".menu [role^=menuitem]")].map(e => e.textContent.trim()));
    if (d === "Day 1") check("a folder's menu makes a folder in it (New folder here…)", items.some(t => /^New folder here/.test(t)), items.join(" | "));
    await ctxItem(p, "New folder here"); await W(p, 300); await p.fill("#fdXf", d); await p.click("#formOk"); await W(p, 500);
  }
  // Each day's files, imported into its folder from the folder's menu.
  for (const [folder, d] of [["Day 1", 1], ["Day 2", 2]]) {
    await row(p, folder).click({ button: "right" }); await W(p, 300);
    const fc = p.waitForEvent("filechooser"); await ctxItem(p, "Import files here"); await (await fc).setFiles(files(d)); await W(p, 1200);
    if (await p.locator("#formModal:not([hidden])").count()) { await p.click("#formOk"); await W(p, 1500); }
  }
  let st = await state(p);
  check("no empty workbook left at the top: Book 1 became Day 1's (FOLDER_BUGS 13)", st.books.length === 2 && st.books.every(b => b.in !== "top"), JSON.stringify(st.books));
  check("each day's workbook in its folder with its two sheets, named after the folder where a name is taken (FOLDER_BUGS 9)",
    JSON.stringify(st.books.map(b => [b.name, b.in, b.sheets])) === JSON.stringify([["Day 1", "Samples › Day 1", ["sample", "background"]], ["Day 2", "Samples › Day 2", ["sample (Day 2)", "background (Day 2)"]]]), JSON.stringify(st.books));
  check("two columns of one name are told apart by their folders", ["sample (Day 1)", "sample (Day 2)", "background (Day 1)", "background (Day 2)"].every(n => st.cols.some(c => c.name === n)), JSON.stringify(st.cols.map(c => c.name)));
  check("no placeholder column is left", st.cols.length === 4, JSON.stringify(st.cols.map(c => c.name)));

  // Each day: the sample's sheet opened from the Explorer is what the commands act on (FOLDER_BUGS 6), plotted, and that day's
  // background subtracted on its graph; Subtract starts from the folder's background (FOLDER_BUGS 5).
  for (const [folder, sheet, bg] of [["Day 1", "sample", "background"], ["Day 2", "sample (Day 2)", "background (Day 2)"]]) {
    await (await sheetRow(p, folder, sheet)).click(); await W(p, 900);
    const sb = await subj(p);
    check(`${folder}: the sheet opened in the Explorer is what is worked on`, sb.includes(folder === "Day 1" ? "sample (Day 1)" : "sample (Day 2)"), sb);
    await p.click("#ws th.ch >> nth=0"); await p.click("#ws th.ch >> nth=1", { modifiers: ["Shift"] }); await W(p, 300);
    await p.click("#wsPlotBtn"); await W(p, 400); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 1300);
    await graphTool(p, "Transform", /Subtract or divide/);
    const t = await read(p, () => { const s = document.querySelector('#w-tool select[data-pk="ref"]'), o = s ? s.options[s.selectedIndex] : null;
      return { chosen: o ? o.textContent : null, groups: s ? [...s.querySelectorAll("optgroup")].map(g => g.label) : [], all: s ? [...s.options].map(o => o.textContent) : [],
        notes: [...document.querySelectorAll("#w-tool .note")].map(n => n.textContent) }; });
    const bgName = folder === "Day 1" ? "background (Day 1)" : "background (Day 2)";
    check(`${folder}: Subtract starts from the folder's background, ${bgName}`, t.chosen === bgName, JSON.stringify(t));
    check(`${folder}: the list puts the folder's columns first, no placeholder, no graph's copy`, t.groups[0] === "In Samples › " + folder && !t.all.some(n => /Graph|column Sheet|^column /.test(n)), JSON.stringify(t));
    check(`${folder}: no warning about overlapping points`, !t.notes.some(n => /overlap|fewer than two/.test(n)), JSON.stringify(t.notes));
    await p.click("#tlOk"); await W(p, 1000);
  }
  st = await state(p);
  const g1 = st.graphs.find(g => g.name === "Graph 1"), g2 = st.graphs.find(g => g.name === "Graph 2");
  check("each graph subtracts its own day's background", g1 && g2 && JSON.stringify(g1.curves[0].steps) === JSON.stringify(["ref:background"]) && JSON.stringify(g2.curves[0].steps) === JSON.stringify(["ref:background (Day 2)"]), JSON.stringify(st.graphs));

  // Every column, set up on Day 2's sample in its sheet, is Day 2's: Normalize on the columns (FOLDER_BUGS 1).
  await (await sheetRow(p, "Day 2", "sample (Day 2)")).click(); await W(p, 900);
  await p.click('#ws td[data-r="5"][data-ci="1"]'); await W(p, 800);
  await menu(p, "data", "Transform", "Normalize"); await W(p, 600);
  const every = p.locator('#w-tool [data-tlall="all"]');
  check("Apply to says the folder: Every column in Day 2 (2)", (await every.count()) && /^Every column in Day 2 \(2\)$/.test((await every.textContent()).trim()), (await every.count()) ? await every.textContent() : "none");
  await every.click(); await W(p, 400);
  const dataBtn = p.locator('#w-tool [data-tldest="data"]'); if (await dataBtn.count()) { await dataBtn.click(); await W(p, 300); }
  await p.click("#tlOk"); await W(p, 1200);
  st = await state(p);
  check("the step is on Day 2's two columns", ["sample (Day 2)", "background (Day 2)"].every(s => (colIn(st, s) || { steps: [] }).steps.includes("norm")), JSON.stringify(st.cols));
  check("Day 1's columns and the graphs' own copies have not got it", colIn(st, "sample").steps.length === 0 && colIn(st, "background").steps.length === 0 && st.cols.filter(c => c.gown).every(c => !c.steps.includes("norm")), JSON.stringify(st.cols));
  check("Graph 1 still subtracts Day 1's background", JSON.stringify(st.graphs.find(g => g.name === "Graph 1").curves[0].steps) === JSON.stringify(["ref:background"]), JSON.stringify(st.graphs));
  await p.keyboard.press("Control+z"); await W(p, 900);
  st = await state(p);
  check("one undo takes it off both", !st.cols.some(c => c.steps.includes("norm")), JSON.stringify(st.cols));

  // Average and Line up on Graph 1: nothing of the curve's own data, nothing ticked, the folders as headings (FOLDER_BUGS 3, 4).
  await row(p, "Graph 1").click(); await W(p, 900);
  await graphTool(p, "Transform", /Average with other columns/);
  const av = await read(p, () => { const b = document.querySelector("#w-tool .colpick"); return b ? { heads: [...b.querySelectorAll(".colgrp")].map(e => e.textContent), boxes: [...b.querySelectorAll("label.chk")].map(l => l.textContent.trim() + (l.querySelector("input").checked ? " [x]" : "")) } : null; });
  check("Average ticks nothing", av && av.boxes.length && !av.boxes.some(b => b.endsWith("[x]")), JSON.stringify(av));
  check("Average offers the other columns by folder, not the curve's own data, a placeholder or Graph 2's copy",
    av && JSON.stringify(av.heads) === JSON.stringify(["In Samples › Day 1", "In Samples › Day 2"]) && JSON.stringify(av.boxes) === JSON.stringify(["background (Day 1)", "sample (Day 2)", "background (Day 2)"]), JSON.stringify(av));
  await p.click("#tlCancel"); await W(p, 500);
  await graphTool(p, "Calibrate", /Line up with another column/);
  const lu = await read(p, () => { const s = document.querySelector('#w-tool select[data-pk="col"]'); return s ? { v: s.value, chosen: s.options[s.selectedIndex].textContent, groups: [...s.querySelectorAll("optgroup")].map(g => g.label) } : null; });
  check("Line up chooses nothing of its own, and puts the curve's own data last", lu && lu.v === "" && lu.groups[lu.groups.length - 1] === "Made from the same data", JSON.stringify(lu));
  await p.click("#tlCancel"); await W(p, 500);

  // The days compared: Graph 2 onto Graph 1, Graph 2 staying (FOLDER_BUGS 2): each graph's copy is its own.
  await menu(p, "window", "Graphs", "Combine graphs"); await W(p, 400);
  await p.selectOption("#cgKeep", "keep"); await p.click("#formOk"); await W(p, 1500);
  st = await state(p);
  const G1 = st.graphs.find(g => g.name === "Graph 1"), G2 = st.graphs.find(g => g.name === "Graph 2");
  check("Graph 1 draws both days, each curve its own copy", G1.curves.length === 2 && G1.curves.every(c => c.gown === G1.id), JSON.stringify(G1));
  check("Graph 2 keeps its own copy, still subtracting Day 2's background", G2.curves.length === 1 && G2.curves[0].gown === G2.id && JSON.stringify(G2.curves[0].steps) === JSON.stringify(["ref:background (Day 2)"]), JSON.stringify(G2));
  await row(p, "Graph 1").click(); await W(p, 900);
  await graphTool(p, "Transform", /Normalize/);
  const gb = p.locator('#w-tool [data-tlall="graph"]'); if (await gb.count()) { await gb.click(); await W(p, 400); }
  const gd = p.locator('#w-tool [data-tldest="graph"]'); if (await gd.count()) { await gd.click(); await W(p, 300); }
  await p.click("#tlOk"); await W(p, 1200);
  st = await state(p);
  check("a step on Graph 1's curves is on Graph 1's two curves", st.graphs.find(g => g.name === "Graph 1").curves.every(c => c.steps.includes("norm")), JSON.stringify(st.graphs));
  check("and not on Graph 2", !st.graphs.find(g => g.name === "Graph 2").curves.some(c => c.steps.includes("norm")), JSON.stringify(st.graphs));

  // Plot setup from a sheet opened in the Explorer: that sheet's columns (FOLDER_BUGS 7); the workbook's window names it (10).
  await (await sheetRow(p, "Day 2", "background (Day 2)")).click(); await W(p, 900);
  const sb = await subj(p);
  check("the background's sheet opened is what is worked on", sb.includes("background (Day 2)"), sb);
  const sub = await read(p, () => { const w = wsLiveWin(); const el = document.querySelector(w === "sheet" ? "#wsSub" : "#w-" + w + " .win-h .win-sub"); return el ? el.textContent : null; });
  check("its workbook's window names the sheet shown", sub === "background (Day 2)", sub);
  await menu(p, "plot", "Plot setup");
  const cur = await read(p, () => [...document.querySelectorAll("tr[data-pcur]")].map(r => r.innerText.replace(/\s+/g, " ").trim()));
  check("Plot setup's curve is the sheet's own column against its own X", cur.length === 1 && /background \(Day 2\)/.test(cur[0]) && !/Graph|sample/.test(cur[0]), JSON.stringify(cur));
  // Into a new graph, then the same again into that graph: nothing changes, and it says so (FOLDER_BUGS 8).
  await p.click("#formOk"); await W(p, 1500);
  const before = await read(p, () => ({ log: (P().log || []).length, graphs: graphIds().length }));
  await (await sheetRow(p, "Day 2", "background (Day 2)")).click(); await W(p, 900);
  await menu(p, "plot", "Plot setup");
  const into = await read(p, () => [...document.querySelectorAll("#pdlgInto option")].map(o => [o.value, o.textContent]));
  const g3 = into.find(o => /Graph 3/.test(o[1]));
  if (g3) await p.selectOption("#pdlgInto", g3[0]);
  await p.click("#formOk"); await W(p, 1200);
  const after = await read(p, () => ({ log: (P().log || []).length, graphs: graphIds().length, toast: (document.getElementById("toastMsg") || {}).textContent || (document.getElementById("sbMsg") || {}).textContent || "" }));
  check("plotting a curve into the graph that draws it already changes nothing and says so", !!g3 && after.log === before.log && after.graphs === before.graphs && /already/.test(after.toast), JSON.stringify({ before, after, into }));

  // A reload keeps all of it.
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj, null, { timeout: 20000 }); await W(p, 800);
  const st2 = await state(p);
  check("a reload keeps the workbooks, names and each graph's steps", JSON.stringify(st2.books) === JSON.stringify(st.books) && JSON.stringify(st2.graphs.map(g => g.curves.map(c => c.steps))) === JSON.stringify((await state(p)).graphs.map(g => g.curves.map(c => c.steps))) && st2.graphs.find(g => g.name === "Graph 2").curves[0].steps.join() === "ref:background (Day 2)", JSON.stringify(st2.graphs));
  check("the document's rules hold", (await read(p, () => projCheck())).length === 0, JSON.stringify(await read(p, () => projCheck())));
});

// The second folder's work done once more from the first's graph (FOLDER_BUGS 11): Day 2's graph duplicated, moved to Day 1, its
// curve replaced by Day 1's sample in What it plots…: the graph's processing comes with it, reading Day 1's background.
await page("A graph's processing given to the other folder's sample in What it plots", async p => {
  await p.locator("#xplTree .xr").first().click(); await W(p, 200);
  await p.click("#xplNew"); await W(p, 300); await p.fill("#fdXf", "Samples"); await p.click("#formOk"); await W(p, 500);
  for (const d of ["Day 1", "Day 2"]) { await row(p, "Samples").click({ button: "right" }); await W(p, 300); await ctxItem(p, "New folder here"); await W(p, 300); await p.fill("#fdXf", d); await p.click("#formOk"); await W(p, 500); }
  for (const [folder, d] of [["Day 1", 1], ["Day 2", 2]]) {
    await row(p, folder).click({ button: "right" }); await W(p, 300);
    const fc = p.waitForEvent("filechooser"); await ctxItem(p, "Import files here"); await (await fc).setFiles(files(d)); await W(p, 1200);
    if (await p.locator("#formModal:not([hidden])").count()) { await p.click("#formOk"); await W(p, 1500); }
  }
  await (await sheetRow(p, "Day 2", "sample (Day 2)")).click(); await W(p, 900);
  await p.click("#ws th.ch >> nth=0"); await p.click("#ws th.ch >> nth=1", { modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 400); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 1300);
  await graphTool(p, "Transform", /Subtract or divide/); await p.click("#tlOk"); await W(p, 1000);
  // Duplicated and moved to Day 1 from the Explorer.
  await row(p, "Graph 1").click({ button: "right" }); await W(p, 300); await ctxItem(p, /^Duplicate$/); await W(p, 1200);
  await row(p, "Graph 2").click({ button: "right" }); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Move to/ }).last().hover(); await W(p, 400); await ctxItem(p, "Samples › Day 1"); await W(p, 600);
  await row(p, "Graph 2").click(); await W(p, 900);
  await menu(p, "plot", "What this graph plots");
  const cur0 = await read(p, () => [...document.querySelectorAll("tr[data-pcur]")].map(r => r.innerText.replace(/\s+/g, " ").trim()));
  check("What it plots shows the curve as processed on this graph", cur0.length === 1 && /processed here: reference/.test(cur0[0]), JSON.stringify(cur0));
  const opt = await read(p, () => [...document.querySelectorAll("#psuSheet option")].map(o => [o.value, o.textContent]));
  const sh = opt.find(o => /^sample(?! \(Day 2\))/.test(o[1])); if (sh) { await p.selectOption("#psuSheet", sh[0]); await W(p, 500); }
  const yi = await read(p, () => { const bs = [...document.querySelectorAll('#psuCols input[data-prole="y"]')]; return bs.findIndex(b => !b.disabled && (colById(b.dataset.pcol) || {}).role === "y"); });
  // Day 1's sample ticked: on the list at once, taking this graph's processing of the same file (its row says so, a menu);
  // the old copy taken off by its × (DESKTOP_SPEC D.12: no Replace).
  await p.locator('#psuCols input[data-prole="y"]').nth(Math.max(0, yi)).click({ force: true }); await W(p, 400);
  const proc = await read(p, () => { const s = document.querySelector("#psuCur select[data-cproc]"); return s ? [s.value, s.selectedOptions[0].textContent] : null; });
  check("the sample ticked joins the list, offered this graph's processing of the same file, chosen", !!proc && !!proc[0] && /^as sample/.test(proc[1]), JSON.stringify(proc));
  await p.locator("tr[data-pcur] [data-cdel]").first().click(); await W(p, 500);
  const cur1 = await read(p, () => [...document.querySelectorAll("tr[data-pcur]")].map(r => r.innerText.replace(/\s+/g, " ").trim()));
  check("the old copy taken off by its ×: one curve, the new one, taking the processing", cur1.length === 1 && /sample/.test(cur1[0]) && /takes its processing: reference/.test(cur1[0]), JSON.stringify(cur1));
  await p.click("#formOk"); await W(p, 1500);
  const st = await state(p), g = st.graphs.find(q => q.name === "Graph 2");
  check("the duplicate draws its own copy of Day 1's sample, subtracting Day 1's background", g && g.curves.length === 1 && g.curves[0].gown === g.id && JSON.stringify(g.curves[0].steps) === JSON.stringify(["ref:background"]) && st.cols.find(c => c.id === g.curves[0].src).sheet === "sample", JSON.stringify(st.graphs));
  check("Graph 1 still draws Day 2's, subtracting Day 2's background", JSON.stringify(st.graphs.find(q => q.name === "Graph 1").curves[0].steps) === JSON.stringify(["ref:background (Day 2)"]), JSON.stringify(st.graphs));
  check("the duplicate's old copy has gone", st.cols.filter(c => c.gown).length === 2, JSON.stringify(st.cols));
});

await done();
