/* The design system in the app (ux/spec/DS_SPEC.md): what each slice changed, checked in a
   real browser, slice by slice.
   Needs Playwright with Chromium. Usage:
     node tools/ds-test.mjs [path/to/kurve.html]
   Set PLAYWRIGHT=/path/to/playwright/index.mjs if `playwright` is not
   installed where node can find it. */
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(process.argv[2] || join(here, "..", "kurve.html"));
// Served over HTTP, as odd-test does: file:// storage is unreliable in Chromium.
const server = createServer((req, res) => { if (req.url.split("?")[0] === "/kurve.html") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(readFileSync(FILE)); } else { res.writeHead(404); res.end(); } });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const URL = `http://127.0.0.1:${server.address().port}/kurve.html`;
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright")); }
catch (e) { ({ chromium } = await import("/opt/node22/lib/node_modules/playwright/index.mjs")); }

let pass = 0, fail = 0;
const check = (name, cond, detail) => {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (detail == null ? "" : "  — " + String(detail).slice(0, 400))); }
};

const browser = await chromium.launch();
const ready = async (p) => { await p.waitForFunction(() => typeof S !== "undefined" && S.pid && S.proj && S.projects && S.projects.length, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(150); };
async function page(fn, opt = {}) {
  const ctx = await browser.newContext({ viewport: opt.vw || { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  await p.route(/fonts\.(googleapis|gstatic)\.com|jsdelivr/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem("kurve.ovAuto", "0"); localStorage.setItem("kurve.pref.anim", "false"); } catch (e) {} });
  if (opt.float) await p.addInitScript(() => { try { if (!localStorage.getItem("kurve.layout")) localStorage.setItem("kurve.layout", JSON.stringify({ v: 3, mode: "float", wins: {}, z: 10, dockOrder: [] })); } catch (e) {} });   // the floating desk (Window › Layout)
  await p.goto(URL); await ready(p);
  await p.evaluate(() => { prefSet("anim", false); applyAnim(); });
  const T = opt.timeout || 60000;
  try { await Promise.race([fn(p, ctx), new Promise((_, rej) => setTimeout(() => rej(new Error("timed out: the page hung")), T))]); }
  catch (e) { check(opt.name + ": ran", false, e.message); }
  check(opt.name + ": no page errors", !errors.length, errors.slice(0, 3).join(" | "));
  await ctx.close().catch(() => {});
}
const raman = async p => { await p.evaluate(async () => { await loadExample("raman"); }); await p.waitForTimeout(600); };

console.log("Slice 1: the frame and the rules");
await page(async p => {
  await raman(p);
  // The taskbar: the project's field first, windows flat, the front one a raised white key, Tile and Cascade in a tray.
  const tk = await p.evaluate(() => { const tb = $("#taskbar"), pr = tb.querySelector(".tk.proj"), fr = tb.querySelector(".tk.front"), cs = e => getComputedStyle(e);
    return { h: tb.offsetHeight, proj: !!pr, chev: !!(pr && pr.querySelector(".tk-chev")), tray: [...tb.querySelectorAll(".tkacts [data-tk-act]")].map(b => b.dataset.tkAct),
      frontBg: fr && cs(fr).backgroundColor, panel: getComputedStyle(document.body).getPropertyValue("--panel").trim(), titles: [...tb.querySelectorAll(".tk[data-tk]")].map(b => b.title) }; });
  check("the taskbar is 42 px", tk.h === 42, tk.h);
  check("it starts with the project's field and its chevron", tk.proj && tk.chev, JSON.stringify(tk));
  check("Tile and Cascade sit together in a tray", tk.tray.join() === "tile,cascade", tk.tray);
  check("the front window's button is a white key, not filled with the accent", !!tk.frontBg && !/rgb\(2[0-9], 7[0-9], 2[0-9]{2}\)/.test(tk.frontBg) && tk.frontBg !== "rgba(0, 0, 0, 0)", tk.frontBg);
  check("window buttons are named by their tooltip, nothing more", tk.titles.length && tk.titles.every(t => !/click|:/.test(t)), tk.titles);
  // Tooltips: the name, and the shortcut if there is one.
  const tips = await p.evaluate(() => ({ zoom: document.querySelector('#modeSeg [data-mode="zoom"]').title, imp: $("#importBtn").title, undo: $("#undoBtn").title, pref: $("#prefBtn").title,
    win: [...document.querySelectorAll(".win-h [data-wmin], .win-h [data-wmax], .win-h [data-wclose], .win-h [data-whelp]")].map(b => b.title) }));
  check("toolbar tooltips are names", tips.zoom === "Zoom" && tips.imp === "Import (Ctrl+O)" && /^Undo.*\(Ctrl\+Z\)$/.test(tips.undo) && tips.pref === "Preferences (Ctrl+,)", JSON.stringify(tips));
  check("window buttons are named", tips.win.length && tips.win.every(t => ["Minimise", "Maximise", "Close", "Help (F1)"].includes(t)), [...new Set(tips.win)]);
  // The title bar's project name is a field.
  const pf = await p.evaluate(() => { const e = document.querySelector(".titlebar .proj"), c = getComputedStyle(e); return { bw: c.borderTopWidth, bg: c.backgroundColor }; });
  check("the project's name sits in a field", pf.bw === "1px" && pf.bg !== "rgba(0, 0, 0, 0)", JSON.stringify(pf));
  // No internal identifiers.
  const foot = await p.evaluate(() => $("#wsFoot").textContent), st = await p.evaluate(() => document.querySelector(".statusbar").textContent);
  check("the worksheet's foot counts rows and columns, with no hash", /81 rows · 3 columns/.test(foot) && !/sha256/i.test(foot), foot);
  check("the status bar says Saved, not where", /\bSaved\b/.test(st) && !/browser/.test(st), st);
  // Real superscripts: the worksheet's units, on the graph, never in a field.
  const sup = await p.evaluate(() => { const td = [...document.querySelectorAll("#ws td")].find(t => /cm/.test(t.textContent) && t.querySelector("sup"));
    const ax = [...document.querySelectorAll("#plot [data-rt]")].map(g => g.textContent).join("|");
    return { cell: td ? td.innerHTML : null, ax, sel: [...document.querySelectorAll("option")].some(o => o.querySelector("sup")) }; });
  check("the worksheet's Units cell has a real superscript", !!sup.cell && /<sup>−1<\/sup>/.test(sup.cell), sup.cell);
  check("the graph typesets cm⁻¹ as a script", /cm.*−1/.test(sup.ax), sup.ax);
  check("a list's options keep their characters", !sup.sel);
  // The dock: a strip of icon tabs, the shown one named, the docked window without a title bar of its own.
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); }); await p.waitForTimeout(400);
  await p.evaluate(() => { openWin("stats", { render: true }); }); await p.waitForTimeout(400);
  const dk = await p.evaluate(() => { const bar = $("#dockBar"), fit = bar.querySelector('[data-dtab="fit"]'), on = bar.querySelector(".dtab.on");
    return { lab: (bar.querySelector(".dk-lab") || {}).textContent, h: bar.offsetHeight, fitTitle: fit.title, fitX: getComputedStyle(fit.querySelector(".dx")).display, fitName: getComputedStyle(fit.querySelector("span")).display,
      on: on && on.dataset.dtab, onName: on && getComputedStyle(on.querySelector("span")).display, hdr: getComputedStyle(document.querySelector("#w-stats > .win-h")).display,
      btns: [...bar.querySelectorAll(".tb")].map(b => b.title) }; });
  check("the strip is headed Tools and 36 px tall", /tools/i.test(dk.lab) && dk.h === 36, JSON.stringify(dk));
  check("a tool not shown is an icon, named by its tooltip, with no ×", dk.fitTitle === "Fit" && dk.fitX === "none" && dk.fitName === "none", JSON.stringify(dk));
  check("the shown tool's tab has its name", dk.on === "stats" && dk.onName !== "none", JSON.stringify(dk));
  check("a docked window's title bar gives way to the strip", dk.hdr === "none", dk.hdr);
  check("the strip has Help, Undock and Hide", ["Help (F1)", "Undock", "Hide dock"].every(t => dk.btns.includes(t)), dk.btns);
  // The dock's edge stays over the windows it touches after the tabs alone are drawn again.
  await p.evaluate(() => { renderTaskbar(); });
  const edge = await p.evaluate(() => { const e = $("#dockEdge"), b = e.getBoundingClientRect(), t = document.elementFromPoint(b.x + b.width / 2, b.y + 200); return t === e; });
  check("the dock's edge can still be held after a redraw of the tabs", edge);
  await p.click("#dockBar [data-dundock]"); await p.waitForTimeout(300);
  check("Undock floats the window", await p.evaluate(() => !isDocked("stats") && winOpen("stats")));
  // A tool's tab says which step it is.
  await p.evaluate(() => { openTool("deriv"); }); await p.waitForTimeout(500);
  const tn = await p.evaluate(() => { const t = document.querySelector('#dockBar [data-dtab="tool"] span'); return t && t.textContent; });
  check("a tool window's tab is named after its step", tn === "Derivative", tn);
  await p.evaluate(() => cancelTool());
  // Fields as wide as their content: the fit's range shows a value of seven characters whole.
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); focusWin("fit"); }); await p.waitForTimeout(400);
  const fits = await p.evaluate(() => { const i = $("#fwX1"); if (!i) return null; const v = i.value; i.value = "1550.25"; const ok = i.scrollWidth <= i.clientWidth + 1; i.value = v; return ok; });
  check("the fit's range fields show 1550.25 whole", fits === true, fits);
  // The formatted editor keeps the browser's own superscript, which its x² button reads.
  const va = await p.evaluate(() => { const d = document.createElement("div"); d.className = "ned"; d.innerHTML = "a<sup>2</sup>"; document.body.appendChild(d); const v = getComputedStyle(d.querySelector("sup")).verticalAlign; d.remove(); return v; });
  check("the formatted editor's superscripts keep vertical-align: super", va === "super", va);
}, { float: true, name: "frame" });
// The frame with the documents as tabs (FRAME_SPEC §6): one row over each pane, no taskbar, no title bars.
await page(async p => {
  await raman(p); await p.evaluate(() => openWin("sheet")); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const st = document.querySelector("#tabs .tabstrip"), fr = document.querySelector("#tabs .tk.front"), cs = getComputedStyle, w = document.querySelector(".win.tabbed:not([hidden])");
    return { h: st && st.offsetHeight, bar: $("#taskbar").offsetHeight, frontBg: fr && cs(fr).backgroundColor, panel: cs($(".win.tabbed")).backgroundColor, chrome: cs(st).backgroundColor, tips: [...document.querySelectorAll("#tabs .tk[data-tk]")].map(b => b.title), names: [...document.querySelectorAll("#tabs .tkn")].map(b => b.textContent), radius: cs(w).borderTopLeftRadius,
      btn: [...document.querySelectorAll(".win.tabbed:not([hidden]) > .win-h .tb")].filter(b => b.offsetParent).map(b => b.title), x: [...document.querySelectorAll("#tabs .tkx")].map(b => b.getAttribute("aria-label")) }; });
  check("a row of tabs 36 px high, and no taskbar", r.h === 36 && r.bar === 0, JSON.stringify([r.h, r.bar]));
  check("the tab worked on is a key in the panel's colour on the chrome, not filled with the accent", r.frontBg === r.panel && r.frontBg !== r.chrome, JSON.stringify([r.frontBg, r.panel, r.chrome]));
  check("tabs are named by their tooltip: the name, and where it is", r.tips.length === 2 && r.tips.every((t, i) => t.startsWith(r.names[i]) && !/click|:/.test(t)), r.tips);
  check("the buttons at the row's end are named, each × says what it closes", r.btn.every(t => /^(Combine|Graph options|Move to new window \(Ctrl\+Shift\+D\)|Help \(F1\)|The whole area)$/.test(t)) && r.x.every(t => /^Close ./.test(t)), JSON.stringify([r.btn, r.x]));
  check("a pane has straight corners", r.radius === "0px", r.radius);
}, { name: "tabs" });
await page(async p => {
  await raman(p);
  const g = await p.evaluate(() => getComputedStyle(document.querySelector(".win")).borderTopLeftRadius);
  check("windows are rounded to 12 px", g === "12px", g);
  await p.evaluate(() => applyStyle("graphite")); await p.waitForTimeout(200);
  const gg = await p.evaluate(() => getComputedStyle(document.querySelector(".win")).borderTopLeftRadius);
  check("and to 9 px in Graphite", gg === "9px", gg);
}, { name: "windows", float: true });

console.log("Slice 2: menus in the order of the work");
await page(async p => {
  await raman(p);
  const m = await p.evaluate(() => {
    const labs = items => (typeof items === "function" ? items() : items || []).filter(i => i && i !== "-" && i.label).map(i => i.label);
    const find = (items, l) => (typeof items === "function" ? items() : items || []).find(i => i && i.label === l);
    const an = menuItems("analyze"), sp = find(an, "Spectroscopy"), pub = menuItems("publish"), ed = menuItems("edit"), pl = menuItems("plot"), dt = menuItems("data");
    return { bar: [...document.querySelectorAll(".menubar .mb")].map(b => b.textContent.trim()).join(),
      ribbon: [...document.querySelectorAll("#gRibbon [data-rmenu]")].filter(b => !b.hidden).map(b => b.textContent.trim()).join(),
      an: labs(an), sp: labs(sp && sp.sub), pub: labs(pub), ed: labs(ed), view: labs((find(pl, "View") || {}).sub), base: labs(dt),
      tr: labs((find(dt, "Transform") || {}).sub), fit: labs((find(an, "Fit tools") || {}).sub) }; });
  check("the menu bar is in the order of the work", m.bar === "File,Edit,Data,Plot,Analyze,Figure,Export,Window,Help", m.bar);
  check("the graph window's bar has Curves alone, the menus being the menu bar's (26.12) (11.11)", m.ribbon === "Curves", m.ribbon);
  check("Analyze measures: the two fits first, peaks, then kinds", m.an.join("|") === ["Curve fit…", "Peak fit…", "Fit tools", "Regression", "Find peaks…", "Integrate…", "Signal processing", "Calculus", "Statistics", "Spectroscopy", "Results"].join("|"), m.an);
  check("Spectroscopy is a submenu of Analyze", m.sp.join("|") === ["Spectrum overview…", "Remove spikes…", "Identify peaks…", "Wavelength to Raman shift…", "Convert X units…", "Transmittance to absorbance…", "Kubelka–Munk…", "Bose–Einstein correction…", "Efficiency curve…", "Resolution curve…"].join("|"), m.sp);
  check("Data has Subtract baseline… itself, and Transform its Linear detrend…", m.base.includes("Subtract baseline…") && m.tr.includes("Linear detrend…"), m.base);
  check("Data's Transform holds what changes values or units", m.tr.length === 8 && m.tr[0] === "Scale and offset Y…" && m.tr[7] === "Fourier self-deconvolution…", m.tr);
  check("Plot's View has the graph's pointer tools", ["Zoom", "Pan", "Reader", "X–Y lines", "Show all"].every(l => m.view.includes(l)), m.view);
  check("Analyze › Fit tools switches what of the fit is drawn", ["Residuals", "Confidence band", "Prediction band", "Remove fit"].every(l => m.fit.includes(l)), m.fit);
  check("Export has every export and the two copies", ["Graph (.pdf)", "Report (.html)", "Copy graph", "Copy results"].every(l => m.pub.includes(l)), m.pub);
  check("Edit no longer copies the graph", !m.ed.some(l => /graph|results/i.test(l)), m.ed);
  // Linear detrend is the baseline step with its straight line chosen.
  const ld = await p.evaluate(() => { const b = menuItems("data").find(i => i && i.label === "Transform"); b.sub().find(i => i.label === "Linear detrend…").run();
    return S.pending ? { op: S.pending.step.op, m: S.pending.step.p.method } : null; });
  check("Linear detrend… opens the baseline step on a straight line", ld && ld.op === "bg" && ld.m === "line", JSON.stringify(ld));
  await p.evaluate(() => cancelTool());
  // The menu bar opens the new menus.
  await p.click('.menubar [data-menu="analyze"]'); await p.waitForTimeout(250);
  const open = await p.evaluate(() => [...document.querySelectorAll(".menu [role=menuitem]")].map(e => e.textContent.trim()).slice(0, 3));
  check("Analyze opens from the bar", /^Curve fit/.test(open[0] || ""), open);
  await p.keyboard.press("Escape");
  // Help's articles render and every link goes somewhere.
  const h = await p.evaluate(() => { const bad = [], ids = new Set(docList().map(d => d.id)); let n = 0;
    for (const d of docList()) { try { openHelp(d.id); n++; const b = document.querySelector("#w-help .win-b"); if (!b || /\$\{/.test(b.innerHTML)) bad.push(d.id + ": ${");
      b.querySelectorAll("[data-doc]").forEach(a => { const id = a.dataset.doc.split("#")[0]; if (id && !ids.has(id)) bad.push(d.id + " → " + a.dataset.doc); }); } catch (e) { bad.push(d.id + ": " + e.message); } }
    const txt = docList().map(d => d.lead + " " + (typeof d.body === "string" ? d.body : "")).join(" ");
    return { n, bad, old: (txt.match(/(Analysis|Statistics|Spectroscopy|File) › (Fit|Integrate|Histogram|Find peaks|Subtract|Export|Overview)/g) || []).slice(0, 5) }; });
  check("every help article renders, every link resolves", h.n > 60 && !h.bad.length, h.n + " " + h.bad.slice(0, 5).join("; "));
  check("help names the new menu paths", !h.old.length, h.old);
}, { name: "menus" });
await page(async p => {
  // With the worksheet alone, the graph's menus keep their place and are greyed.
  const g = await p.evaluate(() => { const f = menuItems("figure"), v = menuItems("plot").find(i => i && i.label === "View");
    return { gid: GID(), fig: f.filter(i => i && i.label).every(i => i.enabled === false), view: v && v.enabled === false, bar: !!document.querySelector('.menubar [data-menu="figure"]') }; });
  check("with no graph, Figure is on the bar and greyed", g.gid == null && g.bar && g.fig, JSON.stringify(g));
  check("and so is Plot › View", g.view === true, JSON.stringify(g));
}, { name: "no graph" });

console.log("Slice 3: the search (Find a command, then FRAME_SPEC 7)");
await page(async p => {
  await raman(p);
  await p.keyboard.press("Control+k"); await p.waitForTimeout(200);
  const o = await p.evaluate(() => ({ open: !$("#cmdkModal").hidden, focus: document.activeElement && document.activeElement.id, n: CMDK.items.length,
    start: [...document.querySelectorAll("#cmdkL .cmdk-i .lab")].map(e => e.textContent) }));
  check("Ctrl+K opens it, the search box focused", o.open && o.focus === "cmdkQ", JSON.stringify(o));
  check("it knows every command of the menu bar", o.n > 150, o.n);
  check("with nothing typed it offers where to start", o.start.includes("Import…") && o.start.includes("Curve fit…"), o.start);
  const first = async q => { await p.fill("#cmdkQ", q); await p.waitForTimeout(50);
    return p.evaluate(() => ({ labs: [...document.querySelectorAll("#cmdkL .cmdk-i")].map(e => e.querySelector(".lab").textContent),
      on: (document.querySelector("#cmdkL .cmdk-i.on .lab") || {}).textContent, where: (document.querySelector("#cmdkL .cmdk-i.on .where") || {}).textContent,
      syn: (document.querySelector("#cmdkL .cmdk-i.on .syn") || {}).textContent, ad: $("#cmdkQ").getAttribute("aria-activedescendant") })); };
  let r = await first("background");
  check("“background” finds Subtract baseline… first, and Linear detrend…", r.on === "Subtract baseline…" && r.labs.includes("Linear detrend…") && /matches background/.test(r.syn || ""), JSON.stringify(r));
  r = await first("fourier");
  // two commands are Fourier's (FIT2_SPEC 4.7): the self-deconvolution by its name, the FFT filter by the word for it
  check("“fourier” finds the FFT filter beside the self-deconvolution", r.labs.slice(0, 3).includes("FFT filter…") && r.labs.slice(0, 3).includes("Fourier self-deconvolution…"), JSON.stringify(r));
  r = await first("power spectrum");
  // a power spectrum is a command of its own since SIGNAL_SPEC 5.1; the phrase is still read whole, not as "power" and "spectrum"
  check("a phrase people use is kept whole", r.on === "Power spectrum…", JSON.stringify(r));
  r = await first("export");
  check("“export” finds the Export menu", /^Export figure/.test(r.on || "") && /^Export/.test(r.where || ""), JSON.stringify(r));
  r = await first("log y");
  check("“log y” finds Figure › Axes › Log Y first", r.on === "Log Y" && r.where === "Figure › Axes" && !!r.ad, JSON.stringify(r));
  await p.keyboard.press("Enter"); await p.waitForTimeout(250);
  const lg = await p.evaluate(() => ({ log: !!plotCfg().logY, closed: $("#cmdkModal").hidden }));
  check("Enter runs it and closes", lg.log && lg.closed, JSON.stringify(lg));
  await p.keyboard.press("Control+k"); await p.waitForTimeout(150);
  const rec = await p.evaluate(() => { const h = [...document.querySelectorAll("#cmdkL .cmdk-h")].find(e => e.textContent === "Recent commands"); return { h: h && h.textContent, l: h && h.nextElementSibling.querySelector(".lab").textContent }; });
  check("what was run comes back under Recent commands", rec.h === "Recent commands" && rec.l === "Log Y", JSON.stringify(rec));
  await p.fill("#cmdkQ", "curve fit"); await p.waitForTimeout(50);
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowUp");
  const cf = await p.evaluate(() => (document.querySelector("#cmdkL .cmdk-i.on .lab") || {}).textContent);
  await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  check("the arrows move and come back; Curve fit… opens the Fit window", cf === "Curve fit…" && await p.evaluate(() => winOpen("fit") && S.fitMode === "curve"), cf);
  await p.keyboard.press("Control+k"); await p.waitForTimeout(150);
  await p.fill("#cmdkQ", "zzzqqq"); await p.waitForTimeout(50);
  check("nothing found says so", /Nothing is called/.test(await p.evaluate(() => $("#cmdkL").textContent)));
  await p.keyboard.press("Control+k"); await p.waitForTimeout(150);
  check("Ctrl+K again closes it", await p.evaluate(() => $("#cmdkModal").hidden));
  await p.keyboard.press("Control+k"); await p.waitForTimeout(150); await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  check("Escape closes it", await p.evaluate(() => $("#cmdkModal").hidden));
  // A command that cannot apply is listed, dimmed, and Enter passes over it.
  await p.keyboard.press("Control+k"); await p.waitForTimeout(150); await p.fill("#cmdkQ", "remove fit"); await p.waitForTimeout(50);
  const off = await p.evaluate(() => { const e = [...document.querySelectorAll("#cmdkL .cmdk-i")].find(x => x.querySelector(".lab").textContent === "Remove fit"); return e && { off: e.classList.contains("off"), on: e.classList.contains("on"), title: e.title }; });
  check("a command that cannot apply now is dimmed, not hidden", off && off.off && !off.on && off.title === "Not available now", JSON.stringify(off));
  await p.keyboard.press("Escape");
  // From the Help menu.
  await p.evaluate(() => { menuItems("help").find(i => i && i.label === "Search…").run(); }); await p.waitForTimeout(200);
  check("Help › Search… opens it", await p.evaluate(() => !$("#cmdkModal").hidden));
  await p.keyboard.press("Escape");
  // Unicode scripts in a flex box stay one piece of text.
  const fl = await p.evaluate(async () => { const l = document.createElement("label"); l.style.cssText = "display:flex;gap:9px"; l.textContent = "Weight (1/σ²)"; document.body.appendChild(l);
    await new Promise(r => setTimeout(r, 50)); const n = l.children.length, k = l.firstElementChild && l.firstElementChild.tagName, s = !!l.querySelector("sup"); l.remove(); return { n, k, s }; });
  check("a superscript in a flex label is not an item of its own", fl.n === 1 && fl.k === "SPAN" && fl.s, JSON.stringify(fl));
}, { name: "palette" });

console.log("Slice 4: what is selected has its menu in the graph's bar");
await page(async p => {
  await raman(p);
  await p.evaluate(() => { focusWin(winOfGraph(GID())); }); await p.waitForTimeout(250);
  const ctx = () => p.evaluate(() => ({ hid: $("#ctxBtn").hidden, sep: $("#ctxSep").hidden, lab: $("#ctxLab").textContent, title: $("#ctxBtn").title, css: ($("#gselCss") || {}).textContent || "" }));
  const labels = () => p.evaluate(() => [...document.querySelectorAll(".menu")].pop() ? [...[...document.querySelectorAll(".menu")].pop().querySelectorAll("[role^=menuitem]")].map(e => e.textContent.trim()).filter(Boolean) : []);
  check("nothing selected, no contextual menu", (await ctx()).hid);
  // A curve, clicked on.
  const pt = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), q = S.shownPts[Math.floor(S.shownPts.length * 0.3)]; return { x: r.x + S.geo.X(q.x), y: r.y + S.geo.Y(q.y) }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(150);
  let c = await ctx();
  check("a click on a curve puts Curve at the end of the graph's bar", !c.hid && !c.sep && c.lab === "Curve" && /Intensity/.test(c.title), JSON.stringify(c));
  check("and outlines the curve on the graph", /g\[data-ser=.*drop-shadow/.test(c.css), c.css);
  await p.click("#ctxBtn"); await p.waitForTimeout(150); const bar = await labels(); await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  await p.mouse.click(pt.x, pt.y, { button: "right" }); await p.waitForTimeout(150); const rc = await labels(); await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  check("its menu is the curve's right-click menu, item for item", bar.length > 6 && bar.includes("Line, symbols and colour…") && JSON.stringify(bar) === JSON.stringify(rc.filter(l => !/^(Add here|Vertical line|Horizontal line|Text here|An arrow|A box|An ellipse|Shade an X|A comment|Label the peak|A graph title|Make this zoom)/.test(l))), JSON.stringify({ bar, rc }));
  // Nothing: a click on an empty spot lets go.
  const empty = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), g = S.geo; return { x: r.x + g.L + g.pw * 0.12, y: r.y + g.T + 12 }; });
  await p.mouse.click(empty.x, empty.y); await p.waitForTimeout(150);
  c = await ctx(); check("a click on nothing lets go", c.hid && !c.css, JSON.stringify(c));
  // An axis, by its numbers.
  const ax = await p.evaluate(() => { const r = document.querySelector('#plot rect[data-axis="x"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.click(ax.x, ax.y); await p.waitForTimeout(150);
  c = await ctx(); check("an axis's numbers clicked: Axis, the axis outlined", c.lab === "Axis" && /X axis/.test(c.title) && /data-axis="x"/.test(c.css), JSON.stringify(c));
  await p.click("#ctxBtn"); await p.waitForTimeout(150); const axm = await labels(); await p.keyboard.press("Escape");
  check("with the axis's own menu", axm.some(l => /^Scale/.test(l)), axm);
  await p.focus("#plot"); await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  check("Esc lets go", (await ctx()).hid);
  // The fit's curve.
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); }); await p.waitForTimeout(300);
  await p.evaluate(() => runFit()); await p.waitForTimeout(900);
  await p.evaluate(() => { focusWin(winOfGraph(GID())); hideToast(); }); await p.waitForTimeout(250);
  const fp = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), fp = ((S.geo.fitLines || []).find(q => q.part === "fit") || {}).px || [], pts = S.shownPts.map(q => [S.geo.X(q.x), S.geo.Y(q.y)]); let best = null;
    for (const f of fp) { let dm = 1e9; for (const q of pts) dm = Math.min(dm, Math.hypot(q[0] - f[0], q[1] - f[1])); if (dm > 9 && (!best || dm > best.dm)) best = { f, dm }; }
    return best ? { x: r.x + best.f[0], y: r.y + best.f[1] } : null; });
  if (fp) { await p.mouse.click(fp.x, fp.y); await p.waitForTimeout(150); }
  c = await ctx(); check("a click on the fit's curve: Fit, the curve outlined", !!fp && c.lab === "Fit" && /data-fitl/.test(c.css), JSON.stringify(c));
  await p.click("#ctxBtn"); await p.waitForTimeout(150); const fm = await labels(); await p.keyboard.press("Escape");
  check("the fit's menu has Results and Remove fit", ["Results", "Copy the results table", "Show residuals", "Remove fit"].every(l => fm.includes(l)), fm);
  // A band: Region, with what can be done over it.
  await p.evaluate(() => { addBand(510, 530); focusWin(winOfGraph(GID())); }); await p.waitForTimeout(300);
  const bb = await p.evaluate(() => { const e = document.querySelector("#plot [data-bb]"); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (bb) { await p.mouse.click(bb.x, bb.y); await p.waitForTimeout(250); await p.evaluate(() => focusWin(winOfGraph(GID()))); await p.waitForTimeout(150); }
  c = await ctx(); check("a band clicked: Region", c.lab === "Region" && /Band 1/.test(c.title), JSON.stringify(c));
  await p.click("#ctxBtn"); await p.waitForTimeout(150); const bm = await labels();
  check("its menu zooms, fits and removes", ["Zoom to it", "Fit in this range", "Remove the band", "Baseline"].every(l => bm.includes(l)), bm);
  await p.evaluate(() => { [...document.querySelectorAll(".menu [role^=menuitem]")].find(e => e.textContent.trim() === "Fit in this range").click(); }); await p.waitForTimeout(300);
  check("Fit in this range sets the fit's range", await p.evaluate(() => { const r = fitRngOf(activeYCol()); return !!r && Math.abs(Math.min(r[0], r[1]) - 510) < 1e-9 && Math.abs(Math.max(r[0], r[1]) - 530) < 1e-9; }));
  // A whole column selected in the worksheet, while the graph shows it.
  await p.evaluate(() => { focusWin("sheet"); }); await p.waitForTimeout(200);
  await p.click('#ws th.ch[data-ch="1"] .cl'); await p.waitForTimeout(200);
  await p.evaluate(() => { focusWin(winOfGraph(GID())); }); await p.waitForTimeout(200);
  c = await ctx(); check("a column selected in the worksheet: Column, its curve outlined, with the graph brought forward", c.lab === "Column" && /^Column B: Intensity$/.test(c.title) && /data-ser/.test(c.css), JSON.stringify(c));
  await p.click("#ctxBtn"); await p.waitForTimeout(150); const cm = await labels(); await p.keyboard.press("Escape");
  check("with the column's own menu", cm.some(l => /^Use as/.test(l)) && cm.includes("Show on the graph"), cm);
  // Shift+F10 on the graph opens the menu of what is selected.
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(150); await p.focus("#plot"); await p.keyboard.press("Shift+F10"); await p.waitForTimeout(150);
  check("Shift+F10 opens the selected curve's menu", await p.evaluate(() => $("#ctxBtn").getAttribute("aria-expanded") === "true"));
  await p.keyboard.press("Escape");
}, { name: "contextual" });

console.log("Slice 5: the Format pane, docked and live");
await page(async p => {
  await raman(p);
  await p.evaluate(() => { focusWin(winOfGraph(GID())); }); await p.waitForTimeout(200);
  await p.evaluate(() => { menuItems("figure").find(i => i && i.label === "Format graph…").run(); }); await p.waitForTimeout(400);
  const o = await p.evaluate(() => ({ open: winOpen("format"), docked: isDocked("format"), modals: MODALS.length, dialog: !!document.getElementById("plotModal"),
    btns: [...document.querySelectorAll("#w-format .fmtfoot button")].filter(b => !b.hidden).map(b => b.textContent.trim()), parts: [...document.querySelectorAll("#pdBody [data-pdpart]")].map(b => b.textContent).join(), tab: (document.querySelector('#dockBar .dtab.on span') || {}).textContent }));
  check("Figure › Format graph… opens the Format pane in the dock, not a dialog", o.open && o.docked && !o.modals && !o.dialog && o.tab === "Format", JSON.stringify(o));
  check("it has Curves, Axes and Graph at its top and no OK or Cancel", o.parts === "Curves,Axes,Graph" && o.btns.join() === "Defaults,Saved styles", JSON.stringify(o.btns));
  // A change shows at once and is kept as one undo step.
  await p.click('#pdBody [data-pdpart="graph"]'); await p.waitForTimeout(120); await p.click('#pdBody [data-pdpage="frame"]'); await p.waitForTimeout(200); await p.evaluate(() => { const d = document.querySelector('[data-pdcard="g-grid"]'); if (!d.open) d.querySelector("summary").click(); }); await p.waitForTimeout(80);
  const u0 = await p.evaluate(() => undoStack.length);
  await p.click("#pdGrid"); await p.waitForTimeout(80);
  const now = await p.evaluate(() => ({ cfg: !!plotCfg().grid, saved: !!GP().grid }));
  await p.waitForTimeout(600);
  const later = await p.evaluate(u0 => ({ saved: !!GP().grid, undo: undoStack.length - u0, pending: !!S.plotPreview }), u0);
  check("a change shows on the graph at once", now.cfg && !now.saved, JSON.stringify(now));
  check("and is kept, as one undo step, with no OK", later.saved && later.undo === 1 && !later.pending, JSON.stringify(later));
  await p.keyboard.press("Control+z"); await p.waitForTimeout(200);
  check("Ctrl+Z takes it back", await p.evaluate(() => !GP().grid));
  // A change still in its burst is saved before an undo, and the undo takes it back.
  await p.click("#pdGrid"); await p.waitForTimeout(50);
  const mid = await p.evaluate(() => { const was = !!S.plotPreview; undo(); return { was, grid: !!GP().grid, pending: !!S.plotPreview, redo: redoStack.length }; });
  check("an undo in the middle of a burst saves it, then takes it back", mid.was && !mid.grid && !mid.pending && mid.redo > 0, JSON.stringify(mid));
  // A click on the curve turns the pane to it; a double click on an axis's numbers to the axis.
  const pt = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), q = S.shownPts[Math.floor(S.shownPts.length * 0.3)]; return { x: r.x + S.geo.X(q.x), y: r.y + S.geo.Y(q.y) }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300);
  const fc = await p.evaluate(() => ({ v: "s:" + ((document.querySelector('#pdBody .fcn[aria-checked="true"]') || { dataset: {} }).dataset.pdsel), id: activeYCol().id }));
  check("a click on a curve turns the pane to the curve", fc.v === "s:" + fc.id, JSON.stringify(fc));
  const ax = await p.evaluate(() => { const r = document.querySelector('#plot rect[data-axis="y"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.dblclick(ax.x, ax.y); await p.waitForTimeout(300);
  check("a double click on an axis's numbers opens its page", await p.evaluate(() => (document.querySelector('#pdBody [data-pdpage][aria-pressed="true"]') || { dataset: {} }).dataset.pdpage === "ax:y"));
  // A number being typed survives a redraw from a save, and is kept when entered.
  await p.click('#pdBody [data-pdpart="curves"]'); await p.waitForTimeout(120); await p.click(`#pdBody .fcn[data-pdsel="${fc.id}"]`); await p.waitForTimeout(200);
  await p.fill("#pdSs", "2.5"); await p.waitForTimeout(50);
  await p.evaluate(() => { renderAll(); }); await p.waitForTimeout(100);
  const typed = await p.evaluate(() => ({ v: $("#pdSs") && $("#pdSs").value, f: document.activeElement && document.activeElement.id }));
  check("a number being typed survives a redraw from a save", typed.v === "2.5" && typed.f === "pdSs", JSON.stringify(typed));
  await p.keyboard.press("Enter"); await p.waitForTimeout(600);
  check("and is kept when entered", await p.evaluate(id => ((GP().series || {})[id] || {}).ss === 2.5, fc.id));
  // A saved style is used at once, and undone.
  const fr0 = await p.evaluate(() => GP().frame || "box");
  await p.click("#pdFormats"); await p.waitForTimeout(300);
  await p.click('.sgalpick [data-sf="b-journal"]'); await p.waitForTimeout(300);
  const st = await p.evaluate(() => ({ frame: GP().frame, pending: !!S.plotPreview }));
  check("a saved style is used at once", st.frame === "l" && !st.pending, JSON.stringify(st));
  await p.evaluate(() => { hideToast(); undo(); }); await p.waitForTimeout(200);
  check("and undone in one step", await p.evaluate(f => (GP().frame || "box") === f, fr0));
  // A colour picker over the pane keeps Escape for itself.
  await p.click('#pdBody [data-pdpart="graph"]'); await p.waitForTimeout(120); await p.click('#pdBody [data-pdpage="frame"]'); await p.waitForTimeout(200); await p.evaluate(() => { const d = document.querySelector('[data-pdcard="g-grid"]'); if (!d.open) d.querySelector("summary").click(); }); await p.waitForTimeout(80);
  const cb = await p.evaluate(() => { const e = document.querySelector("#pdBody [data-pdc]"); return e ? true : false; });
  if (cb) { await p.click("#pdBody [data-pdc] >> nth=0"); await p.waitForTimeout(200); }
  const cp = await p.evaluate(() => !!(cpOpen && cpOpen.el));
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  check("a colour picker opens from the pane and Esc closes it, the pane staying", cb && cp && await p.evaluate(() => !(cpOpen && cpOpen.el) && winOpen("format")), JSON.stringify({ cb, cp }));
  // Closing the pane saves what waits.
  await p.click("#pdGrid"); await p.waitForTimeout(50); await p.evaluate(() => closeWin("format")); await p.waitForTimeout(150);
  check("closing the pane keeps the change still in its burst", await p.evaluate(() => !!GP().grid && !S.plotPreview));
}, { name: "format pane" });

console.log("Slice 6: the status bar answers questions");
await page(async p => {
  await raman(p);
  const ro = () => p.evaluate(() => ({ t: $("#readout").textContent, cells: [...document.querySelectorAll("#readout .sb-stats > span")].map(s => s.textContent) }));
  await p.evaluate(() => focusWin("sheet")); await p.waitForTimeout(200);
  await p.click('#ws td[data-r="0"][data-ci="1"]'); await p.click('#ws td[data-r="8"][data-ci="1"]', { modifiers: ["Shift"] }); await p.waitForTimeout(200);
  const want = await p.evaluate(() => { const v = activeYCol().data.slice(0, 9), n = v.length, mu = v.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / (n - 1)); return ["N9", "Mean" + fmt(mu, 5), "SD" + fmt(sd, 5), "Min" + fmt(Math.min(...v), 5), "Max" + fmt(Math.max(...v), 5)]; });
  let r = await ro();
  check("cells selected in the worksheet: their range, N, mean, SD, minimum and maximum", r.cells[0] === "B1:B9" && JSON.stringify(r.cells.slice(1)) === JSON.stringify(want), JSON.stringify({ r, want }));
  await p.evaluate(() => openWin("stats", { render: true })); await p.waitForTimeout(300);
  const st = await p.evaluate(() => { const tr = [...document.querySelectorAll("#pane-stats table.stt tbody tr")].find(x => /^Cells B1:B9/.test(x.textContent)); return tr ? [...tr.children].slice(1, 3).map(td => td.textContent) : null; });
  check("the Statistics window has the same numbers for the cells", !!st && st[0] === "9" && want[1] === "Mean" + st[1], JSON.stringify({ st, want }));
  await p.evaluate(() => { closeWin("stats"); focusWin(winOfGraph(GID())); }); await p.waitForTimeout(200);
  const pt = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), q = S.shownPts[Math.floor(S.shownPts.length * 0.3)]; return { x: r.x + S.geo.X(q.x), y: r.y + S.geo.Y(q.y) }; });
  await p.mouse.click(pt.x, pt.y); await p.mouse.move(3, 3); await p.waitForTimeout(200);
  r = await ro(); const row = await p.evaluate(() => { const q = statRow(activeYCol(), "final", null); return ["N" + q.n, "Mean" + fmt(q.mu, 5), "SD" + fmt(q.sd, 5), "Min" + fmt(q.mn, 5), "Max" + fmt(q.mx, 5)]; });
  check("a curve selected: the Statistics window's numbers for it", r.cells[0] === "Intensity" && JSON.stringify(r.cells.slice(1)) === JSON.stringify(row), JSON.stringify({ r, row }));
  // Over the graph the readout follows the pointer; off it, the selection again.
  await p.mouse.move(pt.x + 30, pt.y - 40); await p.waitForTimeout(120); const hov = await ro();
  await p.mouse.move(3, 3); await p.waitForTimeout(120); const back = await ro();
  check("on the graph it reads the pointer, off it the selection", /^x /.test(hov.t) && back.cells[0] === "Intensity", JSON.stringify({ hov, back }));
  // A band: its area, peak, FWHM and span, as the Integrate window measures them.
  await p.evaluate(() => { addBand(510, 530); focusWin(winOfGraph(GID())); }); await p.waitForTimeout(300);
  const bb = await p.evaluate(() => { const e = document.querySelector("#plot [data-bb]"); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.click(bb.x, bb.y); await p.mouse.move(3, 3); await p.waitForTimeout(300);
  r = await ro(); const bc = await p.evaluate(() => { const q = bandCalc(activeYCol())[0].r; return { a: fmtPM(q.area, q.err), pos: fmt(q.pos, 6), w: fmt(q.fwhm, 4) }; });
  check("a band selected: area, peak, FWHM and span, the Integrate window's", /^510 – 530/.test(r.cells[0]) && r.cells.some(c => c.startsWith("Area" + bc.a)) && r.cells.some(c => c.startsWith("Peak at" + bc.pos)) && r.cells.some(c => c.startsWith("FWHM" + bc.w)) && r.cells.some(c => c.startsWith("Span20")), JSON.stringify({ r, bc }));
  // Nothing selected, nothing said.
  const empty = await p.evaluate(() => { const r = $("#plot").getBoundingClientRect(), g = S.geo; return { x: r.x + g.L + g.pw * 0.12, y: r.y + g.T + 12 }; });
  await p.mouse.click(empty.x, empty.y); await p.mouse.move(3, 3); await p.waitForTimeout(200);
  check("nothing selected, the readout is empty", (await ro()).t === "");
}, { name: "status bar" });

console.log("Slice 7: the Fit window and Results as designed");
await page(async p => {
  await raman(p);
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); chooseModel("linear"); }); await p.waitForTimeout(300);
  // The range a readout, the suggestion one word with its reason as the tooltip.
  let r = await p.evaluate(() => { const b = $("#pane-fit"), sg = b.querySelector(".msugg"), us = b.querySelector("#useSugg");
    return { n: (b.querySelector("#fwN") || {}).textContent, want: fitPoints().length + " points", view: (b.querySelector("#fwView") || {}).textContent,
      sugg: sg && sg.textContent, tip: us && us.title, name: us && MODELS[suggestModel().id].name }; });
  check("the range says how many points it holds, in a readout", r.n === r.want && r.view === "View", JSON.stringify(r));
  check("the suggestion is one word, its reason the tooltip", !!r.sugg && r.sugg === "Suggested:" + r.name && /^The data /.test(r.tip || ""), JSON.stringify(r));
  await p.click("#useSugg"); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ model: ensureDraft().model, sugg: suggestModel().id, shown: !!$("#pane-fit .msugg") }));
  check("its button chooses it, and then it says nothing", r.model === r.sugg && !r.shown, JSON.stringify(r));
  // What is set less often is folded, each fold with its present value (FRAME_SPEC U.4); the footer only its buttons.
  r = await p.evaluate(() => { const st = document.querySelector("#pane-fit .sticky");
    return { folds: [...document.querySelectorAll("#pane-fit .folds>details>summary")].map(q => [q.firstChild.textContent.trim(), q.querySelector(".sum").textContent.trim()]), open: document.querySelectorAll("#pane-fit .folds>details[open]").length,
      foot: [...st.children].map(e => e.tagName === "BUTTON" ? e.textContent.trim() : e.tagName) }; });
  check("the folds: Weights, Constraints, Intervals, On the graph, Fit control, closed, each saying what it is set to", r.open === 0 && r.folds.map(q => q[0]).join() === "Weights,Constraints,Intervals,On the graph,Fit control" && r.folds.every(q => q[1].length > 2) && r.folds[2][1] === "95%", JSON.stringify(r.folds));
  check("the footer is its buttons: Fit, 1 iteration, Guess, Done", JSON.stringify(r.foot) === JSON.stringify(["Fit", "1 iteration", "Guess", "Done"]), JSON.stringify(r.foot));
  await p.evaluate(() => runFit()); await p.waitForTimeout(500);
  // The grid: the fitted value and its error apart.
  r = await p.evaluate(() => { const th = [...document.querySelectorAll("#pane-fit .ptab.pg thead th")].map(t => t.textContent), tr = document.querySelector("#pane-fit .ptab.pg tbody tr"), f = P().fit;
    const cells = [...tr.querySelectorAll("td.res")].map(t => t.textContent); return { th, cells, want: fmtVE(f.params[0], f.errors[0]) }; });
  check("the grid has Fitted and Error in columns of their own", r.th.includes("Fitted") && r.th.includes("Error") && r.cells[0] === r.want[0] && r.cells[1] === r.want[1], JSON.stringify(r));
  // Results: value and standard error apart, derived under a group row, the sections open as chosen.
  await p.evaluate(() => { showDrawer("res"); renderResults(); }); await p.waitForTimeout(300);
  const res = () => p.evaluate(() => { const b = $("#pane-res"), t = b.querySelector(".rtab");
    return { th: [...t.querySelectorAll("thead th")].map(x => x.textContent), val: !!t.querySelector("td.val"), se: !!t.querySelector("td.se"), grp: [...t.querySelectorAll("tr.rgrp")].map(x => x.textContent),
      secs: [...b.querySelectorAll("section.rsec")].map(x => x.dataset.rd), details: b.querySelectorAll("details").length, side: [...b.querySelectorAll(".rside dt")].map(x => x.textContent), foot: !!b.querySelector(".rfoot") }; });
  r = await res();
  check("Results: Value and Standard error in columns of their own", r.th[1] === "Value" && r.th[2] === "Standard error" && r.val && r.se, JSON.stringify(r.th));
  check("derived quantities under a Derived row", r.grp.join() === "Derived", JSON.stringify(r.grp));
  check("the sections chosen are open, none behind a disclosure arrow; the table Parameter, Value, Standard error", JSON.stringify(r.secs) === JSON.stringify(["find", "resid"]) && r.details === 0 && r.th.length === 3, JSON.stringify(r));
  check("the residuals' scatter and the outlier limit sit with the statistics, no loose text at the foot", r.side.includes("Residual scatter, s") && r.side.includes("Outlier limit") && !r.foot, JSON.stringify(r.side));
  await p.evaluate(() => { showDrawer("res"); }); await p.waitForTimeout(200);
  const show = async t => { await p.click("#rShowB"); await p.waitForTimeout(150); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + t + "\\s*$") }).click(); await p.waitForTimeout(150); };
  await p.click("#rShowB"); await p.waitForTimeout(150); r = await p.evaluate(() => [...document.querySelectorAll(".menu [role^=menuitem]")].filter(q => q.getClientRects().length).map(q => q.textContent.trim() + (q.getAttribute("aria-checked") === "true" ? "+" : "-"))); await p.keyboard.press("Escape");
  check("Results' Show lists what it can show, only the residuals and Find X/Y ticked at first", JSON.stringify(r) === JSON.stringify(["Confidence intervals-", "t and p values-", "Dependency-", "Analysis of variance-", "Correlation matrix-", "Covariance matrix-", "Residual analysis+", "Find X/Y+"]), JSON.stringify(r));
  await show("Analysis of variance"); await show("Confidence intervals"); await show("Covariance matrix");
  await p.evaluate(() => showDrawer("res")); await p.waitForTimeout(200); r = await res();
  const rep = await p.evaluate(() => /% interval/.test(paramTableHtml(P().fit, true)) && /Prob &gt; \|t\|/.test(paramTableHtml(P().fit, true)) && /Dependency/.test(paramTableHtml(P().fit, true)));
  check("ticked in Show, Results lists them at once", JSON.stringify(r.secs) === JSON.stringify(["find", "anova", "cov", "resid"]) && r.th.some(t => /95% interval/.test(t)), JSON.stringify(r));
  check("the report keeps every column whatever Results shows", rep);
  check("kept for this browser", await p.evaluate(() => JSON.parse(localStorage.getItem("kurve.rshow")).anova === true));
  // Notes: one line, the number first, the fix at its end.
  await p.evaluate(() => { const c = activeYCol(), d = c.data.slice(), k = d.length >> 2; d[k] += 6000; c.data = d; save({ cols: P().cols }); showTab("fit"); runFit(); showDrawer("res"); renderResults(); }); await p.waitForTimeout(500);
  r = await p.evaluate(() => { const n = [...document.querySelectorAll("#pane-res .note")].find(x => /outlier/.test(x.textContent)); if (!n) return null;
    const pp = n.querySelector("p"); return { t: pp.textContent, tip: pp.title, acts: [...n.querySelectorAll(".acts button")].map(b => b.textContent), mask: maskOf(activeYCol()).length }; });
  check("an outlier's note is one line, number first, with Mask at its end", !!r && /^1 outlier at x = /.test(r.t) && r.t.length < 110 && r.tip.length > r.t.length && JSON.stringify(r.acts) === '["Mask"]', JSON.stringify(r));
  await p.click('#pane-res .note button[data-nact="mask"]'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const n = [...document.querySelectorAll("#pane-res .note")].find(x => /masked/.test(x.textContent)); return { mask: maskOf(activeYCol()).length, stale: n ? [...n.querySelectorAll(".acts button")].map(b => b.textContent) : null }; });
  check("Mask masks it, and the fit out of date offers Fit again", r.mask === 1 && JSON.stringify(r.stale) === '["Fit again"]', JSON.stringify(r));
  await p.click('#pane-res .note button[data-nact="fitagain"]'); await p.waitForTimeout(500);
  r = await p.evaluate(() => ({ stale: !!fitStale(P().fit), notes: [...document.querySelectorAll("#pane-res .note p")].map(x => x.textContent) }));
  check("Fit again fits again, and the note goes", !r.stale && !r.notes.some(t => /masked/.test(t)), JSON.stringify(r));
  // A peak fit: Every parameter among its switches, Remove fit with the fit's line.
  await p.evaluate(() => { S.fitMode = "peaks"; showTab("fit"); renderFit(); runPeakFinder(false); runPeakFit(); showTab("fit"); }); await p.waitForTimeout(600);
  r = await p.evaluate(() => { return { sw: rShowItems().map(q => q.label), wt: !!document.querySelector("#pane-fit .fitwt") }; });
  check("a peak fit's Show starts with Every parameter, and no weighting text in its footer", !!r.sw && r.sw[0] === "Every parameter" && r.sw.length === 9 && !r.wt, JSON.stringify(r));
}, { name: "fit and results" });

console.log("Slice 8: dialogs and windows as designed");
await page(async p => {
  // The empty desk: a headline over the empty worksheet, gone at the first press in the grid.
  let r = await p.evaluate(() => ({ shown: !$("#wsEmpty").hidden, h: $("#wsEmpty h3").textContent, imp: !!$("#wsEmptyImport"), ex: document.querySelectorAll("#wsEmpty [data-example]").length }));
  check("an empty worksheet has the headline Import data, Import… and the examples", r.shown && r.h === "Import data" && r.imp && r.ex === 4, JSON.stringify(r));
  const g = await p.evaluate(() => { const c = document.querySelector('#ws td[data-r="2"][data-ci="0"]').getBoundingClientRect(); return { x: c.x + 10, y: c.y + 8 }; });
  await p.mouse.click(g.x, g.y); await p.waitForTimeout(150);
  check("a press in the grid puts it away", await p.evaluate(() => $("#wsEmpty").hidden));
  await raman(p);
  // The import dialog: detected settings tinted, three short places, a footer of buttons.
  await p.evaluate(() => openImport("x;y\n1,5;2\n2,5;3\n3,5;4\n4,5;5\n", "a.txt")); await p.waitForTimeout(250);
  r = await p.evaluate(() => ({ det: [...document.querySelectorAll("#impSide .det")].map(e => e.id), key: !!document.querySelector("#impSide .detkey"), spelt: /detected /i.test($("#impSide").textContent),
    modes: [...document.querySelectorAll('#impSide input[name="impmode"]')].map(x => x.parentElement.textContent.trim()), foot: [...document.querySelectorAll("#impModal .sheet-f > *")].filter(e => e.tagName !== "SPAN" || e.textContent.trim()).map(e => e.textContent.trim()) }));
  check("detected settings are tinted with a Detected key, not spelt out", r.det.join() === "impDelim,impDec,impStart" && r.key && !r.spelt, JSON.stringify(r));
  check("Put it in: New sheet, Add to Sheet 1, New project; no replace among them", JSON.stringify(r.modes) === JSON.stringify(["New sheet", "Add to Sheet 1", "New project"]), JSON.stringify(r.modes));
  check("the import's footer is its buttons", JSON.stringify(r.foot) === JSON.stringify(["Cancel", "Import 2 columns"]), JSON.stringify(r.foot));
  await p.evaluate(() => { $("#impDelim").value = ","; $("#impDelim").dispatchEvent(new Event("change")); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ det: !!document.querySelector("#impDelim.det"), auto: !!$("#impDelimAuto") }));
  check("a setting chosen by hand loses its tint and offers Auto", !r.det && r.auto, JSON.stringify(r));
  await p.evaluate(() => closeImport());
  // Replacing the data is File's, behind a confirmation.
  r = await p.evaluate(() => { const it = menuItems("file").find(x => x && x.label === "Replace data…"); return { has: !!it, on: it && it.enabled !== false }; });
  check("File has Replace the data…", r.has && r.on, JSON.stringify(r));
  await p.evaluate(() => { replaceData(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ open: !$("#dlgModal").hidden, t: $("#dlgTitle").textContent, ok: $("#dlgOk").textContent }));
  await p.evaluate(() => $("#dlgCancel").click()); await p.waitForTimeout(150);
  check("it asks first", r.open && r.t === "Replace the data?" && r.ok === "Choose a file…", JSON.stringify(r));
  await p.evaluate(() => { S.impReplace = true; openImport("x;y\n1;2\n2;3\n3;4\n", "b.txt"); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ note: (document.querySelector("#impSide .impmode .note p") || {}).textContent, radios: document.querySelectorAll('#impSide input[name="impmode"]').length, mode: S.imp.mode, after: S.impReplace }));
  await p.evaluate(() => closeImport());
  check("then the dialog says it replaces everything, with no choices", r.note === "Replaces everything in this project." && !r.radios && r.mode === "replace" && !r.after, JSON.stringify(r));
  // The export: facts in read-only fields, explanations in tooltips, Cancel and Export alone.
  await p.evaluate(() => openExportFigure()); await p.waitForTimeout(150); await p.click('[data-expfmt="png"]'); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({ px: ($("#expPx") || {}).textContent, ro: !!document.querySelector("#expPx.ro"), notes: document.querySelectorAll("#expForm .pd-note, #expForm p").length, tip: document.querySelector('[data-expfmt="pdf"]').title,
    foot: [...document.querySelectorAll("#expModal .sheet-f > *")].filter(e => e.tagName !== "SPAN" || e.textContent.trim()).map(e => e.textContent.trim()) }));
  await p.evaluate(() => closeModal($("#expModal")));
  check("export: the pixels in a read-only field, no paragraphs, Cancel and Export alone", /^\d+ × \d+$/.test(r.px || "") && r.ro && !r.notes && /Vector/.test(r.tip) && JSON.stringify(r.foot) === '["Cancel","Export"]', JSON.stringify(r));
  // Preferences: grouped, System among the themes, explanations as tooltips, Done alone.
  await p.evaluate(() => openPrefs()); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ th: [...document.querySelectorAll("[data-pref-theme]")].map(b => b.textContent), h: [...document.querySelectorAll("#prefBody h3")].map(x => x.textContent), paras: document.querySelectorAll("#prefBody p.ind").length,
    foot: [...document.querySelectorAll("#prefModal .sheet-f > *")].filter(e => e.tagName !== "SPAN" || e.textContent.trim()).map(e => e.textContent.trim()) }));
  await p.evaluate(() => $("#prefDone").click());
  check("Preferences: History, Appearance (Light, Dark, System)…, Done alone", JSON.stringify(r.th) === '["Light","Dark","System"]' && r.h[0] === "History" && r.h[1] === "Appearance" && !r.paras && JSON.stringify(r.foot) === '["Done"]', JSON.stringify(r));
  // A tool window names its input: the data the step reads.
  await p.evaluate(() => openTool("smooth")); await p.waitForTimeout(250); await p.evaluate(() => applyTool()); await p.waitForTimeout(200);
  await p.evaluate(() => openTool("deriv")); await p.waitForTimeout(250);
  r = await p.evaluate(() => ({ lab: document.querySelector('label[for="tlAt"]').textContent, opts: [...document.querySelectorAll("#tlAt option")].map(o => o.textContent) }));
  await p.evaluate(() => cancelTool());
  check("a tool window's Input: Original data, or after a step", r.lab === "Input" && JSON.stringify(r.opts) === '["Original data","After smooth"]', JSON.stringify(r));
  // The Peaks window's labels: one or two words.
  await p.evaluate(() => openPeakFinder()); await p.waitForTimeout(500);
  r = await p.evaluate(() => { const b = $("#pane-peaks"); return { h: b.querySelector("h3.gh").textContent, sums: [...b.querySelectorAll("details>summary")].map(s => s.firstChild.textContent.trim()), find: $("#pkFind").textContent.trim(), add: $("#pkAddMode").textContent.trim(),
    foot: [...b.querySelectorAll(".pkfoot button")].map(x => x.textContent.trim()), rows: new Set([...b.querySelectorAll(".pkfoot button")].map(x => Math.round(x.getBoundingClientRect().top))).size,
    labs: [...b.querySelectorAll(".pfform label")].map(l => l.textContent.trim()) }; });
  check("Peaks: the table with Find and Add, then the folds Search settings, Rejected, Identify, On the graph", /^Peaks/.test(r.h) && r.sums.slice(0, 1).join() === "Search settings" && r.sums.includes("Rejected") && r.sums.includes("Identify") && r.sums.slice(-1)[0] === "On the graph" && r.find === "Find" && r.add === "Add", JSON.stringify(r));
  check("its footer Done, Fit…, Integrate, Labels…, on one row", JSON.stringify(r.foot) === '["Done","Fit…","Integrate","Labels…"]' && r.rows === 1, JSON.stringify(r));
  check("the finder's settings are one or two words each", r.labs.every(l => l.split(/\s+/).length <= 2), JSON.stringify(r.labs));
}, { name: "dialogs and windows" });

console.log("Slice 9: galleries drawn with the data");
await page(async p => {
  await p.evaluate(async () => { await loadExample("ir"); }); await p.waitForTimeout(600);
  // Plot setup: each kind a card drawn with the columns ticked; hovering one shows it in the sketch.
  await p.evaluate(() => { openPlotDlg(yCols().map(c => c.id)); }); await p.waitForTimeout(400);
  await p.click("#psuKind"); await p.waitForTimeout(200);
  let r = await p.evaluate(() => { const cs = [...document.querySelectorAll(".kindpick .pgal [data-pk]")];
    return { n: cs.length, k: PLOT_DLG_KINDS.length, drawn: cs.every(b => b.querySelector(".pgt svg path, .pgt svg rect, .pgt svg circle")), lab: cs.map(b => b.querySelector(".pgl").textContent), sel: cs.filter(b => b.getAttribute("aria-checked") === "true").map(b => b.dataset.pk) }; });
  check("Plot setup's kinds are a gallery of cards drawn with the data, opened from the Kind button", r.n === r.k && r.n >= 23 && r.drawn && r.lab[0] === "Line" && r.sel.length === 1, JSON.stringify(r));
  const sk0 = await p.evaluate(() => $("#pdlgSk").innerHTML);
  await p.hover('.kindpick [data-pk="hist"]'); await p.waitForTimeout(100); const sk1 = await p.evaluate(() => $("#pdlgSk").innerHTML);
  await p.mouse.move(4, 4); await p.waitForTimeout(100); const sk2 = await p.evaluate(() => $("#pdlgSk").innerHTML);
  check("hovering a card shows it in the sketch, leaving shows the chosen one again", sk1 !== sk0 && sk2 === sk0);
  await p.evaluate(() => $("#formCancel").click()); await p.waitForTimeout(200);
  // The colour schemes: a card each, drawn with the graph's curves; hovering previews on the graph, a click chooses.
  await p.evaluate(() => openPlotDetails(null, "colours")); await p.waitForTimeout(400);
  r = await p.evaluate(() => [...document.querySelectorAll("#pdBody [data-pdscheme]")].map(b => b.dataset.pdscheme + (b.getAttribute("aria-checked") === "true" ? "+" : "") + (b.querySelector("path") ? "" : "?")));
  check("the colour schemes are a gallery drawn with the graph's curves", JSON.stringify(r) === JSON.stringify(["kurve+", "okabe", "viridis", "mono"]), JSON.stringify(r));
  await p.hover('#pdBody [data-pdscheme="okabe"]'); await p.waitForTimeout(150);
  const hv = await p.evaluate(() => ({ cfg: plotCfg().scheme, saved: GP().scheme || "kurve" }));
  await p.mouse.move(4, 4); await p.waitForTimeout(150);
  const lv = await p.evaluate(() => ({ cfg: plotCfg().scheme || "kurve", hv: !!S.hoverPv }));
  check("hovering a scheme previews it on the graph without saving it; leaving puts it back", hv.cfg === "okabe" && hv.saved === "kurve" && lv.cfg === "kurve" && !lv.hv, JSON.stringify({ hv, lv }));
  await p.click('#pdBody [data-pdscheme="okabe"]'); await p.waitForTimeout(600);
  r = await p.evaluate(() => ({ saved: GP().scheme, on: document.querySelector('#pdBody [data-pdscheme="okabe"]').getAttribute("aria-checked") }));
  check("a click chooses it, as one undo step", r.saved === "okabe" && r.on === "true" && await p.evaluate(() => { undo(); return (GP().scheme || "kurve") === "kurve"; }), JSON.stringify(r));
  // The saved styles: the graph drawn in each; hovering previews, a click applies, Esc puts the graph back.
  await p.click("#pdFormats"); await p.waitForTimeout(900);
  r = await p.evaluate(() => [...document.querySelectorAll(".sgalpick [data-sf]")].map(b => b.dataset.sf + (b.querySelector("svg") ? "" : "?")));
  check("Saved styles opens a gallery, the graph drawn in each style", r.length >= 5 && r.every(x => !x.endsWith("?")), JSON.stringify(r));
  await p.hover('.sgalpick [data-sf="b-journal"]'); await p.waitForTimeout(200);
  const sh = await p.evaluate(() => ({ cfg: plotCfg().frame, saved: GP().frame || "box" }));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  const se = await p.evaluate(() => ({ cfg: plotCfg().frame || "box", pop: !!document.querySelector(".sgalpick") }));
  check("hovering a style previews it; Escape closes and puts the graph back", sh.cfg === "l" && sh.saved === "box" && se.cfg === "box" && !se.pop, JSON.stringify({ sh, se }));
  await p.click("#pdFormats"); await p.waitForTimeout(500); await p.click('.sgalpick [data-sf="b-journal"]'); await p.waitForTimeout(600);
  check("a click gives the graph the style", await p.evaluate(() => GP().frame === "l" && !S.hoverPv && !document.querySelector(".sgalpick")));
}, { name: "galleries" });

console.log("Slice 10: two displays");
await page(async (p, ctx) => {
  await p.evaluate(async () => { await loadExample("ir"); }); await p.waitForTimeout(600);
  const gw = await p.evaluate(() => winOfGraph(GID()));
  // Move to new window: the graph in a browser window of its own, drawn there, its button marked in the taskbar.
  const pop = ctx.waitForEvent("page"); await p.click(`#w-${gw} [data-wpop]`); const c = await pop; await c.waitForLoadState(); await p.waitForTimeout(500);
  let r = await p.evaluate(w => ({ hidden: $("#w-" + w).hidden, tk: !!document.querySelector(`.tk.away[data-tk="${w}"]`), tip: (document.querySelector(`.tk[data-tk="${w}"]`) || {}).title, front: frontWinId() !== w }), gw);
  check("Move to new window takes the graph off the desk; its taskbar button is dashed and says where it is", r.hidden && r.tk && /in a window of its own|on Display/.test(r.tip || "") && r.front, JSON.stringify(r));
  r = await c.evaluate(() => ({ t: document.querySelector(".dwin-t").textContent, svg: !!document.querySelector(".dgraph svg"), live: !document.body.classList.contains("paused"), ret: !!document.querySelector(".dwin-ret") }));
  check("the window has the strip (its name, Live, Return to desk) and the graph drawn", r.t === "Graph 1" && r.svg && r.live && r.ret, JSON.stringify(r));
  await c.setViewportSize({ width: 900, height: 600 }); await c.waitForTimeout(300);
  const box = await c.evaluate(() => { const q = document.querySelector(".dgraph").getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
  await c.mouse.move(box.x, box.y); await c.waitForTimeout(100);
  check("over the graph it reads the pointer", /^x .* · y /.test(await c.evaluate(() => document.querySelector(".dwin-msg").textContent)));
  await c.mouse.wheel(0, -300); await c.waitForTimeout(400);
  const z = await p.evaluate(() => S.view ? S.view.x1 - S.view.x0 : null);
  await c.mouse.dblclick(box.x, box.y); await c.waitForTimeout(300);
  check("the wheel zooms the graph, which the main window keeps; a double click shows it all", z > 0 && z < 250 && await p.evaluate(() => !S.view), z);
  const s0 = await c.evaluate(() => document.querySelector(".dgraph").innerHTML);
  await p.evaluate(() => { const c = activeYCol(), d = c.data.slice(); d[3] += 0.5; c.data = d; save({ cols: P().cols }); }); await p.waitForTimeout(400);
  const s1 = await c.evaluate(() => document.querySelector(".dgraph").innerHTML);
  check("a change in the main window is drawn there", s1 !== s0 && /<svg/.test(s1));
  await c.click(".dwin-ret"); await p.waitForTimeout(400);
  check("Return to desk closes it and puts the graph back", c.isClosed() && await p.evaluate(w => !$("#w-" + w).hidden && !AWAY.has(w), gw));
  // A tool window: its body mirrored, its changes sent back to the original.
  await p.evaluate(() => { S.fitMode = "curve"; showTab("fit"); chooseModel("gauss"); runFit(); showDrawer("res"); }); await p.waitForTimeout(400);
  const pop2 = ctx.waitForEvent("page"); await p.evaluate(() => detachWin("res")); const c2 = await pop2; await c2.waitForLoadState(); await p.waitForTimeout(500);
  r = await c2.evaluate(() => ({ tab: !!document.querySelector(".dwin-w .rtab"), kind: (document.querySelector("#rKind") || {}).value }));
  check("Results in its own window is the same Results", r.tab && r.kind === "raw", JSON.stringify(r));
  await c2.selectOption("#rKind", "stud"); await p.waitForTimeout(400);
  check("a list changed there changes Results here, and both show it", await p.evaluate(() => resKind()) === "stud" && await c2.evaluate(() => document.querySelector("#rKind").value) === "stud");
  await c2.click("#rCopy").catch(() => {}); await p.waitForTimeout(300);
  check("a button pressed there runs here, and its message shows there", /copied/i.test(await c2.evaluate(() => document.querySelector(".dwin-msg").textContent)));
  r = await p.evaluate(() => { const its = menuItems("window").filter(x => x && x.label); const f = l => its.find(x => x.label === l); return { move: !!f("Move to new window"), ret: f("Return all windows") && f("Return all windows").enabled !== false, item: (its.find(x => /^Results/.test(x.label)) || {}).note }; });
  check("the Window menu: Move to new window, Return all to desk, and where Results is", r.move && r.ret && /own|Display/.test(r.item || ""), JSON.stringify(r));
  await c2.close(); await p.waitForTimeout(1400);
  check("closed by the user, it comes back to the desk", await p.evaluate(() => !AWAY.has("res") && winOpen("res") && !$("#w-res").hidden));
  // The main window gone: the detached one pauses, and Reconnect asks to be served again.
  const pop3 = ctx.waitForEvent("page"); await p.evaluate(w => detachWin(w), gw); const c3 = await pop3; await c3.waitForLoadState(); await p.waitForTimeout(300);
  await p.reload(); await ready(p); await c3.waitForTimeout(1600);
  const paused = await c3.evaluate(() => document.body.classList.contains("paused"));
  await c3.click('[data-dw="reconnect"]'); await c3.waitForTimeout(1500);
  check("with the main window gone it says Paused; Reconnect makes it live again", paused && await c3.evaluate(() => !document.body.classList.contains("paused")) && await p.evaluate(w => AWAY.has(w), gw), paused);
  await c3.close().catch(() => {});
}, { name: "two displays" });

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
