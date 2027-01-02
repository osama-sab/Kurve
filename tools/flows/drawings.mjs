/* Drawings on images as in Word, Paint and Photoshop (FIJI_SPEC F.10), the user's requests of 28.12: "I currently want to draw something on the
   image stack to compare both of them, I also want to export these images separately with the drawings", and "photoshop, paint, word and every
   other software has better implementation for drawing diagrams". Two of qudi's scans of one place in a stack. Draw: its bar in place of the
   measuring tools, the image where it was. A shape chosen and dragged is there, chosen, with its handles; words typed in it; its colours,
   fill, line and text from the bar; clicked again, moved, sized, turned, nudged, copied, several at once, lined up, grouped, brought to
   the front; text over several lines, broken at a width, turned; pen, highlighter, polygon, a bubble's tip; one slice or every one. Every
   slice saved as a picture, each opened and its pixels looked at. A folder; the stack taken apart and together; what F.9 had drawn
   and the older texts opened; a drawing measured; 1024 and 390 px.
   Usage: node tools/flows/drawings.mjs [kurve.html] (ONLY="words" runs the pages so named) */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inflateSync, inflateRawSync } from "node:zlib";
import { start, read, W, pickFiles, openProjectFile, here, mxMb, FIX } from "./lib.mjs";

const NV = readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8");
const half = t => t.split("\n").map(l => /^[0-9]/.test(l) ? l.split("\t").map(v => { const x = +v; return Number.isFinite(x) ? Math.round(1200 + (x - 1200) * 0.5).toExponential(6) : v; }).join("\t") : l).join("\n");
const movedBy = (t, um) => t.replace(/^(#X image (?:min|max) \(m\): )(.*)$/gm, (_, a, v) => a + (+v + um * 1e-6).toExponential(16));
const A = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", NV], B = ["20261120-1505-31_confocal_xy_image_Dev1Ctr0.dat", half(NV)];
const { check, page, done, ready } = await start();
const J = JSON.stringify;

// A PNG as pixels: 8 bits a channel, as a canvas writes it.
function png(buf) { let o = 8, w = 0, h = 0, type = 0; const parts = [];
  while (o < buf.length) { const n = buf.readUInt32BE(o), k = buf.toString("latin1", o + 4, o + 8); if (k === "IHDR") { w = buf.readUInt32BE(o + 8); h = buf.readUInt32BE(o + 12); type = buf[o + 17]; } if (k === "IDAT") parts.push(buf.subarray(o + 8, o + 8 + n)); o += 12 + n; }
  const c = type === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(parts)), L = w * c, px = Buffer.alloc(L * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (L + 1)]; for (let x = 0; x < L; x++) { const a = x >= c ? px[y * L + x - c] : 0, b = y ? px[(y - 1) * L + x] : 0, d = x >= c && y ? px[(y - 1) * L + x - c] : 0, p = a + b - d, pa = Math.abs(p - a), pb = Math.abs(p - b), pd = Math.abs(p - d);
    px[y * L + x] = raw[y * (L + 1) + 1 + x] + (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pd ? a : pb <= pd ? b : d) & 255; } }
  return { w, h, at: (x, y) => [...px.subarray((y * w + x) * c, (y * w + x) * c + 3)], count: f => { let n = 0; for (let i = 0; i < w * h; i++) if (f(px[i * c], px[i * c + 1], px[i * c + 2])) n++; return n; } }; }
// A .zip's files, by its central directory.
function unzip(buf) { let e = buf.length - 22; while (buf.readUInt32LE(e) !== 0x06054b50) e--; let o = buf.readUInt32LE(e + 16); const out = [];
  for (let i = 0; i < buf.readUInt16LE(e + 10); i++) { const m = buf.readUInt16LE(o + 10), n = buf.readUInt32LE(o + 20), a = buf.readUInt16LE(o + 28), b = buf.readUInt16LE(o + 30), c = buf.readUInt16LE(o + 32), l = buf.readUInt32LE(o + 42), name = buf.toString("utf8", o + 46, o + 46 + a), s = l + 30 + buf.readUInt16LE(l + 26) + buf.readUInt16LE(l + 28), d = buf.subarray(s, s + n); out.push([name, m ? inflateRawSync(d) : d]); o += 46 + a + b + c; }
  return out; }
const isRed = (r, g, b) => r > 200 && g < 60 && b < 60, isYellow = (r, g, b) => r > 200 && g > 200 && b < 90, isGreen = (r, g, b) => g > 200 && r < 90 && b < 90;
const near = (im, x, y, f, k = 3) => { for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) { const u = x + i, v = y + j; if (u >= 0 && v >= 0 && u < im.w && v < im.h && f(...im.at(u, v))) return true; } return false; };

const ex = s => new RegExp("^\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const item = (p, words) => p.locator(".menu:visible [role^=menuitem]").filter({ has: p.locator(".mlab", { hasText: ex(words) }) }).last();
async function cmd(p, k, ...path) { await p.locator(mxMb(k)).click(); await W(p, 250); for (const w of path.slice(0, -1)) { await item(p, w).hover(); await W(p, 350); } await item(p, path[path.length - 1]).click(); await W(p, 700); }
const img = p => p.locator(".mximg:visible").first();
// A point of the image shown: i cells from the left, j from the top.
const at = (p, i, j) => read(p, ([i, j]) => { const e = [...document.querySelectorAll(".mximg")].find(x => x.offsetParent), g = e._g, b = e.getBoundingClientRect(); return [b.left + g.tx + i * g.mx, b.top + g.ty + j * g.my]; }, [i, j]);
async function drag(p, i0, j0, i1, j1) { const a = await at(p, i0, j0), c = await at(p, i1, j1); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, { steps: 3 }); await p.mouse.move(...c, { steps: 4 }); await p.mouse.up(); await W(p, 350); }
const tool = async (p, k) => { await p.locator(`[data-mxt="${k}"]`).first().click(); await W(p, 200); };
const books = p => read(p, () => matBooks().map(b => ({ id: b.id, name: b.name, rois: b.rois || [], draw: b.draw || [], sheets: b.sheets.map(s => ({ id: s.id, name: s.name, x: s.x })) })));
const drawn = async (p, k = 0) => (await books(p))[k].draw;
const pick = async (p, k, o) => { await p.locator(`[data-dwt="${k}"]:visible`).first().click(o); await W(p, 150); };      // a tool of the bar
const shape = async (p, k) => { await p.click('[data-dwp="shapes"]'); await W(p, 150); await p.click(`.dwpop [data-v="${k}"]`); await W(p, 150); };
const set = async (p, k, sel) => { await p.click(`[data-dwp="${k}"]`); await W(p, 150); await p.click(`.dwpop ${sel}`); await W(p, 200); };
const start1 = async p => { await p.click("#drawBtn"); await W(p, 300); };
const click = async (p, i, j, o) => { await p.mouse.click(...await at(p, i, j), o); await W(p, 250); };
const cells = 8 / 63;      // a cell in µm; column i's left edge is at 12 + (i - 0.5) cells, the top edge at 5 + half a cell
const X = i => 12 + (i - 0.5) * cells, Y = j => 5 - (j - 0.5) * cells, near2 = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const box4 = o => [o.x0, o.y0, o.x1, o.y1].map(v => +v.toFixed(3));
// The colour drawn on the screen at a point of the image (the canvas's own pixels).
const seen = (p, i, j) => read(p, ([i, j]) => { const e = [...document.querySelectorAll(".mximg")].find(x => x.offsetParent), g = e._g, c = e.querySelector("canvas").getContext("2d"), x = Math.round((g.tx + i * g.mx) * g.dpr), y = Math.round((g.ty + j * g.my) * g.dpr), d = c.getImageData(x - 3, y - 3, 7, 7).data, o = []; for (let k = 0; k < d.length; k += 4) o.push([d[k], d[k + 1], d[k + 2]]); return o; }, [i, j]);
const shows = async (p, i, j, f) => (await seen(p, i, j)).some(q => f(...q));
const slice = p => p.locator(".mxzlab:visible").innerText();
async function stack(p, files = [A, B]) { await pickFiles(p, files); await W(p, 1300); await cmd(p, "image", "Stacks", "Images to stack…"); await p.click("#formOk"); await W(p, 1000); }
async function save(p, act) { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), act()]); return [d.suggestedFilename(), readFileSync(await d.path())]; }
const undo = async p => { await img(p).press("Control+z"); await W(p, 400); };

await page("A diagram drawn on both scans", async p => {
  await stack(p);
  const g0 = await read(p, () => { const g = [...document.querySelectorAll(".mximg")].find(e => e.offsetParent), b = g.getBoundingClientRect(); return [b.top, g._g.tx, g._g.ty, g._g.mx].join(); }); await start1(p);
  const bar = await read(p, () => ({ dw: !!document.querySelector("#drawBar").offsetParent, mx: !!document.querySelector("#mxTools").offsetParent, tools: [...document.querySelectorAll("#drawBar [data-dwt]")].filter(e => e.offsetParent).length }));
  check("Draw puts its bar where the measuring tools were", bar.dw && !bar.mx && bar.tools === 9, J(bar));
  check("and the image stays where it was", await read(p, () => { const g = [...document.querySelectorAll(".mximg")].find(e => e.offsetParent), b = g.getBoundingClientRect(); return [b.top, g._g.tx, g._g.ty, g._g.mx].join(); }) === g0);
  await pick(p, "ellipse"); await drag(p, 8, 19, 14, 25); let D = await drawn(p); const e0 = D[0];
  check("an ellipse chosen and dragged is drawn, with nothing more to press", D.length === 1 && e0.k === "ellipse" && e0.c === "#ff0000" && !e0.f && near2(e0.x0, X(8)) && near2(e0.y0, Y(19)) && near2(e0.x1, X(14)) && near2(e0.y1, Y(25)), J(e0));
  check("it is seen where it was dragged", await shows(p, 8.88, 19.88, isRed) && await shows(p, 13.12, 24.12, isRed) && !await shows(p, 20, 25, isRed));
  check("the tool gives way to Select, and it stays chosen", await p.locator('[data-dwt="sel"]').getAttribute("aria-checked") === "true" && /^Ellipse · /.test(await p.locator(".mxsel:visible").innerText()), await p.locator(".mxsel:visible").innerText());
  await p.keyboard.type("NV 1"); await p.keyboard.press("Escape"); await W(p, 300); check("typing writes in it", (await drawn(p))[0].t === "NV 1", J(await drawn(p)));
  await img(p).press("Escape"); await img(p).press("."); await W(p, 300); check("the other slice has it at the same place", (await slice(p)) === "Dev1Ctr0_1" && await shows(p, 11, 19, isRed) && await shows(p, 11, 25, isRed), await slice(p)); await img(p).press(","); await W(p, 200);

  await pick(p, "arrow"); await drag(p, 52, 28, 45, 37); await set(p, "c", '[data-c="#ffff00"]'); D = await drawn(p);
  check("an arrow points where it was let go, and Outline colours it", D[1].k === "line" && D[1].h === 1 && D[1].c === "#ffff00" && near2(D[1].x1, X(45)) && near2(D[1].y1, Y(37)) && await shows(p, 45.5, 36.4, isYellow), J(D[1]));
  await pick(p, "rect"); await drag(p, 20, 28, 33, 36); D = await drawn(p); check("the next one takes the colour used last", D[2].c === "#ffff00", J(D[2]));
  await set(p, "f", '[data-c="#00ff00"]'); await set(p, "f", '[data-fo="0.5"]'); await set(p, "l", '[data-w="6"]'); await set(p, "l", '[data-d="dash"]'); D = await drawn(p);
  check("Fill, its opacity, the line's width and dashes", D[2].f === "#00ff00" && D[2].fo === 0.5 && D[2].w === 6 && D[2].d === "dash", J(D[2]));
  await p.keyboard.type("a pair"); await p.keyboard.press("Enter"); await p.keyboard.type("0.5 µm"); await p.keyboard.press("Escape"); await W(p, 200); check("two lines typed in the rectangle", (await drawn(p))[2].t === "a pair\n0.5 µm", J((await drawn(p))[2]));

  // chosen again, moved, sized, turned, nudged
  await click(p, 11, 22); check("a click inside a ring chooses it, though it has no fill", /^Ellipse/.test(await p.locator(".mxsel:visible").innerText()));
  await drag(p, 11, 22, 15, 26); D = await drawn(p); check("dragged, it moves as far", near2(D[0].x0 - e0.x0, 4 * cells) && near2(D[0].y0 - e0.y0, -4 * cells) && near2(D[0].x1 - D[0].x0, e0.x1 - e0.x0), J([box4(e0), box4(D[0])])); await undo(p); D = await drawn(p); check("one undo puts it back", J(box4(D[0])) === J(box4(e0)), J(D[0]));
  await drag(p, 14, 25, 17, 28); D = await drawn(p); check("its corner sizes it, the corner across staying", near2(D[0].x1, X(17)) && near2(D[0].y1, Y(28)) && near2(D[0].x0, e0.x0) && near2(D[0].y0, e0.y0), J(box4(D[0])));
  await p.keyboard.down("Shift"); await drag(p, 17, 28, 20, 29); await p.keyboard.up("Shift"); D = await drawn(p); check("with Shift it keeps its shape", near2(Math.abs((D[0].x1 - D[0].x0) / (D[0].y1 - D[0].y0)), 1, 0.01) && near2(D[0].x1, X(20), 0.05), J(box4(D[0]))); await undo(p); await undo(p);
  { const h = await at(p, 11, 25); await p.mouse.move(h[0], h[1] + 24); await p.mouse.down(); const c = await at(p, 11, 22); await p.mouse.move(c[0] - 40, c[1] + 40, { steps: 5 }); await p.mouse.up(); await W(p, 300); } D = await drawn(p); check("the round arrow turns it", near2(D[0].a, 45, 2), J(D[0])); await undo(p);
  for (let i = 0; i < 3; i++) await img(p).press("ArrowRight"); await W(p, 200); const m = (await drawn(p))[0]; check("the arrow keys nudge it", m.x0 > e0.x0 && m.x0 - e0.x0 < cells && near2(m.y0, e0.y0, 1e-9), J([e0.x0, m.x0])); await undo(p); check("three presses are one undo step", J(box4((await drawn(p))[0])) === J(box4(e0)));

  // copies
  await img(p).press("Control+d"); await W(p, 200); D = await drawn(p); check("Ctrl+D makes another beside it", D.length === 4 && D[3].k === "ellipse" && D[3].id !== D[0].id && D[3].t === "NV 1" && D[3].x0 > e0.x0, J(D[3]));
  await img(p).press("Delete"); await W(p, 200); check("Delete takes it off", (await drawn(p)).length === 3); await undo(p); check("and Undo brings it back", (await drawn(p)).length === 4); await undo(p);
  await click(p, 11, 22); await img(p).press("Control+c"); await img(p).press("."); await W(p, 200); await img(p).press("Control+v"); await W(p, 200); check("copied and pasted on the other slice", (await drawn(p)).length === 4); await img(p).press("Control+x"); await W(p, 200); check("and cut", (await drawn(p)).length === 3); await img(p).press(","); await W(p, 200);
  { const a = await at(p, 11, 19), b = await at(p, 11, 45); await p.mouse.move(...a); await p.keyboard.down("Alt"); await p.mouse.down(); await p.mouse.move(...b, { steps: 6 }); await p.mouse.up(); await p.keyboard.up("Alt"); await W(p, 300); } D = await drawn(p); check("Alt and a drag leave a copy", D.length === 4 && near2(D[3].y0, Y(45), 0.1) && J(box4(D[0])) === J(box4(e0)), J(D.map(box4)));
}, { timeout: 120000 });

await page("Several at once, their order, and lined up", async p => {
  await stack(p); await start1(p); for (const [a, b, c, d] of [[5, 5, 12, 10], [20, 8, 26, 16], [40, 11, 50, 15]]) { await pick(p, "rect"); await drag(p, a, b, c, d); }
  await img(p).press("Escape"); await drag(p, 2, 2, 55, 25); check("a box pulled round them chooses the three", /^3 drawings/.test(await p.locator(".mxsel:visible").innerText()), await p.locator(".mxsel:visible").innerText());
  const arr = async (...w) => { await p.click('[data-dwp="ar"]'); await W(p, 200); for (const q of w.slice(0, -1)) { await item(p, q).hover(); await W(p, 350); } await item(p, w[w.length - 1]).click(); await W(p, 300); };
  const D0 = await drawn(p); await arr("Align", "Top"); let D = await drawn(p); check("Align › Top puts them on one line", D.every(o => near2(o.y0, D0[0].y0, 1e-9)) && D.every((o, i) => near2(o.x0, D0[i].x0, 1e-9)), J(D.map(box4)));
  await arr("Distribute", "Horizontally"); D = await drawn(p); check("Distribute leaves the same room between them", near2(D[1].x0 - D[0].x1, D[2].x0 - D[1].x1, 1e-9), J(D.map(box4)));
  await arr("Group"); await img(p).press("Escape"); await click(p, 5, 7); check("a group is chosen by one of it", /^3 drawings/.test(await p.locator(".mxsel:visible").innerText())); const B = await drawn(p); await drag(p, 5, 7, 8, 12); D = await drawn(p); check("and moves as one", D.every((o, i) => near2(o.x0 - B[i].x0, 3 * cells, 0.06) && near2(o.x0 - B[i].x0, D[0].x0 - B[0].x0, 1e-9)), J(D.map(box4)));
  await arr("Ungroup"); await img(p).press("Escape"); await p.mouse.click(...await at(p, 8, 12)); await W(p, 200); check("ungrouped, one alone", /^Rectangle/.test(await p.locator(".mxsel:visible").innerText()), await p.locator(".mxsel:visible").innerText());
  await p.keyboard.down("Shift"); D = await drawn(p); const c1 = (D[1].x0 + D[1].x1) / 2; await p.mouse.click(...await at(p, (c1 - 12) / cells + 0.5, (5 - D[1].y0) / cells + 0.5)); await p.keyboard.up("Shift"); await W(p, 200); check("Shift+click adds another", /^2 drawings/.test(await p.locator(".mxsel:visible").innerText()), await p.locator(".mxsel:visible").innerText());
  await img(p).press("Control+a"); await img(p).press("Delete"); await W(p, 200); check("Ctrl+A and Delete clear them", (await drawn(p)).length === 0);
  // order
  await pick(p, "rect"); await drag(p, 10, 30, 30, 50); await set(p, "f", '[data-c="#ff0000"]'); await pick(p, "ellipse"); await drag(p, 20, 35, 40, 55); await set(p, "f", '[data-c="#00ff00"]'); check("what is drawn later lies in front", await shows(p, 27, 45, isGreen) && !await shows(p, 27, 45, isRed));
  await img(p).press("Control+BracketLeft"); await W(p, 200); check("Ctrl+[ sends it backward", await shows(p, 27, 45, isRed) && !await shows(p, 27, 45, isGreen), J((await drawn(p)).map(o => o.k)));
  await arr("Bring to front"); check("Bring to front", await shows(p, 27, 45, isGreen)); await arr("Turn right 90°"); D = await drawn(p); check("Turn right 90°", D[1].a === 90, J(D[1]));
  // guides
  await img(p).press("Escape"); await pick(p, "rect"); await drag(p, 44, 5, 50, 9); await drag(p, 45.5, 5, 11.8, 5.2); D = await drawn(p); check("moved near another's edge, it snaps to it", near2(D[2].x0, D[0].x0, 1e-9), J([box4(D[0]), box4(D[2])]));
}, { timeout: 120000 });

await page("Text, pen, highlighter, polygon and a speech bubble", async p => {
  await stack(p); await start1(p);
  await pick(p, "rect"); await drag(p, 40, 5, 48, 9); await set(p, "f", '[data-c="#ffffff"]'); await pick(p, "ellipse"); await drag(p, 50, 5, 58, 9); await pick(p, "rect"); await drag(p, 40, 12, 48, 16); let F = await drawn(p); check("after a box filled white the next ring hides nothing, the next box is filled again", F[0].f === "#ffffff" && !F[1].f && F[1].c === "#ff0000" && F[2].f === "#ffffff", J(F.map(o => [o.k, o.f]))); await img(p).press("Control+a"); await img(p).press("Delete"); await W(p, 200);
  await pick(p, "text"); await click(p, 6, 50); check("a click with Text puts a field there", await p.locator(".dwtx").isVisible()); await p.keyboard.type("sample 4"); await p.keyboard.press("Enter"); await p.keyboard.type("532 nm"); await p.keyboard.press("Escape"); await W(p, 300); let D = await drawn(p);
  check("Enter begins a line, Esc ends", D.length === 1 && D[0].k === "text" && D[0].t === "sample 4\n532 nm" && !await p.locator(".dwtx").count(), J(D)); const isWhite = (r, g, b) => r > 225 && g > 225 && b > 225; check("it is seen, white on the scan's dark", await shows(p, 7.2, 50, isWhite) || await shows(p, 6.6, 49.8, isWhite) || await shows(p, 8, 50, isWhite));
  await p.click('[data-dwp="t"]'); await W(p, 200); await p.fill('.dwpop [data-num="s"]', "0"); await p.press('.dwpop [data-num="s"]', "Tab"); check("a size of 0 is not taken", (await drawn(p))[0].s === 22 && await p.locator('.dwpop [data-num="s"]').evaluate === undefined || (await drawn(p))[0].s === 22); await p.click(".dwpop [data-k=b]"); await p.click('.dwpop [data-c="#00ffff"]'); await W(p, 200); await set(p, "t", '[data-s="36"]'); D = await drawn(p);
  check("Text sets its size, weight and colour", D[0].s === 36 && D[0].b === 1 && D[0].tc === "#00ffff", J(D[0]));
  await p.mouse.dblclick(...await at(p, 9, 50)); await W(p, 200); check("a double-click opens its words", await p.locator(".dwtx").inputValue() === "sample 4\n532 nm"); await p.keyboard.type("NV 7"); await click(p, 50, 60); D = await drawn(p); check("typed over, and a click elsewhere keeps it", D.length === 1 && D[0].t === "NV 7", J(D));
  await pick(p, "text"); await drag(p, 30, 40, 45, 46); await p.keyboard.type("one long line that has to be broken"); await p.keyboard.press("Escape"); await W(p, 200); D = await drawn(p); check("dragged, the field is that wide and its lines break", near2(D[1].x1 - D[1].x0, 15 * cells, 0.06), J(D[1]));
  const f = await read(p, () => [...document.querySelectorAll(".mxsel")].find(e => e.offsetParent).textContent); check("so it is several lines high", +f.split("×")[1].replace(/[^0-9.]/g, "") > 1.2, f);
  await pick(p, "text"); await click(p, 50, 30); await p.keyboard.press("Escape"); await W(p, 200); check("nothing typed leaves nothing", (await drawn(p)).length === 2);
  await pick(p, "text"); await click(p, 50, 30); await p.keyboard.type("moving on"); await img(p).press("Escape").catch(() => {}); await W(p, 200);
  // by hand
  await pick(p, "pen"); { const a = await at(p, 5, 5); await p.mouse.move(...a); await p.mouse.down(); for (let i = 1; i <= 40; i++) await p.mouse.move(a[0] + i * 4, a[1] + 30 * Math.sin(i / 5)); await p.mouse.up(); await W(p, 200); } D = await drawn(p); const s = D[D.length - 1]; check("the pen follows the hand, in few points", s.k === "path" && s.sm === 1 && s.pts.length > 8 && s.pts.length < 41, J([s.k, s.pts && s.pts.length]));
  await drag(p, 5, 14, 12, 14); check("and stays for the next stroke", (await drawn(p)).length === D.length + 1); await pick(p, "hi"); const q = await at(p, 11, 22); await drag(p, 6, 22, 16, 22); D = await drawn(p); const h = D[D.length - 1], px = (await seen(p, 11, 22))[24]; check("the highlighter lets the image through", h.hi === 1 && h.w === 22 && px[0] > 60 && px[0] < 255 && px[2] < px[0], J([px, h.w]));
  await img(p).press("Escape"); await shape(p, "poly"); await click(p, 40, 50); await click(p, 50, 50); await click(p, 50, 58); await p.mouse.dblclick(...await at(p, 42, 58)); await W(p, 300); D = await drawn(p); const g = D[D.length - 1]; check("a polygon by its corners", g.k === "path" && g.shut === 1 && g.pts.length === 4, J(g));
  await p.mouse.click(...await at(p, 45, 50), { button: "right" }); await W(p, 200); await item(p, "Edit points").click(); await W(p, 200); await drag(p, 50, 50, 55, 47); D = await drawn(p); check("Edit points moves a corner", near2(D[D.length - 1].pts[1][0], X(55)) && near2(D[D.length - 1].pts[1][1], Y(47)), J(D[D.length - 1].pts)); await img(p).press("Escape"); await img(p).press("Escape");
  await shape(p, "bubble"); await drag(p, 30, 5, 50, 12); let b = (await drawn(p)).slice(-1)[0]; const tip = [(b.tx - 12) / cells + 0.5, (5 - b.ty) / cells + 0.5]; await drag(p, tip[0], tip[1], 40, 20); b = (await drawn(p)).slice(-1)[0]; check("a speech bubble's tip is pulled to what it is about", near2(b.tx, X(40)) && near2(b.ty, Y(20)) && near2(b.x0, X(30)), J(b));
  await p.keyboard.type("dim"); await p.keyboard.press("Control+Enter"); await W(p, 200); check("Ctrl+Enter ends the words too", (await drawn(p)).slice(-1)[0].t === "dim");
  await pick(p, "line"); await drag(p, 10, 58, 30, 58); await drag(p, 20, 58, 20, 53); const l = (await drawn(p)).slice(-1)[0]; check("a line's middle handle bends it", near2(l.bd, -0.5, 0.05), J(l)); await set(p, "l", '[data-h="2"]'); check("Line has its arrowheads", (await drawn(p)).slice(-1)[0].h === 2);
  const n = (await drawn(p)).length; await pick(p, "star", { clickCount: 1 }).catch(() => {}); await img(p).press("Escape"); await pick(p, "rect", { clickCount: 2, delay: 30 }); await click(p, 58, 40); await click(p, 58, 50); D = await drawn(p); check("a tool pressed twice stays; a click alone puts one of a usual size", D.length === n + 2 && near2((D[n].x0 + D[n].x1) / 2, X(58)) && near2(D[n].x1 - D[n].x0, 100 / 720 * 64 * cells, 0.01), J([n, D.length, D[n]]));
}, { timeout: 120000 });

await page("Compared and saved, a picture each", async p => {
  await stack(p); check("with a scan in front, Export is not grey", await p.locator("#exportBtn").isEnabled()); await start1(p);
  await pick(p, "ellipse"); await drag(p, 8, 19, 14, 25); await p.keyboard.type("NV 1"); await p.keyboard.press("Escape"); await pick(p, "arrow"); await drag(p, 50, 30, 44.7, 37.7); await set(p, "c", '[data-c="#ffff00"]');
  await img(p).press("Escape"); await img(p).press("."); await W(p, 200); await p.click('[data-dwp="on"]'); await item(p, "This slice").click(); await pick(p, "rect"); await drag(p, 30, 50, 35, 55); await set(p, "c", '[data-c="#00ff00"]'); let bk = (await books(p))[0];
  check("with This slice, what is drawn is on the slice shown alone", bk.draw.length === 3 && bk.draw[2].on === bk.sheets[1].id && !bk.draw[0].on, J(bk.draw)); await img(p).press("Escape"); await img(p).press(","); await W(p, 300);
  check("the other slice has not got it, and has the others", !await shows(p, 30, 52, isGreen) && await shows(p, 11, 19, isRed) && await shows(p, 45, 37.2, isYellow)); check("the values and their record are as they were", await read(p, () => matBooks()[0].sheets.every(s => s.raw.hist.length === 1)));
  await p.click("#exportBtn"); await W(p, 250); check("Export has the scan's pictures while drawing too", (await p.locator(".menu:visible .mlab").allInnerTexts()).join("|") === "TIFF (.tif)|TIFF of this slice|PNG (.png)…|Image sequence…"); await item(p, "Image sequence…").click(); await W(p, 500);
  check("the dialog says how many files, and that the slices differ in contrast", /^2 files of \d+ × \d+ pixels\. Each slice has its own contrast/.test(await p.locator("#pgMsg").innerText()), await p.locator("#pgMsg").innerText());
  const pv = await read(p, () => { const c = document.querySelector("#pgV"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) r++; const b = c.getBoundingClientRect(), s = document.querySelector("#formModal .sheet").getBoundingClientRect(); return { w: c.width, h: c.height, r, inside: b.width > 200 && b.right <= s.right + 1 && b.bottom <= s.bottom + 1 }; }); check("the preview shows the picture whole, drawings and all", pv.r > 200 && pv.inside, J(pv));
  let [name, buf] = await save(p, () => p.click("#formOk")); let F = unzip(buf).map(([n, b]) => [n, png(b)]);
  check("a .zip with a picture a slice, numbered and named", name === "Stack.zip" && F.map(f => f[0]).join("|") === "Stack_1_Dev1Ctr0.png|Stack_2_Dev1Ctr0_1.png", name + ": " + F.map(f => f[0]).join("|")); check("each as large as the preview said, with its axes", F.every(([, im]) => im.w === pv.w && im.h === pv.h && im.w > 932), J(F.map(([, im]) => [im.w, im.h])));
  check("the ring and the arrow are in both, the green box in the second alone", F.every(([, im]) => im.count(isRed) > 400 && im.count(isYellow) > 200) && F[0][1].count(isGreen) === 0 && F[1][1].count(isGreen) > 200, J(F.map(([, im]) => [im.count(isRed), im.count(isYellow), im.count(isGreen)])));
  await p.click("#exportBtn"); await W(p, 250); await item(p, "Image sequence…").click(); await W(p, 400); await p.uncheck("#pgA"); await p.uncheck("#pgB"); await p.check("#pgC"); await W(p, 200); check("with one contrast for all, no word about it", !/contrast/.test(await p.locator("#pgMsg").innerText()), await p.locator("#pgMsg").innerText());
  [name, buf] = await save(p, () => p.click("#formOk")); F = unzip(buf).map(([n, b]) => png(b)); check("the image alone is 13 pixels a cell", F.every(im => im.w === 832 && im.h === 832), J(F.map(im => [im.w, im.h])));
  check("the ring's four sides are where they were drawn, in both", F.every(im => near(im, 8 * 13, 22 * 13, isRed) && near(im, 14 * 13, 22 * 13, isRed) && near(im, 11 * 13, 19 * 13, isRed) && near(im, 11 * 13, 25 * 13, isRed))); check("the arrow's head is where it was let go", F.every(im => near(im, Math.round(44.9 * 13), Math.round(37.4 * 13), isYellow, 4)));
  const g = F.map(im => Math.max(...[39, 40, 41].flatMap(c => [9, 10, 11].map(r => im.at(c * 13 + 6, r * 13 + 6)[0])))); check("in one contrast the half as bright scan is about half as bright", g[1] < 0.65 * g[0] && g[1] > 0.35 * g[0], g.join(" and "));
  // back to measuring: a selection, a drawing taken up by a click, one made a selection
  await p.click('[data-dwa="done"]'); await W(p, 300); check("Done brings the measuring tools back", await p.locator("#mxTools").isVisible() && !await p.locator("#drawBar").isVisible());
  await tool(p, "oval"); await drag(p, 20.5, 5.5, 26.5, 11.5); await cmd(p, "file", "Save image as", "PNG (.png)…"); check("a selection not drawn yet is offered, ticked", await p.isChecked("#pgS") && /slice \(1\/2\)/.test(await p.locator("#pgI option:checked").innerText()), await p.locator("#formBody").innerText());
  await p.uncheck("#pgA"); await p.uncheck("#pgB"); [name, buf] = await save(p, () => p.click("#formOk")); const one = png(buf); let D = await drawn(p); check("the one picture has it, and so has the stack now", name === "Stack_Dev1Ctr0.png" && near(one, 20 * 13, Math.round(8.5 * 13), isGreen) && D.length === 4 && D[3].k === "ellipse", name + J(D[3])); await undo(p); check("one undo takes it off again", (await drawn(p)).length === 3);
  await tool(p, "rect"); await drag(p, 40.5, 50.5, 50.5, 58.5); await img(p).press("b"); await W(p, 400); D = await drawn(p); check("B makes a selection a drawing on its cells' edges, and opens the tools", D.length === 4 && D[3].k === "rect" && near2(D[3].x0, X(40), 1e-6) && near2(D[3].x1, X(51), 1e-6) && await p.locator("#drawBar").isVisible(), J(D[3])); await undo(p);
  await img(p).press("b"); await W(p, 200); check("B with nothing chosen ends the drawing", await p.locator("#mxTools").isVisible()); await click(p, 11, 19); check("with a measuring tool, a click on what is drawn takes it up", await p.locator("#drawBar").isVisible() && /^Ellipse/.test(await p.locator(".mxsel:visible").innerText()));
  await p.mouse.click(...await at(p, 11, 19), { button: "right" }); await W(p, 200); await item(p, "Make selection").click(); await W(p, 400); await img(p).press("m"); await W(p, 900); const res = await read(p, () => { const a = anaList().find(a => a.kind === "ijrois"); return a && { n: a.p.rois.length, k: a.p.rois[0].kind, err: a.res.err || null }; }); check("made a selection, it is measured", res && res.n === 1 && res.k === "oval" && !res.err, J(res));
  await cmd(p, "image", "Overlay", "Show drawings"); check("Image › Overlay › Show drawings takes them out of sight", !await shows(p, 45, 37.2, isYellow)); await cmd(p, "image", "Overlay", "Show drawings"); check("and brings them back", await shows(p, 45, 37.2, isYellow));
  await W(p, 900); await p.reload(); await ready(p); await W(p, 900); bk = (await books(p))[0]; check("after a reload the drawings are there and seen", bk.draw.length === 3 && bk.draw[0].t === "NV 1" && bk.draw[1].h === 1 && bk.draw[2].on === bk.sheets[1].id && await shows(p, 11, 19, isRed), J(bk.draw));
  await cmd(p, "image", "Overlay", "Remove drawings"); check("Remove drawings takes them all off", (await drawn(p)).length === 0); await undo(p); check("in one undo step", (await drawn(p)).length === 3);
}, { timeout: 150000 });

await page("Drawings and texts made before", async p => {
  await openProjectFile(p, join(FIX, "drawings-f9.kurve")); await W(p, 1200); const bk = (await books(p)).find(b => b.name === "Stack"), D = bk.draw, by = f => D.find(f);
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/draw-old.png` });
  check("the ring with its label, the arrow and the box on one slice", D.length === 5 && by(o => o.k === "ellipse").t === "NV 1" && by(o => o.k === "line").h === 1 && by(o => o.k === "line").c === "#ffff00" && by(o => o.k === "rect").on === bk.sheets[0].id, J(D));
  check("the texts, one on its slice, the other on both, turned and with its background", by(o => o.t === "sample 4").on === bk.sheets[0].id && !by(o => o.t === "turned").on && by(o => o.t === "turned").a === 330 && by(o => o.t === "turned").f === "#ffff00" && by(o => o.t === "turned").tc === "#000000", J(D.filter(o => o.k === "text")));
  check("the selections are kept, the arrow is none", bk.rois.length === 3 && bk.rois.every(r => !r.dr) && !bk.rois.some(r => r.kind === "line"), J(bk.rois)); await img(p).waitFor(); check("they are seen where they were", await shows(p, 11, 19, isRed) && await shows(p, 45.2, 37, isYellow) && await shows(p, 30, 52, isYellow) && await shows(p, 36.5, 6, (r, g, b) => r > 200 && g > 200 && b < 90));
});

await page("The pictures into a folder", async p => {
  await stack(p, [1, 2, 3, 4, 5, 6].map(k => [`20261120-140${k}-31_confocal_xy_image_Dev1Ctr0.dat`, k % 2 ? A[1] : B[1]])); await tool(p, "rect"); await drag(p, 20.5, 20.5, 30.5, 30.5); await p.mouse.click(...await at(p, 25, 25), { button: "right" }); await W(p, 300); await item(p, "Draw selection").click(); await W(p, 400);
  check("the image's right-click draws the selection", (await drawn(p)).length === 1);
  const go = async () => { await cmd(p, "file", "Save image as", "Image sequence…"); await p.click("#formOk"); };
  const t0 = Date.now(); await go(); await p.waitForFunction(() => Object.keys(window.__dir).length === 6, null, { timeout: 20000 }).catch(() => {}); const took = Date.now() - t0;   // until they are there: a busy browser starts on a PNG only after a second
  let D = await read(p, () => Object.entries(window.__dir || {}).map(([k, v]) => [k, v]));
  check("each of six pictures is written into the folder chosen, numbered as the slices", D.length === 6 && D.every(([n, s], i) => n.startsWith(`Stack_${i + 1}_Dev1Ctr0`) && s > 3000), J(D));
  check("four are made at a time, so a busy computer's second is not waited for at each", took < 5500, took + " ms");
  await go(); await p.locator(".modal:visible", { hasText: "Replace" }).waitFor({ timeout: 10000 }).catch(() => {}); check("a file there already is asked about", /Replace 6 files\?/.test(await p.locator(".modal:visible").last().innerText()), await p.locator(".modal:visible").last().innerText());
  await p.locator(".modal:visible").last().locator("button", { hasText: "Cancel" }).click(); await W(p, 300);
}, { setup: async ctx => { await ctx.addInitScript(() => { localStorage.setItem("kurve.pickfsa", "1"); window.__dir = {}; const has = n => n in window.__dir;
  window.showDirectoryPicker = async () => ({ name: "Pictures", kind: "directory", requestPermission: async () => "granted", getFileHandle: async (n, o) => { if (!has(n) && !(o && o.create)) throw new DOMException("no", "NotFoundError"); return { createWritable: async () => ({ write: async b => { window.__dir[n] = b.size; }, close: async () => {} }) }; } }); }); } });

await page("The stack taken apart and put together keeps what is drawn; the same X and Y in two scans that start elsewhere", async p => {
  await stack(p, [A, [B[0], movedBy(B[1], 0.5)]]); await start1(p); await pick(p, "ellipse"); await drag(p, 8, 19, 14, 25); await img(p).press("Escape");
  let bk = (await books(p))[0]; check("the second scan starts half a µm further on", Math.abs((bk.sheets[1].x.a ?? bk.sheets[1].x.v[0]) - (bk.sheets[0].x.a ?? bk.sheets[0].x.v[0]) - 0.5) < 1e-9, J(bk.sheets.map(s => s.x)));
  await img(p).press("."); await W(p, 300); const dx = 0.5 / (8 / 63); check("the oval is at the same X there, so half a µm to the left on the screen", await shows(p, 8 - dx, 22, isRed) && await shows(p, 14 - dx, 22, isRed) && !await shows(p, 14, 22, isRed));
  await pick(p, "rect"); await drag(p, 40, 40, 46, 46); await p.click('[data-dwp="on"]'); await item(p, "This slice").click(); await W(p, 300);
  await cmd(p, "image", "Stacks", "Stack to images"); let L = await books(p);
  check("taken apart, each image has its drawings", L.length === 2 && L[0].draw.length === 1 && L[1].draw.length === 2 && L.every(b => b.draw.every(o => !o.on)), J(L.map(b => b.draw)));
  await cmd(p, "image", "Stacks", "Images to stack…"); await p.click("#formOk"); await W(p, 1000); L = await books(p); bk = L[0];
  check("put together, the one alike on both is on every slice, the other on its own", L.length === 1 && bk.draw.length === 2 && !bk.draw.find(o => o.k === "ellipse").on && bk.draw.find(o => o.k === "rect").on === bk.sheets[1].id, J(bk.draw));
  await img(p).press("."); await W(p, 300); await cmd(p, "image", "Stacks", "Delete slice…"); await p.click("#dlgOk"); await W(p, 800); bk = (await books(p))[0];
  check("a slice deleted takes its own drawing with it", bk.sheets.length === 1 && bk.draw.length === 1 && bk.draw[0].k === "ellipse", J(bk));
});

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) await page(`At ${w} px`, async p => {
  await stack(p); await p.locator("#drawBtn").scrollIntoViewIfNeeded(); await start1(p); const B = await read(p, () => { const b = document.querySelector("#drawBar"), r = b.getBoundingClientRect(), k = [...b.querySelectorAll("button")].filter(e => e.offsetParent).map(e => e.getBoundingClientRect()); return { l: Math.min(...k.map(q => q.left)), r: Math.max(...k.map(q => q.right)), n: k.length, W: innerWidth, rows: new Set(k.map(q => Math.round(q.top / 20))).size, over: b.scrollWidth - b.clientWidth }; });
  check("every button of the bar is on the screen", B.l >= 0 && B.r <= B.W + 0.5 && B.n >= 14, J(B)); if (w > 860) check("in one row", B.rows <= 2 && B.over <= 1, J(B));
  await pick(p, "ellipse"); await img(p).scrollIntoViewIfNeeded(); await drag(p, 8, 19, 20, 31); await p.keyboard.type("NV 1"); await p.keyboard.press("Escape"); await W(p, 200); check("drawn, with its words", (await drawn(p)).length === 1 && (await drawn(p))[0].t === "NV 1", J(await drawn(p)));
  for (const k of ["shapes", "c", "f", "l", "t"]) { await p.locator(`[data-dwp="${k}"]`).scrollIntoViewIfNeeded(); await p.click(`[data-dwp="${k}"]`); await W(p, 150); const r = await p.locator(".dwpop").boundingBox(); check(`the panel ${k} fits the screen`, r && r.x >= 0 && r.x + r.width <= w + 0.5 && r.y >= 0 && r.y + r.height <= h + 0.5, J(r)); if (process.env.SHOT && k === "t") await p.screenshot({ path: `${process.env.SHOT}/draw-${w}-t.png` }); await p.keyboard.press("Escape"); await W(p, 100); }
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/draw-${w}.png` });
  await p.click("#exportBtn"); await W(p, 250); await item(p, "Image sequence…").click(); await W(p, 500); const o = await read(p, () => { const s = document.querySelector("#formModal .sheet"), b = s.getBoundingClientRect(), c = document.querySelector("#pgV").getBoundingClientRect(), k = document.querySelector("#formOk").getBoundingClientRect(); return { l: b.left, r: b.right, cw: c.width, cr: c.right, over: s.scrollWidth - s.clientWidth, ok: k.bottom, W: innerWidth, H: innerHeight }; });
  check("the dialog fits, with its preview and its buttons", o.l >= 0 && o.r <= o.W + 0.5 && o.cr <= o.r && o.cw > 150 && o.over <= 1 && o.ok <= o.H, J(o));
}, { vw: { width: w, height: h } });
await done();
