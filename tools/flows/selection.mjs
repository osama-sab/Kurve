/* Edit › Selection on a confocal scan (FIJI_SPEC F.6, its second half). A person opens qudi's scan of NV centres, draws an oval round an
   emitter, adds a rectangle with Shift and cuts a circle out with Alt, measures the ring, gives a circle its exact size and place in µm by
   Specify, makes a band about it for the background, enlarges, shrinks, turns, scales and moves selections with their dialogs showing the
   result as it is typed, fits a circle to points clicked on a rim, an ellipse, a rectangle, a hull and a spline to a drawn area, makes
   an area of a line and a line of an area to profile, a mask of a selection and a selection of the mask, one of a threshold (many
   outlines), types a line's ends, and finds the selections kept after a reload. Every selection is what the pure functions give
   (tools/ref-test.mjs checks those against ImageJ's source). Usage: node tools/flows/selection.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), { check, page, done, ready } = await start();
const near = (a, b, t = 1e-9) => a === b || Math.abs(a - b) <= t * Math.max(Math.abs(a), Math.abs(b), 1e-300), J = JSON.stringify;
const sheet = (p, i = 0) => read(p, i => { const b = P().mats[i], s = b.sheets[0]; return { bid: b.id, sid: s.id, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, rois: b.rois || [], n: P().mats.length }; }, i);
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const tool = async (p, bid, k) => { const b = p.locator(`#mxTools [data-mxt="${k}"]`); if ((await b.getAttribute("aria-checked")) !== "true") { await b.click(); await W(p, 200); } };
const foot = async (p, bid) => (await win(p, bid).locator(".mxsel").innerText()).trim();
const state = (p, bid) => read(p, bid => { const st = S.mxs[S.pid + ":" + bid]; return JSON.parse(JSON.stringify({ roi: st.roi, r: Math.min(st.r, st.er), er: Math.max(st.r, st.er), c: Math.min(st.c, st.ec), ec: Math.max(st.c, st.ec) })); }, bid);
const at = (p, bid, r, c) => read(p, ([bid, r, c]) => { const box = document.querySelector(`#w-mx-${bid} .mximg`), g = box._g, b = box.getBoundingClientRect(), i = g.fx ? g.nx - 1 - c : c, j = g.fy ? g.ny - 1 - r : r; return [b.left + g.tx + (i + 0.5) * g.mx, b.top + g.ty + (j + 0.5) * g.my]; }, [bid, r, c]);
const drag = async (p, bid, a, b, key) => { const q = await at(p, bid, ...a), t = await at(p, bid, ...b); if (key) await p.keyboard.down(key); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.move((q[0] + t[0]) / 2, (q[1] + t[1]) / 2, { steps: 3 }); await p.mouse.move(...t, { steps: 3 }); await p.mouse.up(); if (key) await p.keyboard.up(key); await W(p, 250); };
const click = async (p, bid, r, c, o) => { const q = await at(p, bid, r, c); await p.mouse.click(q[0], q[1], o); await W(p, 150); };
const path = async (p, bid, pts) => { const q = []; for (const [r, c] of pts) q.push(await at(p, bid, r, c)); await p.mouse.move(...q[0]); await p.mouse.down(); for (const a of q.slice(1)) await p.mouse.move(a[0], a[1], { steps: 2 }); await p.mouse.up(); await W(p, 300); };
const open = async (p, bid) => { await p.locator('.titlebar .mb[data-menu="edit"]').click(); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Selection/ }).last().hover(); await W(p, 350); };
const item = (p, name) => p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).last();
const cmd = async (p, bid, name) => { await open(p, bid); await item(p, name).click(); await W(p, 350); };
const M = s => ({ nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z });
// The selection on the image in X and Y, as the commands take it, and the one a command should have made.
const now = (s, q) => { const X = K("matAxis")(s.x, s.nx), Y = K("matAxis")(s.y, s.ny); return q.roi && (q.roi.kind === "rect" || q.roi.kind === "oval") ? { kind: q.roi.kind, x0: X[q.c], x1: X[q.ec], y0: Y[q.r], y1: Y[q.er] } : q.roi; };
const tidy = r => r && (r.kind === "rect" || r.kind === "oval") ? { kind: r.kind, x0: Math.min(r.x0, r.x1), x1: Math.max(r.x0, r.x1), y0: Math.min(r.y0, r.y1), y1: Math.max(r.y0, r.y1) } : r && { kind: r.kind, sub: r.sub, br: r.br, pts: r.pts, x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 };
const same = (a, b) => J(tidy(a)) === J(tidy(b));
const cells = (s, r) => { const G = K("ijGeom")(s.x, s.y, s.nx, s.ny), R = K("ijRegion")(G, K("matAxis")(s.x, s.nx), K("matAxis")(s.y, s.ny), r); if (R.fail) return R.fail; let n = 0; if (!R.mask) return R.w * R.h; for (const v of R.mask) n += v; return n; };
const brightest = s => { let best = -1; s.z.forEach((v, i) => { const r = Math.floor(i / s.nx), c = i % s.nx; if (r > 9 && c > 9 && r < s.ny - 10 && c < s.nx - 10 && (best < 0 || v > s.z[best])) best = i; }); return [Math.floor(best / s.nx), best % s.nx]; };
// A command run from the menu, checked against ijSelect on the selection before it.
const expect = async (p, s, name, op, o, label) => { const a = now(s, await state(p, s.bid)), want = K("ijSelect")(M(s), a, op, o); await cmd(p, s.bid, name); const b = now(s, await state(p, s.bid)); check(label || `${name}: what ImageJ's command makes`, !want.fail && same(b, want.roi), J(b).slice(0, 200) + " / " + (want.fail || J(want.roi).slice(0, 200))); return b; };

await page("Areas added and cut, circles of an exact size, a band, masks and selections of them", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  let s = await sheet(p); const b = s.bid, w = win(p, b), img = w.locator(".mximg"), [br, bc] = brightest(s);
  await open(p, b);
  const names = await p.locator(".menu:visible").last().locator("[role^=menuitem]").evaluateAll(q => q.map(x => x.querySelector(".mi-l, .lbl") ? x.querySelector(".mi-l, .lbl").textContent : x.textContent).map(t => t.trim().replace(/(Ctrl\+A|Shift\+[AE]|[YT])$/, "").trim()));
  check("Edit › Selection has Fiji's commands in Fiji's order", names.join("|") === "Select all|Select none|Restore selection|Fit spline|Fit circle|Fit ellipse|Fit rectangle|Interpolate…|Convex hull|Make inverse|Create selection|Create mask|Properties…|Scale…|Rotate…|Translate…|Enlarge…|Make band…|Specify…|Straighten…|To bounding box|Line to area…|Area to line|Add to manager", names.join("|"));
  check("with nothing selected a command waits and says for what", (await item(p, "Fit ellipse").isDisabled()) && /Select an area/.test(await item(p, "Fit ellipse").getAttribute("title")) && /threshold/.test(await item(p, "Create selection").getAttribute("title")));
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(p, 200);

  // an oval, a rectangle added with Shift, a circle cut out with Alt
  await tool(p, b, "oval"); await drag(p, b, [br - 6, bc - 6], [br + 6, bc + 6]);
  const oval = now(s, await state(p, b)); check("an oval is drawn", oval.kind === "oval" && cells(s, oval) > 100, J(oval));
  await tool(p, b, "rect"); await drag(p, b, [br - 2, bc + 3], [br + 2, bc + 9], "Shift");
  const X = K("matAxis")(s.x, s.nx), Y = K("matAxis")(s.y, s.ny), rect = { kind: "rect", x0: X[bc + 3], x1: X[bc + 9], y0: Y[br - 2], y1: Y[br + 2] };
  let q = now(s, await state(p, b)), want = K("ijSelect")(M(s), oval, "add", { b: rect });
  check("Shift+drag adds a rectangle to it: one area of both", same(q, want.roi) && q.sub === "traced" && cells(s, q) > cells(s, oval), J(q).slice(0, 200));
  await tool(p, b, "oval"); await drag(p, b, [br - 2, bc - 2], [br + 2, bc + 2], "Alt");
  const hole = { kind: "oval", x0: X[bc - 2], x1: X[bc + 2], y0: Y[br - 2], y1: Y[br + 2] }; let ring = now(s, await state(p, b)); want = K("ijSelect")(M(s), q, "cut", { b: hole });
  check("Alt+drag cuts a circle out: a selection of two outlines, the cells in the hole left out", same(ring, want.roi) && ring.sub === "comp" && cells(s, ring) === cells(s, q) - cells(s, hole), `${cells(s, ring)} of ${cells(s, q)} less ${cells(s, hole)}`);
  check("the foot says what it is", /^Composite · N \d+ · mean/.test(await foot(p, b)), await foot(p, b));
  await img.press("m"); await W(p, 700);
  const res = await read(p, () => { const a = P().ana.find(a => a.kind === "ijrois"), c = k => P().cols.find(q => q.ana === a.id && q.ak === k); return { nm: c("nm").txt[0], n: c("n").data[0], mean: c("mean").data[0], raw: c("raw").data[0] }; }), mm = K("ijMeasure")(M(s), ring, {});
  check(`M measures the ring alone: ${mm.n} cells, their mean and sum`, res.nm === "Composite 1" && res.n === mm.n && near(res.mean, mm.mean) && near(res.raw, mm.raw), J(res));
  // the same ring through Measure a region's dialog, its corners as text: an empty line between the outlines
  await p.locator('.titlebar .mb[data-menu="confocal"]').click(); await W(p, 250); await item(p, "Measure with errors…").click(); await W(p, 500);
  check(`the dialog's own count is the ring's ${mm.n} cells, not both outlines run together`, (await p.locator("#aQmsg").innerText()).startsWith(`${mm.n} cells: `) && /\n\n/.test(await p.inputValue("#aQp")), await p.locator("#aQmsg").innerText());
  const typed = (await p.inputValue("#aQp")).replace(/\n\n[^]*$/, ""); await p.fill("#aQp", typed); await W(p, 200); check("its second outline deleted, the hole is filled", (await p.locator("#aQmsg").innerText()).startsWith(`${cells(s, q)} cells: `), await p.locator("#aQmsg").innerText());
  await p.keyboard.press("Control+z"); await p.locator("#formModal").getByRole("button", { name: "Cancel" }).click(); await W(p, 250); await p.locator(`#tabs .tk[data-tk="mx-${b}"]`).click(); await W(p, 200);
  await img.press("Shift+E"); check("Shift+E goes back to the area before the cut", same(now(s, await state(p, b)), q)); await img.press("Shift+E"); check("and again to the ring", same(now(s, await state(p, b)), ring));
  // a polygon added corner by corner, given up with Escape; one that cuts everything away
  await tool(p, b, "poly"); await p.keyboard.down("Shift"); await click(p, b, 3, 3); await p.keyboard.up("Shift"); await click(p, b, 3, 8); await img.press("Escape"); await W(p, 150);
  check("a polygon begun with Shift and given up leaves the selection as it was", same(now(s, await state(p, b)), ring));
  await tool(p, b, "rect"); await drag(p, b, [0, 0], [s.ny - 1, s.nx - 1], "Alt"); check("cutting all of it away leaves nothing selected", (await state(p, b)).roi == null);

  // Specify: a circle 1 µm across, its middle on the emitter, in µm
  await cmd(p, b, "Specify…"); check("Specify opens on the middle of the image", /Width/.test(await p.locator("#formBody").innerText()));
  await p.selectOption("#sdU", "u"); await p.check("#sdQ"); await p.check("#sdM"); await p.check("#sdK"); await W(p, 200);
  await p.fill("#sdA", "1"); await p.fill("#sdC", String(+X[bc].toPrecision(6))); await p.fill("#sdD", String(+Y[br].toPrecision(6))); await W(p, 250);
  const G = K("ijGeom")(s.x, s.y, s.nx, s.ny), side = 1 / G.pw; let circ = now(s, await state(p, b));
  check(`it is drawn as it is typed, whole cells as ImageJ's (${side.toFixed(2)} cells: ${Math.ceil(side)})`, circ.kind === "oval" && Math.round(Math.abs(circ.x1 - circ.x0) / G.pw) + 1 === Math.ceil(side) && Math.abs((circ.x0 + circ.x1) / 2 - X[bc]) <= G.pw && Math.abs((circ.y0 + circ.y1) / 2 - Y[br]) <= G.ph, J(circ));
  check("the dialog says the size it comes to", new RegExp(`^${Math.ceil(side)} × ${Math.ceil(side)} cells, `).test(await p.locator("#sdMsg").innerText()), await p.locator("#sdMsg").innerText());
  await p.uncheck("#sdK"); await W(p, 150); const xs = parseFloat(await p.inputValue("#sdC")); check("unticking Centred gives the same circle by its corner", same(now(s, await state(p, b)), circ) && xs < X[bc]); await p.check("#sdK");
  await p.fill("#sdA", "-1"); check("a width below 0 is refused in words", (await p.locator("#formOk").isDisabled()) && /above 0/.test(await p.locator("#sdMsg").innerText())); await p.fill("#sdA", "1"); await p.click("#formOk"); await W(p, 300);
  circ = now(s, await state(p, b)); check("OK keeps it", circ.kind === "oval");

  // a band about it, by its dialog; Cancel; then the background's mean
  await cmd(p, b, "Make band…"); await p.fill("#sdA", "4"); await W(p, 250); const pre = now(s, await state(p, b)); want = K("ijSelect")(M(s), circ, "band", { n: 4 }); check("Make band shows the ring of four cells as it is typed", same(pre, want.roi) && pre.sub === "comp");
  await p.keyboard.press("Escape"); await W(p, 250); check("Escape gives the circle back", same(now(s, await state(p, b)), circ));
  await cmd(p, b, "Make band…"); await p.fill("#sdA", "4"); await p.selectOption("#sdU", "u"); await W(p, 200); check("in µm the number is the same distance", near(parseFloat(await p.inputValue("#sdA")), 4 * G.pw, 1e-6)); await p.click("#formOk"); await W(p, 300);
  const band = now(s, await state(p, b)); check("OK keeps the band, none of the circle in it", same(band, want.roi) && cells(s, K("ijSelect")(M(s), circ, "enlarge", { n: 4 }).roi) !== cells(s, band));
  // a mask of it, and the selection the mask gives back
  await cmd(p, b, "Create mask"); await W(p, 500); const m = await sheet(p, 1);
  check(`Create mask: a new matrix, 255 in the band's ${cells(s, band)} cells and 0 elsewhere`, m.n === 2 && /_mask$/.test(m.name) && m.z.filter(v => v === 255).length === cells(s, band) && m.z.every(v => v === 0 || v === 255), m.name);
  await cmd(p, m.bid, "Create selection"); const back = now(m, await state(p, m.bid)); check("Create selection on the mask gives the band again", same(back, band), J(back).slice(0, 160));
  const inv = await expect(p, m, "Make inverse", "inverse", {}); check("the inverse holds every other cell", cells(m, inv) === m.nx * m.ny - cells(m, back));
  await p.keyboard.press("Control+z"); await W(p, 500); check("Ctrl+Z takes the mask away", (await sheet(p)).n === 1);
});

await page("Fitted, turned, scaled and moved; lines and areas; a threshold's cells; kept", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  let s = await sheet(p); const b = s.bid, w = win(p, b), img = w.locator(".mximg"), [br, bc] = brightest(s), G = K("ijGeom")(s.x, s.y, s.nx, s.ny);
  // drawn by hand, then each fit from it
  await tool(p, b, "free"); const loop = Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 2 * Math.PI; return [br + 7 * Math.sin(t) + 0.8 * Math.sin(3 * t), bc + 5 * Math.cos(t)]; }); await path(p, b, loop);
  const free = now(s, await state(p, b)); check("an area is drawn by hand", free.kind === "poly" && free.sub === "free");
  for (const [name, op, sub] of [["Fit circle", "circle"], ["Fit ellipse", "ellipse", "ellipse"], ["Fit rectangle", "rectfit"], ["Convex hull", "hull"], ["Fit spline", "spline", "spline"], ["To bounding box", "box"]]) {
    const r = await expect(p, s, name, op, {}); if (sub && r.sub !== sub) check(name + ": named as what it is", false, r.sub); await img.press("Shift+E"); await W(p, 150); }
  check("Restore selection brought the drawn area back each time", same(now(s, await state(p, b)), free));
  // the dialogs
  const dlg = async (name, op, set, o) => { const a = now(s, await state(p, b)), g = K("ijSelect")(M(s), a, op, o); await cmd(p, b, name); for (const [k, v] of set) { const e = p.locator("#sd" + k); if (typeof v === "boolean") await e.setChecked(v); else await e.fill(v); } await W(p, 250);
    const live = now(s, await state(p, b)); await p.click("#formOk"); await W(p, 250); const r = now(s, await state(p, b)); check(`${name} ${J(o)}: shown as typed, kept by OK`, !g.fail && same(live, g.roi) && same(r, g.roi), g.fail || J(r).slice(0, 160)); return r; };
  await dlg("Rotate…", "rotate", [["A", "30"], ["K", false]], { angle: 30, image: false });
  await dlg("Scale…", "scale", [["A", "1.2"], ["B", "0.8"], ["K", true]], { sx: 1.2, sy: 0.8, centred: true });
  await dlg("Translate…", "translate", [["A", "3"], ["B", "-2.5"]], { dx: 3, dy: -2.5 });
  await dlg("Interpolate…", "interp", [["A", "2"], ["K", true], ["M", true]], { step: 2, smooth: true, adjust: true });
  await dlg("Enlarge…", "enlarge", [["A", "2"]], { n: 2 });
  await cmd(p, b, "Enlarge…"); check("the last number typed is there again", (await p.inputValue("#sdA")) === "2"); await p.fill("#sdA", "-40"); await W(p, 200);
  check("shrunk to nothing: refused in words, the selection as it was", (await p.locator("#formOk").isDisabled()) && /Nothing would be left/.test(await p.locator("#sdMsg").innerText())); await p.fill("#sdA", "x"); check("a word is refused", await p.locator("#formOk").isDisabled()); await p.keyboard.press("Escape"); await W(p, 200);

  // points on a rim, one taken out, a circle through them
  await tool(p, b, "point"); for (const [r, c] of [[br + 5, bc], [br - 5, bc], [br, bc + 5], [br + 3, bc - 4], [br - 9, bc - 9]]) await click(p, b, r, c); check("five points", (await state(p, b)).roi.pts.length === 5);
  await p.keyboard.down("Alt"); await click(p, b, br - 9, bc - 9); await p.keyboard.up("Alt"); check("Alt+click takes the stray one out", (await state(p, b)).roi.pts.length === 4);
  const rim = await expect(p, s, "Fit circle", "circle", {}, "Fit circle goes through the four points"); check("it is centred on the emitter, ten cells across", rim.kind === "oval" && Math.abs(Math.round(Math.abs(rim.x1 - rim.x0) / G.pw) + 1 - 10) <= 1 && Math.abs((rim.x0 + rim.x1) / 2 - K("matAxis")(s.x, s.nx)[bc]) <= G.pw, J(rim));

  // a line made exact by its properties, then an area; an area's outline profiled
  await tool(p, b, "line"); await drag(p, b, [br - 10, bc - 8], [br + 9, bc + 8]); await img.press("y"); await W(p, 300);
  check("Y opens the line's two ends in µm", /2 points \(µm, µm\)/.test(await p.locator("#formBody").innerText()), await p.locator("#formBody").innerText());
  await p.fill("#spP", "13 -2"); check("one point is refused in words", (await p.locator("#formOk").isDisabled()) && /two points/.test(await p.locator("#spMsg").innerText())); await p.fill("#spP", "13 -2\n17.5, 3.25"); await p.click("#formOk"); await W(p, 250);
  check("typed, it goes exactly from one to the other", same(now(s, await state(p, b)), { kind: "line", x0: 13, y0: -2, x1: 17.5, y1: 3.25 }), J(now(s, await state(p, b))));
  await dlg("Line to area…", "toarea", [["A", "3"]], { width: 3 });
  await expect(p, s, "Area to line", "toline", {}); await img.press("k"); await W(p, 700); const prof = await read(p, () => { const a = P().ana.find(a => a.kind === "ijprofile"); return a && a.res && !a.res.err; }); check("K profiles the outline", prof === true);

  // a threshold's cells: every emitter an outline; kept, named, reloaded
  await p.locator(`#tabs .tk[data-tk="mx-${b}"]`).click(); await W(p, 200); await img.press("Shift+T"); await W(p, 500); const t = await read(p, () => { const t = P().mats[0].sheets[0].thr; return t && { lo: t.lo, hi: t.hi }; });
  await cmd(p, b, "Create selection"); const thr = now(s, await state(p, b)), wt = K("ijSelFrom")(M(s), t); check(`Create selection of the threshold: ${wt.roi.br ? wt.roi.br.length + 1 : 1} outlines, its ${s.z.filter(v => v >= t.lo && v <= t.hi).length} cells`, same(thr, wt.roi) && thr.sub === "comp" && cells(s, thr) === s.z.filter(v => Math.fround(v) >= Math.fround(t.lo) && Math.fround(v) <= Math.fround(t.hi)).length, `${cells(s, thr)} cells`);
  await img.press("t"); await W(p, 400); await img.press("y"); await W(p, 300); await p.fill("#spN", "Emitters"); await p.click("#formOk"); await W(p, 400);
  s = await sheet(p); check("kept by T and named by its properties", s.rois.length === 1 && s.rois[0].name === "Emitters" && same(s.rois[0], thr), J(s.rois.map(r => r.name)));
  await img.press("Shift+A"); await W(p, 700); await p.reload(); await ready(p); await W(p, 900); s = await sheet(p);
  check("after a reload the selection is there, every outline of it", s.rois.length === 1 && same(s.rois[0], thr));
  await p.locator(`#tabs .tk[data-tk="mx-${b}"]`).click(); await p.locator('.titlebar .mb[data-menu="mxanalyze"]').click(); await W(p, 250); await item(p, "Tools").hover(); await W(p, 350); await item(p, "ROI Manager").click(); await W(p, 400);
  await p.locator(".roirow").first().click(); await W(p, 300); check("a click in the manager shows it", same(now(s, await state(p, b)), thr) && /^Composite · N /.test(await foot(p, b)), await foot(p, b));
});

for (const [vw, vh] of [[1024, 768], [390, 844]]) await page(`The dialogs at ${vw} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); const s = await sheet(p), b = s.bid;
  await win(p, b).locator(".mximg").scrollIntoViewIfNeeded(); await tool(p, b, "oval"); await drag(p, b, [20, 20], [34, 36]);
  for (const name of ["Specify…", "Scale…", "Rotate…", "Translate…", "Interpolate…", "Enlarge…", "Make band…"]) { await cmd(p, b, name);
    const g = await read(p, () => { const e = document.querySelector("#formModal .sheet"), r = e.getBoundingClientRect(), wide = [...e.querySelectorAll("input,select,label,p,button")].filter(x => x.offsetWidth && x.getBoundingClientRect().right > r.right + 1).length; return { in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, wide }; });
    check(`${name} is whole on the screen, nothing cut`, g.in && g.wide === 0, J(g)); await p.keyboard.press("Escape"); await W(p, 200); }
  check("the oval is as it was", (await state(p, b)).roi.kind === "oval");
}, { vw: { width: vw, height: vh } });

await done();
