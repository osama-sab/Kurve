/* ImageJ's Process › FFT on a confocal scan (FIJI_SPEC F.2, the user's request of 17.12: "I cannot find FFT"). A person opens qudi's
   scan of NV centres, makes its FFT from the window's Process menu, reads a frequency's period off the spectrum, inverts the
   spectrum back to the scan, draws an oval round its middle and keeps only that (a low pass), runs the Bandpass filter through its
   dialog, correlates the scan with itself by FD Math (the peak at no offset), swaps the quadrants, undoes it, and reloads.
   Usage: node tools/flows/fft.mjs [kurve.html] */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here } from "./lib.mjs";

const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const { check, page, done, ready } = await start();

const num = t => parseFloat(String(t).replace(/−/g, "-").replace(/[^\d.eE+-].*$/, ""));
// The analyses of a kind and op, newest last, with the matrix each made.
const anas = (p, kind) => read(p, kind => (P().ana || []).filter(a => a.kind === kind).map(a => {
  const b = (P().mats || []).find(b => b.id === (a.out && a.out.mat)), s = b && b.sheets[0];
  return { id: a.id, op: a.p.op, bid: b && b.id, name: s && s.name, nx: s && s.nx, ny: s && s.ny, x: s && s.x, y: s && s.y, xname: s && s.xname, xunit: s && s.xunit, rows: (a.res && a.res.report && a.res.report.sections[0].tables[0].rows) || [], err: a.res && a.res.err };
}), kind);
const scan = p => read(p, () => { const s = P().mats[0].sheets[0]; return { bid: P().mats[0].id, nx: s.nx, ny: s.ny, x: s.x, y: s.y, z: s.z, name: s.name }; });
const zOf = (p, bid) => read(p, bid => { const b = (P().mats || []).find(b => b.id === bid); return b ? b.sheets[0].z : null; }, bid);
const win = (p, bid) => p.locator(`#w-mx-${bid}`);
// A matrix's window brought forward by its taskbar button (unless it is in front already: a click there would minimise it).
async function toFront(p, bid) {
  const b = p.locator(`.tk[data-tk="mx-${bid}"]`);
  if (!/\bfront\b/.test(await b.getAttribute("class") || "")) { await b.click(); await W(p, 400); }
}
// The window's Process menu, then FFT's submenu and one of its items by its words exactly.
async function fftItem(p, bid, words) {
  await win(p, bid).locator("[data-mxproc]").click(); await W(p, 250);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*FFT\s*$/ }).last().hover(); await W(p, 350);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$") }).last().click(); await W(p, 900);
}
// Where a cell of a window's image is on the screen (its middle).
const cellAt = (p, bid, r, c) => read(p, ([bid, r, c]) => {
  const box = document.querySelector(`#w-mx-${bid} .mximg`), g = box && box._g; if (!g) return null; const b = box.getBoundingClientRect();
  const i = g.fx ? g.nx - 1 - c : c, j = g.fy ? g.ny - 1 - r : r; return { x: b.left + g.tx + (i + 0.5) * g.mx, y: b.top + g.ty + (j + 0.5) * g.my };
}, [bid, r, c]);
const rowsOf = rows => Object.fromEntries(rows.map(e => [e[0], e[1]]));

await page("The FFT of a confocal scan: its spectrum read, inverted, filtered by a region, the bandpass, FD Math", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const S0 = await scan(p), N = S0.nx, pw = (S0.x.b - S0.x.a) / (S0.nx - 1), ph = (S0.y.b - S0.y.a) / (S0.ny - 1);
  check("the scan opens: 64 × 64 cells of 8 µm", N === 64 && S0.ny === 64 && Math.abs(pw - 8 / 63) < 1e-12, `${N} ${pw}`);

  // Process › FFT › FFT from the scan's window
  await fftItem(p, S0.bid, "FFT");
  let F = (await anas(p, "ijfft")).pop();
  check("Process › FFT › FFT makes a new matrix, its name the scan's with _FFT, 64 × 64", F && F.op === "ps" && F.nx === 64 && F.ny === 64 && /_FFT$/.test(F.name), JSON.stringify(F && { op: F.op, n: F.name, nx: F.nx, err: F.err }));
  check("its window opens in front", await p.locator(`.tk[data-tk="mx-${F.bid}"]`).getAttribute("class").then(c => /\bfront\b/.test(c)));
  check("numbered in cycles per µm, zero at its middle: X from −1/(2 pw) to (N/2 − 1)/(N pw), Y from −(N/2 − 1)/(N ph) to 1/(2 ph)",
    Math.abs(F.x.a + 0.5 / pw) < 1e-12 && Math.abs(F.x.b - (N / 2 - 1) / (N * pw)) < 1e-12 && Math.abs(F.y.a - (1 - N / 2) / (N * ph)) < 1e-12 && Math.abs(F.y.b - 0.5 / ph) < 1e-12, JSON.stringify([F.x, F.y]));
  check("its axes say x frequency in µm⁻¹", F.xname === "x frequency" && F.xunit === "µm⁻¹", `${F.xname} ${F.xunit}`);
  const say = await read(p, bid => document.querySelector(`#w-mx-${bid} .mximg`).getAttribute("aria-label"), F.bid);
  check("the image's axes are titled so", /axes: x frequency \(µm⁻¹\)/.test(say) && /y frequency/.test(say), say);
  const Fz = await zOf(p, F.bid), mid = (N / 2 - 1) * N + N / 2;
  check("the zero frequency (the mean) is the brightest cell, at the middle, 254 as ImageJ's FFT window scales it", Fz[mid] === 254 && Fz.every(v => v <= 254 && v >= 1), `${Fz[mid]}`);
  const rr = rowsOf(F.rows);
  check("its report says the frequency step and the highest frequency", /^0\.12304/.test(rr["Frequency step"]) && /^3\.9375 µm⁻¹/.test(rr["Highest frequency"]), JSON.stringify(rr));

  // The readout over the spectrum: a frequency's period and direction
  let at = await cellAt(p, F.bid, N / 2 - 1, N / 2 + 8); await p.mouse.move(at.x, at.y); await W(p, 300);
  let rd = await win(p, F.bid).locator(".mxread").innerText();
  check(`over the spectrum the readout gives the period: eight steps right of the middle is a period of N pw/8 = ${(N * pw / 8).toFixed(4)} µm along X (θ 0°)`, Math.abs(num(rd.split("period ")[1]) - N * pw / 8) < 5e-4 && /θ 0°/.test(rd), rd);
  at = await cellAt(p, F.bid, N / 2 - 1 + 8, N / 2); await p.mouse.move(at.x, at.y); await W(p, 300);
  rd = await win(p, F.bid).locator(".mxread").innerText();
  check("eight steps up is the same period along Y (θ 90°)", /θ 90°/.test(rd), rd);

  // Inverse FFT with nothing drawn: the scan back
  await fftItem(p, F.bid, "Inverse FFT");
  let I = (await anas(p, "ijfft")).filter(a => a.op === "ifft").pop();
  const Iz = await zOf(p, I && I.bid);
  let dmax = 0, zmax = 0; S0.z.forEach((v, i) => { dmax = Math.max(dmax, Math.abs(v - Iz[i])); zmax = Math.max(zmax, Math.abs(v)); });
  check("Inverse FFT with nothing drawn gives the scan back, 64 × 64 at its own positions, to single precision", I && I.nx === 64 && JSON.stringify(I.x) === JSON.stringify(S0.x) && dmax / zmax < 1e-6, `${dmax / zmax}`);

  // An oval round the spectrum's middle, kept: a low pass
  await toFront(p, F.bid);
  await win(p, F.bid).locator('[data-mxt="oval"]').click(); await W(p, 250);
  const a0 = await cellAt(p, F.bid, N / 2 - 1 - 6, N / 2 - 6), a1 = await cellAt(p, F.bid, N / 2 - 1 + 6, N / 2 + 6);
  await p.mouse.move(a0.x, a0.y); await p.mouse.down(); await p.mouse.move((a0.x + a1.x) / 2, (a0.y + a1.y) / 2, { steps: 4 }); await p.mouse.move(a1.x, a1.y, { steps: 4 }); await p.mouse.up(); await W(p, 400);
  await fftItem(p, F.bid, "Inverse FFT");
  check("Inverse FFT with an oval drawn asks what to do with it", await p.locator("#ifW").isVisible() && /oval/.test(await p.locator("#ifW option").first().innerText()));
  await p.selectOption("#ifP", "pass"); await p.click("#formOk"); await W(p, 1200);
  I = (await anas(p, "ijfft")).filter(a => a.op === "ifft").pop();
  const Lz = await zOf(p, I.bid), rI = rowsOf(I.rows);
  const rough = z => { let t = 0; for (let r = 0; r < N; r++) for (let c = 1; c < N; c++) t += (z[r * N + c] - z[r * N + c - 1]) ** 2; return t; };
  const mean = z => z.reduce((a, b) => a + b, 0) / z.length;
  check("its report names one region kept", /^1, \d+ cells of the transform, kept/.test(rI["Regions"]), rI["Regions"]);
  check(`kept, the middle passes the scan smoothed: its cell-to-cell changes ${(rough(Lz) / rough(S0.z)).toFixed(3)} of the scan's, its mean the scan's`, rough(Lz) < 0.3 * rough(S0.z) && Math.abs(mean(Lz) - mean(S0.z)) < 1e-3 * mean(S0.z), `${rough(Lz) / rough(S0.z)} ${mean(Lz)} ${mean(S0.z)}`);

  // The Bandpass filter through its dialog
  await toFront(p, S0.bid);
  await fftItem(p, S0.bid, "Bandpass filter…");
  check("Bandpass filter… opens its dialog with ImageJ's sizes and says the size it works on", await p.locator("#aFTl").inputValue() === "40" && /Worked on 128 × 128 cells/.test(await p.locator("#aFTmsg").innerText()), await p.locator("#aFTmsg").innerText());
  await p.fill("#aFTl", "20"); await p.fill("#aFTs", "2"); await W(p, 200); await p.click("#formOk"); await W(p, 1500);
  const B = (await anas(p, "ijfft")).filter(a => a.op === "bandpass").pop(), Bz = await zOf(p, B && B.bid);
  check("a bandpassed scan of 64 × 64, at the scan's positions, its report the sizes typed", B && B.nx === 64 && JSON.stringify(B.y) === JSON.stringify(S0.y) && /^20 cells/.test(rowsOf(B.rows)["Large structures down to"]) && /^2 cells/.test(rowsOf(B.rows)["Small structures up to"]), JSON.stringify(B && B.rows));
  check("the bandpass keeps the emitters and takes the noise down", Bz && rough(Bz) < rough(S0.z), Bz && `${rough(Bz) / rough(S0.z)}`);

  // FD Math: the scan correlated with itself, its peak at no offset
  await toFront(p, S0.bid);
  await fftItem(p, S0.bid, "FD Math…");
  check("FD Math… offers the scan as both images (the spectra made from it are not its partner)", await p.locator("#aFDa").inputValue() === await p.locator("#aFDb").inputValue());
  await p.click("#formOk"); await W(p, 1500);
  const C = (await anas(p, "ijfdmath")).pop(), hi = rowsOf(C.rows)["Highest at"];
  check(`correlated with itself the highest cell is at no offset: ${hi}`, /^0 µm in X, 0 µm in Y/.test(hi) && C.xname === "x offset" && C.xunit === "µm", `${hi} ${C.xname} ${C.xunit}`);

  // Swap quadrants, undone
  await toFront(p, S0.bid);
  const nA = (await read(p, () => P().ana.length)), nM = await read(p, () => P().mats.length);
  await fftItem(p, S0.bid, "Swap quadrants");
  const Sw = (await anas(p, "ijfft")).filter(a => a.op === "swap").pop(), Swz = await zOf(p, Sw.bid);
  let same = true; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (Swz[((r + N / 2) % N) * N + (c + N / 2) % N] !== Math.fround(S0.z[r * N + c])) same = false;
  check("Swap quadrants moves each cell by half the size both ways", same);
  await p.keyboard.press("Control+z"); await W(p, 700);
  check("one undo takes the swap and its matrix back", await read(p, () => P().ana.length) === nA && await read(p, () => P().mats.length) === nM && !await p.locator(`#w-mx-${Sw.bid}`).count());

  // A value of the scan changed: the spectrum follows
  const before = await zOf(p, F.bid);
  const pk = await read(p, () => { const s = P().mats[0].sheets[0]; let k = 0; s.z.forEach((v, i) => { if (v > s.z[k]) k = i; }); return k; });
  await toFront(p, S0.bid);
  await win(p, S0.bid).locator('[data-mxv="cells"]').click(); await W(p, 300);
  await win(p, S0.bid).locator(".mxval").click(); await win(p, S0.bid).locator(".mxval").fill("0"); await win(p, S0.bid).locator(".mxval").press("Enter"); await W(p, 1200);
  const after = await zOf(p, F.bid);
  check("a cell of the scan typed over: the spectrum is worked out again", after && before && after.some((v, i) => v !== before[i]), pk);

  // A reload: every result kept
  await p.reload(); await ready(p); await W(p, 800);
  const back = await read(p, () => ({ ana: P().ana.filter(a => a.kind === "ijfft" || a.kind === "ijfdmath").length, mats: P().mats.length }));
  check("after a reload the FFT, two inverses, the bandpass and the correlation are there, each with its matrix", back.ana === 5 && back.mats === 6, JSON.stringify(back));
});

await page("From Analyze › Image › FFT, and a matrix that is not a power of two", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  await p.click('.titlebar .mb[data-menu="analyze"]'); await W(p, 250);
  for (const w of ["Image", "FFT"]) { await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: new RegExp("^\\s*" + w + "\\s*$") }).last().hover(); await W(p, 350); }
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*FFT options…\s*$/ }).last().click(); await W(p, 600);
  check("FFT options… opens the dialog on the raw power spectrum", await p.locator("#aFTo").inputValue() === "raw");
  await p.selectOption("#aFTo", "fht"); await W(p, 200); await p.click("#formOk"); await W(p, 1300);
  const H = (await anas(p, "ijfft")).pop();
  check("the Hartley transform as a matrix of its own", H && H.op === "fht" && H.nx === 64 && /_FHT$/.test(H.name), JSON.stringify(H));
  // a matrix of 40 × 30 by New matrix…: padded with its mean to 64
  await p.click('.titlebar .mb[data-menu="data"]'); await W(p, 250);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Matrix\s*$/ }).last().hover(); await W(p, 350);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*New matrix…\s*$/ }).last().click(); await W(p, 500);
  await p.fill("#mnR", "30"); await p.fill("#mnC", "40"); await p.fill("#mnX1", "40"); await p.fill("#mnY1", "30"); await p.fill("#mnV", "sin(x/3)+cos(y/5)"); await p.click("#formOk"); await W(p, 1000);
  const bid = await read(p, () => P().mats[P().mats.length - 1].id);
  await fftItem(p, bid, "FFT");
  const F = (await anas(p, "ijfft")).pop();
  check("a 30 × 40 matrix's FFT is 64 × 64, as ImageJ pads it", F && F.nx === 64 && F.ny === 64 && /the matrix at its top left on its mean/.test(rowsOf(F.rows)["Transformed"]), JSON.stringify(F && F.rows));
  await toFront(p, bid);
  await win(p, bid).locator("[data-mxproc]").click(); await W(p, 250);
  await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*FFT\s*$/ }).last().hover(); await W(p, 350);
  const sw = p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Swap quadrants\s*$/ }).last();
  check("Swap quadrants is not offered for a matrix that is not square, and says why", await sw.isDisabled() && /square/.test(await sw.getAttribute("title")));
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
});

await page("At phone width the FFT is made and read", async p => {
  await pickFiles(p, [NV]); await W(p, 1500);
  const S0 = await scan(p);
  await fftItem(p, S0.bid, "FFT");
  const F = (await anas(p, "ijfft")).pop();
  check("the spectrum's window opens at 390 px", F && await win(p, F.bid).isVisible());
  check("nothing wider than the screen", await read(p, () => document.documentElement.scrollWidth <= window.innerWidth + 1));
}, { vw: { width: 390, height: 844 } });

await done();
