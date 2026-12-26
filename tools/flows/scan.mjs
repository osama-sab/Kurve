/* Reading a confocal scan (IMAGE_SPEC I.8, the user's request of 08.12: "the option to see the axes for x, y or z, depending
   on the file … the x-y lines and the reader to be able to easily locate objects on the scan"). A person opens qudi's scan of
   NV centres, shows its axes (titled from the file), puts the X–Y lines on an emitter whose position a spot list gave, moves
   the vertical line to the top of the row's profile, pins a cell near another emitter with the Reader and climbs to its top,
   keeps it as a point and takes it back; a depth scan's axes say z; the scan's graph reads the same with the toolbar's tools;
   the axes are remembered after a reload; on a phone the panel still opens. Usage: node tools/flows/scan.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles } from "./lib.mjs";
import { here } from "./lib.mjs";

const Q = join(here, "..", "ref", "qudi");
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(Q, "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const DEPTH = ["20261118-0930-08_confocal_depth_image_Dev1Ctr1.dat", readFileSync(join(Q, "20261118-0930-08_confocal_depth_image_Dev1Ctr1.dat"), "utf8")];
// The emitters of the NV scan where they were put (tools/ref/spot_fixtures.py): a spot list, as Spots… would give it.
const TRUTH = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth;
const { check, page, done } = await start();

const mxWin = p => p.locator(".win.mxwin:visible").last();
const num = t => parseFloat(String(t).replace(/−/g, "-").replace(/[^\d.eE+-].*$/, ""));
// The axes the image says it has: each title and its range.
const axesOf = say => { const m = String(say).replace(/−/g, "-").match(/axes: (.+?) from (\S+) to (\S+), (.+?) from (\S+) to ([^;\s]+)/); return m ? { x: m[1], x0: +m[2], x1: +m[3], y: m[4], y0: +m[5], y1: +m[6] } : null; };
const panel = (p, k) => read(p, k => { const el = [...document.querySelectorAll(".mxrd")].find(q => !q.hidden); const v = el && el.querySelector(`[data-srv="${k}"]`); return v ? v.textContent : null; }, k);
const imgSays = p => read(p, () => { const b = [...document.querySelectorAll(".mxwin .mximg")].find(q => q.getClientRects().length); return b ? b.getAttribute("aria-label") : ""; });
// The window's Image › Axes and colour bar (FIJI_SPEC F.1), its submenu open.
async function axesMenu(p) { await p.locator('.titlebar .mb[data-menu="image"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Axes and colour bar" }).last().hover(); await W(p, 400); }
async function axesItem(p, words) { await axesMenu(p); await p.locator(".menu:visible [role^=menuitem]", { hasText: words }).last().click(); await W(p, 450); }
async function typeIn(p, sel, v) { const f = p.locator(".mxrd:visible").locator(sel); await f.click(); await f.fill(String(v)); await f.press("Enter"); await W(p, 350); }

await page("A confocal scan read: its axes from the file, an emitter found by its position and climbed to", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const win = mxWin(p); await win.waitFor();
  await win.locator(".win-t").dblclick(); await W(p, 500);   // maximised, as a person makes room for a scan
  // the user's report of 17.12: the axes and the colour bar are there as soon as the scan opens, no menu to find first
  let say = await imgSays(p);
  check("the scan opens as an image with its axes and its colour bar, no grid until asked", /an image of 64 × 64 cells/.test(say) && /axes: x position/.test(say) && /colour bar: /.test(say) && !/grid lines/.test(say), say);
  let ax = axesOf(say);
  check("Axes: x and y position in µm along the image, as the file names them, over the scan's 8 µm and half a cell", ax && ax.x === "x position (µm)" && ax.y === "y position (µm)" && Math.abs(ax.x0 - 11.94) < 0.01 && Math.abs(ax.x1 - 20.06) < 0.01 && Math.abs(ax.y0 + 3.063) < 0.01 && Math.abs(ax.y1 - 5.063) < 0.01, say);
  await axesMenu(p);
  const ticked = await p.locator(".menu:visible").last().locator("[role=menuitemcheckbox]").evaluateAll(bs => bs.filter(b => b.getAttribute("aria-checked") === "true").map(b => b.querySelector(".mlab").textContent));
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(p, 200);
  check("Image › Axes and colour bar shows Axes and Colour bar ticked", ticked.join() === "Axes,Colour bar", ticked.join());
  check("the colour bar's room taken from the image's, the axes' numbers inside the window", await read(p, () => { const w = [...document.querySelectorAll(".mxwin")].find(q => q.getClientRects().length), b = w.querySelector(".mximg").getBoundingClientRect(), g = w.querySelector(".mximg")._g; return !!g && g.f.x0 > 30 && g.f.x1 < b.width - 60 && g.f.y1 < b.height - 25; }));
  await axesItem(p, "Grid lines");
  say = await imgSays(p);
  check("a colour bar of the count rate in c/s, and grid lines when asked", /colour bar: Dev1Ctr0 \(c\/s\) from 200 to /.test(say) && /grid lines/.test(say), say);
  await axesItem(p, "Colour bar"); say = await imgSays(p);
  check("the colour bar switched off from the Axes menu", !/colour bar/.test(say) && /axes: x position/.test(say), say);

  // The X–Y lines put on an emitter by the position a spot list gave.
  const e = TRUTH.reduce((a, b) => b.A > a.A ? b : a);
  const logN = () => read(p, () => P().log.length), n0 = await logN();
  await p.locator('#mxTools [data-mxt="cross"]').click(); await W(p, 300);
  check("the X–Y lines' panel opens beside the image, titled by the file's names", await p.locator(".mxrd:not([hidden])").count() === 1 && /x position/.test(await p.locator(".mxrd").innerText()) && /y position/.test(await p.locator(".mxrd").innerText()));
  await typeIn(p, '[data-srl="x"]', e.x.toFixed(3)); await typeIn(p, '[data-srl="y"]', e.y.toFixed(3));
  const cz = num(await panel(p, "cz"));
  check(`the lines typed onto the brightest emitter (${e.x.toFixed(2)}, ${e.y.toFixed(2)} µm): where they cross reads its light (${cz} c/s)`, cz > 25000, cz);
  check("the row and the column they lie on drawn as profiles", await p.locator('.mxrd svg[data-srp="h"]').count() === 1 && await p.locator('.mxrd svg[data-srp="v"]').count() === 1);
  // each a graph: its axes titled as the image's, their numbers and ticks, a tick where its number says (26.12, the user's request)
  const prAx = await read(p, () => [...document.querySelectorAll(".mxrd svg[data-srp]")].filter(q => q.getClientRects().length).map(q => { const n = k => [...q.querySelectorAll(`g[data-axis="${k}"] text`)], u0 = +q.dataset.u0, u1 = +q.dataset.u1, x0 = +q.dataset.x0, x1 = +q.dataset.x1, xs = n("x").map(e => [parseFloat(e.textContent.replace("−", "-")), +e.getAttribute("x")]);
    return { t: [q.querySelector('[data-axt="x"]').textContent, q.querySelector('[data-axt="y"]').textContent], x: xs.map(e => e[0]), y: n("y").map(e => parseFloat(e.textContent.replace("−", "-"))), off: Math.max(...xs.map(([v, px]) => Math.abs(px - (x0 + (v - u0) / (u1 - u0) * (x1 - x0))))), marks: [q.querySelectorAll('g[data-axis="x"] path').length, q.querySelectorAll('g[data-axis="y"] path').length] }; }));
  check("both profiles have their axes: the position and the counts, titled with their units", JSON.stringify(prAx.map(q => q.t)) === JSON.stringify([["x position (µm)", "Dev1Ctr0 (103 c/s)"], ["y position (µm)", "Dev1Ctr0 (103 c/s)"]]), JSON.stringify(prAx.map(q => q.t)));
  check("…numbered, each tick where its number says", prAx.every(q => q.x.length >= 4 && q.y.length >= 3 && q.y[0] === 0 && q.off < 0.06 && q.marks[0] === q.x.length && q.marks[1] === q.y.length), JSON.stringify(prAx));
  // the vertical line moved to the highest point of the row's profile by a click on it
  const hi = num((await panel(p, "ph")).match(/highest ([\d.]+)/)[1]);
  const sp = await p.locator('.mxrd svg[data-srp="h"]').boundingBox();
  const at = await read(p, () => { const s = [...document.querySelectorAll('.mxrd svg[data-srp="h"]')].find(q => q.getClientRects().length), d = s.querySelector("path").getAttribute("d"), pts = d.match(/[\d.]+,[\d.]+/g).map(q => q.split(",").map(Number)); const top = pts.reduce((a, b) => b[1] < a[1] ? b : a); return { x: top[0], w: +s.dataset.w }; });
  await p.mouse.click(sp.x + at.x / at.w * sp.width, sp.y + sp.height / 2); await W(p, 400);
  check(`a click at the top of the row's profile moves the vertical line there: the crossing reads the row's highest, ${hi} c/s`, Math.abs(num(await panel(p, "cz")) - hi) <= hi * 1e-4, await panel(p, "cz"));
  // dragged along the column's profile, the horizontal line follows the pointer: at the axis's middle it is at the axis's middle value
  const vp = await p.locator('.mxrd:visible svg[data-srp="v"]').boundingBox();
  const vd = await read(p, () => { const q = [...document.querySelectorAll('.mxrd svg[data-srp="v"]')].find(e => e.getClientRects().length); return { x0: +q.dataset.x0, x1: +q.dataset.x1, u0: +q.dataset.u0, u1: +q.dataset.u1, w: +q.dataset.w }; });
  const vx = t => vp.x + (vd.x0 + t * (vd.x1 - vd.x0)) / vd.w * vp.width;
  const lineY = async () => parseFloat(await p.locator('.mxrd:visible [data-srl="y"]').inputValue()), y00 = await lineY();
  await p.mouse.move(vx(0.2), vp.y + vp.height / 2); await p.mouse.down(); await p.mouse.move(vx(0.35), vp.y + vp.height / 2, { steps: 4 }); await p.mouse.move(vx(0.5), vp.y + vp.height / 2, { steps: 4 }); await W(p, 200); const yMid = await lineY(); await p.mouse.up(); await W(p, 200);
  check("dragged along the column's profile, the horizontal line follows: at the middle of its axis, the axis's middle value", yMid !== y00 && Math.abs(yMid - (vd.u0 + vd.u1) / 2) < 0.13, `${y00} → ${yMid}, the axis ${vd.u0} to ${vd.u1}`);
  check("the lines change nothing of the project (no line in its log)", await logN() === n0, `${n0} ${await logN()}`);

  // The Reader: a cell near another emitter found by its position, then climbed to the emitter's top.
  const f = TRUTH.filter(q => q !== e).reduce((a, b) => b.A > a.A ? b : a);
  await p.locator('#mxTools [data-mxt="reader"]').click(); await W(p, 300);
  await typeIn(p, '[data-srf="x"]', (f.x + 0.15).toFixed(3)); await p.locator(".mxrd:visible").locator('[data-srf="y"]').fill((f.y - 0.15).toFixed(3)); await p.locator(".mxrd:visible").locator("[data-srgo]").click(); await W(p, 400);
  const x0 = num(await panel(p, "x")), y0 = num(await panel(p, "y"));
  check(`Find: the cell at the position typed (${x0}, ${y0} µm)`, Math.abs(x0 - (f.x + 0.15)) < 0.07 && Math.abs(y0 - (f.y - 0.15)) < 0.07, `${x0} ${y0}`);
  await p.locator(".mxrd:visible").locator('[data-sra="top"]').click(); await W(p, 400);
  const x1 = num(await panel(p, "x")), y1 = num(await panel(p, "y")), v1 = num(await panel(p, "z0"));
  check(`To the top: the Reader climbs to the emitter, within a cell of where it was put (${x1}, ${y1} µm against ${f.x.toFixed(3)}, ${f.y.toFixed(3)})`, Math.hypot(x1 - f.x, y1 - f.y) < 0.18, `${x1} ${y1}`);
  check("its light is the emitter's (above 20 000 c/s), and the panel says it climbed", v1 > 20000 && /Climbed \d+ cells?, to where no neighbour is brighter/.test(await panel(p, "hint")), `${v1} ${await panel(p, "hint")}`);
  // the arrows step a cell on the screen: right is X up, up is Y up
  await win.locator(".mximg").focus(); await p.keyboard.press("ArrowRight"); await W(p, 250); await p.keyboard.press("ArrowUp"); await W(p, 250);
  const x2 = num(await panel(p, "x")), y2 = num(await panel(p, "y"));
  check("→ and ↑ step a cell to the right and up (8 µm over 64 cells)", Math.abs(x2 - x1 - 8 / 63) < 1e-3 && Math.abs(y2 - y1 - 8 / 63) < 1e-3, `${x2 - x1} ${y2 - y1}`);
  await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowDown"); await W(p, 300);
  // kept as a point among the book's selections, then taken back and given again
  await p.locator(".mxrd:visible").locator('[data-sra="keep"]').click(); await W(p, 500);
  const pts = () => read(p, () => { const b = matBooks()[0]; return (b.rois || []).filter(r => r.kind === "point").map(r => r.name + "@" + r.pts[0].map(v => v.toFixed(3)).join(",")); });
  let kept = await pts();
  check("Keep it: Point 1 among the selections, where the Reader is, and the Selections panel shows it", kept.length === 1 && /^Point 1@/.test(kept[0]) && await p.locator(".mxroi:not([hidden])").count() === 1 && /Point 1/.test(await p.locator(".mxroi").innerText()), kept.join());
  await p.keyboard.press("Control+z"); await W(p, 500);
  check("Ctrl+Z takes the point back", (await pts()).length === 0);
  await p.keyboard.press("Control+y"); await W(p, 500);
  check("and Ctrl+Y gives it again", (await pts()).length === 1);
  // a click on the image pins the cell under it
  const box = await win.locator(".mximg").boundingBox();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await W(p, 300);
  check("a click pins the cell under it", /^row \d+, column \d+$/.test(await panel(p, "n")) && num(await panel(p, "x")) !== x1);
  await win.locator(".mximg").focus(); await p.keyboard.press("Escape"); await W(p, 300);
  check("Esc: back to the Rectangle, the panel put away", await p.locator('#mxTools [data-mxt="rect"]').getAttribute("aria-checked") === "true" && await p.locator(".mxrd:not([hidden])").count() === 0);

  // remembered in this browser: after a reload the scan opens with its axes and grid, the colour bar still off, then on again
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj, null, { timeout: 20000 }); await W(p, 800);
  await p.locator("#xplTree .xr", { hasText: "Confocal xy" }).first().click(); await W(p, 900);
  say = await imgSays(p);
  check("after a reload the scan opens as it was left: its axes and grid, no colour bar", /axes: x position \(µm\)/.test(say) && !/colour bar/.test(say) && /grid lines/.test(say), say);
  await axesItem(p, "Colour bar"); say = await imgSays(p);
  check("and the colour bar on again", /colour bar: Dev1Ctr0/.test(say), say);
});

await page("A depth scan: z up the side, and its graph read with the toolbar's Reader and X–Y lines", async p => {
  await pickFiles(p, [DEPTH]); await W(p, 1500);
  const win = mxWin(p); await win.waitFor();
  const say = await imgSays(p);
  const ax = axesOf(say);
  check("the depth scan's axes: x position across, z position up, as its file names them", ax && ax.x === "x position (µm)" && ax.y === "z position (µm)" && ax.x0 === -2.5 && ax.x1 === 2.5 && ax.y0 === -1.5 && ax.y1 === 5.5, say);
  // Plot it as an image: the graph's toolbar tools are there for a scan alone
  await p.locator(".toolbar [data-mxplot]").click(); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Image$/ }).last().click(); await W(p, 1200);
  check("with only a scan in the project, the graph's Reader and X–Y lines can be chosen", !(await p.locator('#modeSeg button[data-mode="reader"]').isDisabled()) && !(await p.locator('#modeSeg button[data-mode="cross"]').isDisabled()));
  await p.click('#modeSeg button[data-mode="reader"]'); await W(p, 300);
  const card = p.locator("#rdCard");
  await card.locator('[data-srf="x"]').fill("0"); await card.locator('[data-srf="y"]').fill("1"); await card.locator('[data-srf="y"]').press("Enter"); await W(p, 400);
  const cv = k => read(p, k => { const v = document.querySelector(`#rdCard [data-srv="${k}"]`); return v ? v.textContent : null; }, k);
  check("the map's Reader: the cell at x 0, z 1 µm is the scan's brightest, 22983 c/s", /^22983 c\/s$/.test(await cv("z0")) && /row 3, column 3/.test(await cv("n")), `${await cv("z0")} ${await cv("n")}`);
  await p.locator("#plot").focus(); await p.keyboard.press("ArrowUp"); await W(p, 300);
  check("↑ steps a cell up: z 2 µm", /^2 µm$/.test(await cv("y")), await cv("y"));
  await p.click('#modeSeg button[data-mode="cross"]'); await W(p, 300);
  await card.locator('[data-srl="x"]').fill("0"); await card.locator('[data-srl="x"]').press("Enter"); await W(p, 250);
  await card.locator('[data-srl="y"]').fill("1"); await card.locator('[data-srl="y"]').press("Enter"); await W(p, 400);
  check("the map's X–Y lines typed to x 0, z 1: where they cross 22983 c/s, the row and column as profiles", /22983 c\/s/.test(await cv("cz")) && await card.locator("svg[data-srp]").count() === 2, await cv("cz"));
  await card.locator('[data-sra="keep"]').click(); await W(p, 500);
  check("Keep it from the graph: a point among the scan's selections", await read(p, () => (matBooks()[0].rois || []).some(r => r.kind === "point" && r.pts[0][0] === 0 && r.pts[0][1] === 1)));
});

await page("On a phone: the scan's axes and the Reader", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const win = mxWin(p); await win.waitFor(); await win.scrollIntoViewIfNeeded();
  check("the axes and the colour bar on a phone, as it opens", /axes: x position/.test(await imgSays(p)) && /colour bar/.test(await imgSays(p)), await imgSays(p));
  await p.locator('#mxTools [data-mxt="reader"]').click(); await W(p, 300);
  const box = await win.locator(".mximg").boundingBox();
  await p.mouse.click(box.x + box.width * 0.55, box.y + box.height * 0.45); await W(p, 300);
  check("the Reader's panel opens and reads the cell tapped", /^row \d+, column \d+$/.test(await panel(p, "n")) && / c\/s$/.test(await panel(p, "z0")), await panel(p, "n"));
  const wide = await read(p, () => { const el = [...document.querySelectorAll(".mxrd")].find(q => !q.hidden); return el ? el.scrollWidth - el.clientWidth : -1; });
  check("nothing in the panel wider than it", wide <= 1, wide);
}, { vw: { width: 390, height: 844 } });

await done();
