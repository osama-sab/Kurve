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
    const id = Object.keys(WINS).find(w => /^mx-/.test(w)), set = (S, as, tag) => { MB_AS = as; try { for (const [k, l] of S) if (!tag || !/window|help/.test(k)) walk(menuItems(k), [tag + l], 0); } finally { MB_AS = undefined; } };
    set(MB_DOC, null, ""); set(MB_SCAN, id, "Scan: ");
    return { lists, items }; });
  const last = q => q[q.length - 1], seen = new Map(); for (const q of R.items) { const k = last(q); seen.set(k, (seen.get(k) || []).concat([q.join(" › ")])); }
  const long = R.items.filter(q => last(q).length > 28 && !/two|Confocal|Sample|Wavenumber/.test(last(q))), big = R.lists.filter(l => l[1] > 12), many = [...seen].filter(([, v]) => v.length > 2), deep = R.items.filter(q => q.length > 3);
  const n = R.items.length; console.log(`  ${n} commands in ${R.lists.length} lists; ${(R.items.reduce((s, q) => s + q.length, 0) / n).toFixed(2)} clicks to one on average, ${deep.length} of them four or more away`);
  console.log(`  ${long.length} names longer than 28 characters; ${big.length} lists longer than 12: ${big.map(l => l[0] + " " + l[1]).join(", ")}`); console.log(`  ${many.length} names in more than two places, ${many.reduce((s, m) => s + m[1].length, 0)} commands`);
  // the rules of FRAME_SPEC §2, held: a name is a name, a command has one home, nothing is far
  const odd = long.filter(q => !/^(Undo|Redo) |^(Two-sample Kolmogorov–Smirnov|Continuous wavelet transform|Principal component analysis)…$/.test(q[q.length - 1]) && !q.join().includes("Examples"));
  check("names of 28 characters or fewer (but Undo's, the examples' and three that are called so)", !odd.length, odd.map(q => q.join(" › ")).join("; ")); check("no command name in three places or more, but three", many.length <= 3, many.map(m => m[0]).join("; "));
  check("three clicks to a command on average, or little more", R.items.reduce((s, q) => s + q.length, 0) / n <= 3.1);
  if (all) { console.log(long.map(q => "    " + q.join(" › ")).join("\n")); }
}, { vw: { width: 1440, height: 900 } });
await done();
