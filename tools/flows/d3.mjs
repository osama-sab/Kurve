/* 3D graphs (PLOT2_SPEC 7.8, D3_SPEC 7.8a), the story. A confocal scan (qudi's file of the NV sample) imported into last
   week's project and drawn as a 3D surface from its matrix window's Plot button. The surface turned by dragging and by the
   arrow keys, each turn one step to undo, a double-click back to the first view; drawn with a mesh and its contour lines on
   the floor, in perspective, from the graph's right-click; Z's range typed in the box's dialog and the azimuth in the
   Format pane; the readout under the pointer; exported as SVG and PDF; F1's article; a reload; at 390 px. Through the
   interface only; state only read. Usage: node tools/flows/d3.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, menu, ctxItem, openProjectFile, FIX, here } from "./lib.mjs";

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

  // The matrix window's Plot button › A 3D surface.
  await p.locator("[data-mxplot]:visible").first().click(); await W(p, 300);
  await ctxItem(p, "A 3D surface"); await W(p, 1000);
  let s = await st(p);
  check("Plot › A 3D surface: a new graph of the matrix, laid out in 3D, at the first view", s.lay === "3d" && s.mat && s.az === -60 && s.el === 30 && (await read(p, () => P().graphs.length)) === graphs0 + 1, JSON.stringify(s));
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
  await p.selectOption("#fmtSel", "p:layout"); await W(p, 400);
  await p.fill("#pdD3az", "30"); await p.keyboard.press("Tab"); await W(p, 900); s = await st(p);
  check("the Format pane's Layout page: an azimuth of 30° typed, the graph turned there", s.az === 30 && s.d.az === 30, JSON.stringify(s.d));

  // Exported as SVG and PDF: the surface as polygons back to front, the box and numbers as lines and letters.
  let dl = p.waitForEvent("download"); await menu(p, "publish", "Graph as SVG"); const svg = readFileSync(await (await dl).path(), "utf8");
  const polys = (svg.match(/<g data-d3surf="1">([\s\S]*?)<\/g>/) || [, ""])[1].match(/<path /g) || [];
  check("Publish › Graph as SVG: the surface as polygons (63 × 63 or more), the floor's lines, the numbers as text", polys.length >= 3969 && /data-d3floor/.test(svg) && /data-d3num="z:/.test(svg), polys.length);
  dl = p.waitForEvent("download"); await menu(p, "publish", "Graph as PDF"); const pdf = readFileSync(await (await dl).path());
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

await page("At 390 px the 3D graph keeps its numbers on the screen", async p => {
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn");
  await (await fc).setFiles([{ name: "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", mimeType: "text/plain", buffer: readFileSync(NV) }]); await W(p, 1200);
  await p.locator("[data-mxplot]:visible").first().click(); await W(p, 300); await ctxItem(p, "A 3D surface"); await W(p, 900);
  await p.setViewportSize({ width: 390, height: 800 }); await W(p, 900);
  const r = await read(p, () => { const sv = document.getElementById("plot").getBoundingClientRect(); let out = 0;
    document.querySelectorAll("#plot [data-d3num]").forEach(e => { const b = e.getBoundingClientRect(); if (b.left < sv.left - 1 || b.right > sv.right + 1 || b.top < sv.top - 1 || b.bottom > sv.bottom + 1) out++; });
    return { n: document.querySelectorAll("#plot [data-d3num]").length, out, w: sv.width, cells: S.geo && S.geo.d3 && S.geo.d3.sc.cells ? S.geo.d3.sc.cells.n : 0 }; });
  check("at 390 px: the surface and its numbers drawn, none off the graph", r.n >= 6 && r.out === 0 && r.cells >= 3969, JSON.stringify(r));
}, { vw: { width: 1440, height: 900 } });

await done();
