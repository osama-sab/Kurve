/* Stacks written by Kurve's matTiffStack, for tiff_fixtures.py to read with others' libraries: node stack_write.mjs <kurve.html> <folder> */
import { writeFileSync } from "node:fs"; import { createHash } from "node:crypto"; import { join } from "node:path"; import { loadKurve } from "./run.mjs";
export const STACKS = [
  { name: "z", n: 5, nx: 9, ny: 7, x: { a: -2, b: 2 }, y: { a: 1, b: 4 }, o: { kind: "slices", xunit: "µm", yunit: "µm", zunit: "c/s", d: 0.25, z0: 1.5, dunit: "µm", min: 0, max: 900, name: "NV z", labels: ["one", "two", "drei", "vier µ", "five"] } },
  { name: "t", n: 3, nx: 4, ny: 6, x: { a: 0.5, b: 3.5 }, y: { a: 5.5, b: 0.5 }, o: { kind: "frames", d: 2.5, z0: 0, dunit: "s" } },
  { name: "c", n: 2, nx: 5, ny: 5, x: { a: 10, b: 50 }, y: { a: 10, b: 50 }, o: { kind: "channels", xunit: "nm", yunit: "nm", labels: ["Red", "Green"] } },
];
export const stackOf = q => Array.from({ length: q.n }, (_, k) => ({ nx: q.nx, ny: q.ny, x: q.x, y: q.y, z: Array.from({ length: q.nx * q.ny }, (_, i) => (i + 3 * k) % 17 === 4 ? null : Math.fround(1000 * Math.sin(i * 1.7 + k))) }));
if (process.argv[3]) { const f = loadKurve(process.argv[2])("matTiffStack"), out = {};
  for (const q of STACKS) { const t = f(stackOf(q), q.o); if (t.fail) throw new Error(t.fail); writeFileSync(join(process.argv[3], q.name + ".tif"), t.bytes); out[q.name] = { sha: createHash("sha256").update(t.bytes).digest("hex"), values: stackOf(q).map(m => m.z) }; }
  console.log(JSON.stringify(out)); }
