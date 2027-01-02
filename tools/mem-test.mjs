/* What a large project holds in memory, and that nothing is lost by holding less (DESIGN.md, Memory; D3_SPEC, Large surfaces).

   Usage: node tools/mem-test.mjs [kurve.html]        ONLY="3D" runs the sections whose name holds the words

   The memory is the page's own after a garbage collection (JavaScript's heap and its arrays' stores, by the browser's own
   count), so it does not depend on the machine; the budgets are about twice what was measured on 23.12. The rest checks what
   the savings could break: a surface drawn straight into pixels against the same one drawn polygon by polygon, its readout,
   symbols left out because others hide them, and projects whose values are read only when they are opened (two tabs, undo after
   leaving, copying from one, a backup). The sections run at the same time, each in a browser context of its own. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createServer } from "node:http";
const here = dirname(fileURLToPath(import.meta.url)), FILE = resolve(process.argv[2] || join(here, "..", "kurve.html")), ONLY = process.env.ONLY || "";
const server = createServer((req, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(readFileSync(FILE)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL = `http://127.0.0.1:${server.address().port}/kurve.html`;
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright")); }
catch (e) { ({ chromium } = await import("/opt/node22/lib/node_modules/playwright/index.mjs")); }
const browser = await chromium.launch();
let pass = 0, fail = 0;
const ready = (p) => p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj && S.projects && S.projects.length, null, { timeout: 30000 });
const tools = () => {
  window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.until = async (f, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) return false; await wait(15); } return true; };
  // Books of scans: a noisy background with a dozen spots.
  window.scans = (n, k, pre = "") => Array.from({ length: k }, (_, s) => { const r = mulberry32(s + 1), z = new Array(n * n), sp = Array.from({ length: 12 }, () => [r() * n, r() * n, n * (0.01 + 0.04 * r()), 200 + 800 * r()]);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let v = 50 + 5 * r(); for (const q of sp) { const d = ((b - q[0]) ** 2 + (a - q[1]) ** 2) / (q[2] * q[2]); if (d < 30) v += q[3] * Math.exp(-d); } z[a * n + b] = v; }
    return { id: "s" + pre + s, name: "Scan" + pre + (s + 1), nx: n, ny: n, x: { a: 0, b: 8 }, y: { a: 0, b: 8 }, z, xname: "x", xunit: "µm", yname: "y", yunit: "µm", zname: "Counts", zunit: "c/s" }; });
  window.book = async (name, n, k, g, pre) => { const sh = scans(n, k, pre), pr = blankProject(name); pr.mats = [{ id: "b" + pre, name: "Stack", sheets: sh }]; pr.graphs = sh.slice(0, g).map((s, i) => ({ id: newGid(), name: "3D " + (i + 1), cols: [], plot: { layout: "3d", mat: s.id } })); await createProject(pr, "made"); await wait(500); return S.pid; };
};
async function section(name, fn) {
  if (ONLY && !name.toLowerCase().includes(ONLY.toLowerCase())) return; const lines = [], errs = [];
  const check = (what, ok, more) => { ok ? pass++ : fail++; lines.push(`  ${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : "   " + (more === undefined ? "" : String(more).slice(0, 600))}`); };
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const open = async () => { const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/net::|Failed to load/.test(m.text())) errs.push(m.text()); }); await p.goto(URL); await ready(p); await p.evaluate(tools); await p.evaluate(() => { prefSet("anim", false); applyAnim(); });
    const c = await ctx.newCDPSession(p); p.mb = async () => { for (let i = 0; i < 2; i++) { await c.send("HeapProfiler.collectGarbage"); await p.waitForTimeout(150); } const h = await c.send("Runtime.getHeapUsage"); return (h.usedSize + (h.backingStorageSize || 0)) / 1048576; }; return p; };
  try { await fn(await open(), check, open); } catch (e) { check("ran to its end", false, e.stack || e); }
  check("no page errors", !errs.length, errs.slice(0, 3).join(" | ")); await ctx.close(); console.log(name + "\n" + lines.join("\n")); }

await Promise.all([
  section("3D: a surface of 4 million cells", async (p, check) => {
    await p.evaluate(() => book("Big", 2000, 1, 0, "a")); const m0 = await p.mb();
    const t = await p.evaluate(async () => { const a = performance.now(); plotMatrix("sa0", "3d"); await wait(0); const plot = performance.now() - a; await wait(400); renderPlot(); const b = performance.now(); renderPlot(); return { plot, again: performance.now() - b, n: S.geo.d3.sc.cells.n, keeps: Object.values(S.geo.d3.sc.cells).reduce((s, v) => s + (v && v.length || 0), 0) }; });
    const m1 = await p.mb();
    check("every one of its 3 996 001 cells drawn, no polygon kept", t.n === 1999 * 1999 && t.keeps === 0, JSON.stringify(t));
    check(`its graph holds less than 25 MB beyond the matrix (${(m1 - m0).toFixed(0)}; it was 770)`, m1 - m0 < 25);
    check(`a redraw that changes nothing works nothing out again (${t.again.toFixed(0)} ms; it was 15 000)`, t.again < 60, t.again);
    const turn = await p.evaluate(() => { const o = d3Opts(plotCfg()); S.d3drag = { g: GID(), az: o.az, el: o.el, moved: true }; const a = performance.now(); for (let i = 0; i < 8; i++) { S.d3drag.az += 3; renderPlot(); } const ms = (performance.now() - a) / 8, c = S.geo.d3.coarse; S.d3drag = null; renderPlot(); return { ms, c, buf: D3BUF }; });
    check(`turned, a frame under 200 ms (${turn.ms.toFixed(0)}), drawn coarser, its buffers let go afterwards`, turn.ms < 200 && turn.c && turn.buf === null, JSON.stringify(turn));
    // Forty values typed into it: the undo steps held to a size.
    const u = await p.evaluate(async () => { for (let i = 0; i < 40; i++) { matPut("sa0", (s) => { const z = s.z.slice(); z[i] = i; return Object.assign({}, s, { z }); }, { undo: "typing " + i, log: "typed", rec: "typed value " + i }); await wait(0); } await until(() => !Object.keys(S.store.busy).length, 60000); return undoStack.length; }); const m2 = await p.mb();
    check(`forty values typed into it: the steps kept are held to UNDO_BYTES (${u} steps; ${(m2 - m1).toFixed(0)} MB in all, the matrix as it is now among them)`, u >= 3 && u < 40 && m2 - m1 < 330, u + " " + (m2 - m1));
    const back = await p.evaluate(() => { const n = undoStack.length; for (let i = 0; i < n; i++) undo(); return [n, matOf("sa0").z[39] !== 39, matOf("sa0").z[40 - n] !== 40 - n, matOf("sa0").z[0]]; });
    check("…and each of them still undoes", back[1] && back[2], JSON.stringify(back));
  }),
  section("3D: twelve graphs of 512 × 512", async (p, check) => {
    await p.evaluate(() => book("Scans", 512, 12, 0, "b")); const m0 = await p.mb();
    await p.evaluate(async () => { save({ graphs: P().mats[0].sheets.map((s, i) => ({ id: newGid(), name: "3D " + (i + 1), cols: [], plot: { layout: "3d", mat: s.id } })) }, "graphs"); renderAll(); tileWins(); await wait(2500); for (const g of P().graphs) { activateGraph(g.id); await wait(40); } await wait(1200); }); const m1 = await p.mb();
    check(`tiled, and each brought to the front: less than 30 MB beyond the scans (${(m1 - m0).toFixed(0)}; it was 108)`, m1 - m0 < 30);
    const cv = await p.evaluate(() => { const c = [...document.querySelectorAll("#plot canvas")]; return [c.length, c[0] === D3CV, document.querySelectorAll(".gsnap [data-d3img]").length]; });
    check("one canvas for the graph in front, the others pictures", cv[0] === 1 && cv[1] && cv[2] >= 8, JSON.stringify(cv));
    const gone = await p.evaluate(async () => { await createProject(blankProject("Empty"), "t"); await wait(300); return [D3CV, D3KEEP, PIPE_CACHE.size]; });
    check("another project opened: the 3D canvas and its scene let go", gone[0] === null && gone[1] === null, JSON.stringify(gone));
  }),
  section("3D: 300 000 points", async (p, check) => {
    const mk = () => p.evaluate(async () => { const n = 100000, cols = [makeCol("x", "X", "", Array.from({ length: n }, (_, i) => i / 1000))], g = { id: newGid(), name: "3D", cols: [], plot: { layout: "3d", series: {} } };
      for (let k = 0; k < 3; k++) { const y = Object.assign(makeCol("y", "Y" + k, "", Array.from({ length: n }, (_, i) => Math.sin(i / 500 + k))), { pipe: [], mask: [] }), z = makeCol("ignore", "Z" + k, "", Array.from({ length: n }, (_, i) => Math.cos(i / 700 + k) + k)); cols.push(y, z); g.cols.push(y.id); g.plot.series[y.id] = { type: "scatter", zcol: z.id }; }
      const pr = blankProject("Points"); pr.cols = cols; pr.activeY = g.cols[0]; window._g = g; await createProject(pr, "t"); await wait(700); });
    await mk(); const m0 = await p.mb(); await p.evaluate(async () => { save({ graphs: [_g] }, "g"); renderAll(); await wait(800); }); const m1 = await p.mb();
    check(`plotted: less than 60 MB beyond the columns, the 2D points among them (${(m1 - m0).toFixed(0)}; it was 66 and the scene's own)`, m1 - m0 < 60);
    const r = await p.evaluate(() => { const G = S.geo.d3, M = G.sc.many, k = Math.floor(M.n / 2), L = M.L[M.of[k]], A = L.Q.A, a = M.at[k], q = d3Fwd(G.F, A.x[a], A.y[a], A.z[a]), h = d3Hit(G, M.x[M.n - 1], M.y[M.n - 1]), j = M.at[M.n - 1], B = M.L[M.of[M.n - 1]].Q;
      return { n: M.n, items: G.sc.items.length, e: Math.hypot(q[0] - M.x[k], q[1] - M.y[k]), hit: h && h.row === B.pts[B.A.at[j]].i && h.z === B.A.z[j] && h.c.id === B.c.id }; });
    check("those that show kept as arrays, each where d3Fwd puts its values; the readout on the nearest one names its row", r.items === 0 && r.n > 1000 && r.n < 300000 && r.e < 1e-3 && r.hit, JSON.stringify(r));
  }),
  section("3D: drawn into pixels as by polygons", async (p, check) => {
    await p.evaluate(() => book("Pair", 190, 1, 1, "c")); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const out = {}, m = matOf("sc0"), { X, Y } = matXYOf(m), W = 700, H = 520; m.z[190 * 60 + 70] = null; m.z[190 * 100 + 95] = 1500;
      for (const [name, o] of [["ortho", { az: -60, el: 30 }], ["below", { az: 130, el: -20 }], ["persp", { az: 20, el: 40, persp: true }], ["above", { az: -90, el: 90 }]]) {
        const F = d3Frame(Object.assign({ rx: [0, 8], ry: [0, 8], rz: [0, 1500] }, o), 0, 0, W, H), sc = { C: d3Cols("viridis"), cm: "viridis", lo: 0, hi: 1500, surf: "map", mesh: "#000", bg: "#fff", floor: null, W, H, live: true, fast: false, nc: 0, items: [] };
        const draw = (s) => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); d3Draw(g, s); return g.getImageData(0, 0, W, H).data; };
        const cs = d3Cells(F, X, Y, m.z, 190, 190, 1), a = draw(Object.assign({}, sc, { cells: cs, nc: cs.n, order: d3Order(cs.dep) })), d = Object.assign({}, sc, { dense: { F, X, Y, Z: m.z, nx: 190, ny: 190, step: 1, floor: false }, cells: { n: 1, dense: true }, order: [] }), b = draw(d);
        let far = 0, ink = 0; const bare = (q, i) => q[i] + q[i + 1] + q[i + 2] === 765;   // (its outline apart: polygons are drawn with an edge half a pixel wide)
        for (let i = 4 * W; i < a.length - 4 * W; i += 4) { if ([0, 4, -4, 4 * W, -4 * W].some((o) => bare(a, i + o) || bare(b, i + o))) continue; const e = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (a[i] + a[i + 1] + a[i + 2] < 750) ink++; if (e > 60) far++; }
        // The readout: the same cell or one beside it, or a place whose value differs because another cell edges in front of it.
        let same = 0, all = 0; const small = { F, sc: Object.assign({}, sc, { cells: cs, nc: cs.n, order: d3Order(cs.dep) }), mat: "sc0" }, dense = { F, sc: d, mat: "sc0" };
        for (let y = 20; y < H; y += 23) for (let x = 20; x < W; x += 23) { const u = d3Hit(small, x + 0.5, y + 0.5), v = d3Hit(dense, x + 0.5, y + 0.5); if (!u && !v) continue; all++; if (u && v && Math.abs(u.row - v.row) <= 1 && Math.abs(u.col - v.col) <= 1) same++; }
        out[name] = { far: far / ink, same: same / all, all, n: d.dense.n, want: d3Count(F, X, Y, m.z, 190, 190), cells: new Set(Array.from(cs.ri, (q, i) => q * 190 + cs.ci[i])).size }; }
      return out; });
    for (const k of Object.keys(r)) check(`${k}: within its outline under 1 % of the pixels off by more than a quarter of the scale, the readout's cell the same or beside it at 95 % of places, every cell counted`, r[k].far < 0.01 && r[k].same >= 0.95 && r[k].all > 60 && r[k].n === r[k].want && r[k].want === r[k].cells, JSON.stringify(r[k]));
    const o = await p.evaluate(() => { const rnd = mulberry32(9), out = []; for (const n of [100, 5000, 60000]) { const d = Float64Array.from({ length: n }, (_, i) => i % 9 === 0 ? 0.5 : i % 7 === 0 ? -0 : i % 5 === 0 ? 0 : (rnd() - 0.5) * 10 ** (Math.floor(rnd() * 20) - 10)), a = d3Order(d), b = Uint32Array.from(d.keys()).sort((p, q) => (d[p] - d[q]) || (p - q)); out.push(a.every((v, i) => v === b[i])); } return out; });
    check("the painter's order by bits is the order by comparing, ties and signed zeros among them", o.every(Boolean), JSON.stringify(o));
    const s = await p.evaluate(() => { const rnd = mulberry32(4), n = 6000, x = new Float64Array(n), y = new Float64Array(n), d = new Float64Array(n); for (let i = 0; i < n; i++) { x[i] = 20 + 160 * rnd(); y[i] = 20 + 110 * rnd(); d[i] = rnd(); } const ord = d3Order(d), see = d3Seen(x, y, ord, () => 3.2, () => 3.5, 200, 150, 2), cols = Array.from({ length: n }, () => `rgb(${rnd() * 255 | 0},${rnd() * 255 | 0},${rnd() * 255 | 0})`);
      const draw = (ix) => { const cv = document.createElement("canvas"); cv.width = 200; cv.height = 150; const g = cv.getContext("2d"); for (const i of ix) { g.beginPath(); g.arc(x[i], y[i], 3.2, 0, 7); g.fillStyle = cols[i]; g.fill(); } return g.getImageData(0, 0, 200, 150).data; }, a = draw(ord), b = draw(see); let off = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 90) off++; return { kept: see.length, off: off / (a.length / 4) }; });
    check("6000 symbols on 18 000 pixels: those hidden left out, the picture the same but for slivers (under 2 % of pixels)", s.kept < 4500 && s.off < 0.02, JSON.stringify(s));
  }),
  section("Images: a stack of 120 opened", async (p, check) => {
    // FIJI_SPEC F.11: 120 images of 512 × 512 at 16 bits, 31 million values
    const open = await p.evaluate(async () => { const n = 120, w = 512, px = w * w, ifd = 2 + 8 * 12 + 4, base = 8 + n * px * 2, u = new Uint8Array(base + n * ifd), d = new DataView(u.buffer), r = mulberry32(5); u.set([73, 73, 42, 0]); d.setUint32(4, base, true);
      for (let i = 0; i < n * px; i++) d.setUint16(8 + 2 * i, 200 + r() * 800, true); for (let k = 0; k < n; k++) { const o = base + k * ifd; d.setUint16(o, 8, true); [[256, w], [257, w], [258, 16], [259, 1], [262, 1], [273, 8 + k * px * 2], [278, w], [279, px * 2]].forEach(([t, v], j) => { const e = o + 2 + j * 12; d.setUint16(e, t, true); d.setUint16(e + 2, 4, true); d.setUint32(e + 4, 1, true); d.setUint32(e + 8, v, true); }); d.setUint32(o + ifd - 4, k < n - 1 ? o + ifd : 0, true); }
      const t = performance.now(); await imgImport([new File([u], "stack.tif")]); const ms = Math.round(performance.now() - t), id = mxWinId(P().mats[0].id); let worst = 0; for (let k = 0; k < n; k++) { const a = performance.now(); mxStkGo(id, k); worst = Math.max(worst, performance.now() - a); } return { ms, n: P().mats[0].sheets.length, worst: Math.round(worst), tabs: document.querySelectorAll(".mxtabs [data-mxs]").length }; });
    check(`opened in ${open.ms} ms, stepped through in ${open.worst} ms a slice at most`, open.n === 120 && open.ms < 8000 && open.worst < 250 && open.tabs === 1, JSON.stringify(open)); const mb = Math.round(await p.mb()); check(`${mb} MB held, the pictures of all its slices with it (at most 650)`, mb <= 650);
    const f = await p.evaluate(() => { const doc = pfDoc(S.pid), t = pfText(doc), q = pfCheck(JSON.parse(t)); let bad = 0; P().mats[0].sheets.forEach((s, i) => { const z = q.doc.project.mats[0].sheets[i].z; for (let j = 0; j < s.z.length; j++) if (z[j] !== s.z[j]) bad++; }); return { fv: doc.fv, mc: Math.round(t.length / 1e6), bad, small: pfPackSmall([1, null, -0, 0.5]), no: pfPackSmall([0.1, 2]) }; });
    check(`a project file's text of ${f.mc} million characters (one can hold 512), every value back`, f.fv === 2 && f.mc < 100 && !f.bad && f.small.$f32 && f.no === null, JSON.stringify(f)); }),
  section("Check codes of a large matrix", async (p, check) => {
    // Values typed faster than the codes are worked out: the states that wait keep only the cells that differ.
    const r = await p.evaluate(async () => { await book("Codes", 600, 1, 0, "e"); const z0 = matOf("se0").z, states = []; let slim = 0;
      for (let i = 0; i < 12; i++) { mxWrite("se0", i === 5 ? Array.from({ length: 600 }, (_, c) => [9, c, null]) : [[i, 3 * i, 7000 + i], [i + 20, 1, i]], "typed value " + i); states.push(matText(matOf("se0"))); }
      slim = [...MATFP.values()].filter((j) => !j.z && j.at.length <= 600).length; const waiting = MATFP.size, done = await until(() => !MATFP.size, 60000); await wait(100);
      const raw = matOf("se0").raw, want = states.map((t) => sha256(t)); return { waiting, slim, done, n: raw.hist.length, each: raw.hist.map((e, i) => e.fp === want[i]), chain: raw.hist.slice(1).every((e, i) => e.prev === raw.hist[i].fp), last: raw.fp === want[11], left: raw.hist.some((e) => e.fpw) }; });
    check("twelve changes in a row: eleven wait as the cells that differ, and each entry's code comes out the SHA-256 of the matrix as it was then", r.done && r.slim >= 10 && r.n === 12 && r.each.every(Boolean) && r.chain && r.last && !r.left, JSON.stringify(r));
  }),
  section("Projects: only the open one's values in memory", async (p, check, open) => {
    const ids = await p.evaluate(async () => { const a = []; for (let i = 0; i < 5; i++) a.push(await book("P" + i, 512, 8, 1, "d" + i)); await wait(400); return a; });
    const sums = await p.evaluate(async (ids) => { const o = {}; for (const id of ids) o[id] = (await S.store.stored(id)).mats[0].sheets.map((s) => s.z.reduce((a, b) => a + b, 0)); return o; }, ids);
    await p.reload(); await ready(p); await p.evaluate(tools); await p.waitForTimeout(400); const m = await p.mb();
    const st = await p.evaluate((ids) => ({ open: S.pid === ids[4] && !S.store.isCold(S.pid), cold: ids.slice(0, 4).every((i) => S.store.isCold(i)), menu: projectItems().filter((q) => /^P\d/.test(q.label || "")).length }), ids);
    check(`five projects of 16 MB, the page opened again: one's values here, the rest left where they are stored (${m.toFixed(0)} MB; it was 100)`, st.open && st.cold && st.menu === 5 && m < 45, JSON.stringify(st) + m);
    const sw = await p.evaluate(async ({ ids, sums }) => { switchProject(ids[1]); const busy = document.querySelector("#status").textContent, ok = await until(() => S.pid === ids[1]); await wait(50); return { ok, busy, same: P().mats[0].sheets.every((s, i) => s.z.length === 512 * 512 && s.z.reduce((a, b) => a + b, 0) === sums[ids[1]][i]), said: document.querySelector("#toastMsg").textContent, st: document.querySelector("#status").textContent }; }, { ids, sums });
    check("another opened: read, on the desk with every value as stored, said while it reads", sw.ok && sw.same && /Opening “P1”/.test(sw.busy) && /P1/.test(sw.said) && sw.st === "Saved", JSON.stringify(sw));
    // An edit, the project left until its values are let go, back, and the edit undone.
    const un = await p.evaluate(async (ids) => { const sid = P().mats[0].sheets[0].id, v0 = matOf(sid).z[7]; matPut(sid, (s) => { const z = s.z.slice(); z[7] = 4321; return Object.assign({}, s, { z }); }, { undo: "typing", log: "typed" }); const at = P().mats[0].sheets[0].z; await wait(200);
      openProject(ids[2]); await until(() => S.pid === ids[2]); const let1 = await until(() => S.store.isCold(ids[1]), 12000); switchProject(ids[1]); await until(() => S.pid === ids[1]); await wait(60); const v1 = matOf(sid).z[7]; undo(); return { let1, v1, back: matOf(sid).z[7] === v0, same: v1 === 4321 }; }, ids);
    check("a value typed, the project left until its values are let go, and back: the value there, and Ctrl+Z still takes it back", un.let1 && un.same && un.back, JSON.stringify(un));
    // Another tab: opens a project this one has not in memory, changes it; this tab then changes its name, and opens it.
    const q = await open(); await q.evaluate(async (id) => { openProject(id); await until(() => S.pid === id); await wait(100); const sid = P().mats[0].sheets[2].id; matPut(sid, (s) => { const z = s.z.slice(); z[11] = 987; return Object.assign({}, s, { z }); }, { undo: "typing", log: "typed in the other tab" }); await wait(500); }, ids[3]);
    const two = await p.evaluate(async (id) => { const cold = S.store.isCold(id); await S.store.save(id, { name: "P3 renamed" }); const still = S.store.isCold(id); openProject(id); await until(() => S.pid === id); await wait(60); return { cold, still, name: P().name, v: P().mats[0].sheets[2].z[11], n: P().mats[0].sheets[0].z.length }; }, ids[3]);
    check("changed in another tab while its values are not here, then renamed here without reading them: both changes there when it opens", two.cold && two.still && two.name === "P3 renamed" && two.v === 987 && two.n === 512 * 512, JSON.stringify(two));
    // Both tabs changed at once, neither having heard of the other's: the write merges a project without its values.
    await q.evaluate(async (id) => { openProject(id); await until(() => S.pid === id); }, ids[0]);
    await Promise.all([q.evaluate(async () => { const sid = P().mats[0].sheets[1].id; matPut(sid, (s) => { const z = s.z.slice(); z[3] = 555; return Object.assign({}, s, { z }); }, { undo: "typing", log: "typed" }); await wait(300); }), p.evaluate((id) => S.store.save(id, { meta: { Sample: "NV-7" } }), ids[0])]);
    await p.waitForTimeout(700); const both = await p.evaluate(async (id) => { const s = await S.store.stored(id); return { v: s.mats[0].sheets[1].z[3], meta: s.meta && s.meta.Sample, n: s.mats[0].sheets.every((q) => q.z && q.z.length === 512 * 512) }; }, ids[0]);
    check("written by both tabs at the same moment: the other's value and this one's field both stored, every sheet's values whole", both.v === 555 && both.meta === "NV-7" && both.n, JSON.stringify(both));
    await q.close();
  }),
  section("Projects: copied from and backed up unopened", async (p, check) => {
    const r = await p.evaluate(async () => { const mk = async (nm, k) => { const n = 40000, X = makeCol("x", "X", "", Array.from({ length: n }, (_, i) => i / 10)), Ys = Array.from({ length: 30 }, (_, j) => Object.assign(makeCol("y", nm + " " + j, "V", Array.from({ length: n }, (_, i) => Math.sin(i / 200 + j) * k)), { pipe: [], mask: [] })); const E = Object.assign(makeCol("y", nm + " empty", "", new Array(400).fill(null)), { pipe: [], mask: [] }); await createProject(Object.assign(blankProject(nm), { cols: [X, ...Ys, E], activeY: Ys[0].id }), "t"); await wait(300); return S.pid; };
      const a = await mk("Alpha", 1), b = await mk("Beta", 2), c = await mk("Here", 3); const cold = await until(() => S.store.isCold(a) && S.store.isCold(b), 12000);
      const note = projectItems().find((q) => q.label === "Alpha").note, src = S.projects.find((q) => q.id === a), y = src.cols.find((q) => q.name === "Alpha 4"), n0 = P().cols.length;
      bringIn([{ q: src, cids: [y.id] }], "new", null); await until(() => P().cols.length > n0); await wait(100); const got = P().cols.find((q) => q.name === "Alpha 4"), want = (await S.store.stored(a)).cols.find((q) => q.name === "Alpha 4").data;
      let blob = null; const orig = URL.createObjectURL; URL.createObjectURL = (x) => { blob = x; return orig.call(URL, x); }; await backupProjects(); URL.createObjectURL = orig;
      const doc = JSON.parse(await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).text()), ck = pfCheck(doc), al = ck.docs.find((d) => d.project.name === "Alpha");
      return { cold, note, got: got && got.data.length === 40000 && got.data.every((v, i) => v === want[i]), names: ck.docs.map((d) => d.project.name).sort().join(), whole: al.project.cols.find((q) => q.name === "Alpha 4").data.every((v, i) => v === want[i]), after: S.store.isCold(b), odd: JSON.stringify(doc).includes('"$a"') }; });
    check("a project's values let go, its column count in the list still right (30 with values, not the empty one)", r.cold && /^30 Y columns/.test(r.note), JSON.stringify(r));
    check("a column copied from it: read, every value the same", r.got === true, JSON.stringify(r));
    check("Back up every project…: each read in turn and let go again, every value in the file", r.whole && /Alpha,Beta,Here/.test(r.names) && r.after && !r.odd, JSON.stringify(r));
  }),
]);
await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
