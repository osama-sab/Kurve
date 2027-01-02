/* How fast a person finds a command (ux/spec/FRAME_SPEC.md, the user's word of 26.12: "the ability to find a functionality in the most
   efficient way is really important"). Each line is what somebody coming from Origin, Excel, Prism or Fiji calls a thing, and the command
   that does it. For each: where Find a command (Ctrl+K) puts it in the list as it is shown, how many times the same command is listed, and
   how many clicks it is from the menu bar. With a graph in front, and with a scan in front.
     node tools/ux/find.mjs [kurve.html] [--list] [--held]      --list prints every line, not only those not found first; --held the second list
   The words were written before the first run and are not changed to suit the answers; a command that is renamed changes its name here. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { start, read, W, pickFiles, here } from "../flows/lib.mjs";

const G = `
linear fit | Curve fit
fit gaussian | Curve fit, Peak fit
nonlinear curve fit | Curve fit
exponential decay fit | Curve fit
smooth | Smooth
moving average | Smooth
savitzky golay | Smooth
subtract background | Subtract baseline
remove baseline | Subtract baseline
differentiate | Derivative
area under curve | Integrate
find peaks | Peaks, Find peaks
normalize | Normalize
fourier transform | FFT
log scale | Log Y, Y scale, Logarithmic
error bars | Plot setup, Error bars
legend | Legend style, Place, Legend, Emptiest corner, Add a legend title, Legend position
axis title | X axis, Y axis, Axis titles
axis range | X axis, Y axis
line colour | Curve style, By column, Lines and symbols, Curves, Colours, Each column's own colour, Distinct, then dashed
export png | Graph as PNG, PNG, Graph (.png)
save image | Graph as PNG, Graph for a paper or slides, PNG, Export figure, Graph (.png)
copy graph | Copy the graph as a picture, Copy graph
save project | Save to a file, Save project
open project | Open a project file, Open project
save as | Save a copy to a file, Save a copy, Save project
new sheet | New sheet, A sheet
add column | Add a column, Add column, A column at the end, Column at the end, Column to the right, Column to the left, Column right, Column left, Column
insert row | Row above, Row below, 200 rows above, 200 rows below
delete column | Columns, Column, Column B, Column C, 2 columns, Delete column, Columns B-C
set column values | Set column values, Column formula, Formula
sort | Ascending, Sort ascending, Sort
filter rows | Filter, Filter by column C, Filter column C
t test | t tests, t test
anova | One-way ANOVA
standard deviation | Statistics on columns, Quick statistics, Descriptive statistics, Column statistics
correlation | Correlation
pca | Principal component analysis
histogram | Histogram
box plot | Box chart
contour plot | Contour, Contour map, Contour map against the series, Contour map of the series, Map, Heat map, Filled contours
3d surface | 3D surface, A 3D surface
merge graphs | Combine graphs, A figure of panels, Figure of panels
two y axes | Two Y axes
zoom | Zoom, Zoom in, Zoom (drag a box)
reset zoom | Show all the data, Show all
undo | Undo
convert units | Convert X units
mask points | Mask points on the graph, Mask points
outliers | Outliers
interpolate | Interpolate
report | Report, Report (.html)
dark mode | Dark
shortcuts | Keyboard shortcuts
raman shift | Wavelength to Raman shift
cosmic rays | Remove cosmic-ray spikes, Remove spikes
calibrate | Calibrate X on reference peaks, Calibrate X, Energy calibration, Calibrate on reference peaks
fit all curves | Fit every column, Fit all columns
graph template | Save this graph as a template, Save graph as template, Save as template
pivot table | Pivot table
transpose | Transpose
import excel | Import data, Import
import folder | Import a folder, Import folder
import filter | Import settings
batch figures | Save as loop
macro | Save as loop
recipe | Save as loop
automate | Save as loop
file format | Import settings
wavelet | Wavelet transform, Wavelet denoising, Continuous wavelet transform, Continuous transform, Discrete transform, Denoise
add text | Text, Text (click the graph)
vertical line | Vertical line
rename project | Rename the project, Rename project
residuals | Show residuals, Residuals
confidence band | 95% confidence band, Confidence band
multiple regression | Multiple regression
divide by reference | Subtract or divide by another column, Column arithmetic
average curves | Average with other columns, Average columns
heat map | Heat map, Map
`, S = `
brightness contrast | Brightness/Contrast, Brightness and contrast
lookup table | Grays, Fire, Lookup tables, Lookup table
threshold | Threshold
gaussian blur | Gaussian blur
median filter | Median
subtract background | Subtract background
fft | FFT
find maxima | Find maxima
measure | Measure
set scale | Set scale
scale bar | Scale bar
analyze particles | Analyze particles
line profile | Plot profile, Profile, Profile with errors
plot profile | Plot profile, Profile
roi manager | ROI Manager
crop | Crop
duplicate | Duplicate
rotate | Rotate
z project | Z project
histogram | Histogram
image calculator | Image calculator
surface plot | Surface plot, A 3D surface, 3D surface
save tiff | TIFF, Save as a TIFF, Save as a TIFF (.tif), Matrix for ImageJ, Matrix for ImageJ (.tif), TIFF (.tif), Save as TIFF
make binary | Make binary
watershed | Watershed
set measurements | Set measurements
clear results | Clear results
montage | Make montage
reslice | Reslice
images to stack | Images to stack
orthogonal views | Orthogonal views
xz view | Orthogonal views
measure every slice | Measure stack
substack | Make substack
concatenate | Concatenate
join stacks | Concatenate
flip z | Reverse
process folder | Batch
apply to all images | Batch
macro | Batch
mask out the rest | Clear outside
erase part of image | Clear
negative image | Invert
fourier mask | Custom filter
zoom to selection | To selection
clear outside | Clear outside
number the slices | Label
3d median | Median 3D
psf | Objective test
fwhm | Objective test, Profile across a width, Profile with errors
resolution of the objective | Objective test
fit spots | Spots, Fit spots
trackmate | Spots of a size, Detect spots
coloc 2 | Colocalization
manders | Colocalization
compare two channels | Colocalization
drift | Shift between scans, Scan shift, Follow spots
adaptive threshold | Local threshold
uneven background | Local threshold, Subtract background, Detect spots
saturation power | Objective test
shot noise | Measure with errors, Profile with errors, Measure a region, Profile across a width, Spots, Objective test, Fit spots
invert | Invert, Inverted, Invert table
colour bar | Colour bar, Calibration bar
axes | Axes
merge channels | Channels, Channels (colours), Composite, Show as a composite, Channels as colours
fit window | To fit, Fit
undo | Undo
draw a circle on the scan | Drawing tools
draw an arrow | Drawing tools
write on the image | Drawing tools
highlighter | Drawing tools
play the stack | Start animation
pause | Start animation
export images separately | Image sequence
export png | PNG, Save as a PNG, PNG (.png), Save as PNG
convolve | Convolve
edge detection | Find edges
analyze gel | Select first lane, Plot lanes
noise | Add noise, Add specified noise
`;

/* Held out (written 26.12, before the search was given any of people's words, and looked at only when a slice is done): what the search
   finds that it was not taught. */
const G2 = `
scatter plot | Symbols
bar chart | Columns
pie chart | Pie chart
waterfall | Offset (waterfall), Waterfall
tick labels | X axis, Y axis
font size | Text and fonts, Text, Text styles, Normal, Small, Large
save figure | Graph for a paper or slides, Export figure, Graph as PNG, PNG, Graph as SVG, SVG
export csv | Processed data and fit as CSV, Original data as CSV, Every column's processed data as CSV, Data and fit (.csv), Original data (.csv), All processed columns (.csv)
new project | New project
delete project | Delete the project, Delete project
copy results | Copy the results table, Copy results
low pass filter | FFT filter, Filter (designed), Digital filter
power spectrum | Power spectrum (Welch), Power spectrum
autocorrelation | Correlation, Cross-correlation, Auto- and cross-correlation
detrend | Linear detrend
cumulative sum | Cumulative integral
chi square test | Counts in tables, Contingency tables
wilcoxon | Wilcoxon signed-rank
linear regression | Curve fit, Multiple regression, Linear model
baseline correction | Subtract baseline
hide column | Hide the selected column, Hide column, Hide columns, Hide 2 columns
find and replace | Find
wavelength to wavenumber | Convert X units, Wavelength to Raman shift
peak area | Integrate, Peak fit
crop data | Crop
remove duplicates | Duplicate rows, Average duplicate X, Remove duplicates
arrow | Arrow (drag on the graph), Arrow
preferences | Preferences
project explorer | Project Explorer
where does this graph come from | Related
source data | Related
tile windows | Tile, Side by side
`, S2 = `
zoom in | In, Zoom in
flip | Flip horizontally
invert lut | Inverted, Invert table, Invert
calibration bar | Calibration bar
grid | Grid lines, Grid
label particles | Label
otsu | Threshold
rolling ball | Subtract background
sharpen | Sharpen
unsharp mask | Unsharp mask
skeletonize | Skeletonize
average projection | Z project
signal to noise | Measure a region, Measure with errors, Spots, Fit spots, Spots of a size, Detect spots
point spread function | Objective test
compare two scans | Objective test, Shift between scans, Scan shift
count emitters | Spots, Fit spots, Spots of a size, Detect spots, Find maxima, Objective test
open picture | Open image
open tiff | Open image, Import
image sequence | Open image, Image sequence
straighten | Straighten
macro | Macro
rename | Rename
`;
const lines = t => t.trim().split("\n").map(l => { const [q, a] = l.split(" | "); return { q: q.trim(), want: a.split(",").map(s => s.trim().toLowerCase()) }; });
// a comma belongs to a label in one case
const fix = L => L.map(l => { const i = l.want.indexOf("distinct"); if (i >= 0) l.want.splice(i, 2, "distinct, then dashed"); return l; });
const bare = s => s.replace("Columns B, C", "Columns B-C").replace(/…$/, "").replace(/\s*\((drag|click)[^)]*\)$/, "").trim().toLowerCase();
const NV = ["20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat", readFileSync(join(here, "..", "ref", "qudi", "nv", "20261120-1405-31_confocal_xy_image_Dev1Ctr0.dat"), "utf8")];
const all = process.argv.includes("--list"), held = process.argv.includes("--held"), out = {};
const { page, check, done } = await start();
for (const [name, L] of held ? [["held out: a graph in front", lines(G2)], ["held out: a scan in front", lines(S2)]] : [["a graph in front", fix(lines(G))], ["a scan in front", lines(S)]]) await page(name, async p => {
  if (/scan/.test(name)) { await pickFiles(p, [NV]); await W(p, 1300); }
  else { await pickFiles(p, [["two.csv", "Wavenumber (cm-1),Sample A,Sample B\n" + Array.from({ length: 200 }, (_, i) => { const x = 400 + i, g = c => 100 * Math.exp(-((x - c) ** 2) / 80) + 5; return [x, g(480).toFixed(3), g(520).toFixed(3)].join(","); }).join("\n")]]); await W(p, 600);
    await p.click("#impGo"); await W(p, 1000); await p.locator('#ws th.ch[data-ch="1"]').click(); await p.locator('#ws th.ch[data-ch="2"]').click({ modifiers: ["Shift"] }); await W(p, 200);
    await p.click("#wsPlotBtn"); await W(p, 300); await p.locator(".menu:visible [role^=menuitem]").filter({ hasText: /^\s*Line\s*$/ }).last().click(); await W(p, 900);
    if (!await read(p, () => graphIds().length)) throw new Error("no graph was plotted"); }
  await p.keyboard.press("Control+k"); await W(p, 200); let first = 0, three = 0, dup = 0, clicks = 0, no = 0;
  for (const l of L) { await p.fill("#cmdkQ", l.q); const R = await p.evaluate(() => [...document.querySelectorAll("#cmdkL .cmdk-i")].map(e => [e.querySelector(".lab").textContent, e.querySelector(".where").textContent, e.classList.contains("off")]));
    const hit = R.map((r, i) => [i, r]).filter(([, r]) => l.want.some(w => { const b = bare(r[0]); return b === w || (/^undo/.test(b) && w === "undo"); })), at = hit.length ? hit[0][0] + 1 : 0, same = hit.filter(([, r]) => bare(r[0]) === bare(hit[0][1][0])).length;
    if (at === 1) first++; if (at && at <= 3) three++; if (!at) no++; else { dup += same - 1; clicks += Math.min(...hit.map(([, r]) => r[1].split(" › ").length)) + 1; }
    if (all || at !== 1) console.log(`  ${at ? String(at).padStart(2) : " –"}  ${l.q.padEnd(28)} ${at ? hit[0][1][1] + " › " + hit[0][1][0] + (same > 1 ? "  (listed " + same + " times)" : "") : "not found; first: " + (R[0] ? R[0][1] + " › " + R[0][0] : "nothing")}`); }
  const n = L.length; out[name] = { n, first, three, no }; console.log(`  = ${name}: ${n} searches; first in the list ${first} (${Math.round(100 * first / n)} %), in the first three ${three} (${Math.round(100 * three / n)} %), not found ${no}; the same command listed again ${dup} times; ${(clicks / (n - no)).toFixed(2)} clicks from the menu bar`);
  check(`${name}: nine in ten answered first, none missing but one`, first / n >= 0.9 && no <= 1, `${first} of ${n}, ${no} not found`);
}, { vw: { width: 1440, height: 900 } });
await done();
