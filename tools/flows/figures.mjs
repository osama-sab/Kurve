/* A figure for a paper (ux/spec/LOOP_SPEC.md section 6). A spectrum whose laser line is a thousand times its band: the range of the band typed, and
   Y goes with it, unless told not to or given a range of its own; a graph whose range was typed before keeps its Y. A title of a whole sentence
   is set on lines, then smaller, never cut off, on the screen and in the file; a long axis title too; the title dragged and typed over as before.
   The export under a name of one's own. Through the interface only; state only read. Usage: node tools/flows/figures.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { start, read, W, menu, dropFiles, reveal } from "./lib.mjs";

const { page, check, done } = await start(), J = JSON.stringify;
const spec = "Wavelength (nm),Counts\n" + Array.from({ length: 700 }, (_, i) => { const x = 500 + i / 2; return `${x},${(300 + 4 * (i % 5) + 1.5e6 * Math.exp(-(((x - 532) / 0.8) ** 2)) + 1800 * Math.exp(-(((x - 690) / 40) ** 2))).toFixed(1)}`; }).join("\n");
const plot = async p => { await dropFiles(p, p.locator("#ws"), [["nv.csv", spec]]); await W(p, 800); await p.locator("#toast button:visible, #sbMsg button:visible", { hasText: /^Plot/ }).first().click(); await W(p, 900); };
const view = p => read(p, () => ["x0", "x1", "y0", "y1"].map(k => S.geo.v[k])), pane = p => p.locator("#w-format");
const format = async p => { const b = await p.locator("#plot").boundingBox(); await p.mouse.click(b.x + b.width * 0.6, b.y + b.height * 0.2, { button: "right" }); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Format graph…" }).click(); await W(p, 400); };
// Every piece of a title inside the drawing.
const inside = (p, sel) => p.locator(`#plot ${sel}`).evaluateAll(es => { const b = es[0].closest("svg").getBoundingClientRect(); return es.flatMap(e => e.matches("text") ? [e] : [...e.querySelectorAll("text")]).map(t => { const r = t.getBoundingClientRect(); return [t.textContent, r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1, parseFloat(getComputedStyle(t).fontSize)]; }); });

await page("The band beside a laser line", async p => {
  await plot(p); const a = await view(p); check("all of it: the laser line sets Y", a[3] > 1.4e6, J(a));
  await format(p); await pane(p).locator('[data-pdpart="axes"]').click(); await W(p, 250);
  await pane(p).locator("#pdxa").fill("600"); await p.keyboard.press("Tab"); await pane(p).locator("#pdxb").fill("800"); await p.keyboard.press("Tab"); await W(p, 700);
  let v = await view(p); check("600 to 800 nm typed: Y goes to the band", v[0] === 600 && v[1] === 800 && v[3] > 2100 && v[3] < 2600, J(v));
  await pane(p).locator('[data-pdpage="ax:y"]').first().click(); await W(p, 300);
  check("the Y axis's page says so", await pane(p).locator("#pdyfx").isChecked());
  await pane(p).locator("#pdyfx").uncheck(); await W(p, 700); v = await view(p); check("switched off: every value again", v[3] > 1.4e6, J(v));
  await pane(p).locator('[data-pdpage="ax:x"]').first().click(); await W(p, 300); await pane(p).locator("#pdxb").fill("790"); await p.keyboard.press("Tab"); await W(p, 700); v = await view(p); check("…and it stays off when X changes", v[1] === 790 && v[3] > 1.4e6, J(v));
  await pane(p).locator('[data-pdpage="ax:y"]').first().click(); await W(p, 300); await pane(p).locator("#pdyfx").check(); await pane(p).locator("#pdya").fill("0"); await p.keyboard.press("Tab"); await W(p, 700); v = await view(p); check("on, with 0 typed below: the top fitted, the bottom as typed", v[2] === 0 && v[3] < 2600, J(v));
  await p.reload(); await W(p, 1800); v = await view(p); check("a reload keeps it", v[2] === 0 && v[3] < 2600 && v[1] === 790, J(v));
});

await page("A title of a sentence, and a file name", async p => {
  await plot(p); await format(p); await pane(p).locator('[data-pdpart="graph"]').click(); await W(p, 250); await pane(p).locator('[data-pdpage="text"]').first().click(); await W(p, 300);
  const T = "Photoluminescence of nitrogen vacancy centres in nanodiamond, sample 7, at 293 K under 532 nm excitation with 1.2 mW, 300 l/mm, exposure 1.09 s, ten accumulations";
  const type = async t => { await (await reveal(pane(p).locator("#pdTitleNed"))).click(); await p.keyboard.press("Control+a"); await p.keyboard.type(t); await p.keyboard.press("Tab"); await W(p, 700); };
  await type("A short title"); let q = await inside(p, '[data-axtitle="title"]'); const s0 = q[0] && q[0][2]; check("a short one: one line, as ever", q.length === 1 && q[0][1], J(q));
  await type(T); q = await inside(p, '[data-axtitle="title"]');
  check("the sentence: on lines, all of it inside the graph", q.length >= 2 && q.every(z => z[1]) && q.map(z => z[0]).join(" ") === T, J(q));
  await type(T + ". " + T + ". " + T); q = await inside(p, '[data-axtitle="title"]'); check("three sentences: three lines, smaller", q.length === 3 && q[0][2] < s0, J(q.map(z => [z[1], z[2]])));
  await type(T);
  const b = await p.locator('#plot [data-axtitle="title"]').boundingBox(), gap = await read(p, () => S.geo.T); check("the plot begins below it", b.height < 100 && gap > 0, J([b, gap]));
  await menu(p, "publish", "Export figure"); await W(p, 700);
  check("the export's File name: the project's and the graph's unless one is typed", await p.inputValue("#expName") === "" && /nv/i.test(await p.getAttribute("#expName", "placeholder")), await p.getAttribute("#expName", "placeholder"));
  await p.locator('[data-expfmt="svg"]').click(); await W(p, 300); await p.fill("#expName", "Fig 2b: NV band"); const dl = p.waitForEvent("download"); await p.click("#expGo"); const d = await dl;
  check("typed: the file is called that", d.suggestedFilename() === "Fig 2b NV band.svg", d.suggestedFilename());
  const svg = readFileSync(await d.path(), "utf8"); check("the title in the file is whole", T.split(" ").every(w => svg.includes(w)) && (svg.match(/Photoluminescence/g) || []).length === 1);
  const magic = { png: [137, 80, 78, 71], tiff: [73, 73, 42, 0], pdf: [37, 80, 68, 70], eps: [37, 33, 80, 83] }, got = {};
  for (const k of Object.keys(magic)) { await menu(p, "publish", "Export figure"); await W(p, 400); await p.locator(`[data-expfmt="${k}"]`).click(); await W(p, 200); const dq = p.waitForEvent("download"); await p.click("#expGo"); const q = await dq, b = readFileSync(await q.path()); got[k] = magic[k].every((v, i) => b[i] === v) && q.suggestedFilename().endsWith(k === "tiff" ? ".tif" : "." + k) && b.length > 2000; await W(p, 200); }
  check("PNG, TIFF, PDF and EPS too, each what it says it is", Object.values(got).every(Boolean), J(got));
  await menu(p, "publish", "Export figure"); await W(p, 600); check("the next export has its own name again", await p.inputValue("#expName") === ""); await p.click("#expCancel");
});
await done();
