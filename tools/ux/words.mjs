/* The words of the menus, measured against FRAME_SPEC's rules for them: every command of the menu bar and of a scan's menus as a person can
   reach it, with a graph and a scan in the project.   node tools/ux/words.mjs [kurve.html] [--all] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, W, pickFiles, here } from "../flows/lib.mjs";
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")], all = process.argv.includes("--all");
const { page, check, done } = await start();
await page("the menus' words", async p => {
  await pickFiles(p, [["two.csv", "Wavenumber (cm-1),Sample A,Sample B\n" + Array.from({ length: 60 }, (_, i) => [400 + i, 5 + i, 7 + (i % 9)].join(",")).join("\n")]]); await W(p, 600); await p.click("#impGo"); await W(p, 900);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 700);
  await pickFiles(p, [NV]); await W(p, 1300);
  const R = await p.evaluate(() => { const lists = [], items = []; const strip = s => String(s).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&");
    const walk = (l, path, d) => { const L = (l || []).filter(x => x && x !== "-" && !x.group && !x.swatches && x.label); lists.push([path.join(" › "), L.length]); for (const it of L) { const q = [...path, strip(it.label)]; if (it.sub && d < 6) { let s = []; try { s = subItems(it) || []; } catch (e) {} walk(s, q, d + 1); } else items.push(q); } };
    const id = Object.keys(WINS).find(w => /^mx-/.test(w)), M = typeof menuBarOf === "function" ? ["doc", "scan"].flatMap(k => menuBarOf(k).map(m => [k, m])) : null;
    if (M) for (const [k, m] of M) walk(m[2] ? m[2]() : [], [(k === "scan" ? "Scan: " : "") + m[1]], 0);
    else { for (const m of CMDK_MENUS) walk(menuItems(m[0]), [m[1]], 0); for (const m of MX_MENUS) walk(mxMenuItems(id, m[0]), ["Scan: " + m[1]], 0); }
    return { lists, items }; });
  const last = q => q[q.length - 1], seen = new Map(); for (const q of R.items) { const k = last(q); seen.set(k, (seen.get(k) || []).concat([q.join(" › ")])); }
  const long = R.items.filter(q => last(q).length > 28 && !/two|Confocal|Sample|Wavenumber/.test(last(q))), big = R.lists.filter(l => l[1] > 12), many = [...seen].filter(([, v]) => v.length > 2), deep = R.items.filter(q => q.length > 3);
  const n = R.items.length; console.log(`  ${n} commands in ${R.lists.length} lists; ${(R.items.reduce((s, q) => s + q.length, 0) / n).toFixed(2)} clicks to one on average, ${deep.length} of them four or more away`);
  console.log(`  ${long.length} names longer than 28 characters; ${big.length} lists longer than 12: ${big.map(l => l[0] + " " + l[1]).join(", ")}`); console.log(`  ${many.length} names in more than two places, ${many.reduce((s, m) => s + m[1].length, 0)} commands`);
  if (all) { console.log(long.map(q => "    " + q.join(" › ")).join("\n")); }
}, { vw: { width: 1440, height: 900 } });
await done();
