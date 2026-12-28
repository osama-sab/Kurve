/* The Format pane, as the user met it on 26.12: "the format graph › selected is a confusing menu, since it includes the data, axes and graphs, when I
   am working with multiple datasets … I also find it hard to change the color of the plot in that menu, I don't know what to click". Last week's
   project, with its two samples, and a run of three temperatures plotted beside them: the pane names the graph and lists that graph's curves alone;
   a colour changed by the square beside a name, by the colours under it and by a value typed, and taken back; every curve at once; a curve hidden;
   the axes in a part of their own, a second one added; the graph's parts in the third; another graph clicked, or chosen in the pane; a curve and an
   axis clicked on the graph; a scan's map, which has no curves; the keys; at 1440 × 900 no page scrolls, at 1024 and 390 px nothing is cut.
     node tools/flows/format.mjs [kurve.html]   (SHOT=folder writes pictures) */
import { readFileSync } from "node:fs"; import { join } from "node:path";
import { start, W, read, openProjectFile, dropFiles, pickFiles, menu, ctxItem, here, FIX } from "./lib.mjs";
const { page, check, done } = await start(), J = JSON.stringify;
const N = 120, gauss = (x, c, h) => h * Math.exp(-(((x - c) / 6) ** 2)), RUN = ["run.csv", "Temperature (K),Low,Mid,High\n" + Array.from({ length: N }, (_, i) => { const x = 100 + i; return [x, ...[[130, 40], [160, 70], [190, 100]].map(([c, h]) => (10 + gauss(x, c, h) + Math.sin(i * 1.7)).toFixed(3))].join(","); }).join("\n")];
const NVN = "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", NV = [NVN, readFileSync(join(here, "..", "ref", "qudi", "nv", NVN), "utf8")];
const pane = p => p.locator("#w-format"), part = (p, k) => pane(p).locator(`[data-pdpart="${k}"]`), thing = (p, k) => pane(p).locator(`[data-pdpage="${k}"]`).first(), rows = p => pane(p).locator(".fcn").allInnerTexts();
const onRow = p => pane(p).locator('.fcn[aria-checked="true"]').innerText(), row = (p, n) => pane(p).locator(".fcr", { has: p.locator(".fcn", { hasText: new RegExp(`^${n}$`) }) });
const drawn = p => read(p, () => Object.fromEntries([...document.querySelectorAll("#plot g[data-ser]")].map(g => { const q = g.querySelector("path[stroke]"); return [specName(colById(g.dataset.ser)), q ? q.getAttribute("stroke").toLowerCase() : null]; })));
const named = p => read(p, () => { const s = document.querySelector("#fmtG"); return s ? s.options[s.selectedIndex].textContent : (document.querySelector(".fmt-top b") || {}).textContent; });
const front = p => read(p, () => graphName(GID())), bar = p => read(p, () => (document.querySelector("#sbMsg") || {}).textContent + "|" + (document.querySelector("#toastMsg") || {}).textContent);
const near = async p => { const b = await p.locator("#plot").boundingBox(); return [b.x + b.width * 0.5, b.y + b.height * 0.12]; };
const open = async p => { await p.mouse.click(...await near(p), { button: "right" }); await W(p, 300); await ctxItem(p, "Format graph…"); await W(p, 300); };
// The run dropped on the sheet, and plotted from the message.
const plotRun = async p => { await dropFiles(p, p.locator("#ws"), [RUN]); await W(p, 700); await p.locator("#toast button:visible, #sbMsg button:visible", { hasText: /^Plot/ }).first().click(); await W(p, 1000); };
const setup = async p => { await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900); await plotRun(p); };

await page("Three curves among last week's data: their colours, one by one and together", async p => {
  await setup(p); const g = await front(p); await open(p);
  check("Format graph… opens the pane, the graph named at its top", await named(p) === g && await pane(p).isVisible(), J([await named(p), g]));
  await part(p, "curves").click(); await W(p, 200); const L = await rows(p);
  check("it lists this graph's three curves and all of them together, none of last week's six columns", J(L) === J(["All 3 curves", "Low", "Mid", "High"]), J(L));
  const c0 = await drawn(p), sq = await pane(p).locator("button.fcs i").evaluateAll(q => q.map(e => (/#[0-9a-f]{6}/i.exec(e.getAttribute("style")) || [""])[0].toLowerCase())); check("each with its colour as drawn beside it", J(sq) === J(["Low", "Mid", "High"].map(k => c0[k])), J([sq, c0]));
  // by the square beside its name
  await row(p, "Mid").locator(".fcs").click(); await W(p, 300); await p.locator(".cpick input[type=text]").first().fill("#118833"); await p.keyboard.press("Enter"); await W(p, 700);
  let c = await drawn(p); check("the square beside a name opens its colours: Mid drawn in the one typed, the others as they were", c.Mid === "#118833" && c.Low === c0.Low && c.High === c0.High, J(c));
  // by the colours under it
  await p.keyboard.press("Escape"); await row(p, "High").locator(".fcn").click(); await W(p, 250); check("High chosen: its own settings under the list", await onRow(p) === "High");
  await pane(p).locator(".fsw-g button").nth(4).click(); await W(p, 700); c = await drawn(p); const v5 = await pane(p).locator(".fsw-g button").nth(4).getAttribute("data-v");
  check("a click on a colour gives it to High", c.High === v5.toLowerCase() && c.Mid === "#118833", J(c)); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/format.png` });
  await pane(p).locator('.fsw-b [data-pdsw]').click(); await W(p, 700); c = await drawn(p); check("Automatic takes it back", c.High === c0.High, J(c));
  await p.locator("#plot").focus(); await p.keyboard.press("Control+z"); await W(p, 500); c = await drawn(p); check("Ctrl+Z: one step", c.High === v5.toLowerCase(), J(c));
  // all at once
  await pane(p).locator('.fcn[data-pdsel="__all"]').click(); await W(p, 300); await pane(p).locator("#pdAlw").fill("3"); await p.keyboard.press("Tab"); await W(p, 700);
  check("All curves: one width for the three", J(await read(p, () => graphCols(GID()).map(c => (graphOf(GID()).plot.series[c.id] || {}).lw))) === J([3, 3, 3]));
  await pane(p).locator('[data-pdscheme="viridis"]').click(); await W(p, 600); await pane(p).locator("[data-pdcolown]").click(); await W(p, 700); c = await drawn(p);
  check("a scheme for all, and those with a colour of their own given it too", new Set(Object.values(c)).size === 3 && !Object.values(c).includes("#118833"), J(c));
  // hidden and shown
  await row(p, "Low").locator(".fce").click(); await W(p, 600); c = await drawn(p); check("the eye hides Low; it stays on the list", !("Low" in c) && (await rows(p)).includes("Low"), J(c));
  await row(p, "Mid").locator(".fce").click(); await W(p, 400); await row(p, "High").locator(".fce").click(); await W(p, 400); check("the last one shown stays, and why is said", Object.keys(await drawn(p)).length === 1 && /one curve at least/.test(await bar(p)), await bar(p));
  await row(p, "Low").locator(".fce").click(); await row(p, "Mid").locator(".fce").click(); await W(p, 500); check("shown again", Object.keys(await drawn(p)).length === 3);
  // the keys
  await row(p, "Low").locator(".fcn").click(); await W(p, 200); await p.keyboard.press("ArrowDown"); await W(p, 300); check("↓ goes to the next curve", await onRow(p) === "Mid");
});

await page("The axes and the graph's parts, each apart; from the graph and to another", async p => {
  await setup(p); const g = await front(p); await open(p); await part(p, "axes").click(); await W(p, 250);
  check("Axes: the two there are, no curve among them", J(await pane(p).locator(".fmt-it button").allInnerTexts()) === J(["X axis", "Y axis", "Axis"]) && await pane(p).locator(".fcl").count() === 0);
  await pane(p).locator("#pdxa").fill("120"); await p.keyboard.press("Tab"); await W(p, 700); check("the range typed", await read(p, () => S.geo.v.x0) === 120);
  await pane(p).locator("[data-pdaxadd]").click(); await W(p, 250); await ctxItem(p, "Second X axis"); await W(p, 500);
  check("+ Axis › Second X axis: it is on the graph and among the axes, its settings shown", J(await pane(p).locator(".fmt-it button").allInnerTexts()) === J(["X axis", "Y axis", "Second X", "Axis"]) && await thing(p, "ax:x2").getAttribute("aria-pressed") === "true" && await read(p, () => !!graphOf(GID()).plot.ax.x2.on));
  await part(p, "graph").click(); await W(p, 250); const G = await pane(p).locator(".fmt-it button").allInnerTexts(); check("Graph: its parts, the peaks' labels only with a peak fit", J(G) === J(["Frame", "Text", "Legend", "Layout", "Labels"]), J(G));
  await thing(p, "legend").click(); await W(p, 250); await part(p, "axes").click(); await W(p, 200); check("back in Axes, the axis it was left at", await thing(p, "ax:x2").getAttribute("aria-pressed") === "true"); await part(p, "graph").click(); await W(p, 200); check("and in Graph the legend", await thing(p, "legend").getAttribute("aria-pressed") === "true");
  // clicked on the graph
  const at = await read(p, () => { const r = document.querySelector("#plot").getBoundingClientRect(), c = graphCols(GID()).find(q => q.name === "High"), d = finalOf(c), i = 90; return { x: r.x + S.geo.X(d.x[i]), y: r.y + S.geo.Y(d.y[i]) }; });
  await p.mouse.click(at.x, at.y); await W(p, 500); check("a curve clicked on the graph: Curves, that curve", await onRow(p) === "High", J(at));
  const ax = await p.locator('#plot rect[data-axis="y"]').first().boundingBox(); await p.mouse.click(ax.x + ax.width / 2, ax.y + ax.height / 2); await W(p, 500); check("an axis's numbers clicked: Axes, that axis", await thing(p, "ax:y").getAttribute("aria-pressed") === "true");
  // another graph
  await p.locator("#tabs .tk.behind[data-tk]:not([hidden])", { hasText: /^Graph/ }).first().click(); await W(p, 700); const h = await front(p); await part(p, "curves").click(); await W(p, 250); check(`another graph clicked: the pane is ${h}'s, with its curve alone`, h !== g && await named(p) === h && (await rows(p)).length === 1 && /^Intensity/.test((await rows(p))[0]), J([h, await rows(p)]));
  await pane(p).locator("#fmtG").selectOption({ label: g }); await W(p, 800); check("and the first chosen in the pane comes to the front with its three", await front(p) === g && (await rows(p)).length === 4, J([await front(p), await rows(p)]));
  // the fit's curve, when there is one
  await menu(p, "analyze", "Curve fit…"); await p.locator("#w-fit button:visible", { hasText: /^\s*Fit$/ }).last().click(); await W(p, 1500); await p.locator("#dockBar [data-dtab]").first().waitFor(); await p.mouse.click(...await near(p), { button: "right" }); await W(p, 300); await ctxItem(p, "Format graph…"); await part(p, "curves").click(); await W(p, 300);
  check("with a fit, its curve is on the list", (await rows(p)).includes("Fit curve"), J(await rows(p))); await row(p, "Fit curve").locator(".fcs").click(); await W(p, 300); await p.locator(".cpick input[type=text]").first().fill("#aa00aa"); await p.keyboard.press("Enter"); await W(p, 600);
  check("and its colour beside it", await read(p, () => (document.querySelector("#plot path[data-fitc]") || document.querySelector("#plot [data-fitc]")).getAttribute("stroke").toLowerCase()) === "#aa00aa");
});

await page("A scan's map has no curves", async p => {
  await pickFiles(p, [NV]); await W(p, 1300); await menu(p, "image", "Plot as graph", "Image"); await W(p, 900); await menu(p, "figure", "Format graph…"); await W(p, 400);
  check("Curves cannot be chosen and says why; the pane is on the graph's parts", await part(p, "curves").isDisabled() && /matrix, no curves/.test(await part(p, "curves").getAttribute("title")) && await part(p, "graph").getAttribute("aria-selected") === "true");
});

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) await page(`Every page at ${w} px`, async p => {
  await plotRun(p); await menu(p, "figure", "Format graph…"); await W(p, 500); const bad = [], long = [];
  const look = async n => { await W(p, 200); const m = await read(p, () => { const m = document.querySelector("#w-format .pd-main"), P = document.querySelector("#w-format"), r = P.getBoundingClientRect(); return { tall: m.scrollHeight - m.clientHeight, cut: [...P.querySelectorAll("button,select,input,label,b,h4,summary")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > r.right + 1).map(e => e.id || e.textContent.trim().slice(0, 20)), past: document.documentElement.scrollWidth - innerWidth }; }); if (m.cut.length || m.past > 0) bad.push([n, m.cut, m.past]); if (m.tall > 14) long.push([n, m.tall]); };
  await part(p, "curves").click(); await look("curve"); await pane(p).locator('.fcn[data-pdsel="__all"]').click(); await look("all"); await part(p, "axes").click(); await look("x"); await thing(p, "ax:y").click(); await look("y"); await part(p, "graph").click(); for (const k of ["frame", "text", "legend", "layout", "labels"]) { await thing(p, k).click(); await look(k); }
  check("nothing cut, nothing past the screen", !bad.length, J(bad)); if (w === 1440) check("and no page has to be scrolled", !long.length, J(long));
}, { vw: { width: w, height: h } });
await done();
