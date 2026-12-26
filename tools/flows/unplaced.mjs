/* Scans whose image file does not say where they were (QUDI_SPEC, found 26.12 on scans of NV centres somebody published, written by another version of qudi:
   none of their twelve files was recognised). The header gives the scan's size and an offset that is not its place. A person opens the image alone: the scan opens, X and Y from its
   edge, and the message says which file knows the place; undone, the image and its data file are chosen together: the positions are the data file's, and
   even enough for the tools that need an even grid; a reload keeps them.
   Usage: node tools/flows/unplaced.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here } from "./lib.mjs";

const f = n => [n, readFileSync(join(here, "..", "ref", "qudi", n), "utf8")];
const IMG = f("20261118-0930-54_confocal_xy_image_Dev1Ctr0.dat"), DATA = f("20261118-0930-54_confocal_xy_data.dat");
const { check, page, done, ready } = await start();
const mats = p => read(p, () => (P().mats || []).flatMap(b => b.sheets.map(s => ({ book: b.name, name: s.name, nx: s.nx, ny: s.ny, x: s.x, y: s.y, xname: s.xname, xunit: s.xunit, yname: s.yname, z: s.z }))));
const said = p => read(p, () => (document.querySelector("#toastMsg") || document.querySelector("#toast") || {}).textContent || "");
const near = (a, b, e) => Math.abs(a - b) < e;

await page("A scan that does not know its place: opened alone, then with the file that knows where it was", async p => {
  await pickFiles(p, [IMG]); await W(p, 1500);
  let m = await mats(p);
  check("the image opens as a matrix of 6 × 5 cells, 7.5 by 6 µm", m.length === 1 && m[0].nx === 6 && m[0].ny === 5 && m[0].xunit === "µm" && near(m[0].x.b - m[0].x.a, 7.5, 1e-9) && near(m[0].y.b - m[0].y.a, 6, 1e-9), JSON.stringify(m.map(q => [q.nx, q.ny, q.x, q.y])));
  check("its X and Y start at the scan's edge and say so, not at the header's offset", m[0].x.a === 0 && m[0].y.a === 0 && /from the scan's edge/.test(m[0].xname) && /from the scan's edge/.test(m[0].yname), JSON.stringify([m[0].xname, m[0].yname]));
  const t = await said(p);
  check("the message says the file does not know the place and which one does", /does not say where the scan was/.test(t) && /_data\.dat/.test(t), t);
  const z = m[0].z;
  await p.keyboard.press("Control+z"); await W(p, 700);
  check("one undo takes it back", !(await mats(p)).length);

  await pickFiles(p, [IMG, DATA]); await W(p, 1500); m = await mats(p);
  check("with its data file: one matrix, the channel once", m.length === 1 && m[0].z.every((v, i) => v === z[i]), JSON.stringify(m.map(q => [q.book, q.name])));
  check("its X and Y are the scan's positions from the data file (1.218 to 8.718 µm, 13.574 to 19.574 µm)", near(m[0].x.a, 1.218341, 1e-6) && near(m[0].x.b, 8.718341, 1e-5) && near(m[0].y.a, 13.57357, 1e-5) && near(m[0].y.b, 19.57357, 1e-5) && m[0].xname === "x position", JSON.stringify([m[0].x, m[0].y, m[0].xname]));
  const t2 = await said(p);
  check("the message says positions, with nothing to add", /the scan's positions/.test(t2) && !/does not say/.test(t2), t2);
  await W(p, 900); await p.reload(); await ready(p); await W(p, 800); const n = await mats(p);
  check("after a reload it is there, in its place", n.length === 1 && n[0].x.a === m[0].x.a && n[0].x.b === m[0].x.b);
});
await done();
