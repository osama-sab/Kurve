/* Colours of a combined graph, and zooming while panning: the user's reports of 07.12, the story. Four runs of a three-detector
   logger, each a file, each plotted as a graph of its own; the four graphs combined into one graph of twelve curves, which came out
   with the same colours twice over (each column's colour is its place in the table among eight hues): the message says so. The
   graph's Curves › Colour every curve › Distinct gives every curve a look of its own (eight hues, then the same dashed),
   undone with Ctrl+Z; Figure › Colours › A hue for each file gives each run a hue and its detectors line styles; the Format pane says
   how the colours are counted; a reload keeps it. Then the Pan tool held and the wheel turned at once: the zoom is kept by the next
   move, as with the middle button; a zoom box keeps its first corner on the data it was pressed on through a wheel; a polygon's
   corners stay on theirs. Through the interface only; state only read. Usage: node tools/flows/colours.mjs [kurve.html] */
import { start, read, W, menu, ctxItem } from "./lib.mjs";

const { page, check, done } = await start();
const N = 50, run = k => "Time (s),Detector 1 (V),Detector 2 (V),Detector 3 (V)\n" + Array.from({ length: N }, (_, i) =>
  [i, (1 + 0.2 * k + Math.sin(i / 6 + k)).toFixed(4), (2 + 0.2 * k + Math.cos(i / 7 + k)).toFixed(4), (3 + 0.2 * k + 0.5 * Math.sin(i / 4 - k)).toFixed(4)].join(",")).join("\n");

async function importOne(p, name, text) {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name, mimeType: "text/csv", buffer: Buffer.from(text) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1000); }
}
// Each curve as drawn: its name, its line's colour and dash; and the legend's samples.
// In the graph's own order (the curve worked on is drawn last, over the others).
const drawn = p => read(p, () => { const ord = graphCols(S.gid).map(c => c.id); return [...document.querySelectorAll("#plot g[data-ser]")].map(g => { const c = colById(g.dataset.ser), l = g.querySelector("path[stroke]:not([stroke=none])");
  return { id: g.dataset.ser, name: c ? specName(c) : "?", sheet: c ? sheetName(sheetOf(c)) : "", col: l ? String(l.getAttribute("stroke")).toLowerCase() : "", dash: l ? l.getAttribute("stroke-dasharray") || "" : "" }; }).sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id)); });
const legend = p => read(p, () => [...document.querySelectorAll("#plot .legend line, #plot .legend path")].map(e => String(e.getAttribute("stroke")).toLowerCase() + "|" + (e.getAttribute("stroke-dasharray") || "")));
const looks = d => new Set(d.map(q => q.col + "|" + q.dash)).size;
const toastText = p => read(p, () => document.getElementById("toastMsg").textContent);

await page("Four runs combined: twelve curves, each drawn its own way", async p => {
  for (let k = 0; k < 4; k++) await importOne(p, `run${k + 1}.csv`, run(k));
  const sheets = await read(p, () => sheetList().map(s => s.name));
  check("four runs imported, a sheet each", sheets.length === 4 && sheets.slice(1).every((s, i) => s.startsWith("run" + (i + 2))), JSON.stringify(sheets));
  for (let k = 0; k < 4; k++) {
    await p.locator("#wsTabs [role=tab]").nth(k).click(); await W(p, 500);
    await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="3"]').click({ modifiers: ["Shift"] }); await W(p, 300);
    await p.click("#wsPlotBtn"); await W(p, 300);
    await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  }
  check("four graphs, three curves each", (await read(p, () => drawGraphIds().map(id => graphCols(id).length).join())) === "3,3,3,3");

  await menu(p, "window", "Graphs", "Combine graphs…"); await W(p, 400);
  await p.selectOption("#formBody #cgInto", "new"); await W(p, 200);
  await p.click("#formOk"); await W(p, 1000);
  let d = await drawn(p);
  const msg = await toastText(p);
  check("combined into a new graph of twelve curves", d.length === 12 && (await read(p, () => drawGraphIds().length)) === 1, d.length);
  const words = await read(p, () => [...document.querySelectorAll("#plot .legend [data-leg]")].map(e => e.textContent.trim()));
  check("the legend says which run each curve is of, none only numbered (26.12)", words.length === 12 && new Set(words).size === 12 && words.every((t, i) => t.startsWith(d[i].name)) && words.slice(3).every(t => /run[2-4]/.test(t)), JSON.stringify(words));
  check("…as reported: some drawn alike (each column's place in the table, eight hues)", looks(d) < 12, looks(d) + " looks");
  check("…and the message says how many, and where to tell them apart", /of its 12 curves are drawn like another/.test(msg) && /Colour every curve/.test(msg), msg);

  // The graph's Curves button: Colour every curve › Distinct.
  await p.click('#gRibbon [data-rmenu="curves"]'); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Colour every curve" }).last().hover(); await W(p, 400);
  const items = await read(p, () => [...document.querySelectorAll(".menu [role^=menuitem]")].filter(e => e.getClientRects().length).map(e => e.textContent.trim()));
  check("Curves › Colour every curve lists the profiles", ["By column", "Distinct", "Okabe–Ito", "By file", "Viridis", "Greys"].every(w => items.some(t => t.includes(w))), JSON.stringify(items));
  await ctxItem(p, "Distinct"); await W(p, 500);
  d = await drawn(p);
  check("Distinct: twelve curves, twelve looks", looks(d) === 12, looks(d));
  check("…eight hues solid along the graph, then the first four again dashed", new Set(d.slice(0, 8).map(q => q.col)).size === 8 && d.slice(0, 8).every(q => !q.dash) && d.slice(8).every((q, i) => q.dash && q.col === d[i].col), JSON.stringify(d.map(q => q.col + q.dash)));
  const lg = await legend(p);
  check("…the legend's samples drawn the same way", new Set(lg).size === 12, lg.length + " samples, " + new Set(lg).size + " looks");

  await p.locator("#plot").click({ position: { x: 5, y: 5 } }); await p.keyboard.press("Control+z"); await W(p, 600);
  check("Ctrl+Z takes the profile back: drawn alike again", looks(await drawn(p)) < 12);

  await menu(p, "figure", /^\s*Colours/, "By file"); await W(p, 500);
  d = await drawn(p);
  const bySheet = {}; d.forEach(q => (bySheet[q.sheet] = bySheet[q.sheet] || []).push(q));
  const runs = Object.values(bySheet);
  check("Figure › Colours › A hue for each file: four hues, one a run", runs.length === 4 && runs.every(r => new Set(r.map(q => q.col)).size === 1) && new Set(runs.map(r => r[0].col)).size === 4, JSON.stringify(Object.entries(bySheet).map(([k, r]) => k + ":" + r.map(q => q.col + q.dash).join(" "))));
  check("…a run's detectors told apart by line style", runs.every(r => new Set(r.map(q => q.dash)).size === 3) && looks(d) === 12);

  await menu(p, "figure", "Colours", "Colour scheme…"); await W(p, 700);
  check("Figure › Colours › Colour scheme… opens the Format pane on every curve, and it says how they are counted", (await read(p, () => { const s = document.getElementById("pdCb"); return s ? s.value : null; })) === "file");
  await p.reload(); await W(p, 1500); await p.waitForFunction(() => typeof S !== "undefined" && S.proj && S.geo, null, { timeout: 20000 }); await W(p, 600);
  d = await drawn(p);
  check("after a reload: still a hue for each run, twelve looks", looks(d) === 12 && new Set(d.map(q => q.col)).size === 4, looks(d));
});

// The view's X and Y ranges, and where the plot area is on the page.
const view = p => read(p, () => { const g = S.geo, r = document.getElementById("figure").getBoundingClientRect(); return { x0: g.v.x0, x1: g.v.x1, y0: g.v.y0, y1: g.v.y1, L: r.left + g.L, T: r.top + g.T, pw: g.pw, mh: g.mh }; });
const dataAt = (v, x, y) => ({ x: v.x0 + (x - v.L) / v.pw * (v.x1 - v.x0), y: v.y1 - (y - v.T) / v.mh * (v.y1 - v.y0) });
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
// Within a pixel and a half on the screen, in the data's terms.
const px = (v, a, b, k) => Math.abs(a - b) <= 1.5 * (k === "y" ? (v.y1 - v.y0) / v.mh : (v.x1 - v.x0) / v.pw);

await page("Panning and zooming out at once", async p => {
  await importOne(p, "run1.csv", run(0));
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.click("#wsPlotBtn"); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  await p.click('#modeSeg button[data-mode="pan"]'); await W(p, 200);
  let v = await view(p); const cx = v.L + v.pw / 2, cy = v.T + v.mh / 2;
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 40, cy, { steps: 4 }); await W(p, 100);
  const a = await view(p);
  await p.mouse.wheel(0, 120); await W(p, 200);
  const b = await view(p), grab = dataAt(b, cx + 40, cy);
  check("the Pan tool held and the wheel turned: zoomed out about the pointer", b.x1 - b.x0 > (a.x1 - a.x0) * 1.1, [a.x1 - a.x0, b.x1 - b.x0]);
  await p.mouse.move(cx + 80, cy + 20, { steps: 4 }); await W(p, 100);
  const c = await view(p);
  check("…the next move keeps the zoom (it jumped back to the view the press began with)", near(c.x1 - c.x0, b.x1 - b.x0, 1e-9) && near(c.y1 - c.y0, b.y1 - b.y0, 1e-9), [b.x1 - b.x0, c.x1 - c.x0]);
  const g2 = dataAt(c, cx + 80, cy + 20);
  check("…and the point under the pointer when the wheel turned stays under it", px(c, g2.x, grab.x) && px(c, g2.y, grab.y, "y"), JSON.stringify([grab, g2]));
  await p.mouse.wheel(0, 120); await W(p, 200); const d1 = await view(p);
  await p.mouse.move(cx + 60, cy + 30, { steps: 3 }); await p.mouse.up(); await W(p, 300);
  const e = await view(p);
  check("…twice, and let go: the view the wheel and the pan made", near(e.x1 - e.x0, d1.x1 - d1.x0, 1e-9) && e.x1 - e.x0 > (b.x1 - b.x0) * 1.1, [d1.x1 - d1.x0, e.x1 - e.x0]);

  // The middle button pans in any tool.
  await p.click('#modeSeg button[data-mode="zoom"]'); await W(p, 200); v = await view(p);
  await p.mouse.move(cx, cy); await p.mouse.down({ button: "middle" }); await p.mouse.move(cx - 30, cy, { steps: 3 });
  await p.mouse.wheel(0, -120); await W(p, 200); const m1 = await view(p);
  await p.mouse.move(cx - 60, cy, { steps: 3 }); const m2 = await view(p); await p.mouse.up({ button: "middle" }); await W(p, 200);
  check("the middle button held and the wheel turned in: the zoom kept by the next move", m1.x1 - m1.x0 < (v.x1 - v.x0) * 0.95 && near(m2.x1 - m2.x0, m1.x1 - m1.x0, 1e-9), [v.x1 - v.x0, m1.x1 - m1.x0, m2.x1 - m2.x0]);

  // A zoom box: its first corner stays on the data it was pressed on.
  v = await view(p); const p0 = dataAt(v, cx - 120, cy - 70);
  await p.mouse.move(cx - 120, cy - 70); await p.mouse.down(); await p.mouse.move(cx + 60, cy + 50, { steps: 5 });
  await p.mouse.wheel(0, 120); await W(p, 200); const z1 = await view(p);
  const box = await read(p, () => { const z = document.getElementById("zrect"), r = document.getElementById("figure").getBoundingClientRect(); return { left: r.left + parseFloat(z.style.left), top: r.top + parseFloat(z.style.top), shown: z.style.display }; });
  const corner = dataAt(z1, box.left, box.top);
  check("a zoom box held through the wheel: its corner on the point pressed, drawn again", box.shown === "block" && px(z1, corner.x, p0.x) && px(z1, corner.y, p0.y, "y"), JSON.stringify([p0, corner]));
  const rel = dataAt(z1, cx + 70, cy + 60);
  await p.mouse.move(cx + 70, cy + 60, { steps: 2 }); await p.mouse.up(); await W(p, 400);
  const z2 = await view(p);
  check("…let go: the view from the point pressed to the point let go", px(z1, z2.x0, Math.min(p0.x, rel.x)) && px(z1, z2.x1, Math.max(p0.x, rel.x)), JSON.stringify([z2.x0, z2.x1, p0.x, rel.x]));

  // A polygon's corners stay on theirs while the wheel turns between clicks.
  await p.click("#resetView"); await W(p, 300);
  await p.click('#modeSeg button[data-mode="shape"]'); await W(p, 300); await ctxItem(p, "Polygon"); await W(p, 200);
  v = await view(p); const q1 = [cx - 100, cy - 40], q2 = [cx + 90, cy - 50], d1a = dataAt(v, ...q1), d2a = dataAt(v, ...q2);
  await p.mouse.click(...q1); await W(p, 650); await p.mouse.click(...q2); await W(p, 650);
  await p.mouse.wheel(0, 120); await W(p, 300); const v2 = await view(p), q3 = [cx, cy + 60], d3a = dataAt(v2, ...q3);
  await p.mouse.click(...q3); await W(p, 650); await p.keyboard.press("Enter"); await W(p, 500);
  const pts = await read(p, () => { const a = (P().annos || []).filter(q => q.t === "poly").pop(); return a ? a.pts : null; });
  check("a polygon drawn with a wheel between its clicks: each corner where it was clicked", pts && pts.length === 3 && [d1a, d2a, d3a].every((q, i) => px(v2, pts[i][0], q.x) && px(v2, pts[i][1], q.y, "y")), JSON.stringify([pts, [d1a, d2a, d3a]]));
});

await done();
