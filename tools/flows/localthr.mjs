/* A local threshold (FIJI_SPEC F.8c; the user's Yes of 27.12). A person opens qudi's NV scan and asks for it from Image › Adjust: the rules stand
   side by side as pictures of the scan, the one chosen is in red on the image; what cannot be is refused in words; cancelled, nothing stays.
   Worked out, the mask is the cells brighter than the mean about them by three times the shot noise, counted here again from the file; its areas
   are the emitters where they were made. Analyze particles measures them with the scan's values; a cell typed over is followed by both, and undone;
   a reload. On the scan somebody took, that glows, the Threshold panel's one level takes in the glow or loses the dim places; its Local… opens
   the same dialog. A rule with settings, dark objects, the scan's own unit; 1024 and 390 px.
   Usage: node tools/flows/localthr.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, mxMb, here } from "./lib.mjs";

const dat = (d, f) => [f, readFileSync(join(here, "..", "ref", "qudi", d, f), "utf8")];
const REAL = dat("real", "20230330-1113-04__confocal_xy_image_1.dat"), NV = dat("nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat");
const TRUTH = JSON.parse(readFileSync(join(here, "..", "ref", "fixtures", "spots.json"), "utf8")).scan.truth;
const { check, page, done, ready } = await start();
const J = JSON.stringify, ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
const open = async p => { await p.locator(mxMb("image")).click(); await W(p, 250); await item(p, "Adjust").hover(); await W(p, 350); await item(p, "Local threshold…").click(); await W(p, 800); };
const msg = p => p.locator("#aLOmsg").innerText(), tile = (p, k) => p.locator(`.ltdlg [data-ltr="${k}"]`), set = async (p, id, v) => { await p.fill(id, String(v)); await W(p, 350); };
const books = p => read(p, () => P().mats.map(b => ({ id: b.id, name: b.name, s: b.sheets.map(s => ({ id: s.id, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, zname: s.zname, ana: s.ana })) })));
const ax = (a, n) => a.v ? a.v : Array.from({ length: n }, (_, i) => a.a + (a.b - a.a) * i / (n - 1));
// The rule from its words, cell by cell: brighter than the mean of the cells within r of it by k times the shot noise at that mean; small areas out.
function byMean(s, r, k, t, min) { const X = ax(s.x, s.nx), Y = ax(s.y, s.ny), m = s.z.map((v, q) => { const i = q % s.nx, j = (q - i) / s.nx; let sum = 0, n = 0; for (let b = 0; b < s.ny; b++) for (let a = 0; a < s.nx; a++) if ((X[a] - X[i]) ** 2 + (Y[b] - Y[j]) ** 2 <= r * r * (1 + 1e-9)) { sum += s.z[b * s.nx + a]; n++; }
    const T = sum / n; return v > T + k * Math.sqrt(Math.max(T * t, 1)) / t ? 255 : 0; }), A = areas(m, s.nx, s.ny); A.forEach(c => { if (c.length < min) c.forEach(q => { m[q] = 0; }); }); return { m, areas: A.filter(c => c.length >= min) }; }
function areas(m, nx, ny) { const seen = new Set(), out = []; m.forEach((v, q) => { if (v !== 255 || seen.has(q)) return; const c = [q]; seen.add(q); for (let e = 0; e < c.length; e++) { const x = c[e] % nx, y = (c[e] - x) / nx; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = x + a, j = y + b, w = j * nx + i; if (i >= 0 && j >= 0 && i < nx && j < ny && m[w] === 255 && !seen.has(w)) { seen.add(w); c.push(w); } } } out.push(c); }); return out; }
// The share of the image in front that is drawn in red.
const red = p => read(p, () => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), c = b.querySelector("canvas"), g = b._g, k = c.width / b.clientWidth, d = c.getContext("2d").getImageData(Math.round(g.f.x0 * k), Math.round(g.f.y0 * k), Math.round((g.f.x1 - g.f.x0) * k), Math.round((g.f.y1 - g.f.y0) * k)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] < 20 && d[i + 2] < 20) n++; return n / (d.length / 4); });
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const parts = p => read(p, () => { const a = (P().ana || []).filter(a => a.kind === "ijparticles").pop(); if (!a) return null; const c = {}; P().cols.filter(q => q.ana === a.id).forEach(q => { c[q.ak] = { u: q.unit, n: q.name, v: q.data.filter(v => v != null) }; }); return { in: a.in, p: a.p, c, method: a.res.report.method, err: a.res.err }; });

await page("The NV scan: rules seen side by side, the mask, its areas measured with the scan's values", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const B0 = await books(p), S0 = B0[0].s[0]; await open(p);
  check("Image › Adjust › Local threshold… starts from the scan: a radius of 0.6 µm, brighter by 3 times its shot noise, 0.01 s a cell, areas of two cells or more", await p.inputValue("#aLOd") === "0.6" && await p.inputValue("#aLOu") === "u" && await p.inputValue("#aLOb") === "3" && await p.inputValue("#aLOn") === "n" && await p.inputValue("#aLOs") === "rate" && await p.inputValue("#aLOt") === "0.01" && await p.inputValue("#aLOa") === "2");
  const names = await p.locator(".ltdlg .ltt span").allInnerTexts(), drawn = await read(p, () => [...document.querySelectorAll(".ltdlg .ltt canvas")].map(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] < 20 && d[i + 2] < 20) r++; return r / (d.length / 4); }));
  check("the eight rules as pictures of the scan, each with what it marks in red, Mean chosen", J(names) === J(["Mean", "Median", "Mid-grey", "Niblack", "Bernsen", "Sauvola", "Phansalkar", "Otsu"]) && drawn.every(v => v > 0.002 && v < 0.2) && new Set(drawn.map(v => v.toFixed(4))).size >= 6 && await tile(p, "mean").getAttribute("aria-checked") === "true", J(drawn));
  const W0 = byMean(S0, 0.6, 3, 0.01, 2), n = W0.m.filter(v => v === 255).length, m0 = await msg(p);
  check(`it says what is marked: ${m0}`, m0.startsWith(`${W0.areas.length} areas, ${n} of 4,096 cells`), J([W0.areas.length, n]));
  const r0 = await red(p); check("…and those cells are in red on the image itself", Math.abs(r0 - n / 4096) < 0.003, J([r0, n / 4096]));
  // what cannot be
  for (const [id, v, re] of [["#aLOd", "0", /radius is a number above 0/], ["#aLOd", "wide", /radius is a number above 0/], ["#aLOd", "0.05", /takes in no neighbour/], ["#aLOb", "-1", /a number, 0 or more/], ["#aLOt", "0", /pixel time, above 0/], ["#aLOa", "1.5", /whole number of cells/]]) { const was = await p.inputValue(id); await set(p, id, v); check(`${id === "#aLOd" ? "a radius" : id === "#aLOb" ? "a distance past the level" : id === "#aLOt" ? "a pixel time" : "a smallest area"} of ${v} is refused in words, Work it out waits, nothing red`, re.test(await msg(p)) && await p.locator("#formOk").isDisabled() && await red(p) === 0, await msg(p)); await set(p, id, was); }
  // another rule by a click and by the arrows; its own settings appear
  await tile(p, "niblack").click(); await W(p, 400); check("Niblack by a click: its k appears with the rule's own value, 0.2", await p.locator("#aLOk").isVisible() && await p.getAttribute("#aLOk", "placeholder") === "0.2" && !(await p.locator("#aLOR").isVisible()) && (await msg(p)) !== m0, await msg(p));
  await tile(p, "niblack").press("ArrowRight"); await W(p, 400); check("→: Bernsen, with its least contrast", await tile(p, "bernsen").getAttribute("aria-checked") === "true" && await p.locator("#aLOc").isVisible() && !(await p.locator("#aLOk").isVisible()));
  await tile(p, "mean").click(); await W(p, 300); await set(p, "#aLOb", "0"); await set(p, "#aLOa", "1"); const pub = parseInt((await msg(p)).match(/, ([\d,]+) of/)[1].replace(",", "")); check(`as published, nothing past the level asked: ${pub} of 4096 cells`, pub > 1000, await msg(p));
  await p.locator("#formCancel").click(); await W(p, 500); check("Cancel: no red on the image, no matrix, no step to undo", await red(p) === 0 && (await books(p)).length === 1 && !await read(p, () => (P().ana || []).length), J([await red(p), (await books(p)).length]));
  // worked out
  await open(p); await p.locator("#formOk").click(); await W(p, 1200); let B = await books(p), M = B[1] && B[1].s[0];
  check("Work it out: a mask of its own, each cell as counted here from the file", B.length === 2 && M.name === "Dev1Ctr0_local" && same(M.z, W0.m) && /Mask of/.test(M.zname), J([M && M.name, M && M.z.filter((v, i) => v !== W0.m[i]).length]));
  const cell = e => { const X = ax(S0.x, S0.nx), Y = ax(S0.y, S0.ny), near = (A, v) => A.reduce((b, q, i) => Math.abs(q - v) < Math.abs(A[b] - v) ? i : b, 0); return near(Y, e.y) * S0.nx + near(X, e.x); };
  check(`every emitter lies in one of the ${W0.areas.length} areas, and every area holds one (the two 0.3 µm apart share theirs)`, TRUTH.every(e => M.z[cell(e)] === 255) && W0.areas.every(a => TRUTH.some(e => a.includes(cell(e)))), J(TRUTH.map(e => M.z[cell(e)])));
  // its areas measured
  await p.locator(mxMb("analyze")).click(); await W(p, 250); await item(p, "Analyze particles…").click(); await W(p, 700);
  check("Analyze particles… on the mask: its marked cells, their values from the scan", await p.inputValue("#aPAt") === "manual" && await p.inputValue("#aPAl") === "255" && await p.locator("#aPAr option:checked").innerText() === "Dev1Ctr0", await p.locator("#aPAr option:checked").innerText());
  await p.locator("#formOk").click(); await W(p, 1300); let Q = await parts(p); const mean = a => a.reduce((s, q) => s + S0.z[q], 0) / a.length;
  const want = W0.areas.map(mean).sort((a, b) => a - b), got = Q && Q.c.mean.v.slice().sort((a, b) => a - b);
  check("each area's mean is the scan's under it, in c/s, not the mask's 255", got && got.length === want.length && got.every((v, i) => Math.abs(v - want[i]) < 1e-6 * want[i]) && /\(c\/s\)$/.test(Q.c.mean.n), J([got, want]));
  check("…and its method names both, ImageJ's redirect among its words", /those of Dev1Ctr0 under the same cells/.test(Q.method) && /redirect=\[Dev1Ctr0\]/.test(Q.method), Q.method.slice(0, 200));
  // followed: cells of the scan typed over
  await p.locator(".tk", { hasText: "Confocal xy" }).first().click(); await W(p, 500); const w = p.locator(".win.mxwin:visible").last();
  const cyan = await read(p, () => { const b = [...document.querySelectorAll(".mxwin .mximg")].filter(q => q.getClientRects().length).pop(), c = b.querySelector("canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 60 && d[i + 1] > 200 && d[i + 2] > 200) n++; return n; });
  check("the areas are outlined and numbered on the scan too, where their values are from", cyan > 500, cyan); await w.locator('[data-mxv="cells"]').click(); await W(p, 300);
  await p.keyboard.press("Control+Home"); await p.keyboard.type("99999"); await p.keyboard.press("Enter"); await W(p, 300); await p.keyboard.type("99999"); await p.keyboard.press("Enter"); await W(p, 1200);
  B = await books(p); check("two cells of the scan typed over: the mask is worked out again, an area more", !same(B[1].s[0].z, W0.m) && same(B[1].s[0].z, byMean(B[0].s[0], 0.6, 3, 0.01, 2).m), B[1].s[0].z.filter((v, i) => v !== W0.m[i]).length);
  Q = await parts(p); check("…and the areas' values with it", Q.c.max.v.length === want.length + 1 && Math.max(...Q.c.max.v) === 99999, J([Q.c.max.v.length, Math.max(...Q.c.max.v)]));
  await p.keyboard.press("Control+z"); await W(p, 700); await p.keyboard.press("Control+z"); await W(p, 1200); check("Ctrl+Z twice: as before", same((await books(p))[1].s[0].z, W0.m));
  await p.reload(); await ready(p); await W(p, 1200); check("after a reload the mask is there", same((await books(p))[1].s[0].z, W0.m));
});

await page("A scan that glows: one level against a level for each cell", async p => {
  await pickFiles(p, [REAL]); await W(p, 1500); const S0 = (await books(p))[0].s[0];
  await p.locator('[data-mxpn="mxth"]').click(); await W(p, 600); const th = p.locator(".mxth:visible"); await th.locator("[data-thd]").click(); await W(p, 500);
  const one = parseInt((await th.locator(".thn").innerText()).replace(/,/g, "")); check(`one level (Default) marks ${one} cells of the glow`, one > 100);
  await th.locator('[data-tha="local"]').click(); await W(p, 900); check("Local… in the Threshold panel opens the same dialog, its red in place of the one level's", await p.locator(".ltdlg").isVisible() && Math.abs(await red(p) - parseInt((await msg(p)).match(/, ([\d,]+) of/)[1].replace(",", "")) / 1e4) < 0.004, await msg(p));
  const r = +(await p.inputValue("#aLOd")), min = +(await p.inputValue("#aLOa")); await p.locator("#formOk").click(); await W(p, 1300);
  const M = (await books(p))[1].s[0], w = byMean(S0, r, 3, 0.01, min), X = ax(S0.x, S0.nx), Y = ax(S0.y, S0.ny), at = (x, y) => { let k = 0, b = Infinity; Y.forEach((q, j) => X.forEach((s, i) => { const d = (s - x) ** 2 + (q - y) ** 2; if (d < b) { b = d; k = j * S0.nx + i; } })); return k; };
  check("its mask is the rule's, cell by cell", same(M.z, w.m), M.z.filter((v, i) => v !== w.m[i]).length);
  check("the bright places one sees are marked: (4.85, 4.80), (9.03, 5.25), (6.38, 3.42), (7.3, 5.7), (6.25, 6.23) µm", [[4.85, 4.8], [9.03, 5.25], [6.38, 3.42], [7.3, 5.7], [6.25, 6.23]].every(([x, y]) => M.z[at(x, y)] === 255));
  check("…the glow between them is not: (5.5, 4.0), (4.0, 4.0), (6.5, 4.8) µm", [[5.5, 4], [4, 4], [6.5, 4.8]].every(([x, y]) => M.z[at(x, y)] === 0));
});

await page("Settings of a rule, dark objects, the scan's own unit, settings changed after", async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const S0 = (await books(p))[0].s[0]; await open(p);
  await p.selectOption("#aLOn", "z"); await W(p, 300); await set(p, "#aLOb", "2000"); check("past the level in the scan's unit: the noise and the pixel time are not asked", !(await p.locator("#aLOs").isVisible()) && !(await p.locator("#aLOt").isVisible()) && await p.locator("#aLOn option:checked").innerText() === "c/s");
  await p.selectOption("#aLOu", "cells"); await W(p, 200); await set(p, "#aLOd", "5"); await tile(p, "sauvola").click(); await W(p, 300); await set(p, "#aLOk", "0.1"); await p.locator("#aLOx").check({ force: true }); await W(p, 400);
  check("dark objects: Darker by", (await p.locator("#aLObl").innerText()) === "Darker by"); await p.locator("#formOk").click(); await W(p, 1200);
  const a = await read(p, () => { const a = P().ana.slice(-1)[0]; return { p: a.p, m: a.res.report.method, r: a.res.report.sections[0].tables[0].rows }; });
  check("kept as set, and said in its method: Sauvola, k 0.1, a radius of 5 cells, darker by 2000 c/s", a.p.rule === "sauvola" && a.p.k === 0.1 && a.p.cells === true && a.p.r === 5 && a.p.by === 2000 && a.p.dark === true && /k = 0\.1, R = 0\.5 \(Sauvola/.test(a.m) && /below its level by more than 2000 c\/s/.test(a.m) && a.r.some(q => q[0] === "Darker by" && q[1] === "2000 c/s"), J([a.p, a.m]));
  check("the scan's own values are as they were", same((await books(p))[0].s[0].z, S0.z));
});

for (const [w, h] of [[1024, 760], [390, 800]]) await page(`The dialog at ${w} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await open(p); const b = await p.locator("#formModal .sheet").boundingBox(), ok = await p.locator("#formOk").boundingBox();
  check("whole on the screen, nothing wider than it, its button in reach", b.x >= 0 && b.x + b.width <= w && b.y >= 0 && ok.y + ok.height <= h && await read(p, () => { const d = document.querySelector(".ltdlg"); return d.scrollWidth <= d.clientWidth + 1; }), J([b, ok]));
  await p.locator("#formOk").click(); await W(p, 1300); check("and it works there", (await books(p)).length === 2);
}, { vw: { width: w, height: h } });

await done();
