/* Edit › Clear, Clear outside, Fill… and Invert, Process › FFT › Custom filter… and Image › Zoom › To selection on a confocal scan
   (FIJI_SPEC F.14). A person opens qudi's scan of NV centres, looks at one emitter as large as it fits, takes it out of the scan, keeps
   nothing but it, puts a value where it was and then another, turns the scan over (its display's range as ImageJ uses it), types a cell
   over and reloads; then draws an oval on the scan's FFT, makes it a mask and filters the scan with it.
   Usage: node tools/flows/edits.mjs [kurve.html]   (ONLY="words" runs the pages so named) */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here, FILE } from "./lib.mjs";
import { loadKurve } from "../ref/run.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const K = loadKurve(FILE), { check, page, done, ready } = await start(), J = JSON.stringify;
const mats = p => read(p, () => P().mats.map(b => { const s = b.sheets[0]; return { bid: b.id, sid: s.id, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, zname: s.zname, zunit: s.zunit, disp: s.disp }; }));
const anas = p => read(p, () => (P().ana || []).map(a => ({ kind: a.kind, name: a.name, p: a.p, err: a.res && a.res.err, method: a.res && a.res.report && a.res.report.method, notes: a.res && a.res.notes, rows: a.res && a.res.report ? a.res.report.sections[0].tables[0].rows : [] })));
const win = (p, bid) => p.locator(`#w-mx-${bid}`), front = async (p, bid) => { const b = p.locator(`.tk[data-tk="mx-${bid}"]`); if (!/\bfront\b/.test(await b.getAttribute("class") || "")) { await b.click(); await W(p, 400); } };
const at = (p, bid, r, c) => read(p, ([bid, r, c]) => { const box = document.querySelector(`#w-mx-${bid} .mximg`), g = box._g, b = box.getBoundingClientRect(), i = g.fx ? g.nx - 1 - c : c, j = g.fy ? g.ny - 1 - r : r; return [b.left + g.tx + (i + 0.5) * g.mx, b.top + g.ty + (j + 0.5) * g.my]; }, [bid, r, c]);
const drag = async (p, bid, a, b) => { const q = await at(p, bid, ...a), t = await at(p, bid, ...b); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.move((q[0] + t[0]) / 2, (q[1] + t[1]) / 2, { steps: 3 }); await p.mouse.move(...t, { steps: 3 }); await p.mouse.up(); await W(p, 250); };
const tool = async (p, k) => { await p.locator(`#mxTools [data-mxt="${k}"]`).click(); await W(p, 200); };
const it = (p, t) => p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z ])") }).last();
const cmd = async (p, top, ...path) => { await p.locator(`.titlebar .mb[data-menu="${top}"]`).click(); await W(p, 250); for (const t of path.slice(0, -1)) { await it(p, t).hover(); await W(p, 350); } await it(p, path[path.length - 1]).click(); await W(p, 700); };
const geo = (p, bid) => read(p, bid => { const g = document.querySelector(`#w-mx-${bid} .mximg`)._g; return { tx: g.tx, ty: g.ty, mx: g.mx, my: g.my, port: g.port }; }, bid);
const brightest = s => { let b = -1; s.z.forEach((v, i) => { const r = Math.floor(i / s.nx), c = i % s.nx; if (r > 9 && c > 9 && r < s.ny - 10 && c < s.nx - 10 && (b < 0 || v > s.z[b])) b = i; }); return [Math.floor(b / s.nx), b % s.nx]; };
const inBox = (i, nx, r, c, d) => Math.abs(Math.floor(i / nx) - r) <= d && Math.abs(i % nx - c) <= d, fin = z => z.filter(v => v != null), sd = z => { const a = fin(z), m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };

await page("An emitter cleared, kept alone, filled, the scan turned over", async p => {
  await pickFiles(p, [NV]); await W(p, 1200);
  const s = (await mats(p))[0], [R, C] = brightest(s), D = 4;
  await p.locator('.titlebar .mb[data-menu="edit"]').click(); await W(p, 300);
  const E = await read(p, () => [...document.querySelectorAll(".menu")].flatMap(m => [...m.querySelectorAll("[role^=menuitem]")].map(e => e.textContent.trim().replace(/\s+/g, " ") + (e.getAttribute("aria-disabled") === "true" || e.disabled ? " (off)" : ""))));
  check("Edit has Clear, Clear outside, Fill… waiting for an area, and Invert", ["Clear (off)", "Clear outside (off)", "Fill… (off)"].every(t => E.includes(t)) && E.some(t => /^Invert ?Shift\+I$/.test(t)), J(E));
  await p.keyboard.press("Escape"); await W(p, 200);

  await tool(p, "rect"); await drag(p, s.bid, [R - D, C - D], [R + D, C + D]);
  const g0 = await geo(p, s.bid); await cmd(p, "image", "Zoom", "To selection"); const g1 = await geo(p, s.bid), w = 9 * g1.mx, mid = [g1.tx + (C + 0.5) * g1.mx, g1.ty + (s.ny - 1 - R + 0.5) * g1.my];
  check("Zoom › To selection: larger by ImageJ's levels while it fits, its middle in the middle", g1.mx > g0.mx && [12, 16, 24, 32].includes(g1.mx) && w < g1.port.w && Math.abs(mid[0] - g1.port.x - g1.port.w / 2) <= 1 && Math.abs(mid[1] - g1.port.y - g1.port.h / 2) <= 1, J([g0.mx, g1, mid]));
  await p.keyboard.press("0"); await W(p, 200);

  await cmd(p, "edit", "Clear"); let L = await mats(p), q = L[1];
  check("Clear: a new matrix, the emitter's 81 cells empty and the rest as they were", L.length === 2 && /_cleared$/.test(q.name) && q.z.every((v, i) => inBox(i, s.nx, R, C, D) ? v === null : v === s.z[i]), q && q.name + " " + q.z.filter(v => v == null).length);
  check("the scan itself as it was taken", J(L[0].z) === J(s.z));
  check("its image opens in front", /\bfront\b/.test(await p.locator(`.tk[data-tk="mx-${q.bid}"]`).getAttribute("class")));
  let A = await anas(p); check("what was done, and the same in ImageJ", A[0].rows.some(r => r[0] === "Cells emptied" && r[1] === 81) && /makeRectangle\(\d+, \d+, 9, 9\);? run\("Set\.\.\.", "value=NaN"\)/.test(A[0].method), J(A[0].rows) + A[0].method);

  await front(p, s.bid); await cmd(p, "edit", "Clear outside"); L = await mats(p); q = L[2];
  check("Clear outside: nothing but the emitter", /_inside$/.test(q.name) && q.z.every((v, i) => inBox(i, s.nx, R, C, D) ? v === s.z[i] : v === null), q.name);

  await front(p, s.bid); await cmd(p, "edit", "Fill…"); const top = Math.max(...fin(s.z));
  check("Fill… asks for the value, the highest shown to begin with", Math.abs(parseFloat(await p.inputValue("#aEDv")) / top - 1) < 1e-5, await p.inputValue("#aEDv"));
  await p.fill("#aEDv", "nothing"); await W(p, 200); check("a word is refused", /"nothing" is not a number/.test(await p.innerText("#aEDmsg")) && await p.locator("#formOk").isDisabled(), await p.innerText("#aEDmsg"));
  await p.fill("#aEDv", "250"); await p.click("#formOk"); await W(p, 800); L = await mats(p); q = L[3];
  check("the cells hold 250", /_filled$/.test(q.name) && q.z.every((v, i) => v === (inBox(i, s.nx, R, C, D) ? 250 : s.z[i])), q.name);

  await front(p, s.bid); await p.locator(`#w-mx-${s.bid} .mximg`).focus(); await p.keyboard.press("Shift+A"); await p.keyboard.press("Shift+I"); await W(p, 900); L = await mats(p); q = L[4]; const lo = Math.min(...fin(s.z)), f = Math.fround;
  check("Shift+I turns the whole scan over between its least and greatest value", /_inverted$/.test(q.name) && q.z.every((v, i) => v === f(f(top) - f(f(s.z[i]) - f(lo)))) && /, inverted$/.test(q.zname), q.name + " " + q.zname);
  check("five results, nothing else made", L.length === 5, L.map(m => m.name).join());

  // the display's range is the one ImageJ inverts about
  await front(p, s.bid); await p.locator(`#w-mx-${s.bid} .mximg`).focus(); await p.keyboard.press("c"); await W(p, 400); await p.click('.mxbc:visible [data-bca="set"]'); await W(p, 200); await p.fill("#bsLo", "1000"); await p.fill("#bsHi", "40000"); await p.click("#formOk"); await W(p, 400);
  const d = (await mats(p))[0].disp; await cmd(p, "edit", "Invert"); L = await mats(p); q = L[5];
  check("with a range shown, between its ends", d && q && q.z.every((v, i) => v === f(f(d.hi) - f(f(s.z[i]) - f(d.lo)))), J(d) + " " + (q && q.name));

  // followed: a cell of the scan typed over
  await front(p, s.bid); await win(p, s.bid).locator('[data-mxv="cells"]').click(); await W(p, 400); await p.keyboard.press("Control+Home"); await p.keyboard.type("777"); await p.keyboard.press("Enter"); await W(p, 1200); L = await mats(p);
  const k = L[0].z.findIndex((v, i) => v !== s.z[i]); check("a cell of the scan typed over: every result follows", k >= 0 && L[0].z[k] === 777 && L[1].z[k] === 777 && L[2].z[k] === null && L[3].z[k] === 777 && L[5].z[k] === f(f(d.hi) - f(777 - f(d.lo))), J([k, L[1].z[k], L[2].z[k], L[3].z[k], L[5].z[k]]));
  await p.keyboard.press("Control+z"); await W(p, 900); check("and back with Ctrl+Z", J((await mats(p)).map(m => m.z)) === J([s.z, ...L.slice(1).map((m, i) => m.z.map((v, j) => j === k ? [s.z[k], null, s.z[k], f(f(top) - f(f(s.z[k]) - f(lo))), f(f(d.hi) - f(f(s.z[k]) - f(d.lo)))][i] : v))]));
  const before = J((await mats(p)).map(m => [m.name, m.z])); await p.reload(); await ready(p); await W(p, 800); check("a reload keeps them", J((await mats(p)).map(m => [m.name, m.z])) === before);
});

await page("A mask drawn on the FFT as a custom filter", async p => {
  await pickFiles(p, [NV]); await W(p, 1200); const s = (await mats(p))[0];
  await p.locator('.titlebar .mb[data-menu="process"]').click(); await W(p, 250); await it(p, "FFT").hover(); await W(p, 350);
  check("Custom filter… waits for another matrix", await it(p, "Custom filter…").isDisabled() && /another matrix/.test(await it(p, "Custom filter…").getAttribute("title")), await it(p, "Custom filter…").getAttribute("title")); await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await W(p, 200);
  await cmd(p, "process", "FFT", "FFT"); let L = await mats(p); const F = L[1];
  await tool(p, "oval"); await drag(p, F.bid, [31 - 9, 32 - 9], [31 + 9, 32 + 9]); await cmd(p, "edit", "Selection", "Create mask"); L = await mats(p); const Mk = L[2], n = Mk.z.filter(v => v === 255).length;
  check("an oval on the FFT made a mask of 0 and 255", /_mask$/.test(Mk.name) && n > 200 && n < 300, `${n}`);
  await front(p, s.bid); await cmd(p, "process", "FFT", "Custom filter…");
  check("the mask is offered as the filter, over 255, and its stretching said", await p.inputValue("#aCUf") === Mk.sid && await p.isChecked("#aCUb") && /Transformed as 128 × 128; the filter, 64 × 64, is stretched to it/.test(await p.innerText("#aCUmsg")), await p.innerText("#aCUmsg"));
  await p.selectOption("#aCUf", s.sid); await W(p, 200); check("the scan as its own filter is refused", /another matrix/.test(await p.innerText("#aCUmsg")) && await p.locator("#formOk").isDisabled(), await p.innerText("#aCUmsg"));
  await p.selectOption("#aCUf", Mk.sid); await W(p, 200); check("chosen again, over 255 again", await p.isChecked("#aCUb")); await p.click("#formOk"); await W(p, 1200); L = await mats(p); const q = L[3];
  const want = K("ijCustomFilter")({ nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z }, { nx: Mk.nx, ny: Mk.ny, x: Mk.x, y: Mk.y, z: Mk.z }, { bytes: true }), mean = z => fin(z).reduce((a, b) => a + b, 0) / fin(z).length;
  check("the filtered scan, every cell ImageJ's", q && /_filtered$/.test(q.name) && q.z.every((v, i) => v === want.z[i]), q && q.name);
  check("smoother, its mean kept", sd(q.z) < 0.97 * sd(s.z) && Math.abs(mean(q.z) / mean(s.z) - 1) < 0.02 && J([q.x, q.y, q.zunit]) === J([s.x, s.y, s.zunit]), J([sd(s.z), sd(q.z), mean(s.z), mean(q.z)]));
  const A = (await anas(p)).pop(); check("its settings and ImageJ's command", A.rows.some(r => r[0] === "Filter's values" && /over 255/.test(r[1])) && /run\("Custom Filter\.\.\.", "filter=\[.*_mask\]"\)/.test(A.method), J(A.rows));
});

for (const [vw, vh] of [[1024, 768], [390, 844]]) await page(`The dialogs at ${vw} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1000); const s = (await mats(p))[0]; await p.setViewportSize({ width: vw, height: vh }); await W(p, 700);
  await tool(p, "oval"); await drag(p, s.bid, [20, 20], [34, 36]);
  for (const [n, path, sel] of [["Fill", ["edit", "Fill…"], "#aEDv"], ["Custom filter", ["process", "FFT", "Custom filter…"], "#aCUf"]]) {
    if (n === "Custom filter") { await cmd(p, "process", "FFT", "FFT"); await front(p, s.bid).catch(() => {}); }
    await cmd(p, ...path); const b = await p.locator("#formModal .sheet").boundingBox(), over = await read(p, () => { const e = document.querySelector("#formModal .sheet"); return [...e.querySelectorAll("input,select,textarea,label,p,button")].filter(q => q.offsetParent && q.getBoundingClientRect().right > e.getBoundingClientRect().right + 1).map(q => q.id || q.textContent.slice(0, 20)); });
    check(`${n}: within the screen, nothing cut off`, await p.locator(sel).isVisible() && b.x >= -1 && b.x + b.width <= vw + 1 && b.y >= -1 && b.y + b.height <= vh + 1 && !over.length, J(b) + J(over)); if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `edits-${n.slice(0, 4)}-${vw}.png`) });
    await p.keyboard.press("Escape"); await W(p, 300);
  }
});
await done();
