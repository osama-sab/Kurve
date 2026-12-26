/* Across the field (OBJECTIVE_SPEC O.6, the user's word of 25.12: "Do them in that order"). A person has a wide scan of emitters through an objective that is
   sharp in the middle of its field and softer and dimmer towards the edge: they open the objective test, Every emitter, Field, and see each emitter in the colour of its
   width over the trend, the change to the edge with its error and where the sharpest place is; the height instead, then the background; choose an emitter on the
   map, leave one out; take it out as a sheet and a graph; undo, reload. Someone else scans small fields finely at three places: one scan has too few emitters, so they
   add the other two. A depth scan of beads on a glass shows the focus bent across the field. In narrow windows.
   Usage: node tools/flows/field.mjs [kurve.html] */
import { start, read, W, pickFiles, menu, reveal } from "./lib.mjs";
import { plane, depth, poisson } from "./scans.mjs";

const J = JSON.stringify, L4 = 4 * Math.log(2), rnd = poisson(3).rnd, C = [7, 6], q2 = (x, y) => ((x - C[0]) ** 2 + (y - C[1]) ** 2) / 49, wid = (x, y) => 0.3 * (1 + 0.35 * q2(x, y)), high = (x, y) => 400 * (1 - 0.35 * q2(x, y));
const spots = L => L.map(([x, y]) => [x, y, high(x, y) * (0.95 + 0.1 * rnd()), wid(x, y), wid(x, y)]), GRID = Array.from({ length: 25 }, (_, i) => [1.2 + 2.4 * (i % 5) + 0.5 * rnd(), 1.2 + 2.4 * Math.floor(i / 5) + 0.5 * rnd()]);
const WIDE = plane("20261227-0900-00_confocal_xy_image_Dev1Ctr0.dat", { E: spots(GRID), bg: (x, y) => 40 * (1 - 0.3 * q2(x, y)), nx: 110, step: 0.115, x0: 0, y0: 0, seed: 11 });
// three small fine scans of 4.2 µm, four emitters each, at three places of the same field
const SMALL = [[0, 0, "0930"], [8, 1, "0940"], [3.5, 8, "0950"]].map(([a, b, t], k) => plane(`20261227-${t}-00_confocal_xy_image_Dev1Ctr0.dat`, { E: spots([[1, 1.1], [3.1, 1], [1.1, 3.1], [3, 3.2]].map(([x, y]) => [a + x + 0.2 * rnd(), b + y + 0.2 * rnd()])), bg: 20, nx: 60, step: 0.07, x0: a, y0: b, seed: 20 + k }));
const BENT = depth("20261227-1000-00_confocal_depth_image_Dev1Ctr1.dat", { E: [-2.6, -1.6, -0.6, 0.5, 1.5, 2.6].map((x, i) => [x, 0.07 * x * x - 0.2 + 0.02 * (i % 2), 420]), spot: (x, z) => Math.exp(-L4 * (x * x / 0.1 + z * z / 0.5)), seed: 4 });
const { check, page, done } = await start();
const win = p => p.locator(".win.mxwin:visible").last(), ob = p => p.locator(".mxob:visible"), num = t => parseFloat(String(t).replace(/−/g, "-")), pm = t => { const [m, e] = t.split("±").map(num); return { m, e }; }, toast = p => read(p, () => document.querySelector("#toastMsg").textContent);
async function field(p) { if (await ob(p).isHidden()) { await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 400); } if (await ob(p).locator('[data-obm="all"]').getAttribute("aria-pressed") !== "true") await ob(p).locator('[data-obm="all"]').click(); await settle(p); await ob(p).locator('[data-emv="f"]').click(); await W(p, 300); }
async function settle(p) { for (let k = 0; k < 200; k++) { await W(p, 150); const t = await ob(p).locator('[data-obv="count"]').innerText(); if (t && !/Fitting/.test(t)) return t; } return "still fitting"; }
const rows = async p => { const o = {}; for (const r of await ob(p).locator("tr[data-fdk]").all()) { const c = await r.locator("td").allInnerTexts(); o[await r.getAttribute("data-fdk")] = Object.assign(pm(c[1]), { of: num(c[2]), p: c[3], name: c[0] }); } return o; }, say = p => ob(p).locator('[data-obv="fds"]').innerText(), place = t => { const m = /(Lowest|Highest) at (−?[\d.]+) ± ([\d.]+)(?:, (−?[\d.]+) ± ([\d.]+))? µm, marked by a cross: (−?[\d.]+) ± ([\d.]+)/.exec(t); return m && { what: m[1], x: num(m[2]), sx: num(m[3]), y: num(m[4]), sy: num(m[5]), v: num(m[6]), sv: num(m[7]) }; };
const pick = async (p, k) => { await ob(p).locator('[data-obs="fdq"]').selectOption(k); await W(p, 350); };
const sheet = p => read(p, () => { const L = P().cols.filter(c => c.sheet === curSheet()), g = P().graphs.slice(-1)[0]; return { name: sheetName(curSheet()), n: drawGraphIds().length, z: g && Object.values(g.plot.series || {}).map(q => q.zcol ? colById(q.zcol).name : ""), comm: L.map(c => c.comm || ""), cols: L.filter(c => c.name).map(c => [c.name, c.unit, c.txt ? Object.keys(c.txt).sort((a, b) => a - b).map(k => c.txt[k]) : c.data.filter(v => v != null)]) }; }), col = (s, n) => (s.cols.find(c => c[0] === n) || [])[2];

await page("A wide scan: how sharp, how bright and how even across the field", async p => {
  await pickFiles(p, [WIDE]); await W(p, 1600); await field(p); const n0 = await read(p, () => P().log.length); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await settle(p); await W(p, 400);
  let T = await rows(p), t = await say(p), A = place(t);
  check(`each emitter on a map of the field: 25 of them in the colours of their widths, over the trend, a colour bar`, await ob(p).locator('[data-fdp="1"]').count() === 25 && await ob(p).locator("[data-fdtrend]").count() === 1 && await ob(p).locator("[data-fdat]").count() === 1);
  check(`the width grows from the middle to the edge by ${T.r.m} ± ${T.r.e} µm, ${T.r.of} % (p ${T.r.p})`, T.r.m > 0.03 && T.r.m > 8 * T.r.e && T.r.p === "<0.001" && T.r.of > 10 && T.r.of < 30, J(T));
  check(`the sharpest place at ${A && A.x} ± ${A && A.sx}, ${A && A.y} ± ${A && A.sy} µm, made at 7, 6; ${A && A.v} µm there, made 0.3`, A && A.what === "Lowest" && Math.abs(A.x - 7) < 3.5 * A.sx + 0.05 && Math.abs(A.y - 6) < 3.5 * A.sy + 0.05 && Math.abs(A.v - 0.3) < 0.012, t);
  await pick(p, "A"); T = await rows(p); A = place(await say(p)); check(`the height falls to the edge by ${T.r.of} %, brightest at ${A && A.x}, ${A && A.y}`, T.r.of < -15 && T.r.of > -50 && A && A.what === "Highest" && Math.hypot(A.x - 7, A.y - 6) < 1.2, J([T, A]));
  await pick(p, "B"); T = await rows(p); A = place(await say(p)); check(`and the background, the light the field gets: ${T.r.of} %, most at ${A && A.x}, ${A && A.y}`, T.r.of < -15 && A && A.what === "Highest" && Math.hypot(A.x - 7, A.y - 6) < 1.2, J([T, A]));
  await pick(p, "el"); T = await rows(p); check(`round everywhere: long ÷ short axis changes by ${T.r.m} ± ${T.r.e}`, Math.abs(T.r.m) < 4 * T.r.e, J(T)); await pick(p, "wm");
  // the map and the image are one: chosen on the map, ringed on the image, marked in the list
  await ob(p).locator('[data-fdi="6"] circle').last().click(); await W(p, 300); check("a click on an emitter of the map chooses it in the list and on the image", await ob(p).locator('tr.sel[data-em="6"]').count() === 1 && /emitter 7 chosen/.test(await win(p).locator(".mximg").getAttribute("aria-label")), await win(p).locator(".mximg").getAttribute("aria-label"));
  await ob(p).locator('input[data-emt="24"]').click(); await W(p, 400); check("left out in the list, it is left out of the trend, open on the map", /over 24 emitters/.test(await say(p)) && await ob(p).locator('[data-fdp="0"]').count() === 1, await say(p)); await ob(p).locator('input[data-emt="24"]').click(); await W(p, 300);
  check("looking changes nothing of the project", await read(p, () => P().log.length) === n0); T = await rows(p);
  // taken out
  await ob(p).locator('[data-oba="copy"]').click(); await W(p, 300); check("Copy", /map across the field/i.test(await toast(p) + await read(p, () => document.querySelector("#sbMsg") ? document.querySelector("#sbMsg").textContent : "")), await toast(p));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1200); const s = await sheet(p), v = col(s, "FWHM, both axes"), tr = col(s, "Trend"), up = col(s, "Above the trend");
  check("Plot it: the places, the widths, the trend and what is left of each on a sheet, and a graph of the places in the colours of the widths", s.name === "Dev1Ctr0 field" && s.n === 1 && s.z.includes("FWHM, both axes") && v.length === 25 && tr.length === 25 && v.every((q, i) => Math.abs(q - tr[i] - up[i]) < 1e-12) && col(s, "x position").length === 25 && col(s, "y position").length === 25 && s.comm.some(c => /does not follow the scan/.test(c)), J(s.cols.map(c => c.slice(0, 2))));
  check("with the changes, their errors and p, and the sharpest place", J(col(s, "Change across the field")) === J(["Along x", "Along y", "Middle to edge", "Lowest at, along x position", "Lowest at, along y position", "Lowest"]) && Math.abs(col(s, "Trend's")[2] - T.r.m) < 0.001 && col(s, "p").length === 3, J([col(s, "Change across the field"), col(s, "Trend's")]));
  await p.locator("#undoBtn").click(); await W(p, 500); check("Undo: the sheet and the graph gone in one step", await read(p, () => drawGraphIds().length === 0 && sheetList().length === 1)); await p.locator("#redoBtn").click(); await W(p, 500); await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1000); check("a reload: the copy kept", await read(p, () => drawGraphIds().length === 1));
  await menu(p, "help", "Find a command"); await p.keyboard.type("field curvature"); await W(p, 300); check("Find a command: field curvature leads to the objective test", /Objective test/.test(await p.locator("#cmdkModal").innerText())); await p.keyboard.press("Escape");
}, { timeout: 150000 });

await page("Three small scans at three places of the field, laid together", async p => {
  for (const f of SMALL) { await pickFiles(p, [f]); await W(p, 1300); } await field(p); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await settle(p); await W(p, 400);
  check("one small scan has four emitters: no trend, said, and they are drawn", /needs five emitters counted; there are 4/.test(await say(p)) && !await ob(p).locator("tr[data-fdk]").count() && await ob(p).locator('[data-fdp="1"]').count() === 4, await say(p));
  const S = ob(p).locator("details.fdw"); await S.locator("summary").click(); await W(p, 200); const L = await S.locator("label.chk").allInnerTexts(); check(`With other scans: the two others of the plane offered, by their names`, L.length === 2 && L.every(t => /Confocal xy 20261227-09[34]0-00/.test(t)), J(L));
  for (let k = 0; k < 2; k++) await S.locator("input[data-fds]").nth(k).check(); for (let k = 0; k < 80; k++) { await W(p, 150); if (/over 12 emitters/.test(await say(p))) break; }
  const T = await rows(p), A = place(await say(p)); check(`twelve emitters of three scans: ${T.r && T.r.m} ± ${T.r && T.r.e} µm to the edge, the sharpest place at ${A && A.x}, ${A && A.y}`, T.r && T.r.m > 0.02 && T.r.m > 4 * T.r.e && A && Math.hypot(A.x - 7, A.y - 6) < 1.5 && await ob(p).locator("[data-fdscan]").count() === 3 && await ob(p).locator('[data-fdp="1"]').count() === 12, J([T, A, await say(p)]));
  check("how many each gives, said beside it", (await S.locator("label.chk").allInnerTexts()).every(t => /4 counted/.test(t)) && /With 2 other scans/.test(await S.locator("summary").innerText()));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1200); const s = await sheet(p); check("the copy says which scan each is from", new Set(col(s, "Scan")).size === 3 && col(s, "Scan").length === 12 && s.comm.some(c => /and 2 other scans/.test(c)), J([col(s, "Scan"), s.comm.filter(Boolean)]));
  await p.locator(".tk", { hasText: /0950/ }).first().click().catch(() => 0); await W(p, 500); if (await ob(p).isVisible()) { await ob(p).locator("details.fdw input[data-fds]").first().uncheck(); await W(p, 400); check("one taken off again: eight", /over 8 emitters/.test(await say(p)), await say(p)); }
}, { timeout: 150000 });

await page("A depth scan of beads on a glass: the focus bent across the field", async p => {
  await pickFiles(p, [BENT]); await W(p, 1500); await field(p); check("against x, the trend as a line", await ob(p).locator("path[data-fdtrend]").count() === 1 && /^x position \(µm\)$/.test(await ob(p).locator('[data-obv="chart"] text[data-axt="x"]').textContent()) && !Object.keys(await rows(p)).includes("y"));
  await pick(p, "z"); const T = await rows(p), A = place(await say(p)); check(`Place along z: ${T.r.m} ± ${T.r.e} µm higher 2.6 µm from the middle, made 0.47; lowest at ${A && A.x}`, Math.abs(T.r.m - 0.07 * 2.6 ** 2) < 4 * T.r.e + 0.01 && A && A.what === "Lowest" && Math.abs(A.x) < 0.3 && T.r.of !== T.r.of, J([T, A]));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1000); const s = await sheet(p); check("Plot it: the places against x with their errors and the trend's line", s.n === 1 && col(s, "Place along z").length === 6 && s.cols.filter(c => c[0] === "Trend").some(c => c[2].length === 61), J(s.cols.map(c => c.slice(0, 2))));
}, { timeout: 120000 });

for (const vw of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) await page(`In a window ${vw.width} px wide`, async p => {
  await pickFiles(p, [WIDE]); await W(p, 1500); await field(p); check("the map, its table and the buttons fit the panel", await ob(p).locator(".obtab,.obchart svg,.obvw,.fdq select").evaluateAll(T => T.filter(t => t.getClientRects().length).every(t => t.getBoundingClientRect().right <= t.closest(".mxob").getBoundingClientRect().right + 1)));
  check("no row of the changes on two lines", await ob(p).locator("tr[data-fdk]").evaluateAll(R => R.length === 3 && R.every(r => r.getBoundingClientRect().height < 34)), J(await ob(p).locator("tr[data-fdk]").evaluateAll(R => R.map(r => r.getBoundingClientRect().height))));
}, { vw });

await done();
