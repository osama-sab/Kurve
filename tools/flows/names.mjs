/* The names people bring find their commands (COVERAGE_SPEC C.1). Somebody who has worked for years in another program types into Search…
   (Ctrl+K) every command of that program's menus that Kurve has (tools/flows/names.txt, from sixteen screenshots of it): the command comes
   first, and where the name is one choice of a larger dialog, the dialog opens on that choice. Then the same names in Help. Then the test
   that the count found missing: a spread against a value.
   Usage: node tools/flows/names.mjs [kurve.html]; ONLY="words" runs the pages so named. */
import { readFileSync } from "node:fs";
import { start, read, W, pickFiles, here } from "./lib.mjs";

const { check, page, done } = await start(), J = JSON.stringify;
const L = readFileSync(`${here}/names.txt`, "utf8").split("\n").filter(Boolean), parts = []; for (const l of L) { if (l[0] === "#") { if (!/[.:]/.test(l)) parts.push([l.slice(2), []]); } else parts[parts.length - 1][1].push(l.split(" | ").map(s => s.trim())); }
const setup = async p => { p.setDefaultTimeout(8000);
  await pickFiles(p, [["two.csv", "Wavenumber (cm-1),Sample A,Sample B\n" + Array.from({ length: 200 }, (_, i) => { const x = 400 + i, g = c => 100 * Math.exp(-((x - c) ** 2) / 80) + 5; return [x, g(480).toFixed(3), g(520).toFixed(3)].join(","); }).join("\n")]]); await W(p, 600);
  await p.click("#impGo"); await W(p, 1000); await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="2"]').click({ modifiers: ["Shift"] }); await W(p, 200);
  await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900); };
// The first row of the list: its name, where it is, and the choice it opens on.
const sq = s => s.replace(/²/g, "2"), is = (w, n) => new RegExp("^" + sq(w).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$").test(sq(n));
const first = p => read(p, () => { const e = document.querySelector("#cmdkL .cmdk-i"); if (!e) return null; const s = (e.querySelector(".syn") || {}).textContent || ""; return { name: e.querySelector(".lab").textContent.replace(/…$/, ""), at: e.querySelector(".where").textContent, as: /^opens on /.test(s) ? s.slice(9) : "" }; });
const ask = async (p, q) => { await p.keyboard.press("Control+k"); await W(p, 200); await p.keyboard.type(q); await W(p, 120); return first(p); };
const run = async (p, q) => { const f = await ask(p, q); await p.keyboard.press("Enter"); await W(p, 700); return f; };

await page("Every command's name in the other program, typed", async p => { await setup(p); await p.keyboard.press("Control+k"); await W(p, 250);
  for (const [nm, list] of parts) { const miss = []; for (const [q, want, as] of list) { await p.fill("#cmdkQ", q); const f = await first(p); if (!f || !is(want, f.name) || sq(f.as) !== sq(as || "")) miss.push(`${q}: ${f ? f.name + (f.as ? ` (${f.as})` : "") : "nothing"}`); }
    check(`${list.length} names: ${nm}`, !miss.length, miss.join("; ")); }
  await p.fill("#cmdkQ", "paired t"); check("half typed, the choice is there already", J(await first(p)) === J({ name: "t tests", at: "Analyze › Statistics › Hypothesis tests", as: "Paired" }), J(await first(p)));
  await p.fill("#cmdkQ", "t test"); check("a name that is the whole command's opens on no choice", (await first(p)).as === "", J(await first(p))); await p.keyboard.press("Escape");
}, { vw: { width: 1440, height: 900 }, timeout: 100000 });

await page("Opened on the choice the name means", async p => { await setup(p); const val = s => p.locator(s).inputValue(), tick = s => p.locator(s).isChecked(), esc = async () => { await p.keyboard.press("Escape"); await W(p, 250); };
  for (const [q, s, want] of [["Paired t-Test", "#aTt", "paired"], ["Two-Sample Proportion Test", "#aPt", "two"], ["One-Sample Test for Variance", "#aVt", "one"], ["Dixon's Q-Test", "#aOt", "dixon"], ["(PSS) Paired t-Test", "#aWt", "tp"], ["Cubic spline interpolation", "#aPm", "notaknot"], ["Paired Sample Wilcoxon Signed Rank Test", "#aTt", "paired"], ["Fit an ellipse", "#aJmod", "ellipse"]]) { await run(p, q); const v = await val(s).catch(() => "no such field"); check(`“${q}”`, v === want, v); await esc(); }
  await run(p, "Partial Correlation Coefficient"); check("“Partial Correlation Coefficient”: that one ticked, no other", await tick("#aK_partial") && !await tick("#aK_pearson")); await esc();
  await run(p, "Discrete Frequency"); check("“Discrete Frequency”: each value counted", await val("#aFm") === "levels", await val("#aFm")); await esc();
  await run(p, "Dunnett's test"); check("“Dunnett's test”: that comparison ticked", await tick("#aC_dunnett") && !await tick("#aC_tukey")); await esc();
  for (const [q, k, want] of [["Hilbert Transform", "out", "imag"], ["Savitzky-Golay", "method", "sg"], ["Adjacent-averaging", "method", "ma"], ["Shirley background", "method", "shirley"], ["Divide by reference", "op", "div"], ["band-pass filter", "band", "pass"]]) { await run(p, q); const v = await p.locator(`#pane-tool [data-pk="${k}"]`).inputValue().catch(() => "no such field"); check(`“${q}” in its tool window`, v === want, v); await p.click("#tlCancel"); await W(p, 300); }
  for (const [q, want] of [["Sigmoidal Fit", /Boltzmann/], ["Michaelis-Menten", /^Michaelis/], ["Polynomial Fit", /^Polynomial/], ["ExpDec2", /two terms/]]) { await run(p, q); const t = (await p.locator("#model").innerText()).trim(); check(`“${q}”: the Fit window on that model`, want.test(t), t); }
  await run(p, "Fit Linear with X Error"); check("“Fit Linear with X Error” with no X errors: a straight line, and how to give a column of them said", /^Straight line|^Line/.test((await p.locator("#model").innerText()).trim()) && /no X errors yet/.test(await p.locator("#toast, .toast").first().innerText().catch(() => "")), (await p.locator("#model").innerText()).trim());
  await run(p, "Bubble chart"); check("“Bubble chart”: Plot setup on Bubbles", (await p.locator("#psuKindN").innerText()) === "Bubbles", await p.locator("#psuKindN").innerText()); await esc();
  await run(p, "Axis break"); check("“Axis break”, which only a right-click has: its dialog", await p.locator("#fdBa, #formModal:visible").first().isVisible()); await esc();
  await run(p, "Set As Categorical"); check("“Set As Categorical”: its dialog", await p.locator("#catOn").isVisible()); await esc();
}, { vw: { width: 1440, height: 900 }, timeout: 110000 });

await page("In Help, and a spread against a value", async p => { await setup(p); 
  for (const [q, want] of [["Paired t-Test", /Analyses/], ["Rank Models", /model|regression/i], ["STFT", /signal/i], ["Worksheet Query", /worksheet|filter/i]]) { await ask(p, q); await p.locator("#cmdkL .cmdk-i", { hasText: "Search Help for" }).click(); await W(p, 700); const t = await p.locator("#w-help").innerText(); check(`Help on “${q}” finds an article`, want.test(t) && !/No article|Nothing/.test(t), t.slice(0, 160)); }
  await p.keyboard.press("Control+k"); await W(p, 200); await p.fill("#cmdkQ", "insert graph"); await W(p, 150); const z = await first(p), on = await p.locator("#cmdkL .cmdk-i.on").count(); check("a command that cannot run now says why, and Enter runs no other in its place", z.name === "Inset" && /Zoom to the region first/.test(await p.locator("#cmdkL .cmdk-i").first().innerText()) && !on, J([z, on])); await p.keyboard.press("Escape"); await W(p, 200);
  // 3 values: two degrees of freedom, whose χ² has p = exp(−χ²/2) above it
  await pickFiles(p, [["len.csv", "Length (mm)\n9.9\n10.4\n10.9\n"]]); await W(p, 600); await p.click("#impGo"); await W(p, 1000); await run(p, "One-Sample Test for Variance");
  check("one sample: the SD and the side are asked, the tests between columns are not", await p.locator("#aVs").isVisible() && await p.locator("#aAlt").isVisible() && !await p.locator("#aV_bf").isVisible());
  await p.fill("#aVs", "0"); check("an SD of 0 cannot be tested against", await p.locator("#formOk").isDisabled()); await p.fill("#aVs", "0.25"); await p.selectOption("#aAlt", "greater"); await p.click("#formOk"); await W(p, 900);
  const r = await read(p, () => { const c = sheetCols(curSheet()).filter(q => q.ana), v = n => { const q = c.find(x => x.name === n); return q ? q.data[0] : null; }; return { n: v("N"), sd: v("SD"), x2: v("χ²"), p: v("p"), names: c.map(q => q.name) }; });
  check("its sheet: N, SD, χ² = 2·(0.5/0.25)² = 8 and p = exp(−4)", r.n === 3 && Math.abs(r.sd - 0.5) < 1e-12 && Math.abs(r.x2 - 8) < 1e-12 && Math.abs(r.p - Math.exp(-4)) < 1e-14, J(r));
  await p.click("#undoBtn"); await W(p, 500); check("one undo step", !await read(p, () => (P().ana || []).length));
}, { vw: { width: 1440, height: 900 }, timeout: 60000 });
await done();
