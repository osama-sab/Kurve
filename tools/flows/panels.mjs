/* The Fit, Peak fit, Peaks and Objective test panels (FRAME_SPEC U.4). The user on 26.12: the Format pane's list was "an example of
   illogical placement of menus, you need to separate them cleverly", then "Rework those panels". A person fits a spectrum from last
   week's project: the settings most fits need in sight, the rest folded with what each is set to, the fitted values beside the starts,
   what Results lists chosen in Results; then three peaks, found, a row each, one opened at a time; then the peaks marked without a fit;
   then each panel on a screen, a laptop and a phone: nothing to scroll for, nothing past its edge.
   Usage: node tools/flows/panels.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, menu, openProjectFile, dropFiles, pickFiles, reveal, here, FIX } from "./lib.mjs";

const { check, page, done } = await start();
const J = JSON.stringify, fit = p => p.locator("#pane-fit"), num = t => parseFloat(String(t).replace(/−/g, "-"));
// Three peaks on a sloping line, with the noise of an instrument; counts, so they can be weighted as counts.
const TRUE = [[640, 5200, 9], [668, 9100, 11], [712, 3600, 14]];
const PEAKS = (() => { let k = 7; const r = () => (k = (k * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()), L4 = 4 * Math.log(2), rows = ["Raman shift (cm-1),Counts"];
  for (let i = 0; i <= 320; i++) { const x = 600 + 0.5 * i, m = 300 + 0.4 * (x - 600) + TRUE.reduce((a, [c, A, w]) => a + A * Math.exp(-L4 * ((x - c) / w) ** 2), 0); rows.push(`${x},${Math.max(1, Math.round(m + Math.sqrt(m) * g()))}`); }
  return ["three_peaks.csv", rows.join("\n")]; })();
const setup = async p => { await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await dropFiles(p, p.locator("#ws"), [PEAKS]); await W(p, 700);
  await p.locator("#toast button:visible, #sbMsg button:visible", { hasText: /^Plot/ }).first().click(); await W(p, 1000); };
// The folds of a panel: {name: what it is set to}, and which are open.
const folds = (p, sel = "#pane-fit") => read(p, sel => { const o = {}; [...document.querySelectorAll(sel + " .folds>details")].filter(d => d.getClientRects().length).forEach(d => { const s = d.querySelector("summary"); o[s.firstChild.textContent.trim()] = (d.open ? "[open] " : "") + s.querySelector(".sum").textContent.trim(); }); return o; }, sel);
const fold = async (p, name, root = fit(p)) => { await root.locator(".folds > details > summary", { hasText: name }).first().click(); await W(p, 300); };
const tab = async (p, name) => { await p.locator(`#dockBar [data-dtab]`, { hasText: name }).click(); await W(p, 400); };
const room = (p, sel) => read(p, sel => { let q = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (!q) return null; const b = q; while (q && !q.classList.contains("win") && !(q.scrollHeight > q.clientHeight + 1 && q.matches(".tabbody, .win-b, .dbody, .mxob"))) q = q.parentElement; if (!q || q.classList.contains("win")) q = b; return { r: +(q.scrollHeight / q.clientHeight).toFixed(2), wide: b.scrollWidth > b.clientWidth + 1 }; }, sel);

await page("A curve fit: what most fits need in sight, the rest folded with what it is set to", async p => {
  await setup(p); await menu(p, "analyze", "Curve fit…"); await W(p, 700);
  let f = await folds(p);
  check("the folds are closed and each says what it is set to", Object.keys(f).join() === "Weights,Constraints,Intervals,On the graph,Fit control" && f.Weights === "None" && f.Constraints === "None" && f.Intervals === "95%" && !Object.values(f).some(t => /open/.test(t)), J(f));
  let r = await room(p, "#pane-fit"); check("the whole form is seen without scrolling", r.r <= 1 && !r.wide, J(r));
  await fit(p).locator("#model").click(); await W(p, 300); await p.locator(".fpick.mpick input").first().fill("gaussian"); await W(p, 300); await p.keyboard.press("Enter"); await W(p, 500);
  check("\"gaussian\" and Enter in the model list: the Gaussian peak, the best match by its name", /Gaussian peak/.test(await fit(p).locator("#model").innerText()), await fit(p).locator("#model").innerText());
  check("the points fitted beside the kind of fit", /^321 points$/.test(await fit(p).locator("#fwN").innerText()));
  await fit(p).locator("#fwX0").click(); await p.keyboard.type("690"); await p.keyboard.press("Tab"); await W(p, 300); await p.keyboard.type("740"); await p.keyboard.press("Enter"); await W(p, 500);
  check("690, Tab, 740, Enter: the keys go on to the second number, 101 points", (await fit(p).locator("#fwN").innerText()) === "101 points", await fit(p).locator("#fwN").innerText());
  const st = async i => num(await fit(p).locator(`input[data-pi="${i}"]`).inputValue()); check("the starting values nobody has typed are measured again on that range: the centre near 712", Math.abs(await st(2) - 712) < 5, await st(2));
  // the weights, in their fold
  await fold(p, "Weights"); await fit(p).locator("#wt").selectOption("counts"); await W(p, 300); f = await folds(p);
  check("Weights opened and set to counting: the fold says so", f.Weights === "[open] Counting, 1/y", J(f));
  await fit(p).locator("#fitRob").selectOption("huber"); await W(p, 200); check("…and Huber beside it", (await folds(p)).Weights === "[open] Counting, 1/y, Huber", J(await folds(p)));
  await fit(p).locator("#doFit").click(); await W(p, 1200);
  check("fitted: Results comes to the front", await p.locator("#pane-res").isVisible()); await tab(p, "Fit");
  const row = await fit(p).locator(".ptab.pg tbody tr").nth(2).innerText(), xc = await read(p, () => P().fit.params[2]);
  check(`the fitted centre beside its start, on one row: ${xc.toFixed(2)}, made at 712`, Math.abs(xc - 712) < 0.6 && row.includes(xc.toFixed(1)), row);
  f = await folds(p); check("the fold left open is still open, and the iterations have joined the list", /^\[open\]/.test(f.Weights) && /iteration/.test(f.Iterations || ""), J(f));
  check("the fit was weighted as set", (await read(p, () => [P().fit.weight, (P().fit.robust || {}).kind])).join() === "counts,huber");
  // intervals, what is drawn, a constraint
  await fold(p, "Intervals"); await fit(p).locator("#fitConf").selectOption("0.99"); await W(p, 400); await fold(p, "On the graph"); await fit(p).locator("#fitBandP").click(); await W(p, 500); f = await folds(p);
  check("99% and the prediction band: said on their folds, and drawn", f.Intervals === "[open] 99%" && /prediction band/.test(f["On the graph"]) && await p.locator("#plot path[data-pband]").count() > 0, J(f));
  await fold(p, "Constraints"); await fit(p).locator("#fitCons").fill("A = 3600"); await fit(p).locator("#fitCons").press("Tab"); await W(p, 500);
  check("a constraint typed: 1 line", (await folds(p)).Constraints === "[open] 1 line", J(await folds(p)));
  // what Results lists is chosen in Results
  await tab(p, "Results"); check("no switches for Results in the Fit panel", !await p.locator("#pane-fit [data-rshow]").count()); await p.locator("#rShowB").click(); await W(p, 250);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Analysis of variance" }).click(); await W(p, 400); check("Show › Analysis of variance: listed", await p.locator('#pane-res section[data-rd="anova"]').isVisible());
  await tab(p, "Fit"); await fit(p).locator("#clrFit").click(); await W(p, 500); check("the fit removed from its own line, and back with Ctrl+Z", !await read(p, () => !!P().fit)); await p.locator("#plot").click({ position: { x: 5, y: 5 } }); await p.keyboard.press("Control+z"); await W(p, 500); check("…back", await read(p, () => !!P().fit));
});

await page("A peak fit: found, then a row for each peak, one opened at a time", async p => {
  await setup(p); await menu(p, "analyze", "Peak fit…"); await W(p, 800);
  const rows = () => read(p, () => [...document.querySelectorAll("#pane-fit .pcard[data-peak] .pcard-h")].map(h => [...h.querySelectorAll(".pv")].map(e => parseFloat(e.textContent)))), openRows = () => read(p, () => [...document.querySelectorAll('#pane-fit .pcn[aria-expanded="true"]')].map(b => b.textContent.trim()));
  check("no peaks yet: finding them is what the panel shows, nothing of the fit", await fit(p).locator("#pfUse").isVisible() && await fit(p).locator("#pfMode").isVisible() && !await fit(p).locator("#pwt").count(), J(await folds(p)));
  let r = await room(p, "#pane-fit"); check("…without scrolling", r.r <= 1 && !r.wide, J(r));
  await fit(p).locator("#pfV").fill("20"); await fit(p).locator("#pfV").press("Tab"); await W(p, 700); const use = await fit(p).locator("#pfUse").innerText(); check("kept if 20 times the noise: three found", /Use these 3 peaks/.test(use), use);
  await fit(p).locator("#pfUse").click(); await W(p, 700); let L = await rows();
  check("used: a row each with its centre, FWHM and area, none opened", L.length === 3 && TRUE.every(([c], i) => Math.abs(L[i][0] - c) < 3) && !(await openRows()).length, J(L));
  await fit(p).locator("#doPeakFit").click(); await W(p, 1500); await tab(p, "Fit"); L = await rows();
  const area = ([, A, w]) => A * w * Math.sqrt(Math.PI / (4 * Math.log(2)));
  check("fitted: the rows hold the fitted values", L.every((q, i) => Math.abs(q[0] - TRUE[i][0]) < 0.4 && Math.abs(q[1] / TRUE[i][2] - 1) < 0.08 && Math.abs(q[2] / area(TRUE[i]) - 1) < 0.08), J([L, TRUE.map(area)]));
  r = await room(p, "#pane-fit"); check("three peaks and their fit without scrolling", r.r <= 1 && !r.wide, J(r));
  await fit(p).locator('[data-psel="1"]').click(); await W(p, 400); check("the second opened: its name, shape, values and errors", (await openRows()).join() === "2" && await fit(p).locator('[data-pname="1"]').isVisible() && await fit(p).locator('.pcard[data-peak="1"] td.res').count() === 3);
  await fit(p).locator('[data-pname="1"]').fill("G band"); await fit(p).locator('[data-pname="1"]').press("Enter"); await W(p, 400); check("named: the row says it", /G band/.test(await fit(p).locator('[data-psel="1"]').innerText()));
  await fit(p).locator('[data-psel="2"]').click(); await W(p, 400); check("the third opened: the second closes", (await openRows()).join() === "3", J(await openRows()));
  await fit(p).locator('[data-ptype="2"]').selectOption("lorentz"); await W(p, 400); check("its shape alone changed: the shape of all reads Several", (await fit(p).locator("#ptype").inputValue()) === "" && (await read(p, () => S.pdraft.peaks.map(k => k.type))).join() === "gauss,gauss,lorentz");
  await fit(p).locator("#ptype").selectOption("voigt"); await W(p, 500); check("one shape for all from the top, in one step", (await read(p, () => S.pdraft.peaks.map(k => k.type))).join() === "voigt,voigt,voigt"); await p.locator("#undoBtn").click(); await W(p, 500); check("…undone", (await read(p, () => S.pdraft.peaks.map(k => k.type))).join() === "gauss,gauss,lorentz");
  await fit(p).locator("[data-bsel]").click(); await W(p, 400); check("the baseline is a row too: opened, its offset and slope", (await fit(p).locator(".pcard[data-base] td.pn").allInnerTexts()).join().startsWith("Offset") && !(await openRows()).includes("3"));
  await fold(p, "Find peaks"); await W(p, 500); check("finding again is a fold, open with its settings", await fit(p).locator("#pfAppend").isVisible()); await fold(p, "Find peaks");
  await fit(p).locator("#clrPeaks").click(); await W(p, 500); check("cleared: finding is the task again", await fit(p).locator("#pfUse").isVisible() && !(await rows()).length);
});

await page("Peaks marked without a fit: the table, and four folds", async p => {
  await setup(p); await menu(p, "analyze", "Find peaks…"); await W(p, 900); const pk = p.locator("#pane-peaks"), n = () => pk.locator("tr[data-pka]").count();
  let f = await folds(p, "#pane-peaks"); check("the folds say how they were found and how they are drawn", f["Search settings"] === "Local maxima" && /^Symbol/.test(f["On the graph"]) && f.Identify === "Not named", J(f));
  await pk.locator("#pk-pfV").fill("20"); await pk.locator("#pk-pfV").press("Tab"); await W(p, 800); check("20 times the noise, typed in sight: three peaks", await n() === 3, await n());
  await fold(p, "On the graph", pk); await pk.locator("#pkMk").selectOption("vline"); await W(p, 600); f = await folds(p, "#pane-peaks"); check("marked by vertical lines: said on the fold, which stays open", /^\[open\] Vertical line/.test(f["On the graph"]), J(f));
  await fold(p, "Search settings", pk); await pk.locator("#pk-pfDir").selectOption("negative"); await W(p, 800); f = await folds(p, "#pane-peaks"); check("dips: the fold says it", /dips/.test(f["Search settings"]), J(f)); await pk.locator("#pk-pfDir").selectOption("positive"); await W(p, 800);
});

for (const [w, h, most] of [[1440, 900, 1], [1366, 768, 1.2], [390, 844, 9]]) await page(`Every panel at ${w} × ${h}: ${most > 2 ? "nothing past its edge" : "nothing to scroll for"}`, async p => {
  const out = {}, m = async (k, sel) => { await W(p, 250); out[k] = await room(p, sel); };
  await setup(p); const go = async (item, sel) => { await menu(p, "analyze", item); await W(p, 900); };
  await go("Curve fit…"); await m("curve fit", "#pane-fit"); await fit(p).locator("#doFit").click(); await W(p, 1000); await go("Curve fit…"); await m("curve fit, fitted", "#pane-fit");
  await go("Peak fit…"); await m("peak fit, finding", "#pane-fit"); await fit(p).locator("#pfV").fill("20"); await fit(p).locator("#pfV").press("Tab"); await W(p, 700); await fit(p).locator("#pfUse").click(); await W(p, 600); await fit(p).locator("#doPeakFit").click(); await W(p, 1300); await go("Peak fit…"); await m("peak fit, fitted", "#pane-fit");
  await go("Find peaks…"); await m("peaks", "#pane-peaks");
  const N = "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"; await pickFiles(p, [[N, readFileSync(join(here, "..", "ref", "qudi", "nv", N), "utf8")]]); await W(p, 1500); await menu(p, "confocal", "Objective test…"); await W(p, 700);
  const b = await p.locator(".mximg:visible").last().boundingBox(); await p.mouse.click(b.x + b.width * 0.585, b.y + b.height * 0.215); await W(p, 700); await m("objective, one emitter", ".mxob"); await p.locator('.mxob:visible [data-obm="all"]').click(); for (let k = 0; k < 60 && !await p.locator(".mxob:visible .emlist").count(); k++) await W(p, 200); await W(p, 500); await m("objective, every emitter", ".mxob");
  check(`content over room: ${Object.entries(out).map(([k, q]) => `${k} ${q && q.r}`).join("; ")}`, Object.values(out).every(q => q && (most > 2 || q.r <= most) && !q.wide), J(out));
}, { vw: { width: w, height: h } });

await done();
