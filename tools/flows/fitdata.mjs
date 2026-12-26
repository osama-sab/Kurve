/* A fit is data (FIT2_SPEC 4.9). The user on 26.12: "why can I not do analysis operations on the fits? Nor can I use for the other tools
   such as the x-y lines, it appears as an extra visual, not some data that I can operate on." A person fits two samples one after the
   other on one graph, both fits stay; reads one with the X-Y lines and the Reader; differentiates it, integrates it, transforms it,
   subtracts it from the other sample; puts its peaks on graphs of their own; fits again and everything follows; takes the fit off and
   puts it back. Every number against the formula worked out here from the fitted parameters.
   Usage: node tools/flows/fitdata.mjs [kurve.html] */
import { start, read, W, menu, openProjectFile, dropFiles, reveal, ctxItem, FIX } from "./lib.mjs";

const { check, page, done, ready } = await start();
const J = JSON.stringify, num = t => parseFloat(String(t).trim().replace(/−/g, "-")), near = (a, b, r = 1e-3) => Math.abs(a - b) <= r * Math.max(Math.abs(b), 1e-9);
// Two samples on one X: a peak on a level each, counted noise.
const G = (x, y0, A, c, s) => y0 + A * Math.exp(-((x - c) ** 2) / (2 * s * s));
const rand = k => { const r = () => (k = (k * 16807) % 2147483647) / 2147483647; return () => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); };
const TWO = (() => { const g = rand(11), rows = ["Raman shift (cm-1),Before (counts),After (counts)"]; for (let i = 0; i <= 320; i++) { const x = 600 + 0.5 * i, a = G(x, 300, 9000, 668, 4.7), b = G(x, 500, 5200, 701, 6.1); rows.push([x, Math.round(a + Math.sqrt(a) * g()), Math.round(b + Math.sqrt(b) * g())].join()); } return ["two_samples.csv", rows.join("\n")]; })();
const fit = p => p.locator("#pane-fit"), tab = async (p, name) => { await p.locator("#dockBar [data-dtab]", { hasText: name }).click(); await W(p, 400); };
const setup = async (p, file = TWO) => { p.setDefaultTimeout(8000); await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await dropFiles(p, p.locator("#ws"), [file]); await W(p, 700);
  await p.locator("#toast button:visible, #sbMsg button:visible", { hasText: /^Plot/ }).first().click(); await W(p, 1200); };
// The two columns and their fits as the project holds them.
const FITS = p => read(p, () => { const o = {}; P().cols.filter(c => c.role === "y" && !c.src && /^(Before|After)$/.test(c.name)).forEach(c => { const f = P().fit && P().fit.onCol === c.id ? P().fit : (P().fitKeep || {})[c.id]; o[c.name] = f ? { p: f.params, r: f.range, at: f.at, id: c.id } : null; }); return o; });
const fitCol = async (p, name, model) => { await fit(p).locator("#fwCol").selectOption({ label: name }); await W(p, 500);
  if (model) { await fit(p).locator("#model").click(); await W(p, 300); await p.locator(".fpick.mpick input").first().fill(model); await W(p, 300); await p.keyboard.press("Enter"); await W(p, 500); }
  await fit(p).locator("#doFit").click(); await W(p, 1000); await tab(p, "Fit"); };
// A press on the graph in front where a fit's line runs, at an X: from its own drawn path.
const subj = p => p.locator("#sbSubj").innerText();
const onLine = async (p, part, x) => { const q = await read(p, ([part, x]) => { const g = document.querySelector(`#plot path[data-fitl$="_${part}"]`); if (!g) return null; const n = g.getTotalLength(), m = g.getScreenCTM(); let best = null; const L = document.querySelector("#plot").getBoundingClientRect(); for (let i = 0; i <= 600; i++) { const z = g.getPointAtLength(n * i / 600), s = { x: z.x * m.a + m.e, y: z.y * m.d + m.f }; if (!best || Math.abs((s.x - L.x) / L.width - x) < Math.abs((best.x - L.x) / L.width - x)) best = s; } return best; }, [part, x]); if (!q) return null; await p.mouse.click(q.x, q.y); await W(p, 600);
  // Where the data run under the line the first press takes them; pressed again, the fit.
  for (let k = 0; k < 3 && !/ (Fit|Peak|Baseline)[^]* of /.test(await subj(p)); k++) { await p.mouse.click(q.x, q.y); await W(p, 600); } return q; };

await page("Two samples fitted one after the other: both fits kept, drawn and read", async (p, ctx) => {
  await setup(p); await menu(p, "analyze", "Curve fit…"); await W(p, 600);
  await fitCol(p, "Before", "gaussian"); await fitCol(p, "After", "gaussian"); let F = await FITS(p);
  check("each column has its own fit, near what it was made from", F.Before && F.After && Math.abs(F.Before.p[2] - 668) < 0.2 && Math.abs(F.After.p[2] - 701) < 0.3, J(F));
  check("both are drawn on the graph", await p.locator("#plot path[data-fitl]").count() === 2, await p.locator("#plot path[data-fitl]").count());
  await fit(p).locator("#fwCol").selectOption({ label: "Before" }); await W(p, 500);
  check("back on Before: its fitted values stand in the panel", Math.abs(num((await fit(p).locator(".ptab.pg tbody tr").nth(2).locator("td.res").first().innerText())) - F.Before.p[2]) < 0.01, await fit(p).locator(".ptab.pg tbody tr").nth(2).innerText());
  // the X-Y lines
  await p.click('#modeSeg [data-mode="cross"]'); await W(p, 400); await p.locator("#rdXv").fill("672"); await p.keyboard.press("Enter"); await W(p, 400);
  const rows = () => read(p, () => [...document.querySelectorAll("#rdCard .rdtab tbody tr")].map(r => [...r.children].map(c => c.textContent.trim()))); let R = await rows(), at = n => R.find(r => r[0] === n);
  check("X-Y lines at 672: four rows, the two curves and their two fits", R.length === 4 && at("Fit of Before") && at("Fit of After"), J(R));
  check("the fit's value there is the formula's", near(num(at("Fit of Before")[1]), G(672, ...F.Before.p), 1e-4) && near(num(at("Fit of After")[1]), G(672, ...F.After.p), 1e-4), J([R, G(672, ...F.Before.p)]));
  await p.locator("#rdYv").fill("3000"); await p.keyboard.press("Enter"); await W(p, 400); R = await rows(); const xs = at("Fit of Before")[2].split(",").map(num), half = Math.sqrt(2 * Math.log(F.Before.p[1] / (3000 - F.Before.p[0]))) * F.Before.p[3];
  check("…and where it takes 3000: both sides of the peak", xs.length === 2 && near(xs[0], F.Before.p[2] - half, 1e-4) && near(xs[1], F.Before.p[2] + half, 1e-4), J([xs, F.Before.p[2] - half, F.Before.p[2] + half]));
  // the Reader
  await p.click('#modeSeg [data-mode="reader"]'); await W(p, 300); await p.locator("#rdCv").selectOption({ label: "Fit of After" }); await W(p, 300); await p.locator("#rdFv").fill("701"); await p.keyboard.press("Enter"); await W(p, 400);
  const v = await read(p, () => ["n", "x", "y"].map(k => document.querySelector(`#rdCard [data-rdv="${k}"]`).textContent)); check("the Reader steps along the fit: its point nearest 701, no row of the sheet", !/row/.test(v[0]) && Math.abs(num(v[1]) - 701) < 0.1 && near(num(v[2]), G(num(v[1]), ...F.After.p), 1e-5), J(v));
  await p.click('#modeSeg [data-mode="zoom"]'); await W(p, 300);
  await p.reload(); await ready(p); await W(p, 1200); F = await FITS(p); check("after a reload both fits are there and drawn", !!F.Before && !!F.After && await p.locator("#plot path[data-fitl]").count() === 2);
});

await page("The fitted curve pressed: Data's and Analyze's commands act on it", async p => {
  await setup(p); await menu(p, "analyze", "Curve fit…"); await W(p, 600); await fitCol(p, "Before", "gaussian"); let F = await FITS(p); const [y0, A, c, s] = F.Before.p;
  const hit = await onLine(p, "fit", 0.9); check("the status bar says what the commands act on", (await subj(p)) === "Working on Fit of Before", await subj(p) + J(hit));
  await menu(p, "analyze", "Calculus", "Derivative"); await W(p, 600);
  check("Derivative opens on the fit", (await read(p, () => { const s = document.querySelector("#tlCol"); return s.selectedOptions[0].textContent; })) === "Fit of Before", await read(p, () => document.querySelector("#tlCol").selectedOptions[0].textContent));
  await p.locator('[data-tldest="new"]').click(); await W(p, 200); await p.locator("#tlOk").click(); await W(p, 1200);
  let d = await read(p, () => { const c = activeYCol(), d = finalOf(c); return { n: c.name, max: Math.max(...d.y), at: d.x[d.y.indexOf(Math.max(...d.y))], len: d.x.length }; });
  check("its derivative on a graph of its own: the steepest rise a σ before the centre", near(d.max, A / s * Math.exp(-0.5), 5e-3) && Math.abs(d.at - (c - s)) < 0.3 && d.len >= 1000, J([d, A / s * Math.exp(-0.5), c - s]));
  check("the sheet's column has no step of it", await read(p, () => P().cols.filter(c => c.name === "Before" && !c.src).every(c => !(c.pipe || []).length)));
  await p.keyboard.press("Control+z"); await W(p, 700); check("Ctrl+Z: the derivative and its graph gone, the fit still there", await read(p, () => !P().cols.some(c => /derivative/i.test(c.name)) && !!P().fit));
  // an analysis
  await onLine(p, "fit", 0.9); await menu(p, "analyze", "Calculus", "Definite integral"); await W(p, 500);
  const L = await read(p, () => [...document.querySelectorAll("#formBody .anarow")].map(r => [r.textContent.trim().replace(/\s+/g, " "), r.querySelector("input").checked]));
  check("Definite integral lists the fit's curves, the fit ticked", L.some(r => r[0].startsWith("Fit of Before") && r[1]) && L.some(r => r[0].startsWith("Residuals of Before") && !r[1]) && L.filter(r => r[1]).length === 1, J(L));
  await p.locator("#formOk").click(); await W(p, 1000);
  const I = await read(p, () => { const a = anaList().slice(-1)[0], q = k => P().cols.find(c => c.ana === a.id && c.ak === k); return { name: a.name, trap: q("trap").data[0], simp: q("simp").data[0], col: q("col").txt[0] }; });
  const area = y0 * 160 + A * s * Math.sqrt(2 * Math.PI); check(`the area under it, on a result sheet: ${area.toFixed(0)}`, I.col === "Fit of Before" && near(I.simp, area, 1e-6) && near(I.trap, area, 1e-4), J([I, area]));
});

await page("What the fit is on the graph: its menu, a curve, integrated, refitted, removed", async p => {
  await setup(p); await menu(p, "analyze", "Curve fit…"); await W(p, 600); await fitCol(p, "Before", "gaussian"); await fitCol(p, "After", "gaussian"); let F = await FITS(p);
  // right-click: values to a sheet
  const q = await onLine(p, "fit", 0.9); await p.mouse.click(q.x, q.y, { button: "right" }); await W(p, 400); const nm = (await subj(p)).replace("Working on ", "");
  check("a right-click on the line is the fit's own menu, named", (await p.locator(".menu:visible").first().innerText()).includes(nm), (await p.locator(".menu:visible").first().innerText()).slice(0, 200));
  await ctxItem(p, "Values to a sheet"); await W(p, 900); const who = nm.replace("Fit of ", ""), P0 = F[who].p;
  let V = await read(p, () => { const a = anaList().slice(-1)[0]; return P().cols.filter(c => c.ana === a.id).map(c => ({ n: c.name, r: c.role, len: c.data.length, a: c.data[0], m: Math.max(...c.data.filter(v => v != null)) })); });
  check("X and the fit's curve, then the residuals on the data's own X, in columns", V.map(c => c.r).join("") === "xyxy" && V[0].len >= 1000 && V[2].len === 321 && near(V[1].m, P0[0] + P0[1], 1e-3), J(V));
  await p.keyboard.press("Control+z"); await W(p, 700);
  // subtracted from the other sample: From fits in the list, never its own
  await menu(p, "data", "Transform", "Column arithmetic"); await W(p, 600); await p.locator("#tlCol").selectOption({ label: "Before" }); await W(p, 400);
  const O = await read(p, () => { const s = [...document.querySelectorAll("#pane-tool select:not(#tlCol)")].find(s => [...s.options].some(o => /Fit of/.test(o.textContent))); return s ? { col: document.querySelector("#tlCol").selectedOptions[0].textContent, groups: [...s.querySelectorAll("optgroup")].map(g => g.label), fits: [...s.options].map(o => o.textContent).filter(t => /Fit of/.test(t)) } : null; });
  check("the column to subtract: From fits, without the column's own fit", !!O && O.fits.length === 1 && !O.fits[0].includes(O.col), J(O));
  const other = O.fits[0], ref = p.locator("#pane-tool select:not(#tlCol)", { has: p.locator("option", { hasText: "Fit of" }) }).last(); await ref.selectOption({ label: other }); await W(p, 400);
  await p.locator('[data-tldest="new"]').click(); await W(p, 200); await p.locator("#tlOk").click(); await W(p, 1000);
  const S1 = await read(p, () => { const c = activeYCol(), d = finalOf(c), s = colById(c.src), e = finalOf(s); const k = d.x.indexOf(650); return { x: d.x[k], y: d.y[k], was: e.y[e.x.indexOf(650)], src: s.name }; }), o = F[other.replace("Fit of ", "")].p;
  check("one sample less the other's fit, on a graph of its own", near(S1.was - S1.y, G(650, ...o), 1e-3), J([S1, G(650, ...o)]));
});

await page("The fit made a curve: styled, integrated on the graph, and one undo", async p => {
  await setup(p); await menu(p, "analyze", "Curve fit…"); await W(p, 600); await fitCol(p, "Before", "gaussian"); const [y0, A, c, s] = (await FITS(p)).Before.p;
  const gid = await read(p, () => S.gid), q = await onLine(p, "fit", 0.9); await p.mouse.click(q.x, q.y, { button: "right" }); await W(p, 300); await ctxItem(p, "Make it a curve"); await W(p, 700);
  let g = await read(p, () => ({ cols: graphOf(S.gid).cols.map(k => colById(k).name), lines: document.querySelectorAll('#plot path[data-fitl$="_fit"]').length, leg: [...document.querySelectorAll("#plot [data-leg]")].length }));
  check("a curve of the graph, after its column, the line not drawn twice", J(g.cols) === J(["Before", "Fit of Before", "After"]) && g.lines === 0, J(g));
  await p.keyboard.press("Control+z"); await W(p, 600); g = await read(p, () => ({ cols: graphOf(S.gid).cols.length, stored: P().cols.some(c => c.from === "fit"), lines: document.querySelectorAll('#plot path[data-fitl$="_fit"]').length }));
  check("one Ctrl+Z: the line again, no column left behind", g.cols === 2 && g.lines === 1 && !g.stored, J(g));
  // Integrate, from the line itself
  await onLine(p, "fit", 0.9); await menu(p, "analyze", "Integrate…"); await W(p, 900);
  const I = await read(p, () => ({ gid: S.gid, act: activeYCol().name, cols: graphOf(S.gid).cols.map(k => colById(k).name) })); check("Integrate… with the fit selected works on it, on the same graph", I.gid === gid && I.act === "Fit of Before" && I.cols.includes("Fit of Before"), J(I));
  await p.locator("#w-integ button:visible, #dock button:visible", { hasText: "Around the peaks" }).first().click().catch(() => {}); await W(p, 700);
  const B = await read(p, () => [...document.querySelectorAll("#w-integ table tbody tr")].map(r => r.innerText.replace(/\s+/g, " "))); check("a band around its peak, measured", B.length >= 1 && /\d/.test(B.join()), J(B));
  // the panel for fits goes back to the column
  await menu(p, "analyze", "Curve fit…"); await W(p, 700); check("Curve fit… goes back to the column fitted", (await read(p, () => activeYCol().name)) === "Before" && await fit(p).locator("#doFit").isVisible());
  // fitted again: the curve follows
  await fit(p).locator("#fwX0").fill("640"); await fit(p).locator("#fwX0").press("Tab"); await W(p, 300); await fit(p).locator("#doFit").click(); await W(p, 1000);
  const R = await read(p, () => { const c = P().cols.find(c => c.from === "fit"), d = finalOf(c); return [d.x[0], d.x[d.x.length - 1], P().fit.range]; }); check("a new fit from 640: the curve follows it", Math.abs(R[0] - R[2][0]) < 1e-9 && R[0] >= 639.9 && R[1] === 760, J(R));
  // taken off, and back
  await tab(p, "Fit"); await fit(p).locator("#clrFit").click(); await W(p, 700); let z = await read(p, () => ({ fit: !!P().fit, c: P().cols.some(c => c.from === "fit"), g: graphOf(S.gid).cols.length })); check("the fit removed: its curve goes with it", !z.fit && !z.c && z.g === 2, J(z));
  await p.locator("#plot").click({ position: { x: 5, y: 5 } }); await p.keyboard.press("Control+z"); await W(p, 700); z = await read(p, () => ({ fit: !!P().fit, c: P().cols.some(c => c.from === "fit"), g: graphOf(S.gid).cols.length })); check("Ctrl+Z: both back", z.fit && z.c && z.g === 3, J(z));
});

// Three peaks on a slope.
const THREE = (() => { const g = rand(5), L4 = 4 * Math.log(2), rows = ["Raman shift (cm-1),Mix (counts)"]; for (let i = 0; i <= 320; i++) { const x = 600 + 0.5 * i, m = 300 + 0.4 * (x - 600) + [[640, 5200, 9], [668, 9100, 11], [712, 3600, 14]].reduce((a, [c, A, w]) => a + A * Math.exp(-L4 * ((x - c) / w) ** 2), 0); rows.push(`${x},${Math.round(m + Math.sqrt(m) * g())}`); } return ["mix.csv", rows.join("\n")]; })();
await page("A peak fit: each peak and the baseline a curve of its own", async p => {
  await setup(p, THREE); await menu(p, "analyze", "Peak fit…"); await W(p, 700); await fit(p).locator("#pfV").fill("20"); await fit(p).locator("#pfV").press("Tab"); await W(p, 600); await fit(p).locator("#pfUse").click(); await W(p, 500); await fit(p).locator("#doPeakFit").click(); await W(p, 1300);
  const T = await read(p, () => { const f = P().fit, n = f.spec.peaks.length, b = f.params.length - 3 * n; return f.spec.peaks.map((q, k) => f.params.slice(b + 3 * k, b + 3 * k + 3)); }), H = T.map(([, a, w]) => a / (w * Math.sqrt(Math.PI / (4 * Math.log(2)))));
  await p.click('#modeSeg [data-mode="cross"]'); await W(p, 300); await p.locator("#rdXv").fill("668"); await p.keyboard.press("Enter"); await W(p, 300);
  const R = await read(p, () => [...document.querySelectorAll("#rdCard .rdtab tbody th")].map(t => t.textContent.trim())); check("X-Y lines: the data, the fit, the baseline and the three peaks as drawn", J(R) === J(["mix", "Fit of mix", "Baseline of mix", "Peak 1 of mix + baseline", "Peak 2 of mix + baseline", "Peak 3 of mix + baseline"]) || J(R) === J(["Mix", "Fit of Mix", "Baseline of Mix", "Peak 1 of Mix + baseline", "Peak 2 of Mix + baseline", "Peak 3 of Mix + baseline"]), J(R));
  await p.click('#modeSeg [data-mode="zoom"]'); await W(p, 300);
  // a peak's line pressed on its side (its top has the dot that drags it), and its area by the analysis against the fitted one
  const q = await read(p, () => { const g = [...document.querySelectorAll("#plot path[data-fitl]")].filter(e => /_pk/.test(e.dataset.fitl))[2], n = g.getTotalLength(), m = g.getScreenCTM(); let top = null, best = null; const P = []; for (let i = 0; i <= 400; i++) { const z = g.getPointAtLength(n * i / 400); P.push(z); if (!top || z.y < top.y) top = z; } const y = (top.y + P[0].y) / 2; P.forEach(z => { if (z.x > top.x && (!best || Math.abs(z.y - y) < Math.abs(best.y - y))) best = z; }); return { x: best.x * m.a + m.e, y: best.y * m.d + m.f }; });
  for (let k = 0; k < 4 && !/Peak 3/.test(await subj(p)); k++) { await p.mouse.click(q.x, q.y); await W(p, 600); } check("the third peak's line pressed: Working on Peak 3", /Peak 3 of/.test(await subj(p)), await subj(p));
  await menu(p, "analyze", "Calculus", "Definite integral"); await W(p, 500); await p.locator("#formOk").click(); await W(p, 900);
  const I = await read(p, () => { const a = anaList().slice(-1)[0], c = P().cols.find(c => c.ana === a.id && c.ak === "simp"); return c.data[0]; }); check("the area under it alone, its baseline left out, is the fitted area", near(I, T[2][1], 1e-4), J([I, T[2][1]]));
  // Plot setup lists them
  await menu(p, "plot", "New plot…"); await W(p, 700); await p.locator("#psuSheet").selectOption("all"); await W(p, 400); const rows = await read(p, () => [...document.querySelectorAll("#psuCols tr[data-pc]")].map(r => r.querySelector(".psu-nm").textContent.trim()).filter(t => /^(Fit|Baseline|Peak \d|Residuals) of |less its baseline$/.test(t)));
  check("Plot setup lists the fit's curves under From fits", rows.length === 7, J(rows));
  for (const k of [1, 2]) await p.locator("#psuCols tr[data-pc]", { hasText: `Peak ${k} of` }).locator('input[data-prole="y"]').click(); await W(p, 400); await p.locator("#formOk").click(); await W(p, 1000);
  const N = await read(p, () => graphOf(S.gid).cols.map(k => { const d = finalOf(colById(k)); return Math.max(...d.y); })); check("two peaks on a graph of their own, their heights the fitted ones", N.length === 2 && near(N[0], H[0], 1e-3) && near(N[1], H[1], 1e-3), J([N, H]));
});
await done();
