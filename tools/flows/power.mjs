/* Brightness against the laser's power (OBJECTIVE_SPEC O.6, the user's word of 25.12: "Do them in that order"). A person has scanned the same nine emitters at six
   laser powers, two of the files named with their power. They open the objective test on the last scan, Power, type the powers of the others (one in µW), and read how many
   counts the emitters give at most, the power that half saturates them and the background; choose an emitter, leave one out, turn one scan off; take it out as a
   sheet and a graph; a power mistyped is refused, one corrected changes the numbers; undo, reload. Another scan of another place does not belong and is left out. An
   emitter far from saturated is said to be so. Then the curve measured with the laser parked on one emitter: a table of power and counts, fitted in the Fit window.
   In narrow windows. Usage: node tools/flows/power.mjs [kurve.html] */
import { start, read, W, pickFiles, menu, copiedFrom } from "./lib.mjs";
import { saturated, poisson } from "./scans.mjs";

const J = JSON.stringify, rnd = poisson(5).rnd, E = Array.from({ length: 9 }, (_, i) => [1 + 1.6 * (i % 3) + 0.2 * rnd(), 1 + 1.6 * Math.floor(i / 3) + 0.2 * rnd(), 300 * (0.7 + 0.6 * rnd()), 1.2 * (0.8 + 0.4 * rnd())]), mean = k => E.reduce((s, e) => s + e[k], 0) / 9;
const PP = [0.2, 0.5, 1, 2, 4, 8], scan = (P, i, E1, tag) => saturated(`20261228-09${10 + i}-00_${tag ? P + "mW_" : ""}confocal_xy_image_Dev1Ctr0.dat`, { P, E: E1 || E, shift: [0.15 * rnd(), 0.1 * rnd()], seed: 30 + i }), F = PP.map((P, i) => scan(P, i, null, i < 2));
const WEAK = [0.2, 0.4, 0.8].map((P, i) => scan(P, 30 + i, E.map(([x, y]) => [x, y, 9000, 60]), true));
// the laser parked on one emitter: power in mW and counts in kc/s, half a per cent of noise
const PARK = ["parked.txt", "Power (mW)\tCounts (kc/s)\n" + [0, 0.1, 0.2, 0.4, 0.7, 1, 1.5, 2, 3, 4, 6, 8].map(p => `${p}\t${((85 * p / (p + 0.9) + 2.4 * p + 0.6) * (1 + 0.01 * (rnd() - 0.5))).toFixed(4)}`).join("\n") + "\n"];
const { check, page, done } = await start();
const win = p => p.locator(".win.mxwin:visible").last(), ob = p => p.locator(".mxob:visible"), num = t => parseFloat(String(t).replace(/−/g, "-")), pm = t => { const [m, e] = t.split("±").map(num); return { m, e }; }, toast = p => read(p, () => document.querySelector("#toastMsg").textContent), count = p => ob(p).locator('[data-obv="count"]').innerText();
async function openTest(p) { await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 400); await ob(p).locator('[data-obm="pow"]').click(); await W(p, 500); }
const type = async (p, i, v) => { const f = ob(p).locator("input[data-pwp]").nth(i); await f.fill(String(v)); await f.press("Tab"); await W(p, 300); }, settled = async (p, n) => { for (let k = 0; k < 200; k++) { await W(p, 150); if (new RegExp(`followed through ${n} scans$`).test(await count(p)) && await ob(p).locator(".pwt").count()) return true; } return false; };
const tab = async p => { const o = {}; for (const r of await ob(p).locator("tr[data-pwq]").all()) { const c = await r.locator("td").allInnerTexts(); o[await r.getAttribute("data-pwq")] = Object.assign(pm(c[1]), { sd: num(c[2]) }); } return o; }, list = p => ob(p).locator("tr[data-em]").evaluateAll(R => R.map(r => [...r.cells].slice(1).map(c => c.textContent)));
const sheet = p => read(p, () => { const L = P().cols.filter(c => c.sheet === curSheet()); return { name: sheetName(curSheet()), n: drawGraphIds().length, comm: L.map(c => c.comm || ""), cols: L.filter(c => c.name).map(c => [c.name, c.unit, c.txt ? Object.keys(c.txt).sort((a, b) => a - b).map(k => c.txt[k]) : c.data.filter(v => v != null)]) }; }), col = (s, n) => (s.cols.find(c => c[0] === n) || [])[2];

await page("Nine emitters at six laser powers: how many counts they give, and at what power", async p => {
  for (const f of F) { await pickFiles(p, [f]); await W(p, 900); } await openTest(p);
  check("Power asks for what it needs: the power of the scan shown", /Type the laser power this scan was taken at/.test(await count(p)), await count(p));
  const V = () => ob(p).locator("input[data-pwp]").evaluateAll(L => L.map(q => q.value)); check(`six scans listed, the two whose files name their power filled in: ${(await V()).join(", ")}`, J(await V()) === J(["0.2", "0.5", "", "", "", ""]));
  await type(p, 5, 8); await type(p, 4, "about four"); check("what is not a power is refused in words and stays to be put right", /not a power/.test(await toast(p)) && await ob(p).locator("input[data-pwp].bad").count() === 1, await toast(p)); await type(p, 4, 4); await type(p, 3, "2000 µW"); await type(p, 2, 1); check("typed in µW it is told in mW", (await V())[3] === "2", J(await V()));
  check("the emitters found in every scan, recognised and followed", await settled(p, 6), await count(p)); let T = await tab(p);
  check(`at full saturation ${T.Is.m} ± ${T.Is.e} c/s, made ${(100 * mean(2)).toFixed(0)}`, Math.abs(T.Is.m - 100 * mean(2)) < 0.03 * T.Is.m, J(T)); check(`half saturated at ${T.Ps.m} ± ${T.Ps.e} mW, made ${mean(3).toFixed(3)}`, Math.abs(T.Ps.m - mean(3)) < 0.08, J(T));
  check(`the background ${T.bg.m} ± ${T.bg.e} c/s per mW, made 400; the spot without its saturation ${T.w.m} µm, the theory's 0.286`, Math.abs(T.bg.m - 400) < 5 * T.bg.e + 5 && Math.abs(T.w.m - 0.2855) < 0.004, J(T));
  let L = await list(p); check("each emitter's own under it", L.length === 9 && L.every(q => /±/.test(q[1]) && /±/.test(q[2])), J(L)); check("a curve for each, their counts as dots, the background dashed", await ob(p).locator("[data-pwe]").count() === 9 && await ob(p).locator("[data-pwbg]").count() === 1 && await ob(p).locator("[data-pwe] circle").count() === 54);
  await ob(p).locator('tr[data-em="2"]').click(); await W(p, 250); check("an emitter chosen in the list stands out in the drawing and on the image", /emitter 3 chosen/.test(await win(p).locator(".mximg").getAttribute("aria-label")) && +(await ob(p).locator('[data-pwe="2"]').getAttribute("opacity")) === 1 && +(await ob(p).locator('[data-pwe="0"]').getAttribute("opacity")) < 0.5);
  await ob(p).locator('input[data-emt="0"]').click(); await settled(p, 6); check("the brightest left out: eight followed", /^8 emitters/.test(await count(p)) && (await tab(p)).Is.m < T.Is.m, await count(p)); await ob(p).locator('input[data-emt="0"]').click(); await settled(p, 6);
  // a wrong power shows: put right, the numbers come back
  await type(p, 1, 5); await settled(p, 6); const B = await tab(p), t = await ob(p).locator('[data-obv="say"]').innerText(); check(`one power typed wrong, 5 for 0.5: the curves no longer pass through the counts, χ²/ν ${/curves (\d+)/.exec(t)[1]}`, num(/curves (\d+)/.exec(t)[1]) > 20, t); await p.locator("#undoBtn").click(); await settled(p, 6); check("Undo puts the power back", (await V())[1] === "0.5" && J(await tab(p)) === J(T) && J(B) !== J(T), J(await V()));
  await ob(p).locator("input[data-pws]").nth(0).uncheck(); check("a scan ticked off is left out: five", await settled(p, 5)); await ob(p).locator("input[data-pws]").nth(0).check(); await settled(p, 6);
  await ob(p).locator('[data-obs="pwu"]').selectOption("µW"); await settled(p, 6); T = await tab(p); check(`told in µW: ${T.Ps.m} µW`, Math.abs(T.Ps.m - 1000 * mean(3)) < 80 && (await V())[5] === "8000", J(T)); await ob(p).locator('[data-obs="pwu"]').selectOption("mW"); await settled(p, 6); T = await tab(p);
  // taken out
  await ob(p).locator('[data-oba="copy"]').click(); await W(p, 300); check("Copy", /against the power/i.test(await toast(p) + await read(p, () => document.querySelector("#sbMsg") ? document.querySelector("#sbMsg").textContent : "")), await toast(p));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 1400); check("the copy knows every scan of the series", (await copiedFrom(p)).sheet.length >= 3 && (await copiedFrom(p)).sheet.every(n => n), JSON.stringify(await copiedFrom(p))); const s = await sheet(p), mt = col(s, "Over the emitters"), mm = col(s, "Mean");
  check("Plot it: the powers, the counts of each emitter with errors, their curves, and the numbers on a sheet and a graph", / power$/.test(s.name) && s.n === 1 && J(col(s, "Laser power")) === J(PP) && col(s, "Emitter 9").length === 6 && col(s, "Emitter 9, curve").length === 81 && col(s, "I∞").length === 9 && mt.length === mm.length && /^I∞/.test(mt[0]) && Math.abs(mm[0] - T.Is.m) < 60 && col(s, "Scan").length === 6 && s.comm.some(c => /5 other scans.*does not follow the scans/.test(c)), J([s.name, s.cols.map(c => c.slice(0, 2)), mt, mm]));
  await p.locator("#undoBtn").click(); await W(p, 500); check("Undo: the sheet and the graph gone in one step", await read(p, () => drawGraphIds().length === 0 && sheetList().length === 1)); await p.locator("#redoBtn").click(); await W(p, 500);
  await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1200); check("a reload: the copy and the powers kept", await read(p, () => drawGraphIds().length === 1 && P().mats.map(b => b.sheets[0].pw).filter(v => v != null).sort((a, b) => a - b).join() === "1,2,4,8"), J(await read(p, () => P().mats.map(b => b.sheets[0].pw))));
  await menu(p, "help", "Search…"); await p.keyboard.type("saturation"); await W(p, 300); check("Search: saturation leads to the objective test", /Objective test/.test(await p.locator("#cmdkModal").innerText())); await p.keyboard.press("Escape");
}, { timeout: 170000 });

await page("A scan of another place among them", async p => {
  const AWAY = saturated("20261228-1130-00_3mW_confocal_xy_image_Dev1Ctr0.dat", { P: 3, E: [[1.7, 0.8], [0.6, 2.2], [3.4, 1.9], [2.1, 3.3], [4.6, 3.9], [0.9, 4.7], [4.9, 0.7]].map(([x, y]) => [x, y, 280, 1.2]), seed: 77 }), S5 = [0.3, 1, 5].map((P, i) => scan(P, 50 + i, null, true));
  for (const f of [S5[0], AWAY, S5[1], S5[2]]) { await pickFiles(p, [f]); await W(p, 900); } await openTest(p); const ok = await settled(p, 3), t = await ob(p).locator('[data-obv="say"]').innerText(), T = await tab(p);
  check(`four scans with powers in their names, one of other emitters: it is recognised, left out and said; half saturated at ${T.Ps && T.Ps.m} mW`, ok && /Other emitters, so left out: Confocal xy 20261228-1130-00/.test(t) && Math.abs(T.Ps.m - mean(3)) < 0.15, J([await count(p), t, T]));
}, { timeout: 90000 });

await page("Far from saturated", async p => {
  for (const f of WEAK) { await pickFiles(p, [f]); await W(p, 900); } await openTest(p); check("three scans whose files name their powers: at work at once", await settled(p, 3), await count(p)); const L = await list(p), t = await ob(p).locator('[data-obv="say"]').innerText(), T = await tab(p);
  check(`no saturation to tell: the list says above what (${L[0][2]}), and the counts per mW are told, ${T.a.m} ± ${T.a.e}, made 15000`, L.filter(q => /^>/.test(q[2])).length >= 7 && /too far from saturation/.test(t) && Math.abs(T.a.m - 15000) < 1500, J([L, t, T]));
}, { timeout: 90000 });

await page("A scan duplicated keeps its laser power", async p => {
  await pickFiles(p, [F[5]]); await W(p, 900); await openTest(p); await type(p, 0, 8); await p.locator('.titlebar .mb[data-menu="image"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Duplicate" }).click(); await W(p, 400); await p.keyboard.press("Enter"); await W(p, 900);
  const q = await read(p, () => P().mats.flatMap(b => b.sheets.map(s => s.pw))); check("two scans, both at 8 mW", J(q) === "[8,8]", J(q));
}, { timeout: 60000 });

await page("The curve measured with the laser parked on one emitter, fitted in the Fit window", async p => {
  await pickFiles(p, [PARK]); await W(p, 700); const imp = p.locator("#impModal button.primary, .modal:visible button.primary").last(); if (await imp.isVisible()) await imp.click(); await W(p, 1200); await p.locator("#ws th.ch").nth(1).click(); await p.locator("#wsPlotBtn").click(); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Symbols" }).first().click(); await W(p, 900);
  await menu(p, "analyze", "Curve fit"); await W(p, 700); await p.locator("#model").click(); await W(p, 300); await p.keyboard.type("saturation laser power"); await W(p, 300); await p.locator(".fpick.mpick [role=option]:visible, .mpick button:visible").filter({ hasText: "Saturation on a rising background" }).first().click(); await W(p, 400); await p.locator("#w-fit button", { hasText: /^Fit$/ }).click(); await W(p, 1200);
  const f = await read(p, () => P().fit && { m: P().fit.model, p: P().fit.params, e: P().fit.errors }); check(`the model is found by "laser power" and fitted: I∞ ${f && f.p[0].toFixed(1)} of 85 kc/s, Psat ${f && f.p[1].toFixed(3)} of 0.9 mW, background ${f && f.p[2].toFixed(2)} of 2.4 per mW`, f && f.m === "satbg" && Math.abs(f.p[0] - 85) < 2.5 && Math.abs(f.p[1] - 0.9) < 0.05 && Math.abs(f.p[2] - 2.4) < 0.3, J(f));
}, { timeout: 90000 });

for (const vw of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) await page(`In a window ${vw.width} px wide`, async p => {
  for (const f of WEAK) { await pickFiles(p, [f]); await W(p, 1000); } await openTest(p); await settled(p, 3); check("the four parts, the powers, the drawing and the tables fit the panel", await ob(p).locator(".obtab,.obchart svg,.obmd,.pwl,.pwl input,.emlist").evaluateAll(T => T.filter(t => t.getClientRects().length).every(t => t.getBoundingClientRect().right <= t.closest(".mxob").getBoundingClientRect().right + 1)));
}, { vw, timeout: 90000 });

await done();
