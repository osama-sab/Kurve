/* All the light inside a shape (OBJECTIVE_SPEC O.2b, the user's word of 25.12: "Do them in that order"). A person has qudi's scan of NV centres and the
   objective test on an emitter, and wants more than a line through it: they press Projections and read the widths of the whole spot, steadier than the
   lines'; Encircled energy, and read the radii that hold half and four fifths of its light, circled on the image, beside the theory's; type a background
   of their own and take it back; try a rectangle and a corner of the scan; plot both and copy them; change the scan, undo, reload. A depth scan has
   projections along x and z and says why it has no encircled energy. The averaged spot has the same two radii. In narrow windows.
   Usage: node tools/flows/encircled.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here, reveal, copiedFrom } from "./lib.mjs";
import { depth } from "./scans.mjs";

const J = JSON.stringify, NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const TRUTH = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth, E = TRUTH[5], L4 = 4 * Math.log(2), R50 = E.w1 / 2, R80 = E.w1 * Math.sqrt(Math.log(5) / L4);   // a Gaussian spot's own
const DEPTH = depth("20261226-0930-00_confocal_depth_image_Dev1Ctr1.dat", { E: [[0.2, -0.3, 420]], spot: (x, z) => Math.exp(-L4 * (x * x / 0.34 ** 2 + z * z / 0.9 ** 2)), seed: 51 });
const { check, page, done } = await start();
const win = p => p.locator(".win.mxwin:visible").last(), ob = p => p.locator(".mxob:visible"), num = t => parseFloat(String(t).replace(/−/g, "-")), pm = t => { const [m, e] = t.split("±").map(num); return { m, e }; }, toast = p => read(p, () => document.querySelector("#toastMsg").textContent);
async function openTest(p) { await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 450); }
const type = async (p, k, v) => { const f = ob(p).locator(`[data-obn="${k}"]`); await reveal(f); await f.fill(String(v)); await f.press("Enter"); await W(p, 300); }, show = async (p, v) => { await ob(p).locator(`[data-obw="${v}"]`).click(); await W(p, 450); };
const rows = async p => { const o = {}; for (const r of await ob(p).locator(".obtab tbody tr").all()) { const c = await r.locator("td").allInnerTexts(); o[c[0].trim()] = Object.assign(pm(c[1]), { th: num(c[2]), chi: c[3] && num(c[3]), tip: await r.getAttribute("title") }); } return o; };
const sheet = p => read(p, () => { const L = P().cols.filter(c => c.sheet === curSheet()); return { name: sheetName(curSheet()), n: drawGraphIds().length, figs: P().graphs.filter(g => g.fig).length, comm: L.map(c => c.comm || ""), cols: L.filter(c => c.name).map(c => [c.name, c.unit, c.txt ? Object.keys(c.txt).sort((a, b) => a - b).map(k => c.txt[k]) : c.data.filter(v => v != null)]) }; }), col = (s, n) => (s.cols.find(c => c[0] === n) || [])[2];
const back = async p => { await p.locator(".tk", { hasText: /Confocal/ }).first().click(); await W(p, 500); };

await page("An emitter of the NV scan: its projections, and the light within a radius", async p => {
  await pickFiles(p, [NV]); await W(p, 1400); await openTest(p); await type(p, "cx", E.x + 0.05); await type(p, "cy", E.y - 0.04); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 400);
  check("the test opens on Lines, as before; Projections and Encircled energy beside it", await ob(p).locator('[data-obw="l"]').getAttribute("aria-pressed") === "true" && /Lines\s*Projections\s*Encircled energy/.test(await ob(p).locator(".obwhat").innerText())); const L = await rows(p), n0 = await read(p, () => P().log.length);
  await show(p, "p"); let S = await rows(p), t = await ob(p).innerText();
  check(`the sums down the columns and along the rows, fitted: ${S["Along x"].m} ± ${S["Along x"].e} and ${S["Along y"].m} ± ${S["Along y"].e} µm for an emitter of ${E.w1.toFixed(3)}`, ["Along x", "Along y"].every(k => Math.abs(S[k].m - E.w1) < 4 * S[k].e && S[k].th === 0.286) && await ob(p).locator(".obchart [data-obser]").count() === 2, J(S));
  check(`steadier than the lines: ± ${S["Along x"].e} against ± ${L["Along x"].e}`, S["Along x"].e < 0.8 * L["Along x"].e && S["Along y"].e < 0.8 * L["Along y"].e, J([L, S]));
  check("the level it is counted from said, with where it comes from", /Counted from 1\s?5\d\d ± \d+ c\/s, the mean of \d+ cells about the shape/.test(t), t);
  await reveal(ob(p).locator('[data-obn="bg"]'));
  check("what only the lines have is put away: which lines, their length and the width averaged", !await ob(p).locator('[data-obl="x"]').isVisible() && !await ob(p).locator('[data-obn="aw"]').isVisible() && await ob(p).locator('[data-obn="bg"]').isVisible() && await ob(p).locator('[data-obs="ft"]').isVisible());
  await show(p, "e"); const R = await rows(p), h = R["50 %"], q = R["80 %"]; t = await ob(p).innerText();
  check(`half of its light within ${h.m} ± ${h.e} µm, four fifths within ${q.m} ± ${q.e}; a spot of ${E.w1.toFixed(3)} has ${R50.toFixed(3)} and ${R80.toFixed(3)}`, Math.abs(h.m - R50) < 4 * h.e && Math.abs(q.m - R80) < 4 * q.e && h.e < 0.01, J(R));
  check(`the theory's beside them, ${h.th} and ${q.th}: smaller, as its spot is`, h.th > 0.12 && h.th < 0.15 && q.th > 0.18 && q.th < 0.22, J(R));
  check("both drawings, the theory's dashed, no fit asked for", await ob(p).locator("[data-obring]").count() === 2 && await ob(p).locator("[data-obth]").count() === 2 && !await ob(p).locator('[data-obs="ft"]').isVisible());
  check("how much light there is, in the scan's own unit", /\d+ ± \d+ c\/s in all within 1 µm, summed over the cells/.test(t), t);
  // a background of their own
  await type(p, "bg", 1000); const B = await rows(p); t = await ob(p).innerText(); check(`a background typed too low, 1000: said as typed, and four fifths of the light reach further, ${B["80 %"].m}`, /Counted from 1000 c\/s, typed/.test(t) && B["80 %"].m > q.m + 0.02, t);
  await type(p, "bg", ""); check("emptied: the cells about the shape again", (await rows(p))["80 %"].m === q.m && /1549/.test(await ob(p).locator('[data-obn="bg"]').getAttribute("placeholder") || ""), await ob(p).locator('[data-obn="bg"]').getAttribute("placeholder"));
  // moved by a drag: worked out again where it is let go
  const at = await read(p, ([x, y]) => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), r = b.getBoundingClientRect(), g = b._g, e = g.e; return [r.left + g.tx + (x - e.x0) / (e.x1 - e.x0) * g.nx * g.mx, r.top + g.ty + (e.y1 - y) / (e.y1 - e.y0) * g.ny * g.my]; }, [E.x, E.y]);
  await p.mouse.move(at[0], at[1]); await p.mouse.down(); await p.mouse.move(at[0] + 14, at[1], { steps: 5 }); await p.mouse.up(); await W(p, 600); const off = await rows(p); check(`dragged off the spot, the radii grow (${off["50 %"].m}); Centre on the spot brings them back`, off["50 %"].m > h.m + 0.02, J(off)); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 500); const C = await rows(p); check("…to the same", Math.abs(C["50 %"].m - h.m) < 0.002, J(C));
  check("reading changes nothing of the project", await read(p, () => P().log.length) === n0);
  // another shape; a corner of the scan; an empty place
  await ob(p).locator('[data-obs="k"]').selectOption("rect"); await W(p, 300); await type(p, "w", 2); await type(p, "h", 1.4); t = await ob(p).innerText(); const Q = await rows(p); check(`a rectangle 2 µm by 1.4: read in the largest circle it holds, 0.7 µm; half the light within ${Q["50 %"].m}`, /in all within 0\.7 µm/.test(t) && Math.abs(Q["50 %"].m - h.m) < 0.006, t);
  await type(p, "cx", 12.1); await type(p, "cy", -2.9); check("over the scan's corner: said in words, nothing drawn", /scan's edge|No light stands out|Too few cells/.test(await ob(p).innerText()) && !await ob(p).locator("[data-obring]").count(), await ob(p).innerText());
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 400); check("Plot it says so too, and makes nothing", await read(p, () => drawGraphIds().length) === 0 && /scan's edge|No light|Too few/.test(await toast(p)), await toast(p));
  await ob(p).locator('[data-obs="k"]').selectOption("circle"); await W(p, 200); await type(p, "w", 2); await type(p, "cx", E.x); await type(p, "cy", E.y); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 400);
  // taken out
  await ob(p).locator('[data-oba="copy"]').click(); await W(p, 300); check("Copy", /encircled energy/i.test(await toast(p) + await read(p, () => document.querySelector("#sbMsg") ? document.querySelector("#sbMsg").textContent : "")), await toast(p));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1200); check("the copy knows the scan it came from", (await copiedFrom(p)).sheet.length === 1 && (await copiedFrom(p)).sheet.every(n => n), JSON.stringify(await copiedFrom(p))); let s = await sheet(p); const rr = col(s, "Radius that holds it"), f = col(s, "Light within the radius");
  check(`Plot it: a sheet and a figure of two graphs, the curves, their errors, the theory and the radii (${rr && rr.map(v => v.toFixed(4)).join(", ")})`, s.name === "Dev1Ctr0 encircled" && s.figs === 1 && s.n === 2 && rr && Math.abs(rr[0] - h.m) < 0.002 && f[0] === 0 && Math.abs(f[f.length - 1] - 100) < 1e-9 && col(s, "Mean about the circle").length === f.length && col(s, "Theory's radius").length === 2 && s.comm.some(c => /does not follow the scan/.test(c)) && s.comm.some(c => /^assumed: /.test(c)), J(s.cols.map(c => c.slice(0, 2))));
  await back(p); await show(p, "p"); await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1000); check("the projections too: the copy knows the scan it came from", (await copiedFrom(p)).sheet.length === 1 && (await copiedFrom(p)).sheet.every(n => n), JSON.stringify(await copiedFrom(p))); s = await sheet(p); const wd = col(s, "FWHM"), v = col(s, "Along x"), cl = col(s, "Cells");
  check("Plot it on Projections: the sums, how many cells in each, the fits, the widths", s.name === "Dev1Ctr0 projections" && s.n === 3 && wd && wd.length === 2 && v && cl && v.length === cl.length && cl.every(k => k > 0 && k < 20) && !s.cols.some(c => c[0] === "Averaged over"), J(s.cols.map(c => c.slice(0, 2))));
  // the scan changes, the copies do not
  await back(p); await win(p).locator('[data-mxv="cells"]').click(); await W(p, 400); await win(p).locator(".mxscroll").click({ position: { x: 120, y: 60 } }).catch(() => 0); await p.keyboard.type("77000"); await p.keyboard.press("Enter"); await W(p, 500);
  const kept = await read(p, () => { const c = P().cols.find(c => c.name === "Along x" && !/pattern|spot/.test(c.name)); return c && c.data.filter(v => v != null); }); check("a cell of the scan typed over: the copies stay as they were", kept && kept.length === v.length && kept.every((q, i) => q === v[i]) && await read(p, () => P().mats[0].sheets[0].z.includes(77000)), J(kept && kept.slice(0, 3))); await p.locator("#undoBtn").click(); await W(p, 400);
  for (let k = 0; k < 2; k++) { await p.locator("#undoBtn").click(); await W(p, 400); } check("Undo twice: both copies gone, a step each", await read(p, () => drawGraphIds().length === 0 && sheetList().length === 1)); await p.locator("#redoBtn").click(); await W(p, 600);
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1000); check("a reload: the copy kept, its figure whole", await read(p, () => drawGraphIds().length === 2 && P().graphs.filter(g => g.fig).length === 1));
  await menu(p, "help", "Search…"); await p.keyboard.type("encircled energy"); await W(p, 300); check("Search: encircled energy leads to the objective test", /Objective test/.test(await p.locator("#cmdkModal").innerText())); await p.keyboard.press("Escape");
}, { timeout: 150000 });

await page("A depth scan: projections along x and z; the averaged spot of a scan has the radii", async p => {
  await pickFiles(p, [DEPTH]); await W(p, 1500); await openTest(p); await type(p, "w", 3); await type(p, "cx", 0.2); await type(p, "cy", -0.3); await (await reveal(ob(p).locator('[data-obs="ft"]'))).selectOption("peak"); await ob(p).locator('[data-oba="centre"]').click(); await W(p, 400);
  const e = ob(p).locator('[data-obw="e"]'); check("Encircled energy is off on a depth scan, its reason in the tooltip", await e.isDisabled() && /not round/.test(await e.getAttribute("title")));
  await show(p, "p"); const S = await rows(p), x = S["Along x"], z = S["Along z"]; check(`projections along x and z: ${x && x.m} ± ${x && x.e} and ${z && z.m} ± ${z && z.e} for a spot of 0.34 by 0.9; the theory's ${x && x.th} and ${z && z.th}`, x && z && Math.abs(x.m - 0.34) < 4 * x.e && Math.abs(z.m - 0.9) < 4 * z.e && x.th === 0.286 && z.th === 0.596, J(S));
  await pickFiles(p, [NV]); await W(p, 1400); await openTest(p).catch(() => 0); if (await ob(p).isHidden()) await openTest(p); await ob(p).locator('[data-obm="all"]').click(); for (let k = 0; k < 120; k++) { await W(p, 200); const t = await ob(p).locator('[data-obv="count"]').innerText(); if (t && !/Fitting/.test(t)) break; }
  await ob(p).locator('[data-emv="s"]').click(); for (let k = 0; k < 80 && !await ob(p).locator("tr[data-emenc]").count(); k++) await W(p, 200); const T = await ob(p).locator("tr[data-emenc]").evaluateAll(R => R.map(r => [...r.cells].map(c => c.textContent))), h = T[0] && pm(T[0][1]), q = T[1] && pm(T[1][1]);
  check(`the averaged spot's: half within ${h && h.m} ± ${h && h.e}, four fifths within ${q && q.m} ± ${q && q.e}, the theory's ${T[0] && T[0][2]} and ${T[1] && T[1][2]}`, T.length === 2 && h.m > 0.15 && h.m < 0.2 && q.m > h.m && q.m < 0.3 && h.e < 0.01 && num(T[0][2]) < h.m, J(T));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1000); const s = await sheet(p), k = s.cols.find(c => (c[2] || []).some && c[2].some(v => /holds 80 % of the light/.test(v))); check("and on its sheet", !!k, J(s.cols.map(c => c[0])));
}, { timeout: 150000 });

for (const vw of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) await page(`In a window ${vw.width} px wide`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await openTest(p); await type(p, "cx", E.x); await type(p, "cy", E.y); const fits = () => ob(p).locator(".obtab,.obchart svg,.obwhat").evaluateAll(T => T.filter(t => t.getClientRects().length).every(t => t.getBoundingClientRect().right <= t.closest(".mxob").getBoundingClientRect().right + 1)), out = [];
  for (const v of ["l", "p", "e"]) { await show(p, v); out.push(await fits()); } check("the three buttons, their drawings and tables fit the panel", out.every(Boolean), J(out));
}, { vw });

await done();
