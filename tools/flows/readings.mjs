/* Files read the same way every time (ux/spec/FILES_SPEC.md F.4). A camera's files have no names for their columns: the first
   one is read, its columns named, and how it was read kept for *.asc. The next file is read that way by itself, a run of five
   too, one of which has a column more and says so; dropped, the odd one is named in the message. Settings changed by hand are
   seen to be, and saved again; the whole run is read by other settings in one choice. File › Import settings… renames one,
   gives it other files, puts it in the project and deletes it, undone. Through the interface only; state only read.
   Usage: node tools/flows/readings.mjs [kurve.html] */
import { start, read, W, menu, dropFiles } from "./lib.mjs";

const { page, check, done } = await start();
const andor = (k, o = {}) => Array.from({ length: 60 }, (_, i) => [(637.1 + i / 4).toFixed(2).replace(".", o.dec || "."), 1000 + 10 * k + (i % 9), ...(o.more ? [i] : [])].join(o.sep || "\t")).join("\n") + `\n\nExposure Time (secs):\t\t${1 + k / 2}\nGrating:\t\t300\n`;
const f = (name, text) => ({ name, mimeType: "text/plain", buffer: Buffer.from(text) });
const send = async (p, ...fs) => { const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles(fs); await W(p, 1000); };
const cols = p => read(p, () => P().cols.filter(c => c.data.some(v => v != null)).map(c => [c.role, c.name, c.unit, c.data.filter(v => v != null).length].join("|")));
const readAs = p => p.locator("#impRd option:checked").innerText();
const saveAs = async (p, name, o = {}) => { await p.click("#impRdSave"); await W(p, 350); await p.fill("#rdN", name); if (o.files != null) await p.fill("#rdF", o.files); if (o.proj) await p.check("#rdKP"); for (const [k, v] of o.cols || []) await p.fill(k, v); await p.click("#formOk"); await W(p, 450); };

await page("A camera's files, read as the first one was", async p => {
  await send(p, f("Nr1.asc", andor(1)));
  check("the first file: read as it is found, its columns without names", await readAs(p) === "Found automatically" && await p.locator("#impSide .impcols .impcn span").count() === 0);
  await p.click("#impRdSave"); await W(p, 350);
  check("Save… offers the files of this kind and each column's name", await p.inputValue("#rdF") === "*.asc" && await p.getAttribute("#rdn0", "placeholder") === "none in the file" && await p.locator("#formOk").isDisabled());
  await p.fill("#rdN", "Andor camera"); await p.fill("#rdn0", "Wavelength"); await p.fill("#rdu0", "nm"); await p.fill("#rdn1", "Counts"); await p.click("#formOk"); await W(p, 450);
  check("kept, and the file in the dialog is read by them", await readAs(p) === "Andor camera" && (await p.locator("#impSide .impcols .impcn span").allInnerTexts()).join() === "Wavelength (nm),Counts", await readAs(p));
  await p.click("#impGo"); await W(p, 900);
  check("imported with its names and units", (await cols(p)).join() === "x|Wavelength|nm|60,y|Counts||60", (await cols(p)).join());
  await send(p, f("Nr2.asc", andor(2, { dec: "," })));
  check("the next one, written with decimal commas: read that way by itself", await readAs(p) === "Andor camera" && (await p.locator("#impSide .impcols .impcn span").allInnerTexts()).join() === "Wavelength (nm),Counts");
  await p.selectOption("#impRd", { label: "Found automatically" }); await W(p, 300);
  check("…or as it is found, when chosen", await p.locator("#impSide .impcols .impcn span").count() === 0);
  await p.selectOption("#impRd", { label: "Andor camera" }); await W(p, 300); await p.selectOption("#impSide select[data-use='1']", "data"); await W(p, 300);
  check("a column's use changed by hand: the settings are said to be changed", await readAs(p) === "Andor camera, changed", await readAs(p));
  await p.selectOption("#impRd", { label: "Found automatically" }); await p.selectOption("#impRd", { label: "Andor camera" }); await W(p, 300);
  await p.click("#impGo"); await W(p, 900);
  await send(p, f("Nr3.asc", andor(3, { more: true })));
  const said = await p.locator("#impSide .find").innerText();
  check("a file with a column more: not read as Andor camera, and why", /Not read as Andor camera: 3 columns, not 2\. Read as it was found\./.test(said) && await readAs(p) === "Found automatically", said);
  await p.click("#impCancel"); await W(p, 400);
  await p.reload(); await W(p, 1800); await send(p, f("Nr9.asc", andor(9)));
  check("a reload keeps them", await readAs(p) === "Andor camera"); await p.click("#impCancel"); await W(p, 300);
});

await page("A run of five, one of them odd", async p => {
  await send(p, f("Nr1.asc", andor(1))); await saveAs(p, "Andor camera", { cols: [["#rdn0", "Wavelength"], ["#rdu0", "nm"], ["#rdn1", "Counts"]] }); await p.click("#impCancel"); await W(p, 300);
  await send(p, f("Nr1.asc", andor(1)), f("Nr2.asc", andor(2)), f("Nr3.asc", andor(3, { more: true })), f("notes.txt", "a,b\n" + Array.from({ length: 20 }, (_, i) => `${i},${i * i}`).join("\n")));
  let pts = await p.locator("#biRows .bipts").allInnerTexts();
  check("each file says how it is read, the odd one why not", /Andor camera$/.test(pts[0]) && /Andor camera$/.test(pts[1]) && /not Andor camera: 3 columns, not 2$/.test(pts[2]) && !/Andor/.test(pts[3]), JSON.stringify(pts));
  await p.selectOption("#biRd", { label: "Andor camera" }); await W(p, 400);
  const rows = await p.locator("#biRows tr").allInnerTexts();
  check("all of them read as Andor camera: the two that do not fit are left out, and why", /Not imported: not read as Andor camera: 3 columns, not 2/.test(rows[2]) && /Not imported: not read as Andor camera: its columns are set apart by a comma, not a tab/.test(rows[3]) && /Import 2 files/.test(await p.innerText("#formOk")), JSON.stringify(rows));
  await p.selectOption("#biRd", { label: "By their names" }); await W(p, 400);
  await p.fill("#biN0", "first"); await p.click("#formOk"); await W(p, 1200);
  check("by their names again: four files in, the camera's named and in nm", (await cols(p)).filter(c => c === "x|Wavelength|nm|60").length === 2 && (await cols(p)).includes("y|first||60"), (await cols(p)).join());
  // The same dropped on the window.
  await dropFiles(p, p.locator("#desk"), [["Nr5.asc", andor(5)], ["Nr6.asc", andor(6, { more: true })]]);
  await W(p, 1500); const t = (await p.locator("#toastMsg, #sbMsg").allInnerTexts()).join(" ");
  check("dropped: the one that is not read so is named", /Not read as Andor camera: Nr6\.asc \(3 columns, not 2\)/.test(t), t);
});

await page("Import settings…: renamed, for other files, in the project, deleted", async p => {
  await send(p, f("Nr1.asc", andor(1))); await saveAs(p, "Andor camera", { cols: [["#rdn0", "Wavelength"]] }); await p.click("#impGo"); await W(p, 900);
  await menu(p, "file", "Import settings"); await W(p, 400);
  const row = () => p.locator("#rdOrg tr[data-rdid]"), one = async () => (await row().innerText()).replace(/\s+/g, " ");
  check("the list says how files are read and where that is kept", /Tabs, Wavelength as X, B as Y/.test(await one()) && /Browser/.test(await one()), await one());
  await p.fill("#rdOrg [data-rdname]", "Camera 2"); await p.press("#rdOrg [data-rdname]", "Tab"); await W(p, 250);
  await p.fill("#rdOrg [data-rdfiles]", "Nr*.asc; NV?.txt"); await p.press("#rdOrg [data-rdfiles]", "Tab"); await W(p, 250);
  await row().locator("[data-rdact='proj']").click(); await W(p, 300);
  check("in the project too", /Both/.test(await one()) && await read(p, () => P().readings.length === 1 && P().readings[0].name === "Camera 2"), await one());
  await p.click("#formOk"); await W(p, 300); await send(p, f("NV7.txt", andor(7)));
  check("a file of the new names is read by them", await readAs(p) === "Camera 2", await readAs(p)); await p.click("#impCancel"); await W(p, 300);
  await send(p, f("other.asc", andor(7))); check("…one of the old names is not", await readAs(p) === "Found automatically", await readAs(p)); await p.click("#impCancel"); await W(p, 300);
  await menu(p, "file", "Import settings"); await W(p, 400); await row().locator("[data-rdact='del']").click(); await W(p, 300);
  check("deleted from both", /None kept yet/.test(await p.innerText("#rdOrg")) && await read(p, () => !P().readings));
  await p.click("#formOk"); await W(p, 300); await p.keyboard.press("Control+z"); await W(p, 500);
  check("Ctrl+Z gives the project's back", await read(p, () => (P().readings || []).length === 1));
});

for (const [w, h] of [[1024, 768], [390, 844]]) await page(`At ${w} px`, async p => {
  await send(p, f("Nr1.asc", andor(1))); await W(p, 300);
  const fits = async sel => { const W0 = w, B = await p.locator(sel).boundingBox(), out = await p.locator(`${sel} :is(input,select,button)`).evaluateAll(es => es.filter(e => e.offsetParent && !e.closest(".rscroll,.impcols")).map(e => { const r = e.getBoundingClientRect(); return [e.id || e.textContent, r.left, r.right]; })); return [B.x >= 0 && B.x + B.width <= W0 + 1, out.filter(o => o[1] < B.x - 1 || o[2] > B.x + B.width + 1)]; };
  const a = await fits("#impModal .sheet"); check(`${w} px: the import dialog holds its Read as and Save…`, a[0] && !a[1].length, JSON.stringify(a));
  await p.click("#impRdSave"); await W(p, 350); const b = await fits("#formModal .sheet"); check(`${w} px: so does the dialog that saves`, b[0] && !b[1].length, JSON.stringify(b));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/readings-save-${w}.png` });
  await p.fill("#rdN", "Andor"); await p.fill("#rdn0", "Wavelength"); await p.click("#formOk"); await W(p, 300); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/readings-dlg-${w}.png` });
  await p.click("#impGo"); await W(p, 700); await menu(p, "file", "Import settings"); await W(p, 400);
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/readings-${w}.png` });
}, { vw: { width: w, height: h } });
await done();
