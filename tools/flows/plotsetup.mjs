/* Plot setup as a person uses it (DESKTOP_SPEC D.11 and D.12, the user's reports of 10.12). A new plot started from
   nothing, whatever is highlighted; a graph's setup sent to a new graph instead; the curves as a list the grid decides:
   a column's Y ticked is a curve at once, unticked it goes; each curve one row (a grip, its sample, its name, what it is
   plotted against, a ×), the one selected opening its range, axis and group in its own row. Every step through the
   interface; state only read. Usage: node tools/flows/plotsetup.mjs [kurve.html] */
import { join } from "node:path";
import { start, read, W, row, menu, FIX, openProjectFile, pickFiles } from "./lib.mjs";

const { page, check, done } = await start();
// Every graph with the names of its curves, and how many there are.
const graphsNow = p => read(p, () => drawGraphIds().map(id => graphName(id) + ": " + graphCols(id).map(c => specName(c)).join(", ")));
// The dialog's curve rows: each one's name, and whether it is the one selected.
const rows = p => read(p, () => [...document.querySelectorAll("#psuCur tr[data-pcur]")].map(r => (r.querySelector(".psu-cn") || {}).textContent + (r.getAttribute("aria-selected") === "true" ? " *" : "")));
const drawn = p => read(p, () => document.querySelectorAll("#pdlgSk g[data-ser]").length);
const undoBtn = async p => { await p.click("#undoBtn"); await W(p, 900); };

await page("A new plot, whatever is highlighted; a graph's setup on a new graph instead (D.11)", async p => {
  await openProjectFile(p, join(FIX, "lived-in.kurve"));
  if (!(await p.locator("#xplTree").isVisible())) { await p.click("#xplBtn"); await W(p); }
  await row(p, "A_01").click(); await W(p, 500);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await W(p, 700);
  const before = await graphsNow(p);
  await menu(p, "plot", "New plot");
  let r = await read(p, () => ({ rows: document.querySelectorAll("#psuCur tr[data-pcur]").length, ticked: document.querySelectorAll("#psuCols input:checked").length, into: (document.getElementById("pdlgInto") || {}).value,
    kind: document.getElementById("psuKindN").textContent, empty: document.getElementById("psuCur").textContent, head: document.getElementById("psuCurH").textContent, ok: document.getElementById("formOk").disabled }));
  check("Plot › New plot… with A_01's Intensity highlighted: no curves, nothing ticked, into a new graph, Plot waiting", r.rows === 0 && r.ticked === 0 && r.into === "" && r.kind === "Line" && /Tick a column's Y to add a curve/.test(r.empty) && r.head === "Curves" && r.ok, JSON.stringify(r));
  // Two columns of other sheets: B_01's and B_02's Intensity, from Every sheet.
  await p.selectOption("#psuSheet", "all"); await W(p, 400);
  const ids = await read(p, () => P().cols.filter(c => c.role === "y" && /^B_0[12]$/.test(sheetName(sheetOf(c)))).map(c => c.id));
  for (const id of ids) { await p.check(`#psuCols [data-prole="y"][data-pcol="${id}"]`); await W(p, 300); }
  r = { rows: await rows(p), drawn: await drawn(p), head: await read(p, () => document.getElementById("psuCurH").textContent) };
  check("B_01's and B_02's Intensity ticked: two curves at once, named by their sheets, both in the preview", JSON.stringify(r.rows) === JSON.stringify(["Intensity (B_01)", "Intensity (B_02) *"]) && r.drawn === 2 && r.head === "Curves (2)", JSON.stringify(r));
  await p.click("#formOk"); await W(p, 1200);
  const after = await graphsNow(p);
  const made = after.filter(g => !before.includes(g));
  check("Plot: a new graph of those two alone; every graph there before unchanged", made.length === 1 && /: Intensity \(B_01\), Intensity \(B_02\)$/.test(made[0]) && before.every(g => after.includes(g)), JSON.stringify({ before, after }));
  await undoBtn(p);
  check("one undo takes back the new graph alone", JSON.stringify(await graphsNow(p)) === JSON.stringify(before), JSON.stringify(await graphsNow(p)));

  // What it plots… on Graph 1, its setup sent to a new graph: Graph 1 left as it was.
  await row(p, "Graph 1").click(); await W(p, 900);
  await menu(p, "plot", "What this graph plots");
  r = await read(p, () => ({ title: document.getElementById("formTitle").textContent, btn: !!document.getElementById("psuToNew"), into: !!document.getElementById("pdlgInto") }));
  check("What it plots… on Graph 1: on Graph 1, with Make a new graph instead", r.title === "What Graph 1 plots" && r.btn && !r.into, JSON.stringify(r));
  await p.selectOption("#psuSheet", "all"); await W(p, 400);
  const a2 = await read(p, () => P().cols.find(c => c.role === "y" && sheetName(sheetOf(c)) === "A_02").id);
  await p.check(`#psuCols [data-prole="y"][data-pcol="${a2}"]`); await W(p, 300);
  await p.click("#psuToNew"); await W(p, 500);
  r = await read(p, () => ({ title: document.getElementById("formTitle").textContent, into: (document.getElementById("pdlgInto") || {}).value, ok: document.getElementById("formOk").textContent, n: document.querySelectorAll("#psuCur tr[data-pcur]").length }));
  check("Make a new graph instead: Plot setup into a new graph, the same two curves, Plot", r.title === "Plot setup" && r.into === "" && r.ok === "Plot" && r.n === 2, JSON.stringify(r));
  const g1 = before.find(g => g.startsWith("Graph 1:"));
  await p.click("#formOk"); await W(p, 1200);
  const after2 = await graphsNow(p), made2 = after2.filter(g => !before.includes(g));
  check("…a new graph of Graph 1's curve and A_02's; Graph 1 as it was", made2.length === 1 && /: Intensity \(A_01\), Intensity \(A_02\)$/.test(made2[0]) && after2.includes(g1), JSON.stringify({ g1, after2 }));
  await undoBtn(p);
  check("…and one undo takes back the new graph alone", JSON.stringify(await graphsNow(p)) === JSON.stringify(before), JSON.stringify(await graphsNow(p)));

  // New plot inside the dialog: whatever it was opened on, emptied in one click.
  await row(p, "A_01").click(); await W(p, 500);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await W(p, 700);
  await menu(p, "plot", "Plot setup");
  const r0 = await rows(p);
  await p.click("#psuNew"); await W(p, 400);
  r = await read(p, () => ({ rows: document.querySelectorAll("#psuCur tr[data-pcur]").length, ticked: document.querySelectorAll("#psuCols input:checked").length, into: (document.getElementById("pdlgInto") || {}).value }));
  check("Plot setup on the highlighted column, then New plot: nothing left", r0.length === 1 && /Intensity \(A_01\)/.test(r0[0]) && r.rows === 0 && r.ticked === 0 && r.into === "", JSON.stringify([r0, r]));
  await p.click("#formCancel"); await W(p, 300);
  check("Cancel makes nothing", JSON.stringify(await graphsNow(p)) === JSON.stringify(before));
});

await page("The curves as a list that reads: the grid decides, one row a curve (D.12)", async p => {
  const csv = "Time (s),Small,Large,Third\n" + Array.from({ length: 40 }, (_, i) => `${i * 0.5},${Math.sin(i / 5).toFixed(4)},${(3 + Math.cos(i / 7)).toFixed(4)},${(0.5 * Math.sin(i / 3)).toFixed(4)}`).join("\n");
  await pickFiles(p, [["run.csv", csv]]);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1000); }
  const id = await read(p, () => Object.fromEntries(P().cols.filter(c => /^(Small|Large|Third)$/.test(c.name)).map(c => [c.name, c.id])));
  await menu(p, "plot", "New plot");
  // Two Ys ticked: both on the list and in the preview; one unticked.
  await p.check(`#psuCols [data-prole="y"][data-pcol="${id.Small}"]`); await W(p, 250);
  await p.check(`#psuCols [data-prole="y"][data-pcol="${id.Large}"]`); await W(p, 350);
  let r = { rows: await rows(p), drawn: await drawn(p) };
  check("Small and Large ticked: both on the list, both in the preview", JSON.stringify(r.rows) === JSON.stringify(["Small", "Large *"]) && r.drawn === 2, JSON.stringify(r));
  await p.uncheck(`#psuCols [data-prole="y"][data-pcol="${id.Large}"]`); await W(p, 350);
  r = { rows: await rows(p), drawn: await drawn(p) };
  check("Large unticked: off the list and out of the preview", JSON.stringify(r.rows) === JSON.stringify(["Small *"]) && r.drawn === 1, JSON.stringify(r));
  // Each row as the legend reads it: grip, sample, name, against, ×; the name said once.
  await p.check(`#psuCols [data-prole="y"][data-pcol="${id.Third}"]`); await W(p, 250);
  await p.check(`#psuCols [data-prole="y"][data-pcol="${id.Large}"]`); await W(p, 350);
  r = await read(p, () => [...document.querySelectorAll("#psuCur tr[data-pcur]")].map(t => ({ grip: !!t.querySelector("[data-cgrip]"), samp: !!t.querySelector("[data-csym] svg path"), x: !!t.querySelector("[data-cdel]"),
    against: (t.querySelector("select[data-cx]") || {}).selectedOptions ? t.querySelector("select[data-cx]").selectedOptions[0].textContent : "", names: t.textContent.split(t.querySelector(".psu-cn").textContent).length - 1 })));
  check("three rows, each with its grip, its sample, against Time and its ×, its name said once", r.length === 3 && r.every(q => q.grip && q.samp && q.x && q.against === "Time" && q.names === 1), JSON.stringify(r));
  r = await read(p, () => { const a = document.getElementById("psuCols").getBoundingClientRect(), b = document.getElementById("psuCurH").getBoundingClientRect(); return Math.round(b.top - a.bottom); });
  check("no gap between the grid and the curves' heading", r >= 0 && r <= 24, r);
  // Large dragged by its grip above Small.
  const g = await p.locator(`#psuCur [data-cgrip="${id.Large}"]`).boundingBox(), s0 = await p.locator(`#psuCur tr[data-pcur="${id.Small}"]`).boundingBox();
  await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.mouse.move(g.x + g.width / 2, s0.y + 3, { steps: 10 }); await p.mouse.up(); await W(p, 400);
  check("Large dragged by its grip above Small", JSON.stringify((await rows(p)).map(q => q.replace(" *", ""))) === JSON.stringify(["Large", "Small", "Third"]), JSON.stringify(await rows(p)));
  // Alt+↓ on Large's row moves it back below Small; Alt+↑ puts it first again.
  await p.focus(`#psuCur tr[data-pcur="${id.Large}"]`); await p.keyboard.press("Alt+ArrowDown"); await W(p, 250);
  const k1 = (await rows(p)).map(q => q.replace(" *", ""));
  await p.focus(`#psuCur tr[data-pcur="${id.Large}"]`); await p.keyboard.press("Alt+ArrowUp"); await W(p, 250);
  check("Alt+↓ and Alt+↑ move a row by the keys", JSON.stringify(k1) === JSON.stringify(["Small", "Large", "Third"]) && (await rows(p))[0].startsWith("Large"), JSON.stringify([k1, await rows(p)]));
  // Small taken off by its ×: the grid unticks it.
  await p.click(`#psuCur [data-cdel="${id.Small}"]`); await W(p, 350);
  r = { rows: (await rows(p)).map(q => q.replace(" *", "")), ticked: await read(p, i => !!document.querySelector(`#psuCols [data-prole="y"][data-pcol="${i}"]:checked`), id.Small), head: await read(p, () => document.getElementById("psuCurH").textContent) };
  check("× on Small: off the list, unticked in the grid, Curves (2)", JSON.stringify(r.rows) === JSON.stringify(["Large", "Third"]) && !r.ticked && r.head === "Curves (2)", JSON.stringify(r));
  // The last one given a range in its own row.
  await p.locator(`#psuCur tr[data-pcur="${id.Third}"] .psu-cn`).click(); await W(p, 300);
  await p.selectOption(`#psuCur tr[data-pcur="${id.Third}"] select[data-crng]`, "row"); await W(p, 300);
  await p.fill(`#psuCur tr[data-pcur="${id.Third}"] input[data-cra]`, "5"); await p.press(`#psuCur tr[data-pcur="${id.Third}"] input[data-cra]`, "Enter"); await W(p, 200);
  await p.fill(`#psuCur tr[data-pcur="${id.Third}"] input[data-crb]`, "20"); await p.press(`#psuCur tr[data-pcur="${id.Third}"] input[data-crb]`, "Enter"); await W(p, 300);
  r = await read(p, i => { const t = document.querySelector(`#psuCur tr[data-pcur="${i}"]`); return { sel: t.getAttribute("aria-selected"), inRow: !!t.querySelector("select[data-crng]") && !!t.querySelector("select[data-cax]") && !!t.querySelector("select[data-cgrp]"), others: document.querySelectorAll("#psuCur select[data-crng]").length, open: !document.getElementById("formModal").hidden }; }, id.Third);
  check("Third selected: its range, axis and group open inside its own row, the dialog still open", r.sel === "true" && r.inRow && r.others === 1 && r.open, JSON.stringify(r));
  await p.click("#formOk"); await W(p, 1200);
  r = await read(p, i => { const g = P().graphs[P().graphs.length - 1], u = ((g.plot || {}).use || {})[i] || {}; return { cols: g.cols.map(k => specName(colById(k))), rng: u.rng || null }; }, id.Third);
  check("Plot: a graph of Large and Third, Third drawing rows 5 to 20", JSON.stringify(r.cols) === JSON.stringify(["Large", "Third"]) && r.rng && r.rng.by === "row" && r.rng.a === 5 && r.rng.b === 20, JSON.stringify(r));
  // What it plots… on that graph: the same rows.
  await menu(p, "plot", "What this graph plots");
  r = { rows: (await rows(p)).map(q => q.replace(" *", "")), title: await read(p, () => document.getElementById("formTitle").textContent) };
  await p.locator(`#psuCur tr[data-pcur="${id.Third}"] .psu-cn`).click(); await W(p, 300);
  const rg = await read(p, i => { const t = document.querySelector(`#psuCur tr[data-pcur="${i}"]`); return [t.querySelector("select[data-crng]").value, t.querySelector("input[data-cra]").value, t.querySelector("input[data-crb]").value]; }, id.Third);
  check("What it plots… on the graph made: the same rows, Third's range in its row", /^What Graph \d+ plots$/.test(r.title) && JSON.stringify(r.rows) === JSON.stringify(["Large", "Third"]) && rg.join() === "row,5,20", JSON.stringify([r, rg]));
  await p.click("#formCancel"); await W(p, 300);
});

await done();
