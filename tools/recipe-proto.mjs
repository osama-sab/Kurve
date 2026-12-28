/* The viability check of DESKTOP_SPEC D.13 (11.12): a signal file and its background (Andor Solis .asc, with its header)
   -> the background subtracted (scaled by exposure × accumulations), 630 to 800 nm shown with Y fitted to it, the header's
   settings in a label -> a PNG of 85 × 60 mm at 600 dpi. It chains Kurve's own functions (internals, so not a flow test) and
   prints the time each part took.
     node tools/recipe-proto.mjs kurve.html signal.asc background.asc out.png
   No measurement files are kept in the repository. */
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright")); }
catch (e) { ({ chromium } = await import("/opt/node22/lib/node_modules/playwright/index.mjs")); }
import { readFileSync, writeFileSync } from "node:fs";
const [html, sigF, bgF, out] = process.argv.slice(2);
const sig = readFileSync(sigF, "utf8"), bg = readFileSync(bgF, "utf8");
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
const t0 = Date.now();
await pg.goto("file://" + (html.startsWith("/") ? html : process.cwd() + "/" + html)); await pg.waitForFunction(() => typeof S !== "undefined" && S.proj, null, { timeout: 20000 });
const tBoot = Date.now() - t0;
const r = await pg.evaluate(async ({ sig, bg }) => {
  prefSet("anim", false); applyAnim();
  const a = performance.now(), T = {};
  await autoImport([{ name: "Nr1.asc", text: sig }, { name: "Nr1_BG.asc", text: bg }], {});
  for (let i = 0; i < 200 && yCols().filter(c => c.file).length < 2; i++) await new Promise(q => setTimeout(q, 25));
  T.import = performance.now() - a;
  const ys = yCols().map(c => ({ id: c.id, name: c.name, file: c.file, meta: c.meta || colMetaOf && colMetaOf(c) }));
  // Sorting: the role from the name (_BG), the group from what is left (Nr1).
  const role = n => /(^|[_\s-])(bg|background|dark)$/i.test(n.replace(/\.[a-z0-9]+$/i, "")) ? "bg" : "sig";
  const key = n => n.replace(/\.[a-z0-9]+$/i, "").replace(/([_\s-])(bg|background|dark)$/i, "");
  const S1 = ys.find(c => role(c.file || c.name) === "sig"), B1 = ys.find(c => role(c.file || c.name) === "bg");
  if (!S1 || !B1) return { ys: ys.map(c => [c.name, c.file, c.meta && Object.keys(c.meta).length]), all: P().cols.map(c => [c.role, c.name, c.file]) };
  const m = S1.meta || {}, mb = B1.meta || {}, num = v => parseFloat(String(v).replace(",", "."));
  const dose = q => num(q["Exposure Time (secs)"]) * num(q["Number of Accumulations"] || 1);
  const k = dose(m) / dose(mb);
  const b0 = performance.now();
  addPipeStep("ref", { op: "sub", ref: B1.id, use: "raw", fit: "typed", k }, { col: S1.id });
  T.subtract = performance.now() - b0;
  const c0 = performance.now();
  plotCols([S1.id], {});
  await new Promise(q => setTimeout(q, 100));
  setAxisKeys("x", { min: 630, max: 800, title: "Wavelength (nm)" });
  const fin0 = finalOf(colById(S1.id)); let lo = Infinity, hi = -Infinity;
  fin0.x.forEach((x, i) => { if (x >= 630 && x <= 800) { lo = Math.min(lo, fin0.y[i]); hi = Math.max(hi, fin0.y[i]); } });
  const pad = (hi - lo) * 0.05;
  setAxisKeys("y", { title: (m["Data Type"] || "Counts"), min: +(lo - pad).toPrecision(3), max: +(hi + pad).toPrecision(3) });
  savePlot({ title: `${key(S1.file || S1.name)}, background subtracted`, legend: "off" });
  addAnno({ t: "text", pin: "plot", fx: 0.97, fy: 0.06, align: "right", text: `${num(m["Exposure Time (secs)"])} s × ${m["Number of Accumulations"]}\n${m["Grating Groove Density (l/mm)"]} l/mm, centre ${m["Wavelength (nm)"]} nm\n${String(m["Temperature (C)"]).replace("-", "−")} °C, ${m["Date and Time"].replace(/:\d\d\.\d+/, "")}` });
  T.plot = performance.now() - c0;
  // Export: 85 mm × 60 mm, tick numbers at 8 pt, 600 dpi, captured instead of downloaded.
  const d0 = performance.now(); let got = null;
  const keep = saveFile; saveFile = async (nm, blob) => { got = { nm, b64: (await new Promise(q => { const fr = new FileReader(); fr.onload = () => q(fr.result); fr.readAsDataURL(blob); })).split(",")[1] }; return "dialog"; };
  S.exp = { fmt: "png", size: "custom", unit: "mm", w: 85, h: 60, pt: 8, dpi: 600, bg: "white", which: "this", lines: "scaled" };
  await doExportFigure(); saveFile = keep; const toastSaid = ($("#toastMsg")||{}).textContent; T.export = performance.now() - d0;
  const fin = finalOf(colById(S1.id)), inR = fin.x.map((x, i) => [x, fin.y[i]]).filter(q => q[0] >= 630 && q[0] <= 800);
  return { toastSaid, exp: !!expBuild(S.exp), gid: GID(), T, k, names: ys.map(c => [c.name, c.file]), meta: Object.keys(m).length, got: got && got.nm, b64: got && got.b64,
    ymin: Math.min(...inR.map(q => q[1])), ymax: Math.max(...inR.map(q => q[1])), n: inR.length, total: performance.now() - a };
}, { sig, bg });
if (r.b64) writeFileSync(out, Buffer.from(r.b64, "base64"));
delete r.b64; console.log(JSON.stringify({ tBoot, ...r, errs }, null, 1));
await b.close();
