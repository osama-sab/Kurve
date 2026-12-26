/* One row of tools and one side panel (ux/spec/FRAME_SPEC.md, slice U.2), as a person meets them: a scan opened and its tools in the
   toolbar, the status bar naming it; Contrast, Threshold and the Objective test in the side panel as tabs, switched from the toolbar, the
   scan as large as before; another scan in front with panels of its own, the first's as they were on the way back; a graph in front, its
   tools in the row and the scan's panel left standing; a panel closed by its tab, floated and docked again, all put away; the scan deleted
   under an open panel and undone; beside the image at 1024 px, under it at 390; a reload.   node tools/flows/sidepanel.mjs [path] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, W, read, pickFiles, menu, here } from "./lib.mjs";
import { plane } from "./scans.mjs";
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const CSV = ["decay.csv", "Time (ns),Counts\n" + Array.from({ length: 60 }, (_, i) => [i * 2, (900 * Math.exp(-i / 14) + 40).toFixed(2)].join(",")).join("\n")];
const J = JSON.stringify, tabs = p => p.locator("#dockBar:visible [data-dtab]").evaluateAll(t => t.map(e => e.getAttribute("aria-label") + (e.getAttribute("aria-selected") === "true" ? "*" : "")));
const sw = (p, k) => p.locator(`.toolbar [data-mxpn="${k}"]`), on = async (p, k) => (await sw(p, k).getAttribute("aria-pressed")) === "true", subj = p => p.locator("#sbSubj").innerText();
const front = async (p, name) => { await p.locator(".tk", { hasText: name }).first().click(); await W(p, 600); };
const mag = p => p.locator(".win.mxwin:visible .mxmagt").last().innerText();
const { page, check, done } = await start();

await page("The scan in front has the tool row and the side panel", async p => {
  await pickFiles(p, [CSV]); await W(p, 600); await p.click("#impGo"); await W(p, 900); await p.locator('#ws th.ch[data-ch="1"]').click(); await menu(p, "plot", "Plot selected", "Line"); await W(p, 800);
  check("a graph in front: its pointer tools in the row, no scan's", await p.locator("#modeSeg").isVisible() && !(await p.locator("#mxTools").isVisible()));
  await pickFiles(p, [NV]); await W(p, 1500);
  check("a scan in front: its tools in the same place, the graph's away", await p.locator("#mxTools").isVisible() && !(await p.locator("#modeSeg").isVisible()) && await p.locator("#mxTools [data-mxt]").count() === 13);
  check("the scan's window has no tools and no buttons of its own above the image", await p.locator(".mxwin [data-mxt], .mxwin [data-mxplot]").count() === 0 && !(await p.locator(".mxwin .mxbar").first().isVisible()));
  check("the status bar names the scan, its size, and what the tool does", /^Working on Confocal xy 20261120/.test(await subj(p)) && /64 × 64 cells/.test(await p.locator("#sbPts").innerText()) && /select/.test(await p.locator("#hint").innerText()), J([await subj(p), await p.locator("#hint").innerText()]));
  await p.locator('#mxTools [data-mxt="line"]').click(); await W(p, 200); check("another tool, another hint", /profile/.test(await p.locator("#hint").innerText()) && await p.locator('#mxTools [data-mxt="line"]').getAttribute("aria-checked") === "true");
  await sw(p, "mxbc").click(); await W(p, 500); check("Contrast opens in the side panel, its switch pressed", J(await tabs(p)) === J(["Brightness and contrast*"]) && await on(p, "mxbc"), J(await tabs(p)));
  const m0 = await mag(p); await sw(p, "mxth").click(); await W(p, 500); check("Threshold beside it as a second tab, in front; the image as large as before", J(await tabs(p)) === J(["Brightness and contrast", "Threshold*"]) && await mag(p) === m0, J([await tabs(p), m0, await mag(p)]));
  await sw(p, "mxbc").click(); await W(p, 300); check("Contrast's switch brings its tab forward again", J(await tabs(p)) === J(["Brightness and contrast*", "Threshold"]), J(await tabs(p)));
  await p.locator(".mxbc:visible [data-bck=max]").focus(); for (let i = 0; i < 6; i++) await p.keyboard.press("ArrowLeft"); await W(p, 300); check("its slider works from there: the range shown is narrower", await read(p, () => { const d = P().mats[0].sheets[0].disp; return !!d && d.hi < 58400; }));
  await sw(p, "mxbc").click(); await W(p, 300); check("pressed while in front, it closes", J(await tabs(p)) === J(["Threshold*"]) && !(await on(p, "mxbc")), J(await tabs(p)));
  await sw(p, "mxob").click(); await W(p, 500); const b = await p.locator(".mximg:visible").last().boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await W(p, 500); check("the Objective test, its shape placed on the scan by a click", J(await tabs(p)) === J(["Threshold", "Objective test*"]) && /cells inside/.test(await p.locator(".mxob:visible").innerText()), J(await tabs(p)));

  // another scan: its own panels, none yet; back, the first's
  await pickFiles(p, [plane("20261121-1000-00_confocal_xy_image_Dev1Ctr0.dat", { E: [[3, 3, 60000, 0.4], [6, 5, 40000, 0.4]], bg: 800, nx: 60, step: 0.15, seed: 3 })]); await W(p, 1500);
  check("a second scan in front has no panel open: the side panel is away", (await tabs(p)).length === 0 && /20261121/.test(await subj(p)) && !(await on(p, "mxob")), J([await tabs(p), await subj(p)]));
  await p.locator('#mxTools [data-mxt="reader"]').click(); await W(p, 400); check("its Reader opens there", J(await tabs(p)) === J(["Data reader*"]), J(await tabs(p)));
  await front(p, "20261120"); check("the first scan again: its two panels, its line tool", (await tabs(p)).map(t => t.replace("*", "")).sort().join() === "Objective test,Threshold" && await on(p, "mxth"), J(await tabs(p)));

  // a graph in front: the scan's panels stay, on the scan they were on
  await front(p, "Graph 1"); check("a graph in front: its tools in the row, the scan's panels still in the side panel", await p.locator("#modeSeg").isVisible() && (await tabs(p)).length === 2 && /Working on Counts/.test(await subj(p)), J([await tabs(p), await subj(p)]));
  await p.locator("#dockBar [data-dtab]", { hasText: "Threshold" }).click(); await W(p, 300); await p.locator(".mxth:visible [data-thm]").selectOption("Otsu"); await W(p, 400); check("and they act on that scan", await read(p, () => P().mats[0].sheets[0].thr && P().mats[0].sheets[0].thr.method) === "Otsu");
  await menu(p, "analyze", "Curve fit"); await W(p, 400); check("Fit opens among them", (await tabs(p)).includes("Fit*") && (await tabs(p)).length === 3, J(await tabs(p)));

  // closed by its tab, floated, docked, all put away
  await p.locator("#dockBar [data-dtab]", { hasText: "Threshold" }).click(); await W(p, 250); await p.locator('#dockBar [data-dclose="mxth"]').click(); await W(p, 300); check("a tab's × closes that panel alone", !(await tabs(p)).some(t => /Threshold/.test(t)) && (await tabs(p)).length === 2, J(await tabs(p)));
  await front(p, "20261120"); check("and its switch is off on the scan", !(await on(p, "mxth")) && await on(p, "mxob"));
  await sw(p, "mxob").click(); await W(p, 300); if (!(await tabs(p)).includes("Objective test*")) { await sw(p, "mxob").click(); await W(p, 300); } await p.locator("#dockBar [data-dundock]").click(); await W(p, 400);
  check("undocked, the test floats over the desk with its name as a title", await p.locator("#w-mxob:visible .win-t").innerText() === "Objective test" && !(await tabs(p)).some(t => /Objective/.test(t)), J(await tabs(p)));
  await p.locator("#w-mxob [data-wdock]").click(); await W(p, 400); check("and docked again", (await tabs(p)).some(t => /Objective/.test(t)), J(await tabs(p)));
  await p.locator("#dockBar [data-dhide]").click(); await W(p, 400); check("Hide dock puts everything away, the switches off", (await tabs(p)).length === 0 && !(await on(p, "mxob")), J(await tabs(p)));

  // the scan deleted under an open panel, and undone
  await sw(p, "mxbc").click(); await W(p, 400); await menu(p, "file", "Delete matrix"); await W(p, 300); await p.click("#dlgOk"); await W(p, 900);
  check("the scan deleted: its panel goes with it", !(await tabs(p)).some(t => /Bright/.test(t)) && await read(p, () => P().mats.length) === 1, J(await tabs(p)));
  await p.keyboard.press("Control+z"); await W(p, 900); check("undone, it is back", await read(p, () => P().mats.length) === 2);
  await p.reload(); await W(p, 1800); check("a reload: no panel left behind", !(await tabs(p)).some(t => /Bright|Thresh|Objective|reader/.test(t)), J(await tabs(p)));
}, { timeout: 200000 });

for (const [w, h] of [[1024, 768], [390, 800]]) await page(`At ${w} px the panel is in the scan's window`, async p => {
  await pickFiles(p, [NV]); await W(p, 1500); await menu(p, "confocal", "Objective test"); await W(p, 500);
  const g = await read(p, () => { const i = [...document.querySelectorAll(".mximg")].find(e => e.offsetParent).getBoundingClientRect(), o = [...document.querySelectorAll(".mxwin .mxob")].find(e => e.offsetParent).getBoundingClientRect(); return { beside: o.left >= i.right - 1, under: o.top >= i.bottom - 1, w: document.documentElement.scrollWidth }; });
  check(w > 860 ? "beside the image, covering none of it" : "under the image, nothing past the screen", (w > 860 ? g.beside : g.under) && g.w <= w, J(g));
  await sw(p, "mxth").click(); await W(p, 400); check("a second panel asked for is the one in view", await read(p, () => { const o = [...document.querySelectorAll(".mxwin .mxth")].find(e => e.offsetParent), r = o.getBoundingClientRect(), s = o.closest(".mxside").getBoundingClientRect(); return r.top >= s.top - 2 && r.top < s.bottom - 40; }));
}, { vw: { width: w, height: h } });
await done();
