/* One bar for the document in front (ux/spec/FRAME_SPEC.md, slice U.1), as a person meets it: a file plotted and Kurve's own menus over it;
   a confocal scan opened and Fiji's menus in the same place, its window with none of its own; back to the graph and back to the scan by a
   click; a menu left open when the document changes, closed; a command run from each set; the search finding both sets' commands whatever is in
   front, in Kurve's words, Fiji's and Origin's, a scan's command greyed with its reason until there is a scan; the keys along the bar; the
   figure at 1024 and 390 px; a reload.   node tools/flows/menus.mjs [path] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, W, read, pickFiles, menu, mxMb, here } from "./lib.mjs";
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const CSV = ["decay.csv", "Time (ns),Counts\n" + Array.from({ length: 60 }, (_, i) => [i * 2, (900 * Math.exp(-i / 14) + 40 + 6 * Math.sin(i * 2.3)).toFixed(2)].join(",")).join("\n")];
const DOC = "File,Edit,Data,Plot,Analyze,Figure,Export,Window,Help", SCAN = "File,Edit,Image,Process,Analyze,Plugins,Confocal,Window,Help";
const bar = p => p.locator(".titlebar .mb").evaluateAll(b => b.map(e => e.textContent.trim()).join());
const items = p => p.locator(".menu:visible").last().locator("[role^=menuitem] .mlab").evaluateAll(l => l.map(e => e.textContent.trim()));
const openMenus = p => p.locator(".menu:visible").count();
async function find(p, q) { await p.keyboard.press("Control+k"); await W(p, 200); await p.fill("#cmdkQ", q); await W(p, 200); }
const { page, check, done } = await start();

await page("The menu bar is the front document's", async p => {
  check("an empty desk: Kurve's own menus", await bar(p) === DOC, await bar(p));
  await find(p, "otsu"); let o = await p.locator("#cmdkModal [role=option]").first(); check("with no scan, the search still knows a scan's command, greyed", /Threshold/.test(await o.innerText()) && (await o.getAttribute("aria-disabled")) === "true", await o.innerText());
  check("and says why it cannot run", /scan|matrix/i.test(await o.getAttribute("title") || ""), await o.getAttribute("title")); await p.keyboard.press("Escape"); await W(p, 150);
  await pickFiles(p, [CSV]); await W(p, 600); await p.click("#impGo"); await W(p, 900);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await menu(p, "plot", "Plot selected", "Line"); await W(p, 800);
  check("a graph in front: Kurve's own menus", await bar(p) === DOC && await read(p, () => graphIds().length) === 1, await bar(p));
  check("the graph's window has no menus of its own", !(await p.locator("#gRibbon").innerText()).match(/\bData\b|\bAnalyze\b|\bFigure\b/), await p.locator("#gRibbon").innerText());
  await menu(p, "analyze", "Curve fit"); await W(p, 500); check("Analyze › Curve fit… opens the Fit window, one click into the menu", await p.locator("#w-fit").isVisible());
  await pickFiles(p, [NV]); await W(p, 1500);
  check("a scan opened: the same bar shows Fiji's menus", await bar(p) === SCAN, await bar(p));
  check("the scan's window has none of its own", await p.locator(".mxwin .mxmenus, .mxwin .mb").count() === 0);
  await p.click(mxMb("confocal")); await W(p, 250); const c = await items(p); check("Confocal holds Kurve's own instruments: Objective test… first", c[0] === "Objective test…" && c.length === 6, c.join("|"));
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Objective test" }).click(); await W(p, 500); check("Objective test opens beside the scan", await p.locator(".mxob").isVisible());
  await p.locator(".tk", { hasText: "Graph 1" }).first().click(); await W(p, 600); check("the graph clicked in the taskbar: Kurve's menus again", await bar(p) === DOC, await bar(p));
  await p.click('.titlebar .mb[data-menu="figure"]'); await W(p, 250); check("a menu opens", await openMenus(p) === 1); await p.keyboard.press("Escape");
  await p.locator(".tk", { hasText: "Confocal" }).first().click(); await W(p, 600); check("and the scan: Fiji's", await bar(p) === SCAN, await bar(p));
  await p.locator('.titlebar .mb[data-menu="file"]').focus(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowDown"); await W(p, 250);
  const im = await items(p); check("the arrow keys go along the bar and open Image", im[0] === "Adjust", im.slice(0, 3).join("|")); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Escape"); await W(p, 100);
  if (await openMenus(p)) await p.keyboard.press("Escape");
  await p.reload(); await W(p, 1800); const b = await bar(p); check("after a reload the bar is one of the two whole sets", b === DOC || b === SCAN, b);
});

await page("Any command by the word a person uses, whatever is in front", async p => {
  await pickFiles(p, [CSV]); await W(p, 600); await p.click("#impGo"); await W(p, 900); await p.locator('#ws th.ch[data-ch="1"]').click(); await menu(p, "plot", "Plot selected", "Line"); await W(p, 700);
  const first = async q => { await find(p, q); const e = p.locator("#cmdkModal [role=option]").first(); const t = await e.count() ? (await e.innerText()).replace(/\s+/g, " ") : ""; await p.keyboard.press("Escape"); await W(p, 120); return t; };
  for (const [q, w] of [["save image", /Export figure|Graph \(/], ["nonlinear fit", /Curve fit/], ["cosmic ray", /Remove spikes/], ["trendline", /Curve fit/]]) check(`"${q}"`, w.test(await first(q)), await first(q));
  await pickFiles(p, [NV]); await W(p, 1500);
  for (const [q, w] of [["fft", /^FFT/], ["b&c", /Brightness/], ["roi", /ROI Manager/], ["psf", /Objective test/], ["z stack", /stack/i], ["drift", /Follow spots/], ["stackreg", /Align scans/], ["auto local threshold", /Local threshold/], ["adaptive threshold", /Local threshold/], ["trackmate", /spots…/], ["shift between scans", /Scan shift/]]) check(`with a scan in front, "${q}"`, w.test(await first(q)), await first(q));
  await find(p, "peak fit"); await p.keyboard.press("Enter"); await W(p, 700); check("a graph's command run from the search with a scan in front: the Fit window opens", await p.locator("#w-fit").isVisible());
  await find(p, "gaussian blur"); await p.keyboard.press("Enter"); await W(p, 700); check("and a scan's: its dialog", /Gaussian/i.test(await p.locator("#formModal").innerText().catch(() => ""))); await p.keyboard.press("Escape"); await W(p, 200);
});

for (const [w, h] of [[1024, 768], [390, 800]]) await page(`At ${w} px`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const g = await read(p, () => { const b = document.querySelector(".titlebar .menubar").getBoundingClientRect(), last = [...document.querySelectorAll(".titlebar .mb")].pop().getBoundingClientRect(), pr = document.querySelector(".titlebar .proj").getBoundingClientRect(); return { right: Math.round(last.right), w: innerWidth, over: Math.max(0, last.right - pr.left) > 0 && last.bottom > pr.top && last.top < pr.bottom, page: document.documentElement.scrollWidth, bar: Math.round(b.width) }; });
  check(`nothing past the screen, the menus clear of the project's name`, g.page <= g.w && (w < 860 || !g.over), JSON.stringify(g));
  await p.locator(mxMb("help")).scrollIntoViewIfNeeded(); await p.locator(mxMb("help")).click(); await W(p, 300); const b = await p.locator(".menu:visible").last().boundingBox(); check("the last menu opens inside the screen", b && b.x >= 0 && b.x + b.width <= w + 1, JSON.stringify(b)); await p.keyboard.press("Escape");
}, { vw: { width: w, height: h } });
await done();
