/* The rest of ImageJ's Process menu and its Image Calculator on a confocal scan (FIJI_SPEC F.4). A person opens qudi's scan of NV
   centres and finds Process's Noise and Shadows where Fiji has them; takes the hot pixels out with Remove outliers…, adds noise from a
   seed and gets the same noise again from the same seed (the report's macro gives ImageJ the same cells), despeckles; empties the
   cells outside a range with NaN background… and fills them again with Remove NaNs…; lights the scan from the north; types a kernel
   (an even one refused) and convolves; takes a top hat; sets every cell with Set…; finds AND… waiting on a 32-bit scan and uses it,
   and Salt and pepper, on a mask; subtracts the scan from its noisy copy and divides it by itself in the Image Calculator; undoes one;
   sees the results follow when a cell of the scan is typed over; and reloads. Each result's cells are the ones Kurve's pure functions
   give (tools/ref-test checks those against ImageJ's code, cell by cell). Then the dialogs at 1024 and 390 px.
   Usage: node tools/flows/process.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), ijProcess = K("ijProcess"), KINDS = K("ANA_KINDS");
const { check, page, done, ready } = await start();

// The analyses of a kind, newest last, with the first sheet of the matrix each made.
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat)), s = b && b.sheets[0];
  return { id: a.id, p: a.p, bid: b && b.id, sid: s && s.id, name: s && s.name, nx: s && s.nx, ny: s && s.ny, xs: s && s.x, ys: s && s.y, z: s && s.z, zname: s && s.zname, zunit: s && s.zunit,
    rows: (a.res && a.res.report && a.res.report.sections[0].tables[0].rows) || [], method: a.res && a.res.report && a.res.report.method || "", notes: a.res && a.res.notes || [], err: a.res && a.res.err };
}), kind);
const last = async (p, kind, op) => (await anas(p, kind)).filter(a => !op || a.p.op === op || a.p.mop === op).pop();
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: new RegExp("^\\s*" + words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$") }) }).last();
async function toFront(p, bid) { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (/\bfront\b/.test(await b.getAttribute("class") || "")) return;
  if (await b.isVisible()) { await b.click(); await W(p, 400); return; }
  const t = await b.getAttribute("title"); await p.locator("[data-tk-more]").click(); await W(p, 250); await item(p, t).click(); await W(p, 400); }
// The window's Process menu open, the path's submenus hovered, its last item clicked
async function proc(p, bid, ...path) { await toFront(p, bid); await p.locator('.titlebar .mb[data-menu="process"]').click(); await W(p, 250);
  for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); }
  await item(p, path[path.length - 1]).click(); await W(p, 900); }
async function procLabels(p, bid, ...path) { await toFront(p, bid); await p.locator('.titlebar .mb[data-menu="process"]').click(); await W(p, 250);
  for (const w of path) { await item(p, w).hover(); await W(p, 350); }
  const l = await p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").allInnerTexts(); return l; }
const esc2 = async p => { await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(p, 200); };
const ok = async p => { await p.click("#formOk"); await W(p, 1200); };
const rowsOf = rows => Object.fromEntries(rows.map(e => [e[0], e[1]]));
const axis = (a, n) => a.v ? a.v : Array.from({ length: n }, (_, i) => i === n - 1 ? a.b : a.a + (a.b - a.a) * i / (n - 1));
const matOfA = a => ({ nx: a.nx, ny: a.ny, xs: axis(a.xs, a.nx), ys: axis(a.ys, a.ny), z: a.z });
const sameZ = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i] || v == null && b[i] == null);
const want = (M, p) => ijProcess(M, p).z;

await page("A confocal scan cleaned, filtered and combined by the rest of Process, each cell as ImageJ gives it", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const S0 = await read(p, () => { const b = P().mats[0], s = b.sheets[0]; return { bid: b.id, sid: s.id, nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z, zname: s.zname }; });
  const M = matOfA(S0);
  check("the scan opens: 64 × 64 cells", S0.nx === 64 && S0.ny === 64);

  // Process in Fiji's order, with Noise and Shadows
  const top = await procLabels(p, S0.bid);
  check("Process lists Fiji's commands in Fiji's order", JSON.stringify(top) === JSON.stringify(["Smooth", "Sharpen", "Find edges", "Find maxima…", "Enhance contrast…", "Noise", "Shadows", "Binary", "Math", "FFT", "Filters", "Batch…", "Image calculator…", "Subtract background…"]), JSON.stringify(top));
  await esc2(p);
  const noise = await procLabels(p, S0.bid, "Noise");
  check("Process › Noise as Fiji's", JSON.stringify(noise) === JSON.stringify(["Add noise", "Add specified noise…", "Salt and pepper", "Despeckle", "Remove outliers…", "Remove NaNs…"]), JSON.stringify(noise));
  check("Salt and pepper waits on a scan of counts, its tooltip saying an 8-bit image is needed", await item(p, "Salt and pepper").isDisabled() && /8-bit image is needed/.test(await item(p, "Salt and pepper").getAttribute("title")));
  await esc2(p);
  const sh = await procLabels(p, S0.bid, "Shadows");
  check("Process › Shadows: the eight directions", JSON.stringify(sh) === JSON.stringify(["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"]), JSON.stringify(sh));
  await esc2(p);
  const mth = await procLabels(p, S0.bid, "Math");
  check("Process › Math in Fiji's order, with AND, OR, XOR and Set", JSON.stringify(mth.slice(0, 18)) === JSON.stringify(["Add…", "Subtract…", "Multiply…", "Divide…", "AND…", "OR…", "XOR…", "Min…", "Max…", "Gamma…", "Set…", "Log", "Exp", "Square", "Square root", "Reciprocal", "NaN background…", "Abs"]), JSON.stringify(mth));
  check("the scan's counts are whole numbers below 65536: AND… takes it as ImageJ's 16-bit image", !await item(p, "AND…").isDisabled() && /16-bit image/.test(await item(p, "AND…").getAttribute("title")), await item(p, "AND…").getAttribute("title"));
  await esc2(p);
  const flt = await procLabels(p, S0.bid, "Filters");
  check("Process › Filters: Convolve first, Top hat ninth, then the six for stacks, as Fiji's", flt[0] === "Convolve…" && flt[8] === "Top hat…" && flt.length === 15 && flt.slice(9).every(w => / 3D…$/.test(w)), JSON.stringify(flt));
  await esc2(p);

  // Remove outliers…: the hot pixels taken out
  await proc(p, S0.bid, "Noise", "Remove outliers…");
  check("Remove outliers… opens with ImageJ's radius 2, threshold 50, bright", await p.locator("#aIPo").inputValue() === "outliers" && await p.locator("#aIPr").inputValue() === "2" && await p.locator("#aIPth").inputValue() === "50" && await p.locator("#aIPwh").inputValue() === "bright");
  await p.fill("#aIPth", "-1"); await W(p, 150);
  check("a threshold below 0 is refused (OK waits)", await p.locator("#formOk").isDisabled() && /threshold/i.test(await p.locator("#aIPmsg").innerText()));
  await p.fill("#aIPth", "400"); await W(p, 150); await ok(p);
  const Ro = await last(p, "ijproc", "outliers");
  check("a new matrix _outliers, each cell as ImageJ's Remove Outliers gives it", Ro && /_outliers$/.test(Ro.name) && sameZ(Ro.z, want(M, { op: "outliers", radius: 2, thr: 400, which: "bright" })), JSON.stringify(Ro && { n: Ro.name, err: Ro.err }));
  const changed = Ro.z.filter((v, i) => v !== S0.z[i]).length;
  check(`${changed} cells further than 400 above their circle's median replaced, none raised`, changed > 0 && Ro.z.every((v, i) => v <= S0.z[i] + 1e-3), String(changed));
  check("its report gives ImageJ's command", /run\("Remove Outliers\.\.\.", "radius=2 threshold=400 which=Bright"\);/.test(Ro.method), Ro.method.slice(-90));

  // Add specified noise…: the same seed, the same noise
  await proc(p, S0.bid, "Noise", "Add specified noise…");
  check("Add specified noise… opens with ImageJ's 25 and a seed", await p.locator("#aIPsd").inputValue() === "25" && /^\d+$/.test(await p.locator("#aIPse").inputValue()));
  const s1 = await p.locator("#aIPse").inputValue(); await p.click("#aIPsn"); await W(p, 100);
  check("New gives another seed", await p.locator("#aIPse").inputValue() !== s1);
  await p.fill("#aIPsd", "300"); await p.fill("#aIPse", "20261221"); await W(p, 150);
  check("the dialog says the same noise comes each time, and in ImageJ", /seed 20261221/.test(await p.locator("#aIPmsg").innerText()));
  await ok(p);
  const N1 = await last(p, "ijproc", "noise");
  check("_noise: each cell the scan's plus Java's normal random number from seed 20261221, times 300", N1 && sameZ(N1.z, want(M, { op: "noise", sd: 300, seed: 20261221 })) && N1.zname === `${S0.zname} with noise`, JSON.stringify(N1 && { n: N1.name, z: N1.zname }));
  check("its report gives ImageJ the same seed", /random\("seed", 20261221\); run\("Add Specified Noise\.\.\.", "standard=300"\);/.test(N1.method), N1.method.slice(-90));
  await proc(p, S0.bid, "Noise", "Add specified noise…"); await p.fill("#aIPsd", "300"); await p.fill("#aIPse", "20261221"); await ok(p);
  const N2 = await last(p, "ijproc", "noise");
  check("the same seed again: the same cells", N2 && N2.id !== N1.id && sameZ(N2.z, N1.z));
  await proc(p, S0.bid, "Noise", "Add noise");
  const N3 = await last(p, "ijproc", "noise");
  check("Add noise: at once, standard deviation 25, its own seed kept with it", N3 && N3.p.sd === 25 && Number.isInteger(N3.p.seed) && sameZ(N3.z, want(M, { op: "noise", sd: 25, seed: N3.p.seed })) && /run\("Add Noise"\);/.test(N3.method));

  await procLabels(p, N1.bid, "Math");
  check("on the noisy copy (not whole numbers) AND… waits: ImageJ leaves a 32-bit image's values as they are", await item(p, "AND…").isDisabled() && /32-bit image/.test(await item(p, "AND…").getAttribute("title")));
  await esc2(p);

  // Despeckle on the noisy copy
  await proc(p, N1.bid, "Noise", "Despeckle");
  const Dk = await last(p, "ijproc", "despeckle");
  check("Despeckle: at once, each cell the median of its 3 × 3 square", Dk && sameZ(Dk.z, want(matOfA(N1), { op: "despeckle" })));

  // NaN background… empties the cells outside a range; Remove NaNs… fills them
  await proc(p, S0.bid, "Math", "NaN background…");
  const mid = await read(p, () => { const z = P().mats[0].sheets[0].z.slice().sort((a, b) => a - b); return z[Math.floor(z.length * 0.97)]; });
  await p.fill("#aIPl", "0"); await p.fill("#aIPh", String(mid)); await W(p, 150); await ok(p);
  const Nb = await last(p, "ijproc", "nan"), emp = Nb.z.filter(v => v == null).length;
  check(`NaN background… empties the brightest cells: ${emp} empty`, emp > 50 && emp < 200, String(emp));
  await proc(p, Nb.bid, "Noise", "Remove NaNs…");
  check("Remove NaNs… opens with radius 2 and counts the cells to fill", await p.locator("#aIPr").inputValue() === "2" && new RegExp(`${emp} empty cells to fill`).test(await p.locator("#aIPmsg").innerText()), await p.locator("#aIPmsg").innerText());
  await p.fill("#aIPr", "3"); await ok(p);
  const Rn = await last(p, "ijproc", "nans"), M_nb = matOfA(Nb);
  check("each empty cell given its circle's median, the others kept", Rn && sameZ(Rn.z, want(M_nb, { op: "nans", radius: 3 })) && Rn.z.every((v, i) => Nb.z[i] == null || v === Nb.z[i]) && Rn.z.filter(v => v == null).length < emp);
  check("its report counts the cells filled", rowsOf(Rn.rows)["Empty cells filled"] === emp - Rn.z.filter(v => v == null).length, JSON.stringify(rowsOf(Rn.rows)));

  // Shadows › North
  await proc(p, S0.bid, "Shadows", "North");
  const Sh = await last(p, "ijproc", "shadow");
  check("Shadows › North: at once, a matrix _north, ImageJ's kernel", Sh && Sh.p.dir === "north" && /_north$/.test(Sh.name) && sameZ(Sh.z, want(M, { op: "shadow", dir: "north" })) && /run\("North"\);/.test(Sh.method), JSON.stringify(Sh && { n: Sh.name }));

  // Filters › Convolve…: a kernel typed, an even one refused
  await proc(p, S0.bid, "Filters", "Convolve…");
  check("Convolve… opens with ImageJ's 5 × 5 kernel, normalised", /24/.test(await p.locator("#aIPkt").inputValue()) && await p.locator("#aIPnz").isChecked() && /5 × 5/.test(await p.locator("#aIPmsg").innerText()));
  await p.fill("#aIPkt", "1 1\n1 1"); await W(p, 150);
  check("an even kernel is refused in words", await p.locator("#formOk").isDisabled() && /odd width and height/.test(await p.locator("#aIPmsg").innerText()), await p.locator("#aIPmsg").innerText());
  await p.fill("#aIPkt", "1 2 1\n2 x 2\n1 2 1"); await W(p, 150);
  check("a word in the kernel is refused, naming it", await p.locator("#formOk").isDisabled() && /“x” in row 2/.test(await p.locator("#aIPmsg").innerText()));
  await p.fill("#aIPkt", "1 2 1\n2 4 2\n1 2 1"); await W(p, 150); await ok(p);
  const Cv = await last(p, "ijproc", "convolve");
  check("a 3 × 3 blur, normalised: each cell as ImageJ's Convolver gives it", Cv && sameZ(Cv.z, want(M, { op: "convolve", kernel: "1 2 1\n2 4 2\n1 2 1" })) && /text1=\[1 2 1\\n2 4 2\\n1 2 1\] normalize/.test(Cv.method), Cv && Cv.method.slice(-80));

  // Filters › Top hat…
  await proc(p, S0.bid, "Filters", "Top hat…");
  await p.fill("#aIPr", "4"); await W(p, 150); await ok(p);
  const Th = await last(p, "ijproc", "tophat");
  check("Top hat of radius 4: the scan less its opening, as ImageJ's", Th && sameZ(Th.z, want(M, { op: "tophat", radius: 4 })) && Th.z.every(v => v >= 0) && Th.zname === `${S0.zname} less its opening`, JSON.stringify(Th && { z: Th.zname }));

  // Math › Set…
  await proc(p, S0.bid, "Math", "Set…");
  await p.fill("#aIPv", "12.5"); await ok(p);
  const St = await last(p, "ijproc", "set");
  check("Set… gives every cell 12.5", St && St.z.every(v => v === 12.5));

  // The Image Calculator: the noisy copy less the scan is the noise; the scan over itself is 1
  await proc(p, S0.bid, "Image calculator…");
  check("Image calculator… opens on the scan, its thirteen operations as ImageJ's", await p.locator("#aICa").inputValue() === S0.sid && (await p.locator("#aICo option").count()) === 13);
  await p.selectOption("#aICa", N1.sid); await p.selectOption("#aICo", "sub"); await p.selectOption("#aICb", S0.sid); await W(p, 150);
  check("it says the result follows both", /follows both/.test(await p.locator("#aICmsg").innerText()));
  await ok(p);
  const Cs = await last(p, "ijcalc", "sub");
  const ins = (a, b) => [{ mat: Object.assign(matOfA(a), { zname: "Z" }), name: "A", which: 1 }, { mat: Object.assign(matOfA(b), { zname: "Z" }), name: "B", which: 2 }];
  check("Subtract: each cell as ImageJ's FloatBlitter gives it, the noise back within single precision", Cs && sameZ(Cs.z, KINDS.ijcalc.run(ins(N1, S0), { op: "sub" }).mat.z) && Math.abs(Cs.z.reduce((a, b) => a + b, 0) / Cs.z.length) < 60, JSON.stringify(Cs && { n: Cs.name, err: Cs.err }));
  check("its report gives ImageJ's imageCalculator", /imageCalculator\("Subtract create 32-bit", "[^"]+", "[^"]+"\);/.test(Cs.method));
  await proc(p, S0.bid, "Image calculator…"); await p.selectOption("#aICo", "div"); await p.selectOption("#aICb", S0.sid); await ok(p);
  const Cd = await last(p, "ijcalc", "div");
  check("the scan divided by itself: 1, its zero cells left empty and said", Cd && Cd.z.every(v => v === 1 || v == null) && (Cd.z.some(v => v == null) ? /divided by zero/.test(Cd.notes.join(" ")) : true));

  // A mask: Salt and pepper and AND… on it
  await proc(p, S0.bid, "Binary", "Convert to mask…"); await p.locator("#aIPdk").check(); await ok(p);
  const Mk = await last(p, "ijproc", "mask");
  const salt = await procLabels(p, Mk.bid, "Noise");
  check("on the mask (0 and 255) Salt and pepper can be chosen", salt.includes("Salt and pepper") && !await item(p, "Salt and pepper").isDisabled());
  await item(p, "Salt and pepper").click(); await W(p, 1000);
  const Sp = await last(p, "ijproc", "salt");
  check("Salt and pepper: 5 % of the cells 255 or 0, from its seed", Sp && sameZ(Sp.z, want(matOfA(Mk), { op: "salt", seed: Sp.p.seed })) && Sp.z.filter((v, i) => v !== Mk.z[i]).length > 0);
  await proc(p, Mk.bid, "Math", "AND…");
  check("AND… opens with ImageJ's 11110000", await p.locator("#aIPbv").inputValue() === "11110000" && /8-bit image/.test(await p.locator("#aIPmsg").innerText()));
  await p.fill("#aIPbv", "12"); await W(p, 150);
  check("a value that is not binary is refused", await p.locator("#formOk").isDisabled());
  await p.fill("#aIPbv", "10000000"); await ok(p);
  const An = await last(p, "ijproc", "and");
  check("AND 10000000: 255 becomes 128, 0 stays", An && An.z.every((v, i) => v === (Mk.z[i] === 255 ? 128 : 0)) && /run\("8-bit"\); run\("AND\.\.\.", "value=10000000"\);/.test(An.method));

  // One undo takes the last result back
  const nA = await read(p, () => P().ana.length);
  await p.keyboard.press("Control+z"); await W(p, 700);
  check("one undo takes AND and its matrix back", await read(p, () => P().ana.length) === nA - 1);

  // A cell of the scan typed over: the results follow
  await toFront(p, S0.bid);
  await win(p, S0.bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, S0.bid).locator(".mxval").click(); await win(p, S0.bid).locator(".mxval").fill("5e6"); await win(p, S0.bid).locator(".mxval").press("Enter"); await W(p, 1800);
  const S1 = await read(p, () => { const s = P().mats[0].sheets[0]; return { nx: s.nx, ny: s.ny, xs: s.x, ys: s.y, z: s.z }; }), M1 = matOfA(S1);
  const Ro2 = (await anas(p, "ijproc")).find(a => a.id === Ro.id), N12 = (await anas(p, "ijproc")).find(a => a.id === N1.id), Cs2 = (await anas(p, "ijcalc")).find(a => a.id === Cs.id);
  check("a cell typed over to 5e6: Remove outliers is worked out again and takes it out", Ro2 && sameZ(Ro2.z, want(M1, { op: "outliers", radius: 2, thr: 400, which: "bright" })) && Math.max(...Ro2.z) < 5e6);
  check("the noisy copy follows with the same seed, and the subtraction with it", N12 && sameZ(N12.z, want(M1, { op: "noise", sd: 300, seed: 20261221 })) && Cs2 && sameZ(Cs2.z, KINDS.ijcalc.run(ins(N12, S1), { op: "sub" }).mat.z));

  // A reload
  const n = (await anas(p, "ijproc")).length + (await anas(p, "ijcalc")).length;
  await p.reload(); await ready(p); await W(p, 800);
  check(`after a reload the ${n} results are there`, (await anas(p, "ijproc")).length + (await anas(p, "ijcalc")).length === n);
  check("the project's rules hold", (await read(p, () => projCheck(P()))).length === 0);
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`The Process dialogs at ${w} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const bid = await read(p, () => P().mats[0].id);
  for (const path of [["Filters", "Convolve…"], ["Noise", "Add specified noise…"], ["Noise", "Remove outliers…"], ["Image calculator…"]]) {
    await proc(p, bid, ...path);
    check(`${path[path.length - 1]} fits the screen`, await read(p, () => { const r = document.querySelector("#formModal .sheet").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
    await p.click("#formCancel"); await W(p, 250);
  }
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: w, height: h } });

await done();
