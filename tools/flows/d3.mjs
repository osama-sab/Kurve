/* 3D graphs (PLOT2_SPEC 7.8, D3_SPEC 7.8a), the story. A confocal scan (qudi's file of the NV sample) imported into last
   week's project and drawn as a 3D surface from its matrix window's Plot button. The surface turned by dragging and by the
   arrow keys, each turn one step to undo, a double-click back to the first view; drawn with a mesh and its contour lines on
   the floor, in perspective, from the graph's right-click; Z's range typed in the box's dialog and the azimuth in the
   Format pane; the readout under the pointer; exported as SVG and PDF; F1's article; a reload; at 390 px. Through the
   interface only; state only read. Usage: node tools/flows/d3.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, menu, ctxItem, row, openProjectFile, FIX, here } from "./lib.mjs";

const { page, check, done } = await start();
const NV = join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat");

// What the graph in front is and draws: its 3D settings as saved, what was drawn, the numbers along each axis.
const st = p => read(p, () => { const g = graphOf(S.gid), d = (g && g.plot && g.plot.d3) || {}, G = S.geo && S.geo.d3, cv = document.querySelector("#plot [data-d3cv] canvas");
  let ink = 0; if (cv && cv.width) { const im = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < im.length; i += 4 * 7) if (im[i] > 0) ink++; }
  const t = k => [...document.querySelectorAll(`#plot [data-d3num^="${k}:"]`)].map(e => +e.getAttribute("data-d3num").slice(2));
  return { lay: g && g.plot && g.plot.layout, mat: !!(g && g.plot && g.plot.mat), d, az: G && G.dv.az, el: G && G.dv.el, persp: G && G.dv.persp, surf: G && G.dv.surf, proj: G && G.dv.proj,
    cells: G && G.sc && G.sc.cells ? G.sc.cells.n : 0, vmax: G && G.sc && G.sc.cells ? Math.max(...Array.from(G.sc.cells.val)) : null, floor: !!(G && G.sc && G.sc.floor), ink, x: t("x"), y: t("y"), z: t("z"), undo: undoStack.length,
    ax: g && g.plot && g.plot.ax ? g.plot.ax.z : null, bar: !!document.querySelector("#plot [data-d3bar]") }; });
// The middle of the box on the screen.
const mid = p => read(p, () => { const r = document.getElementById("plot").getBoundingClientRect(), F = S.geo.d3.F; return { x: r.left + F.cx, y: r.top + F.cy }; });
async function graphMenu(p, ...path) {
  const q = await mid(p); await p.mouse.click(q.x, q.y + 40, { button: "right" }); await W(p, 300);
  for (let k = 0; k < path.length - 1; k++) { await p.locator(".menu:visible [role^=menuitem]", { hasText: path[k] }).last().hover(); await W(p, 350); }
  await ctxItem(p, path[path.length - 1]); await W(p, 400);
}

await page("A confocal scan as a 3D surface", async (p, ctx) => {
  await openProjectFile(p, join(FIX, "lived-in.kurve"));
  const graphs0 = await read(p, () => P().graphs.length);
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn");
  await (await fc).setFiles([{ name: "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", mimeType: "text/plain", buffer: readFileSync(NV) }]); await W(p, 1200);
  const books = await read(p, () => matBooks().map(b => b.sheets[0].nx + "x" + b.sheets[0].ny));
  check("the scan imported into last week's project as a matrix of 64 × 64", books.includes("64x64"), JSON.stringify(books));

  // The matrix window's Plot button › 3D surface.
  await p.locator(".toolbar [data-mxplot]").first().click(); await W(p, 300);
  await ctxItem(p, "3D surface"); await W(p, 1000);
  let s = await st(p);
  check("Plot › 3D surface: a new graph of the matrix, laid out in 3D, at the first view", s.lay === "3d" && s.mat && s.az === -60 && s.el === 30 && (await read(p, () => P().graphs.length)) === graphs0 + 1, JSON.stringify(s));
  check("…the surface drawn (its 63 × 63 cells, ink on the screen), three axes numbered, a colour bar", s.cells >= 63 * 63 && s.ink > 500 && s.x.length >= 2 && s.y.length >= 2 && s.z.length >= 2 && s.bar, JSON.stringify(s));
  check("…X and Y numbered in the scan's positions (µm), Z in counts per second", Math.min(...s.x) >= 11 && Math.max(...s.x) <= 21 && Math.max(...s.z) >= 30000, JSON.stringify([s.x, s.y, s.z]));

  // The readout under the pointer.
  let q = await mid(p); await p.mouse.move(q.x, q.y + 30); await W(p, 300);
  const ro = await p.locator("#readout").textContent();
  check("the status bar names the cell under the pointer: x, y, the value, the row and column", /^x [\d.]+ µm\s+y [-\d.]+ µm\s+Dev1Ctr0 [\d.]+ c\/s\s+\(row \d+, column \d+\)$/.test(ro.trim()), ro);

  // Turned by dragging: the angles follow the pointer and are kept when it is let go, one step to undo.
  const u0 = s.undo; q = await mid(p);
  await p.mouse.move(q.x, q.y); await p.mouse.down();
  for (let i = 1; i <= 12; i++) { await p.mouse.move(q.x + i * 10, q.y - i * 3); await W(p, 20); }
  await p.mouse.up(); await W(p, 400);
  s = await st(p);
  check("a drag to the right and up turns it: the azimuth falls, the elevation falls, kept on the graph, one step to undo", s.d.az < -60 && s.d.el < 30 && s.az === s.d.az && s.undo === u0 + 1, JSON.stringify([s.d, s.undo, u0]));
  await p.keyboard.press("Control+z"); await W(p, 400); s = await st(p);
  check("Ctrl+Z: the first view again", s.az === -60 && s.el === 30, JSON.stringify([s.az, s.el]));
  await p.keyboard.press("Control+y"); await W(p, 400); s = await st(p);
  check("Ctrl+Y: turned again", s.az < -60 && s.el < 30, JSON.stringify([s.az, s.el]));

  // The arrow keys: 5° a press as a drag would turn it, three presses one step to undo; a double-click back to the first view.
  const a0 = s.az, e0 = s.el, u1 = s.undo;
  for (let i = 0; i < 3; i++) { await p.keyboard.press("ArrowLeft"); await W(p, 120); }
  await p.keyboard.press("ArrowDown"); await W(p, 300); s = await st(p);
  check("three presses of ← and one of ↓: the azimuth 15° more, the elevation 5° more, one step to undo", Math.abs(s.az - (a0 + 15)) < 1e-6 && Math.abs(s.el - (e0 + 5)) < 1e-6 && s.undo === u1 + 1, JSON.stringify([a0, e0, s.az, s.el, u1, s.undo]));
  q = await mid(p); await p.mouse.dblclick(q.x, q.y); await W(p, 400); s = await st(p);
  check("a double-click: back to the first view", s.az === -60 && s.el === 30, JSON.stringify([s.az, s.el]));

  // Its look from the right-click: a mesh over the colours, the contour lines on the floor, perspective.
  await graphMenu(p, "3D", "Surface", "Coloured, with a mesh");
  await graphMenu(p, "3D", "On the floor", "The contour lines");
  s = await st(p);
  check("3D › Surface › Coloured, with a mesh, and On the floor › The contour lines: kept, the floor drawn", s.surf === "mapmesh" && s.proj === "lines" && s.floor && s.d.surf === "mapmesh", JSON.stringify(s.d));
  check("…the floor half the values' height below them, so the lines under the surface show (Z numbered below 0)", Math.min(...s.z) < 0, JSON.stringify(s.z));
  await graphMenu(p, "3D", "Perspective"); s = await st(p);
  check("3D › Perspective: on", s.persp === true && s.d.persp === true, JSON.stringify(s.d));
  await p.keyboard.press("Control+z"); await W(p, 400); s = await st(p);
  check("…undone", s.persp === false, JSON.stringify(s.d));

  // Z's range typed in the box's dialog: what is past it is left out.
  const c0 = s.vmax;
  await graphMenu(p, "3D", "Proportions and ranges…");
  await p.fill("#d3za", "0"); await p.fill("#d3zb", "30000"); await W(p, 200);
  await p.click("#formOk"); await W(p, 500); s = await st(p);
  check("Proportions and ranges…, Z from 0 to 30 000: kept, numbered no higher, the cells past it left out", s.ax && s.ax.min === 0 && s.ax.max === 30000 && Math.max(...s.z) <= 30000 && s.vmax <= 30000 && c0 > 30000, JSON.stringify([s.ax, s.z, s.vmax, c0]));
  await p.keyboard.press("Control+z"); await W(p, 400);

  // The azimuth typed in the Format pane's Layout page.
  await graphMenu(p, "Format graph…"); await W(p, 400);
  await p.locator('#pdBody [data-pdpart="graph"]').click(); await W(p, 150); await p.locator('#pdBody [data-pdpage="layout"]').click(); await W(p, 400);
  await p.fill("#pdD3az", "30"); await p.keyboard.press("Tab"); await W(p, 900); s = await st(p);
  check("the Format pane's Layout page: an azimuth of 30° typed, the graph turned there", s.az === 30 && s.d.az === 30, JSON.stringify(s.d));

  // Exported as SVG and PDF: the surface as polygons back to front, the box and numbers as lines and letters.
  let dl = p.waitForEvent("download"); await menu(p, "publish", "Graph (.svg)"); const svg = readFileSync(await (await dl).path(), "utf8");
  const polys = (svg.match(/<g data-d3surf="1">([\s\S]*?)<\/g>/) || [, ""])[1].match(/<path /g) || [];
  check("Publish › Graph as SVG: the surface as polygons (63 × 63 or more), the floor's lines, the numbers as text", polys.length >= 3969 && /data-d3floor/.test(svg) && /data-d3num="z:/.test(svg), polys.length);
  dl = p.waitForEvent("download"); await menu(p, "publish", "Graph (.pdf)"); const pdf = readFileSync(await (await dl).path());
  check("Publish › Graph as PDF: a PDF", pdf.slice(0, 5).toString() === "%PDF-" && pdf.length > 20000, pdf.length);

  // F1 on the graph: its article.
  q = await mid(p); await p.mouse.click(q.x, q.y); await W(p, 200); await p.keyboard.press("F1"); await W(p, 600);
  const help = await read(p, () => (document.querySelector("#w-help .doc h1") || {}).textContent || "");
  check("F1 on the graph opens the article on 3D graphs", /3D graphs/.test(help), help);

  // A reload: as it was.
  const before = await st(p);
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1500);
  await read(p, () => 0);
  const gid = await read(p, () => P().graphs.filter(g => g.plot && g.plot.layout === "3d").map(g => g.id)[0]);
  await p.locator(`#w-${gid}`).click({ position: { x: 60, y: 10 } }).catch(() => {}); await W(p, 800);
  s = await st(p);
  check("after a reload: the 3D graph as it was, drawn", s.lay === "3d" && s.az === before.az && s.surf === "mapmesh" && s.proj === "lines" && s.ink > 500, JSON.stringify([s.az, s.surf, s.proj, s.ink]));
}, { vw: { width: 1440, height: 900 }, timeout: 240000 });

/* 7.8b: a sample's three columns as points in 3D, a surface through them, and a series of spectra as a waterfall. */
const PROF = (() => { let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let t = "x (mm),y (mm),Height (µm)\n";
  for (let i = 0; i < 160; i++) { const x = 4 * rnd() - 2, y = 4 * rnd() - 2; t += `${x.toFixed(4)},${y.toFixed(4)},${(3 * Math.exp(-(x * x + y * y) / 2) + 0.2 * x).toFixed(4)}\n`; } return t; })();
const TEMPS = [20, 60, 100, 180, 300];
const COOL = "Wavenumber (cm-1)," + TEMPS.map(t => t + " K").join(",") + "\n" + Array.from({ length: 200 }, (_, i) => { const x = 400 + 2 * i;
  return [x].concat(TEMPS.map(t => (100 * Math.exp(-((x - 600 + t / 10) ** 2) / (300 + t)) + 5).toFixed(3))).join(","); }).join("\n");
async function importOne(p, name, text) {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name, mimeType: "text/csv", buffer: Buffer.from(text) }]); await W(p, 900);
  if (await p.locator("#impModal:not([hidden])").count()) { await p.click("#impGo"); await W(p, 1000); }
}
// A sheet's columns by name; some of them selected by their letters (the sheet opened from the Explorer).
const colsOf = (p, re) => read(p, re => { const sh = sheetList().find(q => new RegExp(re).test(q.name)); return sh ? { name: sh.name, cols: sheetCols(sh.id).map(c => ({ id: c.id, name: c.name, role: c.role })) } : null; }, re);
async function selectCols(p, re, names) {
  const sh = await colsOf(p, re); await row(p, sh.name).click(); await W(p, 600);
  const idx = names.map(n => sh.cols.findIndex(c => c.name === n)), a = Math.min(...idx), b = Math.max(...idx);
  await p.locator(`#ws th.ch[data-ch="${a}"]`).click(); if (b > a) await p.locator(`#ws th.ch[data-ch="${b}"]`).click({ modifiers: ["Shift"] }); await W(p, 400);
  return sh.cols;
}
// What the 3D graph in front draws of its curves.
const cur3 = p => read(p, () => { const g = graphOf(S.gid), G = S.geo && S.geo.d3, it = G && G.sc ? G.sc.items || [] : [], k = t => it.filter(i => i.k === t);
  return { lay: g && g.plot && g.plot.layout, ser: g && g.plot && g.plot.series, d: (g && g.plot && g.plot.d3) || {}, sym: k("sym").length, seg: k("seg").length, poly: k("poly").length, trace: k("trace").length,
    fill: k("trace").filter(i => i.base).length, cols: new Set(k("sym").map(i => i.col)).size, autos: G && G.autos, bar: !!document.querySelector("#plot [data-d3bar]"),
    leg: [...document.querySelectorAll("#plot [data-legd3]")].map(e => e.textContent), y: [...document.querySelectorAll('#plot [data-d3num^="y:"]')].map(e => e.textContent), undo: undoStack.length }; });
// A place on the plot away from every point and trace, where a right-click gives the graph's own menu.
const blank = p => read(p, () => { const r = document.getElementById("plot").getBoundingClientRect(), it = S.geo.d3.sc.items || [], pts = [];
  it.forEach(i => { if (i.k === "sym") pts.push([i.x, i.y]); if (i.k === "trace") i.px.forEach((x, j) => pts.push([x, i.py[j]])); if (i.k === "poly") pts.push([i.P[0], i.P[1]]); });
  let best = null, bd = -1; for (let x = 30; x < r.width - 30; x += 25) for (let y = 40; y < r.height - 30; y += 25) { let d = Infinity; pts.forEach(q => { d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); }); if (d > bd) { bd = d; best = [x, y]; } }
  return { x: r.left + best[0], y: r.top + best[1] }; });
async function menu3(p, ...path) {
  const q = await blank(p); await p.mouse.click(q.x, q.y, { button: "right" }); await W(p, 300);
  for (let k = 0; k < path.length - 1; k++) { await p.locator(".menu:visible [role^=menuitem]", { hasText: path[k] }).last().hover(); await W(p, 350); }
  await ctxItem(p, path[path.length - 1]); await W(p, 400);
}
async function setup(p, kind, z) { await menu(p, "plot", "Plot setup"); await W(p, 500); await p.click("#psuKind"); await W(p, 300); await p.click(`.kindpick [data-pk="${kind}"]`); await W(p, 300);
  const need = await read(p, () => ({ note: (document.getElementById("psuNeed") || {}).textContent || "", ok: document.getElementById("formOk").disabled, head: [...document.querySelectorAll("#psuCols th.psu-rh")].map(t => t.textContent).join() }));
  if (z) { need.had = await p.isChecked(`#psuCols [data-prole="z"][data-pcol="${z}"]`); await p.check(`#psuCols [data-prole="z"][data-pcol="${z}"]`); await W(p, 150);
    await W(p, 250); }
  await p.click("#formOk"); await W(p, 1000); return need; }

await page("Points and traces in depth", async p => {
  await openProjectFile(p, join(FIX, "lived-in.kurve"));
  await importOne(p, "profile.csv", PROF);
  let cs = await selectCols(p, "^profile", ["y"]); const Y = cs.find(c => c.name === "y"), H = cs.find(c => /Height/.test(c.name));
  check("a profilometer's 160 points imported: x as X, y and the height as columns beside it", !!Y && !!H && cs.find(c => c.name === "x").role === "x", JSON.stringify(cs));

  // Plot setup › 3D points: Z needed, marked, the graph made.
  const need = await setup(p, "scatter3", H.id);
  check("Plot setup's 3D points: its roles X, Y, Z, waiting with a note until a column is ticked as Z", need.head === "X,Y,Z" && /tick one as Z/.test(need.note) && need.ok, JSON.stringify(need));
  let s = await cur3(p);
  check("…OK: a 3D graph of the 160 points, the height its Z, the axes titled by the columns", s.lay === "3d" && s.sym === 160 && s.ser[Y.id].zcol === H.id && /Height/.test(s.autos.z) && /^x/.test(s.autos.x) && /^y/.test(s.autos.y), JSON.stringify(s).slice(0, 400));

  // The readout on the frontmost point.
  const pt = await read(p, () => { const r = document.getElementById("plot").getBoundingClientRect(), sc = S.geo.d3.sc; for (let k = sc.order.length - 1; k >= 0; k--) { const i = sc.order[k]; if (i >= sc.nc && sc.items[i - sc.nc].k === "sym") { const it = sc.items[i - sc.nc]; return { x: r.left + it.x, y: r.top + it.y, row: it.q.i + 1 }; } } return null; });
  await p.mouse.move(pt.x, pt.y); await W(p, 300);
  let ro = (await p.locator("#readout").textContent()).trim();
  check("the status bar reads the point under the pointer: x, y, the height in their units, its row", /^y\s+x [-\d.]+ mm\s+y [-\d.]+ mm\s+Height [-\d.]+ µm\s+\(row \d+\)$/.test(ro) && ro.endsWith(`(row ${pt.row})`), ro);

  // Coloured by Z, with drop lines, from the right-click.
  await menu3(p, "3D", "Colour by Z"); s = await cur3(p);
  check("3D › Colour by Z: the points in the colour map's colours, a colour bar", s.d.zcolor === true && s.cols > 20 && s.bar, JSON.stringify([s.d, s.cols, s.bar]));
  await menu3(p, "3D", "Drop lines"); s = await cur3(p);
  check("3D › Drop lines: a line from each point to the floor", s.d.drop === true && s.seg === 160, JSON.stringify([s.d, s.seg]));
  const u0 = s.undo; await p.keyboard.press("Control+z"); await W(p, 400); s = await cur3(p);
  check("…undone, one step", s.seg === 0 && s.undo === u0 - 1, JSON.stringify([s.seg, s.undo, u0]));

  // The same points as a surface through them.
  await selectCols(p, "^profile", ["y"]);
  const n2 = await setup(p, "surf3", H.id); s = await cur3(p);
  check("Plot setup again on the sheet: it remembers the height as Z", n2.had === true, JSON.stringify(n2));
  check("Plot setup's 3D surface: the points joined in triangles (Delaunay's) coloured by height, a colour bar", s.lay === "3d" && s.poly > 250 && s.bar && s.ser[Y.id].type === "tmap", JSON.stringify([s.poly, s.bar, s.ser[Y.id]]));
  const dl = p.waitForEvent("download"); await menu(p, "publish", "Graph (.svg)"); const svg = readFileSync(await (await dl).path(), "utf8");
  const n = ((svg.match(/<g data-d3surf="1">([\s\S]*?)<\/g>/) || [, ""])[1].match(/<path /g) || []).length;
  check("Publish › Graph as SVG: every triangle a polygon", n >= s.poly, n + " of " + s.poly);

  // The same from Plot's menu: the two columns selected, Plot the selected columns › 3D points.
  await selectCols(p, "^profile", ["y", H.name]);
  const g1 = await read(p, () => P().graphs.length); await menu(p, "plot", "Plot selected", "3D points"); s = await cur3(p);
  check("Plot › Plot the selected columns › 3D points, with y and the height selected: a new 3D graph, the height y's Z", (await read(p, () => P().graphs.length)) === g1 + 1 && s.lay === "3d" && s.sym === 160 && s.ser[Y.id].zcol === H.id, JSON.stringify([s.lay, s.sym]));

  // A series of spectra as a waterfall, then at the series variable, filled to the floor.
  await importOne(p, "cooling.csv", COOL);
  await selectCols(p, "^cooling", TEMPS.map(t => t + " K"));
  await setup(p, "wfall3"); s = await cur3(p);
  check("Plot setup's 3D waterfall: each spectrum a trace in its row, Y named by the columns (as many as its edge has room for), a legend", s.lay === "3d" && s.trace === 5 && s.y.length >= 3 && s.y.every((t, i) => TEMPS.map(t => t + " K").indexOf(t) > (i ? TEMPS.map(t => t + " K").indexOf(s.y[i - 1]) : -1)) && s.leg.length === 5, JSON.stringify([s.trace, s.y, s.leg]));
  await menu3(p, "3D", "Up the side", "at real spacing");
  await menu3(p, "3D", "Up the side", "The series variable", "A number in their names"); s = await cur3(p);
  const yv = await read(p, () => [...document.querySelectorAll('#plot [data-d3num^="y:"]')].map(e => +e.getAttribute("data-d3num").slice(2)));
  check("3D › Up the side: the series variable, a number in their names: the traces at 20 to 300 K, Y numbered so", Math.min(...yv) >= 0 && Math.max(...yv) >= 250 && /name/.test(s.autos.y), JSON.stringify([yv, s.autos.y]));
  await menu3(p, "3D", "Filled to the floor"); s = await cur3(p);
  check("3D › Filled to the floor: each trace a curtain down to the floor", s.fill === 5 && s.d.fill === true, JSON.stringify([s.fill, s.d]));
  const tp = await read(p, () => { const r = document.getElementById("plot").getBoundingClientRect(), sc = S.geo.d3.sc; for (let k = sc.order.length - 1; k >= 0; k--) { const i = sc.order[k]; if (i >= sc.nc && sc.items[i - sc.nc].k === "trace") { const it = sc.items[i - sc.nc]; return { x: r.left + it.px[60], y: r.top + it.py[60] }; } } return null; });
  await p.mouse.move(tp.x, tp.y); await W(p, 300); ro = (await p.locator("#readout").textContent()).trim();
  check("the status bar reads a trace's point: its column, the wavenumber, the value", /^\d+ K\s+Wavenumber [\d.]+ cm/.test(ro) && /\(row \d+\)$/.test(ro), ro);

  // A reload: the three 3D graphs as they were.
  const before = await read(p, () => P().graphs.filter(g => g.plot && g.plot.layout === "3d").map(g => g.id));
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1500);
  await p.locator(`#w-${before[before.length - 1]}`).click({ position: { x: 60, y: 10 } }).catch(() => {}); await W(p, 800); s = await cur3(p);
  const after = await read(p, () => P().graphs.filter(g => g.plot && g.plot.layout === "3d").map(g => g.id));
  check("after a reload: the 3D graphs kept, the waterfall at the series, filled, drawn", JSON.stringify(after) === JSON.stringify(before) && s.trace === 5 && s.fill === 5, JSON.stringify([after.length, s.trace, s.fill]));
}, { timeout: 300000 });

await page("At 390 px the 3D graph keeps its numbers on the screen", async p => {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn");
  await (await fc).setFiles([{ name: "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", mimeType: "text/plain", buffer: readFileSync(NV) }]); await W(p, 1200);
  await p.locator(".toolbar [data-mxplot]").first().click(); await W(p, 300); await ctxItem(p, "3D surface"); await W(p, 900);
  await p.setViewportSize({ width: 390, height: 800 }); await W(p, 900);
  const r = await read(p, () => { const sv = document.getElementById("plot").getBoundingClientRect(); let out = 0;
    document.querySelectorAll("#plot [data-d3num]").forEach(e => { const b = e.getBoundingClientRect(); if (b.left < sv.left - 1 || b.right > sv.right + 1 || b.top < sv.top - 1 || b.bottom > sv.bottom + 1) out++; });
    return { n: document.querySelectorAll("#plot [data-d3num]").length, out, w: sv.width, cells: S.geo && S.geo.d3 && S.geo.d3.sc.cells ? S.geo.d3.sc.cells.n : 0 }; });
  check("at 390 px: the surface and its numbers drawn, none off the graph", r.n >= 6 && r.out === 0 && r.cells >= 3969, JSON.stringify(r));
}, { vw: { width: 1440, height: 900 } });

await done();
