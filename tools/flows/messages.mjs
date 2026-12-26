/* What Kurve says while a person works (ux/spec/FRAME_SPEC.md, slice U.3): last week's project opened, a curve fitted and the fit taken back from
   the status bar, a column hidden and shown, a value typed over a locked column, a list of columns to plot not chosen: each said in one short
   line, where it belongs (what is in plain sight in the status bar, what was refused or cannot be seen in a message), a message never over the
   taskbar; the status bar's four places as the pointer goes over the graph and leaves it, the cells selected, a scan opened over a message still up; the panels
   before there is anything in them; a narrow window that keeps its name.
     node tools/flows/messages.mjs [kurve.html]   (SHOT=folder writes pictures) */
import { readFileSync } from "node:fs"; import { join } from "node:path";
import { start, W, read, openProjectFile, pickFiles, here, FIX } from "./lib.mjs";
const NVN = "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", NV = [NVN, readFileSync(join(here, "..", "ref", "qudi", "nv", NVN), "utf8")];
const { page, check, done } = await start(), J = JSON.stringify;
const bar = p => read(p, () => { const seen = [...document.querySelectorAll("#sbSubj, #sbMsg, #hint, #readout, #sbPts, #sbFit, #status")].filter(e => e.getClientRects().length && e.innerText.trim()); return seen.map(e => [e.id, e.innerText.replace(/\s+/g, " ").trim()]); });
const got = (b, id) => (b.find(e => e[0] === id) || [])[1] || "";
const toast = p => read(p, () => { const t = document.querySelector("#toast"), k = document.querySelector("#taskbar"); if (!t || t.hidden) return null; const r = t.getBoundingClientRect(), q = k.getBoundingClientRect(); return { text: document.querySelector("#toastMsg").textContent, over: r.bottom > q.top, lines: Math.round(document.querySelector("#toastMsg").getBoundingClientRect().height / 20) }; });
const settle = async p => { await p.mouse.move(700, 8); await W(p, 200); };

await page("A fit, a hidden column, a locked value: what is said, and where", async p => {
  await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900);
  let b = await bar(p); check("a file opened: said in the status bar, in one line", /^lived-in\.kurve: /.test(got(b, "sbMsg")) && got(b, "sbMsg").length <= 60, J(b));
  check("the status bar's places: what is worked on, the message, the reading, saved", b.map(e => e[0]).join() === "sbSubj,sbMsg,sbPts,status" && got(b, "status") === "Saved", J(b));
  // the pointer over a graph, and away
  await p.locator(".tk", { hasText: "Graphs" }).first().click(); await W(p, 300); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await W(p, 700);
  const g = await p.locator("#plot").boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await W(p, 250); b = await bar(p);
  check("over the graph the reading is the pointer's place, alone", /^x .* y /.test(got(b, "readout")) && !got(b, "sbPts"), J(b)); await settle(p); b = await bar(p); check("away from it, how many points", /points/.test(got(b, "sbPts")) && !got(b, "readout"), J(b));
  // a fit
  await p.keyboard.press("Control+k"); await W(p, 200); await p.keyboard.type("curve fit"); await W(p, 200); await p.keyboard.press("Enter"); await W(p, 700);
  const had = () => read(p, () => JSON.stringify(P().fit && P().fit.at || null)), f0 = await had(); await p.locator("#w-fit button:visible", { hasText: /^\s*Fit$/ }).last().click(); await W(p, 1500); await settle(p); b = await bar(p);
  check("a fit: its R² said in the status bar with Undo, nothing over the graph", /^Fitted: R\S* 0\.\d+/.test(got(b, "sbMsg")) && /Undo$/.test(got(b, "sbMsg")) && !(await toast(p)), J([b, await toast(p)]));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/messages.png` });
  await p.locator("#sbMsg button").click(); await W(p, 500); await settle(p); b = await bar(p); check("Undo there takes the fit back, and nothing says there is no fit", !got(b, "sbFit") && await had() === f0, J([b, f0, await had()]));
  // the panels with nothing in them
  await p.keyboard.press("Control+k"); await W(p, 200); await p.keyboard.type("discussion"); await W(p, 200); await p.keyboard.press("Enter"); await W(p, 500);
  const empty = (await p.locator("#w-disc .nothing").innerText()).trim(); check(`the Discussion with nothing in it: one line (“${empty}”)`, empty.length <= 80 && !/\n/.test(empty), empty);
});

await page("Refused, and why: one line above the taskbar", async p => {
  const cell = async (r, c) => { const q = await p.locator(`#ws td[data-r="${r}"][data-ci="${c}"]`).first().boundingBox(); await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await W(p, 80); };
  await cell(0, 0); for (const v of ["1", "2", "3"]) { await p.keyboard.type(v); await p.keyboard.press("Enter"); } await cell(0, 1); for (const v of ["4", "5", "6"]) { await p.keyboard.type(v); await p.keyboard.press("Enter"); } await W(p, 900);
  await p.locator("#wsLockBtn").click(); await W(p, 300); let b = await bar(p); check("the lock: Original data locked", got(b, "sbMsg").replace(/ Undo$/, "") === "Original data locked", J(b));
  await cell(0, 1); await p.keyboard.press("Shift+ArrowDown"); await p.keyboard.press("Delete"); await W(p, 300); let t = await toast(p);
  check("Delete on locked values: why, and the ways round, in 100 characters", t && /^Original data is locked\. /.test(t.text) && t.text.length <= 100, J(t)); check("…clear of the taskbar", t && !t.over, J(t));
  b = await bar(p); check("the cells selected are the reading", /^B1:B2/.test(got(b, "readout")) && !got(b, "sbPts"), J(b));
  // the message still up, a scan opened: what is said next takes its place whole, and the reading is the scan's
  check("the message is still up", !!(await toast(p))); await pickFiles(p, [NV]); await W(p, 1300); b = await bar(p);
  check("a scan opened while it is: the message goes with its button, the new one in the status bar", !(await toast(p)) && /^Opened Confocal/.test(got(b, "sbMsg")) && /Plot it$/.test(got(b, "sbMsg")), J([b, await toast(p)]));
  check("with the scan in front the reading is its cells, not the sheet's", !got(b, "readout") && got(b, "sbPts") === "64 × 64 cells", J(b));
});

await page("Two graphs in a narrow window keep their names", async p => {
  await openProjectFile(p, `${FIX}/lived-in.kurve`); await W(p, 900);
  const cut = await read(p, () => [...document.querySelectorAll(".win.gwin")].filter(w => w.getClientRects().length && !w.hidden).map(w => { const t = w.querySelector(".win-t"); return [w.getBoundingClientRect().width | 0, t.textContent, t.scrollWidth - t.clientWidth]; }));
  check("every graph window on the desk shows its whole name", cut.length > 1 && cut.every(c => c[2] <= 1), J(cut));
}, { vw: { width: 1440, height: 900 } });
await done();
