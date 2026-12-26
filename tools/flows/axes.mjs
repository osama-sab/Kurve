/* More Y axes (PLOT2_SPEC 7.6), the story. A logger's file of a temperature, a pressure, a flow and a signal against time,
   imported and plotted as lines on one graph. Each quantity put on an axis of its own from its curve's right-click: the
   pressure on the right, the flow on a third axis, the signal on a fourth. The fourth moved to the right and made logarithmic
   from its numbers' right-click, both undone with Ctrl+Z; the third's range typed in the Format pane, opened by a double click
   on its numbers; the flow put back on the left in Graph contents… and undone; the graph exported as SVG; a reload. Through
   the interface only; state only read. Usage: node tools/flows/axes.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { start, read, W, menu, ctxItem } from "./lib.mjs";

const { page, check, done } = await start();
const N = 60, rows = Array.from({ length: N }, (_, i) => [i, +(20 + 5 * Math.sin(i / 8)).toFixed(3), +(1000 + 300 * Math.cos(i / 10)).toFixed(2),
  +(0.002 * i + 0.01 * Math.sin(i / 5)).toFixed(5), +(50 * Math.exp(-i / 20)).toFixed(4)]);
const csv = "Time (min),Temperature (°C),Pressure (hPa),Flow (L/s),Signal (mV)\n" + rows.map(r => r.join(",")).join("\n");

// Where a column's point i is on the screen, on the axis its curve is drawn against.
const at = (p, name, i) => read(p, ({ name, i }) => { const c = yCols().find(c => c.name === name), d = finalOf(c), r = document.getElementById("plot").getBoundingClientRect(), g = S.geo;
  const A = { y: (g.yOf && g.yOf[c.id]) || g.Y }; return { x: r.left + g.X(d.x[i]), y: r.top + A.y(d.y[i]) }; }, { name, i });
const st = p => read(p, () => { const g = graphOf(S.gid), u = (g && g.plot && g.plot.use) || {}, ax = {};
  yCols().forEach(c => { ax[c.name] = (u[c.id] && u[c.id].ax) || "left"; });
  return { ax, axes: (S.geo.yAxes || []).map(e => [e.k, e.side, e.log, e.y0, e.y1]), leg: [...document.querySelectorAll("#plot .legend text")].map(e => e.textContent), v: [S.geo.v.y0, S.geo.v.y1], undo: undoStack.length }; });
// How far each point of a column's curve is from its line as drawn, in pixels, through the curve's own axis.
const off = (p, name) => read(p, name => { const c = yCols().find(c => c.name === name), d = finalOf(c), g = S.geo, A = { y: (g.yOf && g.yOf[c.id]) || g.Y };
  const path = document.querySelector(`#plot g[data-ser="${c.id}"] path`), V = [...(path.getAttribute("d") || "").matchAll(/[ML]([-\d.]+),([-\d.]+)/g)].map(m => [+m[1], +m[2]]);
  let worst = 0; d.x.forEach((x, i) => { const qx = g.X(x), qy = A.y(d.y[i]); let m = Infinity; for (const v of V) m = Math.min(m, Math.hypot(v[0] - qx, v[1] - qy)); worst = Math.max(worst, m); });
  return worst; }, name);
async function rightClick(p, name, i, ...path) {
  const q = await at(p, name, i); await p.mouse.click(q.x, q.y, { button: "right" }); await W(p, 300);
  for (let k = 0; k < path.length - 1; k++) { await p.locator(".menu:visible [role^=menuitem]", { hasText: path[k] }).last().hover(); await W(p, 350); }
  await ctxItem(p, path[path.length - 1]); await W(p, 300);
}
async function axisMenu(p, k, ...path) {
  await p.locator(`#plot rect[data-axis="${k}"]`).click({ button: "right" }); await W(p, 300);
  for (let i = 0; i < path.length - 1; i++) { await p.locator(".menu:visible [role^=menuitem]", { hasText: path[i] }).last().hover(); await W(p, 350); }
  await ctxItem(p, path[path.length - 1]); await W(p, 300);
}

await page("Four quantities, four Y axes", async (p, ctx) => {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn");
  await (await fc).setFiles([{ name: "logger.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 900); }
  const cols = await read(p, () => sheetCols(curSheet()).filter(c => hasVals(c)).map(c => c.name + ":" + c.role));
  check("the logger's file in the worksheet: Time an X, four Y columns", cols.join() === "Time:x,Temperature:y,Pressure:y,Flow:y,Signal:y", JSON.stringify(cols));

  // The four Ys selected by their letters, plotted as lines.
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="4"]').click({ modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  let s = await st(p);
  check("B to E plotted as lines: one graph, every curve on the left axis", s.leg.length === 4 && Object.values(s.ax).every(a => a === "left") && !s.axes.length, JSON.stringify(s));

  // The pressure on the right, from its curve's right-click.
  await rightClick(p, "Pressure", 30, "Y axis", "Right");
  s = await st(p);
  check("Pressure's right-click, Y axis › Right: on the right axis, the legend says so", s.ax.Pressure === "r" && s.leg.includes("Pressure (right)"), JSON.stringify(s));
  // The flow, at the bottom of what is left, on a third axis.
  await rightClick(p, "Flow", 10, "Y axis", "Third");
  await rightClick(p, "Signal", 40, "Y axis", "Fourth");
  s = await st(p);
  check("Flow on a third axis and Signal on a fourth, each from its own right-click", s.ax.Flow === "y3" && s.ax.Signal === "y4" && s.ax.Temperature === "left", JSON.stringify(s.ax));
  check("…the third on the right, the fourth on the left, the legend naming each", s.axes.map(e => e[0] + e[1]).join() === "y3r,y4l" &&
    s.leg.join() === "Temperature (left),Pressure (right),Flow (axis 3),Signal (axis 4)", JSON.stringify([s.axes, s.leg]));
  check("…the left axis fitted to the temperature alone", s.v[0] > 10 && s.v[1] < 30, JSON.stringify(s.v));
  const o = { Temperature: await off(p, "Temperature"), Pressure: await off(p, "Pressure"), Flow: await off(p, "Flow"), Signal: await off(p, "Signal") };
  check("every curve drawn against its own axis (each point within 0.1 px of its line)", Object.values(o).every(v => v <= 0.1), JSON.stringify(o));
  const u0 = s.undo;

  // Choosing is not a change: a click on the pressure curve (on the right axis) makes it the subject and moves nothing.
  const before = JSON.stringify([s.ax, s.axes, s.leg]);
  let q = await at(p, "Pressure", 45); await p.mouse.click(q.x, q.y); await W(p, 600);
  s = await st(p);
  const bar = await read(p, () => (document.getElementById("sbSubj") || {}).textContent || "");
  check("a click on the pressure curve, on the right axis: it is the subject, and every curve stays on its axis, the legend in its order", /Pressure/.test(bar) && JSON.stringify([s.ax, s.axes, s.leg]) === before && s.undo === u0, JSON.stringify([bar, s, before]));
  check("…the pressure, now the active curve, drawn against the right axis still", (await off(p, "Pressure")) <= 0.1, String(await off(p, "Pressure")));
  // The Mask tool on it: a rectangle round its points 25 to 35 masks those, read through the right axis.
  const ps = []; for (let i = 25; i <= 35; i++) ps.push(await at(p, "Pressure", i));
  const yTop = Math.min(...ps.map(q => q.y)) - 10, yBot = Math.max(...ps.map(q => q.y)) + 10;
  await p.click('button[data-mode="mask"]'); await W(p, 200);
  await p.mouse.move(ps[0].x - 3, yTop); await p.mouse.down(); await p.mouse.move(ps[10].x + 3, yBot, { steps: 6 }); await p.mouse.up(); await W(p, 600);
  const mk = await read(p, () => (yCols().find(c => c.name === "Pressure").mask || []).slice().sort((a, b) => a - b));
  check("the Mask tool's rectangle round the pressure's points 25 to 35 masks those eleven (its own axis's Y)", mk.length === 11 && mk[0] === 25 && mk[10] === 35, JSON.stringify(mk));
  await p.keyboard.press("Control+z"); await W(p, 400); await p.click('button[data-mode="zoom"]'); await W(p, 200);
  check("…undone", (await read(p, () => (yCols().find(c => c.name === "Pressure").mask || []).length)) === 0);
  q = await at(p, "Temperature", 30); await p.mouse.click(q.x, q.y); await W(p, 500);

  // The fourth axis's numbers: Side › On the right, then Logarithmic; two Ctrl+Z.
  await axisMenu(p, "y4", "Side", "On the right");
  s = await st(p);
  check("the fourth axis's right-click, Side › On the right: beyond the third", s.axes.map(e => e[0] + e[1]).join() === "y3r,y4r", JSON.stringify(s.axes));
  await axisMenu(p, "y4", "Logarithmic");
  s = await st(p);
  check("…Logarithmic: the signal's decay on a log axis of its own, drawn against it", s.axes[1][2] === true && (await off(p, "Signal")) <= 0.1, JSON.stringify(s.axes));
  await p.keyboard.press("Control+z"); await W(p, 300); await p.keyboard.press("Control+z"); await W(p, 400);
  s = await st(p);
  check("two Ctrl+Z: the fourth back on the left, linear", s.axes.map(e => e[0] + e[1] + e[2]).join() === "y3rfalse,y4lfalse" && s.undo === u0, JSON.stringify([s.axes, s.undo, u0]));

  // The third axis's numbers double-clicked: its page of the Format pane; a range typed.
  await p.locator('#plot rect[data-axis="y3"]').dblclick(); await W(p, 600);
  const head = await read(p, () => (document.getElementById("pdHead") || {}).textContent);
  check("a double click on the third axis's numbers opens its page of the Format pane", head === "Third Y axis", head);
  await p.fill("#pdy3a", "-0.05"); await p.press("#pdy3a", "Tab"); await p.fill("#pdy3b", "0.15"); await p.press("#pdy3b", "Tab"); await W(p, 900);
  s = await st(p);
  const e3 = s.axes.find(e => e[0] === "y3");
  check("-0.05 to 0.15 typed: the third axis spans it and the flow is drawn against it", e3 && e3[3] === -0.05 && e3[4] === 0.15 && (await off(p, "Flow")) <= 0.1, JSON.stringify(e3));
  await p.locator("#plot").click({ position: { x: 5, y: 5 } }); await W(p, 300);
  await p.keyboard.press("Control+z"); await W(p, 500);
  s = await st(p);
  check("…Ctrl+Z: the range the flow's own again, one step", s.axes.find(e => e[0] === "y3")[3] !== -0.05, JSON.stringify(s.axes));

  // Graph contents…: the flow back on the left, then undone.
  await menu(p, "plot", "Graph contents"); await W(p, 500);
  const fid = await read(p, () => yCols().find(c => c.name === "Flow").id);
  await p.click(`tr[data-pcur="${fid}"]`); await W(p, 200);
  const opts = await p.locator(`select[data-cax="${fid}"] option`).allTextContents();
  check("Graph contents… lists the axes: Left, Right, Third, Fourth", opts.join() === "Left,Right,Third,Fourth", JSON.stringify(opts));
  await p.selectOption(`select[data-cax="${fid}"]`, ""); await W(p, 200); await p.click("#formOk"); await W(p, 700);
  s = await st(p);
  check("…Flow put on the left there: no third axis now, one undo step", s.ax.Flow === "left" && s.axes.map(e => e[0]).join() === "y4" && s.undo === u0 + 1, JSON.stringify([s.ax, s.axes, s.undo]));
  await p.keyboard.press("Control+z"); await W(p, 500);
  check("…Ctrl+Z: on the third axis again", (await st(p)).ax.Flow === "y3");

  // Exported as SVG.
  const dl = p.waitForEvent("download"); await menu(p, "publish", "Graph (.svg)"); const f = await (await dl).path(); const svg = readFileSync(f, "utf8");
  check("Publish › Graph as SVG: both further axes in the file, with their titles", (svg.match(/data-yaxis=/g) || []).length === 2 && /Flow/.test(svg) && /Signal/.test(svg), String((svg.match(/data-yaxis=/g) || []).length));

  // A reload.
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1200);
  s = await st(p);
  check("after a reload: four axes as they were", s.ax.Flow === "y3" && s.ax.Signal === "y4" && s.ax.Pressure === "r" && s.axes.map(e => e[0] + e[1]).join() === "y3r,y4l", JSON.stringify([s.ax, s.axes]));
});

await page("At 390 px the four axes leave the plot its room", async p => {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name: "logger.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 900); }
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="4"]').click({ modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
  await rightClick(p, "Pressure", 30, "Y axis", "Right"); await rightClick(p, "Flow", 10, "Y axis", "Third"); await rightClick(p, "Signal", 40, "Y axis", "Fourth");
  await p.setViewportSize({ width: 390, height: 800 }); await W(p, 900);
  const r = await read(p, () => { const svg = document.getElementById("plot"), b = svg.getBoundingClientRect(); return { pw: S.geo.pw, axes: (S.geo.yAxes || []).length,
    out: [...svg.querySelectorAll("[data-yaxis] text")].filter(t => { const q = t.getBoundingClientRect(); return q.width && (q.left < b.left - 1 || q.right > b.right + 1); }).length }; });
  check("at 390 px: four axes drawn, the plot keeps 100 px or more, no number off the graph", r.axes === 2 && r.pw >= 100 && r.out === 0, JSON.stringify(r));
}, { vw: { width: 1300, height: 900 } });

await page("A waterfall keeps its order whichever trace is clicked", async p => {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name: "logger.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 900); }
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="2"]').click({ modifiers: ["Shift"] }); await W(p, 300);
  await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Layout" }).last().hover(); await W(p, 350); await ctxItem(p, /^\s*Waterfall\s*$/); await W(p, 800);
  // Each trace's lift: where its first point is drawn, less where the left axis puts its value.
  const lifts = () => read(p, () => { const g = S.geo, out = {}; yCols().forEach(c => { const path = document.querySelector(`#plot g[data-ser="${c.id}"] path`); if (!path) return;
    const m = (path.getAttribute("d") || "").match(new RegExp("^M([-\\d.]+),([-\\d.]+)")); const d = finalOf(c); out[c.name] = m ? +(g.Y(d.y[0]) - +m[2]).toFixed(0) : null; }); return out; });
  const l0 = await lifts();
  check("Temperature and Pressure as a waterfall: the first at the bottom, the second lifted", l0.Temperature === 0 && l0.Pressure > 20, JSON.stringify(l0));
  const q = await at(p, "Pressure", 20); await p.mouse.click(q.x, q.y + 0); await W(p, 600);
  const l1 = await lifts(), act = await read(p, () => specName(activeYCol()));
  check("…a click on the upper trace makes it the subject and leaves it where it was", /Pressure/.test(act) && JSON.stringify(l1) === JSON.stringify(l0), JSON.stringify([act, l0, l1]));
});

await done();
