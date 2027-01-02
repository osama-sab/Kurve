/* Every menu path that Kurve names is a real one (ux/spec/FRAME_SPEC.md): in the Help articles as drawn, and in the source's messages and
   tooltips, "Menu › Item › Item" is looked up in the two sets of menus as they are built.   node tools/ux/paths.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, W, pickFiles, here, FILE } from "../flows/lib.mjs";
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const { page, check, done } = await start();
await page("the menu paths Kurve names", async p => {
  await pickFiles(p, [["two.csv", "Wavenumber (cm-1),Sample A,Sample B\n" + Array.from({ length: 60 }, (_, i) => [400 + i, 5 + i, 7 + (i % 9)].join(",")).join("\n")]]); await W(p, 600); await p.click("#impGo"); await W(p, 900);
  await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="2"]').click({ modifiers: ["Shift"] }); await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 700); await p.evaluate(() => { fitNow(); }); await W(p, 700);
  await pickFiles(p, [NV]); await W(p, 1300);
  const src = readFileSync(FILE, "utf8").replace(/^  "[A-Z][a-z]+ › [^"]+":(?=\[)/gm, ""), tops = "File|Edit|Data|Plot|Analyze|Figure|Publish|Export|Window|Help|Image|Process|Plugins|Confocal";
  const said = [...src.matchAll(new RegExp(`\\b(?:${tops}) › [^"\`'<>;,)(\\n]{2,90}`, "g"))].map(m => m[0].trim())
    // not said to a person: the search's own words (CMDK_SAY, keyed by top menu and name; find.mjs tries them), code's own templates and comments that name ImageJ's menus; and commands listed only when they apply
    .filter(q => !/\$\{|›$|Edit › Options|File › Save image as › PNG writes|Invert LUT|File › Save As\b/.test(q));
  const R = await p.evaluate(said => { const tree = {}, n = s => String(s).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/…/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    const walk = (l, at, d) => { for (const it of l || []) { if (!it || !it.label) continue; const k = n(it.label), q = at[k] = at[k] || {}; if (it.sub && d < 6) { let s = []; try { s = subItems(it) || []; } catch (e) {} walk(s, q, d + 1); } } };
    const id = Object.keys(WINS).find(w => /^mx-/.test(w)), put = (k, l, as) => { MB_AS = as; try { walk(menuItems(k), tree[n(l)] = tree[n(l)] || {}, 0); } finally { MB_AS = undefined; } };
    MB_DOC.forEach(([k, l]) => put(k, l, null)); MB_SCAN.forEach(([k, l]) => put(k, l, id));
    // and the desktop program's own, which a browser does not show
    walk(hostFileItems([], []), tree["file"], 0); walk([{ label: "Interface size", sub: hostSizeItems }, { label: "Full screen" }], tree["window"], 0);
    const later = /^(figure › axes › second [xy] axis|export › (all graphs|batch results)|plot › plot selected › into template)/, ok = path => { if (later.test(n(path))) return true; let at = tree; const parts = path.split("›").map(n); for (let i = 0; i < parts.length; i++) { const k = parts[i]; if (at[k]) { at = at[k]; continue; } if (i === parts.length - 1 && i > 0) { const words = k.split(" "); for (let j = words.length; j > 0; j--) if (at[words.slice(0, j).join(" ").replace(/[.:]$/, "")]) return true; if (Object.keys(at).some(q => q.startsWith(k + " ") || k.startsWith(q + " "))) return true; } return false; } return true; };
    const doc = []; for (const d of docList()) { const e = document.createElement("div"); e.innerHTML = docBody(d); e.querySelectorAll(".mp").forEach(m => doc.push([d.id, m.textContent.replace(/\s+/g, " ").trim()])); }
    const top = new Set(Object.keys(tree)), bad = doc.filter(([, q]) => top.has(n(q.split("›")[0])) && !ok(q)).map(([i, q]) => "Help " + i + ": " + q);
    return { n: doc.length + said.length, bad: [...new Set(bad.concat(said.filter(q => !ok(q)).map(q => "source: " + q)))] }; }, said);
  check(`every menu path named is in the menus (${R.n} looked up)`, !R.bad.length, R.bad.length + " are not"); R.bad.forEach(b => console.log("    " + b));
}, { vw: { width: 1440, height: 900 } });
await done();
