/* Files' headers read whole (ux/spec/FILES_SPEC.md F.1). An Andor spectrum saved with its settings under the data: the dialog
   lists every one of them, and the worksheet shows them as rows. A Cary UV-Vis file with a log of each sample after the table:
   the curves are the samples by their names, each with its own X, its own time and its own log, the rest the file's. A plate
   reader's table with a concentration over each column: the concentration is what the series runs over. A file with more tables
   than one says what it did not read. Six instruments' files chosen together. A reload keeps it all; undo takes it back.
   Through the interface only; state only read. Usage: node tools/flows/headers.mjs [kurve.html] */
import { join } from "node:path";
import { start, read, W, here } from "./lib.mjs";

const { page, check, done } = await start();
const FILES = join(here, "..", "ref", "files");
const imp = async (p, ...names) => { const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles(names.map(n => join(FILES, n))); await W(p, 1200); };
const fields = (p, box = "#impMeta") => p.locator(`${box} tr`).evaluateAll(rs => rs.map(r => [...r.children].map(c => c.textContent)));
const cols = p => read(p, () => P().cols.map(c => ({ role: c.role, name: c.name, unit: c.unit, comm: c.comm || "", n: c.data.filter(v => v != null).length, x0: c.data[0], meta: c.meta || {} })));
const headerRows = p => p.locator("#ws tr.meta").evaluateAll(rs => rs.map(r => [r.querySelector("th").textContent, ...[...r.querySelectorAll("td")].map(c => c.textContent)]));
const showFields = async p => { await p.click("#ws [data-wsrows]"); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Header fields" }).click(); await W(p, 400); };

await page("Andor's settings under the data", async p => {
  await imp(p, "made/andor-header-after.asc");
  let f = await fields(p); const get = k => (f.find(r => r[0] === k) || [])[1];
  check("the dialog lists all seventeen settings, as the camera's software wrote them", f.length === 17 && get("Exposure Time (secs)") === "1.09" && get("Grating Groove Density (l/mm)") === "300" && get("Date and Time") === "Tue Dec  8 10:37:21.408 2026", JSON.stringify(f).slice(0, 400));
  const said = await p.locator("#impSide .find").innerText();
  check("…and says that they came from after the data", /17 header fields, from after the data: kept with the columns/.test(said), said);
  const raw = await p.locator("#impRaw").innerText();
  check("…the file beside it shows its end too", /Exposure Time \(secs\):/.test(raw), raw.slice(-200));
  await p.click("#impGo"); await W(p, 900);
  const y = (await cols(p)).find(c => c.role === "y" && c.n);
  check("imported: sixty counts, the settings kept with them", y && y.n === 60 && Object.keys(y.meta).length === 17 && y.meta["Temperature (C)"] === "-60", JSON.stringify(y).slice(0, 300));
  await showFields(p); let rows = await headerRows(p);
  check("the worksheet's Header fields shows them as rows, in the file's order", rows.length === 8 && rows[0][0] === "Date and Time" && rows.some(r => r[0] === "Exposure Time (secs)" && r.includes("1.09")), JSON.stringify(rows).slice(0, 400));
  await p.reload(); await W(p, 1800); rows = await headerRows(p);
  check("a reload keeps them", rows.length === 8 && rows.some(r => r.includes("1.09")), JSON.stringify(rows).slice(0, 200));
});

await page("A Cary file: a log of each sample after the table", async p => {
  await imp(p, "cary-uvvis.csv");
  const names = await p.locator("#impSide .impcols .impcn span").allInnerTexts();
  check("the dialog names the curves after the samples over them", names.includes("Fe2 No Tamp (Abs)") && names.includes("Light3 (Abs)") && names.filter(n => n === "Wavelength (nm)").length === 11, JSON.stringify(names));
  const uses = await p.locator("#impSide select[data-use]").evaluateAll(s => s.map(e => e.value));
  check("…each with an X of its own, the empty last column left out", uses.join() === Array(11).fill("x,y").join() + ",skip", uses.join());
  let f = await fields(p); const i = f.findIndex(r => r.length === 1);
  check("the header: what every sample's log says alike is the file's, the rest the sample's in the preview", i > 10 && /Of column B, Baseline 100%T/.test(f[i][0]) && f.slice(0, i).some(r => r[0] === "Instrument" && r[1] === "Cary 500") && f.slice(i).some(r => r[0] === "Collection Time" && r[1] === "4/1/2020 2:37:38 PM"), JSON.stringify([i, f[i]]));
  await p.locator("#impSide button[data-pv='3']").click(); await W(p, 300); f = await fields(p);
  check("another curve pressed: its own log", f.some(r => /Of column D, Fe2 No Tamp/.test(r[0])) && f.some(r => r[0] === "Collection Time" && r[1] === "4/1/2020 1:53:00 PM"), JSON.stringify(f.slice(-6)));
  await p.click("#impGo"); await W(p, 900);
  const c = await cols(p), ys = c.filter(q => q.role === "y" && q.n);
  check("eleven curves, by the samples' names, in Abs", ys.length === 11 && ys[1].name === "Fe2 No Tamp" && ys[1].unit === "Abs" && c.filter(q => q.role === "x" && q.n).length === 11, JSON.stringify(ys.map(q => [q.name, q.unit])));
  check("…each keeps the time it was taken, and the instrument they share", new Set(ys.map(q => q.meta["Collection Time"])).size === 11 && ys.every(q => q.meta.Instrument === "Cary 500"), JSON.stringify(ys.map(q => q.meta["Collection Time"])));
  await showFields(p); const rows = await headerRows(p);
  check("the worksheet's rows begin with what differs between them", rows[0][0] === "Collection Time" && rows[0].includes("4/1/2020 1:53:00 PM"), JSON.stringify(rows.map(r => r[0])));
  // Undo, from the menu's own key.
  await p.locator("#ws").focus(); await p.keyboard.press("Control+z"); await W(p, 700);
  check("Ctrl+Z takes the import back", !(await cols(p)).some(q => q.n), JSON.stringify((await cols(p)).length));
});

await page("A concentration over each column", async p => {
  await imp(p, "made/labelled-rows.csv");
  const names = await p.locator("#impSide .impcols .impcn span").allInnerTexts();
  check("the names are the row right over the table", names.join("|") === "Wavelength (nm)|w1|w2|w3|w4|w5|w6", names.join("|"));
  const hdr = await p.locator("#impRaw tr.hdr").allInnerTexts();
  check("…the rows over them marked as the columns' too", hdr.length === 3 && /Compound/.test(hdr[0]) && /Concentration/.test(hdr[1]), JSON.stringify(hdr));
  await p.click("#impGo"); await W(p, 900);
  const ys = (await cols(p)).filter(q => q.role === "y" && q.n);
  check("each column has its own compound and concentration, and the plate they share", ys.map(q => q.meta.Compound + q.meta["Concentration (µM)"]).join() === "A0.1,A1,A10,B0.1,B1,B10" && ys.every(q => q.meta.Plate === "P7"), JSON.stringify(ys.map(q => q.meta)));
  await showFields(p); await p.locator("#ws th[data-mkey='Concentration (µM)']").click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Use as the series" }).click(); await W(p, 500);
  check("the concentration is what the series runs over", await read(p, () => P().series.mode === "meta" && P().series.key === "Concentration (µM)"));
});

await page("More tables than one, and six files at once", async p => {
  await imp(p, "particle-sizer.csv");
  const said = await p.locator("#impSide .find").innerText();
  check("the longest table is read, the others said, not dropped in silence", /lines of numbers outside the table .* were not read/.test(said), said);
  await p.keyboard.press("Escape"); await W(p, 400);
  await imp(p, "bwtek-raman.txt", "labram-notes.txt", "rigaku.ras", "labspec.txt", "heka.asc", "made/oceanview.txt");
  const rows = await p.locator("#formModal tr[data-bik]").evaluateAll(rs => rs.map(r => [r.className, r.querySelector(".bipts") ? r.querySelector(".bipts").textContent : ""]));
  check("six instruments' files together: each read, with its points", rows.length === 6 && rows.every(r => !/skip/.test(r[0])) && /385/.test(rows[2][1]), JSON.stringify(rows));
  await p.click("#formOk"); await W(p, 1500);
  const c = await cols(p), of = k => c.filter(q => q.role === "y" && k in q.meta);
  check("…every curve with its own header: the Raman's 87 settings, the sample described in sentences, Rigaku's keys", of("intigration times(ms)").length && of("intigration times(ms)")[0].meta["laser_wavelength"] === "785" && c.some(q => /flux of He \+ 1350 Pa D2O/.test(q.meta.Notes || "")) && of("HW_GONIOMETER_NAME").length > 0, JSON.stringify(c.map(q => [q.name, Object.keys(q.meta).length])).slice(0, 400));
});

await page("The characters older software writes", async p => {
  await imp(p, "made/german-1252.txt");
  const enc = () => p.locator("#impEnc").inputValue(), names = async () => (await fields(p)).map(r => r[0]);
  check("a German file of the old kind: read as Western, its °, µ and ä right", await enc() === "windows-1252" && (await names()).join("|") === "Messung|Belichtungszeit (s)|Temperatur (°C)|Länge des Spalts (µm)|Datum", (await names()).join("|"));
  check("…and said so", /not in UTF-8: its characters are read as Western \(Windows-1252\)/.test(await p.locator("#impSide .find").innerText()));
  await p.selectOption("#impEnc", "windows-1251"); await W(p, 400);
  check("another choice reads them again, to be seen at once", (await names()).some(n => /[А-я]/.test(n)), (await names()).join("|"));
  await p.click("#impEncAuto"); await W(p, 400);
  check("Auto goes back", await enc() === "windows-1252" && (await names()).includes("Temperatur (°C)"));
  await p.click("#impGo"); await W(p, 900);
  const c = (await cols(p)).filter(q => q.n);
  check("imported: Wellenlänge and Intensität, with their units", c[0].name === "Wellenlänge" && c[1].name === "Intensität" && c[1].unit === "a.u.", JSON.stringify(c.map(q => [q.name, q.unit])));
  await imp(p, "rigaku.ras"); let f = await fields(p);
  check("a Japanese instrument's keys in Shift-JIS", await enc() === "shift_jis" && f.some(r => /検出器モノクロメータ/.test(r[1] || "")), JSON.stringify(f.slice(28, 32)));
  await p.keyboard.press("Escape"); await W(p, 300);
  await imp(p, "made/oceanview.txt");
  check("a file of plain letters has nothing to choose", !(await p.locator("#impEnc").count()));
});

await page("Dates as people write them", async p => {
  const z = n => String(n).padStart(2, "0"), send = async (name, text) => { const fc = p.waitForEvent("filechooser"); await p.click("#importBtn"); await (await fc).setFiles([{ name, mimeType: "text/csv", buffer: Buffer.from(text) }]); await W(p, 1000); };
  await send("logger.csv", "Zeit;Temperatur (°C)\n" + Array.from({ length: 40 }, (_, i) => `08.12.2026 10:${z(i)}:00;${(20 + i / 8).toFixed(2).replace(".", ",")}`).join("\n"));
  const said = () => p.locator("#impSide .find").innerText(), uses = () => p.locator("#impSide select[data-use]").evaluateAll(s => s.map(e => e.value).join());
  check("a logger's 08.12.2026 10:37:21 is a date and time, the day first, and X", await uses() === "x,y" && /Column A is a date and time, written 08\.12\.2026 10:00:00\./.test(await said()), await uses() + " " + await said());
  await p.click("#impGo"); await W(p, 900);
  const cell = await p.locator("#ws tr[data-r='0'] td, #ws td[data-r='0']").allInnerTexts();
  check("…in the worksheet as a date", cell.some(t => /2026-12-08 10:00/.test(t)), JSON.stringify(cell.slice(0, 5)));
  await send("us.csv", "Time,Voltage (V)\n" + Array.from({ length: 40 }, (_, i) => `12/08/2026 10:${z(i)},${i / 10}`).join("\n"));
  check("12/08/2026 on every line: read the day first, and said that nothing in the file says which", /written 12\/08\/2026 10:00: read day first, as nothing in the file says which/.test(await said()), await said());
  await p.click("#impSide [data-fix='dorder']"); await W(p, 400);
  check("…Month first reads it so", /read month first/.test(await said()), await said());
  await p.click("#impGo"); await W(p, 900);
  check("…and the column holds 8 December", await read(p, () => { const c = P().cols.filter(q => q.role === "x" && q.name === "Time")[0]; return new Date(c.data[0] * 1000).toISOString(); }) === "2026-12-08T10:00:00.000Z");
});

await page("A series over the time each spectrum was taken", async p => {
  const at = ["Tue Dec  8 10:37:21.408 2026", "Tue Dec  8 10:39:21.408 2026", "Tue Dec  8 10:42:21.408 2026"];
  const fc = p.waitForEvent("filechooser"); await p.click("#importBtn");
  await (await fc).setFiles(at.map((t, k) => ({ name: `nv_${k + 1}.asc`, mimeType: "text/plain", buffer: Buffer.from(Array.from({ length: 50 }, (_, i) => `${600 + i}\t${1000 + k * 100 + (i % 7)}`).join("\n") + `\n\nDate and Time:\t\t${t}\nExposure Time (secs):\t\t${1 + k / 2}\n`) }))); await W(p, 1200);
  await p.selectOption("#biGroup", "all"); await W(p, 300); await p.click("#formOk"); await W(p, 1200);
  await showFields(p); const rows = await headerRows(p);
  check("three spectra on a sheet, the time and the exposure of each over them", rows.some(r => r[0] === "Date and Time" && at.every(t => r.includes(t))) && rows.some(r => r[0] === "Exposure Time (secs)" && r.includes("1.5")), JSON.stringify(rows));
  await p.locator("#ws th[data-mkey='Date and Time']").click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Use as the series" }).click(); await W(p, 400);
const said = await p.locator("#sbMsg, #toastMsg").allInnerTexts();
  check("the time each was taken is what the series runs over", await read(p, () => P().series.mode === "meta" && P().series.key === "Date and Time") && said.some(t => /The series is now Date and Time/.test(t)), JSON.stringify(said));
  await p.locator("#ws th[data-mkey='Exposure Time (secs)']").click(); await W(p, 300);
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Use as the series" }).click(); await W(p, 400);
  check("…or the exposure", await read(p, () => P().series.key === "Exposure Time (secs)"));
});

for (const [w, h] of [[1024, 760], [390, 800]]) await page(`The dialog at ${w} px`, async p => {
  await imp(p, "made/three-hundred-fields.txt");
  const box = await p.locator("#impMeta").boundingBox(), dlg = await p.locator("#impModal .sheet").boundingBox();
  check(`all 301 fields in a box of its own that scrolls, inside the dialog`, box && box.height <= 302 && box.x >= dlg.x && box.x + box.width <= dlg.x + dlg.width + 1 && (await p.locator("#impMeta tr").count()) === 301, JSON.stringify([box, dlg]));
  check("nothing past the screen's edge", await read(p, () => document.documentElement.scrollWidth <= innerWidth + 1));
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/headers-${w}.png` });
}, { vw: { width: w, height: h } });
await done();
