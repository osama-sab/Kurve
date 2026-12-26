/* Spots found by their size on a scan that glows (FIJI_SPEC F.8a, the user's request of 25.12: "Fiji plugins, take example files for
   qudi scans that involve nv centers to compare them"). A person opens the confocal scan somebody took with qudi (tools/ref/qudi/real),
   a structure that glows with brighter places on it; Find maxima and the emitter table take the glow for spots. Fiji's Plugins menu on
   the window has Tracking, where TrackMate is; its dialog starts with the size read from the scan and the pixel time from the header.
   A size that means nothing is refused, a height asked for leaves the bright places, each ringed on the image; the positions are
   plotted with their errors; a cell typed over is followed, undone; the project comes back from a reload. Then the simulated scan of NV
   centres, whose emitters are known, and the dialog at 1024 and 390 px.
   Usage: node tools/flows/sizespots.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, menu, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const dat = (d, f) => [f, readFileSync(join(here, "..", "ref", "qudi", d, f), "utf8")];
const REAL = dat("real", "20230330-1113-04__confocal_xy_image_1.dat"), NV = dat("nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat");
const K = loadKurve(FILE), DS = K("detectSpots"), MA = K("matAxis"), TRUTH = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth;
const { check, page, done, ready } = await start();

const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
const toFront = async (p, bid) => { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (await b.count() && !/\bfront\b/.test(await b.getAttribute("class") || "")) { await b.click(); await W(p, 400); } };
async function plugin(p, bid) { await toFront(p, bid); await p.locator('.titlebar .mb[data-menu="plugins"]').click(); await W(p, 250); await item(p, "Tracking").hover(); await W(p, 350); await item(p, "Detect spots…").click(); await W(p, 700); }
const scan = p => read(p, () => { const b = P().mats[0], s = b.sheets[0]; return { bid: b.id, sid: s.id, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, xunit: s.xunit, zunit: s.zunit }; });
// The analysis's own columns by their keys, and its report
const result = p => read(p, () => { const a = (P().ana || []).filter(a => a.kind === "logspots").pop(); if (!a) return null; const c = {}; P().cols.filter(q => q.ana === a.id).forEach(q => { c[q.ak] = { name: q.name, unit: q.unit, data: q.data }; });
  return { id: a.id, p: a.p, cols: c, method: a.res && a.res.report && a.res.report.method || "", notes: a.res && a.res.notes || [], err: a.res && a.res.err || null, spt: a.res && a.res.report && a.res.report.spt && a.res.report.spt.spots.length }; });
const want = (s, p) => DS({ nx: s.nx, ny: s.ny, xs: MA(s.x, s.nx), ys: MA(s.y, s.ny), z: s.z }, p).spots;
const agrees = (r, w) => !!r && !r.err && ["x", "sx", "y", "sy", "h", "sh"].every(k => { const d = r.cols[k].data.slice(0, w.length); return d.length === w.length && r.cols[k].data.slice(w.length).every(v => v == null) && d.every((v, i) => v == null ? w[i][k] == null : Math.abs(v - w[i][k]) <= 1e-9 * (1 + Math.abs(v)))   /* the browser's Math.exp may differ from node's in the last digit */; });
const msg = p => p.locator("#aLGmsg").innerText();

await page("A scan that glows: its bright places found by their size, as Fiji's TrackMate does", async p => {
  await pickFiles(p, [REAL]); await W(p, 1500);
  const S0 = await scan(p);
  check("the scan opens as it was published: 100 × 100 cells over 10 µm, in counts a second", S0.nx === 100 && S0.ny === 100 && S0.xunit === "µm" && S0.zunit === "c/s", JSON.stringify([S0.nx, S0.ny, S0.xunit, S0.zunit]));
  const tops = await p.locator(".titlebar .mb").evaluateAll(b => b.map(e => e.textContent.trim()));
  check("Plugins follows Analyze in the menu bar, as Fiji's", tops.join().includes("Analyze,Plugins,Confocal"), tops.join());
  await plugin(p, S0.bid);
  check("the dialog starts with a size read from the scan (0.46 µm) and five times the error", await p.locator("#aLGd").inputValue() === "0.46" && await p.locator("#aLGs").inputValue() === "5", await p.locator("#aLGd").inputValue());
  check("the noise from the header: the shot noise of a count rate, 10 ms a cell", await p.locator("#aLGn").inputValue() === "rate" && await p.locator("#aLGt").inputValue() === "0.01", await p.locator("#aLGt").inputValue());
  check("it says how many spots that is", await msg(p) === "26 spots", await msg(p));
  await p.fill("#aLGd", "0.1"); await W(p, 200);
  check("a size under two cells is refused in words, OK waits", /smaller than two cells across/.test(await msg(p)) && await p.locator("#formOk").isDisabled(), await msg(p));
  await p.fill("#aLGd", "wide"); await W(p, 150);
  check("a word is refused", /diameter is a number/.test(await msg(p)) && await p.locator("#formOk").isDisabled(), await msg(p));
  await p.fill("#aLGd", "0.46"); await p.fill("#aLGh", "9000"); await W(p, 250);
  const n0 = await msg(p); await p.click("#formOk"); await W(p, 1300);
  const o = { d: 0.46, snr: 5, hmin: 9000, noise: "rate", t: 0.01, dark: false }, w = want(S0, o), r = await result(p);
  check(`at least 9000 counts a second high: ${n0}, each number the detector's`, n0 === `${w.length} spots` && w.length > 4 && w.length < 10 && agrees(r, w), JSON.stringify([n0, w.length, r && r.err]));
  const near = (x, y) => w.some(s => Math.hypot(s.x - x, s.y - y) < 0.2);
  check("the bright places one sees are among them: (4.85, 4.80), (9.03, 5.25), (6.38, 3.42), (7.3, 5.7), (6.25, 6.23) µm", near(4.85, 4.8) && near(9.03, 5.25) && near(6.38, 3.42) && near(7.3, 5.7) && near(6.25, 6.23), JSON.stringify(w.map(s => [s.x.toFixed(2), s.y.toFixed(2)])));
  check("the sheet's names say what each is, with units", r.cols.x.name === "X (µm)" && r.cols.sx.name === "SE of X (µm)" && r.cols.h.name === "Height (c/s)", JSON.stringify([r.cols.x, r.cols.h].map(c => [c.name, c.unit])));
  check("its method names the filter and says it is the method's, not TrackMate's code", /Laplacian of a Gaussian/.test(r.method) && /not from its code/.test(r.method));

  // Drawn over the image: cyan rings where the spots are
  await toFront(p, S0.bid); await W(p, 300);
  const cyan = await read(p, bid => { const c = document.querySelector(`#w-mx-${bid} .mximg canvas`), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 60 && d[i + 1] > 200 && d[i + 2] > 200) n++; return n; }, S0.bid);
  check("each is ringed on the image, in cyan", cyan > 100, cyan);

  // The positions plotted from the report, one step to undo
  await p.locator('#tabs .tk[data-tk="sheet"]').click(); await W(p, 400);   // the sheets are a tab beside the scan
  await p.locator(`.wstab.ana`).last().click({ button: "right" }).catch(() => {}); await W(p, 300);
  if (!await p.locator(".menu:visible").count()) { check("the result sheet's tab is there to right-click", false); return; }
  await item(p, "Plot the positions").click(); await W(p, 1200);
  const g = await read(p, () => { const a = P().ana.filter(a => a.kind === "logspots").pop(), y = P().cols.find(c => c.ana === a.id && c.ak === "y"); return { n: P().graphs.length, on: P().graphs.some(q => q.cols.includes(y.id)), bars: document.querySelectorAll("#plot path, #plot line").length }; });
  check("Plot the positions draws Y against X on a graph of its own", g.n === 1 && g.on, JSON.stringify(g));

  // A cell typed over on the scan: the result follows, and undo takes it back
  await toFront(p, S0.bid); await win(p, S0.bid).locator('[data-mxv="cells"]').click(); await W(p, 400);
  await win(p, S0.bid).locator(".mxval").click(); await win(p, S0.bid).locator(".mxval").fill("250000"); await win(p, S0.bid).locator(".mxval").press("Enter"); await W(p, 1600);
  const S1 = await scan(p), w1 = want(S1, o), r1 = await result(p);
  check("a cell typed over is followed: a spot more, at the first cells", S1.z.some((v, i) => v !== S0.z[i]) && agrees(r1, w1) && w1.length !== w.length, JSON.stringify([w.length, w1.length]));
  await p.keyboard.press("Control+z"); await W(p, 1500);
  const r2 = await result(p); check("undone, the spots are the scan's again", agrees(r2, w), JSON.stringify(r2 && r2.cols.x.data.slice(0, 3)));
  await W(p, 900); await p.reload(); await ready(p); await W(p, 1200);
  check("after a reload the sheet and its numbers are there", agrees(await result(p), w));
});

await page("The simulated scan of NV centres: the emitters where they were put", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const S0 = await scan(p);
  await menu(p, "confocal", "Detect spots…"); await W(p, 600);
  check("Confocal has it too; the size read from this scan is 0.4 µm", await p.locator("#aLGd").inputValue() === "0.4", await p.locator("#aLGd").inputValue());
  await p.click("#formOk"); await W(p, 1300);
  const w = want(S0, { d: 0.4, snr: 5, hmin: null, noise: "rate", t: 0.01, dark: false }), r = await result(p);
  const off = TRUTH.map(e => Math.min(...w.map(s => Math.hypot(s.x - e.x, s.y - e.y)))).sort((a, b) => a - b);
  check(`12 spots for the 13 emitters (two are 0.30 µm apart), eleven within ${Math.round(off[10] * 1000)} nm of where they were put`, agrees(r, w) && w.length === 12 && off[10] < 0.03, JSON.stringify([w.length, off]));
  // dark spots: none stand out in a scan of bright ones
  await menu(p, "plugins", "Tracking", "Detect spots…"); await W(p, 500); await p.locator("#aLGk").check(); await W(p, 250);
  check("Dark spots looks for dips: beside the bright emitters the filter's own hollows answer, or nothing", /^\d+ spots?$/.test(await msg(p)), await msg(p));
  await p.keyboard.press("Escape"); await W(p, 200);
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The dialog and the window's bar at ${w} px`, async p => {
  await p.setViewportSize({ width: w, height: h }); await pickFiles(p, [REAL]); await W(p, 1500); const S0 = await scan(p);
  if (w === 1024) { const bar = await read(p, bid => { const b = document.querySelector(".toolbar"), t = []; [...b.children].filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 0).forEach(e => { const r = e.getBoundingClientRect(), m = r.top + r.height / 2; if (!t.some(q => Math.abs(q - m) < 10)) t.push(m); }); return { rows: t.length, over: b.scrollWidth > b.clientWidth + 1 }; }, S0.bid);
    check("the tool row is one row", bar.rows === 1 && !bar.over, JSON.stringify(bar)); }
  await plugin(p, S0.bid);
  const f = await read(p, () => { const m = [...document.querySelectorAll(".modal")].find(m => !m.hidden), s = m.querySelector(".sheet") || m, r = s.getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth, over: document.documentElement.scrollWidth > innerWidth + 1, cut: [...s.querySelectorAll("label,button,.note")].filter(e => e.offsetParent && e.getBoundingClientRect().right > r.right + 1).map(e => e.textContent.trim()) }; });
  check("the dialog fits the screen, nothing cut", f.l >= 0 && f.r <= f.w + 1 && !f.over && !f.cut.length, JSON.stringify(f));
  if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `sizespots-${w}.png`) });
  await p.keyboard.press("Escape");
});
await done();
