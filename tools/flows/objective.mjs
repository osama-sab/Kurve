/* Testing a confocal objective (OBJECTIVE_SPEC O.1 to O.4, the user's request of 17.12: "I specify a shape … I specify its dimensions
   based on the confocal scan, such as diameter 2 µm … I can analyse the line scans and plot them on a side view, extract these plots
   and do further analysis in Kurve"; the counts against the line, the shape where it is clicked, the copy fixed). A person opens qudi's
   scan of NV centres and the objective test from the window's Analyze menu, clicks a circle 2 µm across onto an emitter, sees the counts
   along x and y with their widths beside the theory's, moves it, centres it, turns a line, types a rectangle and a polygon, types the
   objective's numbers, plots the lines and fits the copy like any other column; the scan changes and the copy does not; undone, redone,
   reloaded; the next scan gets the same shape; a depth scan's line along z has the axial theory; on a phone.
   Usage: node tools/flows/objective.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, reveal, copiedFrom } from "./lib.mjs";

const Q = join(here, "..", "ref", "qudi"), file = (...a) => readFileSync(join(Q, ...a), "utf8");
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", file("nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat")];
const TRUTH = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth, E = TRUTH[5];
// A depth scan as qudi's classic format writes one: an emitter at x 0.3, z 0.4 µm, its spot 0.34 µm across and 0.9 µm along z, cells of
// 0.05 and 0.1 µm, a 100 Hz clock, Poisson counts.
const DEPTH = (() => { let k = 12345; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, pois = m => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()))); let L = Math.exp(-m), p = 1, n = 0; do { n++; p *= rnd(); } while (p > L); return n - 1; };
  const nx = 41, nz = 41, L4 = 4 * Math.log(2), rows = []; for (let j = 0; j < nz; j++) { const z = -1.6 + 0.1 * j, r = []; for (let i = 0; i < nx; i++) { const x = -0.7 + 0.05 * i; r.push((pois(20 + 400 * Math.exp(-L4 * ((x - 0.3) ** 2 / 0.34 ** 2 + (z - 0.4) ** 2 / 0.9 ** 2))) * 100).toFixed(6)); } rows.push(r.join("\t")); }
  const set = { "X image min (m)": -7e-7, "X image max (m)": 1.3e-6, "X image range (m)": 2e-6, "Z image min": -1.6e-6, "Z image max": 2.4e-6, "Z image range": 4e-6, "XY resolution (samples per range)": nx, "Z resolution (samples per range)": nz };
  const head = file("20261118-0930-08_confocal_depth_image_Dev1Ctr1.dat").split(/\r?\n/).filter(l => l.startsWith("#")).map(l => { const k = l.slice(1).split(": ")[0]; return k in set ? `#${k}: ${set[k] < 1 ? set[k].toExponential(16) : set[k]}` : l; });
  return ["20261222-1100-05_confocal_depth_image_Dev1Ctr1.dat", head.concat(rows).join("\n") + "\n"]; })();

const { check, page, done } = await start();
const win = p => p.locator(".win.mxwin:visible").last(), ob = p => p.locator(".mxob:visible");
const num = t => parseFloat(String(t).replace(/−/g, "-"));
const say = p => read(p, () => [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop().getAttribute("aria-label"));
const place = async p => { const m = /(?:circle|square|rectangle|ellipse|polygon)[^;]* at (-?[\d.]+), (-?[\d.]+)/.exec(await say(p)); return m ? { x: +m[1], y: +m[2] } : null; };
// where a place on the scan is on the screen: from the image's own axes, as a person reads them
const at = (p, x, y) => read(p, ([x, y]) => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), r = b.getBoundingClientRect(), g = b._g, e = g.e; return [r.left + g.tx + (x - e.x0) / (e.x1 - e.x0) * g.nx * g.mx, r.top + g.ty + (e.y1 - y) / (e.y1 - e.y0) * g.ny * g.my]; }, [x, y]);
const clickAt = async (p, x, y) => { const q = await at(p, x, y); await p.mouse.click(...q); await W(p, 350); };
// the widths' table: {line: {w, e, th, chi}}
const table = async p => { const o = {}; for (const r of await ob(p).locator(".obtab tbody tr").all()) { const c = await r.locator("td").allInnerTexts(), [w, e] = c[1].split("±").map(num); o[c[0].trim()] = { w, e, th: num(c[2]), chi: num(c[3]), tip: await r.getAttribute("title") }; } return o; };
const type = async (p, k, v) => { const f = ob(p).locator(`[data-obn="${k}"]`); await reveal(f); await f.fill(String(v)); await W(p, 200); };
async function openTest(p) { await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 450); }
const logN = p => read(p, () => P().log.length), toast = p => read(p, () => document.querySelector("#toastMsg").textContent);

await page("An emitter of the NV scan tested: a circle 2 µm across where it is clicked, the counts along the lines, the widths, a copy", async p => {
  await pickFiles(p, [NV]); await W(p, 1400); await openTest(p);
  check("Objective test, from the Confocal menu, opens beside the image: a circle 2 µm across, waiting for a click, nothing measured yet", await ob(p).isVisible() && await ob(p).locator('[data-obs="k"]').inputValue() === "circle" && await ob(p).locator('[data-obn="w"]').inputValue() === "2" && /Click the scan to place it/.test(await ob(p).innerText()) && !await ob(p).locator(".obtab").count() && await ob(p).locator('[data-oba="plot"]').isDisabled(), await ob(p).innerText());
  const n0 = await logN(p), ex = E.x + 0.041, ey = E.y - 0.052;
  await clickAt(p, ex, ey); let c = await place(p);
  check(`a click puts its centre where it was clicked, not on the emitter (${c && c.x}, ${c && c.y} µm for ${ex.toFixed(3)}, ${ey.toFixed(3)})`, c && Math.abs(c.x - ex) < 0.012 && Math.abs(c.y - ey) < 0.012 && /a circle 2 µm across/.test(await say(p)), await say(p));
  let T = await table(p); const cf = T; check(`the fit to begin with is the confocal spot, the theory's own pattern; χ²/ν ${cf["Along x"].chi} and ${cf["Along y"].chi}`, await ob(p).locator('[data-obs="ft"]').inputValue() === "conf" && cf["Along y"].chi > 1.2, JSON.stringify(cf));
  await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await W(p, 300); T = await table(p); const wx = T["Along x"], wy = T["Along y"]; check(`this scan was made of Gaussians, and as Gaussians they fit better: χ²/ν ${wx.chi}, the width narrower (${wx.w} against ${cf["Along x"].w} µm)`, wx.chi < cf["Along x"].chi && wx.w < cf["Along x"].w, JSON.stringify(T));
  check(`the counts along x and y drawn against the distance from the centre, each fitted: ${wx && wx.w} ± ${wx && wx.e} and ${wy && wy.w} ± ${wy && wy.e} µm for an emitter of ${E.w1.toFixed(3)}`, wx && wy && Math.abs(wx.w - E.w1) < 4 * wx.e && Math.abs(wy.w - E.w1) < 4 * wy.e && await ob(p).locator(".obchart [data-obser]").count() === 2 && await ob(p).locator("[data-obfit]").count() === 2, JSON.stringify(T));
  await ob(p).locator('details[data-obd="obj"] summary').click(); await W(p, 200);
  check(`the theory beside, for the objective assumed: ${wx && wx.th} µm; said as assumed, 532 nm, NA 0.95`, wx && wx.th === 0.286 && /Assumed until you type your objective's/.test(await ob(p).innerText()) && await ob(p).locator('[data-obn="ex"]').inputValue() === "532" && await ob(p).locator('[data-obn="na"]').inputValue() === "0.95", JSON.stringify(wx));
  check("the errors are the counts' shot noise, the pixel time from the scan's header", /Errors\s+Shot noise, 0\.01 s a cell/.test(await ob(p).innerText()));
  check("placing and reading change nothing of the project", await logN(p) === n0);
  // dragged: it follows the pointer, and so do the counts
  const q0 = await at(p, c.x, c.y), q1 = await at(p, E.x - 0.3, E.y + 0.2), d0 = await ob(p).locator(".obchart svg").innerHTML();
  await p.mouse.move(...q0); await p.mouse.down(); await p.mouse.move((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2, { steps: 4 }); const mid = await ob(p).locator(".obchart svg").innerHTML(); await p.mouse.move(...q1, { steps: 4 }); await p.mouse.up(); await W(p, 300); c = await place(p);
  check("a drag moves it, the drawing of the counts following on the way", Math.abs(c.x - (E.x - 0.3)) < 0.015 && Math.abs(c.y - (E.y + 0.2)) < 0.015 && mid !== d0 && await ob(p).locator(".obchart svg").innerHTML() !== mid, JSON.stringify(c));
  await p.keyboard.press("ArrowRight"); await W(p, 200); const c1 = await place(p); await p.keyboard.press("Alt+ArrowUp"); await W(p, 200); const c2 = await place(p);
  check(`the arrows move it a cell (${(c1.x - c.x).toFixed(3)} µm), with Alt a tenth (${(c2.y - c1.y).toFixed(3)} µm)`, Math.abs(c1.x - c.x - 0.127) < 0.003 && Math.abs(c2.y - c1.y - 0.0127) < 0.003, JSON.stringify([c, c1, c2]));
  await ob(p).locator('[data-oba="centre"]').click(); await W(p, 400); c = await place(p);
  check(`Centre on the spot: onto the emitter itself (${c.x}, ${c.y} against ${E.x.toFixed(3)}, ${E.y.toFixed(3)} µm)`, Math.hypot(c.x - E.x, c.y - E.y) < 0.02, JSON.stringify(c));
  // an empty place: no spot to centre on, said, and it stays
  await clickAt(p, 19.0, 4.55); const c3 = await place(p); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 300);
  check("on an empty place no width is given, a note says that no spot stands out", !Object.keys(await table(p)).length && /Along x, along y: no spot stands out on it/.test(await ob(p).innerText()) && await ob(p).locator("[data-obfit]").count() === 0, await ob(p).innerText());
  check("…and Centre on the spot says the same, and leaves the shape", /No spot stands out inside the shape/.test(await toast(p)) && JSON.stringify(await place(p)) === JSON.stringify(c3), await toast(p));
  await type(p, "cx", E.x.toFixed(3)); await type(p, "cy", E.y.toFixed(3)); c = await place(p); check("the centre typed", Math.abs(c.x - E.x) < 0.003 && Math.abs(c.y - E.y) < 0.003, JSON.stringify(c));
  // a line at an angle: chosen, dragged by its end, its width the spot's own
  await ob(p).locator('[data-obl="a"]').click(); await W(p, 300); const h0 = await at(p, E.x + Math.cos(Math.PI / 4), E.y + Math.sin(Math.PI / 4)), h1 = await at(p, E.x + Math.cos(2.1), E.y + Math.sin(2.1));
  await p.mouse.move(...h0); await p.mouse.down(); await p.mouse.move(...h1, { steps: 6 }); await p.mouse.up(); await W(p, 300); const ang = num(await ob(p).locator('[data-obn="ang"]').inputValue()); T = await table(p); const wa = T[`At ${ang}°`];
  check(`a third line at any angle, turned by its end to ${ang}°: ${wa && wa.w} ± ${wa && wa.e} µm`, Math.abs(ang - 2.1 * 180 / Math.PI) < 1.5 && wa && Math.abs(wa.w - E.w1) < 4 * wa.e && Math.abs((await place(p)).x - c.x) < 1e-9, JSON.stringify([ang, T]));
  await type(p, "aw", 0.4); T = await table(p); const wide = T["Along x"]; check(`averaged over 0.4 µm: the error falls (${wide.e} against ${wx.e}), ${wide.w} µm`, wide.e < wx.e && Math.abs(wide.w - E.w1) < 4 * wide.e && /3 rows, 0.381 µm wide/.test(wide.tip), JSON.stringify(wide));
  await (await reveal(ob(p).locator('[data-obn="aw"]'))).fill("-1"); await ob(p).locator('[data-obn="aw"]').press("Enter"); await W(p, 250); check("a width below zero refused in words, the last one kept", /size is a number above 0/.test(await toast(p)) && (await table(p))["Along x"].w === wide.w && await ob(p).locator('[data-obn="aw"]').inputValue() === "0.4", await toast(p));
  await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("airy"); await W(p, 300); const Ta = await table(p); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("none"); await W(p, 300); const none = await ob(p).locator(".obtab").count(), joined = await ob(p).locator("[data-obfit]").count(); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("ridge"); await W(p, 300); const Tr = await table(p); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await W(p, 300);
  check("a ridge has no theory beside it (the theory is a point's), a spot has", Object.values(Tr).every(q => !(q.th > 0)) && Object.values(Tr).length > 0 && Object.values(Ta).every(q => q.th > 0), JSON.stringify([Tr, Ta]));
  check("fitted as an Airy pattern; with no fit the points alone, joined; Gaussian again", Ta["Along x"].w > 0.3 && Ta["Along x"].w < 0.5 && Ta["Along x"].w !== wide.w && none === 0 && joined === 0 && (await table(p))["Along x"].w === wide.w);
  // the objective's own numbers
  await (await reveal(ob(p).locator('[data-obn="na"]'))).fill("1.4"); await ob(p).locator('[data-obn="na"]').press("Enter"); await W(p, 300); check("an NA above the refractive index refused in words", /aperture is below the refractive index/.test(await toast(p)) && await ob(p).locator('[data-obn="na"]').inputValue() === "0.95", await toast(p));
  await (await reveal(ob(p).locator('[data-obn="na"]'))).fill("0.8"); await ob(p).locator('[data-obn="na"]').press("Enter"); await W(p, 400); T = await table(p);
  check(`NA 0.8 typed: the theory's width wider, ${T["Along x"].th} µm, kept with the scan and in the log`, T["Along x"].th === 0.339 && /Kept with this scan/.test(await ob(p).innerText()) && await read(p, () => /set the objective of .*NA 0.8/.test(P().log.slice(-1)[0].text)), JSON.stringify(T["Along x"]));
  // out of the scan, for further work
  const g0 = await read(p, () => P().graphs.length); await ob(p).locator('[data-obl="a"]').click(); await W(p, 200); const seen = await table(p); await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1300); check("the copy knows the scan it came from", (await copiedFrom(p)).sheet.length === 1 && (await copiedFrom(p)).sheet.every(n => n), JSON.stringify(await copiedFrom(p)));
  let r = await read(p, () => { const g = P().graphs.slice(-1)[0], cs = g.cols.map(id => colById(id)), sh = sheetList().slice(-1)[0], all = P().cols.filter(c => c.sheet === sh.id); return { n: P().graphs.length, names: cs.map(c => c.name), types: cs.map(c => g.plot.series[c.id].type), sheet: sh.name, comm: cs[0].comm, err: all.filter(c => c.role === "e").length, fw: all.find(c => c.name === "FWHM").data, th: all.find(c => c.name === "FWHM, theory").data, lines: Object.values(all.find(c => c.name === "Line").txt), ax: [g.plot.ax.x.title, g.plot.ax.y.title], v: cs[0].data.slice() }; });
  check("Plot it: the lines on a sheet of their own with their errors, the fits' curves, the widths a row each, and on a graph", r.n === g0 + 1 && JSON.stringify(r.names) === JSON.stringify(["Along x", "Along x, Gaussian", "Along y", "Along y, Gaussian"]) && JSON.stringify(r.types) === JSON.stringify(["scatter", "line", "scatter", "line"]) && r.err === 2 && r.lines.join() === "Along x,Along y" && Math.abs(r.fw[0] - seen["Along x"].w) < 1e-3 && Math.abs(r.th[0] - 0.339) < 1e-3 && r.ax[0] === "Distance from the centre (µm)" && /c\/s/.test(r.ax[1]), JSON.stringify(r));
  check("its comments say where it is from and that it does not follow the scan", /a circle 2 µm across at .* does not follow the scan/.test(r.comm), r.comm);
  // the scan changes; the copy does not (the user's answer 4)
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 400); await win(p).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await p.keyboard.press("Control+Home"); await p.keyboard.type("77777"); await p.keyboard.press("Enter"); await W(p, 500); await win(p).locator('[data-mxv="img"]').click(); await W(p, 400);
  const v2 = await read(p, () => colById(P().graphs.slice(-1)[0].cols[0]).data.slice()); check("a cell of the scan typed over: the copy keeps what it was", JSON.stringify(v2) === JSON.stringify(r.v));
  check("back on the image, the shape and its lines are still there", await ob(p).isVisible() && !!(await place(p)) && Object.keys(await table(p)).length === 2);
  await p.keyboard.press("Control+z"); await W(p, 400); await p.keyboard.press("Control+z"); await W(p, 600); check("Ctrl+Z twice: the cell, then the copy with its sheet and graph, one step each", await read(p, () => P().graphs.length) === g0 && !await read(p, () => sheetList().some(s => / lines$/.test(s.name))));
  await p.keyboard.press("Control+y"); await W(p, 600); check("Ctrl+Y brings the copy back", await read(p, () => P().graphs.length) === g0 + 1);
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1200);
  check("a reload: the copy and the objective's numbers kept", await read(p, () => P().graphs.length) === g0 + 1 && await read(p, () => matBooks()[0].obj.na) === 0.8);
});

await page("Shapes of other kinds, kept and measured, and the next scan", async p => {
  await pickFiles(p, [NV]); await W(p, 1400); await openTest(p); await clickAt(p, E.x, E.y);
  await ob(p).locator('[data-obs="k"]').selectOption("rect"); await W(p, 250); await type(p, "w", 2.4); await type(p, "h", 1.2); await type(p, "turn", 30);
  check("a rectangle 2.4 × 1.2 µm turned by 30°, where the circle was", /a rectangle 2\.4 × 1\.2 µm, turned 30° at/.test(await say(p)), await say(p));
  await ob(p).locator('[data-obl="l"]').click(); await ob(p).locator('[data-obl="s"]').click(); await W(p, 300); const T = await table(p);
  check(`its own axes as lines, turned with it: ${T["Long axis"] && T["Long axis"].w} and ${T["Short axis"] && T["Short axis"].w} µm`, ["Long axis", "Short axis"].every(k => T[k] && Math.abs(T[k].w - E.w1) < 4 * T[k].e), JSON.stringify(T));
  // turned by its handle, Shift by 15°
  const a = 30 * Math.PI / 180, e = await at(p, E.x + 1.2 * Math.cos(a), E.y + 1.2 * Math.sin(a)), h = [e[0] + 16 * Math.cos(a), e[1] - 16 * Math.sin(a)], to = await at(p, E.x + 1.5 * Math.cos(1.1), E.y + 1.5 * Math.sin(1.1));
  await p.mouse.move(...h); await p.mouse.down(); await p.keyboard.down("Shift"); await p.mouse.move(...to, { steps: 6 }); await p.mouse.up(); await p.keyboard.up("Shift"); await W(p, 300);
  check("its handle turns it, with Shift to the nearest 15°", await ob(p).locator('[data-obn="turn"]').inputValue() === "60" && /turned 60°/.test(await say(p)), await say(p));
  await ob(p).locator('[data-oba="keep"]').click(); await W(p, 500);
  check("Keep the shape: among the book's selections by its size, the Selections beside", await p.locator(".mxroi .roirow", { hasText: "Rectangle 2.4 × 1.2 µm, 1" }).count() === 1);
  await ob(p).locator('[data-obs="k"]').selectOption("poly"); await W(p, 300); const tx = await ob(p).locator("[data-obp]").inputValue();
  check("a polygon: a hexagon to begin with, its corners from the centre to type over", tx.trim().split("\n").length === 6 && !/e-/.test(tx), tx);
  await ob(p).locator("[data-obp]").fill("-1 -0.8\n1 -0.8\n0 1.1"); await W(p, 300); const good = await say(p); await ob(p).locator("[data-obp]").fill("-1 -0.8\n1 x"); await W(p, 200); const marked = await ob(p).locator("[data-obp].bad").count(); await ob(p).locator('[data-obs="k"]').focus(); await W(p, 300);
  check("three corners typed make a triangle; what does not read is marked and put back", /a polygon of 3 corners/.test(good) && marked === 1 && /a polygon of 3 corners/.test(await say(p)) && (await ob(p).locator("[data-obp]").inputValue()).trim().split("\n").length === 3, good);
  // one drawn on the image with the Polygon tool
  await p.locator('#mxTools [data-mxt="poly"]').click(); await W(p, 200); for (const [x, y] of [[13, 2.8], [13.9, 2.9], [13.8, 1.8], [12.9, 1.9]]) { await p.mouse.click(...await at(p, x, y)); await W(p, 60); } await p.keyboard.press("Enter"); await W(p, 300);
  check("with another tool chosen, a click no longer moves the shape", await ob(p).locator('[data-oba="place"]').getAttribute("aria-pressed") === "false" && /a polygon of 3 corners/.test(await say(p)));
  await ob(p).locator('[data-oba="drawn"]').click(); await W(p, 400); const c = await place(p); check("Take the one drawn: its corners and its place", /a polygon of 4 corners/.test(await say(p)) && Math.abs(c.x - 13.4) < 0.05 && Math.abs(c.y - 2.35) < 0.05, await say(p));
  await ob(p).locator('[data-obs="k"]').selectOption("circle"); await type(p, "w", 1.5);
  await (await reveal(ob(p).locator('[data-obr="all"]'))).click(); await W(p, 400); const xs = await ob(p).locator(".obchart svg").innerHTML(); check("Whole scan: the lines run from edge to edge, the widths still the shape's", /−1<|>6</.test(xs) && Object.keys(await table(p)).length === 2, xs.slice(0, 300)); await (await reveal(ob(p).locator('[data-obr="in"]'))).click();
  await p.keyboard.press("Escape"); await W(p, 150); await p.locator("#dockBar [data-dhelp]").click(); await W(p, 500); check("Help opens on the objective test", /Testing an objective/.test(await p.locator("#w-help").innerText()));
  // the next scan gets the same shape at once
  await pickFiles(p, [["20261121-0900-00_confocal_xy_image_Dev1Ctr0.dat", NV[1].replace(/2026-11-20|20\.11\.2026/g, m => m)]]); await W(p, 1500); await openTest(p);
  check("on the next scan the test opens with the same shape and size, to be placed", await ob(p).locator('[data-obn="w"]').inputValue() === "1.5" && /Click the scan to place it/.test(await ob(p).innerText()), await ob(p).innerText());
  await p.locator('#dockBar [data-dclose="mxob"]').click(); await W(p, 300); check("closed: the image alone, the Rectangle tool back", !await ob(p).isVisible() && await p.locator('#mxTools [data-mxt="rect"]').getAttribute("aria-checked") === "true" && !/circle/.test(await say(p)));
});

await page("A depth scan: the width along z beside the axial theory", async p => {
  await pickFiles(p, [[DEPTH[0], DEPTH[1]]]); await W(p, 1500); await openTest(p); const s = await say(p); check("the depth scan opened, x and z in µm", /x position \(µm\)/.test(s) && /z position \(µm\)/.test(s) && /41 × 41/.test(s), s);
  await type(p, "w", 2.0); await clickAt(p, 0.33, 0.45); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 400); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await W(p, 300); const T = await table(p), x = T["Along x"], z = T["Along z"];
  check(`along x ${x && x.w} ± ${x && x.e} µm (made 0.34) against ${x && x.th} in theory, along z ${z && z.w} ± ${z && z.e} (made 0.9) against ${z && z.th}`, x && z && Math.abs(x.w - 0.34) < 4 * x.e && Math.abs(z.w - 0.9) < 4 * z.e && x.th === 0.286 && z.th === 0.596, JSON.stringify(T));
  const c = await place(p); check("Centre on the spot found it", Math.hypot(c.x - 0.3, c.y - 0.4) < 0.03, JSON.stringify(c));
});

await page("On a phone", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await openTest(p); await p.locator(".mximg:visible").last().scrollIntoViewIfNeeded(); await W(p, 300); await clickAt(p, E.x, E.y); const T = await table(p);
  check("the test opens under the image, a tap places the shape, the widths beside", T["Along x"] && Math.abs(T["Along x"].w - E.w1) < 0.06, JSON.stringify(T));
  check("nothing reaches past the screen", await read(p, () => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll(".mxob *")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > w + 1).length; }) === 0);
}, { vw: { width: 390, height: 844 } });

for (const vw of [{ width: 1024, height: 768 }, { width: 1600, height: 950 }]) await page(`The image keeps still under the pointer, ${vw.width} px wide`, async p => {
  await pickFiles(p, [NV]); await W(p, 1400); await openTest(p); await p.mouse.move(5, 5); await W(p, 200); const a = await at(p, E.x, E.y); await p.mouse.move(...a); await W(p, 200); const b = await at(p, E.x, E.y);
  check("the line of numbers over it keeps its room with the pointer on the image or off it", Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5 && await read(p, () => /row \d+/.test([...document.querySelectorAll(".mxwin .mxread")].pop().textContent)), JSON.stringify([a, b]));
  await p.mouse.click(...a); await W(p, 300); const c = await place(p); check("so the shape lands where the pointer aimed", Math.hypot(c.x - E.x, c.y - E.y) < 0.06, JSON.stringify(c));
}, { vw });

await done();
