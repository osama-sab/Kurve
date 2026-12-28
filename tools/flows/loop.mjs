/* A figure made once, then for every sample (ux/spec/LOOP_SPEC.md). A sample with its background measured, subtracted, a range and a title; saved as a
   loop from that graph, its title with the sample's name and exposure out of the files' headers, its range asked at each run. The loop's own page: four
   samples' files dropped in, one background under a name of its own put in its place, another missing; the range changed; the figures and the run file in
   a .zip; one sample opened in Kurve; the run opened again from its file and the same figures made, to the byte. The loop renamed, sent as a file,
   deleted, opened from the file; one written wrong refused with every mistake. The project it was made in untouched. 1024 and 390 px.
   Through the interface only; state only read. Usage: node tools/flows/loop.mjs [kurve.html] */
import { readFileSync } from "node:fs"; import { createHash } from "node:crypto"; import { inflateRawSync } from "node:zlib";
import { start, read, W, menu, dropFiles, reveal, row } from "./lib.mjs";

const { page, check, done } = await start(), J = JSON.stringify;
const G = (x, c, w) => Math.exp(-4 * Math.LN2 * ((x - c) / w) ** 2);
const nr = (k, bg, name) => [name || `Nr${k}${bg ? "_BG" : ""}.asc`, Array.from({ length: 400 }, (_, i) => { const x = 600 + i / 2; return `${x.toFixed(2)}\t${Math.round(300 + 3 * (i % 7) + (bg ? 0 : (900 + 300 * k) * G(x, 690, 60) + 4000 * G(x, 637.3, 4)))}`; }).join("\n") + `\n\nDate and Time:\t\tTue Dec  8 1${k}:32:21.408 2026\nExposure Time (secs):\t\t${1 + k / 4}\nGrating Groove Density (l/mm):\t\t300\n`];
// The files of a .zip, by name.
const unzip = b => { const out = {}; let e = b.length - 22; while (b.readUInt32LE(e) !== 0x06054b50) e--; let n = b.readUInt16LE(e + 10), o = b.readUInt32LE(e + 16); while (n--) { const m = b.readUInt16LE(o + 10), cs = b.readUInt32LE(o + 20), nl = b.readUInt16LE(o + 28), xl = b.readUInt16LE(o + 30), cl = b.readUInt16LE(o + 32), lo = b.readUInt32LE(o + 42), name = b.toString("utf8", o + 46, o + 46 + nl), at = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28), d = b.subarray(at, at + cs); out[name] = m === 8 ? inflateRawSync(d) : Buffer.from(d); o += 46 + nl + xl + cl; } return out; };
const sha = b => createHash("sha256").update(b).digest("hex");
const errs = [], quiet = async q => { q.on("pageerror", e => errs.push(e.message)); q.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); }); await q.route(/fonts\.(googleapis|gstatic)\.com|jsdelivr/, r => r.abort()); };
// A new page opened by a click in p, with its loop on it.
const opened = async (ctx, act, sel = "#loopPage .lphead") => { const w = ctx.waitForEvent("page"); await act(); const q = await w; await quiet(q); await q.waitForSelector(sel, { state: "attached", timeout: 20000 }); await W(q, 500); return q; };
const settled = async q => { await W(q, 350); await q.waitForFunction(() => { const s = document.querySelector("#lpSay"), f = [...document.querySelectorAll(".lpfig")]; return s && !/Working|Reading/.test(s.textContent) && f.every(z => z.querySelector("svg, .nothing")); }, null, { timeout: 30000 }); await W(q, 200); };
const files = async (q, list) => { const c = q.waitForEvent("filechooser"); await q.click("#lpPick"); await (await c).setFiles(list.map(([name, text]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(text) }))); await settled(q); };
const table = q => q.locator(".lptab tbody tr").evaluateAll(rs => rs.map(r => ({ g: r.querySelector("th").textContent, f: [...r.querySelectorAll("select")].map(s => s.selectedOptions[0].textContent), rest: [...r.querySelectorAll("td:not(:has(select))")].map(d => d.textContent.trim()) })));
const titles = q => q.locator(".lpfig").evaluateAll(fs => fs.map(f => [f.querySelector(".nm").textContent, [...f.querySelectorAll("svg text")].map(t => t.textContent).find(t => /^NV/.test(t)) || ""]));
const save = async (q, act) => { const d = q.waitForEvent("download", { timeout: 60000 }); await act(); const f = await d; return { name: f.suggestedFilename(), path: await f.path() }; };
const inWindow = q => q.evaluateHandle ? q.locator("body").evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1) : true;

await page("One figure made, saved as a loop, run on four samples", async (p, ctx) => {
  await quiet(p);
  await dropFiles(p, p.locator("#ws"), [nr(1), nr(1, true)]); await W(p, 900);
  await row(p, "Nr1").click(); await W(p, 700); await p.click("#ws th.ch >> nth=0"); await p.click("#ws th.ch >> nth=1", { modifiers: ["Shift"] }); await W(p, 200); await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Line$/ }).first().click(); await W(p, 1200);
  const b = await p.locator("#plot").boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height * 0.4); await W(p, 300);
  await menu(p, "data", "Transform", "Column arithmetic"); await p.locator('#w-tool select[data-pk="ref"]').selectOption({ label: "Nr1_BG" }); await W(p, 400); await p.click("#tlOk"); await W(p, 900);
  const mean = () => read(p, () => { const d = finalOf(colById(graphCols(S.gid)[0].id)); return d.y[399]; }); check("the background is subtracted on the graph", Math.abs(await mean()) < 5, await mean());
  await menu(p, "figure", "Format graph"); await W(p, 300); const pane = p.locator("#w-format"); await pane.locator('[data-pdpart="axes"]').click(); await W(p, 250); await pane.locator('[data-pdpage="ax:x"]').first().click(); await W(p, 300);
  await pane.locator("#pdxa").fill("630"); await p.keyboard.press("Tab"); await pane.locator("#pdxb").fill("800"); await p.keyboard.press("Tab"); await W(p, 700);
  const before = await read(p, () => JSON.stringify([P().cols.length, P().graphs, projName(P())]));

  await menu(p, "file", "Loops", "Save as loop"); await W(p, 600);
  check("the dialog has read it off: two files by their patterns, each matching its own", await p.inputValue("#lpp0") === "Nr*" && await p.inputValue("#lpp1") === "Nr*_BG" && /Nr1\.asc: group 1/.test(await p.locator("#lpm0").textContent()) && /Nr1_BG\.asc: group 1/.test(await p.locator("#lpm1").textContent()), [await p.inputValue("#lpp0"), await p.inputValue("#lpp1"), await p.locator("#lpm0").textContent(), await p.locator("#lpm1").textContent()].join(" | "));
  check("no name yet: Save waits", await p.isDisabled("#formOk")); await p.fill("#lpN", "NV"); await W(p, 200); check("named: it can be saved", await p.isEnabled("#formOk"));
  // The title: typed, with fields from the list and by [[.
  await p.locator("#lpb_title").click(); await p.keyboard.type("NV "); await p.click('[data-lpins="lpb_title"]'); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: /^Group/ }).click(); await W(p, 250); await p.keyboard.type(", [["); await W(p, 300);
  check("[[ opens the fields, each with its value here", /Exposure Time \(secs\)\s*1\.25/.test((await p.locator(".menu:visible").textContent()).replace(/\s+/g, " ")), (await p.locator(".menu:visible").textContent().catch(() => "no menu")).slice(0, 200));
  await p.locator(".menu:visible [role^=menuitem]", { hasText: "Exposure Time" }).click(); await W(p, 400);
  check("the title has two fields, and reads as it will", (await p.locator("#lpb_title .lpc").allTextContents()).join() === "group,exposure time" && await p.locator("#lpLs").textContent() === "NV 1, 1.25 s", await p.locator("#lpLs").textContent());
  await p.locator('[data-lpf="0:n"]').fill("exposure"); await p.locator('[data-lpf="0:d"]').fill("2"); await W(p, 400); check("the field renamed and given two decimals", (await p.locator("#lpb_title .lpc").allTextContents()).join() === "group,exposure" && await p.locator("#lpLs").textContent() === "NV 1, 1.25 s");
  await p.locator("#lpb_y").click(); await p.keyboard.press("Control+a"); await p.keyboard.type("Counts"); await W(p, 500); check("the preview shows it", /Counts/.test(await p.locator("#lpPv").textContent()) && /NV 1/.test(await p.locator("#lpPv").textContent()), (await p.locator("#lpPv").textContent()).slice(0, 100));
  await (await reveal(p.locator("#lpk_x"))).selectOption("ask"); await W(p, 200); check("the range is asked at each run", /630 to 800, 1 asked each time/.test(await p.locator("#lpRs").textContent()), await p.locator("#lpRs").textContent());
  await (await reveal(p.locator("#lpMake"))).selectOption("both"); await p.locator("#lpDpi").selectOption("150"); await W(p, 300); check("a title for the figure of all, asked for once there is one", await p.locator("#lpb_all").isVisible()); 
  await p.click("#formOk"); await W(p, 500);
  check("the project is as it was", await read(p, () => JSON.stringify([P().cols.length, P().graphs, projName(P())])) === before);
  const q = await opened(ctx, () => p.locator("#toast button:visible", { hasText: "Open it" }).click());

  check("the loop's page: its name, what to drop, nothing to make yet", await q.locator("#lpName").textContent() === "NV" && /signal Nr\* · background Nr\*_BG/.test(await q.locator("#lpDrop").textContent()) && await q.isDisabled("#lpGo"), await q.locator("#lpDrop").textContent());
  const all = [nr(1), nr(1, true), nr(2), nr(2, true), nr(3), nr(3, true, "dunkel Nr3.asc"), nr(4), ["notes.md", "hello"]];
  await dropFiles(q, q.locator("#lpDrop"), all); await settled(q);
  let T = await table(q); check("four groups, in order; two with something missing, said", J(T.map(r => r.g)) === J(["1", "2", "3", "4"]) && !T[0].rest.at(-1) && !T[1].rest.at(-1) && /no background \(Nr3_BG\)/.test(T[2].rest.at(-1)) && /no background \(Nr4_BG\)/.test(T[3].rest.at(-1)), J(T));
  check("each one's own exposure out of its header", J(T.map(r => r.rest[0])) === J(["1.25 s", "1.50 s", "1.75 s", "2.00 s"]), J(T.map(r => r.rest)));
  check("the files that match nothing, named", (await q.locator(".lpspare .nm").allTextContents()).join() === "dunkel Nr3.asc,notes.md"); check("two figures, and the one of both", /^Make 3 figures$/.test(await q.locator("#lpGo").textContent()), await q.locator("#lpGo").textContent());
  await q.locator(".lptab tbody tr").nth(2).locator("select").nth(1).selectOption({ label: "dunkel Nr3.asc" }); await settled(q);
  T = await table(q); check("the odd one put in its place from the group's list: three groups", J(T.map(r => r.g)) === J(["1", "2", "3", "4"]) && !T[2].rest.at(-1) && T[2].f[1] === "dunkel Nr3.asc" && (await q.locator(".lpspare .nm").allTextContents()).join() === "notes.md" && /Make 4 figures/.test(await q.locator("#lpGo").textContent()), J(T));
  const t = await titles(q); check("each figure with its own title; the one of all with the loop's", J(t.map(z => z[1])) === J(["NV 1, 1.25 s", "NV 2, 1.50 s", "NV 3, 1.75 s", "NV"]), J(t));
  const f0 = await q.locator(".lpfig svg").first().innerHTML(); await q.locator("#lpAsk input").first().fill("650"); await settled(q); const f1 = await q.locator(".lpfig svg").first().innerHTML(); check("the range asked, changed: the figures drawn again", f0 !== f1 && !/>640</.test(f1) && />700</.test(f1));
  await q.locator("#lpAsk input").first().fill("6x"); await W(q, 300); check("a number that is none is marked, and the figures stay", await q.locator("#lpAsk input.bad").count() === 1 && await q.locator(".lpfig svg").count() === 4); await q.locator("#lpAsk input").first().fill("650"); await settled(q);
  await q.screenshot({ path: process.env.SHOT ? process.env.SHOT + "/loop-page.png" : undefined }).catch(() => {});

  const z = await save(q, () => q.click("#lpGo")); await W(q, 300); const Z = unzip(readFileSync(z.path)), names = Object.keys(Z).sort();
  check("a .zip: a PNG for each group by its name, the one of all, the run", names.length === 5 && ["NV, all.png", "Nr1.png", "Nr2.png", "Nr3.png"].every(n => names.includes(n)) && /^NV .*\.kurverun$/.test(names.find(n => /kurverun/.test(n))), names.join()); check("…said, with what was left out", /4 figures in the \.zip; 1 group left out/.test(await q.locator("#lpSay").textContent()), await q.locator("#lpSay").textContent());
  const png = Z["Nr2.png"]; check("a PNG at the size and resolution asked (85 × 60 mm at 150 dpi)", png.readUInt32BE(16) === 502 && Math.abs(png.readUInt32BE(20) - 354.3) < 1, [png.readUInt32BE(16), png.readUInt32BE(20)].join()); check("…saying what it was made from", png.includes("Nr2.asc sha256:" + sha(Buffer.from(nr(2)[1]))) && png.includes("Nr2_BG.asc sha256:"));
  const runName = names.find(n => /kurverun/.test(n)), run = JSON.parse(Z[runName].toString("utf8")); check("the run file: what was asked, which file went where, their check codes, who was left out", run.asked.x[0] === 650 && run.asked.x[1] === 800 && run.groups[2].files.background === "dunkel Nr3.asc" && run.files.find(f => f.name === "Nr1.asc").sha256 === sha(Buffer.from(nr(1)[1])) && /no background/.test(run.groups[3].left_out[0]), J([run.asked, run.groups]).slice(0, 400));

  // One sample opened as a project.
  const k = await opened(ctx, () => q.locator(".lpfig").nth(1).locator("[data-lpopen]").click(), "#xplTree .xr"); await k.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj && S.geo); await W(k, 900);
  check("a group opened in Kurve: its columns, its step, its graph", await read(k, () => projName(P())) === "NV, 2" && await read(k, () => P().graphs.length === 1 && P().cols.length === 4 && colById(P().graphs[0].cols[0]).pipe.length === 1 && Math.abs(S.geo.v.x0 - 650) < 1e-9 && !projCheck().length), J(await read(k, () => [projName(P()), P().cols.length, S.geo.v]))); await k.close();
  check("the first project is still the one on its desk, the new one beside it", await read(p, () => projName(P())) === JSON.parse(before)[2] && await read(p, () => S.projects.length) === 2, await read(p, () => S.projects.length));

  // The run again, from its file: the same figures.
  await menu(p, "file", "Loops", "Open loop file"); const r = await opened(ctx, () => p.setInputFiles("#loopFileIn", { name: runName, mimeType: "application/json", buffer: Z[runName] })); check("the run's page says which files it wants and what was asked then", /Choose the same files/.test(await r.locator("#loopPage").textContent()) && await r.locator("#lpAsk input").first().inputValue() === "650", (await r.locator("#loopPage").textContent()).slice(0, 200));
  await files(r, all); const T2 = await table(r); check("each file goes where it went", T2[2].f[1] === "dunkel Nr3.asc" && !T2[2].rest.at(-1), J(T2)); const z2 = await save(r, () => r.click("#lpGo")), Z2 = unzip(readFileSync(z2.path)); check("the same figures, to the byte", ["Nr1.png", "Nr2.png", "Nr3.png", "NV, all.png"].every(n => Z2[n] && sha(Z2[n]) === sha(Z[n])), Object.keys(Z2).join());
  await r.click("#lpClear"); await settled(r); await files(r, [[nr(1)[0], nr(1)[1].replace("1.25", "9.99")], nr(1, true)]); check("a file changed since is said", /Nr1\.asc is not one the figures were made from/.test(await r.locator("#lpTab").textContent()) && /Nr2\.asc is missing/.test(await r.locator("#lpTab").textContent()), (await r.locator("#lpTab").textContent()).slice(0, 300)); await r.close();

  // Renamed, sent, deleted, opened from the file.
  const more = async (w) => { await q.click("#lpMore"); await W(q, 250); await q.locator(".menu:visible [role^=menuitem]", { hasText: w }).click(); await W(q, 400); };
  await more("Rename"); await q.fill("#lpR", "NV spectra"); await q.click("#formOk"); await W(q, 500); check("renamed, on its page and in the menu", await q.locator("#lpName").textContent() === "NV spectra"); const sent = await save(q, () => more("Save file")); check("sent as a file of its name", sent.name === "NV spectra.kurveloop", sent.name);
  await p.click('.titlebar .mb[data-menu="file"]'); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Loops" }).hover(); await W(p, 400); check("…in File › Loops", /NV spectra/.test(await p.locator(".menu:visible").last().textContent())); await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await more("Delete"); await q.click("#dlgOk"); await W(q, 400); await q.close(); await p.click('.titlebar .mb[data-menu="file"]'); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Loops" }).hover(); await W(p, 400); check("deleted: gone from the menu", !/NV spectra/.test(await p.locator(".menu:visible").last().textContent())); await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  const q2 = await opened(ctx, () => dropFiles(p, p.locator("#xpl"), [[sent.name, readFileSync(sent.path, "utf8")]])); check("the file dropped on Kurve opens the loop", await q2.locator("#lpName").textContent() === "NV spectra"); await q2.reload(); await q2.waitForSelector("#lpDrop"); await files(q2, [nr(2), nr(2, true)]); check("…and it runs, after a reload too", /^Make 1 figure$/.test(await q2.locator("#lpGo").textContent()), await q2.locator("#lpGo").textContent());
  for (const w of [1024, 390]) { await q2.setViewportSize({ width: w, height: 800 }); await W(q2, 400); const fit = await q2.locator(".lphead, .lpdrop, .lpfoot, .lpfig, #lpAsk").evaluateAll(es => es.every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= 0 && r.right <= innerWidth + 1); })); check(`${w} px: nothing past the screen`, fit); await q2.screenshot({ path: process.env.SHOT ? `${process.env.SHOT}/loop-${w}.png` : undefined }).catch(() => {}); } await q2.close();
  check("nothing of all this in the project", await read(p, () => JSON.stringify([P().cols.length, P().graphs, projName(P())])) === before);
}, { timeout: 170000 });

await page("A loop written by someone else, wrong", async (p, ctx) => {
  await quiet(p); const bad = { kind: "kurve-loop", version: 1, name: "X", files: [{ as: "signal", named: "*" }], columns: [{ name: "signal", file: "signl", column: "B", steps: [{ step: "smoth" }, { step: "smooth", settings: { window: 8 } }] }], figure: { curves: ["signal"], title: ["a ", { field: "expo" }], x: { range: [800, 630] } }, export: { format: "gif" } };
  await dropFiles(p, p.locator("#xpl"), [["x.kurveloop", J(bad)]]); await W(p, 500); const said = await p.locator("#formBody").textContent();
  check("every mistake at once, where it is and what could stand there", [/there is no kind of file "signl"; they are signal/, /there is no step "smoth"; did you mean “smooth”/, /it is 8; it is an odd number/, /there is no field "expo"/, /it runs backwards, from 800 to 630/, /export, format: it is "gif"; it can be png/].every(r => r.test(said)), said.slice(0, 600)); await p.click("#formCancel"); await W(p, 300);
  await dropFiles(p, p.locator("#xpl"), [["y.kurveloop", "{ \"kind\": \"kurve-loop\", "]]); await W(p, 500); check("one that is not JSON", /it is not JSON/.test(await p.locator("#formBody").textContent())); await p.click("#formCancel"); await W(p, 300);
  // A project with nothing a loop could be made from.
  await p.click('.titlebar .mb[data-menu="file"]'); await W(p, 250); await p.locator(".menu:visible [role^=menuitem]", { hasText: "Loops" }).hover(); await W(p, 400); check("no graph: Save as loop… waits", await p.locator(".menu:visible").last().locator("[role^=menuitem]", { hasText: "Save as loop" }).getAttribute("aria-disabled") === "true" || await p.locator(".menu:visible").last().locator("[role^=menuitem]", { hasText: "Save as loop" }).isDisabled()); await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
});
check("no errors on any loop's page", !errs.length, errs.slice(0, 3).join(" | "));
await done();
