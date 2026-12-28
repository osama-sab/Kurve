/* The same spots from scan to scan (FIJI_SPEC F.8b, the user's choice of 26.12): "Kurve would match the spots across your confocal scans, show
   how far the sample drifted between them, and line the scans up". A person scanned one place of a sample five times in an hour and a half
   and opens the five files. Plugins › Tracking › Follow spots… has them ticked with their times; what cannot be done is refused in words.
   Each spot gets a number that is its own in every scan, though one was dark for a scan and one moved away by itself; the drift comes with
   its errors, and is plotted, as are the heights. A cell typed over is followed and undone; the project comes back from a reload; a scan
   deleted is said. Then Align scans… on the same files and one of another place, which is left apart; the aligned stack goes into Z project.
   Then the emitters of a scan that glows, asked for by their size; and the dialogs at 1024 and 390 px.
   Usage: node tools/flows/follow.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here, FILE } from "./lib.mjs";
import { plane } from "./scans.mjs";
import { loadKurve } from "../ref/run.mjs";

const K = loadKurve(FILE), FS = K("followSpots"), LS = K("layScans"), MA = K("matAxis");
const { check, page, done, ready } = await start();
// one place, twelve emitters 0.3 µm wide: number 5 dark in the third scan, number 9 moving 0.12 µm a scan by itself; the drift of each scan
const E = [[13.2, -1.8, 120], [15.1, -2.1, 60], [17.4, -1.5, 90], [19.0, -0.4, 70], [12.9, 0.4, 45], [14.6, 0.9, 150], [16.5, 1.6, 55], [18.3, 2.2, 100], [13.6, 3.0, 80], [15.9, 3.7, 65], [17.6, 4.2, 110], [12.8, 4.4, 50]];
const D = [[0, 0], [0.12, -0.08], [0.31, -0.2], [0.47, -0.33], [0.7, -0.5]], AT = ["1405-31", "1420-02", "1441-47", "1502-10", "1530-55"], MIN = [0, 871 / 60, 2176 / 60, 3399 / 60, 5124 / 60];
const files = D.map(([dx, dy], k) => plane(`20261120-${AT[k]}_confocal_xy_image_Dev1Ctr0.dat`, { E: E.map((e, i) => [e[0] + dx + (i === 8 ? 0.12 * k : 0), e[1] + dy, i === 4 && k === 2 ? 0 : e[2], 0.3, 0.3]), seed: 11 + k }));
const other = plane("20261120-1610-00_confocal_xy_image_Dev1Ctr0.dat", { E: [[12.6, -2.4, 110], [14.2, -0.6, 90], [16.9, -2.2, 70], [18.8, 1.1, 120], [15.5, 1.9, 60], [13.1, 2.2, 100], [17.2, 3.1, 80], [14.8, 4.3, 90]].map(e => [...e, 0.3, 0.3]), seed: 31 });
const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const act = async (p, words) => { await p.locator("#w-res [data-anaact]", { hasText: ex(words) }).first().click(); await W(p, 1300); };
const msg = p => p.locator("#aTKmsg").innerText();
const tab = async (p, b) => { const t = p.locator(`#tabs .tk[data-tk="mx-${b.bid}"]`); if (await t.isVisible()) await t.click(); else await p.locator("#xplTree .xr", { hasText: b.name }).first().click(); await W(p, 500); };   // its tab, or its row in the tree where the tabs are too many
const scans = p => read(p, () => P().mats.filter(b => !b.sheets[0].ana).map(b => { const s = b.sheets[0]; return { bid: b.id, sid: s.id, name: b.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z }; }));
const result = (p, kind) => read(p, kind => { const a = (P().ana || []).filter(a => a.kind === kind).pop(); if (!a) return null; const c = {}; P().cols.filter(q => q.ana === a.id).forEach(q => { c[q.ak] = { name: q.name, role: q.role, of: q.of, id: q.id, v: q.data.slice(), t: q.txt ? Object.assign({}, q.txt) : null }; }); const r = a.res && a.res.report;
  return { id: a.id, p: a.p, c, err: a.res && a.res.err || null, notes: a.res && a.res.notes || [], method: r && r.method || "", trk: r && r.trk || null, heads: r ? r.sections.map(s => s.title) : [], stack: (P().mats.find(b => b.sheets.some(s => s.ana === a.id)) || { sheets: [] }).sheets.map(s => ({ name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, meta: s.meta, z: s.z })), graphs: P().graphs.length }; }, kind);
const engine = (S, o) => FS(S.map(s => ({ nx: s.nx, ny: s.ny, xs: MA(s.x, s.nx), ys: MA(s.y, s.ny), z: s.z, noise: "rate", t: 0.01 })), o);
const near = (a, b, t) => a != null && b != null && Math.abs(a - b) <= t;
const same = (r, w) => !!r && !r.err && w.scans.every((q, k) => near(r.c.dx.v[k], q.dx, 1e-9) && near(r.c.dy.v[k], q.dy, 1e-9) && (k ? near(r.c.sdx.v[k], q.sx, 1e-9) : r.c.sdx.v[k] == null)) && r.c.id.v.filter(v => v != null).length === w.tracks.length && w.tracks.every((t, i) => near(r.c.x.v[i], t.x, 1e-9) && near(r.c.h.v[i], t.obs.reduce((s, q) => s + q.h, 0) / t.obs.length, 1e-6));
const cyan = (p, bid) => read(p, bid => { const c = document.querySelector(`#w-mx-${bid} .mximg canvas`), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 60 && d[i + 1] > 200 && d[i + 2] > 200) n++; return n; }, bid);

await page("One place scanned five times: which spot is which, and how far the sample drifted", async p => {
  await pickFiles(p, files); await W(p, 1800); const S0 = await scans(p);
  check("five scans open, a tab each, and the tabs show which is which", S0.length === 5 && (await p.locator("#tabs .tk .nm2").allTextContents()).join() === AT.join(), (await p.locator("#tabs .tk").allTextContents()).join("|"));
  await menu(p, "plugins", "Tracking", "Follow spots…"); await W(p, 900);
  check("all five are ticked, each with the time its file gives", await p.locator(".scanpick input:checked").count() === 5 && (await p.locator(".scanpick .when").allTextContents()).join() === "14:05,14:20,14:41,15:02,15:30", (await p.locator(".scanpick .when").allTextContents()).join());
  check("the diameter is read from the scans, the noise is each file's own; it says how many spots that finds", await p.locator("#aTKd").inputValue() === "0.4" && await p.locator("#aTKn").inputValue() === "own" && /^5 scans: \d+, \d+, \d+, \d+, \d+ spots$/.test(await msg(p)), await msg(p));
  const refused = async (words, re) => { await W(p, 150); check(words, re.test(await msg(p)) && await p.locator("#formOk").isDisabled(), await msg(p)); };
  await p.locator('[data-scall=""]').click(); await refused("no scan ticked is refused in words", /Tick two scans or more/);
  await p.locator('[data-scall="1"]').click(); await p.fill("#aTKd", "wide"); await refused("a word for the diameter is refused", /diameter is a number/); await p.fill("#aTKd", "0.1"); await refused("a size under two cells is refused, with the least that goes", /smaller than two cells of .*0\.2\d+ at least/);
  await p.fill("#aTKd", "0.4"); await p.selectOption("#aTKn", "rate"); await refused("one shot noise for all asks for its pixel time", /pixel time/); await p.selectOption("#aTKn", "own");
  await p.locator(".sheet summary", { hasText: "Linking" }).click(); await p.fill("#aTKg", "1.5"); await refused("a part of a scan missing is refused", /whole number/); await p.fill("#aTKg", "2"); await W(p, 300);
  await p.click("#formOk"); await p.locator('#w-res [data-anaact="drift"]').waitFor({ timeout: 15000 }); await W(p, 500);
  const r = await result(p, "trackspots"), w = engine(S0, { d: 0.4, snr: 5, gap: 2, min: 2 });
  check("Results opens by itself: Drift, Scans, Spots", r.heads.join() === "Drift,Scans,Spots", r.heads.join()); check("each number is the engine's", same(r, w), JSON.stringify([r.err, w.scans.map(q => q.dx), r.c.dx.v]));
  check("the shifts are the ones the sample made, within three of their errors, and the errors are a few nanometres", D.every(([x, y], k) => !k || near(r.c.dx.v[k], x, 3 * r.c.sdx.v[k]) && near(r.c.dy.v[k], y, 3 * r.c.sdy.v[k]) && r.c.sdx.v[k] < 0.01), JSON.stringify([r.c.dx.v.slice(0, 5), r.c.sdx.v.slice(0, 5)]));
  check("the time of each since the first, in minutes, is the axis of the shifts", /^Time \(min\)$/.test(r.c.tm.name) && r.c.tm.role === "x" && MIN.every((m, k) => near(r.c.tm.v[k], m, 1e-6)), JSON.stringify(r.c.tm));
  // which is which: every observation of a number is one emitter
  const who = (k, x, y) => E.findIndex((e, i) => Math.hypot(e[0] + D[k][0] + (i === 8 ? 0.12 * k : 0) - x, e[1] + D[k][1] - y) < 0.1);
  const at = r.trk.at, ids = S0.map(s => at[s.sid]), of = {}; ids.forEach((L, k) => L.forEach(([n, x, y]) => { (of[n] = of[n] || new Set()).add(who(k, x, y)); }));
  check("twelve spots, each number one emitter in every scan", Object.keys(of).length === 12 && Object.values(of).every(s => s.size === 1 && !s.has(-1)) && new Set(Object.values(of).map(s => [...s][0])).size === 12, JSON.stringify(Object.entries(of).map(([n, s]) => [n, ...s])));
  const n5 = +Object.keys(of).find(n => of[n].has(4)), n9 = +Object.keys(of).find(n => of[n].has(8));
  check("the one dark in the third scan keeps its number through it", ids[2].every(q => q[0] !== n5) && ids[3].some(q => q[0] === n5) && r.c.ns.v[n5 - 1] === 4);
  check("the one that moved by itself is left out of the drift, and said to be, its own move 0.48 µm within three errors", r.notes.some(t => t.includes(`spot ${n9} (in`)) && near(r.c.own.v[n9 - 1], 0.48, 3 * r.c.so.v[n9 - 1]), JSON.stringify([r.notes, r.c.own.v[n9 - 1], r.c.so.v[n9 - 1]]));
  check("every scan is ringed with its spots", await (async () => { for (const s of S0) { await tab(p, s); if (!(await cyan(p, s.bid) > 300)) return false; } return true; })());
  await act(p, "Show the spots"); check("Show the spots brings the first scan forward", await p.locator(`#tabs .tk.front[data-tk="mx-${S0[0].bid}"]`).count() === 1);
  // the graphs, one step each
  await act(p, "Plot the drift"); let g = await read(p, () => { const g = P().graphs[P().graphs.length - 1]; return { n: P().graphs.length, cols: g.cols.map(id => P().cols.find(c => c.id === id).ak), y: g.plot.ax && g.plot.ax.y && g.plot.ax.y.title, bars: document.querySelectorAll("#plot [data-err], #plot .err, #plot path[data-errb]").length, text: document.querySelector("#plot").textContent }; });
  check("Plot the drift: X and Y against the time, titled", g.n === 1 && g.cols.join() === "dx,dy" && g.y === "Shift (µm)" && /Time/.test(g.text), JSON.stringify(g));
  await act(p, "Plot the heights"); g = await read(p, () => { const g = P().graphs[P().graphs.length - 1]; return { n: P().graphs.length, k: g.cols.length, y: g.plot.ax.y.title }; }); check("Plot the heights: a curve a spot", g.n === 2 && g.k === 12 && g.y === "Height (c/s)", JSON.stringify(g));
  await p.keyboard.press("Control+z"); await W(p, 800); check("one Ctrl+Z takes the graph away again", await read(p, () => P().graphs.length) === 1);
  // the scan changes, and so does the result
  await tab(p, S0[1]); const w1 = p.locator(`#w-mx-${S0[1].bid}`); await w1.locator('[data-mxv="cells"]:visible').click(); await W(p, 400); await w1.locator(".mxval").click(); await w1.locator(".mxval").fill("90000"); await w1.locator(".mxval").press("Enter"); await W(p, 3500);
  const S1 = await scans(p), r1 = await result(p, "trackspots"); check("a cell typed over in the second scan is followed", S1[1].z.some((v, i) => v !== S0[1].z[i]) && same(r1, engine(S1, { d: 0.4, snr: 5, gap: 2, min: 2 })) && r1.c.nf.v[1] === r.c.nf.v[1] + 1, JSON.stringify([r1.c.nf.v, r.c.nf.v]));
  await p.keyboard.press("Control+z"); await W(p, 3500); check("undone, the numbers are the first ones again", same(await result(p, "trackspots"), w));
  await W(p, 900); await p.reload(); await ready(p); await W(p, 1500); check("a reload keeps them", same(await result(p, "trackspots"), w));
  // a scan deleted
  await p.locator("#xplTree .xr", { hasText: AT[4] }).first().click({ button: "right" }); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^\s*Delete/ }).last().click(); await W(p, 500); await p.click("#dlgOk"); await W(p, 1200);
  const gone = await scans(p); check("one of the scans deleted: the result says so and keeps its numbers", gone.length === 4 && /scans has been deleted/.test(await read(p, () => { const a = P().ana.find(a => a.kind === "trackspots"); return a.res.err || ""; }) || await p.locator("#w-res").innerText().catch(() => "")) && (await result(p, "trackspots")).c.dx.v.length >= 5, JSON.stringify([gone.length, (await result(p, "trackspots")).err]));
});

await page("The scans laid on each other, one of another place among them", async p => {
  await pickFiles(p, [files[3], other, files[0], files[4], files[1], files[2]]); await W(p, 1800); const S0 = (await scans(p)).sort((a, b) => a.name < b.name ? -1 : 1);
  await menu(p, "plugins", "Registration", "Align scans…"); await W(p, 900);
  check("the six are offered in the order they were taken, however they were opened", (await p.locator(".scanpick .when").allTextContents()).join() === "14:05,14:20,14:41,15:02,15:30,16:10" && /^6 scans$/.test(await msg(p)), await msg(p));
  await p.click("#formOk"); await p.locator('#w-res [data-anaact="open"]').waitFor({ timeout: 15000 }); await W(p, 800);
  const r = await result(p, "alignscans"), w = LS(S0.map(s => ({ nx: s.nx, ny: s.ny, xs: MA(s.x, s.nx), ys: MA(s.y, s.ny), z: s.z, noise: "rate", t: 0.01 })), { d: r.p.d, errors: true });
  check("each shift is the engine's", !r.err && w.D.every((q, k) => q ? near(r.c.dx.v[k], q.dx, 1e-9) && near(r.c.dy.v[k], q.dy, 1e-9) : r.c.dx.v[k] == null), JSON.stringify([r.err, r.c.dx.v]));
  check("they are the sample's, within three of their errors", D.every(([x, y], k) => !k || near(r.c.dx.v[k], x, 3 * r.c.sdx.v[k] + 0.003) && near(r.c.dy.v[k], y, 3 * r.c.sdy.v[k] + 0.003)), JSON.stringify([r.c.dx.v, r.c.sdx.v]));
  check("the scan of another place is left apart, by its name", r.c.dx.v[5] == null && r.notes.some(t => /1610-00.*fits none of the others/.test(t)), JSON.stringify(r.notes));
  check("a stack of five, on the first one's cells, each at its time", r.stack.length === 5 && r.stack.every((s, k) => s.nx === 64 && JSON.stringify(s.x) === JSON.stringify(S0[0].x) && near(+s.meta["Time (min)"], MIN[k], 1e-6)), JSON.stringify(r.stack.map(s => [s.name, s.nx, s.meta])));
  check("empty where a scan does not reach, whole where it does", r.stack[0].z.every(v => v != null) && r.stack[4].z.filter(v => v == null).length > 64 * 5 && r.stack[4].z.filter(v => v == null).length < 64 * 16, r.stack[4].z.filter(v => v == null).length);
  check("its window is in front, the slider at the first of five", await p.locator(".mxstk:visible .mxzlab").innerText().then(t => /1\/5.*Time = 0 min/.test(t)), await p.locator(".mxstk:visible").innerText().catch(() => ""));
  await menu(p, "image", "Stacks", "Z project…"); await W(p, 500); await p.selectOption("#aZPm", "sum").catch(() => {}); await p.locator("#aZPo").selectOption("sum").catch(() => {}); await p.click("#formOk"); await W(p, 1500);
  const z = await read(p, () => { const a = P().ana.filter(a => a.kind === "ijzproject").pop(), b = a && P().mats.find(b => b.sheets.some(s => s.ana === a.id)); return b ? { n: b.sheets[0].z.filter(v => v != null).length, max: b.sheets[0].z.reduce((m, v) => v != null && v > m ? v : m, 0), err: a.res.err || null } : null; });
  check("Z project takes it as it is", !!z && !z.err && z.n > 2000 && z.max > 10000, JSON.stringify(z));
  const n0 = (await read(p, () => P().mats.length)); for (let i = 0; i < 2; i++) { await p.keyboard.press("Control+z"); await W(p, 700); } check("two steps back, neither is there", await read(p, () => (P().ana || []).length) === 0 && await read(p, () => P().mats.length) === n0 - 2);
});

await page("Every emitter of a scan that glows, asked for by its size", async p => {
  const glow = plane("20261120-1700-00_confocal_xy_image_Dev1Ctr0.dat", { E: E.map(e => [e[0], e[1], e[2], 0.3, 0.3]), bg: (x, y) => 15 + 260 * Math.exp(-4 * Math.log(2) * ((x - 15) ** 2 + (y - 1.5) ** 2) / 16) + 200 * Math.exp(-4 * Math.log(2) * ((x - 18) ** 2 + (y + 1) ** 2) / 9), seed: 41, step: 0.1, nx: 82 });
  await pickFiles(p, [glow]); await W(p, 1500); await menu(p, "confocal", "Objective test…"); await W(p, 700); await p.locator('[data-obm="all"]:visible').click();
  const count = async () => { for (let i = 0; i < 60; i++) { const t = await p.locator('.mxob:visible [data-obv="count"]').innerText(); if (t && !/Fitting/.test(t)) return t; await W(p, 300); } return ""; }, t0 = await count();
  check(`with the size read from the scan, the glow is taken for the emitters: “${t0}”`, !/1[0-3] counted/.test(t0), t0);
  await p.locator('.mxob:visible details[data-obd="set"] summary').click(); await W(p, 300); const f = p.locator('.mxob:visible [data-obn="emz"]'); check("Spots about stands in Fit and search, empty: From the scan", await f.getAttribute("placeholder") === "From the scan" && await f.inputValue() === "");
  await f.fill("0"); await f.press("Enter"); await W(p, 300); const said = await read(p, () => document.querySelector("#toastMsg").textContent); check("a size of nothing is refused in words", /above 0/.test(said) && await f.inputValue() === "", said + "|" + await f.inputValue());
  await p.locator('.mxob:visible [data-obs="ft"]').selectOption("peak"); await f.fill("0.3"); await f.press("Enter"); await W(p, 500); const t1 = await count();
  const rows = await p.locator('.mxob:visible [data-obv="list"] tbody tr').count(), mean = await p.locator('.mxob:visible [data-obv="avg"] tbody tr').first().innerText();
  check(`0.3 µm typed: “${t1}”, along x ${mean.replace(/\s+/g, " ")}`, /^1[12] emitters, 1[012] counted/.test(t1) && rows >= 11 && near(+/0\.\d+/.exec(mean)[0], 0.3, 0.025), t1);
  check("the fold says so while it is shut", /about 0\.3 µm/.test(await p.locator('.mxob:visible [data-obv="sets"]').textContent()));
  await p.locator('.mxob:visible [data-oba="plot"]').click(); await W(p, 1200); const c = await read(p, () => { const s = P().sheets[P().sheets.length - 1]; return (P().cols.find(c => c.sheet === s.id && /fitted by/.test(c.comm || "")) || {}).comm || ""; });
  check("a copy plotted says how they were found", /spots of about 0\.3 µm/.test(c), c);
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The two dialogs at ${w} px`, async p => {
  await p.setViewportSize({ width: w, height: h }); await pickFiles(p, files); await W(p, 1800);
  for (const [sub, name] of [["Tracking", "Follow spots…"], ["Registration", "Align scans…"]]) { await menu(p, "plugins", sub, name); await W(p, 900); if (sub === "Tracking") { await p.locator(".sheet summary", { hasText: "Linking" }).click(); await W(p, 200); }
    const f = await read(p, () => { const m = [...document.querySelectorAll(".modal")].find(m => !m.hidden), s = m.querySelector(".sheet") || m, r = s.getBoundingClientRect(), ok = document.querySelector("#formOk").getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth, over: document.documentElement.scrollWidth > innerWidth + 1, ok: ok.bottom <= innerHeight + 1 && ok.top > 0, cut: [...s.querySelectorAll("label,.when,button")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 2).map(e => e.textContent.trim()) }; });
    check(`${name} fits the screen, nothing cut, its button in reach`, f.l >= 0 && f.r <= f.w + 1 && !f.over && !f.cut.length && f.ok, JSON.stringify(f)); if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `follow-${sub}-${w}.png`) }); await p.keyboard.press("Escape"); await W(p, 300); }
});
await done();
