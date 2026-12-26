/* The asymmetry of a spot along the axis (OBJECTIVE_SPEC O.5, the user's word of 25.12: "Do them in that order"). A person has a depth scan of single
   emitters through an objective whose correction collar is set wrong, so every spot is longer on one side: made here with 0.6 radians of real spherical
   aberration. They open the objective test on it: every emitter is found once and counted, though each has a lobe that looks like a second one; the
   averages give the asymmetry along z with its error beside the theory's 0, the list each emitter's; the averaged spot gives its own, which agrees with
   what the scan was made with; one emitter's line along z gives it too. Taken out as copies; the scan changes and they do not; undone, reloaded. A
   second scan with the collar turned the other way is compared: the asymmetry turns its sign. A scan of the plane has none along z; in narrow windows.
   Usage: node tools/flows/asymmetry.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here } from "./lib.mjs";
import { depth, aberrated } from "./scans.mjs";

const J = JSON.stringify, E5 = [[-2.4, -0.5, 420], [-1.25, 0.6, 500], [0.02, -0.4, 380], [1.2, 0.55, 460], [2.45, -0.55, 540]], SA = aberrated(0.6), SB = aberrated(-0.6), S0 = aberrated(0);
const LONG = depth("20261226-0930-00_confocal_depth_image_Dev1Ctr1.dat", { E: E5, spot: SA.spot, seed: 41 }), OTHER = depth("20261226-1010-00_confocal_depth_image_Dev1Ctr1.dat", { E: E5.map(([x, z, A]) => [x + 0.1, z - 0.15, A]), spot: SB.spot, seed: 42 }), GOOD = depth("20261226-1100-00_confocal_depth_image_Dev1Ctr1.dat", { E: E5, spot: S0.spot, seed: 43 });
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];

const { check, page, done } = await start();
const win = p => p.locator(".win.mxwin:visible").last(), ob = p => p.locator(".mxob:visible"), num = t => parseFloat(String(t).replace(/−/g, "-")), toast = p => read(p, () => document.querySelector("#toastMsg").textContent);
async function test(p, part) { if (await ob(p).isHidden()) { await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 400); } if (await ob(p).locator(`[data-obm="${part}"]`).getAttribute("aria-pressed") !== "true") await ob(p).locator(`[data-obm="${part}"]`).click(); return part === "one" ? W(p, 300) : settle(p); }
async function settle(p) { for (let k = 0; k < 200; k++) { await W(p, 150); const t = await ob(p).locator('[data-obv="count"]').innerText(); if (t && !/Fitting/.test(t)) return t; } return "still fitting"; }
const pm = t => { const [m, e] = t.split("±").map(num); return { m, e }; }, avg = async p => { const o = {}; for (const r of await ob(p).locator(".emavg tbody tr").all()) { const c = await r.locator("td").allInnerTexts(); o[c[0].trim()] = Object.assign(pm(c[1]), { sd: num(c[2]), th: c[3], tip: await r.getAttribute("title") }); } return o; };
const spots = async p => { for (let k = 0; k < 80; k++) { await W(p, 150); if (await ob(p).locator(".emmt").count() && !/Averaging/.test(await ob(p).locator('[data-obv="ct"]').innerText())) break; } const o = {}; for (const r of await ob(p).locator(".emmt tbody tr").all()) { const c = await r.locator("td").allInnerTexts(); o[c[0].trim()] = Object.assign(pm(c[1]), { b: c[2] && pm(c[2]), th: c[2], tip: await r.getAttribute("title") }); } return o; };
const sheet = p => read(p, () => { const L = P().cols.filter(c => c.sheet === curSheet()); return { n: drawGraphIds().length, cols: Object.fromEntries(L.filter(c => c.name).map(c => [c.name, c.txt ? Object.keys(c.txt).sort((a, b) => a - b).map(k => c.txt[k]) : c.data.filter(v => v != null)])) }; });

await page("A depth scan through an aberrated objective: how much longer the spots are on one side", async p => {
  await pickFiles(p, [LONG]); await W(p, 1500); const t = await test(p, "all"), A = await avg(p), as = A["Asymmetry, z"];
  check(`five emitters, each found once and counted, their lobes said: ${t}`, /^5 emitters, 5 counted\. Most spots have a lobe beside them along z: each is taken as one$/.test(t), t);
  check(`the averages give the asymmetry along z, ${as && as.m} ± ${as && as.e}, theory ${as && as.th}`, as && as.m > 0.1 && as.m > 5 * as.e && as.m < 0.3 && as.th === "0" && /further towards larger z/.test(as.tip), J(A));
  const L = await ob(p).locator("tr[data-em]").evaluateAll(R => R.map(r => ({ c: [...r.cells].map(q => q.textContent), tip: r.title }))); check(`each emitter's own in the list: ${L.map(q => q.c[4]).join(", ")}`, L.length === 5 && L.every(q => /^\+0\.\d\d$/.test(q.c[4]) && /Asymmetry along z 0\.\d+ ± 0\.\d+/.test(q.tip)) && Math.abs(L.reduce((s, q) => s + num(q.c[4]), 0) / 5 - as.m) < 0.01, J(L));
  await ob(p).locator('[data-emv="s"]').click(); const M = await spots(p), z = M["z, asymmetry"], w = M["z, at a tenth"], h = M["z, at a half"], x = M["x, asymmetry"];
  check(`the averaged spot: along z ${z.m} ± ${z.e}, as the scan was made (${SA.as.toFixed(3)}); across ${x.m} ± ${x.e}`, Math.abs(z.m - SA.as) < 3 * z.e + 0.01 && z.e < 0.04 && Math.abs(x.m) < 4 * x.e + 0.01 && z.th === "0" && /Here 0\.0\d+ µm/.test(z.tip), J(M));
  check(`its widths too, with no pattern fitted: ${h.m} at a half, ${w.m} at a tenth, made ${SA.w50.toFixed(3)} and ${SA.w10.toFixed(3)}`, Math.abs(h.m - SA.w50) < 0.03 && Math.abs(w.m - SA.w10) < 0.08, J(M));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 900); let s = await sheet(p); check("Plot it: the asymmetries on the sheet with the widths, no unit said", s.n === 1 && s.cols["Full width"].filter(q => /^Asymmetry along [xz] \(no unit\)$/.test(q)).length === 2 && Math.abs(s.cols["Averaged"][s.cols["Full width"].indexOf("Asymmetry along z (no unit)")] - z.m) < 0.001, J(s.cols["Full width"]));
  await p.locator(".tk", { hasText: "Confocal depth" }).first().click(); await W(p, 500); await ob(p).locator('[data-emv="w"]').click(); await W(p, 300); await ob(p).locator('[data-oba="plot"]').click(); await W(p, 900); s = await sheet(p);
  const a0 = s.cols["Asymmetry along z"]; check("the table taken out has each emitter's asymmetry and its error, and the averages'", s.n === 2 && a0 && a0.length === 5 && s.cols["SE of asymmetry"].length === 5 && s.cols["FWHM of those counted"].some(q => q === "Asymmetry along z (a ratio, no unit)"), J(Object.keys(s.cols)));
  // one emitter's line
  await p.locator(".tk", { hasText: "Confocal depth" }).first().click(); await W(p, 500); await ob(p).locator("tr[data-em]").nth(0).dblclick(); await W(p, 700); const R = await ob(p).locator(".obtab tbody tr").allInnerTexts(), one = R.find(q => /^Asymmetry, z/.test(q));
  check(`one emitter's line along z has its own, less certain: ${one && one.replace(/\s+/g, " ")}`, one && !R.some(q => /^Asymmetry, x/.test(q)) && pm(one.split("\t")[1]).m > 0 && pm(one.split("\t")[1]).e > as.e, J(R));
  await ob(p).locator('[data-oba="plot"]').click(); await W(p, 900); s = await sheet(p); check("its copy too", s.n === 3 && s.cols["Asymmetry"] && s.cols["Asymmetry"].length === 1, J(Object.keys(s.cols)));
  // the scan changed, the copies not; undone; reloaded
  await p.locator(".tk", { hasText: "Confocal depth" }).first().click(); await W(p, 500); await test(p, "all");
  for (let k = 0; k < 3; k++) { await p.locator("#undoBtn").click(); await W(p, 300); } check("Undo three times: the copies gone, a step each", await read(p, () => drawGraphIds().length === 0 && sheetList().length === 1));
  await p.locator("#redoBtn").click(); await W(p, 400); await p.reload(); await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj); await W(p, 1000); check("a reload: the copy kept", await read(p, () => drawGraphIds().length === 1));
  await menu(p, "help", "Find a command"); await p.keyboard.type("spherical aberration"); await W(p, 300); check("Find a command: spherical aberration leads to the objective test", /Objective test/.test(await p.locator("#cmdkModal").innerText())); await p.keyboard.press("Escape");
}, { timeout: 150000 });

await page("The collar turned the other way, compared: the asymmetry turns its sign; a good objective, a scan of the plane", async p => {
  await pickFiles(p, [LONG]); await W(p, 1400); await pickFiles(p, [OTHER]); await W(p, 1400); await test(p, "two"); for (let k = 0; k < 60 && !await ob(p).locator('tbody[data-cmk="as"]').count(); k++) await W(p, 200);
  const T = await ob(p).locator('tbody[data-cmk="as"] tr').evaluateAll(R => R.map(r => [...r.cells].map(c => c.textContent)));
  const d = T[3] && T[3][2].split(" to ").map(num); check(`compared: A ${T[1] && T[1][1]}, B ${T[2] && T[2][1]}, A − B ${T[3] && T[3][1]}, ${T[3] && T[3][2]}`, T.length === 4 && num(T[1][1]) < -0.1 && num(T[2][1]) > 0.1 && d[1] < 0 && T[1][3] === "0", J(T));
  await ob(p).locator('[data-emv="s"]').click(); const M = await spots(p), z = M["z, asymmetry"]; check(`the two averaged spots: ${z && z.m} and ${z && z.b.m}`, z && z.m < -0.05 && z.b.m > 0.05, J(M));
  await ob(p).locator('[data-emv="w"]').click(); await W(p, 300); await ob(p).locator('[data-oba="plot"]').click(); await W(p, 900); const s = await sheet(p), i = s.cols.Compared.indexOf("Asymmetry along z"); check("the comparison's copy has it, no ratio given for it", i >= 0 && s.cols["A ÷ B"].length === s.cols.Compared.length - 1, J([s.cols.Compared, s.cols["A ÷ B"]]));
  await pickFiles(p, [GOOD]); await W(p, 1400); let t = await test(p, "all"), A = await avg(p), as = A["Asymmetry, z"]; check(`an objective with none: ${as.m} ± ${as.e}, nothing said of lobes`, Math.abs(as.m) < 3.5 * as.e + 0.005 && /^5 emitters, 5 counted$/.test(t), t + J(as));
  await pickFiles(p, [NV]); await W(p, 1400); await test(p, "all"); A = await avg(p); check("a scan of the plane has no asymmetry along z in its table", !Object.keys(A).some(k => /Asymmetry/.test(k)) && await ob(p).locator("tr[data-em] td").first().isVisible(), J(Object.keys(A)));
}, { timeout: 150000 });

for (const vw of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) await page(`In a window ${vw.width} px wide`, async p => {
  await pickFiles(p, [LONG]); await W(p, 1500); await test(p, "all"); const fits = () => ob(p).locator(".obtab").evaluateAll(T => T.every(t => t.getBoundingClientRect().right <= t.closest(".mxob").getBoundingClientRect().right + 1)); const a = await fits(); await ob(p).locator('[data-emv="s"]').click(); await spots(p); const b = await fits(); check("the tables with the asymmetry fit the panel", a && b, J([a, b]));
}, { vw });

await done();
