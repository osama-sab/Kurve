# Kurve: collaborative Origin-style data analysis

Single-file web app (`kurve.html`): HTML, CSS and vanilla JS, no build step, no dependencies
besides Google Fonts (and their TrueType copies on jsDelivr, from Fontsource, for the fonts a PDF
embeds; offline the standard fonts stand in). Open the
file in a browser to run it. The file uses CRLF line endings;
keep them (see the rules at the end). **DESIGN.md** records why the interface looks and
behaves as it does (contrast, menus, typing, the worksheet's conventions); every round that
changes the interface updates it with the decision and the reason. **PLAN.md** is the plan at
a glance (where it stands, what waits for a decision, every change to it newest first): a change
to a plan (a spec in `ux/spec/`, the roadmap here) adds one line at the top of its Changes, with
*Read* (the section, by its anchor) and *Diff* (the commit, added by the next commit), and the
commit's message begins `Plan:`.

## The screen

A desktop-style frame, top to bottom: a title bar with the **menus** of the document in front (`ux/spec/FRAME_SPEC.md`:
over a graph or a worksheet File, Edit, Data, Plot, Analyze, Figure, Export, Window, Help, in the order of the work: Data prepares,
Plot makes and looks, Analyze measures, Figure styles, Export saves; over a scan File, Edit, Image, Process, Analyze, Plugins,
Confocal, Window, Help: Fiji's, in Fiji's order, and Kurve's own instruments under Confocal; the tree is `ux/spec/menus-after.txt`; each short, its kinds opening side submenus on
hover, and a tool opening its dialog) and the project name, a field (click to rename; the arrow
beside it switches, creates and deletes projects); a **toolbar** (Import, Export, undo/redo,
the pointer tools Zoom / Pan / Mask / Lasso (points selected by drawing round them) / Label / Arrow / Shape (a box or an ellipse, chosen from its menu) / Comment (in a
shared project only) / Reader / X–Y lines, show-all, and the Reverse X / Log Y / Grid toggles, off until there is data, the
graph's group (`.tg`) only while a graph is on the desk; with a scan in front its group (`.tm`) stands there instead: the scan's
thirteen tools, Fit to window, the switches Contrast, Threshold, Selections and Objective, and Plot; it keeps to one row, dropping labels
in stages while it would wrap, `fitToolbar`; the Project Explorer's switch stands first on it only on a phone and on the floating desk); the **Project Explorer** docked at the desk's left
(the project as a tree, as Origin's: folders and subfolders of your own, the workbooks with their sheets
(not the files' columns again: the worksheet shows them), every graph, closed ones marked hidden,
and the trend graphs; beside the documents from 1100 px, 220 px wide, its edge drags; while a tool window needs its room, or folded
by Alt+1, a strip of icons, FRAME_SPEC 6.3);
the **desk**; and a **status bar**
(four places: what the commands act on, *Working on …*; the tool's hint, or the last message for a few seconds; the reading: the
pointer's place, else the numbers of what is selected, else the points and the fit; the save state). A gear at the title bar's right
opens **Preferences** (File › Preferences…, Ctrl+,): whether a history of
changes is kept (off, nothing but errors is logged), the theme, the style, animations, how text
is typed (formatted or LaTeX), what opens after an import, and the errors met, all kept per browser. Window › Appearance picks
light or dark, and the look of the interface: **Bench** (the default: IBM Plex,
blue for everything you can change) or **Graphite** (Geist, black and white, blue only for the
keyboard focus). Both are remembered per browser; neither changes the graph's colours. Both are
made for screens with little contrast: a desk darker than its windows, dark window edges, the
front window's title bar filled, and whatever is on, chosen or in front filled rather than
tinted (DESIGN.md; `tools/contrast-test.mjs` checks the ratios).

**The project's documents are tabs** (FRAME_SPEC §6, U.5, 26.12): workbooks, graphs, figures, trend graphs and matrix books, in one *pane* or
several beside and above each other, each pane a row of tabs (36 px: the kind's icon, the name, a ×; *n more* past what fits; +; at the right the
document's own buttons) over one document in sight. A new document opens beside its own kind, the first graph beside the worksheet; a tab
dragged onto an edge of a pane splits it, along a row or into another moves it, out of the browser gets a window of its own; the lines between
panes are dragged. Closing a tab is no change of the project (*Undo* in its message, Window › Layout › Undo layout; Ctrl+Z leaves what is open as it is, `applySnapshot`). Every graph in sight reads
under the pointer and zooms by the wheel. The panes are kept per project in the browser and in its `.kurve` file. No taskbar: the dock put away
is a strip of icons at the right. **Window › Layout › Floating windows** is the desk as described from here on, kept as a setting (and, below
860 px, the one column with the taskbar).

The desk holds **windows**, as in Origin: Graph, Worksheet, History, Overview, Peaks,
Integrate, Fit, Results, Format, Batch, any number of Trend graphs and matrix books (a grid of Z with its X and Y in each
of their sheets, Data › Matrix), Statistics, Discussion, Help, and the transient Tool dialog. Each moves by its title bar, resizes from
its edges, maximises on a double-click of the title, minimises to the **taskbar** along the
bottom of the desk and closes with its ×; opening, closing, minimising (into its taskbar
button), restoring, maximising, tiling and the dock animate briefly, as a desktop's windows do. As a workbook keeps a tab per sheet, the project's
**documents** (its graphs, the worksheet, its matrix books, its trend graphs) always have a taskbar button and
minimise (a graph can also be closed: off the desk and the taskbar, kept in the project, and
opened again from Window › Graphs); **panels** (History, Peaks, Fit…) are in the taskbar only while open or
minimised, so a panel never opened is in no list. Buttons sit flat on the chrome: the front
window's is a raised white key with an accent bar under it, an open one's has a short grey bar,
a minimised one's none and lighter words. The taskbar starts with the project's name, a field
with a folder and a chevron (every window on the desk
is that project's; click it to switch), groups more than four graphs (or three trend graphs)
under one button, puts what does not fit in one row under a "n more" button (least recently
used first, never the front window), and has Tile and Cascade. **Window** lists the windows in
use as Excel's Switch Windows does (the front one ticked, minimised ones marked; a search past
a dozen), **Window › Tool windows** every panel ticked while in use (Origin's View menu), New
workbook (a workbook of its own in a window beside the others), Minimise
the others, Close the tool windows, Graphs (every graph, Combine graphs…, A figure of panels…, the linked
zoom), and Theme and Style as submenus. Every title bar has a **?** that opens
the window's article in the **Help window** (F1 does it for the window in front; a tool's
opens its step's article). The **dock** (UX_SPEC §3.2) is a column at the desk's right where the
tool windows open as tabs (Fit, Results, Format, Peaks, Integrate, History, Statistics, the Overview,
Help, Discussion, the processing tools; Batch floats), one shown at a time, its strip as the
design system's Dock (a *Tools* label, icon tabs, the shown one raised with its name and ×,
Help, Undock and Hide at the right; a docked window has no title bar of its own); the
documents share what is left, and get it back when it empties. Its left edge sets its width
(360 px below 1320, 380 below 1700, 420 above; dragged no wider than leaves the documents 780 px,
`dockMax`, and a width kept from before held to that in `dockGeo`); a tab double-clicked takes the whole desk,
dragged out floats (as does the title bar), and the title bar's dock button docks it again.
Below 1100 px, or when a 480 px graph and a 300 px worksheet would not fit beside it, it is a
drawer over the documents, with a pin and a button that puts it away. A first visit opens the
Worksheet alone, across the desk, with the empty desk's headline over it (*Import data*, one
line, Import… and the examples, the design system's EmptyState; `#wsEmpty`, `wsEmptyShow`, put
away by the first press or key in the grid, `S.wsEmptyGone`): nothing is plotted until the user plots it (select columns
and press Plot; an import's message offers to; a file dropped on the window is plotted), and a
graph then shares the desk with it. History opens in the dock with a column's first
processing step (unless the history is off). A project can
have **several graphs**, each in its own window (Plot › New graph: with the analysed
spectrum, with every spectrum, or one for each spectrum, tiled): the one clicked is worked on
(it is drawn live, its spectrum is analysed and every window follows), the others show a
picture and chips naming their spectra; each has a ⋯ menu (rename, spectra on it, duplicate,
export, delete), the X zoom can be linked between them (off until ticked in a graph's ⋯ menu or
Window › Graphs), and with more than
four the taskbar gathers them under one Graphs button. Graphs plotted one by one are put
together by holding and dropping: a graph by the grip in its title bar onto another graph
(or its taskbar button) merges into it, a spectrum's chip adds that spectrum (or, dropped on
the empty desk, gets a graph of its own); Window › Graphs › Combine graphs… does it from a list, and
File › Import from project… copies spectra between projects. Graphs can also be
the **panels of a figure** (Plot › New graph › A figure…, Window › Graphs › A figure of panels…, a graph's Put in a figure, or a
graph dropped on a figure): one window with the graphs in rows and columns, their plot areas
lined up, X or Y shared, lettered (a), (b)…; the panel clicked is worked on. The **graph window**'s own bar holds **Curves** (each curve ticked while drawn, Show only…, Show every curve;
`curveVisItems`), and a chip saying which stage of the processing is shown when it is not the
final data (a box selected in the History; its ✕ goes back). A graph always shows the processed
data: the Original / Processed / Both switch went on 11.11 (`anyProcessing()` still gates the
worksheet's Original/Processed sheets and the statistics' data switch). Right-click on a curve (or Shift+F10) gives its
colour, plot type and style, then Add here (a line, text, a peak label, a shape, a title or a
comment where you clicked), Format graph…, Copy the graph as a picture and Export; on the empty
plot, Add here's items themselves; right-click a line, a label, the legend, a title or an axis's numbers for
its own options. Lines, shaded ranges, text, peak labels, the legend, the titles and the axes
(by their numbers) drag with the pointer; a double click (or Enter) on a label, a text or a
title opens a box over it to type in (Shift+Enter for a new line), and one on a line, a range
or an axis's numbers opens its page of the **Format pane** (Figure › Format graph…; docked and live, no OK): pages
for each spectrum and the fit, each axis (title and where it sits, scale, position: an edge,
zero or a value, set off outward; line, ticks, numbers; breaks), a second X axis in other
units, the frame and grid (with quick
styles), the text (each kind its own font, size in points, bold, italic, underline, colour,
like a word processor), the legend (place, columns, size, box), the layout and colours, and
the labels and lines (each with its own text, style, turn, box and place). The **Peaks
window** (Analyze › Find peaks…) finds the peaks of the analysed spectrum and marks them on
the graph, each with a symbol, a drop line, a vertical line, a leader or nothing, and a label
you type (in its table, on the graph, or in the History); fitting them is one button, not
the way in. The **Integrate window** (Analyze › Integrate…) measures bands without a
fit: windows dragged on the graph, each with a local baseline, giving areas with errors,
heights, positions, FWHM, shares of the total and ratios to a chosen band, for one spectrum
or every one. The **Help window** is the documentation: a contents list by kind, a search over every
article, and an article per feature and per processing step, beside the work it explains.
Windows carry little text of their own: a setting's explanation is its tooltip and its
article. The **Overview** opens after an import and says what a new spectrum is like
(spacing, noise, bands, spikes, background) and what to do first. The **History window** is a flow chart
of the data with an inspector beside it (below it when narrow), and a Log tab. Every box in
it (a step, the raw data, the final data, the peaks, the fits, the recorded data, the
figure) has its own
**discussion** at the foot of its inspector, with a badge on the box counting open threads;
the Discussion window lists every thread with a link back. The
**worksheet** is a spreadsheet grid as in Excel, with Origin's label rows and **sheets** as a
workbook has (tabs under the grid: a click shows one, a double click renames it, + adds one,
the right-click menu moves or deletes it; each sheet has its own columns lettered from A, rows,
X columns and formulas; graphs show columns from any sheet), shown in two views: **Original**
(the data as typed or imported, editable, every change in the original-data record, unless the
project locks it) and **Processed** (the active column after processing, read only), the second
only when asked for (a column's menu, *Show its processed values*, or Data › Columns › Show processed values),
with a chip on the bar that says whose and goes back (`#wsStage`; no switch on the bar since
25.11, `showProcessed(id)`). An
import puts every column of the file there (beside data, on a sheet of its own named after the file), as X, Y, error bars or other data (not plotted),
and plots nothing: columns are plotted when ready, by selecting them and pressing
**Plot** on the worksheet's bar, or in **Plot setup…** (the kind as pictures, what each column
is, ticked in a grid that decides the curves, each curve a row with its range, axis and group, the graph itself as its preview;
Plot › New plot… the same from nothing; the same dialog on a graph is *What it plots…*, with *Make a new graph instead*). Columns move by dragging their letters, their values align left, centre
or right, and the value box above the grid is a formula bar. Every text on the graph is
typed **formatted** (as in a word processor: raised and lowered characters, symbols from a long
list, no preview) or in **LaTeX** (the source and a preview), chosen per browser, and stored as
LaTeX either way, typeset by Kurve in the graph's own font (and so in every export), typed in
place in one box; values are read off the graph with the **Reader** (a point pinned, found by its
X or Y) or the **X–Y lines** (every curve's Y at one X, where the curves cross one Y); the legend is selected by a click and its entries
typed over; everything with text has one right-click menu order. Files **dropped** on the window are read with the automatic
choices: plotted at once when dropped on a graph, else into the worksheet (or a folder of the
Explorer) with Plot in the message, and "Read it differently" to undo and open the dialog. Error bars are Y or X,
both ways or one side, drawn as bars or a band; an axis can be linear, log, ln, log₂, 1/x,
1/(x + c), √x or a probability scale, numbered as dates and times, and have a second Y axis in
other units. A matrix can be drawn as a **3D surface** in a box turned by dragging (D3_SPEC). A series of spectra can be drawn as a **map** (the heat map layout) against its
series variable at real spacing, as an image, filled contours or contour lines with their
levels, and cut at one X or one value; points can be joined by splines, symbols coloured or
sized by a third column (with a legend of the sizes), the area between two spectra filled,
fills hatched, and the graph copied to the clipboard as a picture. A column's values can be
a **histogram** (a spectrum of its own, made by a step, drawn as columns), and the spectra on
a graph **boxes or violins** side by side; a figure's panel can span several cells; a fit
can include the **X errors** (orthogonal distance regression). Below 860 px the windows stack in one column,
graph first, with the taskbar kept at the bottom of the screen.

## Code layout (all inside the `<script>` block of kurve.html)

- **Numerics** (`==NUMERICS:START/END==`): `solve`, `inverse`, `lmFit`, `polyfit`, `tPvalue`.
  `lmFit` is Levenberg–Marquardt with a central-difference Jacobian, covariance scaled by reduced
  chi² when unweighted (as Origin does), box bounds by projection with an active set (a
  parameter on its limit that a step would push past it sits that step out, and the others
  are solved for without it; `odrFit` does the same), normal equations solved in
  units of each parameter's own curvature, and finite-difference steps sized from an optional
  `pscale`. Those last two are what let a model mixing areas of 1e6 with widths of 10 converge.
  It returns standard errors, 95% CI, t and p values, `dep` (dependency), `atBound`, AIC and BIC.
  `tPvalue`, `tCrit(level, dof)` (memoised, `TCRIT`), `tQuantile975`, `fPvalue`, `betai`,
  `gammaln` and `lgammaFn` keep their names and live in the STATS block (below). `residualStats(f, X, Y, W, p, free)` gives a fit's
  residuals in four kinds (`r`, weighted `e`, `std` e/s, `stud` e/(s√(1 − h)), `del` with s from
  the fit without the point, in closed form) and each point's leverage `h` from the weighted
  Jacobian over the free parameters (columns scaled before the inverse); `outliersOf(rs, level)`
  is the points whose `del` is past the t limit for the largest of n (Bonferroni);
  `fitAnova(Y, W, rss, m)` is Origin's table (model against the uncorrected total, residual,
  both totals, F, p); `corrMat(cov, idx)`.
  Fit control: `opt.maxIter` (400) and `opt.tol` (1e-12, the fall in χ² as a fraction of it
  below which a step counts as settled; or no parameter moving by one part in 10¹⁰);
  `opt.onIter({iter, chi, lambda, p})` hears each step taken; `opt.lambda0`, `opt.pscale` and
  `opt.deadline` (a `performance.now()` time) run a fit in slices: between iterations the state
  is the parameters and λ alone, so a fit paused (`stats.paused`) and carried on from its
  `params` and returned `lambda`, or taken one step (`maxIter:1`) at a time, follows exactly
  the path of one uninterrupted fit. `stats.iter` counts the steps taken.
  `fitBounds(n, {lo, hi, slo, shi, mlo, mhi, p0, fixed, names})` turns a curve fit's limits
  into `lmFit`'s box: each limit typed (a number), the model's own (null: `mlo`/`mhi`, a
  function's) or none (false), strict ones (`slo`/`shi`) one part in 10⁹ inside, so a parameter
  that reaches one is `atBound` as at any other; a fixed parameter is free of its limits, equal
  limits hold one (fixed, its start the limit, `held`); crossed or empty strict ones `fail` in
  words. It returns the limits as stated too (`L`, `H`, `sl`, `sh`) and `any`.
  `opt.blocks = {seg, of}` makes it block-sparse: `seg` the point ranges (covering every point),
  `of[i]` the range parameter i alone moves (or -1 for all); each point then keeps only the
  derivatives that can be non-zero, so the Jacobian and the normal equations cost the number of
  spectra, not its square. `globalFit(sets, f, p0s, shared, fixed, opt)` is built on it: the
  sets laid end to end with X the point's index, the shared parameters once and each set's own
  once per set (`opt.lo`/`hi`/`pscale` flat or per set, `start` the shared starts, `prep(p, k)`
  to finish a set's vector, e.g. ties); a set's vector is built once per trial vector (two kept,
  since the Jacobian alternates them). It returns each set's params, errors, covariance block,
  dep, t, p, CI and atBound, its own statistics (its degrees of freedom less its share of the
  shared parameters), and the whole fit's (`K`, `shared`). `opt.follow[i] = {kind, s}` (roadmap 7,
  slice 1) makes parameter i follow the series, two global numbers for every set: `lin` a + b·(s −
  s̄), `arr` Arrhenius a·exp(−b·(1/s − ū)) (s in kelvin, b = Ea/R), started from a line through the
  sets' own starts (their logarithms against 1/s); each set's value, error, covariance, t, p and
  interval through the delta method (dependency NaN), `follow [{i, kind, u0, a, b, sa, sb, cab}]`
  returned; refused in words for a missing value, one value only, a temperature or a start not
  above zero. `inverse` eliminates once and replays
  it on each column: solve()'s arithmetic exactly, at n³ instead of n⁴.
  **Factorisations** (MULTI_SPEC 6.1): `svd(A, {vectors, k})` (A an array of rows; the orientation with fewer columns
  scaled by a power of two, `svdPow2`, Householder QR with column pivoting as LAPACK's dgeqp3, then one-sided Jacobi on Rᵀ,
  de Rijk's ordering and the column norms kept by the rotations' identity; `{s (descending), U, V (rows), rank, sweeps}`, a
  vector at the rounding level made orthogonal again, each pair turned so its V column's entry of largest magnitude is
  positive, MULTI_SPEC decision 2; `k` the first k pairs only; `svdCheck` refusals in words) and `symEig(A)` (the lower
  triangle, EISPACK's tred2 and tql2 as JAMA's; `{vals (descending), vecs}`, the same sign rule). `svdVals` stays the linear
  model's. Against NumPy and 40-digit mpmath (Hilbert matrices, graded ones to their own digits) by `tools/ref-test.mjs`.
  `fillSeries(o, n)` makes the worksheet's fills (linear and growth series with a stop
  value, evenly spaced on a linear or log scale, row numbers, a list repeated, uniform, whole,
  normal and Poisson random numbers from `mulberry32(seed)`, a straight or growth trend through
  the values above), cleaning floating-point dust at the step's precision, refusing in words,
  at most `FILL_MAX` values; `lgammaFn` (STATS) and `poissonRand` (multiplication below a
  mean of 30, Hörmann's PTRS above) serve it.
  `amin`/`amax` are the smallest and largest of an array in a loop (NaN if any is): `Math.min(
  ...a)` throws past about 120 000 values, so nothing spreads a column into arguments.
  `polyfit` fits about the mean of X and shifts back, so a wavenumber axis is not hopeless;
  `lineFit` (the trend lines) is a weighted straight line about the mean of X too, and returns
  null when the X values do not spread beyond 10⁻¹² of their size.
  `compileExpr(src)` compiles a user's formula into a tree of closures, never run as JavaScript
  (so it works under a strict content policy, and nothing but arithmetic can run): numbers, `x`,
  names, `+ - * / ^` (or `**`), parentheses, `EXPR_FN` (exp, ln, log = ln, log10, sqrt, abs,
  trig and hyperbolic, erf, erfc, pow, min, max, sign, step) and `EXPR_CONST` (pi, e). Lines
  like `u = (x - xc)/w` name values for the lines below; the function is `y = …` or the last
  line; every other name is a parameter, in order of appearance. Errors are thrown with a
  message in words and `line`/`col`, limits included (more than 4000 parts on a line, brackets
  nested more than 200 deep), so a stack overflow never reaches the user. Lookups use `hasOwnProperty`, so `constructor(x)` is an
  unknown function, not `Object`. `compileExpr(src, {allowNone:true})` accepts a formula with
  no parameters (a worksheet column's). **The worksheet's grammar** (SHEET_SPEC 3.1) is
  `compileExpr(src, {allowNone:true, sheet:true})`, and only it: `exprTokens(src, sheet)` then also
  reads text in quotes (`str`), comparisons (`cmp`: `< <= > >= == != <>`, ≤ ≥ ≠; a single `=` inside
  brackets is equality), `Sheet2!B` and `'Raw data'!B` (an `id` token with `sheet` and `col`) and keeps
  `[`/`]` apart (`br`) so `B[k]` is a row of B; `EXPR_SFN` (if, and, or, not, missing, the aggregates
  sum, mean, sd, var, se, median, count, percentile, and cumsum; `min`/`max` with one value are the
  column's) and `EXPR_AGG` are read in sheet mode alone, so a fit function or a step's formula never
  changes meaning. It returns `{params, text, usesX, qual (a parameter's sheet and column), idx (the
  parameters read at a row of their own), sheet: fxProg(tree)}`: closures of one argument, the
  evaluation's context `R` (`r` the row, `V` each parameter's values or a number for a constant, `T`
  its text cells, `X`, `C` the aggregates' and running sums' cache by node, `N`, `n`). A named value
  (`u = …;`) is inlined, so an aggregate of it reads every row. Missing is NaN through everything
  (every function's argument checked, so `pow(B, 0)` of an empty B is not 1; a comparison with it is
  NaN; `if` works out one branch); `fxRowOf` (a row number from 1, whole to 1e-9), `fxCell` (a cell's
  number, text or null), `fxCmp` (text against a column exactly, a number never equal to a text, two
  columns by type), `fxAgg` (Neumaier sums, the deviations' sum taken out for sd/var/se,
  `quantileSorted` for median and percentile), `fxUsesRow`. `fxRun(cm, V, T, X, nDef)` works one out:
  its rows are the longest column it reads outside aggregates (`rowP`, `rowX`; a constant is no
  column), else `nDef`, the sheet's (`fxSheetRows`: a column of names' text rows counted; 32 on a sheet with
  no values yet, `FX_ROWS0`, as a new Origin sheet, so =9 typed into a new sheet shows its values, the
  user's report of 19.11); an aggregate reads the rows of the columns inside it, else those.
  `fxCalc(src, cols, txt, X, nDef)` (by names) and `fxCalcAt(…, r)` are for the bench and the fuzzer. `guessUserParams(names, X, Y)` starts parameters from their
  names (y0/c baseline, A/H height, xc/x0 position of the largest point, w/sigma a tenth of the
  range, t/tau a third, k a rate, m a slope, anything else 1). `erfFn`/`erfcFn` are W. J. Cody's
  rational approximations (`CODY`, `codyErfSmall` below 0.46875, `codyErfcBig` above, exp(−x²) split
  in two), each to a few parts in 10¹⁶ relative (`tools/ref-test.mjs`); erf is never 1 − erfc, which
  loses every digit for a small x. `probit(p)` works from the lower tail (`probitLow`, Acklam's
  approximation and one Halley step on Φ(x) − p), above one half from 1 − p, which is exact there.
  **Distributions**: `quantileSorted(s, p)` (type 7, as R and Excel's QUARTILE.INC),
  `boxStats(vals)` (`{n, min, max, q1, med, q3, iqr, lo, hi, out, mean, sd}`, whiskers at the
  furthest values within 1.5 IQR, Tukey), `kdeBandwidth` (Silverman: 0.9 min(SD, IQR/1.34)
  n^-1/5), `kdeAt(vals, xs, bw)` (Gaussian kernels, cut at 8 bandwidths), `niceWidth(w)` (the
  nearest of 1, 2, 2.5, 5 times a power of ten, by ratio), `histBins(vals, {rule, n, w,
  start})` (`fd` Freedman–Diaconis, `sturges`, `sqrt`, `n` bins, `w` a width; at most
  `HIST_MAX` bins; `{edges, counts, w, start, k, n, out}` or `{fail}` in words), `fmtW`.
  `boxStats`' `notch` is the median ± 1.58·IQR/√n (McGill, Tukey and Larsen); `distGroups(vals,
  keys, max)` splits values by a column of groups (keys compared to twelve digits, ascending; `{keys,
  by, n}` or `{fail}` in words past `DIST_GMAX`, 60).
  **Errors in X**: `odrFit(f, X, Y, SY, SX, p0, fixed, opt)` is orthogonal distance regression
  (as ODRPACK): it minimises the sum of ((y − f(x + d))/sy)² + (d/sx)² over the parameters and
  every point's shift d at once, by Levenberg–Marquardt with the shifts eliminated point by
  point (a Schur complement: each d moves only its own point, so a step costs an ordinary
  fit's); the covariance is the whole problem's. With `SY` null the Y scatter s, one value for
  every point, is found in rounds so that the reduced χ² is 1. A point with no X error keeps
  its X. It starts from `lmFit`'s result, settles when χ² stops falling or neither the
  parameters nor the shifts move (the first step moves the shifts alone), and returns
  `lmFit`'s fields plus `odr {s, iter, conv, rounds, dx}`; `opt.maxIter` (300 here) and `opt.tol`
  as `lmFit`'s. For a straight line with the same
  errors everywhere it is Deming regression.
- **Pipeline** (`==PIPE:START/END==`, pure, after PEAKS): the processing steps. `PIPE_OPS` maps an
  op to `{group, rank, label, short, help, params (a schema the panel renders), defaults,
  init(d, ctx) (suggested settings measured from the data the step will receive), summary,
  run(d, p, ctx) -> {d, extra, note, warn}, deps?, pick?}`. A series `d` is `{x, y, e, idx,
  xn, xu, yn, yu}`: idx is the raw row of each point, and the names and units travel with it
  because some steps change them (Raman shift, unit conversion, normalize). Ops: correct,
  crop, exclude, despike, sort, dedupe, resample; bg (arPLS, ALS, airPLS, ModPoly, I-ModPoly,
  SNIP, rolling ball, anchors with spline/PCHIP/lines, line, constant, all through one banded
  `whittaker` solve or `chebFit`; Shirley and Tougaard for photoelectron spectra (FIT2_SPEC 4.7):
  `shirleyBg(x, y, {ends, ya, yb, tol, iter})` (Proctor and Sherwood's iteration, the ends the means of
  the first and last `ends` % of the points unless given, `{b, iter, conv, ya, yb}`) and `tougaardBg(x, y,
  {dir, C, D, ends, B, lev})` (B·∫K(T)(y − lev) over the low-loss side, `tougaardK` the universal
  T/(C + T²)² or with D the three-parameter one, `dir` "up" losses towards higher x, B meeting the
  high-loss end unless given; `{b, B, lev, U, Ux (U in the input's order), xs}`; 8000 points at most);
  `ends`, `tdir`, `tC`, `tD`); smooth (Savitzky–Golay, moving average, median, Gaussian,
  Whittaker); shift (wavelength to Raman shift), xunit, calib (reference peaks, `CAL_REFS`,
  Raman standards and gamma lines; a shift (`order` "0", weighted by the centres' errors), a line,
  or with `order` "2" and three found a parabola, `extra.co`, flagged when it turns back; `centre`
  "fit" (a new step's, by `init`) or "top3" (the default, so a step from before keeps its numbers):
  `peakCentreFit(X, Y, j, w, E)` (a Gaussian on a straight baseline fitted by `lmFit` to the points
  within 1.2 FWHM, in offsets from the top; `{x, se, w, how}`, the parabola through the top three,
  `peakTop3`, when it cannot), `peakHalfWidth`, and with a fit the top nearest the reference among
  those highest over three points either side and a fifth of the window's highest; **`mode` "col"**
  (Data › Calibrate › Align to a column…, the user's request of 25.11), `col`, `use`
  (`deps`): `alignPeaks(d, r, {win, order})` (the coarse shift from the cross-correlation of the two
  on a common grid, each less its running mean, refined by a parabola; each one's peaks by
  `peakSearch`, the strongest 40 of a tenth of the strongest's prominence or more, centred by
  `peakCentreFit`; paired nearest first within half the narrower width; `wPolyAbout` a weighted
  shift, line or parabola of the differences about their mean, scaled by the scatter; paired again by
  the map, pairs past four robust scales left out; `{F, co, c, k, pairs, s0, se, rms, out, nm, nr}`
  or `{fail}`), the form's *Shared peaks* table; other X units refused), ecal (channels to energy: E = a·ch + b + c·ch² from typed
  coefficients, or fitted to `pairs` `[{ch, en}]`, each channel refined to its peak's top by
  `peakTopNear`; names X `xn`/`xu`, keV by default), xlin (with an optional new name and unit);
  norm; scale (with an optional new Y name and unit, `yn`/`yu`: Count rate, counts/s), ref (another column, a spectrum or a data column (`refcol`), interpolated onto this X after a
  shift `dx`; subtracted, divided, added or multiplied, scaled by `k` or, subtracting, by a scale
  fitted by least squares (`fit` `"fit"`, or `"fitb"` with an offset) over `x0`–`x1` or wherever
  both have values, `extra {k, b}`, the note naming them; refused in words when too few points or a
  flat reference), combine (mean, median or sum with
  other spectra, the spread as error bars), deriv, cumint (running integral), fft
  (zero-phase Butterworth low- or high-pass, `fftFilter`, ends mirrored; `fftInPlace` radix 2 with each twiddle factor worked
  out directly, kept per size in `FFTW`), fsd (Data › Transform, Fourier
  self-deconvolution: `fsd(y, {w (points), k, apod})`, the line through the ends off and mirrored as
  `fftFilter`, times exp(πγ|t|)·D(t/T) with `FSD_APOD` Bessel, triangle, Happ–Genzel, T = `apodWidth(kind)`·k/w
  (an apodisation's own FWHM, 40-point Gauss–Legendre and bisection, `FSDW`), held at the Nyquist frequency
  (`clamped`), `gain` the filter's root mean square (white noise's rise, Parseval); the step warns when the
  raised noise passes 2 % of the bands' height, of uneven or unsorted X and of a clamp), log, absorb, km,
  bose; hist (Analyze › Statistics › Descriptive › Histogram: the values of Y, or of X, counted into `histBins`'
  bins, as counts, probability, percent or density, cumulative or not; X the bin centres named
  after the values (`d.yn0`, the source's value name, carried into a derived spectrum's input
  by `pipeOf`), `idx` negative, `bins {w, start, n, out}` for drawing; a start param is
  `blank:true`, empty for automatic, which `wireStepForms` writes as null); python ("Stored result
  (Python)": a step from a project made while Kurve had Python, which replays the output it
  stored, `{x, y, e?, xn?, xu?, yn?, yu?}`, and cannot be run or changed; in no menu, no
  settings; `stepPKey` keeps its output out of the cache key; the report prints its code).
  **Every step checks its own work**: the background checks for over-subtraction (a stretch
  below −3σ) and for eating bands (`bgBandLoss`); spike removal warns about wide "spikes" and
  points changed inside a band; smoothing reports the height it takes off the narrowest band,
  measured on an ideal band of that width (`idealLoss`), and uneven spacing (so does the FFT
  filter, in both directions); `orderWarnings`
  catches steps that are fine alone but wrong in order (normalize before background, smooth
  before despike). `detectBands` (local prominence, so a noise maximum on a long flat stretch
  does not count) feeds the checks and the suggestions. `runPipe(input, steps, ctx, prev)`
  returns every stage and reuses the stages before the first changed step. `sha256` and
  `rawText` make the raw-data fingerprint. `tools/pipe-test.mjs` tests all of it.
  **Integrating a band** (`integrateBand(X, Y, E, x1, x2, {base, avg, sigma})`, pure, beside
  `trapz`): the points in the window (either way round, on an axis running either way) less a
  local baseline (`line` through the means of the first and last `avg` points, `zero`, or
  `min`, level at the lowest point); the area is the trapezoidal sum, its `err` the noise
  (`sigma`, or each point's error bar in `E`) carried through the trapezoid weights and the
  baseline's ends; `height`/`pos` from a parabola through the top three points (the lowest,
  for a dip, whose area is negative), `fwhm` where it crosses half height inside the window or
  null, `centroid`, `snr`, and the points and baseline for drawing. Fewer than three points
  gives `fail`, in words, never a number. `bandsFromPeaks(X, Y, [{x, w}])` puts a window around
  each peak: neighbours split at the lowest point between them, outer edges two widths out.
  `countBand(X, Y, x1, x2, {avg, kc})` counts a band as an analyser's region of interest: the
  window's first and last k channels (k as the line baseline's, at most a quarter of the window
  each) the continuum, a line through their means, the channels between the peak; counts Y·kc;
  gross G, continuum B and σ_B from the edge counts, net N = G − B, σ_N² = G + σ_B², Currie's
  critical level 1.645·σ₀ and detection limit 2.71 + 3.29·σ₀ (σ₀² = B + σ_B²), `det`, `centroid`;
  `fail` in words (too few channels, values below zero). `activityOf(cnt, t, eff, ig)` is
  N ÷ (t·ε·I) with its counting error and the detection limit as an activity.
  `tools/fit-test.mjs` checks both (area over a sloping background, height, position, FWHM,
  centroid, a descending axis, a dip, the error against 400 noisy repeats, error bars, the
  split at the valley).
- **Peaks** (`==PEAKS:START/END==`): `PEAKS` (Gaussian, Lorentzian, pseudo-Voigt, split-width
  pseudo-Voigt, Pearson VII, Voigt, Fano — parametrised centre/**area**/width, with `height()`
  and `fwhm()`; optional `short` (the name mid-sentence), `labels` (per-shape parameter labels),
  `wSeed` (each width's share of a measured FWHM, `wSeedOf`), `top` (where an asymmetric
  shape's maximum is), `bounds`, `init`). **Voigt** is `[xc, A, wG, wL]`, the true
  convolution through `faddeeva(x, y)` (Weideman's 32-term rational expansion, about 1e-13,
  smooth for finite differences); its FWHM is found by bisection, with `fwhmApprox` (Olivero)
  for error propagation, and `convolved` exempts its widths from the "collapsed" check because
  either may rightly go to zero. **Fano** (Breit–Wigner–Fano) is `[xc, A, w, iq]` with iq =
  1/q in [-0.9, 0.9]; its area is not finite, so A is the area of its Lorentzian limit
  (`fitWarnings` says so), `height` is the true maximum at `top`, and `fwhm` the true width,
  Γ(1+iq²)/|1-iq²|. **EMG** `[xc, A, w, tau]` (a Gaussian of FWHM w with a tail of time constant τ towards
  higher x, through `emgF` and `erfcx`; τ = 0 the Gaussian) and **Doniach–Šunjić** `ds` `[xc, A, w, alpha]`
  (a Lorentzian of FWHM w, asymmetric by |α| ≤ 0.9 by Γ(1 − α) cos(πα/2 + (1 − α) arctan(ε/γ))/(ε² + γ²)^((1 −
  α)/2); α above 0 tails towards higher x (ε = xc − x), below towards lower; `areaNote`, A its Lorentzian
  limit's, said by `fitWarnings` (`ds`)) have top, height and FWHM measured from the line (`peakTopOf(def, p, a,
  b)`: 41 points then golden sections; `peakFwhmOf(def, p, top, s)`). **Your function as a shape**:
  `peakOfUser(fn)` (a function of yours with `fn.peak {xc, A, w}`, the roles' parameter names: a PEAKS-like
  def with params `["xc", "A", "w", ...the rest]`, its top, height and FWHM measured, `bounds`/`init` from
  `fn.params`, `wSeed` from its own FWHM at w = 1; null without three distinct roles; memoised in `PUSER`), and
  `peakDef(pk)` the one door to a peak's shape (`PEAKS[pk.type]`, else a carried `pk.fn`, else Gaussian); a
  spec's peak with a function is `{type: "u:<id>", fn}`. **Ties** (`peakLinks(peaks, m)`, `applyPeakLinks`, `linkResult`): a peak's
  `tie[nm] = {to: peakId, mul, add}` makes that parameter `mul·(the other's) + add`; ties to a
  peak that is itself tied are not followed, so they never chain or loop. `BASELINES`
  (none/constant/line/quadratic/cubic, evaluated in `x - x0`; `shirley` `["ya", "yb"]` and `tougaard` `["y0",
  "B"]`, `data:true`, `lname` the name mid-sentence, `baseLabel(k)`: worked out from the points fitted, which
  the spec carries as `bx`, `by` (rising in X) with `bopt {dir, C, D}`, by `dataBase(kind, spec)`: Shirley the
  fixed point of `shirleyBg` for the fitted ends, the last four kept per points (`SHM`); Tougaard y0 + B·(U −
  y0·K), U and K the integrals of the counts and of 1 with lev 0, worked out once (`TGM`); straight lines between
  the points, level past the ends; null without three points or past 8000 for Tougaard; `dataBasePts(X, Y)`,
  `dataBaseSeed(kind, X, Y, bopt)` the ends' means or Tougaard's lev and B),
  `compileModel` which flattens a `{base, peaks[]}` spec into one parameter vector,
  `modelBounds`, `sgCoeffs`/`sgApply` (Savitzky–Golay, needs even spacing), `findPeaks`
  (`max`, or `deriv2` for shoulders that never form a maximum), `seedPeak`, `noiseSigma` and
  `peakAreaForHeight`. `findPeaks` takes `minPts` (a candidate needs that many points above its
  own half height; 2 sets one-point spikes aside and returns them in `.rejected`) and
  `prominence` (`"auto"` = four times `noiseSigma`, applied to `max` only, never to `deriv2`,
  whose shoulders have no prominence by definition). The app passes both. `seedPeak` takes the
  half width from whichever side reaches half height first, and returns the height `h` it saw;
  callers turn that into each shape's own area with `peakAreaForHeight`.
  `peakSearch(X, Y, o)` is the finder behind Analyze › Find peaks…. Methods `max`, `window`,
  `deriv1`, `deriv2`; `log` searches on log10 of the data; `smooth` is `"auto"` (half the
  narrowest clear band's width in points), 0 or a window; `thr` is `{mode, v}` with modes
  `snr` (prominence over `noiseSigma`, default 4), `pct` (of the largest), `abs` and `decades`
  (below the largest); every mode but `abs` also needs three times the noise. It returns
  `found` and `rejected`, each candidate with `x, prom, promLin, h, base, snr, w, wPts`, and a
  rejected one with `code` (`thr`, `noise`, `spike`, `wide`, `sep`, `max`) and `why`, in words;
  `noise` counts maxima of the noise itself. A `deriv2` shoulder is measured against the lowest
  point within its own width, having no valley of its own. The noise a candidate's prominence
  is divided by is one figure (`noise:"global"`, the default), measured along the series
  (`"local"`, `localNoise`: second differences' median in stretches, a quarter of the global
  figure at least), or given per point (`sigma`, an array: counting statistics), taken where
  the candidate's base (its saddle) is; `res.noiseMode` says which (`given`), each candidate
  its `sig`. `findPeaks` stays for `detectBands` and the older tests.
  `tools/fit-test.mjs` checks each shape integrates to its stated area and has its stated FWHM,
  that known multi-peak spectra are recovered, the spike, prominence and seeding rules, and
  `peakSearch`'s thresholds (a band three decades below the main one), reasons and methods,
  the Faddeeva function against known values, Voigt and Fano (area, height, true FWHM, limits,
  recovery by a fit), ties (a doublet with a 0.5 area ratio, one width and a fixed spacing:
  recovered, the degrees of freedom and the carried errors), the formula compiler (order,
  precedence, named values, every error message, nothing but arithmetic), the inverse (the
  identity, each column exactly solve()'s), global fits (shared values recovered and equal in
  every set, each set's own, the degrees of freedom, a smaller shared error than one fit's,
  the block-sparse fit equal to the same problem dense, the shared error against 150 noisy
  repeats, ties through `prep`, one set as an ordinary fit, a centre following the series as a
  line and a rate by Arrhenius, each with its errors and refusals), `matchPeakTracks`, counting
  statistics (a Poisson continuum whose wiggles one noise figure takes for peaks and √N does
  not, with a weak line found), `matchLines`, and the fills (a series by 0.1 with no dust, a
  tiny step on a large start, stop values either way, growth, even and log spacing, lists, the
  mean and spread of each kind of random number from a seed, Poisson counts at small and
  large means, ln Γ, straight and growth trends), quantiles, boxes, kernel densities and
  histogram bins, and orthogonal distance regression (a line's slope not pulled flat by
  errors in X while an ordinary fit's is, its error against its spread over 300 repeats,
  Deming's closed form, no X errors equal to a weighted fit, the Y scatter found, a decay with
  errors in time), and fit control (an iteration limit, a looser tolerance, one step equal to
  a fit's first, steps one at a time and slices paused by a deadline ending exactly where the
  whole fit does, orthogonal distance's limit), and limits (typed over the model's own, none,
  strict, equal, crossed, a fixed parameter free of them; a slope held at 0 or more ending at
  0, strictly above it just above, limits that do not bind giving the free fit exactly, a start
  outside them, a parameter held by equal ones), and the curve fit's models (each recovered
  from its own guess at 0.01% and 2% noise within five errors, derived values against their
  definitions, a wave of 1.3 cycles, a peak leaning left, the X checks, the ids shipped
  before; 4.6's eighty with them, an EMG's area and mean, peaks and densities integrating to their areas, Debye's integral's
  whole and limits, Planck's peak at Wien's, the cumulative curves' ends, A → B → C at equal rates, X up to 1), and the residual analysis (t against the tables, F's closed form, a straight line's
  leverage, the deleted residual against refitting without each point, fixed parameters,
  weights, a curve's leverages, a planted outlier found and clean data rarely flagged, the
  ANOVA's sums, the correlation matrix). Run it after touching any of this.
  `matchPeakTracks(lists, {tol, dx})` follows the same peak through a series: each spectrum's
  peaks (`{x, w}`) join the track whose last position is nearest, within `tol` (0.5) of the
  larger FWHM (`dx` when neither has one), closest pairs first, two peaks of one spectrum never
  on one track; a peak matching none starts one. It returns tracks with `members [{s, k}]`, the
  median `x`, and `x0`, `x1`.
  `matchLines(peaks, lines, {tol, tolW})` names peaks (`{x, w}`) from known lines (`{x, name,
  i}`): a line within `tol` or `tolW` of the peak's FWHM, the nearest pairs first (equal ones to
  the stronger line), each line one peak at most; per peak `{line, j, d, alts}` (or `line:null`
  with alternatives taken by nearer peaks, or null), `n`, and `shift`, the median offset.
  `nuclideSets(peaks, lines, {tol, tolW, lo, hi, eff, minRel})` (roadmap 3, slice 4) judges each
  nuclide (lines sharing a name, with intensities) by its lines in the range at `minRel` (0.1) of its
  strongest there or more: `present` (its strongest found and half of them), `unlikely` (some found,
  not its strongest), `possible`; with peaks' areas (`a`, `sa`) the areas over efficiency
  (`eff(E)`, %) × intensity, their χ² and spread (`ratio`); a peak another nuclide's line could also
  be is `shared`. `{sets, m, shift}`, present first.
- **Models** (`==MODELS:START/END==`, pure, after PIPE; `tools/fit-test.mjs` loads it with
  NUMERICS, PEAKS and STATS): the curve fit's 106 models (`ux/spec/FIT_SPEC.md` slice 3, `FIT2_SPEC.md` 4.6) in
  `MODEL_GROUPS`, eight kinds (lines and polynomials, growth and decay, steps and saturation,
  peaks, powers and logarithms, physics, waves, distributions). Each `MODELS[id]`: `name`, `params`, `ph` (labels,
  HTML), `mean`, `dim` (units for `unitFor`: `x`, `y`, `yx`, `y/x`, `y/xN` to 9, `1/x`, `1/xN` to 9, `"=J/mol"`
  a unit of its own, `""`), `formula` (HTML), `f(x, p)`, `guess(X, Y)`, optional `lo`/`hi` (the
  model's own limits, as a function's), `derived` (`{name, dim, fn, exact?}`: `fn` smooth for
  the delta method, `exact` the value shown, a Voigt's FWHM by bisection), `xpos` (true: X above
  0; `"0"`: 0 and above; `xmax` (1: X up to 1, strictly below it when `xpos` is true); `modelXBad(m, X)` gives `{x,
  strict, max?}` or null, checked by `runFit`, `stepFit`, `fitOne` and `fitByDesc`, said by `xbText` through `xNeed`), `sketch {x:[a, b], p}` (typical values, drawn by
  `modelSketch`), `kw` (search words, Origin's names among them, never shown), and for the
  polynomials `hide`, `listAs`, `order` (`polyModel(k)`: `poly2`…`poly9` with `a0`…`ak`, one
  list entry; `polyOrderOf(id)`, `polyIdOf(k)`, order 1 being `linear`). Guesses: `peakGuess`
  (with each side's half width, `lw`/`rw`), `stepGuess` (the levels of the first and last
  tenth, the 10, 50 and 90% crossings of the smoothed points, `smoothY`), `decayGuess`,
  `expGrid(X, Y, k)` (the best of a grid of k decay times, level and amplitudes linear),
  `waveGuess` (a least-squares periodogram, then finer), `linFitXY` (through logarithms for the
  power law, logarithm and Arrhenius, Hill's linearisation, Hanes–Woolf for Michaelis–Menten).
  The peaks use `PEAKS` (`vgp` reorders `[y0, A, xc, w…]`); `EXT_FW` is the extreme-value FWHM
  in units of w; `R_GAS`, `F_EV`. An id never changes once shipped: a stored fit names its
  model by it (`poly2` is the polynomial of order 2). `gradient`, `deltaVar` and
  `derivedWithErr` live here too. **The 80 added in 4.6** (after the `MODELS` literal, by `Object.assign`): their helpers
  `lsqRows(rows, y)` (a small linear least squares, null when singular), `thinXY(X, Y, n)`, `gridBest(cands, fit)`, `ssOf`,
  `logGrid`, `ratGuess(X, Y, nn, nd)` (the linearised rational fit reweighted by 1/D, Sanathanan and Koerner), `fracXs` (where
  the smoothed points cross fractions of the way), `ENDS`, `kdiff` (A → B → C's term without cancellation), `erfcx` (Cody's,
  for `emgF`), `lgammaRe(x, y)` (Re ln Γ by Stirling's series, for Pearson IV's `p4lnk`), `phononInt(n, z)` (∫₀^z tⁿeᵗ/(eᵗ − 1)²,
  Gauss–Legendre: Debye's `debyeS` and Bloch–Grüneisen's `bgS`), `einS`, `scaleGrid` (a temperature on a grid, the scale
  linear), `twoPeaks`, `gH`, `lH`, `fourierModel(n)`, `C2NM`, `H_KB_THZ`, `KB_H`; the models `origin`, `seg2`, `recip`,
  `hyperbola`, `rat11`, `rat21`, `rat12`, `rat22`; `stretched`, `assoc2`, `monomol`, `bertalanffy`, `chapman`, `weibullgr`,
  `richards`, `logisticgr`, `abc`, `bateman`; `logistic5`, `dose2`, `biphasic`, `hilloff`, `langmuir`, `freundlich`, `sips`, `bet`,
  `erfstep`, `tanhstep`, `atanstep`; `pearson4`, `emg`, `gausssplit`, `lorsplit`, `gramch`, `edgeworth`, `doniach`, `fano`,
  `asymds`, `logpeak`, `sech`, `tpeak`, `gausslin`, `gauss2`, `lor2`; `allom2`, `logoff`, `heavipow`, `vft`, `eyring`, `nernst`
  (y in volts at 25 °C); `debye`, `einstein`, `blochg`, `curiew`, `planckl` (x in nm), `planckf` (x in THz), `wien`, `drude`,
  `arrh2`, `taucd`, `taucind`, `urbach`; `sine2`, `twosine`, `sinedrift`, `chirp`, `sawtooth`, `fourier1`…`fourier4`; `normpdf`,
  `lognpdf`, `gammapdf`, `weibpdf`, `betapdf`, `cauchypdf`, `logncdf`, `gammacdf`, `betacdf` (`lgam`, `igamPQ` and `ibeta` from STATS,
  read when called). **The detector's curves** (roadmap 3, slice 3): `effCurve(pts, deg)`
  (ln ε a polynomial of degree 1 to 4 in ln E about the points' mean, fitted to `{E, eff, err}` in %,
  weighted by the relative errors when every point has one, else equally with the covariance scaled
  by the scatter; `{co, x0, deg, n, cov, rel, E0, E1, wtd, redChi2}` or `{fail}` in words), `effAt(cv,
  E)` (`{v, err, out}`), `fwhmCurve(pts, deg)` (FWHM² = a + b·E (+ c·E²) fitted to `{E, w}`, `rel`),
  `fwhmAt(cv, E)` (null where the square is not above zero); `lsqPoly`, `polyAt`.
  **Distributions of values** (roadmap 4, slice 1): `DIST_KINDS` and `distFit(vals, kind)` (normal,
  log-normal, exponential, by maximum likelihood: μ and σ (n − 1) with σ/√n and σ/√(2(n − 1)), of
  ln x for a log-normal; λ = 1/mean with λ/√n; `pdf`, `cdf`, `mean`, `median`, the Kolmogorov–Smirnov
  distance `ks` and its p `pks` by Kolmogorov's series; `{fail}` in words: fewer than three values,
  all the same, a value a kind cannot take). `tools/fit-test.mjs` checks each against its sample.
  **The picker**: the Fit window's model is a button (`#model.mbtn`: the sketch, the name,
  `aria-expanded`) opening `openModelPicker(btn, cur, pick, {fromFit})`, in the font picker's
  popover and slot (`fpOpen`, `.fpick.mpick`): a search box, every model by kind with its
  sketch, name and formula (`data-q` the words searched, every word typed must match), then
  your functions, the browser's library and a function kept by the fit, and New function…;
  ↑/↓, Home/End, Enter, Escape; the chosen row scrolled to by hand. `chooseModel(id, focus)`
  (the picker, `#polyOrder` beside a polynomial, the suggestion): one undo entry, Fix, limits
  and digits cleared, starts guessed, a library function adopted.
- **Distributions** (`==STATS:START/END==`, pure, after MODELS; FOUNDATION_SPEC 1.4; loaded by
  fit-test, pipe-test, `tools/ref/run.mjs` and the compute worker): `lgam` (ln |Γ|: the series of
  ln Γ(2 + w) in powers of w with ζ(k) − 1 as coefficients, `LG2`, for 0.5 to 2.5, the recurrence
  below 10, Stirling's series and its correction `lgcor` above; reflection below 0), `lgam1p`,
  `lbeta` (R's: the corrections of large arguments apart from their logarithms), `log1pmx` and
  `aL1pmx` (a·(ln(1 + u) − u), from the ratio far below a peak); `ibetaPref(a, b, x, y)` and
  `igamPref(a, x)` (x^a y^b/B, x^a e^−x/Γ, in logarithms about the peak for arguments of 10 or
  more); `ibetaPQ(a, b, x, y)` (both tails, y = 1 − x given as such; below the mean the power series
  `ibetaSeries` for a small b·x, BGRAT `ibetaBgrat` for a ≥ 15, b < 40 and x > 0.7 with b brought
  into (0, 1] by the recurrence, else Lentz's `ibetaCF`; above it the same flipped), `ibeta`,
  `ibetac`, `igamPQ(a, x)` (series below a + 1, continued fraction above); Loader's `stirlerr`, `bd0`,
  `dbinomRaw`, `dpoisRaw` (`ibetaPref` and `ibetaSeries` take x^a by `Math.pow` far below the peak, while it does
  not underflow: e^{a ln x} carried a·|ln x| roundings); `qSolve(tail, dens, t, up, lo, hi, x0)` (Newton on the logarithm of the
  tail in a bracket), `qDisc` (the smallest count reaching a level). `DIST.norm`, `t`, `F`, `chi2`,
  `gamma`, `beta` (`pdf`, `cdf`, `sf`, `ppf`, `isf`), `binom`, `pois`, `hyper` (`pmf`, `cdf`, `sf`,
  `ppf`); sf is the upper tail as such. `tools/stats-test.mjs` checks their properties, the bench their
  values (fixtures `stats.json`; the special functions to 10⁻¹⁵, tails to 10⁻¹³, quantiles to 10⁻¹⁵).
  **The studentized range and Dunnett's t** (STATS_SPEC 2.4): `glNodes`/`GL20` (Gauss–Legendre),
  `lcInt(lf, lo, hi, step)` (∫ e^lf over one peak: a scan, golden sections, each side's width where lf falls
  by 4.5, panels of that width to a fall of 46; `[M, S]`, e^M·S), `GK21`, `gk21`, `gkInt(f, pts, rtol, atol)`
  (adaptive Gauss–Kronrod), `nQ`, `rangeSf(w, k)` (P(range of k normals > w), 1 − (…) never formed; k = 2
  closed), `rangePdf(w, k)` (its density, the same way; `ctrlConst`'s d₃),
  `lchiU(nu)` (ln of s's χ density times s, in ln s, Stirling's part apart), `overS(h, c, nu)` (∫ over
  s; ν past 10⁸ the normal's), `tukeySf(q, k, nu)`, `tailInv(sf, p, x0)` (secant on ln sf), `tukeyIsf`,
  `dunnettSf(c, lam, nu, two)` (λ_i = √(n_i/(n_i + n₀)), the inner integral by `gkInt` from each comparison's
  peak), `dunnettIsf`, `DIST.tukey`. Within 1e-15 of 40-digit references (`range.json`).
- **Fits** come in two kinds. `MODELS` (each with `params`, `ph`, `formula`, `f(x,p)`,
  `guess`, optional `derived` with delta-method errors) drives "Curve fit".
  `{kind:"composite", spec, x0, …}` drives "Peak fit". `fitModel(fit)` hands either to
  the plot, the CSV export and the report. **Each column keeps its fit made by hand** (FIT2_SPEC 4.9, 26.12: a project
  had kept one, so fitting a second column took the first one's away): the last one made is `p.fit`, the others
  `p.fitKeep` (`{colId: fit}`, in `UNDO_KEYS`); `handFit(c)` reads, `putFit(f)` and `newFitPatch(f)` are the patches
  that write (a changed fit where it is kept; a new one, the last going to its own column), `handFits(p)` all of
  them, `isHandFit(f)`: no code reads or saves `p.fit` for a column by itself. `activeFit()` returns the analysed
  spectrum's fit (`handFit`, else its row of the batch fit, else `p.fit`
  whatever it was made on), and `shownFit()` is the one the graph draws with its bands, peaks and residuals (only on the column it
  was fitted to, so every graph, pictures included, draws its spectrum's batch fit); on an overlaid graph the other
  curves' `handFit`s are drawn too, their line alone, all over the data. The Fit
  window's drafts start from `activeFit()` too (another column's fit lends its model and settings, the starts measured here). Anything
  that reads `p.fit` must go through those, not `MODELS[p.fit.model]`; a model by id is
  `getModel(id)` (one of `MODELS`, or `"u:<fnId>"` for a user's function). Stored fits carry
  `dep`, `tval`, `pval` and `ci` with non-finite values written as `null`.
  **User functions**: `p.userFns` (`[{id, name, expr, params:[{n, init, lo, hi, dim}]}]`, in
  `UNDO_KEYS`) and a per-browser library (`libFns`, `libSave`, under `kurve.fns`). `userModel(fn)`
  compiles one into a MODELS-like object (`user`, `def`, `expr`, `lo`/`hi` bounds, `guess` from
  the stored starts or `guessUserParams`), cached. A fit with one stores a copy in `fit.fn`, and
  `fitModel` uses that copy, so editing or deleting the function never changes a result; a
  library function used in a fit is added to the project. `draftModel(d)` is the curve
  panel's model (falling back to the fit's copy, then to a Gaussian). `editUserFn(id, {from})`
  is the editor (formula, live check with the line of a mistake, a preview of the function at
  its starts over the data, start/limits/unit per parameter), `deleteUserFn`, `adoptLibFn`.
  The report's Method and the CSV state the formula and its limits. A function with `peak {xc, A, w}`
  (the editor's *A peak shape too*, `#fbPk` with `#fbPkX`, `#fbPkA`, `#fbPkW` guessed from the names, one
  parameter in two roles refused; FIT2_SPEC 4.7) is a peak shape too: `peakShapeOpts()`/`shapeOptsHtml(cur)`
  list it as `u:<id>`, *(yours)*; `newPeak(type)` makes a draft's peak, carrying a copy of the function
  (`{type, fn}`), `shapeName(t)`; `runPeakFit`, the draft from a fit and `batchFoundSeed` carry `fn`; the
  report's Method states the shape's formula and roles.
  A parameter that stopped at a limit (`atBound`) has no meaningful standard error: tables
  show "at its limit" instead of ±, and derived peak quantities (height, FWHM) leave it out of
  the delta method. A tied parameter shows its value with the carried error and what it follows.
  **X errors in fits**: the curve and peak drafts carry `xerr` (default on when the spectrum
  has X error bars, `hasXErr(c)`), the Fit window's "Include the X errors" (`#wtx`, `#pwtx`);
  `runFit`, `runPeakFit` and `fitOne` (from the template's `xerr`) call `odrFit` with each
  point's X error (`xErrsOf(c, pts)`: half its X bar from `errGeom`, in the final X units) and
  its Y error if weighted; the fit stores `xerr:true` and `odr` (`odrNote`: s, iterations,
  converged; not the shifts). `weightText(f, ascii)` says how a fit was weighted everywhere
  (Results, the copied table, the report, the CSV); `fitWarnings` notes the Y scatter found;
  `fitStale` notices a lost X-error column; the prediction band uses s². A global fit does not
  use X errors. `fitUnits(f)` gives the units of the fit's own spectrum (Results, the copied
  table and the report used the analysed spectrum's).
  **Straight lines and polynomials** (FIT2_SPEC 4.1): `polyDirect(model, X, Y, W, B, scale)` (null for another model;
  `{res}` the solve, `{start}` a solution that breaks a limit, held within them) in `runFit` and `fitOne` before
  Levenberg–Marquardt, unless a constraint or the X errors; the fit stores `ctl.method "qr"` and `poly`, its Iterations
  strip `L.direct` (*solved directly*). `fitModel` evaluates such a fit from `poly` at its own parameters (by value) and gives
  `FM.poly` and `FM.var(x)` (the band); `fitView(f)` (`{FM, f, raw, p, cov, fixed, centred}`: the centred coefficients when
  none is fixed) is what `findCtx` and `fitDiag` work from; `ctlText` names *least squares (QR), solved directly*;
  `polyAbout(P)` (t = (x − c)/s) in `statsList`'s *Solved in* (not `statsBrief`'s), the report's Method and the CSV;
  `polyGuess(k)` the models' guess (`polyfit` where the ANA block is not loaded). `poly10`, `#polyOrder` to 10.
  **Robust fits and bootstrap intervals** (FIT2_SPEC 4.8): the drafts' `robust` ("huber", "bisquare" or null; `robOf(o)` reads a
  draft's, a fit's or a template's) and `boot` (`bootOf(d)`: `{on, kind, B, seed}`), the Fit window's *Robust* (`robSel`,
  `#fitRob`, `#pfRob`, `wireRob`: the next fit) and *Bootstrap intervals* (`bootHtml`, `#fitBoot`/`#pfBoot` with `…BootK`,
  `…BootB`, `…BootS`, `wireBoot`: ticked, the fit on screen at once; off, its bootstrap taken away, one undo step). `runFit`
  (both roads: polyLsq each round with `polyJac`, or Levenberg–Marquardt at a tolerance of 1e-9), `runPeakFit` and `fitOne` run
  `robustFit` after least squares; refused with the X errors (`ROB_ODR`) or constraints (`ROB_CONS`); a fit keeps `robust`
  (`robRec`: kind, k, s, iter, conv; no `poly`), `ctlText` adds *then iteratively reweighted*, `statsList` *Robust* (`robText`),
  `fitWarnings` `robust` and `robconv`, the prediction band the scale squared, `batchTemplate` and saved fit settings carry it.
  `fitData(f)` (the points as fitted, `fitDiag`'s first half, shared), `robWeights(f)` (each point's weight again from its
  residual and s, memoised in `ROBW`; `{w, by, low, zero, n, D}`), drawn in the residual panel (`circle[data-rw]`, a point at 0 an
  open ring; past 1500 points `path[data-rwlow]`). `afterFit` starts the bootstrap while ticked; `bootJobOf(f, b)` (the set, X,
  Y, W, scale, p, robust; refusals in words), `runBoot(f, b)` (`computeRun` of `bootFit`, on the page with no worker; `S.bootRun
  {at, pid, stop, v, B}`; the result saved on `p.fit` as `boot {se, ci, B, fails, kind, seed, conf, at}`, one undo step, a log
  line; dropped when the fit changed meanwhile), `bootProgress` (`#rBootPct`, `#rBootBar` in place). Results' `honestHtml(f)`/
  `wireHonest` (`section[data-rd="rob"]`: the scale and the 12 points that count least; `section[data-rd="boot"]`: running, a
  progress line and `#rBootStop`; done, the table and `#rBootAgain`, the next seed), `honestText` (the copied table, the CSV under
  `# `), `reportHonestHtml` (the report), the Method's *Robust:* line.
  **Fit control** (`ux/spec/FIT_SPEC.md` slice 1; curve fits): the draft's `ctl`
  (`{maxIter, tol}`, `FIT_CTL` 400 and 1e-12, read through `fitCtl`), the Fit window's *Fit
  control* group (`fitCtlHtml`, `wireFitCtl`: the method named, *Iterations, at most*,
  *Tolerance*, back to the defaults; a field updates the group in place, never redraws the
  form), stored on the fit as `ctl {maxIter, tol, method:"lm"|"odr"}` and said by `ctlText(f)`
  (Results' Fit control row, the report's Algorithm line, the CSV; a fit from before has none
  and ran with the defaults, 300 iterations for orthogonal distance). `runFit` runs
  Levenberg–Marquardt in slices of about 80 ms (`S.fitRun {stop, d, pid, col, model, done, p,
  lam}`; the footer's Fit becomes *Stop*; a change of column, model or project ends it), and
  saves through `saveCurveFit`; a fit that settles in its first slice is done before `runFit`
  returns. *Stop* makes the last values the starting values and saves nothing. **1 iteration**
  (`stepFit`, not with X errors) takes one step from the starting values and makes the result
  the new ones (one undo entry, no fit saved). **Iterations** (`S.fitLog`: `fitLogFor` starts
  or carries on a list, carrying on when the run starts where the last ended, with its λ and
  finite-difference scale; `fitLogRow`, `fitLogBody`, `fitLogHtml`, `renderFitLog`, the last
  `FITLOG_MAX` rows): row 0 the starting values, then every step's reduced χ², λ and
  parameters, and a note on how it ended; open by itself only while running or after a step
  (`L.byStep`), else as the user last left it (`S.flogOpen`, from the summary's click). While
  the Fit window is open the model at its starting values is drawn dashed over the data
  (`curveOverlay`, "estimate" in the legend, `path[data-cstart]`), and not when it is the fit.
  `fitWarnings` says when a fit stopped at its limit; `batchTemplate` carries `ctl` and
  `fitOne` runs with it. *Remove fit* is in the fit's summary (`fitSummary(f, more)`), so the
  footer (Fit, 1 iteration, Guess, Done; a peak fit's Fit n peaks, Reset to estimates, Done)
  keeps to one row in the dock and holds buttons only, and *Fit every column…* is Analyze › Fit tools'
  and the Batch window's.
  **How points count** (`FIT_SPEC.md` slice 7): `fitWeights(kind, Y, E, Wc)` (in MODELS: each
  point's factor 1/σ, `none` 1, `yerr` 1/e, `counts` 1/√y, `col` √w; `{fail:"noerr"|"nocount"|
  "noweight", bad}`; `scale` true for none and a column, relative weights) and `lmFit`'s
  `opt.scale` (the covariance scaled by the reduced χ², said rather than read from W). A draft,
  fit or template has `weight` (`none`, `yerr`, `counts`, `col` with `wcol`) beside the older
  `weighted` (`weightOf(o)` reads either; `weightRec(WT)` is what a fit stores, `weighted` kept
  true for any weights); `weightsOf(o, pts)` gives `{W, scale, kind, key}` or `fail` in words
  (a `yerr` draft with no error column is `none`). The Fit window's *Weights* list (`weightSel(id,
  d)`, `#wt`, `#pwt`, `setWeight`: None, Y error disabled without an error column, Counting, the
  sheet's columns with numbers, not the one fitted nor an X; each option's tooltip says what it
  does). `runFit`, `stepFit`, `runPeakFit` refuse a `fail`, and a column's weights with the X
  errors (`WCOL_ODR`); the orthogonal distance fit takes σ = 1/W. `fitDiag`, the prediction band
  (σ² of the nearest point, the curve's value for counts, reduced χ²/w for a column), the ANOVA's
  note, `fitStale` (a column of weights gone), `weightText` (each kind, in words and ASCII), the
  global statistics and the batch CSV read the kind. `batchTemplate` turns a column's weights to
  none (they belong to one column); `fitOne` and `fitTogether` use `yerr` or `counts` where every
  point allows it, and each row stores what it used.
  **The apparent fit** (the second half of slice 7): `APP_TF` (log10, ln, log2: `tf`, `ti`, the
  slope `dv`), `appModel(f, app)` (y = ti(f(tf(x)))) and `appPoints(app, X, Y, W, weighted)`
  (into the axes' space, W over the slope, or `badX`/`badY`) in MODELS; `appOf(cfg)` (the graph's
  logarithmic axes, `{x, y}` or null), `appText(a, ascii)` ("log₁₀ y against x"), `appBad`,
  `APP_ODR`, `parUnits(f)` (no units for a logarithmic axis's dimension: `paramRows`,
  `derivedRows`). The draft's `app` (the switch `#fitApp`, shown while `appOf()` or the draft has
  it; ticking re-guesses, one undo entry; `guessDraft` and `curveOverlay` work in the axes'
  terms); `runFit` and `stepFit` fit `appPoints`' X and Y with the raw model; the fit stores
  `app`. `fitModel` gives `f` in the data's terms (drawing, Find X/Y, the worksheet's columns)
  and `raw` with `app`; `fitResiduals`, `residsOf`, `fitDiag` and the bands (worked out in the
  axes' terms, carried back by `ti`) read `raw`. `fitWarnings` adds an `app` note; `statsList`
  *Fitted as*; the report's Method and the CSV a line. `batchTemplate` carries it, `fitOne` and
  `fitTogether` fit in the axes' terms (a range in the data's X).
  **Starting values and constraints as formulas** (`FIT_SPEC.md` slice 8): in MODELS,
  `dataMeasures(X, Y)` (`START_NAMES`: xmin, xmax, xmean, xspan, ymin, ymax, ymean, yspan,
  yfirst, ylast, xat, xatmin, fwhm, area, n), `startPrep` (max(y) and the like to their names),
  `evalStart(src, M)` (`{v}` or `{err}` in words); `parseCons(text, names)` (`a = formula`, `a < b`,
  `<=`, `>`, `>=`, ≤, ≥, `#` notes; `{eqs, ineqs, order, any}` or `{err:{line, msg}}`: unknown
  names, itself, set twice, a circle, x), `consApply` (the formulas alone), `consBack`/`consFwd`
  (the parameters from the fitted ones, each inequality's larger as the smaller plus a
  difference, and back), `consProblem` (the fit in the fitted ones' terms: followers fixed, each
  difference's limit 0, strictly above it for `<`), `consResult` (the covariance through the
  map's Jacobian; a follower's t, p, interval and dependency left out, as a tie's), `consFit`.
  The draft's `initFx` (per parameter, the formula or null) and `cons` (the text); a model
  change clears both. `startsFx(d, m, X, Y)` measures them on `fitXY(d)` (the points as fitted)
  in `runFit`, `stepFit` and `guessDraft`; the grid's Start shows a formula as typed
  (`input.pgsfx`, its value the tooltip, kept by `pgMarks`) and a follower's start as `= formula`
  (`input.pgfol`, Fix and limits off; an inequality's larger says `≥ a` in the limits); the
  *Constraints* box (`#fitCons`, `#fitConsHint`: `consHint` as typed, `consErr`; a change redraws
  after the event). `consOf(o, m)` parses a draft's, fit's or template's; `runFit` and
  `stepFit` run `consProblem`'s problem (rows of Iterations through `consBack`; Stop and 1
  iteration put `consBack`'s values in the starts and clear the formulas) and `consResult` before
  `saveCurveFit`, which stores `cons` and `initFx`; refused with the X errors (`CONS_ODR`) and for
  a fixed larger (`consFixed`). `paramRows` marks a follower `tied` ("follows: b = …"); `fitDiag`
  takes followers as not free through `consApply`; `statsList`'s Constraints (`consSummary`), the
  report's Method (and the formula starts, `fxStartsText`) and the CSV state them;
  `batchTemplate` carries `cons`, `fitOne` uses `consFit`, `fitTogether` refuses them.
  **Saved fit settings and following** (`FIT_SPEC.md` slice 9): `p.fitSets` (in `UNDO_KEYS`,
  `projFitSets`, `saveProjFitSets`) and the browser's `kurve.fitsets` (`fitSetLib`,
  `fitSetLibSave`), each `{id, name, at, by, model, fn, init, initFx, fixed, lim, dig, weight (a
  column's as none), app, cons, ctl, conf, xerr, follow, range {x0, x1, xu} or null}` from
  `fitSetOf(d, c)`; `fitSetText` (the tooltip), `saveFitSetAs`, `renameFitSet`, `copyFitSet`,
  `deleteFitSet`, `useFitSet(s)` (the draft set, one undo entry, a carried function adopted, the
  range used only in the same X units, formula starts measured, a toast with Fit),
  `fitSetMenuItems` (`#fitSets`, *Saved*, in the panel's head, `.fithd`; Analyze › Fit tools › Fit
  settings). A fit's `follow` (the drafts' `follow`; `followSw`, `#fitFollow`, `#pfFollow`,
  `setFollow`: the fit on screen at once, one undo entry): `followFits()` in `renderAll` after
  `followPeakSets` refits `p.fit` through `fitOne(c, batchTemplate(f), f.params)` (a column's
  weights kept, `fitOne` now taking them) when its column's `pipeSig` or `maskSig` changed, saving
  with a log line and no undo entry; a failure stores `followFail` and `followTried` (not tried
  again for the same data), said by `fitWarnings` (`follow`); `statsList` has *Fitted again*.
  **The function editor grown** (`FIT_SPEC.md` slice 10): a function of yours may carry `cat`, per
  parameter `mean` and `fx` (a start formula, `init` null), `cons` and `derived` (text, one a line;
  `parseDerived(text, names)` in MODELS, `{list:[{name, src, fn}]}` or `{err:{line, msg}}`).
  `userModel` gives `mean`, `cat`, `cons`, `derived` (for `derivedWithErr`) and a `guess` that
  measures `fx` (`evalStart` on `dataMeasures`); its cache key carries them. `editUserFn` has
  Category (`#fbCat`, a datalist of those in use), a Meaning column (`fbM_<key>`), starts as
  formulas (checked on the preview's data, or the names alone with none), Constraints (`#fbCons`,
  `parseCons`) and Derived values (`#fbDer`), each refused in the one message with its line.
  Choosing a function (`chooseModel`, the editor's save) gives the draft its constraints and
  formula starts (`ufnDraftFrom`). The model list files your functions and the library's by
  category (`byCat`; a category is searched too) and has *Your functions…* (`data-morg`).
  `openFnOrganizer()` (Analyze › Fit tools › Function library…): every function of the project and the
  library in one table by category (`#fnOrg`, `.fnorg`), name and category typed in place (one
  undo entry for the project's, the library's copy too), Edit… (closes it, adopting a library
  function first), To browser, To project, Delete (`deleteUserFn`, or the library's with a
  toast's Undo).
  **The parameter grid** (`FIT_SPEC.md` slice 2; `paramGridHtml`, `wirePGrid`, `pgMarks`):
  each parameter with its unit and meaning (`MODELS[k].mean`, also in Results), Start and
  Fix, Lowest and Highest (each with a ≤ or < button, `data-prel`; typed, empty for the
  model's own, shown as the placeholder, or `none`), Fitted and Error (columns of their own,
  `fmtVE`, fmtPMd's pieces), the 95% interval,
  Dependency and Digits. In a window narrower than 700 px one view at a time (`PG_VIEWS`,
  `S.pgView`: Starting values, Limits, Results; the fitted value is beside the starts too),
  by container query on `.pgw`; wider, every column. The draft keeps `d.lim` (`{lo, hi, slo,
  shi}`: a number, null for the model's own, false for none; `draftLims` sizes it,
  `boundsOf(L, m, p0, fixed)` resolves it through `fitBounds`) and `d.dig` (significant digits
  per parameter, null for automatic); a model change clears both. A field writes the draft and
  marks in place (a start outside its limits `.oob`, `.pgnote` for a parameter held by equal
  limits), never redrawing the form; crossed limits are refused with a toast and the field put
  back. `runFit`, `stepFit`, `fitOne` and `fitTogether` fit within them; a fit stores `lim`
  (`limRec`: only when something is typed) and `dig`, and its `fixed` includes a parameter
  held by equal limits. `limText(f, ascii)` says them ("0 < w; 1 ≤ xc ≤ 5", resolved over the
  fit's own model, fixed ones left out): Results' Limits row, the report's Method (`Limits:`,
  once, the function's line no longer carrying them) and the CSV (`# limits`). `fmtPMd(v, e,
  dig)` shows a value and its error with chosen digits (the grid, Results and the report; the
  CSV and the copied table keep every digit); changing the digits of the fit on screen saves
  them on it at once (one undo entry).
  **The confidence level and the residuals** (`FIT_SPEC.md` slice 4): a draft's `d.conf` and a
  fit's `conf` (null or missing for 95%; `confOf`, `confPct`, `confKeep`), set in both Fit
  windows' options (`confHtml`, `wireConf`, `setConf`: 90, 95, 99, 99.9 or Other…; the fit on
  screen takes it at once, one undo entry), carried by `batchTemplate`, `fitOne` and global
  rows. `ciOf(f, i)` is a parameter's interval at it (`ciDof`: a global row's whole dof),
  read by the grid, `paramRows`, Results, the copied table, the report and the CSV; the bands
  use `tCrit(confOf(fit), …)`, and their labels say the level. `fitDiag(f, {auto})` is the
  analysis on the fit's own points (in its range, weighted as it was; tied, fixed and at-limit
  parameters not free; memoised in `DIAG`): `residualStats`, `out` (`outliersOf`) and `anova`;
  null for a fit with the X errors; with `auto` (the notes, the raw panel) null when 2m sweeps
  of the model, timed on one, pass 120 ms (`DSKIP`). `RES_KINDS` (raw, std, stud, del) and
  `RES_VIEWS` (x, fit, order, hist, prob, lag); the graph's `residKind` (`resKind()`, the Format
  dialog's layout page, Results' list) is what the panel under the graph shows, against X, with
  the deleted residuals' limit (`data-rlim`) and outliers ringed (`data-rout`); `S.resView`
  (`kurve.resview`) is Results' view. `residChartSvg(D, kind, view, o)` draws one view (one path
  of dots, the limit, rings, a histogram's normal curve, probability paper's line `data-rref`).
  Results' `diagHtml(f)`/`wireDiag`: the sections Results' own **Show** (`#rShowB`, `rShowItems()`; until 26.12 switches of the Fit window) has ticked
  (`rShow()`, `RSHOW_DEF`, `RSHOW`, `setRShow`, per
  browser under `kurve.rshow`; since 11.11, information hygiene, `ci` the intervals' column,
  `tp` t and Prob > |t|, `dep` the dependency (columns of the parameter table, `paramTableHtml`,
  in `.rtabw`; no second line under a parameter, no red row), `anova`, `corr`, `cov`, all off,
  `resid` and `find` on, and for a peak fit `par`, every parameter (off)), each an open
  `section.rsec[data-rd]` with its `h4`, never folded: Analysis of variance (`anovaRows`),
  Correlation matrix and Covariance matrix (`covRows`: the free parameters; above 0.95 marked;
  no analysis needed), Residuals (kind and view lists, the chart, the outliers with Mask,
  `maskOutliers`, one undo entry); `diagStats(f)` puts the residuals' scatter s and the outlier
  limit in the statistics beside the table. Only while Results is open, and for a heavy fit one
  section with *Work it out* (`#rDiagGo`, `S.rDiagAt` the fit asked for, `resDiag`).
  `fitWarnings` adds `outliers`; `reportDiagHtml` and `diagText` (the copied table, the CSV
  under `# `) carry everything whatever Results shows, as does the report's parameter table
  (`paramTableHtml(f, true)`).
  **Find X/Y** (`FIT_SPEC.md` slice 5): `fitYAt(f, p, cov, fixed, x, t)` (in MODELS: the
  curve's Y, its standard error by the delta method as the confidence band's, `null` when a
  parameter it moves with has no covariance, and the interval at t) and `fitXAt(f, p, cov,
  fixed, y, a, b, t, n)` (every X in [a, b] where it takes y: a grid of n steps, bisection for
  each crossing, a golden-section narrowing for a touch, `touch:true` and no error; each
  crossing's error the curve's over its slope; `ymin`/`ymax` the curve's range there, narrowed
  from the grid; at most 100, `more`). Results' section (`rShow().find`, on; `findHtml`,
  `wireFind`): `#fyX` and `#fxY` with their `output`s written in place on input (`findYOut`,
  `findXOut`; `fmtAt` gives an interval's ends fmtPM's decimals), what is typed kept in
  `S.findXY`, Escape clears; `renderResults` keeps the focused field and its caret across a
  redraw. `findCtx(f)` (the model's function, the parameters, `f.cov`, `f.fixed`, t as the band's,
  `findSpan(f)`: the fit's `range` or its points' extent). *Fill a column…* (`#rFindFill`,
  `findFillDlg`, `findFill(f, {what, from, many, err, ci})`): a column of the sheet shown (the
  selected one, else the fitted column's X) read into new `ignore` columns after it on its sheet
  (the value, its standard error, the interval's ends, each with a comment naming the fit), one
  undo entry, a raw-data record entry, a log line, a toast saying what was left empty.
  **The fit in the worksheet** (`FIT_SPEC.md` slice 6): `fit(B)` and `resid(B)` are formulas of
  their own (`fxParse` takes either as a whole formula of a Y column on the sheet, `c.fx = {src,
  refs, fit:"fit"|"resid"}`; anything else naming them is refused in words; the suggestions list
  them), computed by `fxFitEval` (through `fxEval`, so `recalcFx`, `rawCols`, the check code and
  every refusal to type over a computed column treat them as formulas): the column's fit
  (`laneFit`) at each point of its processed data in the fit's range, in the point's recorded
  row (`idx`), masked points included; an error when the column has no fit; a note when it is
  out of date (`fitStaleFor`), in `FX_NOTE` (the header's `.fxm.old`, its title, the bar's
  hint on F(x)=, the column menu). `save` recalculates them when a patch carries `fit` or
  `batch` (and adds `cols` to it when they changed). `fitToSheet(f)` (Results' `#rToWs`,
  Analyze › Fit tools › Fit to worksheet, the fit curve's menu): Fitted values and
  Residuals after the column and its error columns, `ignore`, one undo entry, a log line, no
  record entry; once per column (`fitColsOf`), asked again it shows them; a derived spectrum is
  refused in words.
- **A fit's curves are columns** (FIT2_SPEC 4.9, the user's words of 26.12; after `laneFit`): a column `{src, from: "fit", part: "fit"|"res"|
  "base"|"less"|"pk", pk (the peak's id)}` with the id `fitColId(src, part, pk)` (`ft_<col>_<part>`), found by `colById` whether or not it is
  stored (`fitVirtual`, `fitIdOf`), and stored in `p.cols` only while something uses it: `fitColRule(p, patch)` in `save`, as `gownRule`
  (worked on, on a graph, read by an analysis or a step, another column's source; one with steps of its own stays). `fitParts(f)`,
  `fitPart(f, c)`, `fitPartName`; `isFitCurve(c)` (with no steps), `fitHome(c)` the column fitted (what every reader of the active column that
  is about its fit asks); `fitFn(f, part, pk, base)` the formula, `fitCurve` its points (1 001 evenly spaced over the range fitted, doubled
  until straight lines between them are within a thousandth of its height, 16 001 at most, `idx` below 0: no rows), `fitSeries(c)` what
  `pipeOf` starts from (the residuals and *less* at the data's points, rows and masks), `fitKeyOf` its place in `pipeSig`, so everything made
  from it follows a new fit; `fitCols({sid})` the ones offered in lists (`anaDlg`'s *From fits*, `peerList`'s `fits`, Plot setup's grid; never
  in `scopeCols`, never a column its own fit: `pipeOf` would go round). **On the graph**: every line of a fit carries `data-fitl` and is in
  `geo.fitLines`; `seriesAt` takes the data first where they run together and the next one under the pointer when pressed again
  (`geo.fitHit`, `fitHitSel`); `S.gsel` `{kind: "fit", col, part, pk}`, `fitSel()` its column, which is `subjCol()`'s answer, so the menus act
  on it; the line's menu has *Make it a curve* (`fitOnGraph(id, {gid, act, quiet})`: in its column's place on the graph, looking as it did, the
  line then not drawn, `fitIsCurve`; `ensureGraph` does it for Peaks and Integrate), *Open in new graph*, *Values to a sheet* (`fitValues`,
  `anaMake(kind, inp, kp)` an analysis without its dialog; the kind `values`, Data › Columns, any column's processed X and Y); a curve's menu
  *Its fit*. `fitBack()` takes the commands that fit back to the column. `fitReads(cfg, off)` the readers' curves of fits (`rc.f` the formula,
  read exactly in `xhCrossings`; `rc.color`, `rc.home`). `removeFit` takes the columns made from it.
- **Curves read off a picture** (COVERAGE_SPEC C.9): in ANA, before `fitCompare`: `digMap(p)` (`p.m` {x1, x2, y1, y2: [px, py, value]}, `lx`, `ly` → `{at(px, py), to(x, y), turn, skew, ux, uy}` | `{fail, at}`), on a picture `{w, h, d (RGBA)}`: `digBg`, `digBox`, `digStraight`, `digCover` (each pixel's share of
  a colour), `digTrace(im, {c, tol, box, step})` (the best way through the runs of that colour, its thickness taken off) → `{pts, thick, cols}` | `{fail}`, `digSymbols`, `digColours`, `digSnap(im, px, py, "x"|"y")` (onto the tick beside, else where it was), `digInside` (the plot's inside), `digClean(p)`, `digRun(p)`,
  the kind `digit` (typed; `p.pic` names an entry of `p.pics`, which `picRule` counts). The page, after `ANA_FORMS.func`: `digitDlg({id | again | file})`, `S.dig` its state, `#digModal` (`#digL` the three steps by `digPanel`, `#digC` drawn by `digPaint`, `#digSay`, `#digGo` → `digAdd`), `digToS`/`digToP` picture and screen,
  `digHandles`, `digPush`/`digUndo`, `digClose` (`S.digLast`, *Open again*). A test clicks the picture at `digToS(px, py)`. `tools/ref/graph_fixtures.py` → `tools/ref/graphs/`, `fixtures/graphs.json`; ref-test's `digTrace.*`, `digSymbols.*`, `digSnap.place`, `digMap.values`; `tools/flows/readcurve.mjs`.
- **The worksheet's small commands** (COVERAGE_SPEC C.7): pure, in ANA after `RS_COLL`: `natCmp(a, b)` (numbers in names by their value, a leading minus and decimals), `colOrder(cols [{id, role, of, key}], dir)` → `{ids, how: pairs|within}`
  (an X before its columns, an error column behind its Y), `rowParts(rows, vals, {every | order})`. The page, before `addColumn`: `copyAsItem`, `wsCut(e)`, `colsCopied(cols, {fx, steps, rows})` copies with ids of their own (`rows`: values alone), `sheetsWith(L, src, o)` new sheets in
  one undo step (`of` the sheet they came from), `copyColsDlg(ids)` (`#ccTo`, `#ccM`, `#ccS`, `#ccF`), `colKeepValues(ids)`, `sortColsDlg()` (`#scB`, `#scR`, `#scD`, `#scP` the order as it will be), `colsPut(raw, next)` (also `moveColsBefore`'s), `sheetPartItems(sid)`, `clearSheetDlg`
  (`#csV`, `#csA`), `splitSheetDlg` (`#spB`, `#spN`, `#spI`, `#spV`, `#spP`), `rowsShownToSheet()`; `stepCopied(s, m)` a step for a copy of its column. `tools/flows/columns.mjs`.
- **Across columns** (COVERAGE_SPEC C.10): in ANA before `ANA_KINDS.corr`: `rowWise(ins, p)` (the columns' processed points aligned by recorded row), `rowStats(v)`, `ROW_STATS`, `pAdjust(p, none|bh|holm|bonf)`, `P_ADJ`, the kinds `rowstat` (`p.stats`, `p.key`) and `rowtest` (`p.b` the
  second set's column ids, `test` welch|student|paired, `adj`, `alt`, `conf`, `key`), both `pts`, `rowKey` (`anaPts` gives the column `p.key` its `cells`) and `heavy`; `report.rowplot` the column *Plot them* draws; `rsRedcols` (`RS_FN.redcols`: `mode` merge|nth, `n`, `start`, `agg`). `ROW_FORMS`
  (`#aRs_<k>`, `#aRb_<id>`, `#aRt`, `#aRp`, `#aRk`, `#aRmsg`), `rowSets(C)` the sets by name; `#aQm`, `#aQn`, `#aQa`, `#aQs`. A form that draws ticks of its own in `wire` sends an `input` event, or OK stays as it was before they were there. The import's `repeatCols(header)`: *run 1, run 2, run 3* are no
  axis. `tools/ref/row_fixtures.py` → `fixtures/rows.json`; `tools/flows/replicates.mjs`.
- **Your settings in one file** (COVERAGE_SPEC C.14; before `openPrefs`): `SET_KINDS` (`{k, one, many, ls (its key in the browser), read(), clean(thing)}`: functions, fitSettings, importSettings, styles, templates, loops), `SET_PREFS`, `settingsText(kinds, prefs)`, `settingsSave()` (`#stS_<k>`),
  `settingsPick()`, `settingsRead(text)` → `{rows [{K, q, mine, st: new|other|same}], bad, prefs}` | `{fail}`, `settingsOpen(f)` (`#stN_<i>`, `#stD_<i>` keep|take|both, `#stP_<i>`), `isSettingsFile` (`.kurvesettings`), `setBody(q)` what makes two alike. **A new thing kept per browser is added to `SET_KINDS`, a new preference to
  `SET_PREFS`.** `lookClean(l)`, `fitSetClean(s)` what `normalize` and this clean a style, a template's look and a fit setting by. `tools/flows/settings.mjs`.
- **Decimate** (COVERAGE_SPEC C.13): the step `decimate` (`q`, `how`: filter|mean|none), `decimFilter(y, q)` (Chebyshev I of order 9, 0.01 dB, its edge at 0.8 of the new Nyquist, forwards and backwards), `decimateY(y, q)` the bench's. `tools/ref/decimate_fixtures.py` → `fixtures/decimate.json`.
- **Lifetimes and strengths** (COVERAGE_SPEC C.12): STATS holds `neuSum`, `digammaFn`, `trigammaFn`, `gammaFit(v)`, `weibFit(v, F)` (F which units failed). In ANA before `ANA_KINDS.ctrl`: `kmCurve(T, F, {conf, ci})` (`KM_CI`) → `{t, risk, d, c, S, se, lo, hi, med, mlo, mhi, mean, semean}` (R's survfit's rules),
  `kmAt(K, t)`, `logrankTest([{T, F}], logrank|breslow|tarone)` → `{X2, df, p, O, E}`, `weibCov(T, F, β, η, γ?)`, `lifeRoot`, `weibTop`, `weibThreshold`, `weibLife(T, F, {thr: null | number | "fit", conf, ci: "lr"|"wald", shares})` → `{b, h, g, seb, seh, seg, blo …, mean, semean, life [{p, t, se, lo, hi}]}` | `{fail}`,
  `medianRanks`, `weibRank(T, F, {thr, on: "x"|"y"})`, `lifeFailLevel(name, levels)` (which value is a failure), `lifeUnits(ins, p, notes)`, the kinds `km` and `weib` (`typed`, `cats`, `draws`: `lifePlot(id)`; `p.t`, `ev`, `fail`, `grp`; the sheet's `kx0`/`ky0`/`kp0`/`km0`, `sx0`/`sy0`, `px0`/`pf0`, `lx0`/`lf0`, `bx0`, `ux0` what the
  graph draws). Forms: `lifeHtml`, `lifeWire`, `lifeRead`, `lifeOk` shared (`#aLtT`, `#aLtE`, `#aLtF`, `#aLtG`), `#aLtA`, `#aLtC`, `#aLt_<test>`, `#aLtP`; `#aLtM`, `#aLtH`/`#aLtHv`, `#aLtS`, `#aLtI`. The axis scale `weib` (`AX_SCALES`), `DIST_KINDS`' `weibull` and `gamma`, `GRP_STEPS`' `same` (one colour, each curve of
  its own type; `profPlaces` counts it as one curve), `logShort` (a logarithmic axis with fewer than two decades' marks). Help `lifetimes`. `tools/ref/life_fixtures.py` → `fixtures/life.json`; `tools/flows/lifetimes.mjs`.
- **Two columns' distribution and the scatter matrix** (COVERAGE_SPEC C.11): in ANA before `ANA_KINDS.grid`: `hist2d(X, Y, ox, oy)` (each axis's `histBins` options; `BIN2_MAX` a side), `kde2(X, Y, {bw: [sx, sy] | null (Scott's rule, leaning as the points do), nx, ny, x0, x1, y0, y1, points})` (each row
  by a recurrence outwards from the kernel's top; past `KDE2_PTS` points `d` is read off the grid, `read`), the kind `dist2` (`typed`, `xs`, `mat`, `draws`: a new one is drawn at once, `anaMatPlot` in the same undo step; `mode` bins|kde, `as` count|pct|dens); `ANA_FORMS.dist2` (`#a2x`, `#a2y`, `#a2m`,
  `#a2b`, `#a2bx`, `#a2by`, `#a2z`, `#a2w`, `#a2hx`, `#a2hy`, `#a2nx`, `#a2ny`), the report's `dist2Side(id)`, `dist2Points(id)`. `anaScatter(id)` is a square of graphs (`SCAT_MAX` 6 columns: histograms on the diagonal, pairs under it, r a pinned text, X shared by column), `scatterOf(cids)` makes it from
  columns. `tools/ref/dist2_fixtures.py` → `fixtures/dist2.json`; `tools/flows/clouds.mjs`.
- **A table and a picture on the graph** (COVERAGE_SPEC C.8): annotations `t: "table"` and `t: "image"` (`PINBOX`; their shape in the comment before it, after `insetSvg`), pinned by a corner of their own (`an`, `fx`, `fy`: `boxAt`, `boxPut`, `boxCorner(w, h)` the emptiest place, `S.abox` where each stands on the screen), drawn by
  `pinBoxSvg` in `annoSvg`'s layers `top` (tables) and `lines` or `under` (pictures). A table holds no numbers: `tblModel(a)` → `{title, sub, head, al, rows [[{t, a (the part before where its column lines up), text, end}]], foot, none}` by Results' and the worksheet's own functions, `tblLay(M, st, rules)`, `tblDraw(Q, x, y, o)`; `htmlTex(html)` a
  model's `ph` or `formula` as Kurve's LaTeX, `numTex`, `TBL_STATS`, `TBL_PK`, `TBL_ROWS`, `TBL_COLS`; `tableDlg({id | col})` (`.tbdlg`: `[data-tbs]`, `#tbF`, `[data-tbrow]`, `[data-tbst]`, `[data-tbpk]`, `#tbS`, `#tbC` read by `tblRange`, `#tbT`, `#tbP`, `#tbPv`, `#tbMsg`). Pictures: `p.pics` `{id: {d (a data URL: png, jpeg, svg), w, h, name}}` in
  `UNDO_KEYS`, **an entry never changed once there** and shared by reference (`cloneProj`, `cloneKey`, `mergeMap`), `picClean`, `picRule(p, patch)` in `save` (gone with the last annotation or analysis naming it), `picRead(file)` → the entry or `{fail}`, `picUrl` a blob address for the screen (an export has the data URL; `picInline` for a drawing made an image),
  `picPick`, `pictureAdd(q, id)`, `pictureDlg`. `svg{font-variant-numeric:normal}`: drawings are measured so. `tools/flows/tables.mjs`; `tools/safe-test.mjs`.
- **Number formats** (COVERAGE_SPEC C.6): a column's `nf` {k: dec|sig|sci|eng, n}; in PARSER, before `xlsxStyles`: `NF_KINDS`, `nfOk`, `numFmt(v, f)`, `nfCode(f)` (Excel's code, null for sig), `nfOfCode(code)`, `xlsxNumFmts(styles)`; `xlsxSheet`'s `nf` per column (the one most of its numbers have), `head.nf`, `xlsxParts` writes it. The page: `wsText(m, r, c,
  full)` (**full wherever a value is picked up**), `nfSay`, `setNumFmt(ids, f)`, `numFmtDlg(ids)` (`#nfK`, `#nfN`). `tools/ref/numfmt_fixtures.py` → `fixtures/numfmt.json`, `xlsx/formats.xlsx`; ref-test's `numFmt`, `nfOfCode`, `xlsxNumFmts`; `tools/flows/digits.mjs`.
- **Rows as curves** (COVERAGE_SPEC C.5): in ANA, before `RS_FN`: `nameNum(s)`, `nameRest(s)` (a name's number and what follows it), `rowsWide(columns, names)` → `{x: "names"|"row", key: bool}` | null, `rowsCurves(ins, {key, x: names|row|n, row, from, to, every, xn, xu, yn, yu})`, the kind `rows` (columns `x`, `r<row>`, each with `meta`
  {key's name: value}, which `anaWrite` puts on the column). The page, before `fcGraphs`: `rowsGuess(sid)`, `rowsLikely(sid)` (the import's messages), `rowsPreview`, `rowsLook`, `rowsDlg({sid | id})` (`#rwX`, `#rwR`, `#rwK`, `#rwA`, `#rwB`, `#rwF`, `#rwT`, `#rwN`, `#rwXn`…, `[data-rwas]`, `#rwMsg`), `anaRekeep(id, inp, kp)`. `tools/flows/rows.mjs`.
- **Lasso** (COVERAGE_SPEC C.4): `lassoIn(P, sx, sy, box)` (pure, in ANA, the winding rule); the page, before `XH_MODES`: the pointer mode `lasso`, `S.lsDraft` {pts, t, cur, free}, `S.ls` {pid, g, by: {column: Set of recorded rows}} (this session's), `lsSel()` → `{by, n, ids}` | null, `lsCurves()` (each curve drawn with
  its points and its own way to the screen), `lassoTake(ev, pts)`, `lassoClick`, `lsShow`, `lsClear`, `lsRows(m)` (the rows marked in the sheet, `S.lsR`), `drawLasso()` (`#lsLayer`, after each `renderPlot`), `lassoItems()` (right-click, the graph bar's *Points*, `ctxOf().kind` "points"), `lsMask(on|off|only)`, `lsCopy`,
  `lsToSheet`, `lsInvert`. `tools/ref/lasso_fixtures.py` (matplotlib) → `fixtures/lasso.json`; ref-test's `lassoIn`; `tools/flows/lasso.mjs`.
- **Loops** (COVERAGE_SPEC C.3): in ANA, before `ANA_KINDS.between`: `xTurns(x, tol)` (where X turns, having come back by more than a fiftieth of its range; `[{i, d}]`), `loopCycles(x, y, {whole})` → `{how: max|min|start|whole, cyc [{i0, i1, p0, p1}], before, after, gap}`
  (of the cuts that close the one that leaves the fewest points out), `loopPts`, `shoelace(X, Y, E)` → `{area, err}`, `loopLobes(X, Y)` (a closed line taken apart where it crosses itself, each area with its sign), `loopAt(V, W)` (W where V passes 0, up and down), `enclosed(x, y, e, o)`, the kind `encl`; `alongCurve(x, y,
  n, {method, by: length|order, lam})` and `interp`'s `grid: "along"` (`by`, `each`). `tools/ref/loop_fixtures.py` (shapely, SciPy's splprep) → `fixtures/loops.json`; ref-test's `enclosed.*`, `alongCurve`; `tools/flows/hysteresis.mjs`.
- **Formula curves and made-up data** (COVERAGE_SPEC C.2): in ANA, before `fitCompare`: `FUNC_MODES` (y, model, xy, polar, z), `FUNC_NOISE`, `curveSample(fn, a, b, {n, log, two})` (1 001 points doubled to 16 001 until straight
  lines are within a thousandth of the height; `fitCurve` uses it too), `fxInVar` (t or θ read as x, the same length so a mistake is shown where it is), `funcOf(p)` → `{params, f(x, P) | f2, two, name, text, m}` | `{fail, at, empty}`, `funcPars`, `addNoise(y, {kind: norm|rel|pois, sd,
  seed})`, `funcCurve(p, X)` → `{x, y, t, y0 (without noise), F, P}`, `funcSurf(p)`; the kinds `func` (typed, no inputs but `p.at`, a column of X; the sheet `t`, `x` (X), `y` (Y), `y0`) and `funcz` (`mat`), settings `{mode, src | sx, sy | set | surf, pv {name: value}, a, b, c, d, n, nx, ny,
  log, at, tu, noise, xn, xu, yu, name}`. The page (before `anaDlg`, which hands over when a form has `dlg`): `funcDlg({id | mode, sim})` (`#fc_src`, `#fc_sx`, `#fc_sy`, `#fcModel`, `#fcSurf`, `[data-fcm]`, `#fcP_<i>` with `[data-fcs]` sliders, `#fcA`–`#fcD`, `#fcTu`, folds `fc-pts`, `fc-nz`, `fc-nm`, `#fcOn`, `#fcAs`, `#fcPv`,
  `#fcMsg`), `fcPreview(st, r, W, H)` (the graph itself with a column and a graph made for one drawing), `fcGraphs(mode)`, `fcOf(gid)`; `isTheory(c)` a formula's curve without noise, which `autoYTitle` leaves out. `tools/cover-test.mjs` (every pure part of COVERAGE_SPEC), `tools/flows/formula.mjs`.
- **Batch fits and series** (`p.batch`, `p.series`, both in `UNDO_KEYS`): the analysed
  spectrum's fit is the template (`batchTemplate`: model, peaks with shapes, ties and fixed
  parameters, baseline or curve model, X range, weighting, X units). `runBatch({tmpl, seed,
  cols})` fits every spectrum on the same X units, one per tick (`setTimeout`, so the window
  shows progress and Stop works), with `fitOne(c, t, seed, spec, start)`, which is `runPeakFit` and
  `runFit` for any spectrum (its final data, its mask, its error bars): `fitPrep` (the column and template as plain data), **`fitSolve(q)`** (the one engine, pure, end of ANA: the page, `fitOneAway` in the
  worker, loops), `fitDone`. `start` "best" (LOOP_SPEC 9.2): begun from the example `q.p`, `peakStarts` (laid on as a whole, each line in turn) or `curveStarts` (the model's guess too), lowest χ² kept (`choose`), `peakOrder`/`curveOrder` give like lines the
  example's names; `fit.start` {by, n, other? {params, chi2}, unlike? [[peak, FWHM before, now]]}, said by `fitWarnings` (`other`, `unlike`, `zero`); `fitMarks(q, r)` the same by kind, pure. `lmFit` takes a model in parts (`f.parts`, `compileModel`'s and
  `tiedF`'s): the same bits, four times sooner. Seeds (`SEEDS`; `best` the dialog's own choice):
  `tmpl` the template's result; `chain` the neighbour's result, starting at the template's
  spectrum and running out both ways in series order; `found` the peak finder's peaks in each
  spectrum with the template's first shape (`batchFoundSeed`, as `runPeakFinder` seeds).
  `p.batch = {at, by, tmpl, seed, rows:[{col, fit|null, fail|null}]}`; each row's fit is a
  normal fit with `batch:true` (and `byHand` when `batchWith(fit)` put a fit made by hand in
  its row), whose staleness is its own spectrum's `pipeSig`/`maskSig` (`batchStale`,
  `fitStaleFor`); `batchRowOf`, `batchFitOf`, `laneFit` (the History's Fits box per spectrum),
  `batchAgain`, `clearBatch`, and `removeFit` removes a batch row when that is what is shown.
  **The series variable** (`seriesOf()`: `{mode, label, unit, vals, q, line}`): the order of
  the spectra, a number in their names (`numsInName`; `seriesVals` takes the position, counted
  from the end, whose values vary most), or typed values; `seriesCols()` is the spectra in that
  order, `seriesLabel()` its axis title, `setSeries(patch, log)` saves it (with undo when it is
  logged). **The Batch window** (`renderBatch`, `wireBatch`): Fit every spectrum…, Fit again,
  progress (`S.batchRun`, `renderBatchProgress`), a summary line, the trend (`batchQuantities`:
  peak centre/height/FWHM/area/area % per template peak, curve parameters and derived values,
  R², reduced χ², band integrals and ratios, which need no fit; `batchValue(c, q)` →
  `{v, e, bad, bound}`; `trendData`, `trendSvg`, `lineFit` a weighted straight line), and the
  table (`batchTableText` for Copy and `exportBatchCsv`, `exportTrendSvg`, `reportBatchHtml`).
  Clicking a name or a point is `goSpectrum`.
  **Global fits** (`runBatch({…, share})`, `fitTogether(list, t, share)`): every spectrum is
  first fitted with the shared parameters held at the template's values (a template `tf` whose
  `fixed` includes them), then all are fitted at once by `globalFit` from those results, the
  shared ones from the template's. `p.batch.glob = {share, stats}` (`stats`: `K, n, dof, chi2,
  redChi2, R2, m, sh, own, iter, converged`); each row's fit carries `global:true`, `shared` (a
  flag per parameter) and `gstats`, its errors from the whole covariance. Weighted only if
  every spectrum can be; at most 900 parameters. A failure keeps the first fits and says so.
  `SHARE_KINDS`/`shareKindOf` (centres, widths, areas, shapes, baseline), `tmplTied`,
  `tmplParamName`, `shareSummary` ("every centre and every width", a following one after the rest:
  "xc (a straight line in temperature)"); the dialog's sharing list (`#bfShare`, `bfK_<kind>`
  setting a kind's lists, `bfP<i>` a list per parameter: Its own, Shared, and while the series has
  a value for every column A line in the series, and while those are temperatures (`seriesKelvin`:
  K, °C or °F) Arrhenius in the series; listeners on its own elements). **Following the series**
  (roadmap 7, slice 1): a share is false, true or `"lin"`/`"arr"` (`FOLLOW_KINDS`, `shareVal`);
  `runBatch` holds only a shared value in its first pass; `fitTogether` takes the series values
  (`seriesVals`, `seriesName`, kelvin for Arrhenius), passes `follow`, stores each row's `follows`
  and `gstats.fol`, and `glob.follow` (each line with its parameter's `name`, `unit`, the series'
  `sname` and `sunit`); `followText(q, ascii)` says it (the Batch window's `.bfol` under the
  summary, Results' statistics *Follows the series*, the report, the CSV with the two numbers,
  their errors and covariance); Results marks the parameter *follows*. **In a worker** (roadmap 7,
  slice 3): `fitTogether` is `fitTogetherPrep` (the sets, starts, limits, `follow`, and `desc`, what
  a worker needs to make the model again: a peak fit's spec and whether it has ties, a model's id,
  or a function's formula), `globalFit`, and `fitTogetherFinish` (the rows and `glob`); runBatch
  calls `fitTogetherAsync(list, t, share, stopped)`, which sends the solving to the compute worker
  as a `gfit` job, and fits on the page when it gets null. **The compute worker** (PARITY_SPEC wave
  0.3): `computeWorker()` (the page's NUMERICS, PEAKS, PIPE and MODELS blocks, cut from its own
  script as fit-test does, and `COMPUTE_TAIL`, a handler, as a Blob; one worker, `CWK`, false when
  one cannot be made); `computeRun(job, stopped, onProgress)` (a promise of the result, `{error,
  crash}` when the job threw, `{stopped}` when Stop is pressed, the worker ended and made again next
  time, null to do the work on the page; long arrays of numbers go there and back as Float64Arrays
  handed over, `wkPack`, `wkUnpack`: what arrives is what was sent, and a job may be sent twice); jobs `gfit` (the model made again from its description)
  and `call` (any function of the blocks by name, `{fn, args}`, through `self[fn]`, no eval); a job
  says how far it has got with `self.progress(v)`. The progress
  line has Stop while they are fitted together; stopped, each column keeps its own fit. `activeFit` and `laneFit`
  prefer a global row to a fit by hand made before it; `batchWith` never replaces a global row;
  `batchStale` puts every global row out of date when any of its spectra changes;
  `fitWarnings` adds a `global` note; `statsList` gives the row's and the whole fit's numbers;
  Results and the batch table mark what is shared.
  **Tracks** (the same peak across the spectra): `fitTracks()` matches a `found`-seeded batch's
  usable peaks (quantities `fk@<x>.<f>` with `trk.byCol`), `markedTracks(xu)` the Peaks
  window's sets (`mk@<x>.x|y`, position and Y at the peak, no fit needed; `labelTrack`,
  `trackTableText`); `qFind(qs, id)` finds a track's quantity again within its width after it
  moved, `qFindStrict` returns null rather than another quantity. **Series from the files**:
  `mode:"meta"` with `key`, a header field (`metaParse`: a date and time (with its time zone, if
  written), a time of day (`tod`, unwrapped across midnight in the spectra's order), or a
  number with its unit; `metaKeys` lists the fields most spectra have as numbers and that
  differ; `metaSeries` gives the values, dates as time elapsed since the first in s, min, h or
  d); `seriesUnit`, `seriesModeOptions` (the list in the Batch and trend windows),
  `pickSeriesMode`. **Trend graphs** (`p.trends = [{id, name, ys:[{q, ax}], line}]`, in
  `UNDO_KEYS`): windows made like graph windows (`syncTrendWins`, `WINS[id].trend`, after Batch
  in the taskbar, help `batch#desk`), `renderTrendWin` (chips with L/R and ×, + Quantity
  `trendAddItems`, against, Lines), `drawTrendPlot` (sized to its box, redrawn by a
  ResizeObserver), `saveTrend`, `newTrend` (the Batch window's On the desk, Window › New
  graph), `trendWinItems` (rename, copy, SVG, PNG, *As a graph like any other*, delete;
  `trendToGraph(id)`, roadmap 7, slice 4: a sheet named after it, the series as X and each
  quantity a Y with an error column, comments dated, `recordRaw`, then `plotCols` with `use` for
  the right axis; one undo step; a copy, not following later fits), `trendTableText`, `exportTrendWin`,
  `reportTrendsHtml`. `trendPlotSvg(ser, {W, H, pal, forExport, idp, single})` draws any number
  of quantities on a left and a right axis (margins measured, a legend row, symbols per
  quantity, an axis of one kind titled by the kind); `trendSvg` is it with one series.
- **What each curve of a graph uses** (`ux/spec/PLOT_SPEC.md` slice 1): `g.plot.use = {colId:
  {rng, ax, lab}}`, read through `curveUse(id, pl)` (`USE0` when nothing; `rngOk`) and written by
  `setCurveUse(ids, patch, log)` (one undo entry); `useClean` in `normalize` keeps only curves on
  the graph, ranges of two numbers, `ax:"r"` and columns that exist; `plotBase` leaves it out (and
  `FMT_KEYS` never had it). `rng {by:"row"|"x", a, b}` (rows counted from 1): `useRange(id, pts,
  pl)` in `buildPlot` filters the active curve's `pts` and each other curve's before anything is
  drawn or scaled, so the automatic view is over what is drawn; the data, `pointsAll`, the fit and
  the readers' data are not. `ax` (`Y_AXES`: none the left, `"r"`, and since PLOT2_SPEC 7.6 `"y3"`, `"y4"`): `buildPlot`'s
  `onR`, `oR`, `onYk`, `oY3`, `oY4` and `oL` (every other curve with the `dy` layout, those set so in an overlay), and the active
  curve's own (`actAx`, `actE`: any curve may be on any axis, the active one too, unless no other curve is left on the left axis;
  `gR` the right axis's curves with it): `dy` is "a right axis is drawn", its range and title from `gR`; `yX` the third and fourth
  axes (`ax.y3`, `ax.y4`: `side` "l"|"r", the third on the right and the fourth on the left by default, `off`, `log`, `min`, `max`,
  `title`, and every axis key; a block of margin each beyond the main axes, `[data-yaxis]`, the numbers `rect[data-axis="y3"]`,
  `geo.yAxes [{k, y0, y1, log, side, ids}]`); each curve off the left axis has its mapping and range (`YoF`, `YoR`; in a waterfall a
  lifted trace's `{off}`) kept as `geo.yOf`, `geo.yRng`, `geo.YF(id)`, and `Ya` the active curve's, through which its fit, estimate
  (`curveOverlay`), draft handles, fitted peak labels, ghost, stage marks, bands, selected point and the finder's preview are drawn;
  `yfOf(g, id)` and `toDataOf(id, px, py)` (`toData` with Y through the curve's axis) are what the pointer uses (`seriesAt`,
  `nearest`, `scrOf(g, pts, Yf)`, `peakNear`, `snapNear`, a handle's drag and the keys' nudge, the Mask tool's rectangle); the
  readers read the left axis's curves (`readerCurves` leaves `g.yOf`'s out). **Choosing never moves a curve**: the legend, a
  waterfall's lifts (`offK`) and a heat map's rows follow the graph's own order (`gOrd`, `oPos`, `drawnIds`), not the active curve
  first. `curveAxes(cfg)` (each shown curve's axis, as drawn), `hasRight(cfg)` and `hasYk(cfg, k)` read it for the axis menu, the
  axis drag, the Format pane's pages (`ax:y3`, `ax:y4`: Side, Set off `#pdy3off`, Logarithmic `#pdy3lg`, the range `#pdy3a`/`#pdy3b`);
  a further axis's right-click has Side and Logarithmic, not Where it is; `AXN` names it; the legend says (left), (right),
  (axis 3), (axis 4). `lab`: `labSvg` writes each drawn point's value of
  that column in its row (`g[data-plab]`, `TS.labels`, at most 1500 a curve on screen, every one in
  an export). The curve's right-click: *Range…* (`curveRangeDlg`: all, rows, X when it rises or
  falls steadily, *Fit the axes to it*, *Every curve of this graph*; `rngText`), *Right axis*,
  *Labels from*. **Groups** (PLOT_SPEC slice 4): `use[id].grp` (`grpOk`) and `g.plot.grps =
  {grp: {step}}` (`GRP_STEPS`: all, color, sym, dash, same), cleaned by `grpClean(pl)` (a group of one
  dropped, a step that does not read made `all`, on copies; in `normalize`, `setGroup`, `plotCols`,
  the dialog); `grpOf(cfg, id)` (memoised per settings object, `GRPM`, in the graph's order
  `cfg.gcols`, set by `plotCfg`) gives `serStyle` a curve's place, and it steps the colour by
  `tintAt(base + k)` (`yTint` is `tintAt` of the column's place), the symbol through `SYM_STEP`
  and the line through `DASH_STEP` from the first curve's, each curve's own style first, and the
  type is the first curve's; `graphGroups(pl, cols)` (named Group 1, 2… by their first curves),
  `grpShareTypes`, `setGroup(ids, grp|"new"|null, log)`, `setGroupStep`, `groupItems(c, ro)` (the
  curve's right-click *Group*), `plotTypeItems` of a grouped curve sets every curve's type
  (`setTypeOf`); `plotBase` leaves `grps` out. Plot setup's Group column (`data-cgrp`, `New group`)
  and steps (`data-gstep`), `st.grp`/`st.grps`, `psuGroups(st)` (a group of one listed so others
  can join). `tools/plot-drive.mjs` drives it.
- **Caveats** have one source: `fitWarnings(fit)` returns `{level, kind, text, brief, acts}` for staleness
  (`fitStale`), non-convergence, unusable components (`peakProblems`), a singular covariance,
  dependency, parameters at a bound, and residuals that run in long same-sign stretches
  (`runsTest`, Wald–Wolfowitz), and warnings from the processing the data went through
  (`procWarnings`), plus advice on a Voigt whose Gaussian or Lorentzian width went to zero and
  the meaning of a Fano's area. The results drawer, the fit panel's summary line, the copied table and
  the exported report all read it, so the report can never say less than the screen. The
  checks that look at data (`fitResiduals` for the runs test, `peakProblems`, the Voigt
  width check) read the fit's own spectrum through `fitPts(f)`, not the analysed one. `text` is
  the whole of it (the report, the copied table, the CSV, the note's tooltip); `brief` one line
  with the number first, as Results shows it; `acts` its fixes, `[label, action, data]`.
  **Notes** (`noteHtml(level, text, raw, acts, why)`, the design system's Note): one line and
  its fixes as small buttons at its end (`.note .acts`, `button[data-nact]`), run by one
  listener for the page (`setupNotes`) from `NOTE_ACTS` (`fitagain`, `guess`, `fitctl`,
  `limits`, `fitwin` through `fitFix(what)`, which opens the Fit window on the fit's kind;
  `mask`, `resid`, `history`, `gocol`, `import`, `pkfind`, `peaks`); one that edits
  (`NOTE_EDIT`) is disabled for a viewer. The Peaks window's and the History's out-of-date
  peaks and the Fit window with no data have theirs too.
- **Import** (between the `==PARSER:START==`/`==PARSER:END==` markers): pure, DOM-free functions
  that sniff a file — `detectFormat` (delimiter and decimal mark decided together, since `1,5;2,5`
  only parses if you treat `;` plus comma-decimal as one hypothesis; a line with a word in it counts half, so a header of
  names and values split on spaces does not outvote the data read as tabs; a column of commas before three digits with no
  point in it tips a tie to the decimal comma, `cmEdge`, unless a field is written US or European style, 1,234.5 or 1.234,5),
  `findBlock` (the longest run
  of consistent numeric lines, so an instrument preamble and a trailing footer are found rather
  than fought; the user's report of 15.12: a run of lines whose first cell is text (a header's names and values, let in by
  the text-column rule) beside lines all of numbers, three of each at least, is two runs, and lines all of numbers win over a
  longer run that is not when there are three of them and a tenth as many; `afterKeys` says the data follow such lines, so the
  line above is not the columns' names), `readHeader` and `tableHead` (below), `detectRoles` (X is the first column that rises or falls steadily,
  unless it is an index (`isIndexCol`: whole numbers stepping by one; unnamed or named by `INDEX_NAME`, pixel, index, point,
  row, column, frame, channel…) with three columns or more and a later column running one way that is not whole numbers: that
  one is X, the index role `d` (kept as data; Pixel, Wavelength, Intensity; LightField's Frame, Row, Column, Wavelength);
  else the first whose name matches `X_NAME`, an axis's name (radius, radial, azimuth, θ and φ among
  them; it ends in a look-ahead for letters with the `u` flag, as `\b` after a Greek letter never
  matched), else the first column when it runs one way apart from noise (`nearOneWay`: every value
  within a few places of where its value puts it in order, a position read with jitter; the user's
  report of 19.11) or is swept there and back (`sweepLike`: 8 moves or more, turns no more than a
  eighth of them; a field swept up and down, a potential cycled, a hysteresis loop); with none, `xi` is -1 and every
  column is a Y against its row number, error columns still found by name: `ERR_NAME`, err, sd,
  sigma, σ, uncertainty and their German, French, Italian and Spanish names; with three columns or more a column of one
  value beside other curves is `d` too), `detectPaired`,
  `analyzeFile` (a last header line of units under a line of names, `isUnitsRow`/`isUnitWord`/
  `UNIT_RE`, fills the Units row: the names become "Sample A (OD600)" and `unitsAt` is the units
  line; a line whose first cell ends in = or :, or a name and numbers under a line of that shape, is a header's field, not the
  names; each column's own decimal mark, `cdec`, when it shows the other one (`DEC_PT`, `DEC_CM`: a point or a comma no
  thousands separator can be, 1.5, 0.25, 22900.53, 2.35e+06) and never the file's: Andor writes the wavelength with the
  computer's decimal comma and the counts with a point; `decProof` the proofs counted; `opt.decHint` a mark to start from with
  each column still its own), and `checkColumns`
  which reports findings without applying them.
  **The header** (FILES_SPEC F.1, 28.12; before `analyzeFile`): every line that is not data, before it and after it. `readHeader(before, after, {delim, dec,
  heads})` → `{meta, cols (a Map: column → its own fields), names, before, after, other (lines of numbers not in the table), dropped (past `HD_MAX`, 2000), dec
  (the header's decimal mark)}`: `hdSplit(s)` the first `:` or `=` that is a separator (not 10:37, C:\\, http://), `hdFields` a name and its value in the
  file's own cells, sections (*Laser › Temperature*), a name twice (*Temperature (2)*), sentences under *Notes*, a part headed by a column's name that
  column's, what every such part says alike the file's. `tableHead(lines, start, ncol, …)` → `{row, at, unitsAt, rows, labels, heads}`: names, units, the
  samples' names over names that repeat, labelled rows (*Concentration, 0.1, 0.2*: a field of each column). `fmtSample(lines)` is what `detectFormat` looks
  at (the first 200 lines and 400 through the rest). `analyzeFile` gives `meta`, `colMeta` (per column), `hdr {before, after, other, dropped, names}`, `hdec`,
  `dates`; a Y column's `meta` is the file's with its own over it, `mdec` "," when the header is written with commas. The tests' real files are in
  `tools/ref/files/` (`SOURCES.md`: where from, their licences), what each must read as in `fixtures/files.json` (`tools/ref/file_fixtures.py`), people's own
  in `tools/ref/private/` (never committed). `tools/flows/headers.mjs` the story.
  **Characters** (F.2): `encodingOf(u)`, `decodeText(u, enc)` → `{text, enc, plain}`, `ENCODINGS`; every file is read as bytes (`readAny0`), the dialog's list
  `#impEnc` (`im.enc`, `im.enc0` the one found).
  **What a field says** (F.3): `fieldValue(text, {dec, order})` → `{kind: "num", v, u}` | `{kind: "date", t (ms UTC), clock, tod, day, amb}` | `{kind: "text", n
  (its first number)}`, the one reader for the series (`metaParse`, `metaSeries`, whose `amb` says a date's order was not certain, `metaAmbSay`), a scan's time,
  the live time, the slices' positions; `dateOf(s, order)`, `dateOrder(list)` ("dmy", "mdy" or null, by the part past 12), `numOf` (the value's own mark, else
  the file's). A column of dates written so is dates (`analyzeFile`'s `dates`, `opt.order`, the dialog's *Month first*).
  **Import settings** (F.4): `readingCheck(o)` → `{ok}` | `{fail}` in words (the plain form, also for one written by hand or by a program: `{name, files, kind,
  delimiter, decimal, seen, dates, characters, firstLine, timesFirst, columns [{use, found, foundUnit, name, unit}], errors, firstChannel, steps}`), `readingOf(im)`
  what a dialog holds, `readingRead(text, fname, R)` → `{res, opt, use, fixes, sqrt, ch0, note}` | `{fail}` (`readingFit`: by the columns' names when the file has
  each one, else by their places; another X, unit, delimiter or number of columns refused), `globOk(pattern, name)`. The page: `p.readings` (in `UNDO_KEYS`,
  `UNDO_BYID`) and `kurve.readings` (`rdLib`, `projReadings`, `allReadings`), `impReadings(f)` (the first kept for its name that fits, or why not),
  `impByReading(f, R)`, `impAutoAll(files, R)` (R chosen: one that does not fit left out; `null`: as found; none: by their names), a file's `by` and `unfit`; the
  dialog's *Read as* (`#impRd`, `im.rd`, `im.rch` changed by hand, `impTake`, `impUseReading`), *Save…* (`saveReading`), many files' `#biRd`, *File › Import
  settings…* (`openReadings`). `tools/flows/readings.mjs` the story. An Excel workbook's several sheets and qudi's scans do not go by them.
  `numNorm` reads numbers as documents write
  them (a minus sign −, superscript exponents 5×10⁻³, thousands set off by no-break spaces, or
  by plain spaces in a comma-decimal number, full-width digits and signs as an input method
  types them, １２，５) and refuses `0x`, `0b`, `0o` literals; `toNumber`
  and the worksheet's `parseNum` both use it. `unwrapQuoted` turns line breaks inside a quoted
  field that opens at a field's start and closes within four lines into spaces (a spreadsheet
  header cell written on two lines), before `analyzeFile` and the worksheet's paste split lines.
  **Text kept** (FOUNDATION_SPEC 1.2b): `analyzeFile` returns `txt`, per column `{row: text}` of
  every field that does not read as a number ("n/a", "<0.01", a name), and `colFields(res, j)` a
  column's fields as written (for one kept as text, "007"); `textColsOf(F, dec, ncol)` (a column
  text in 80 % of the lines holding a number) is left out of `findBlock`'s and `detectFormat`'s
  judging of a line (but counts against `detectFormat`'s purity, so a wrong decimal mark that makes
  numbers text still loses), and `findBlock` fills a hole of up to three lines with a number and a
  stray text inside a run of data lines. The wizard's *Use* has `text` (*Text (kept as written)*:
  an `ignore` column with `fmt:"text"`); `impUseDefault` makes a column with more text than numbers
  `text` and keeps one with only text; `impBuild` carries each column's stray text as its `txt`.
  `parseLineList(text)` reads a list of known lines as people write them (a name and a
  position in either order, an intensity, tabs, semicolons, decimal commas, `K 40 1460.8`, #
  notes; a line without a number skipped and counted). `parseFillList(text)` reads the Fill
  dialog's list (spaces, semicolons, or commas alone; decimal commas between spaces; the words
  that are not numbers returned in `bad`). `tools/parser-test.mjs` extracts this block
  straight out of the HTML and tests it under node (TKA files and line lists among the rest;
  Excel: every cell of the workbooks in `tools/ref/xlsx/` against openpyxl's reading,
  `fixtures/xlsx.json`, and seven refused, the import's reading of them, Kurve's own workbooks
  read back, inflate against zlib at every level); run it after touching anything here.
  **Dates and times** (`timeOf`, `T_DATE`, `T_TIME`, in the block): an ISO date or date and
  time (with T, Z or an offset) is seconds since 1970 in UTC, `h:mm(:ss)` is seconds, year-first
  dates only; `toNumber` and `parseNum` read them, `splitLine` keeps a date and its time of day
  one field on whitespace, and `analyzeFile` returns `tkind` per column (`date`, `time`, null:
  80 % of its cells). A column made from one carries `tfmt` (`impBuild`, `batchFile`'s `xt`);
  the worksheet shows it with `tfmtText`, and a graph against such an X numbers its axis that
  way unless the axis's format is set (`buildPlot`, `timeTicks`).
  **Where the file dialogs start** (the user's report of 12.12: after an import, an analysis and an export, the next import's
  dialog opened in the browser's cache folder; a page's file box opens wherever the browser last opened one, and a page cannot
  set that): `pickOpen(k, o)`, `pickFolderFiles()` and `pickRun(k, fn, o)` open the File System Access pickers
  (`showOpenFilePicker`, `showDirectoryPicker`, `showSaveFilePicker`) with an `id` of their own (`PICK_ID`: `data` the files
  and folders imported, `proj` the `.kurve` files) and `startIn` the last file or folder chosen of that kind (`PICKH`, kept in
  IndexedDB's `kurve-pick` (store `h`) by `pickKeep`, read at boot by `pickLoad`): a start no longer there is tried again
  without it; a cancel is nothing (`S.impReplace` cleared). `pickNative(dir)` says when: the API there, not inside a frame or
  the claude.ai runtime, not under automation unless `kurve.pickfsa` is "1" (the drive stubs the pickers); else, or when the
  picker refuses with and without its start, the old file box (`#fileIn`, `#dirIn`, `#projFileIn`, the picture's and the line
  list's). `pickDataTypes()` (the file box's `accept` as the picker's types), `takeFiles(fs)` (project files opened, the rest
  read as before), `takeFolder(fs)` (hidden files and project files left out); `pickFile`, `pickFolder`, `pickProjectFile`,
  `saveProjectFile`, `matFromPicture` and the line list go through them (`PF_TYPES` the project files').
  Files arrive through `readFileIn` (the Import button, Ctrl+O) and `importText`, which refuses
  binary instrument files with a reason (`looksBinary`). **The dialog never plots**: the
  columns go into the worksheet (`impGraphs(p, ids, "none", fresh)` closes an empty first
  graph), to be plotted from it. **Dropped files** (`setupDrop`) are read and plotted at once:
  `fileDropAt(x, y)` says where (a folder row `[data-xfold]` of the Explorer, a graph window or
  its taskbar button, or the desk) and the overlay's message says so (`#dzMsg`; the outline is
  the class `dropin`, never `fdrop`, the History's insertion line); `readDropped` reads them
  (60 MB at most each) and `autoImport(files, {gid, folder})` builds each with the dialog's
  automatic choices (a pseudo `S.imp` through `impBuild`), adds them as one undo entry and one
  record entry (a fresh project takes the files' name and header), files them in the folder,
  and `plotCols(ids, {into, noUndo, quiet})` puts them on the graph dropped on, the free first
  graph, or a new one; its toast offers "Read it differently" (undo, then the dialog). Every
  import gives its columns a file id `fid` and the file's name `file`, which the Explorer
  groups by.
  **The wizard's columns**: `S.imp.use` is what each column of the file becomes (`IMP_USE`:
  `x`, `y` a spectrum, `e` the error bars of the nearest Y to its left (else right,
  `impErrOf`), `data` (the worksheet's `ignore` role: kept for formulas, not a spectrum) or
  `skip`), started by `impUseDefault` (empty columns skipped; X,Y,X,Y only when
  `impPairsLikely`: `detectPaired` and every other column over much the same range as the
  first, else a "Read as X,Y pairs" fix). The table (`.impcols`, a `select[data-use]` per
  column, the name a `[data-pv]` button choosing the preview's spectrum, `impPv`) keeps the
  focus across its redraw. `impCols` is the preview's X (the nearest X to the left,
  `impXFor`, or the row number), Y and error. Error columns are `e` (±), `e+`, `e-` and `xe`
  (`impIsErr`; `impUseDefault` reads the kind from the name: `x err`, `dx`, a `+` or `−` at
  the end). `impGraphs(p, ids, how, fresh)` decides the graphs before the save (`how` is
  `none` from the dialog, which makes no graph; fresh, the project's graphs go).
  The settings it detected are tinted (`.det`, title Detected, a `.detkey` under them; a setting
  chosen by hand loses its tint and has Auto beside it; `im.opt[k]==null` is detected), the
  Columns heading counts the rows, and **Put it in** (the project's name beside it, a readout
  of both X ranges when they do not overlap) offers New sheet, Add to the sheet shown and New
  project; the footer holds Cancel and Import alone. Replacing the project is File › Replace
  data… (`replaceData`: `confirmDlg` first, then `pickFile(true)`, which sets
  `S.impReplace`; `openImport` takes it as `im.mode` "replace" and clears it, and any other
  `pickFile` clears it too), and the dialog then says so in a note instead of the choices.
  Only a blank project (`projBlank(p)`: no values, one sheet never named or added to, no folders,
  graphs, matrices or analyses) is replaced by an import (`doImport`, `doBatchImport`, `autoImport`,
  `importBook`; 27.11: sheets and folders made before the first file went with it).
  `impBuild` makes the columns in the file's order (when none is X: an analyser's one column numbered by its channels from
  the file's first; columns side by side an empty X column before them, its comment saying why, as a paste does (15.12: a
  column of 0, 1, 2… beside the worksheet's own row numbers looked made up), `noX`; the
  fixes as steps on every spectrum; √N columns), `doImport` puts them in a new project, beside
  the project's (the first X shared with the last X column when `sameAxis`), or in place of
  it (the other graphs go), and `afterImport` brings the worksheet forward (`sheetForward`:
  it takes the graph's place) with a toast that plots them, or opens the graphs made (one
  spectrum: its History and Overview). A project just created is current only once the store
  lists it: `whenOpen(fn)` waits for it.
  **Many files at once** (QUALITY_SPEC S.4, `ux/spec/IMPORT_SPEC.md`; the block before the dropped files'): several files
  chosen together (`readFilesIn(files, {dir})`: a folder's sorted by path, `impSortFiles`; at most `IMP_MAX`, 200; qudi's scans
  matrices first, an Excel workbook a workbook of its own after) or a folder (File › Import folder…, `pickFolder`, `#dirIn`
  with `webkitdirectory`; a folder dropped, `dropWalk` over `webkitGetAsEntry`, each file's `_kpath`; `readAny` gives every
  file's `path`, the old reader `readAny0`). Each file is read as the dialog reads it with its automatic choices (`impAuto(f,
  rd)`: `impBuild` on `S.imp` for the moment, `{fname, base, cols, ys, res, noX, path (its folders, impDirs)}` or `{fname,
  fail}`), the files of one layout alike (`impAutoAll(files)`, readFilesIn's and autoImport's; the user's report of 15.12:
  files with the same delimiter, columns, names (or none) and header fields are one instrument's; a file whose numbers prove
  neither decimal mark takes the one its siblings all prove, when they write the same marks and it reads as many numbers;
  the reading most of them have, one with an X first, is every one's where a file's own column holds numbers there); the
  dialog's row says *no X column: against the row number* (`b.noX`), a drop's message which files had none; a
  spectrum of `batchFile`'s (the older entry the tests use, `{fname, name, x, y, e, xn, xu, yu, n, x0, x1, meta, steps}`) is
  made one by `impFromItem`. **The plan** (`impPlan(built, arr, typed, ctx)`): the arrangement `arr` `{group (IMP_GROUPS: each,
  all, name, field, path), as (IMP_AS: sheet, book, folder), field}` (`impNameKey` the part before the last number,
  `impFields` the header's fields most files have and that differ, `impKey`, `impGroupName`), what was typed per row (`typed[k]`
  `{name, group, sheet, book, folder, self}`) and where the files go by default (`impCtx({folder, intoNew})`: the workbook
  `bookTarget` names, or the folder dropped on's, or one made there; an empty sheet shown there, or the folder's workbook's,
  `impBlank`, taking the first new sheet, keeping a name of its own; a blank project's own workbook and sheet). Each row's
  sheet, workbook and folder: an existing sheet by name decides its workbook and folder (`fixB`, `fixF`), an existing workbook
  its folder; a new name is made and rows with one new name go together; a folder typed by its path or its name alone
  (`impFolderPath`, `IMP_TOP` the top level); a workbook elsewhere than the folder typed gives way to the folder's own or one
  made there; a generated workbook of a name already in that folder is that one. `{rows, books [{key, id|null, name, path,
  isNew}], sheets [{key, id|null, name, book, isNew, reuse, files}], newF}`, names made unique by `impUniq`. `impTreeHtml(plan)`
  the tree after the import; `impWhere(plan)` the log's words ("into 3 workbooks, making 1 folder"). **Placed**
  (`impPlace(built, plan, {bad, how, arr})`): one undo step, the folders, workbooks and sheets made, the columns sheet by sheet
  after what each holds (its placeholders given up, `dropBlanks`; sharing the last X of its sheet when `sameAxis`; a file of one
  spectrum named after it beside others), `fid` and `file`, one save with `tree`, `books`, `sheets`, `cols`, `raw`, `activeY`
  (a blank project takes the files' name and header), the arrangement remembered (`impArrKeep`, `kurve.imparr` per project;
  `impArrStart`: a folder's files as their folders, else the remembered, else each on its own), then the first file's sheet
  shown (`showSheet(first)`, after the render that makes the new workbooks' windows: the newest took the grid, so with forty files
  the last file's workbook was in front and the first file's column active; S.6). **The dialog** (`batchImport(items,
  o)`, `formDlg` in `.sheet.bimpw`): `#biGroup`, `#biField`, `#biAs`, `#biInto` (a new project), `#biBack`; a row per file
  (`tr[data-bik]`, `.bipts` its points and X range, ticks `biT<k>` and `#biTAll`, fields `biN<k>` name, `biG<k>` group, `biS<k>`
  sheet, `biB<k>` workbook, `biF<k>` folder with `#biDlS`, `#biDlB`, `#biDlF`; typed ones `.typed`, a field typed on a ticked
  row typed on every ticked row; Enter enters, never imports; `[data-biself]` Read by itself…, read after by `impReadLater`);
  `#biTree`; listeners on `.bidlg`. `autoImport` (a drop) plans with no dialog; `doBatchImport(good, skip, o)` (the tests')
  with `o.arr` or all together on one sheet.
  **One column**: the line over it is its name whole (`oneName`, *Strength (MPa)*; a sentence or a field is a note), with no X unless `isChannels(r)` (an analyser's file, or whole
  numbers with no name or one of counts). A multichannel analyser's counts, a line per channel: `analyzeFile(raw,
  {fname, tka})` marks `single`, and for a `.tka` name (or `tka:true`; `tka:false` refuses)
  reads the first two lines as live and real time (`res.tka`, into `meta` with the dead time;
  only when real ≥ live unless asked) and starts the data after them; `detectRoles` gives one
  column `xi:-1`. With no column as X the wizard's X is the row number ("The channel
  number", from `im.ch0`, 0 or 1), `√N error bars for the counts` (`im.sqrt`, for columns of
  non-negative whole numbers named or united as counts, `COUNT_NAME`, or from a TKA file
  (`impCounts`), with no error column, `impSqrtable`: an error column computed
  by the formula `SQRT_FX`, `sqrt(max(B,1))`), and the TKA line a `rate` fix (a `scale` step by 1/live, Count rate in
  counts/s). X is named Channel, Y Counts (counts) for TKA, the file's name otherwise (and
  beside other spectra); thousands of points are drawn as a line. **An analyser's own format**
  (roadmap 3, slice 1): `mcaFile(text, fname)` (in the PARSER block) recognises Maestro's and the
  IAEA's `.Spe` (`speFile`: `$DATA:` with its first and last channel, `$MEAS_TIM:`, `$DATE_MEA:`
  month first, turned year first, `$MCA_CAL:` with its unit over `$ENER_FIT:`, `$SPEC_ID:`) and ANSI
  N42.42 (`n42File`, by regular expressions so the block stays DOM-free: the longest `ChannelData`,
  `CountedZeroes` unfolded, durations `PT…S`, `CoefficientValues` or the 2006 `Coefficients`,
  `StartDateTime`), giving `{kind, counts, ch0, live, real, date, cal:{co:[c0, c1, c2], unit}, title,
  at}` (`at`, the file's lines that hold the counts); `analyzeFile` then reads the counts as one
  column (`res.mca`, `res.tka` from its times, `meta` Title, Measured, Live time, Real time, Dead time,
  Energy calibration). The dialog shows the file as written with its counts marked and no format
  controls; `impStart(res)` numbers the channels from the file's first and turns on the `ecal` fix,
  an Energy calibration step (`mcaCalParams(cal)`) put before any other; `autoImport` and
  `batchFile` (`steps`, made per column by `doBatchImport`) do the same. **JCAMP-DX** (roadmap 8,
  slice 1; in the PARSER block): `jcampFile(text)` (`{kind, form, x, y, xn, xu, yn, yu, title, meta}`,
  `{fail}` in words, or null without `##TITLE=` and `##JCAMP-DX=`): blocks from `##TITLE=` to `##END=`
  (a linked file's first with data, its outer labels kept), labels compared by `jdxKey` (case,
  spaces, dashes, slashes, underscores ignored), `$$` comments; `##XYDATA=(X++(Y..Y))` in AFFN or
  ASDF (`jdxTokens`: `JDX_SQZ`, `JDX_DIF`, `JDX_DUP`; E read as SQZ in a compressed file, a DIF
  line's check value dropped), X from `##FIRSTX`/`##LASTX`/`##NPOINTS` or the lines' own, the
  factors; `##XYPOINTS=` and `##PEAK TABLE=` pairs; units named by `JDX_XU`/`JDX_YU` (Raman shift
  for a Raman spectrum); `##NTUPLES` refused. `analyzeFile` decodes it into a tab-separated table
  under `Name (unit)` headers and reads that (`res.jdx {kind, form, n, title}`, `res.meta` the
  labels; a failure `res.jdxFail`, said by `openImport`, `batchFile` and `autoImport`), and
  `impFindings` says so (`jdx`). **SPC** (roadmap 8, slice 2; in the PARSER block): `spcFile(bytes)`
  reads the new format (4Bh little-endian, 4Ch big-endian; the old 4Dh refused): the 512-byte
  header, X shared (TXVALS) or each subfile's own (TXYXYS) or even from first to last, each
  subfile's Y as floats (exponent 80h) or 32- or 16-bit (TSPREC) integers scaled by 2^(exp − 32) or
  2^(exp − 16) (the file's exponent when a lone subfile has none), the types named by `SPC_X`/
  `SPC_Y` or its own labels (TALABS, NUL-separated), memo, source, resolution, method, date and
  experiment (`SPC_EXP`) as `meta`; at most `SPC_MAXSUB` (300) subfiles; `{fail}` in words, a file
  that ends early too. `spcTable(sp)` writes it as text: `Key: value` lines, then columns under
  `Name (unit)` headers (one X and a column per subfile, or X, Y pairs). `readAny(f)` is every
  reader's (`readFileIn`, `readFilesIn`, `readDropped`): an `.spc` read as bytes and decoded, any
  other file as text; `impFindings` says so (`spc`). **OPUS** (roadmap 8, slice 3; PARSER block):
  `opusFile(bytes)` (null without `0A 0A FE FE`, so a file so named is read as text): the header's
  directory of 12-byte entries (`OPUS_DATA`/`OPUS_PARAM` name the data and parameter blocks by data
  type and channel), parameter blocks of three-letter names (int32, double, string; to END), one
  data block, the first of `OPUS_ORDER` (AB, ScSm, ScRf, IgSm, IgRf) with its parameters (NPT, FXV,
  LXV, CSF, DXU `OPUS_XU`, DPF), the sample's, instrument's, acquisition's, optics' and Fourier
  parameters a person reads (`OPUS_FIELDS`) as `meta` with `Block`; the same shape as `spcFile`, for
  `spcTable`. `readAny` reads a name ending in a number (`binName`: `.0`, `.1`…, `.opus`) as bytes and
  tries it; `impFindings` (`opus`). **Princeton SPE** (roadmap 8, slice 4; PARSER block):
  `speBinFile(bytes)` (null for text, a file without a NUL in its first 64 bytes, so Maestro's `.Spe`
  goes on to `mcaFile`; null too without version 2's end mark 5555h at 4098 or a version 3 header):
  frames × rows of xdim values (float32, int32, int16, uint16, uint32 by the data type at 108), X from
  version 3's XML footer `<Wavelength>`, else version 2's polynomial in the pixel from 1 (order at
  3101, coefficients at 3263), else the pixel; the exposure, date and time, detector temperature,
  laser line (3311) and comments as `meta`; `{fail}` in words; the shape of `spcFile`. `readAny` reads
  every `.spe` as bytes and decodes text when `speBinFile` says it is not one; `impFindings` (`spe`).
  **Excel workbooks** (SHEET_SPEC 3.7; PARSER block): `crc32` (moved here: the PNG and TIFF writers use
  it too), `inflateRaw(src, size)` (RFC 1951 in plain code, so the block stays pure and synchronous:
  `infTable` canonical codes as tables read by their next bits, `INF_FIX` the fixed ones; damaged
  streams refused), `zipEntries(u)` (the end record, the central directory; `{fail}` in words: not a
  zip, cut short, zip64), `zipData(u, e)` (stored or deflated, its CRC checked; a password, another
  method, past `ZIP_MAX` unpacked refused), `xmlRead(text)` (a tree `{n, a, c, t}` of a small part,
  prefixes dropped from names, attributes by name and local name, entities; no DTD), `xmlKids`,
  `xmlFind`, `xmlText`, `xlEsc` (OOXML's `_xHHHH_`), `zipPath`; `xlsxDateFmt(code)` (`d`, `dt`, `t`,
  `e` elapsed, or null: Excel's built-in numbers `XL_FMT_KIND`, else d, m, y, h, s outside quotes,
  escapes and brackets), `xlsxSerialToUnix(v, d1904)` (Excel's 29 February 1900), `xlsxRef`,
  `xlsxStr`, `xlsxShared`, `xlsxStyles` (each cell format's kind), `xlsxSheet(xml, ctx)` (scanned, not
  parsed: `{cols (by column, by row: a number, a string, or {d, k: date|time, o: date only}), nr, nc,
  n, merges, fx (per column: formulas, the first and its row), frozen (a frozen pane's rows)}`),
  `xlsxRead(u)` (`{sheets [{name, hidden, chart, ...}], d1904, by (docProps' Application)}` or
  `{fail}`: a Word or PowerPoint file named), `xlCellText`, `xlsxSheetText(sh)` (the sheet as the
  import reads text: tabs, a number as JavaScript writes it, a date ISO 8601 in UTC, a time h:mm:ss,
  a text that would read as a number marked `XL_TXT`, and a first line `XL_HEAD` + JSON `{sheet, fx,
  comm, frozen}`; frozen rows of text over numbers made one line of `Name (unit)`, a third row the
  comments), and the writer: `xlSheetName` (no `: \ / ? * [ ]`, 31 characters, none twice, not
  History), `xmlEsc`, `xlColName`, `xlsxParts(sheets, o)` (the parts as text: names, units and
  comments as frozen rows when any, shared strings, styles for a date, a date and time and `[h]:mm:ss`;
  `XL_ROWS`, `XL_COLS`), `zipWrite(files, o)` (a part deflated when given `z`, else stored),
  `xlsxBytes` (stored, for the tests); `htmlTable(html)` (the first table's rows and cells, spans
  filled, entities, a break a space). `analyzeFile` reads an `XL_HEAD` text with tabs and decimal
  points, no JCAMP, analyser or TKA reading, keeps a cell's quotes (`res.xl` the head; the marks off
  the header, lines, text cells and fields; `meta["Excel sheet"]`). The page (after `readFileIn`):
  `isXlsx`, `xlUsed` (the sheets that hold anything), `xlSize`, `readAny` (a workbook's sheets as
  `book`, its first sheet's text as `text`), `readFileIn` → `xlsxOpen(book, fname)` (one sheet: the
  dialog; several: a `formDlg` of ticks `xlS<i>` and `#xlAll`, listeners on `#formBody .xlpick`;
  one ticked the dialog, several `importBook`), `openImport(text, fname, {sname})` (`S.imp.sname`:
  the title, a new sheet's name, a new project's first sheet), `renderImport` (for `r.xl` a line
  and Data starts at line), `impFindings` (`xlsx`), `impBuild` (a comment from the comments row or
  *Computed in Excel by =…*), `importBook(book, fname, idx, o)` (each sheet through `impBuild` with
  the automatic choices, each on a sheet of its own named after it, the first in an empty project
  on the first sheet; one undo step, one record entry, one log line; dropped on a graph, plotted
  there; *Read it differently*), `autoImport` (a dropped workbook's visible sheets), `rawDeflate`
  (`CompressionStream("deflate-raw")`, else gzip less its 10 and 8 bytes, else stored),
  `exportXlsx()` (Export › All sheets (.xlsx): every sheet with values, a computed column its
  values, refused past Excel's rows or columns); the worksheet's paste takes `text/html` when it has
  a table with a span or the plain text has no tab.
  **qudi's confocal scans** (QUDI_SPEC Q.1; PARSER block): `QUDI_CLASSIC` (the classic header's first line), `qudiNum` (a
  number, `nan` null, else undefined), `qudiRepr` (a Python repr: a number, a quoted string, a tuple, a dict), `qudiPos(a, b,
  unit)` (metres below 1 mm to µm), `qudiRows(lines)` (`{rows, nc}` or `{fail}`), `qudiFile(text, fname)` (null for what is not
  qudi's, recognised by the header, never the name; the classic image `{gen:"classic", kind:"matrix", scan "xy"|"depth", stamp,
  date, meta (every parameter line, "Saved by"), channel (from the name), nx, ny, x {a, b, name, unit}, y, z (row 1 the smallest
  Y), zname, zunit "c/s"}`, a depth scan by any of its Z keys or its name; the classic data file `{kind:"data", x {v}, y {v},
  sheets [{channel, zname, zunit, z}]}` (the grid from its own x, y, z columns, z a sheet where it varies) or `{table, why}`;
  `qudiIqo(all, name)` qudi-iqo-modules' `TextDataStorage` file: `[General]`/`[Metadata]` with Python reprs, the axes' min, max
  and resolution, a line an X turned into columns, `back` from the name, NaN pixels empty; a 1D scan `{kind:"curve", x {a, b, n},
  y}`; `{fail}` in words: a header without its ranges, data not a matrix, axes that do not make the data, 3D). Another version's header (26.12: `X offset (m)`, not the scan's place, and `X image range (m)`, no first and last) gives an image
  `placed: false`, X and Y from 0 at the scan's edge; `qudiTake` puts it where its data file's positions are when both are imported, else its message says so. The page (before
  the matrix commands): `qudiTake(list, {plot})` (files `[{name, text, q}]` grouped by generation, stamp and scan into books, a
  sheet a channel by `matSheetNew` with `meta {File, …}` and `matRecord`, images first, a data file's channels only where no image
  gave them; `matSaveNew` one undo step and log line; the first book's window, a toast with *Plot it*, or `plotMatrix` when dropped
  on a graph; 1D scans returned as `tables` `[{name, text}]`), called by `importText` (a 1D scan to `openImport`), `readFilesIn` and
  `autoImport`; a matrix sheet's `meta` (`matClean`: 200 keys, strings of 400 characters) listed by `matMetaHtml(s)` in
  `matDimsDlg`. **A matrix for ImageJ** (QUDI_SPEC Q.2; MAT block): `tiffRational(pw)` (the rational n/d below 2³² whose
  1/(n/d), in doubles as ImageJ's TiffDecoder works it, is pw: the continued fraction of each double near 1/pw, its
  convergents and the largest semiconvergent that fits; `{n, d, exact, err?}`), `f64Step`, `f64Frac`, `tiffAxis` (an axis as
  one pixel size: `{lo, hi, step, rev, dev}`, a listed one within 1 % of a step, `{fail}` in words), `ijEsc` (java.util.Properties'
  escapes), `matTiff(m, {xunit, yunit, zunit, name})` (a 32-bit float TIFF, little-endian, one strip: columns by rising X, rows
  down from the largest Y, a missing cell NaN; the ImageDescription `ImageJ=1.54f`, `unit`, `yunit`, `vunit`, `min`, `max`,
  `xorigin` = 0.5 − lo/pw, `yorigin` = hi/ph + 0.5 (the least double where it would be 0, which ImageJ reads as none),
  `inverty=true`, `name`; `{bytes, desc, w, h, pw, ph, xo, yo, rx, ry, flipX, flipY, dev, lost}`). The page: `exportMatTiff(sid)`
  (File › Save image as › TIFF (.tif); the toast the pixels, their size,
  single precision, values lost, a listed axis's spacing, an inexact pixel size). `tools/ref/ij_fixtures.mjs` writes TIFFs of 15
  matrices with matTiff and reads them with `tools/ref/ij_read.py` (Pillow, and ImageJ 1.54f's reading written out from its
  source: the rational, the description as java.util.Properties, `getX(x + 0.5)`, `getY(y + 0.5, h)` with inverty) into
  `fixtures/imagej.json` with each file's SHA-256; ref-test judges `matTiff.values` (exact) and `matTiff.pos` (each centre against
  its position's size). `tools/ref/ij/IJRef.java` prints the same readout from ImageJ itself, where its jar may be run.
  **ImageJ's Measure** (QUDI_SPEC Q.3): in MAT `ijGeom(xax, yax, nx, ny)` (matTiff's geometry, shared: `{AX, AY, rx, ry, pw, ph,
  xo, yo, W, H, col(px), row(py)}`, a pixel of ImageJ's image the cell it is), `ijRegion(G, xs, ys, reg)` (`reg` `{kind: "all"}`,
  `rect`/`oval` with `x0, x1, y0, y1` (the cells whose X and Y lie within, edges included to 1e-9 of a pixel; an oval OvalRoi's
  mask on their rectangle), `poly` with `pts` (the corners to ImageJ's pixels by getRawX/getRawY, as floats; a cell in when its
  centre is, PolygonFiller's rule: active when y1 < cy ≤ y2, crossings at x + 1e-8 < cx counted; the bounds floor and ceiling,
  clipped); `{x0, y0, w, h, mask, bx0, by0, bw, bh, macro}` (the same selection in ImageJ's macro language) or `{fail}`), `ijSum`
  (Neumaier), `ijMeasure(M, reg, {single})` (M with axes or `xs`/`ys`; ImageJ 1.54f's columns over the cells with a value: `n`,
  `area`, `mean`, `sd` (n − 1), `mode` (the middle of the fullest of 256 bins from min to max, the lower edge when a bin is
  exactly 1 wide, as FloatStatistics), `min`, `max`, `x`/`y` (the mean position), `xm`/`ym` (null when the values sum to 0),
  `bx`, `by`, `w`, `h` (the bounding rectangle, its upper edge the larger Y), `intden`, `raw`, `median`, `skew`, `kurt` (over n,
  less 3; from the deviations with the double mean's rounding taken out), `cells`, `miss`, `hist {start, size, counts}`,
  `region`, `geom`; `single` rounds the values, and an even count's median, to single precision as ImageJ). In ANA `IJ_REGIONS`,
  `ijRegOf(p)`, `ijRegText`, kind `ijmeasure` (`typed`, `typedWhat` "a matrix"; `p.mat`, `region`, `x0`…`y1`, `pts`, `single`;
  one row under ImageJ's names in the matrix's units, keys `n area mean sd mode min max x y xm ym bx by w h intden raw median skew
  kurt`, the histogram's `hc` (an X), `hs`, `hn`; `report.ijm {mat, region, rect, macro}`, the method naming the selection to make
  in ImageJ). The page: `ANA_FORMS.ijmeasure` (`#aQm`, `#aQr`, `#aQx0`/`#aQx1`, `#aQy0`/`#aQy1` in `.anarows`, `#aQp`, `#aQs`,
  `#aQmsg` the cells and the macro, or the refusal), `ijParsePts`, `ijmStart(sid)` (the matrix in front, its window's selection as
  a rectangle), the report's `ijmShow(id)` (the region drawn on the matrix's map, made if there is none) and `ijmHist(id)`;
  Confocal › Measure with errors…, and Analyze › Measure for the selection. A matrix's map draws annotations now (`annoCtx`'s
  `heat` false for it; `addAnno` takes the matrix's units there). `tools/ref/ij_read.py` ports ImageJ's Measure (FloatStatistics'
  raw sums, OvalRoi, PolygonFiller with its float corners and bounds) and works the same definitions out in exact rationals;
  `fixtures/imagej.json`'s `meas` (9 images, 27 regions) and `measFail`; ref-test's `ijMeasure.cells`, `.order` (exact), `.geo`,
  `.stats` (against exact) and `ijPort.mean`, ImageJ's own raw-sum errors said beside.
  **ImageJ's Find Maxima and Plot Profile** (QUDI_SPEC Q.4): in MAT `ijImage(M, single)` (ImageJ's image of a matrix: `{G, W, H,
  v (top row first, a missing cell NaN), xs, ys}`), `ijMaxima(M, {prom, strict, edges, light, single})` (MaximumFinder of 1.54f:
  candidates with no higher neighbour of eight, sorted by ImageJ's integer key `(int)(float(v − min)·vFactor)` then pixel, each
  flooded from the highest down within the prominence (`v ≥ v0 − tol` in float), its sorting error `1.1·span/2e9` in float, edge
  rules (strict, or `v ≥ v0`), a flat top's point nearest the mean of its equal points; strict with a range no more than the
  prominence finds none; light the image inverted as FloatProcessor does; NaN cells never maxima (ImageJ lists them); `{pts:[{px,
  py, c, r, x, y, v}], n, geom}`), `ijProfile(M, {x0, y0, x1, y1, single})` (ProfilePlot of a straight line, its ends in X and Y
  turned to ImageJ's line coordinates (`X/pw + xo − 0.5`, `yo − Y/ph − 0.5`): `getLine`'s count, `n = round(len)` and one more
  unless along a whole row or column, `getInterpolatedValue`'s bilinear with Java's truncation and its edge rule; the distance
  `i·pw`, or the calibrated length per pixel when the pixels are not square; `{d, x, y, v, n, step, line, macro (makeLine), geom}`
  or `{fail}`). In ANA kinds `ijmaxima` (`p.mat`, `prom`, `strict`, `edges`, `light`, `single`; the section's `sn`, `sprom`; a row a
  maximum, `x` (an X), `y`, `v`, `px`, `py`; the method ImageJ's `run("Find Maxima...", …)`; `report.ijx {mat, pts (the first
  2000), pw, ph}`) and `ijprofile` (`p.mat`, `x0`, `y0`, `x1`, `y1`, `single`; `d` (an X), `v`, `x`, `y`; the section's `sn`,
  `sstep`, `slen`; `report.ijp {mat, x0, y0, x1, y1}`). The page: `ANA_FORMS.ijmaxima` (`#aFXm`, `#aFXp`, `#aFXs`, `#aFXe`, `#aFXl`,
  `#aFXq`, `#aFXmsg` the count) and `ANA_FORMS.ijprofile` (`#aPLm`, `#aPLx0`, `#aPLy0`, `#aPLx1`, `#aPLy1`, `#aPLs`, `#aPLmsg` the
  samples and the makeLine); `ijxStart(sid)` (a tenth of the range, two digits), `ijpStart(sid)` (the window's selection corner to
  corner, else the middle row), `ijMapOf(sid)` (the matrix's map brought forward or made), the report's `ijxShow(id)` (an ellipse
  0.7 of a pixel across round each of the first 400, marked `ijx` with the analysis's id, replaced when asked again; one undo step),
  `ijpPlot(id)`, `ijpShow(id)` (an arrow along the line). Confocal › Measure with errors… and Profile with errors…,
  Process › Find maxima…. `tools/ref/ij_read.py` ports MaximumFinder and
  ProfilePlot (float arithmetic where ImageJ's is float); `fixtures/imagej.json`'s `peaks` (6 images: spots with a flat top and an
  edge maximum, whole-number ties, empty cells, a range under the prominence, one value, pixels not square on descending axes, each
  with several settings and lines); ref-test's `ijMaxima.list` and `ijProfile` (exact).
  **Spots, beyond ImageJ** (QUDI_SPEC Q.5, decisions 9 and 10): in MAT `SPOT_SHAPES`, `SPOT_NOISE` (`rate`, `counts`, `scatter`),
  `SPOT_GMAX` (30), `SPOT_L16` (4 ln 2), `spotW0(z, nx, ny, X, Y, seeds)` (the median FWHM at the seeds: along each seed's row and
  column where the values fall half way to the matrix's median, straight lines between cells, the geometric mean; `{w0, n, bg}`),
  `spotSigma(v, o)` (a cell's shot noise: `rate` √max(v·t, 1)/t, `counts` √max(v, 1), else 1), `spotFit(M, {prom, shape, R, noise, t,
  split, single, maxIter, trace})`: seeds `ijMaxima` at the prominence; R typed or 1.5·w0 (4.5 cells when no seed's half height is
  found); a window the cells within R; seeds closer than 2R one group (union–find, numbered by their first seed; past `SPOT_GMAX` one
  by one); B + Σ A·exp(−4 ln 2·r²/w²) (`f4`) or turned by θ in degrees with w1, w2 (`f6`) over the group's cells, by `lmFit` (tol
  1e-15; A ≥ 0, a centre within R of where it started, a width 0.01 cell to 4R; starts B0 the cells' 10 % quantile, A the seed above
  it, w0, an elliptical start's angle and axes from the second moments of the light above B0 within w0, `mom`, its axes' ratio held
  to 1.05…2 so θ has a slope); shot noise weights from the data, then from the model until they settle (Poisson's maximum
  likelihood, its covariance the inverse Fisher information; `opt.scale` false), the scatter's scaled by the reduced χ²; `run(st, B,
  K)` gives `dev` (Poisson's deviance) and `aic`. Splitting: a spot added at the group's largest weighted residual (the others' widths
  w0 again), kept when the likelihood ratio (`DIST.chi2.sf` of the deviances' difference) or, from the scatter, F gives p below
  0.001, the fit settled, the amplitude above 0, its FWHM within a factor of two of w0, half w0 from every other spot, and, round,
  when it beats the same spots elliptical by Akaike's criterion by more than 10; at most three a group; `o.trace` gets each
  decision. `{spots:[{x, sx, y, sy, w, sw, w1, sw1, w2, sw2, th, sth (θ within ±90°, w1 the longer), A, sA, B, sB, I (A·π·w1·w2/(4
  ln 2)), sI (delta method), tA, nn, g, gk, chi2r, conv, add, edge, n, c, r, v} or {fail}], groups:[{seeds, cells, chi2r, chi2, dev,
  rounds, conv, iter, dof, B, sB, p0, params, cellIdx, split}], R, w0, auto, wn, seeds, pix, noise, t, shape, area, bg, notes}` or
  `{fail}` in words (a matrix under 3 × 3, shot noise without a pixel time or with a count below zero, a radius below a cell); an
  error at its limit null. In ANA kind `spots` (`typed`, `typedWhat` "a matrix", `heavy` past 40 000 cells; `p.mat`, `prom`, `shape`,
  `R`, `noise`, `t`, `split`, `out` "none"|"model"|"resid"; the section `sn`, `sseeds`, `sadd`, `sgrp`, `sR`, `swmed`, `swiqr`,
  `sbmed`, `sdens`; a row a spot: `x` (an X), `sx` (an X error of `y`), `y` (a Y), `sy` (its error), `w`, `sw` (or `w`, `sw`, `w1`,
  `sw1`, `w2`, `sw2`, `th`, `sth`), `A`, `sA`, `B`, `sB`, `I`, `sI`, `tA`, `nn`, `g`, `gk`, `chi2r`, `conv`, `add`, `edge`; `report.spt
  {mat, el, spots [[x, y, w1, w2, θ]] (2000)}`; `mat` the model or the residuals in the windows). `anaWrite` takes a column's `ax`
  (an X error of a result's Y). The page: `ANA_FORMS.spots` (`#aSPm`, `#aSPp`, `#aSPs`, `#aSPr`, `#aSPn`, `#aSPt` with `#aSPth` the
  header's clock, `#aSPx` split, `#aSPo`, `#aSPmsg` the seeds), `spotDwell(s)` (the pixel time from a matrix's header: qudi's
  *Clock frequency of scanner (Hz)* or *pixel frequency*), `SPOT_RATE`, `SPOT_COUNTS` (Z's units), `spxStart(sid)` (the prominence five
  times 1.4826 × the median distance from the median, the noise by Z's unit and the header), the report's `spxShow(id)` (a ring at
  each spot's FWHM, an ellipse, or a 36-corner polygon turned; marked `spt`, replaced when asked again; one undo step) and
  `spxPlot(id)` (Y against X with both errors). Confocal › Fit spots…. References:
  `tools/ref/spot_fixtures.py` writes the NV scan (`tools/ref/qudi/nv/`, qudi's classic format: 64 × 64 over 8 µm, a 100 Hz clock, 13
  emitters, a pair 0.30 µm apart) and `fixtures/spots.json` (six cases worked out again with SciPy's least_squares from the same
  definitions); ref-test's `spotFit.count` (exact), `.values` (against their errors, 1e-6), `.errors` (1e-6) and `.truth` (a
  noise-free case, 1e-12); `tools/img-test.mjs` the properties.
  **A line read across a scan and fitted** (OBJECTIVE_SPEC O.2; QUDI_SPEC Q.6 corrected 23.12): in MAT `ijAtFn(v, W, H)` (ImageJ's
  getInterpolatedValue, ijProfile's) and `ijAtW` (its weights, kBentProfile's); `lineScan(M, {x, y (a point of the line), u or ang (degrees,
  anticlockwise from X), a, b (its ends from that point), w (averaged across, null a cell), within ([from, to]: the fit reads the samples
  there alone, started in their middle half), mid, noise, t, fit})`: along the rows or up the columns the cells themselves, each at its own
  distance, the rows (columns) whose centres lie within the width averaged, at least the one the line is on, q from their middle; turned, a
  cell apart (`step`) by the cubic spline through every cell (`splineW(n, x)`: SciPy's map_coordinates of order 3, mode mirror, as weights),
  the mean of m values a cell apart across; a sample beside an empty cell empty (`gap`), one past the edge left out (`out`); its error
  √(Σ a_c² σ_c²). `SCAN_FITS` (`peak` a Gaussian spot, `airy`, `lor`, `ridge` a Gaussian across the line, `edge`), `SCAN_FIT_EQ` their
  formulas in words, `profShape(kind, r, w)`, `profRound`, `profAcross` (a model averaged over the width), `profCurve(fit, d)` the curve to
  draw; `profFit(D, o)`: the model worked out at every cell (a spot's by its distance from the centre on the line) and summed with the
  samples' own weights, so the reading does not widen it; `lmFit` on the residuals whitened by the banded Cholesky factor of C_ij = Σ_c a_ic
  a_jc σ_c², with shot noise each cell's σ² from the model until it settles; → `{d, v, e, n, m, w, step, along "x"|"y"|null, u, cent, noise,
  t, out, gap, notes, pv, fit {kind, p {d0, A (the height averaged across), B, w}, e, A0, qs, cov, chi2, dof, red, iter, conv, rounds, xc, yc,
  sxc, syc, w1090, sw1090, fwhm, sfwhm, atBound}, fitFail}` or `{fail}`. `besselJ(n, x)` (n 0 or 1; series, Miller's recurrence, Hankel),
  `besselJ1`, `airyPat(u)`. `kProfile(M, {x0, y0, x1, y1, w, noise, t, fit})` is ijProfile's samples with lineScan's of the same line beside
  (`kd` its distances from the line's start, `kv`, `ksv`, `kfit`, `kres`). The kind `ijprofile` takes `p.w`, `noise`, `t`, `fit` and then
  adds a table of its own (`kd` an X, `kv` a Y, `ksv` its error, `kfit` a Y, `kres`) and the fitted curve (`kcd` an X, `kcv` a Y), the
  sections *Beyond ImageJ* (`km`, `kw`, `knoise`) and *Fit* (`f` + kind, d0, sd0, xc, sxc, yc, syc, A, sA, B, sB, w, sw, fwhm, sfwhm, red, dof,
  conv); its form `#aPLw`, `#aPLn`, `#aPLt`, `#aPLf`; `ijpStart` merges `noiseStart`; `ijpPlot` the samples with their errors and the curve (a
  cell wide and no fit, ImageJ's line). `tools/ref/profile_fixtures.py` (SciPy's map_coordinates and least_squares through the same weights,
  J₁ by mpmath, the theory by quad) → `fixtures/profile.json`; ref-test's `lineScan.samples` (1e-12), `.sampleErrors`, `.values`, `.errors`
  (1e-6), `.truth` (noise-free spots between the cells, the FWHM the scan's own at any angle), `besselJ1`, `confFwhm.across`, `.along` (1e-11).
  **Testing an objective** (OBJECTIVE_SPEC O.1 to O.4 for one emitter; the user's request of 17.12): in MAT `confFwhm({ex, em, na, n, pin})` →
  `{lat, ax}` (the scalar confocal theory: the excitation's Airy pattern times the emission's summed over a pinhole of `pin` Airy units; along
  the axis sinc² times the defocused pattern through it; open past 50) or `{fail}`; a shape about its centre `{k: circle|square|rect|ellipse|
  poly, w, h, turn, pts}`: `regCorners`, `regRing(q, n)` its outline, `regChord(q, ang)` where a line through the centre enters and leaves,
  `regHolds(q, x, y)`, `regRot`. The page (before *Selections (IMAGE_SPEC I.4)*): the panel `.mxob` in `.mxside.wide` (320 px), `st.obOn`,
  `st.ob` {x, y} (null until placed: `st.obh` the pointer's, its outline carried), `st.obn` the noise when not the header's, `st.obr` what was
  worked out last, `st.obq` while a slow fit waits for a drag's end; the tool `place` (not on the bar: `[data-oba="place"]`; a press puts the
  shape there, a drag moves it, the arrows a cell, Shift ten, Alt a tenth; K plots, T keeps, Esc the Rectangle). `OB_SHAPES`, `OB_FITS`,
  `OB_LINES` (x, y, l and s the shape's own axes, a the free angle), `obPref`/`obPrefSet` (`kurve.objtest`: shape, sizes with their unit, lines,
  angle, width, length, fit, per browser), `obShapeOf(s)` (2 µm to begin with, or a quarter of the scan), `obWhy` (X and Y in one unit),
  `objOf(sid)` → `{v, src: book|browser|basic}` and `objSet` (a book's `obj` `{ex, em, na, n, pin}`, `objClean` in `matClean`; `kurve.objective`
  the last typed; `OB_OPT0` 532, 700 nm, 0.95, 1, 1 AU, said as assumed), `lenNm(unit)`, `obTheory`, `obLinesOf(s, sh, all)` (a line along z has
  the axial theory), `obRun(id)` → `{sh, place, lines [{k, label, ang, chord, r, fail, theory}], cells, nz, obj}` kept until something changes,
  `obSeen(F, chord, step)` (a fit counts when its centre and width lie in the shape, its height is three errors and it is a cell wide),
  `mxObMarks` (outline, lines, band, handles: `obHandles` a the line's angle, t the shape's turn), `mxObSay` (in the image's `aria-label`),
  `mxObDraw`, `obChart`, `obTable`, `mxObWire` (`data-obs` lists, `data-obn` numbers, `data-obp` corners, `data-obl` lines, `data-obr` length,
  `data-oba` place, centre, plot, copy, keep, drawn, help, close; `data-obv` what is written), `obCentre` (Gaussian fits along both axes until it
  stays), `obPlot` (a sheet `<matrix> lines` and a graph: a copy that does not follow, one undo step), `obCopy`, `obKeep`. Confocal › Objective test…
  ; Help `objective` (F1 while it is open).
  **Every emitter of a scan** (OBJECTIVE_SPEC O.4, its §8; the user's word of 24.12): in MAT the theory's own pattern as a kind of fit, `confParts(o)` (confFwhm's two
  patterns), `confKind(o, "x"|"z")` → `"conf:<em/ex>:<pin>"` | `"confz:…"` (`CONF_KIND`), `confShape(kind)` (the pattern by the distance in its own FWHMs, a spline table to 12,
  memoised in `CONFT`), taken by `profShape`, `lineScan` and `spotFit`; `spotFit`'s third shape `"cut"` (A, x0, y0, wx, wy, ρ: the FWHMs along X and Y through the centre and the
  lean; `o.pat`, `o.deep` the axis z is on (the pattern across times the one along), `o.seeds`, `o.w0`, `o.ky` how many times Y counts; what does not stand up in a joint fit let go;
  split at `SPLIT_P` by the matched residual or along a long spot; `o.group` one group again as given, `hold` a spot keeping its shape; Spots' two shapes unchanged to the bit),
  `spotAxes(wx, wy, ρ, cov)` (long, short, angle), `spotW0`'s `wx`, `wy` (medians weighted by height), `smoothCells`, `emitterFit(M, {noise, t, pat, deep, snr (5), apart (2), split})` →
  `{rows [{x, y, wx, wy, w1, w2, th, A, B, sb, nn (FWHMs), chi2r, s…, why: ""|fit|faint|cell|edge|pair|near}] from the brightest, R, w0x, w0y, typ, …}` or `{fail}`, `emitterStats(rows, key)`.
  The page (after `obCopy`): `obPref().md` one|all, `.ft` the fit (conf to begin with; the older key `fit` no longer read), `.snr`, `.apart`; `st.em` {key, z, sid, r}, `st.emJob`, `st.emHand` (ticks by hand, by
  place), `st.emSel`; `emRun(id)` (in the compute worker, again whenever the scan or a setting changes, stopped when the panel closes), `emAvg`, `emTheory(s)` (each axis's own), `emTick`, `emPick`, `emKey` (arrows,
  Space, Enter, K), `emLines` (*Show its lines*), `mxEmMarks`, `emChart`, `mxEmDraw`, `emPlot` (a copy: the sheet `<matrix> emitters` and its graph, one undo step), `emCopy`; the halves share
  `obHead` (`[data-obm]`), `obNum`, `obFold(key, title, v, open, inner)` (the folds *Fit* or *Fit and search*, *Errors*, *Theory*: `details[data-obd]`, the present value in `[data-obv=v]`), `obNoiseHtml`, `obTheoryHtml`, `emSetHtml`, `obFill`. `tools/ref/emitter_fixtures.py` → `fixtures/emitters.json` (its `fit` and `scan` the fuzzer's `spotCut`); ref-test's `confShape`, `emitterFit.values`, `.errors`, `.truth`, `emitterStats`; img-test's
  two *Every emitter of a scan* sections.
  **The averaged spot** (OBJECTIVE_SPEC O.4, its §10; the user's word of 25.12): in MAT, after `emitterStats`, `cutPat(pat, deep)` (a fit's pattern as a function of the scaled offsets and lean) and `emitterMean(M, rows, o)`
  (rows `emitterFit`'s, o `{use (indices), noise, t, pat, deep, R (2 FWHMs), th {x, y} | null, thpat, thdeep, lam (the bench's)}`): each emitter's cells less the level 2.25 to 4 FWHMs out (`zero`; else its fit's B) and its neighbours' light, over its A,
  on a penalised cubic B-spline surface (knots ¼ FWHM, third differences, banded Cholesky), λ by bisection so that a Gaussian of the width the average itself shows (`smooth(sz)`, the fits' width first) changes by ½ % or a third of the noise's effect at most; the
  theory's profile and widths the pattern's own (through the same sums, a spot narrower than the measured one was widened more: 0.606 for 0.596, found by its own flow); errors by leaving out an emitter (24 groups at most; under four the noise through the weights, `how` "noise", no error of a width) → `{n, cells, zero, w, R, lam, m (61), img, x, y {d, v, e, th, w50, e50, w10, e10, t50, t10}, how}` | `{fail}`.
  The page (after `obCopy`'s emitters, before "Onto the spot inside"): `st.emvw` "s" (`emVw`, `emVwSeg`, `emVwSay`, `[data-emv]`), `emMeanIn(id, slot, s, E, use, nz, alive)` in the worker, kept in `st.mnA`, `st.mnB`; `emMeanA`, `cmMeans(id, R)`, `emProfSvg` (`[data-emprof]`), `emSpot(cv, m, s)`,
  `emMeanTable`, `emMeanDraw`, `cmMeanDraw`, `emMeanTake`, `emMeanPlot(L, name)` (a sheet, a graph and a matrix book, one undo step), `emMeanOut(id, copy)`. `tools/ref/average_fixtures.py` → `fixtures/average.json` (its `average` the fuzzer's `emitterMean`); ref-test's `emitterMean.*`; img-test's *The averaged spot*.
  **Two scans compared** (OBJECTIVE_SPEC O.7, its §9; the user's word of 25.12): in MAT, after `emitterStats`, `emitterMatch(A, B, {tol, ext, scale})` (lists of `{x, y, A, ok}`: every shift laying one of
  A's 60 brightest on one of B's, the one chance would give least often (`DIST.binom.sf` times the shifts tried, under `MATCH_P` 0.01), else with `scale` two on two; the pair without which the others agree best
  left out while it lies 8 of their scatters off; → `{pairs, dx, dy, scale, sscale, turn, sturn, chance}`) and `emitterCompare(A, B, {pairs, keys, conf})` (B less A or B over A by `CMP_KEYS`: Welch's t, the paired t,
  one against several, or the fits' own errors, `by`; a ratio's interval Fieller's; `pr` the rank test's p). The page (after `emCopy`): the panel's part is each window's own, `st.obmd` one|all|two (`obMd(st)`, `obAll(st)` every
  part but the first; `obPref().md` where a new window starts, never two); `emFitIn(id, slot, s, nz, alive)` fits a scan into `st.em` or `st.em2` (B; B's own window's fit taken when it is the same);
  `st.cmp` {sid, same}, `cmList(s)`, `cmOther(st, s)`, `cmPair(st)`, `cmRun(id)` → `{s, t, E, F, A, B (B's rows in A's unit), onA, onB, M, both, same, pa, pb, T}` (A told from B: the pure functions are called with B first; kept in
  `st.cmR`), `cmTold(sid)` (the windows that compare with a scan drawn again), `cmTheory`, `cmTable`, `cmChart`, `mxCmDraw`, `cmOpen` (*B's emitters*), `cmPlot`, `cmCopy`; `emShown(st, q, i)` which rings are whole. **The objective's
  numbers** are a matrix's own (`s.obj`, two of one book apart), else its book's, else the browser's; `objSet(sid, v, pair)` gives every scan whose test has been read its numbers as they were, `as: 1` while assumed, so typing one's never
  changes another's; Images to stack carries them. `computeRun` sends the jobs waiting behind one that is stopped to the next worker. `tools/ref/compare_fixtures.py` → `fixtures/compare.json` (its `tests` the fuzzer's `emitterCompare`);
  ref-test's `emitterCompare.*`, `emitterMatch.*`; img-test's *Two scans compared*.
  **Asymmetry along the axis** (OBJECTIVE_SPEC O.5, its §11): `sideOf(e, a)` (a distance from the top on the scale of its own side); `lineScan`'s `o.skew` → `fit.skew` {a, sa, d0, w, A0, B, conv}, which `profCurve` draws;
  `emitterFit`'s `o.zax` ("x"|"y", the axis z is on, `emDeep(s)`) → each row's `as`, `sas` (the group fitted once more with a length on either side; place and widths the ordinary fit's), and `whole: true` when more than one spot in four of a depth
  scan seemed to have a second beside it (aberration's lobe): then none is split (`spotFit` stops at that, `ngl` its groups); a spot added in splitting has to lie on the cells fitted (`on(P)`); `emitterMean`'s `as`, `eas` per axis (the middle at a tenth less the middle at a half
  over half the width at a tenth: never from the flat top). The page: `emAvg`'s row `as` on depth scans, `asTip`, `meanAsTip`, `CMP_KEYS`' `as`. `tools/flows/scans.mjs` makes qudi scans for the stories (`depth`, `poisson`, `aberrated(sa)` spots of real spherical
  aberration). `tools/ref/axis_fixtures.py` → `fixtures/axis.json`; ref-test's `spotFit.asymmetry`, `lineScan.asymmetry`, `emitterMean.asymmetry`; img-test's *Asymmetry along the axis*.
  **Projections and encircled energy** (OBJECTIVE_SPEC O.2b, its §12): in MAT, after `profCurve`'s kin, `regInR(sh)` (the largest circle about the centre inside the outline), `regSpan`, `regAxes(M)`, `regCells`, `regLevel(M, {x, y, sh, noise, t})` → `{b, sb, sd, n, of}` | `{fail}` (the cells
  between the outline and 1.5 times it, those over 4 SDs from the median left out), `regSum(M, {x, y, sh, noise, t, b, sb, sd, deep, fit: {x, y}})` → `{x, y, cells, …}` each `{d, v, e, cells, fit}` (the pattern added up over the very same cells), `projCurve(r, d)`, `ringW(i, N)`, `ringSum(g, r)` (∫ g·r dr over
  evenly spaced circles, fourth order: the trapezoid rule loses 0.2 to 1 % of a spot), `regRings(M, {…, th, w})` → `{R, r, p, e, f, ef, light, slight, r50, e50, r80, e80, tp, tf, t50, t80, cut}`, `riseTo(r, f, lv)`; `emitterMean`'s `enc` (scans of the plane), and its cells weighed by the counts expected
  there, never by their own (which sank the spot's feet: r80 2.5 % small). The page: `st.obvw` "l"|"p"|"e" (`obVw(st)`, `OB_VWS`, `[data-obw]`, each window's own), `st.obbg` {sid, v} (`obBg`, `[data-obn="bg"]`), `obRun`'s `vw`, `lev`, `ring`, `[data-obonly]` what each view shows, `obLevSay`, `obRingChart`, `obRingTable`,
  `encRow`, `obRingPlot` (a sheet and a figure of two graphs, one undo step), `obRingCopy`, rows `tr[data-emenc]` in the averaged spot's tables. `tools/ref/encircled_fixtures.py` → `fixtures/encircled.json`; ref-test's `regLevel`, `regSum.*`, `regRings.*`, `emitterMean.encircled`; the fuzzer's `regSum`, `regRings`; img-test's
  *Projections and encircled energy*.
  **Across the field** (OBJECTIVE_SPEC O.6, its §13): in MAT, before *The averaged spot*, `fieldFit(P [{x, y, v}], {line})` (v = c + a·u + b·w + k(u² + w²) from the middle of the places' extent, by `lsqFit`, equal weights; → `{n, line, bowl, xm, ym, Rx, Ry, R, mean, sd, s, dof, b, V, x, y, r (each {d, e, p}), F, pF, fit,
  lo, hi, at {x, sx, y, sy, v, sv, top, out}}` | `{n, fail}`), `fieldAt(F, x, y)`. The page (before *The averaged spot taken out*): `st.emvw` "f" (`emVw`, never in Compare), `st.fdq` the quantity (`fdQs`, `fdQ`, `fdVal`, `fdUnit`, `[data-obs="fdq"]`), `st.fdWith` other scans' ids (`[data-fds]`; each fitted by `emFitIn(id, "fd:" + id, …)`),
  `fdRun` → `{q, z, pts, F, scans, wait}`, `fdMap` (`[data-fdp]`, `[data-fdi]` this scan's emitter, `[data-fdtrend]`, `[data-fdat]`, `[data-fdscan]`), `fdRows`, `fdSay`, `fdDraw`, `fdOut(id, copy)`. `tools/flows/scans.mjs`' `plane(name, {E, bg, nx, step, x0, y0, seed})` makes xy scans. `tools/ref/field_fixtures.py` →
  `fixtures/field.json`; ref-test's and the fuzzer's `fieldFit`; img-test's *Across the field*.
  **Brightness against the laser's power** (OBJECTIVE_SPEC O.6, its §14): in MAT, before `emitterCompare`, `satFit(P, A, S)` (A = a·P/(1 + q·P) fitted in a and q = 1/Psat, → `{n, a, sa, q, sq, cov, chi2, dof, k, told, Is, sIs, Ps, sPs, lo, hi, Islo}` | `{n, fail}`), `satAt(F, P)`,
  `emitterPower(L [{P, M, rows, noise, t, f}], use, {ref, pat, ke})` → `{em [{i, H, fit, w, sw}], shifts [{dx, dy, n, how: ref|match|near|none|other}], bg, B, rounds}` (the heights read with the saturation in the pattern over the core, never from `emitterFit`'s A, which is 18 % too high at Psat; 26.12: a spot within 1.2 FWHM that no other emitter of the reference scan explains, `half`, is the emitter's own light, a flat top the finder took for two; and once more from half saturated when the first reading leaves no curve; 31.12: after a fit that fails the scan is fitted again at once from where the emitter was found, `x1`, `y1`, size 1, and from round `HOLD` (20) on the cells of the core stay, `on`). A matrix's `pw` is its
  laser power in mW (`matClean`, `matKept`, Images to stack). The page (before *Across the field*): `st.obmd` "pow", `PW_U`, `obPref().pwu`, `pwNum`, `pwRead` (a power in the file's name or header), `pwOf`, `pwScans`, `pwOn` (`st.pwT` ticks by hand), `pwType`, `pwRun` (each scan's emitters by `emFitIn(id, "pw:" + id)`, then
  `emitterPower` in the worker, `st.pwR`, `st.pwJob`), `pwQs`, `pwStats`, `pwChart` (`[data-pwe]`, `[data-pwbg]`), `mxPwDraw` (`input[data-pwp]`, `[data-pws]`, `tr[data-pwq]`), `pwOut(id, copy)`. The model `satbg` (*Saturation on a rising background*, after `mm`) for a measured curve. `scans.mjs`' `saturated(name, {P, E, bg,
  shift})`. `tools/ref/laser_fixtures.py` → `fixtures/laser.json` (`power.json` is sample size's); ref-test's `satFit.*`, `emitterPower.*`; the fuzzer's `satFit`, `emitterPower`; img-test's *Brightness against the laser's power*.
  **Spots of a size, on a glow** (FIJI_SPEC F.8a; the user's request of 25.12, *Fiji plugins … qudi scans that involve nv centers*; TrackMate's LoG detector written from the method, never from
  its GPL code: FIJI_SPEC decision 8): in MAT, last, `LOG_D` (a diameter over σ, 2√2), `LOG_FW` (over a Gaussian's FWHM, 1.201), `logKer(s, h, x0)` → `{h, g, l}` (G and −2σ²·G″ along an axis for a
  place x0 between the cells, l's moments put right: a level and a slope answer 0), `mirIdx`, `sepConv(z, nx, ny, kx, ky)` (mirrored about the edge cells), `logResp(z, nx, ny, sx, sy)`, `logSetup`, `logFill`
  (empty cells), `logVar`, `logPeaks`, `detectSpots(M, {d, snr (5), hmin, noise, t, dark})` → `{spots [{x, sx, y, sy, h, sh, snr, c, r, edge}] from the highest, d, sx, sy (cells), close, empty, area}` | `{fail}` (each place
  climbed to the top of the response by Newton's method; a place on the edge to a cell, `sx` null), `logSize(M, o)` the size read from the scan (scale space; null when nothing answers), `SPOT_LMAX`. In ANA `logspots`
  (`typed`; `p.mat`, `d`, `snr`, `hmin`, `noise`, `t`, `dark`; the section `sn`, `sd`, `shmed`, `snmed`, `sdens`; `report.spt` as Spots', so its overlay, `spxShow` and `spxPlot`); its form `#aLGm`, `#aLGd`, `#aLGs`, `#aLGh`,
  `#aLGn`, `#aLGt`, `#aLGk`, `#aLGmsg` the count; `lspStart(sid)`. The window's **Plugins** menu (`MX_MENUS`, `mxMenuItems(id, "plugins")`): Tracking › Spots of a size…. `tools/ref/qudi/real/` holds real scans with their licence and
  `SOURCES.md`. `tools/ref/detect_fixtures.py` → `fixtures/detect.json` (its `detect` the fuzzer's `detectSpots`); ref-test's `detectSpots.*`, `logResp.scipy`; img-test's *Spots of a size, on a glow*.
  **A local threshold** (FIJI_SPEC F.8c, the user's *Yes* of 27.12; from the published rules, not the plugin's code): in MAT, last, `LT_RULES` (mean, median, midgrey, niblack, bernsen, sauvola, phansalkar, otsu; each `[key, name, tip]`),
  `LT_K`, `LT_R`, `LT_CON`, `ltDisc`, `ltStep`, `localLevel(M, {rule, r (X's unit) | rc (cells), k, R, con, dark, lim})` → `{T (NaN where empty), lo, hi, rx, ry}` | `{fail}` (`ltMax` van Herk's, `ltMedian` ranks counted in blocks, `ltOtsu` 256 bins of the circle's own range),
  `localThreshold(M, {…, by, byn (times the level's shot noise, else in the unit), noise, t, min (cells)})` → `{mask, n, inside, areas, small, T, sig}`, `ltAreas(mask, nx, ny, min)` (takes the smaller ones out of the mask), `ltCost(rule, N, rx, ry)`. In ANA `ANA_KINDS.localthr` (`mat`, `opensMat`; matrix `<source>_local`; `ltOpts(p)`, `ltPars(p)`).
  The page: `ANA_FORMS.localthr` (`#aLOm`, the hidden `#aLOr` set by the tiles `[data-ltr]`, `#aLOd`/`#aLOu`, `#aLOk`, `#aLOR`, `#aLOc`, `#aLOb`/`#aLOn`, `#aLOs`, `#aLOt`, `#aLOa`, `#aLOx`, `#aLOmsg`, rows by `data-ltp`), `ltStart(sid)` (1.5 × `logSize`, 3 × the noise, three tenths of a spot's cells), `ltPreview(s, mask)` (`S.ltPv`, drawn by `mxImgDraw` in
  place of `thr`), `ltTiles`, `ltOnScreen(sid)`. A form may have `clear(p)` (what its dialog stands beside, `formDlg`'s) and `done()` (after it closes, either way). `ijparticles` takes `mat2` (*Values from*, `#aPAr`, `paValsFrom`) without Set measurements' ticks, and `report.ijpa.on` has its outlines on that matrix too; `ijpaStart` of a local threshold's mask is 255 with
  the scan's values; `anaMatFor(s)`. `tools/ref/local_fixtures.py` → `fixtures/local.json`; ref-test's `localLevel.<rule>`, `localThreshold.mask`; the fuzzer's `localThreshold`; img-test's *A local threshold on a glow*.
  **The light two scans share** (FIJI_SPEC F.8d, the user's *Coloc 2 for scans* of 31.12; from the published methods, not the plugin's code): in MAT, last, `colocFit(A, B, {d (the spots' size in X and Y's unit) | dc (cells), lev "local"|"costes"|"typed", by, la, lb,
  region (ijRegion's kinds), quick, R, seed})` on scans {nx, ny, xs, ys, z, noise, t, w2} of the same cells → `{n, r, m1, m2, se [3], chance [{n, mean, sd, ge}] (null without 20 shifts), best {sx, sy (cells), r}, cx, cy (r by shift), c2 (Coloc 2's numbers), ma, mb (what is bright), use, na, nb, nab, lv, fw, box, why [words]}`
  | `{fail, k? (which scan)}`: r of the two less `localLevel`'s mean within 1.5 d (`num`: how many cells each mean is of), their noise variances out (`w2` the share of a cell's noise variance left by reading a scan between its cells; `colocSigma` one noise from the scatter, the bright spots left out);
  `colocCostes(a, b)` (every cell's place on the line tried), `colocMoved` (the three with B moved by every shift, by `fft2Any`), `colocTwo`, `colocRings(mask, nx, ny, xs, ys, most)` outlines in X and Y. In ANA `CLO_LEV`, `CLO_CELLS`, `ANA_KINDS.coloc` (`reports`; its scans `a.in.mats` = [A, B] in that order; `p.scatter`
  lists the cells `va`, `v0` … `v3`; `report.clo {a, b, pa, pb}`). The page (after `trkShow`): `CLO_A`, `CLO_B`, `CLO_AB`, `cloFit(a, b)` the same cells, `cloCands`, `cloStart(sid)`, `cloQuick(o)`, `cloPreview(q)` (`S.clPv`) and `cloDraw(ctx, g, q)` (from `mxOverlay`), `cloScat`, `cloShow`, `cloCurve`, `cloPlot(id, go)`
  (`S.anaPlot`: once the worker is done); `ANA_FORMS.coloc` (`#aCLa`, `#aCLb`, `#aCLr`, `#aCLd`, `#aCLw`, `#aCLk`, `#aCLp`, `#aCLq`, `#aTKn`, `#aTKt`, `.clpv`, `#aCLmsg`, rows by `data-clp`). **A scan moved by Align scans** keeps its `Pixel frequency` and says `Noise variance kept` (`SCAN_W2`, `matW2(s)`, an input's `w2`;
  `scanMoved`'s seventh argument `info.w2`). `tools/ref/coloc_fixtures.py` → `fixtures/coloc.json`; ref-test's `colocFit.*`, `colocCostes.line`; the fuzzer's `colocFit`; img-test's *The light two scans share*.
  **The same spots from scan to scan** (FIJI_SPEC F.8b, the user's *Ok* of 26.12): in MAT, last, `layScans(L, {d, all, errors})` (each scan {nx, ny, xs, ys, z, noise, t} filtered by `logResp` at d, put on one grid
  (`layOne`, `layAxis`, `layPut`), its values pressed towards ±1 above their noise (`layPress`); the masked correlation of every shift by FFT (`layPair`), kept by `LAY_P`, `LAY_BEST` and, so that a scan of another place is not laid on,
  `LAY_Q` (the spots that coincide against chance) or `LAY_EVEN` (over how many pieces the covariance is spread); between the cells `layNear`, `layTop`; `layJoin` all pairs together; errors by the jackknife over pieces) →
  `{D [{dx, dy, sx, sy, r, n} | null: fits nowhere], ref, P, …}` | `{fail, k?}`; `linkSpots(F, {r, gap})` (`assignMin`), `driftFit(Q, n, ref)` (Paule and Mandel's τ), `followSpots(L, {d, snr, hmin, dark, r, gap, common, min})` →
  `{scans, tracks, tau, …}`, `scanMoved(M, dx, dy, X, Y, how)`. In ANA `ANA_KINDS.trackspots` and `alignscans` (both `heavy`, `reports`: Results opens when they are done), what they share `scanSet(ins, p)` (in the order of the times),
  `scanTab`, `scanSum`, `scanSpeed`, `scansMoved` (the aligned stack: `mats` with `meta`, `zpos` by *Time*), `scanPM` (a value ± its error in one cell), `scanShort`; `report.trk {d, first, at {sheet id: [[number, x, y, off]]}, n}` the
  rings and numbers `mxOverlay` draws. **An analysis's list of scans is `a.in.mats`** (sheet ids; inputs of `which` "l" with `at`, `noise`, `dwell`), known to `anaSig`, `anaStale`, `runAna`, the worker's job, `matFromAna`, `anaClean`. The page: `scanTime(s)`
  (qudi's stamp in the file's name or header, else a date field), `scanName`, `scanCands(sid)`, `scanTicks(sid)`, `trkStart(sid)`; `ANA_FORMS.trackspots`, `.alignscans` (`aTKs_<sheet id>`, `[data-scall]`, `#aTKd`, `#aTKs`, `#aTKh`, `#aTKn`, `#aTKt`,
  `#aTKo`, `#aTKr`, `#aTKg`, `#aTKm`, `#aTKc`, `#aTKmsg`; `scanWire`, `scanWhy`, `scanSmall`); `trkDrift`, `trkHeights`, `trkShow`. Plugins › Registration and Tracking. `tools/ref/follow_fixtures.py` → `fixtures/follow.json`; ref-test's `layScans.*`,
  `linkSpots.links`, `followSpots.*`, `driftFit.*`, `scanMoved`; the fuzzer's too; img-test's *The same spots from scan to scan* and *Scans of one place from their images*.
  **Every emitter with a size typed** (*Spots about*, `st.emz` {v, u}, this window's; `emSize(st, s)`, `emHow(st, s)`): `emitterFit`'s `o.size` [FWHM along X, along Y] takes `detectSpots`' places and `emitterLocal(M, at, o)`: each spot fitted by itself within two
  FWHMs on a background of the second degree, its neighbours' light from their own fits, round after round; one with no fit stays where the detector has it. Without a size nothing changed. `tools/ref/glow_fixtures.py` → `fixtures/glow.json`; ref-test's
  `emitterFit.glow*`; img-test's *Emitters of a size typed, on a glow*.
  **Names that begin alike** (tabs, the tree): `nameEnds(names)`, `nameSpan(cls, name, ends)`: the end of each in a span of its own (`.two > .nm1, .nm2`), so it stays in sight.
  **The shift between two scans** (QUDI_SPEC Q.8): in MAT `regShift(A, B, {up, norm})` (on {nx, ny, z}: each less its mean, R = conj(F_A)·F_B
  by `fftAny` over rows and columns, or R/|R| for `norm:"phase"`; the inverse's largest magnitude the shift to a cell, past half the size
  negative; R's DFT on ceil(1.5·up) points 1/up apart about it in two products, NumPy's fftfreq signs; B(x) = A(x − s); `{sx, sy, ix, iy,
  peak, up, r (the correlation at the nearest cell)}` or `{fail}`), `immerkaer(z, nx, ny)` (Immerkær's noise σ), `shiftFit(MA, MB, {up,
  norm, noise, t, splits (16), seed (1)})` (data fission: A ± σ·Z, each cell's shot noise or Immerkær's one figure, Z from mulberry32 by
  Box–Muller; SE² = mean (s₁ − s₂)²/4; `{…regShift's, ssx, ssy, n, noise, t, sig}`, `seFail` when no error can be had), `shiftMat(MB, sx,
  sy)` (the second moved onto the first, bilinear, empty past its edge). In ANA `ANA_KINDS.shift` (`typed`, `heavy` past 16 384 cells; two
  matrices, `a.in.mat` and `a.in.mat2`, which `anaSig`, `anaStale`, `runAna` (each input `which` 1 or 2, carried to the worker) and
  `anaClean` know; each axis even and the cells the same size, else refused; the section *Shift*: `dx`, `sdx`, `dy`, `sdy` in the units
  (the grids' offset counted), `sx`, `ssx`, `sy`, `ssy` in cells, `r`, `up`; `p.out` "moved" or "diff" a matrix). The page: `ANA_FORMS.shift`
  (`#aSHa`, `#aSHb`, `#aSHm`, `#aSHu`, `#aSHn`, `#aSHt`, `#aSHo`, `#aSHmsg`), `shStart(sid)` (the second another of its size, its book's
  first), the report's *Draw the map*; Confocal › Scan shift….
  `tools/ref/shift_fixtures.py` (the registration in NumPy from the paper, a back scan of the NV scan) → `fixtures/shift.json`; ref-test's
  `regShift.shift` (the same grid point) and `regShift.r` (1e-12).
  **Intensities with their noise** (QUDI_SPEC Q.7): in MAT `kMeasure(M, reg, {noise, t, ring})` (over `ijRegion`'s cells: the sum and
  mean, Neumaier's sums; the ring the cells outside within `ring` of a region cell, by X and Y; the background their mean; errors from
  each cell's shot noise (`rate`, `counts`), or the ring's SD for every cell (`scatter` with a ring), or none; the net sum's error
  √(σ²_sum + n²σ²_bg); `{n, cells, sum, ssum, mean, smean, nb, bg, sbg, sdB, net, snet, ca, netI, snetI, snr, ringIdx, cellIdx, noise,
  how}` or `{fail}`). The kind `ijmeasure` takes `p.noise`, `t`, `ring` and adds the section *Beyond ImageJ* (keys `k` + sum, ssum,
  smean, bg, sbg, nb, net, snet, netI, snetI, snr) and a line of its method; its form `#aQn`, `#aQt`, `#aQg`; `noiseStart(s)` (the noise
  and pixel time from a matrix's header and Z's unit, shared with `spxStart`) in `ijmStart`. `spot_fixtures.py`'s `kmeasure` cases
  (exact fractions) and ref-test's `kMeasure.cells`, `kMeasure.values` (1e-14).
  `tools/ref/qudi_fixtures.py` writes `tools/ref/qudi/` as qudi-core 1.5.0 and the classic `save_logic` do (their
  code reproduced, not run) and `fixtures/qudi.json`; `tools/parser-test.mjs` reads them, `tools/qudi-drive.mjs` imports them.
  `batchFile` reads one-column
  files the same way. A Y column whose X column holds no values is drawn against its row
  number (`rawSeries`, `anyVal`, xn "Row").
- **Columns and spectra**: a project is a table. `p.cols` is `[{id, role, name, unit, data, of?,
  pipe?, mask?, src?, from?, file?, meta?}]` (`file` and `meta`, the file a spectrum came from and
  its header's fields, `colMetaOf`, shown in its Original data box in the History) with roles `x` / `y` / `e` (an error column names its Y in `of`, and is one of six kinds, see
  Error bars) /
  `ignore`. A column is on a **sheet** (`c.sheet`, see Sheets). There may be several X columns: as in Origin, a Y column is plotted against the
  nearest X column to its left on its sheet (`xColFor`), so a spectrum imported on a different axis gets its
  own X column instead of being interpolated. Every Y column is a **spectrum** with its own
  processing `pipe` (steps `{id, op, on, p, t, by}`) and its own `mask` (raw row numbers left out
  of the fit). A **derived** spectrum has no data of its own: it starts from another spectrum's
  raw input or final output (`src`, `from`), for a derivative beside the spectrum or a second
  route to compare. `p.activeY` is the one being analysed. Helpers: `xCol`, `yCols`,
  `activeYCol`, `errColFor`, `colById`, `makeCol`, `colLabel`, `colLetter` (letters count raw
  columns only), `specName` (with another Y column of the same name, `specDup`, counted once per list of columns, the name and
  where it is, `specWhere(c)`: its folder when the others of its name are in other folders, else its workbook, its sheet, its
  letter (with its sheet's name when another of its name is on another sheet): "sample (Day 2)", "Intensity (B_01)", "run (C)",
  "Intensity (b!D)"; memoised in `SPN.w` with the tree, books and sheets; the user's report
  of 10.12, FOLDER_BUGS 9; two whose places have one name, a workbook and a sheet both called Book 1, are named by sheet and letter, 2.1.2027). **What a command acts on** (27.11; QUALITY_SPEC S.5, `ux/spec/SUBJECT_SPEC.md`): the subject,
  `subjCol()`, from the last place worked in, `S.place` (`ws`, `graph`, `xpl`, `other`, set by `setupCtx`'s capture listeners,
  which a press on the title bar, toolbar, menus, dialogs or status bar leaves as it was; `S.wsTouch`, `S.xplTouch` its older
  readings): the worksheet's selection holding one Y column (`wsSelY()`; `wsHandCol()` it while the worksheet was pressed last),
  a sheet just opened from the Explorer, its selection, else the active column. **Choosing is not a change**: `pickCol(id)` (no
  undo step, log line or message; drafts kept with their column by `stashDrafts`; a zoom in other X units dropped;
  `S.pickQuiet`, so `syncGraphWins` does not bring a graph forward for it); `setActiveCol` is it. A curve clicked on the graph
  (Zoom, Pan) or right-clicked is picked at once; the worksheet's selection once it rests (`wsSubjSoon`, 450 ms after the last
  press or key, not while a cell is typed in or a button held); a graph opened by `activateGraph`. `syncSubject()` (`syncHandCol`)
  makes the subject active before `openTool` and every menu item's run (`menuItems` wraps `menuItems0` by `menuHand`). **A graph
  draws its own curves** (the user's report of 08.12): when the active column is not one of the graph in hand's curves (chosen in
  the worksheet or the Explorer, just imported, a sheet's column whose graph draws its own copy), `buildPlot` (a wrapper over
  `buildPlot0`) and `renderPlot` (`renderPlot1`) draw about the graph's lead (`drawnLead(gid)`: `leadOf`, null when the graph draws
  the active column or is a matrix's; `asDrawn(fn)`: the lead as the analysed column for fn, the active column's stage, selection,
  drafts and previews set aside, what the drawing writes kept), so the live graph, its exports and the report's figure never draw
  a column the graph has not got; the readout's units are the drawn curve's (`drawnUnits`); a press on the plot (not while picking
  for a step) and the subject after a press on a graph (`subjCol`, `S.place` "graph") are the graph's lead; `pickCol` keeps the
  zoom of a graph that does not draw the column chosen. The graph
  draws no draft or estimate over curves not the active column's (`actOff` in `buildPlot`). The status bar's first words
  (`#sbSubj`, `renderSubj()` from `renderSbStats` and `renderStatusBar`): *Working on Intensity (s2!B)*; below 520 px the point
  count and fit state give way to it. A tool's step waiting in the Tool window goes with the subject (`toolFollow(id)`, from
  `pickCol` and `activateGraph`: `retargetTool`, as its Column list does), unless it goes on every column. **Inside a render** (`inRender(fn)`: `renderAll`, after its
  `normalize`; `renderPlot`, `renderWs`, `renderWin`, `runSnaps`) the answers about the columns
  are worked out once (`colMemo()`, `CM`, valid while `S.proj`, its `cols` and their length are
  the memo's; `save` and `onProjects` drop it): `colById` (a map), `yCols`/`yCount`/`yIndex(id)`
  (`yTint`'s place), `sheetCols(sid)`, `xColFor` (each column's nearest X to its left in one pass of
  its sheet), `errListOf(id)` (`errColsOf`, `hasErrCols`, `errColFor`). Outside a render each walks
  the list, as before. A raw column's role, error-bar owner, visibility and deletion live
  in its header menu (`openColMenu`) and go through `setColRole`, `setErrOf`, `setActiveCol`,
  `toggleColVis`, `deleteCol`. A spectrum may name its X column (`xcol`, honoured first by
  `xColFor`; `setXOf(yid, xid)`, the menu's Plot against and an X column's X of); a formula
  column that reads only X columns is an axis: setting it (`setColFormula`) or making it an X
  column offers `useAsXFor(id)`, which makes it X and points the spectra plotted against what
  it reads at it (`xReaders`), one undo entry. Making the analysed spectrum's column not a Y
  moves `activeY` on.
- **Text cells** (FOUNDATION_SPEC 1.2a): a column's text is `c.txt` (`{row: text}`, the number at
  that row null in `c.data`), so every reader of numbers leaves text out as it leaves out an empty
  cell; a number at a row wins over a text left there. `c.txt` is replaced, never changed in place
  (snapshots, `cloneProj` and `cloneCols` share it as they share `data`). `c.fmt`: `"text"` (every
  cell text, "007" kept), `"num"` (text refused), or none. Doors: `txtOf`, `cellTxt(c, i)`,
  `textCount`, `hasVals` (numbers or text: `rawCols`, `blankCol`, the recorded and fresh-paste
  tests), `txtLen`, `setCell(c, r, v, tx)`, `cleanTxt` (in `migrate`: what is not a string at a
  row of the column's that holds no number goes, a cell past `TXT_MAX`, 10 000 characters, is cut;
  `TXT_OK` the maps already clean), `rawArr(c)` (the values as hashed: a text cell an RFC 4180
  quoted field, `csvQ`, so a project of numbers keeps its check code; memoised in `RAWA`; every
  hash and the original-data CSV take it), `setCellsHold(id, fmt)` (the column menu's *Cells hold*:
  Numbers and text, Text only (numbers written as shown), Numbers only (refused while text is
  there); a recorded change), `splitTSV` (a pasted block field by field, quotes honoured).
  `wsSetCell` keeps what does not read as a number as text (said once a column, `S.txtSaid`; a
  `"num"` column refuses, and `wsCommit` keeps the box open; under the lock text is never a
  correction step), `wsText` shows it, `wsRowHtml` marks it (`td.tx`, `td.txn` in a column of
  numbers), `wsClear`, `wsRowsEdit` (the keys moved with the rows), `wsCopyText` (quoted when it
  holds a tab, a line break or a quote), `wsPasteText` (a block with tabs read by `splitTSV`, its
  first line a header only when it holds no number), `wsOrder` (numbers, then text by
  `Intl.Collator` with numbers, then empty), `wsSelStats` (`nt`, the status bar's *Text n left
  out*) and `mergeCols` (a cell its number or text) know it. `tools/text-drive.mjs` drives it.
  **Categorical** (1.2c): `c.cat = {order}` (`CAT_ORDERS`: first, asc, desc, `custom` with `levels`),
  the levels a column's distinct values, numbers or text (`catKey`, `catCmp`: numbers by value, text by
  `Intl.Collator` with numbers), read through `catLevels(c)` (the one door: `[{v, n}]` in the column's
  order, memoised in `CATM`; `{fail}` past `CAT_MAX`, 200, from `catDistinct`), `cleanCat` (in `migrate`),
  `catDlg(id)` (the column menu's *Categorical…*: `#catOn`, `#catOrd`, `#catRows` with `data-catup`/
  `data-catdn`; one undo step, a log line), the header's `.lab.cat`, and `wsSortBy(id, dir, true)` (the
  sort's *By its categories*, `S.wsSort.cat`). Not in the check code.
  **Graphs read text** (1.2d): `catVal(c, i)` (a cell as a category reads it), `isCatCol` (categorical or
  `fmt:"text"`), `catOrderKeys`; labels from a text column (`labSvg`); `distGroups(vals, keys, max, {text,
  order})` and `distKeySort` (numbers, then text in natural order, or a categorical column's levels) for
  box charts grouped by text (`distByOpts` lists text columns); a categorical X (`xCatPos(xc)`, memoised in
  `XCATM`: each row its level's place 1 to k, `rawSeries` reading it, `buildPlot`'s names along X from it
  unless typed; `pipeSig` carries its text and order, `txtKey`); Plot setup's *Group by* (`#psuBy`,
  `psuByOpts`, `psuSplit`: a derived column per level with the `where` step, *Keep the rows of one
  category*, in no menu, `deps` `[col, "cells"]` read through `pipeCtx.cellAt`, its column a `catcol`
  param; the parts a group stepping the colour). Plot setup's columns list text columns (`hasVals`).
- **Analyses and result sheets** (FOUNDATION_SPEC 1.3a): `p.ana` (in `UNDO_KEYS` and `UNDO_BYID`), each `{id,
  kind, name, in {cols, by, read {colId: "orig"}, masked}, p, out {sheet}, recalc "auto"|"manual", sig, at, by,
  res {report, notes, err}}`, cleaned by `anaClean` (in `migrate`; `normalize` keeps a sheet's `ana`). `ANA_KINDS`
  (`desc`, Statistics on columns: `run(ins, p)` → `{tables:[{cols:[{k, name, vals}]}], report:{sections:[{title,
  tables:[{head, rows}]}], notes}}`); `anaRead(c, {read, masked})` the one door (processed values, the original
  ones with no steps or `read:"orig"`; masked rows out and counted; `rowsKind` from `PIPE_ROWS`, every step's
  keep, dep, drop or merge, `anaSteps` its source's first); `anaSig` (each input's `pipeSig` and `maskSig`, the
  groups' cells, the settings), `anaStale`, `runAna(a, p)` (notes for masked points and the steps' kinds, groups
  through `distGroups`), `anaWrite` (the result sheet's columns, `c.ana` and `c.ak` their key, kept by id, text
  for the names), `followAnas()` (in `renderAll` after `followFits`: `auto` ones worked out again, a log line, no
  undo step); `anaRO()`/`anaColRO(c)` refuse writes to a result sheet (`wsBeginEdit`, `wsBarBegin`, `wsClear`,
  `wsPasteText`, `wsFill`, `doFill`, `wsRowsEdit`, `wsInsertCols`, `deleteCols`, `setCellsHold`); `rawCols`
  leaves `c.ana` out; `moveColsToSheet` cuts a result column from its analysis. `anaDlg(kind, {id})` (Analyze › Statistics › Descriptive › Column statistics…
  : `#aI_<id>` ticks, `#aR_<id>` Processed/Original for a column with steps,
  `#aBy`, `#aRc`, `#aMask`), `anaMenuItems(a)` at the top of the result sheet's tab menu (Report, Change
  settings…, Recalculate, Recalculate by itself, Only when asked, Cut from its data, Delete the analysis…:
  `anaReport`, `anaRecalc`, `anaSetRecalc`, `anaCut`, `anaDelete`), the tab's lock (`.wstab.ana`, `.stale`
  with the alert icon), `anaReportHtml(a)`. **1.3b**: a History box per analysis (`ana:<id>`, kind `ana`, under
  everything, dashed lines from its inputs' last boxes, its inspector the report with Show its sheet, In Results,
  Change settings…, Recalculate, and its discussion; `nodeAnchor`/`nodeLabel` know it); Results shows the fit or an
  analysis (`renderResults` a wrapper over `renderResults0`: `#rShowing`, `S.resAna`; `anaReport(id)` opens it there;
  Copy is `anaText(a)`, every table tab-separated, its notes and what it read under `# `); the exported report's
  *Analyses* (`reportAnaHtml`). **1.3c**: the kinds are the pure `==ANA:START/END==` block (after STATS; `ANA_KINDS`,
  `anaRunKind(kind, ins, p)`), loaded by the compute worker and `tools/ref/run.mjs`; `runAna` sends inputs of
  `ANA_BIG` (200 000) values or more to the worker (`anaJob`: `ANA_JOBS` id → `{sig, pid, stop}`, a toast with Stop;
  `anaDone` puts the result in with a save and no undo step only if the analysis's `sig` is still the job's;
  stopped, `res.err` says so and Recalculate works it out; no worker, on the page), `anaApply` the rest of a run.
  `tools/ana-drive.mjs` drives it.
  **Descriptive statistics** (STATS_SPEC 2.1; the ANA block): `QTYPES` (R's nine types and Tukey's hinges, each
  `[t, name, note]`), `QT_AB`, `qtOk`, `medSorted(s, a, b)` (an even count's two middle values halved first when
  their sum would overflow), `quantileType(s, p, t)` (R's `quantile()` exactly, its 4ε fuzz, on sorted values),
  `neuSum` (Neumaier), `RSD_K`; `descStats(vals, {qtype, conf, vdiv, pcts})` → `{n, why, min, max, range, mean,
  sum, sd, var, se, ci, conf, cv, skew (G1), kurt (G2, excess), q1, med, q3, iqr, mad, rsd, mode, modeN, gmean,
  hmean, pct:[{p, v}], qtype}`, null with the reason in `why` where a statistic means nothing (`WHY_FOR` the
  notes' words): the mean Neumaier's sum over n, the moments of the deviations scaled by the largest, the MAD's
  distances from the two middle values (not their rounded mean), the order statistics, mode and the geometric
  (logarithms of each value over the median) and harmonic means of the values as they are, only the moments of
  values past 10³⁰⁰ worked out 2⁻⁶⁴ smaller. `freqBins(vals, o)` (`histBins`' bins with counts, running counts
  and percents), `freqLevels(keys, order)` (`distKeySort`). `DESC_STATS` (23 statistics in the table's order),
  `DESC_DEF` (the eleven an analysis from before 2.1 has), `descKeys(p)`, `qtName`, `pctLab`. `ANA_KINDS.desc`
  (result columns keyed `col`, `grp`, the statistics, `cilo`/`cihi`, `mode`/`moden`, `p0`…; `report.method` the
  quartiles' method and divisor) and `ANA_KINDS.freq` (`cats:true`; `p.bins {rule, n, w, start}` or `p.levels`).
  `a.in` grew `rows: [from, to]` (1-based, null an open end; `anaRowsOf`) and `miss: "list"` (listwise);
  `anaInputs(a, cs, by, notes, K)` reads them (a kind with `cats` reads text and categorical columns by
  `catVal`); `ANA_FORMS[kind]` `{html, wire, read, valid, noGroup}` is a kind's part of `anaDlg` (`#aS_<key>`,
  `#aPct`, `#aQt`, `#aConf`, `#aVd`; `#aFm`, `#aFn`, `#aFw`, `#aFs`; the dialog's `#aRow0`, `#aRow1`, `#aMiss`,
  `o.cols`). `graphSummary(cid)` (Analyze › Statistics › Descriptive › Graphical summary): a derived histogram
  with a normal curve over it and a box chart of the column, as a figure of two, one undo step. The Statistics
  window's item is *Quick statistics…*.
  **Normality and outliers** (STATS_SPEC 2.2): in STATS, `kolmogN(n, x, cdf)` (Kolmogorov's two-sided
  distance, SciPy's `_kolmogn` ported: Ruben and Gambino's ends, `smirnovSf` (Birnbaum and Tingey's sum, each
  term `dbinomRaw` over p) for x ≥ ½ and Miller's tail, `ksDMTW` (Durbin's matrix) while it is 201 wide or less,
  `ksPomeranz` to 140 values, `ksPelzGood` past both), `DIST.kstwo {cdf, sf}`; `distFit`'s `pks` is
  `DIST.kstwo.sf`. In ANA: `msd(s)` (each deviation with the double mean's rounding taken out, the SD, z),
  `swTest` (Royston's AS R94, about the median), `ksNormD`, `lfTest` (`lfProb`: statsmodels' table `LF_N`,
  `LF_CV`, `LF_AS`, `LF_PCT`; `lo`/`hi` at its ends), `ksnTest`, `adTest`, `dagoTest`, `qqNorm` (R's ppoints and
  qqline), `grubbsTest(vals, {side, alpha, repeat})` (`rounds`, `out`), `gl2` (`GL20` from STATS), `dixonP(n, q,
  side, panels)`, `dixonCrit`, `dixonTest`; `anaFmt`, `anaPtxt`, `anaAlpha` (the outlier tests' α), `anaConf` (an
  interval's level: `p.conf`, else one minus a stored `alpha`, else 95 %; `ANA_CONFS`), `NORM_TESTS`, `normTests`. Kinds
  `norm` (a row per column or group, each test's statistic and p; `report.qq` the Q–Q sets, written as columns `qx<i>` (an X), `qy<i>`, `ql<i>`) and `outl` (a row
  per value examined; `report.marks [{i, row, value, grp}]`); `anaInputs` gives `grows` (each group's rows).
  Page: `ANA_FORMS.norm`/`outl` (`#aN_<key>`, `#aAl`, `#aOt`, `#aOs`, `#aOr`), `anaActs(a)` (the report's buttons,
  `data-anaact`, `setupAnaActs`, and the tab menu: `anaQQ`, `anaMaskOut`, `anaMarkOut`, `anaMarksOf`: Mask and Mark take
  the values past the critical value); `anaWrite` takes a column's `role` and keeps a plotted
  one a curve.
  **Comparing means and spreads** (STATS_SPEC 2.3): in STATS, `nctCdf(t, ν, δ)` (the noncentral t, Guenther's sum
  of incomplete betas, 3e-14 absolute), `DIST.nct`. In ANA: `finVals`, `tAltP`, `tAltCI`, `hedgesJ`, `nctDelta`,
  `dInterval` (d's interval, the noncentral t inverted), `tTest1`, `tTest2` (Welch's unless `equal`), `tTestPaired`
  (each takes `{mu0, alt, conf, dci}`; `dci:false` skips the inversion), `fTest2`, `varTest1(v, {sd0, alt, conf})` (one SD against a value, `vartest`'s `p.type: "one"`), `leveneTest(groups, "mean"|
  "median")`, `bartlettTest`, `nAltP`, `wilsonCI`, `propTest1` (exact binomial as R, Clopper–Pearson, Wilson,
  score z), `propTest2` (pooled z, Newcombe), `fisher22` (R's two-sided p, the conditional odds ratio and its
  interval); `ANA_ALT`, `anaPct`, `VAR_TESTS`; `msd` returns `e`, the
  double mean's rounding, which the t tests add back to the difference. Kinds `ttest` (`p.type` one, two,
  paired; `mu0`, `alt`, `conf`, `equal`), `vartest` (`p.tests`, `conf` for the F ratio), and `prop`, `fisher` with
  `typed:true` (no columns: `anaDlg` shows the kind's fields alone; the copied report carries the counts);
  forms `#aTt`, `#aMu`, `#aAlt`, `#aCf`, `#aEq`, `#aV_<key>`, `#aPt`, `#aPx`, `#aPn`, `#aP0`, `#aPx2`, `#aPn2`,
  `#aFa`…`#aFd` (`.fish22`), shared `altSel`, `confSel`. Analyze › Statistics › Hypothesis tests.
  **Numbers, not verdicts** (12.11, STATS_SPEC decision 9, DESIGN principle 8): a kind returns tables, `method` (one
  line), `notes` (what was read, why a number is missing) and `marks`; never a sentence, a verdict column, an
  assumption check or advice.
  **One-way ANOVA** (STATS_SPEC 2.4): `anovaGroups` (each group less one value, Sterbenz; `msd` means), `anova1(groups)`
  (`{k, N, df1, df2, ssb, ssw, sst, msb, msw, F, p, eta2, omega2, welch {F, df1, df2, p} | {fail}, groups, G, A}`),
  `COMP_KINDS` (`[key, name, statistic]`), `anovaComp(r, kind, {conf, ctrl})` (`{rows:[{i, j, diff, se, stat, p, lo,
  hi, df?}], ctrl?}`), `anovaComps(p)`, `anovaCost(p, ins)`; `ANA_KINDS.anova1` (`p.comps`, `ctrl` a group's name,
  `conf`, `welch`; columns or one column grouped; sections Analysis of variance, Effect size, Welch's F, Groups, one a
  comparison; `gname` an X of text, `gmean`, `ghw` its error bars) with `heavy(p, ins)`, which `runAna` sends to the
  worker; `anaWrite` honours a column's `of` (an error column's owner, by key); `anaMeansPlot`; `ANA_FORMS.anova1`
  (`#aC_<key>`, `#aCtl` filled from the columns ticked or the levels grouped by, `#aCf`, `#aWe`). Analyze › Statistics
  › ANOVA. `anaReportHtml` lays a table of one row out as names and values (`.rtab.ana.kv`); headers wrap.
  **Rank tests** (STATS_SPEC 2.8): `rankAvg(v)` (`{r, tie}`, tie Σ(t³ − t)), `kth`, `mwDist(m, n)` (P(U = u), Mann and
  Whitney's recurrence in probabilities), `signrankDist(n)`, `cumLo`, `cumHi` (each tail summed from its own end),
  `qLo` (R's qwilcox), `mwTest(x, y, {alt, conf, exact, cc})` (`{U, z, p, exact, hl, ci, rb}`), `wsrTest(v, {mu0, zero:
  "wilcox"|"pratt", …})` (`{Tp, Tm, z, p, hl, ci}`), `signTest` (`{up, dn, p, med, ci, level}`), `kwTest(groups, {adj})`
  (`{H, df, p, eps2, meanRank, dunn}`), `friedmanTest(rows)` (`{Q, p, W, rankSum}`), `moodTest(groups)`, `ks2Test(x, y,
  {alt, exact})` (the lattice's share of paths that touched the boundary). Exact while untied (no zeros) and under
  50, as R; `exact` true or false forces. Shared by the kinds: `anaSets(ins)`, `anaFactor(ins, notes)` (anova1 too),
  `anaPairs(A, B, notes)`, `anaTab(title, spec, rows, cols, secs, pre)`, `npEx`, `npOne`, `DUNN_ADJ`. Kinds `mw`, `wsr`,
  `sign`, `kw` (`dunn`, `adj`), `fried` (columns, rows complete in each), `mood`, `ks2`; forms `npExHtml` (`#aEx`),
  `npTypeHtml`/`npTypeRead` (`#aTt`, `#aMu`), `#aZ`, `#aDn`, `#aAdj`. Analyze › Statistics › Nonparametric tests.
  **Correlation** (STATS_SPEC 2.9): `twoSum`, `twoProd`, `ddAdd`, `ddMul` (double-double), `ddDevs(v)` (deviations
  in double-double, scaled by powers of two), `corrCore(x, y)` (`{r, omr2, n}`: 1 − r² from Σa²Σb² − (Σab)² in
  double-double), `pearsonR`, `corrP(c, df, alt)` (p as I_{1−r²}((n − 2)/2, ½), no t between), `corrTest(x, y, {alt, conf})` (`{n, r, t, df,
  p, ci}`, Fisher's z from omr2),
  `spearmanTest`, `inversionsCount(n, kmax)` (BigInt, memoised, `INVM`), `kendallTau(x, y, {alt, exact})` (τ-b by
  Knight's merge sort; `{n, tau, z, p, exact, con, dis}`), `partialCorr(cols)` (`{rows:[{i, j, r, t, df, p}], df,
  R}`). `CORR_KINDS`, kind `corr` (`p.methods`, `alt`, `conf`, `scatter`; pairwise by rows; a section a
  coefficient, matrix and pairs; result keys `a b n r rp lo hi rho sp tau kp pr pp`, with `scatter` `sx<t>`/`sy<t>`),
  form `#aK_<k>`, `anaScatter(id)` (the report's *Scatter matrix*: the analysis again with `scatter`, a graph a
  pair, `makeFigure`, one undo step). `msd` takes each x − m's rounding exactly (two-sum).
  **Counts in tables** (STATS_SPEC 2.10): `xtabCheck(T)` (`{R, C, N}` or `{fail}` in words), `chi2Indep(T, {yates})`
  (`{E, df, yates, X2, p, G, pG, V, X2u}`), `fisherRC(T)` (two by two `fisher22`'s; else Freeman–Halton, cell by cell
  in logarithms against the observed table, R's 1 + 1e-7, at most `XTAB_MAX` tables), `mcnemarTest(T, {cc})` (`{X2, p,
  pExact}`, R's correction unclamped). `XTAB_TESTS`, kind `xtab` (`cats`; `p.mode` "pair" (`levels` true) or "table"
  (rows the sheet's, or a Group by column's names, counts added), `p.tests`, `p.yates`; sections Counts, Expected
  counts, Tests, Effect size), form `#aXm`, `#aX_<k>`, `#aXy`; Analyze › Statistics › Hypothesis tests.
  **The linear model** (STATS_SPEC 2.5; the engine 2.6, 2.7 and wave 4 use): `lmTerms(vars, spec)` (each variable and its
  powers to `pow`, then interactions two at a time, three…: `inter` none, pairs, all; a term `[[variable, power]…]`),
  `lmCols(vars, terms, spec, n)` (`{X, XL, names, tc}`: the intercept, a factor's levels after the first (treatment) or less
  the last (effect), all of them for the first factor of a model with no intercept, products with the first part fastest;
  each column in double-double, `XL` its low part, `ddMulArr`), `lsqQR(X, n, tol)` (Householder on columns scaled to length
  1, taken in order; one whose length left is under `LM_TOL`, 1e-11, of its own is aliased, as R's lm leaves the later out;
  `{sc, kept, alias, H, Rc, C}`), `lsqPrefix(Q, B)` (the first B columns' QR), `lsqFit(X, y, n, {XL, Q})` (refined on the
  augmented system r + Xb = y, Xᵀr = 0 (Björck) with both residuals in double-double, the solution kept as `b` + `bl`;
  `{Q, b, bl, rh, rl, rss, rank}`), `lsqCovU(Q, X, XL)` ((XᵀX)⁻¹ of the kept columns: from R, then refined with each column in
  double-double, on XᵀX in double-double while the scaled condition √r·‖R⁻¹‖ is 1e6 or less, else on the augmented system
  [I X; Xᵀ 0]), `lsqWald(F, V, cols, o)` (b_Tᵀ V_TT⁻¹ b_T, the fit lost without the columns; `o.risk` the block's condition times how much the form's terms cancel), `lsqSSBetween(A, B)` (Σ of the
  squared difference of two fits' residuals), `lsqAlias(Q)`, `ddDot`, `lsqQt`, `lsqQv`, `lsqFwd`, `lsqBack`, `hApply`.
  `linModel(vars, y, spec)` (`{inter, pow, coding, icpt, ss, conf}`; `{names, tc, terms, b, se, t, p, lo, hi (null where
  aliased), alias, kept, V, rank, dfr, rss, s, s2, r2, ar2, F, df1, pF, ssm, sst, anova {type, rows [{term, df, ss, ms, F,
  p}]}, conf, fit}` or `{fail}`): type I from prefixes of the one QR, II and III by Wald's identity on the model compared
  (III with effect coding where a factor is in an interaction), refitted without the term where that model has aliased
  columns or the form's risk passes 64 (a factor's columns nearly another: 6e-11 where a refit has 1e-16). `lmContrastParse(text, names)` (a sum of named coefficients with numbers before them, an interaction's parts in
  any order, `= c`), `lmContrast(M, text)` (`{est, c, se, t, p, lo, hi}`; refused where not estimable). Kind `lm` (`cats`,
  `xs`: X columns may be ticked; `p.y` the response's column id (inputs carry `id`), `p.fac` numbers as factors, `inter`,
  `pow`, `coding`, `ss`, `icpt`, `resid`, `contrasts`; `lmSpecOf`, `LM_INTER`, `LM_SS`; `heavy` past n·m²·(k + 3) of 4e7;
  sections Model, Coefficients, the interval, Analysis of variance, Contrasts; t and mean squares on the sheet alone),
  form `#aLy`, `#aLfac` (`aLf_<id>`), `#aLi`, `#aLp`, `#aLc`, `#aLs`, `#aLn`, `#aLr`, `#aLct`; Analyze › Statistics › ANOVA ›
  Linear model…. `anaDlg` takes X columns for a kind with `xs`. `quantileType` works its position in double-double
  (`qtProd`).
  **Multiple regression** (FIT2_SPEC 4.2): `linModel` takes `spec.w` (each row's weight, as 1/σ²: the design's columns and
  the response times √w in double-double, `wtD`, every sum after the weighted one) and `spec.diag`, and returns `vif` (each
  kept column's (XᵀWX)⁻¹_jj times its sum of squares about its weighted mean, or about 0 without an intercept: 1/(1 − R²) of it
  on the others), `cond` (the condition number of the design with unit columns, from `svdVals` of R) and `diag` (`{fit, res,
  std, stud, del, h, cook, dffits}` a row: h from Rᵀz = the scaled row, the deleted residual in closed form, `res` and `fit` in
  the data's own terms), `weighted`. `lmPredict(M, codes, w)` (each new row's `lmCell` and `lmEst`: `{fit, se, lo, hi, plo,
  phi}`, the prediction one new value of weight w, or null where not estimable). `svdVals(A)` in NUMERICS (one-sided Jacobi,
  the singular values descending). `bestSubsets(X, y, {force, best, icpt})` (`SUBSET_MAX` 20; the centred cross products
  scaled to unit diagonal swept in Gray-code order (`sweep` and its reverse), swept afresh every 4096 steps, the best `best`
  of each size by residual sum, each refitted by `lsqFit`; `{rows:[{cols, rss, r2, ar2, cp, aic, bic}], n, sst, s2}` or
  `{fail}`: a column a combination of others, too few rows). A model is by `LM_MAXX` (50) columns at most, `LM_MAXV` (10) the
  highest power; `lmTermCount(k, inter, pow)` refuses interactions past `LM_MAXC` before they are made. Kind `lm` grows `p.w` (a ticked column's id), `p.diag`, `p.pred`
  (the rows with every X and no Y), `p.partial` (columns `prx<v>` an X, `pry<v>`, `prl<v>` per column of numbers: the residual
  plus its terms' share about their mean), the coefficients' `vif` on the sheet and the report's *Collinearity*; the per-row
  table (`row`, `fit`, `res`, `std`, `stud`, `del`, `lev`, `cook`, `dffits`, `clo`, `chi`, `plo`, `phi`) in the input rows'
  order, predicted rows among them; `report.nums`. Form `#aLw` (filled from the columns ticked by `anaRespWire`'s callback,
  out of the factors' list), `#aLd`, `#aLpr`. Kind `subsets` (`xs`; `p.y`, `p.force`, `p.best`, `p.crit` of `SUBSET_CRIT`,
  `p.icpt`; the sheet's `cols` (names), `k`, `r2`, `ar2`, `cp`, `aic`, `bic`, `rss`; `report.subsets` with column ids, `report.y`),
  form `#aBf` (`aBf_<id>`), `#aBn`, `#aBc`, `#aLn`. Report actions `anaPartial(id)` (worked out again with `partial`, a graph a
  column, a figure, one undo step) and `anaSubsetFit(id)` (a `formDlg` of the subsets, `#bsP<i>`, then `anaDlg("lm", {cols, p})`;
  `anaDlg` takes `o.p`, a new analysis's starting settings). Analyze › Regression › Multiple regression… and Best subsets….
  **Comparing fits** (FIT2_SPEC 4.3; before `lmPredict`): `fitDescModel(s)` (a fit setting's model: `MODELS[s.model]`, or a
  function of yours from `s.fn.expr` by `compileExpr`, its guess `guessUserParams`), `fitByDesc(s, X, Y, E, wk)` (the setting's
  starts or the model's guess, fixed, limits by `fitBounds`, constraints by `parseCons`/`consFit`, a polynomial by `polyLsq`;
  weights by `fitWeights`; `{res, m, k, chi2, n}` or `{fail}` in words), `fitCompare(rows, pairs)` (each row's `aic` = n ln(χ²/n)
  + 2(k + 1), `aicc`, `bic`, `daicc`, Akaike's weight `w` from AICc; each pair `[i, j]` (j nested in i) its `F`, `df1`, `df2`, `p`),
  `nestedOf(a, b)` (the same model with more parameters fixed, `NEST_CHAIN`: polynomials by order, expdec ⊂ expdec2 ⊂ expdec3).
  Kinds with `pts:true` read each column's processed points (`anaPts(a, cs, notes)` in `anaInputs`: `{pts: {x, y, e, rows}, xu}`,
  masked out unless asked; counted and sent to the worker as such). Kind `cmpmod` (`p.fits`: two to five settings, each with
  `name` and `key`; `p.weight` of `CMP_WEIGHT`; `p.x0`, `p.x1`; the sheet's a row a setting, `nt…` the nested pairs, `p<i>…`
  each model's parameters; sections Models, Information criteria, Nested pairs, F test, Parameters, <name>) and `cmpdata`
  (`p.set`, `p.test` "all" or a parameter's name; each alone by `fitByDesc`, then `globalFit` with that shared; sections Fits,
  F test (`ft…`), a parameter each (`v<i>…`), alone and shared; constraints refused). `cmpPts`, `cmpParTab`. Forms:
  `cmpCands()` (the fit on screen `screen`, saved settings `p:`/`b:`, your functions `u:`, every built-in model `m:<id>`, with
  group headings), `#aMm0`…`#aMm4`, `#aDs`, `#aDt` (filled with the chosen model's parameters), `cmpCommonHtml`/`cmpCommonRead`
  (`#aMw`, `#aMx0`, `#aMx1`). Analyze › Regression › Compare models… and Compare data sets….
  **Honest intervals** (FIT2_SPEC 4.8; after `nestedOf`): `ROBUST_K` (huber 1.345, bisquare 4.685), `robustPsi(kind, c)` (`{w,
  psi, dpsi}`), `robustFit(f, X, Y, W0, p0, fixed, solve, {kind, k, res0, tol, jac, noCov, maxIter (1000)})` (statsmodels' RLM: from the
  least-squares fit `res0` (else `solve(W0, p0)`), the scale the median of |r|·W0 over 0.6745, each point's weight ψ(u)/u, `solve(W,
  p)` the least-squares solver with W each point's factor (base times √weight), again until the parameters and the scale move by
  less than `tol` (1e-12; 1e-9 for an iterative solver); the H1 covariance from `jac(x, p)` (a polynomial's `polyJac(k)`, exact) or
  central differences; `{res, robust {kind, k, s, iter, conv, w}}` or `{error}`; more than half the points on the curve: s 0 and
  only they count), `robustPoly(X, Y, k, kind)` (the bench's door), `peakPscale(m, p, X, Y)`, `bootFit(q)` (`{set (a curve
  setting as `fitByDesc` takes, or a peak fit's `{spec, x0, fixed}`), X, Y, W (factors), scale, kind "cases"|"resid", B (20 to
  10 000), seed, conf, p, robust}`: resamples from `mulberry32(seed)`, the residuals standardised by their factors, each fitted from
  p by `fitByDesc` (weights `{W, scale}` as its fifth argument) or `lmFit` on `compileModel`'s with ties, robustly when asked;
  `self.progress`; `{se, ci (percentiles), B, fails, kind, seed, conf}` or `{fail}` in words). `polyLsq` takes a weight of 0 (its
  point left out, its residual its own). The linear model's `p.boot` (`lmBootOf`: cases or residuals, B, seed): each resample
  fitted again with type I sums, a resample losing a coefficient left out and counted; `bse`, `blo`, `bhi` on the sheet beside the
  coefficients, a section *Bootstrap, 95 % percentile interval*, the method's line; `heavy` counts it; form `#aLb`, `#aLbB`,
  `#aLbS`.
  **Polynomials by QR** (FIT2_SPEC 4.1; after `lsqAlias`): `polyLsq(X, Y, W, k, {fixed, p0, scale, stream})` (order 1 to
  `POLY_MAX`, 10; lmFit's fields with `iter: 0` and `poly {c, s, b, V}`): in t = (x − c)/s, c the middle of X and s the power
  of two at or above half its range (t exact in double-double), the columns t^j in double-double and weighted, `lsqFit` and
  `lsqCovU`, the coefficients and covariance carried to powers of x in double-double (`ddSandwich`, `nChoose`); a fixed
  coefficient's share taken from the response, its column out, solved in powers of x; past `POLY_DD` (2·10⁶) values of the
  design, or with `stream`, `lsqStream(n, m, row, yw)` (Givens rotations a row at a time, in doubles, `{b, Vu, rss, rank}`);
  each refused in words (too few distinct X, powers that cannot be told apart, every coefficient fixed). `polyEval(P, x, b)`,
  `polyVar(P, x)`, `polySane(P, k)`.
  **Surface fits** (FIT2_SPEC 4.4; after `polyLsq`): `SURF_MODELS` (`poly1`…`poly5`: every xⁱyʲ with i + j ≤ k, `surfTerms(k)` by
  degree, x's power first, parameters `c<i><j>`, `SURF_POLY_NAMES`; `gauss2d` and `lor2d` `[z0, A, xc, yc, wx, wy, theta]` (`SURF_PEAK_P`,
  `surfTurn`, theta in degrees, FWHM along the turned axes), each `{name, params, mean, dim, f(x, y, p), formula, guess, lo}`;
  `surfPeakGuess` the moments of the points above half the height), `surfUser(src)` (your formula of x and y: `surfCompile`, y read
  as `y__` as `matCompile` does; `surfGuessNames` starts from the names), `surfModel(id, formula)`, `surfPoly(X, Y, Z, k)` (x and y
  centred and scaled by powers of two as `polyLsq`, the columns tⁱuʲ in double-double, `lsqFit`/`lsqCovU`, carried back to powers of
  x and y by T in double-double with `ddSandwich`; lmFit's fields, `resid`, `surf {c, s, b, k}`; refused in words when the points do
  not spread over the plane), `surfPolyAt(S, x, y)` (from the centred coefficients), `surfFit(X, Y, Z, id, {formula, start, fix, lo,
  hi})` (a polynomial with nothing fixed or limited solved, else `lmFit` with X a point's index from the guess or the starts; a
  width's limit of 0 strict; a peak described one way, the first axis the longer (wx and wy swapped with their errors and
  covariance and the turn a quarter more, unless a width or the turn is fixed or limited) and theta within ±90°; `{res, m, f(x,
  y)}` or `{fail}`), `surfFormula(sv)` (the fitted surface as
  a formula of x and y with its numbers written in: a polynomial about its centre, a peak with its turn's cosine and sine, your
  formula with each value in place), `SURF_KINDS`, `surfUnit`. Kind `surf` (`typed`, `xs`, `typedWhat(p)`; `p.src` "cols" with `x`,
  `y`, `z` column ids or "mat" with `mat` a matrix sheet's id (`a.in.mat`: `runAna` reads it as an input `{mat: {nx, ny, xs, ys, z,
  names, units}}`, `anaSig` its values, `anaStale` and `runAna` say when it has gone, `anaClean`), `model`, `formula`, `start`,
  `fix`, `lo`, `hi`, `conf`; the sheet each parameter (`name`, `unit`, `v`, `se`, `t`, `p`, `lo`, `hi`), the statistics (`stk`,
  `stv`) and each point's `ptx` (an X), `pty`, `ptz`, `ptfit`, `ptres`; `report.surf {model, formula, params, poly, ext, names,
  units, mat}`). Form `ANA_FORMS.surf` (`#aSsrc`, `#aSx`, `#aSy`, `#aSz`, `#aSm`, `#aSmod`, `#aSf`, `#aCf`, `#aSpar` from
  `surfParHtml(id, formula, p)`: `aSs_<name>` start, `aSk_<name>` fix, `aSl_`/`aSh_` limits; `#aSmsg` its `why`; `inp` puts
  `in.mat`: `anaDlg` calls a form's `inp(p, inp)`, and a typed kind's `typedWhat` may be a function of its settings). Report actions
  `surfToMatrix(id, "fit"|"res")` (a matrix computed by `surfFormula`'s text, on the matrix's grid or 101 × 101 over the extent, the
  residuals `<matrix> - (…)`, and its map: one undo step) and `surfResMap(id)` (from columns: `pty` against `ptx` as a `tmap` curve
  coloured by `ptres`). Analyze › Regression › Surface fit….
  **Implicit fits** (FIT2_SPEC 4.5; after the surface fits): `circleGuess(X, Y)` (Kåsa's algebraic circle, about the mean and scaled),
  `eig3`, `conicEllipse`, `ellipseGuess(X, Y)` (Fitzgibbon's ellipse as Halír and Flusser solve it; null for a hyperbola or nothing),
  `ellFoot(a, b, u, v)` (a ≥ b: `[d, fu, fv]`, the signed distance, outside positive, and the foot; Eberly's root by `ellRoot(h, lo, hi)`,
  Newton's method from the bracket's lower end on a convex falling function, bisection after 200 steps, worked in s and, when the root is
  below −½, again in w = s + 1; the distance |s|·|(y0/(s + r0), y1/(s + 1))|), `ellDist` (its distance), `implFoot(f, px, py, h)`
  (a formula's foot by Newton's projection, the gradient by central differences), `IMPL_P`, `IMPL_MODELS` (`circle` `[xc, yc, r]`,
  `ellipse` `[xc, yc, a, b, theta]`, each `{name, params, mean, dim, formula, guess, lo, dist(p, x, y), foot, curve(p, n)}`),
  `implUser(src)` (your formula of x and y, `= 0` dropped, y read as `y__`; its dist through `implFoot`, `setScale` the step),
  `implModel(id, formula)`, `zeroContour(f, x0, x1, y0, y1, n)` (marching squares, segments with gaps), `implFit(X, Y, id, {formula,
  start, fix, lo, hi, maxIter})` (lmFit on each point's distance, tol 1e-15; a circle's or an ellipse's points about their mean; an
  ellipse described one way, a the longer and theta within ±90°; `{res (lmFit's, `dist`, `foot`), m, curve {x, y}}` or `{fail}` in
  words: points on a line, no ellipse to start from, too few points, every parameter fixed, a point not a number), `IMPL_KINDS`. Kind
  `impl` (`typed`, `xs`; `p.x`, `p.y` column ids, `model`, `formula`, `start`, `fix`, `lo`, `hi`, `conf`; the sheet each parameter
  (`name`, `unit`, `v`, `se`, `t`, `p`, `lo`, `hi`), the statistics (`stk`, `stv`: points, degrees of freedom, the sum of squared
  distances, s, iterations), each point's `ptx` (an X), `pty`, `ptd`, `ptfx`, `ptfy`, the curve's `cvx` (an X), `cvy`; `report.impl
  {model, x, y, params}`; X and Y in different units said). Form `ANA_FORMS.impl` (`#aJx`, `#aJy`, `#aJmod`, `#aJf` shown for a
  formula, `#aCf`, `#aSpar` by `surfParHtml(id, formula, p, implModel)`, `#aSmsg`; a formula needs a start for each parameter);
  `implPlot(id)` (the report's *Plot it over the data*: `pty` as symbols and `cvy` as a line, one undo step). Analyze › Regression › Implicit fit…
  .
  **Rows of a model and two- and three-way ANOVA** (STATS_SPEC 2.6): `linModel` returns `vars`, `termList` and `spec`;
  `lmCell(M, codes)` (a cell's design row, memoised per model in `LMCELL`), `lmEstOk(M, L)` (estimable: each aliased
  column's entry what the kept ones make it), `lmEst(M, L)` (`{est, v, se}`, b in double-double; `lmContrast` is on it),
  `lmWaldL(M, Ls)` (rows tested together: Wald's F, `{F, df1, df2, p}`), `lmCombos(M, fixed)`, `lmEmmL(M, fixed)` (an
  estimated marginal mean's row: the mean of the cells with those levels, each alike), `lmCompare(pairs, k, df, kind,
  conf)` (anovaComp's methods on differences `{i, j, diff, se}` with their own errors; Tukey's q is √2·|d|/se). Kind
  `anovan` (`cats`, `xs`; `p.y`, `inter` "all" | "none", `ss`, `conf`, `comps` (`NWAY_COMPS`: not Games–Howell or
  Dunnett; `nwayComps`), `simple`; every column but the response a factor, effect coding; sections the analysis of
  variance, Effect size (partial η²), Means of each factor, Means of the cells of the first two, a factor's comparisons,
  Simple effects of each; the sheet the table with mean squares and partial η², and the plots' columns `ix`, `iy<l>`,
  `ie<l>` and `mx<i>`, `my<i>`, `me<i>`; `report.resp`), form `#aLy`, `#aNi`, `#aLs`, `#aNs`, `aC_<k>`; `anaRespWire(box,
  after)` the Response list both model dialogs share; `anaInterPlot` (the cells' means, a curve each level of the second
  factor, the Y axis titled Mean of the response) and `anaMainsPlot` (a graph each factor, in a figure), each one undo step;
  Analyze › Statistics › ANOVA › Two- and three-way ANOVA….
  **Repeated measures** (STATS_SPEC 2.7): `helmertInt(L)` (integer Helmert contrasts `{C, N}`, N their squared norms, so
  every sum of squares is exact and free of the basis), `kronC`, `onesC`, `detSym`; `rmAnova(Y, lv, grp)` (Y a row a subject,
  a column a cell, the first factor's levels outermost; `lv` one or two within factors; `grp` a between factor's level per
  subject): each within effect's contrasts of each subject's values in double-double, regressed on the between design
  (`lsqFit` with `yl`), its sums of squares by Wald's identity over the norms; `{n, c, g, lv, effs:[{k, d, ss, ssg, sse, df1,
  dfg, dfe, F, Fg, p, pg, gg, hf, lb, pgg, phf, plb, pggg, phfg, plbg, mau:{W, x2, df, p}}], between:{ssg, sse, dfg, dfe, Fg,
  pg}}`; Greenhouse–Geisser's ε from the residuals' covariance, Huynh–Feldt's as SPSS's, at most 1, the lower bound 1/d;
  Mauchly's W from its determinant. `RM_COMPS`, `rmData(ins, p, notes)` (wide: the columns ticked the cells, Group by the
  between factor; long: `p.y`, `p.subj`, `p.w1`, `p.w2`, `p.btw`, a subject's several values in a cell averaged, one missing
  a cell left out, one in two between levels refused). Kind `rm` (`cats`, `xs`; `p.form` "wide" | "long", `levels` the first
  factor's (two factors, wide), `f1`, `f2`, `comp`; sections Within subjects, Sphericity corrections, Mauchly's test, Between
  subjects, Effect size, Means of the cells, a factor's paired t (Bonferroni or Holm); the sheet the whole table and the
  profile plot's `ix`, `iy<k>`, `ie<k>`; `report.profile`), form `#aRf`, `#aRa`, `#aRn1`, `#aRn2`, `#aLy`, `#aRs`, `#aRw1`,
  `#aRw2`, `#aRb`, `#aRq` (the subject the text column with most levels, the within factor the next); the report's *Profile
  plot* (`anaInterPlot`); Analyze › Statistics › ANOVA › Repeated measures ANOVA…. `anaDlg` wires a kind's form on the
  dialog's own `.anadlg`, so no listener outlives its dialog.
  **Power and sample size** (STATS_SPEC 2.11): in STATS, `poisMix(m, g)` (Σ Pois(j; m)·g(j) from the mode out, stopping
  where the weights' geometric tail is under 1e-17 of the sum), `ncfTail`, `ncx2Tail` (`DIST.ncf`, `DIST.ncx2`: `cdf`, `sf`, each
  a mixture of positive terms, so both tails keep their relative digits), `nctSum`, `nctSf` (`DIST.nct.sf`: the upper tail
  as Guenther's sum of upper incomplete betas, positive for δ ≥ 0; `nctCdf` of t < 0 is it at −t, −δ). In ANA, `fmt` (moved
  into the block so the worker and `run.mjs` have it), `POW_TESTS` (t1, tp, t2, anova, p1, p2, v1, v2, chi2), `POW_MAX`,
  `POW_EXACT` (20 000), `POW_TWO`, `powAlt`, `powCheck(o)` (a refusal in words or null), `powSizes(o, n)` (`{n | n1, n2, N}` or
  null), `powMin`, `powSS`, `powNone` (no effect, or a one-sided alternative pointing away), `tPow`, `binomRegion(n, p0, a,
  alt)` (the exact test's rejection region by R's rule, by bisection), `powerAt(o, n)` (`{pw, ncp?}` with the sizes),
  `powSize(o, target)` (doubling and halving; the exact test every size in turn), `powCurve(o, nmax)` (200 sizes at most).
  Kind `power` (`typed`, `typedWhat` "the settings typed": `p.test`, `find` "pw" | "size", `sizes`, `powers`, `alpha`, `alt`,
  `d`, `sd`, `r`, `means`, `p0`, `p1`, `p2`, `v0`, `v1`, `v2`, `w`, `df`; sections Power or Size for a power, Effect size; the
  sheet the table and the curve's `cn` (X), `cp`; `report.power`), form `#aWt`, `#aWf`, `#aWn`, `#aWp`, `#aWa`, `#aAlt`,
  `#aWd`, `#aWsd`, `#aWm`, `#aWp0`, `#aWp1`, `#aWp2`, `#aWv0`, `#aWv1`, `#aWv2`, `#aWw`, `#aWdf`, `#aWr` (shown per test);
  the report's *Power curve* (`anaPowerPlot`); Analyze › Statistics › Power and sample size…. A typed kind's `typedWhat` is
  what the toast, the log, the copied report and the exported one say it read.
  **ROC curves** (STATS_SPEC 2.12): `rocCore(pos, neg)` (`{n1, n0, U, auc, a, b}`: U from midranks, `rankAvg`; each positive's
  and negative's deviation from the area as an exact multiple of a half over n₁n₀, `a`, `b`), `rocVar(n1, n0, a, b)` (DeLong's
  variance, or that of a difference given the deviations subtracted; null below two a group), `rocPoints(pos, neg)` (a point
  at every distinct score, descending, from (0, 0); Youden's best by TP·n₀ − FP·n₁ as integers, the highest cut-off where
  tied), `rocTest(pos, neg, {dir, conf})` (`{n1, n0, auc, se, ci, core, pts:[{c, tpr, fpr}], youden:{c, sens, spec, J}}`;
  `dir` "low" negates the scores and the cut-off back), `rocCompare(A, B)` (two cores on the same rows: `{diff, se, z, p}`).
  Kind `roc` (`cats`, `xs`; `p.grp` the column of groups, text or two numbers, `pos` the positive level as a string, `dir`,
  `conf`; the other columns ticked the scores; sections Area under the curve, Youden's index, Comparisons (DeLong) over the
  rows both scores have; the sheet those tables (Youden's keys `y…`, the comparisons' `c…`) and each curve's `fpr<k>` (X),
  `tpr<k>`, `thr<k>`, and the diagonal `dx`, `dy`), form `#aRg`, `#aRp`, `#aRdir`, `#aCf`; the report's *ROC curve*
  (`anaRocPlot`: the curves and the diagonal dashed, the Y axis Sensitivity); Analyze › Statistics › ROC curve….
  **Statistical charts** (PLOT2_SPEC 7.2; pure in the ANA block, before the categories' summaries): `ctrlConst(n)` (d₂ of
  the range of n normals by `gkInt` over `rangeSf`, d₃ over `rangePdf` from (w − d₂)², no cancellation, n = 2 closed, c₄ by `lgam`; A₂, D₃, D₄, A₃, B₃, B₄; memoised in `CTRLC`, n 2 to
  1000), `CTRL_RULES` (Western Electric's four, Nelson's eight), `ctrlRules(z, set, v)` (`[{i, rules}]`, a point marked with the
  rules whose pattern it completes, a gap breaking a run), `CTRL_CHARTS`, `ctrlChart(o)` (`{chart, x, n, sub | size, rules, mu,
  sigma, p0, c0}` → `{chart, k, labels, sizes, A {name, v, cl, ucl, lcl, z}, B, centre, sigma, consts, left, marks, marksB}` or
  `{fail}` in words: X̄–R (R̄/d₂), X̄–S (S̄/c₄; sizes that differ by the pooled S, each limit by its size), I–MR (MR̄/d₂ of 2), p, np,
  c, u (limits by each size, the lower at 0 at most)), `paretoOf(keys, vals)` (summed or counted, from the largest, ties first seen;
  `{rows [{key, v, pct, cum}], tot, left}`), `blandAltman(a, b, {mode diff|ratio|pct, conf})` (`{n, m, d, bias, sd, z, lo, hi, biasCI,
  loCI, hiCI}`: the limits bias ± z·SD, the intervals t·s/√n and t·s·√(3/n)), `metaAnalysis(y, v, {conf})` (`{fixed, random {est,
  se, lo, hi, z, p, w (%)}, Q, df, pQ, I2 (%), H, tau2}`, DerSimonian–Laird's τ² truncated at 0), `digammaFn`, `trigammaFn`,
  `gammaFit` (Newton on ln a − ψ(a)), `weibFit` (bisection on the shape's equation), `QQ_DISTS`, `QQ_POS` (R's ppoints, Blom,
  Filliben as SciPy's probplot, Weibull, Hazen), `qqPositions`, `qqData(vals, {dist, pos, conf, line})` (`{x, y, lo, hi, line {a, b},
  par, names, n}`: the band each order statistic's beta interval through the fitted quantile function; the line y = x or through the
  quartiles). Kinds (all `noMiss`, the forms `noGroup`; `anaByRow(q)` an input's values by row): `ctrl` (`cats`, `xs`; `p.chart`,
  `val`, `sub`, `size`, `ncol`, `rules`, `mu`, `sigma`, `p0`, `c0`; sections Centre and limits, Chart (σ̂, d₂, d₃, c₄), Points that
  break a rule; the sheet `i` (an X), `lab`, `v`, `cl`, `ucl`, `lcl`, `mark`, `rule` and the second chart's `v2`, `cl2`, `ucl2`,
  `lcl2`, `mark2`; `report.ctrl {two, vary, varyB, name, bname, val, n}`), `pareto` (`cats`, `xs`; `p.cat`, `val`; `lev` (an X, text),
  `n`, `pct`, `cum`), `bland` (`p.a`, `b`, `mode`, `conf`; `m` (an X), `d`, `lx` (an X, the means' unit) and the lines `lb`, `lu`,
  `ll` and their intervals' ends `lbl`, `lbh`, `lul`, `luh`, `lll`, `llh`), `meta` (`cats`, `xs`; `p.name`, `est`, `se` or `lo` and
  `hi` with `cconf` their level, `scale` linear|log, `conf`; `e` (an X), `pos` (each study's place down Y), `eminus`/`eplus` (X errors
  of `pos`, `anaWrite`'s `side`), `w`, `name`, `pe` (an X), `ppos`, `pminus`, `pplus`; `report.meta {k, log, names, pos, null}`), `qq`
  (`p.dist`, `pos`, `line`, `conf`; per column `qx<t>` (an X), `qy<t>`, `ql<t>`, `qlo<t>`, `qhi<t>`). Forms `ST_FORMS` (in
  `ANA_FORMS`): `stNum`, `stTxt`, `stVal`, `stFirst` (a list starts from a column ticked, `S.anaSel`, set by `anaDlg`), `stShow`,
  `stNumv`; `#aChK`, `#aChV`, `#aChS`, `#aChN`, `#aChZ`, `#aChR`, `#aChM`, `#aChG`, `#aChP`, `#aChC` (each shown for its charts);
  `#aPaC`, `#aPaV`; `#aBaA`, `#aBaB`, `#aBaM`; `#aMaN`, `#aMaE`, `#aMaK`, `#aMaS`, `#aMaL`, `#aMaH`, `#aMaC`, `#aMaG`; `#aQqD`,
  `#aQqP`, `#aQqL`. The report's actions, each one undo step from the result columns (`stCol`, `stGraph`, `stAxes`, `stFigure`: graphs
  made one by one put in a figure that takes their windows' room together, its first panel in hand): `ctrlPlot` (a figure of two
  panels sharing X where there are two charts; the limits red and dashed, steps where they vary; the points that break a rule ringed
  and labelled by their rules; the legends outside), `paretoPlot` (columns, the running share on a right axis 0 to 100 %),
  `blandPlot` (the lines, each interval shaded), `forestPlot` (the studies named down Y, `ax.y.cats`, no Y title, squares sized by
  weight, the pooled diamonds, a dashed line of no effect, X over every interval, a log axis for ratios), `qqKindPlot` (a graph a
  column, a figure past one). Names along Y (`ax.y.cats`, as X's) in `buildPlot`'s `yCatsAll`. Analyze › Statistics › Statistical
  charts; Help `stcharts`. `tools/ref/plot2_stats.py` → `fixtures/plot2-stats.json`; ref-test's `ctrlConst`, `ctrlChart.limits`,
  `.rules`, `paretoOf`, `blandAltman`, `metaAnalysis`, `qqData.quantiles`, `.fit`.
  `tools/ref/refs.py`'s `hf` and `desc_ref` are the exact reference
  (rationals), shared by the fixtures (`desc.json`) and the fuzzer (`quantileType`, `descStats@<key>`, which
  `run.mjs` reads as one field of the result).
- **Raw data** is never changed by analysis, and its arrays are replaced, never edited in
  place. It is edited in the worksheet like any spreadsheet (typed over, cleared, pasted and
  filled over, rows inserted and deleted), each change one undo entry and an entry in the
  raw-data record, unless the project **locks** it (`p.rawLock`, in `UNDO_KEYS`; `rawLocked()`,
  `setRawLock(on)`: the lock button `#wsLockBtn` above the grid and Data › Lock original data).
  Locked, empty cells can still be filled; typing over a recorded value opens `correctCell`,
  which asks for a reason and adds a `correct` step to the pipeline of every spectrum that uses
  the value; pasting over values offers new columns (`pasteAsNew`); Delete keeps values; rows
  cannot be inserted or deleted; a formula cannot replace recorded values. `rawFp()` is the SHA-256 of `rawText` of every raw column with data;
  `recordRaw(text)` appends to `p.raw.hist` whenever raw data changes (import, paste, a first
  value in a cell, a column deleted), and `rawVerified()` compares the data with the last
  recorded fingerprint. The raw-data CSV export writes exactly the hashed lines under `#`
  comments, so `grep -v '^#' file.csv | sha256sum` reproduces the fingerprint. It is hashed a
  stretch of rows at a time (`rawHashJob`, `rawHashRun(j, until)`, SHA-256 fed in pieces by
  `shaNew`/`shaUpdate`/`shaDigest`), with no text of the whole table. **A big table's check code
  waits** (more than `FP_SYNC`, 150 000 cells, `rawCells`): `recordRaw` writes its entry with `fp`
  empty and `fpq`, the id of a job for that state of the data (`fpLater(arrs, pid, replaces)`; a
  merged entry's old job dropped; the next entry's `prevq`, the record's own `fpq` while it is the
  latest); the jobs (`FPJ`) run in slices of 12 ms between whatever the page does (`fpTick`,
  `fpWork`, `fpDone`), and each result goes into the record of the project on the desk (a save of
  `raw`, no undo step, no log line), the undo steps and the other projects in the store
  (`fpApplyAll`, `fpResolve`: an entry that turned out to change nothing is dropped). An export
  works them out first (`fpSettle`: the CSVs and the report); a record still waiting when the
  project is opened or arrives is worked out again for the data as they are (`fpEnsure`, after
  3 s, in case another tab is at it). `rawVerified()` is null while it waits, and the History says
  *working it out…* (`fpOf`, `fpLab`). `fpNow(arrs)` is a check code known without hashing; the last six states' are kept (`FPM`,
  `fpKeep`), so an undo or redo back to one is not hashed again.
- **Sheets** (`p.sheets`, `[{id, name}]` in tab order, in `UNDO_KEYS`): the worksheet's sheets,
  as a workbook's. A column's sheet is `c.sheet`, a derived column's its source's, and a column
  naming none (or a sheet that has gone) is on the first; `sheetList(p)` (a project from before
  sheets has one, `SHEET0`, which nothing records until a second is made), `sheetOf(c)`,
  `curSheet()` (the one shown, `S.sheetAt[pid]`), `sheetName`, `sheetCols(sid)` (a sheet's
  non-derived columns in the table's order: every worksheet reader uses it, so letters
  (`colLetter`), rows (`nRows(sid)`), formulas' letters (`fxParse`, `fxShow`, which names a
  column read from another sheet `Sheet!L`), the nearest X (`xColFor`; a chosen `xcol` may be on
  another sheet), paste, fill, moving columns and Plot setup are a sheet's own); `colRef(c)` is
  `Sheet!L` with several sheets, for what names a column project-wide (`specName`'s fallback,
  the raw-data CSV, the report, the History's Original data box). `stampSheets(p)` writes every
  column's sheet before the sheets change (moving the first sheet would otherwise move the
  columns naming none). `showSheet(sid, {quiet})` (the selection, sort and find start afresh;
  `setSheet` is still the Original/Processed view), `newSheet` (an empty X and Y, as a new
  project), `renameSheet` (unique names), `moveSheet`, `deleteSheet` (its columns, the columns
  made from them and their error bars go, off every graph; confirmed when it holds values; a
  raw-data record entry; one sheet stays), `moveColsToSheet(ids, sid|"new")` (with their error
  bars; a column whose X would change keeps it as `xcol`; the order is part of the check code,
  so a record entry), `sheetMenuItems` (a tab's right-click), `sheetsMenuItems` (Data › Sheets),
  `renderWsTabs`/`wireWsTabs` (`#wsTabs`, `role=tablist`, the shown tab filled, arrows move, F2
  renames, a double click read from the press's `detail`, hidden in the Processed view).
  `remapRawRows(p, fn, sid)` maps only that sheet's rows; hidden rows are per sheet
  (`wsHide.by[sid]`, the older `wsHide.rows` the first sheet's; `wsHideSave` keeps other sheets'
  hidden columns). Imports: the dialog's `sheet` mode (Add them on a new sheet, the default
  beside data on the sheet shown, named after the file by `sheetNameFor`) beside `add` (the
  sheet shown), `replace` (one sheet again) and `new`; batch imports, dropped files and columns
  copied from another project go on a sheet of their own beside data, and into the sheet shown
  when it is empty. A sheet that holds only placeholders (a new sheet's empty X and Y: `blankCol`,
  no values, formula, name, unit, comment, steps or mask, on no graph, named by no column) gives
  them up to what comes in (`dropBlanks(list, sid, p)`, in `doImport`'s Add, `autoImport`,
  `doBatchImport` and `bringIn`), so they never sit between a file's columns. The Explorer has a row per workbook (`wb:<id>`)
  with a row per sheet inside it (`ws:<id>`; the older `ws` key is the first book's, `treeOf`).
  **Workbooks** (QUALITY_SPEC S.3, `ux/spec/BOOK_SPEC.md`; after `sheetName`): a project holds books, each holding its sheets,
  as Origin's and Excel's. `p.books` (`[{id, name}]` in order, in `UNDO_KEYS` and `UNDO_BYID`, merged book by book in
  `mergeProj` with the sheets; none: one book, `BOOK0` "Book 1"), each sheet naming its book (`s.book`, kept by `normalize`;
  one naming none, or a book gone, is in the first); `bookList(p)`, `bookOfSheet(s, p)`, `bookOf(sid)`, `bookSheets(bid)`,
  `bookName`, `newBookId`, `nextBookName`, `bookNameFor`. Sheet names stay unique in the project, so `Sheet2!B` needs no book.
  **v6** (`migrateBooks` in `migrate`, `DOC_V` 6, the upgrade saved once by `normalize`): the sheets of a project from before
  are grouped by the folder each was filed in, the top level's one book (`b1`, Book 1), each folder's one named after it
  (`bk_<folder id>`) and filed there; the tree's `ws:` entries go (a project whose sheets were all at the top keeps no list).
  **Rules in `save`** (one place, as `xFileRule`): `bookRule(p, patch)` gives a new sheet that names no book the book
  `bookTarget(p)` says (the book whose window holds the grid, unless the Project Explorer was the last place pressed,
  `S.xplTouch` set by `setupCtx`'s listener, and what is selected there is in another folder: then that folder's first book,
  or one made there; several new sheets of one save together), stamps every sheet with its book once there are several, and
  drops a book left with no sheet; `sheetNameRule(p, patch)` renames a sheet still called `Sheet n` that held only
  placeholders when a file's columns (`c.file`) come into it. `projCheck` adds: book ids and names once, every sheet's book
  there, every book a sheet. **Commands** (each one undo step and a log line): `newBook({folder, name, quiet})` (a book with
  an empty X and Y, filed in the folder given or the one selected; File and File › New workbook, a folder's *New workbook
  here*; the first made in a folder takes over the project's untouched first workbook, `blankFirstBook(p)`: alone, at the top,
  Book n with one sheet Sheet n of placeholders, renamed after the folder and filed there, FOLDER_BUGS 13), `renameBook`, `deleteBook` (its sheets through `deleteSheet` in one `undoGroup`; a project keeps one book),
  `moveSheetToBook(sid, bid|"new", {stay, quiet})` (after the sheets already there; a new book filed where the old one is),
  `sheetToFolder(sid, fid)` (into the folder's first book, or a book made there; a book's only sheet moves its book),
  `bookMoveItems(sid)` (*Move to workbook ›*: the tab's menu, the Explorer's, Data › Sheets), `folderBook(fid)`,
  `newSheetIn(fid)` (a folder's *New sheet here*), `importHere({folder|book})` (*Import files here…*: an empty sheet of that
  book, else a new one, then the picker), `booksExplicit(p)` (the list with every sheet naming its book, for a change), and
  for imports `bookNewIn(p, patch, name, fid)` and `bookForFolder(p, patch, fid)`: a drop on a folder (`autoImport`'s
  `o.folder`) goes on a sheet of its own in that folder's book, an Excel workbook (`importBook`) is a book of its own named
  after its file; an analysis's result sheet goes into its first input's book. Excel's export writes the books' sheets in
  order, each named `Book · Sheet` when there are several.
  **Workbook windows** (SHEET_SPEC 3.2 grown; before `sheetsMenuItems`): the first book's window is the worksheet window
  (`sheet`, titled by the book's name when there are several, else Worksheet); another's `wb-<book id>` (`WINS[id].book`, a
  document: `isDoc`, `docWinIds`, the taskbar; minimised, never closed, no ×; made beside the worksheet window, which gives up
  its right half). `bkWin(bid)`, `winBook(id)`, `isBookWin(id)`, `bookWins()` (the books with windows of their own),
  `wsWinOf(sid)` (its book's), `bookShown(bid)` (the sheet a book's window shows: the grid's when it is there, else the one it
  showed last, `S.bookAt[pid:bid]`, `bookAtSet`, else its first), `mainSheet()` (the first book's). As the graph windows share
  one live plot, the book windows share one live grid (the bar, `#ws`, the tabs, the foot), held by the one in front
  (`S.wsLive`, `wsLiveWin`; `syncWsLive` at the end of `applyWins` moves it to the book window with the highest z,
  `moveWsLive(to, {keepSheet})`: an edit entered first, each sheet's selection and scroll kept in `S.wsMem`, the window left a
  picture of `bookShown`). `wsReconcile` (first in `renderWs0`) moves the grid to the window of a sheet code has shown. The
  others show `.ws.wssnap` (`SW_SNAP`), drawn by `wsSnapHtml(sid, top, n)` (the grid's own `wsModel` and `wsRowHtml` with that
  sheet in place for the moment) in `renderSwSnap(id)` (`renderWin0`; the window's subtitle the sheet's name; drawn again only
  when `swSig(sid, top, n)` changes, the sheet's columns but their values as JSON, each array of values by identity, the graphs'
  lists and the worksheet's view of it: with forty workbooks a save redrew 39 pictures, 300 ms; S.6), the wheel
  scrolling it (`S.swTop`), a press bringing it forward with the cell pressed selected (`wireSwSnap`). `syncSheetWins` (in
  `renderAll`) makes, names and removes them (a book gone, a project left; the grid back first) and offers, once a project,
  the sheets this browser had in windows of their own (`LAYOUT.swin`, read once: `swinOffer`, a toast with *Make them
  workbooks*). `showSheet(sid)` brings its book's window forward with the grid; `sheetForward` the shown sheet's book's.
  `renderWsTabs` lists `bookSheets(bookOf(curSheet()))`; a tab dragged (pointer events from `wireWsTabs`, a ghost `.gghost`,
  `wsDropBook(x, y, from)`: another book's window or taskbar button, outlined `.dropin`) is `moveSheetToBook`, and its click
  then ignored (`S.tabDragged`). `wsDropSheet(x, y)`: a column's letter dragged onto another book's window or its taskbar
  button goes to the sheet it shows (`moveColsToSheet(ids, sid, {undo})`, the toast with Undo). `moveSheet` moves a tab within
  its book; `sheetsMenuItems` lists the sheets under their books, with New workbook and Move to workbook.
- **Matrices** (SHEET_SPEC 3.6): the pure `==MAT:START/END==` block (after ANA; loaded by `tools/ref/run.mjs`, the
  bench and the compute worker): a matrix is `{nx, ny, x, y, z}`, `z` row major (`z[r*nx + c]`, a row a Y), null for
  missing, `x`/`y` each `{a, b}` (from a to b as NumPy's linspace: k·step + a, the last b exactly) or `{v}`; `MAT_MAX`
  (16 800 000 cells), `MAT_SIDE` (20 000); `matAxis`, `matXY`, `matAxisOf` (`{a, b}` only when linspace gives every value
  back exactly), `matRev`, `matNew({nx, ny, x, y, v | fn(x, y, i, j)})`, `matT`, `matFlip(m, "lr"|"ud", withXY)` (with
  the coordinates each value keeps its X and Y), `matTurn(m, k)` (NumPy's rot90 on the grid as listed; the rows take the
  X values and the columns the Y values, in order), `matCrop(m, {x0, x1, y0, y1})`, `matPos(A, u)`, `matResample(m, nx,
  ny)` (bilinear over the same ends, as SciPy's RegularGridInterpolator; a missing cell with a weight above zero makes
  the value missing), `matArith(A, B|number, op)` (÷ 0 missing), `matFromCols(cols, "auto"|"xy"|"none")` (`xy` in the
  result when the first row and column were X and Y), `matToCols(m, "xyz"|"block")`, `matGrey(rgba, w, h, ch)` (PIL's
  grey, `(19595 R + 38470 G + 7471 B + 32768) >> 16`, or a channel; Y from h at the top row), `matRange`, `matText` (a
  line a row, as the original data's CSV). `{fail}` in words. The page (before the worksheet windows): `p.mats`
  (`[{id, name, sheets: [{id, name, nx, ny, x, y, z, xname, xunit, yname, yunit, zname, zunit, fx?: {src, refs, err?},
  raw?: {fp, hist}, meta?: {field: text} (a file's header, qudi's)}]}]`, in `UNDO_KEYS` and `UNDO_BYID`), `matOf(id)` the one reader, `matPut(sid, fn, {undo, log, rec,
  post})` the one writer (the dependants worked out again, `matRecalc`; a sheet without a formula given a record entry,
  `matRecord`), `matBooks`, `matAll`, `matBookOf`, `matName`, `matNameWhy` (a formula's name, none twice, no `__`),
  `matClean` (in `migrate`; `MATZ_OK` the values already checked), `cloneMats` (the values shared: `cloneProj`, a
  patch of matrices alone included, `snapshot`, `undoAfter`, `applySnapshot` through `cloneKey`), `matsEq`/`matsEq1`
  (the values compared as arrays: `undoMergeKey`, `mergeById(…, eq, cp)`, `mergeProj`, which also puts two tabs'
  books together book by book). The check code of a sheet of original data: `matFp` (at once up to `MAT_FP_SYNC`,
  250 000 cells, else `matFpLater`, a row at a time in 12 ms slices, one matrix at a time (`matFpNext`), `MATFP` the states waiting, each but the last as the cells that
  differ from the next, each state's entry (`fpw`) filled when
  known, the record's own while the values are still the sheet's; `matFpEnsure` after a reload). Formulas:
  `matCompile` (compileExpr with the cell's `y` read as `y__`, as the grammar keeps y for a result), `matFxParse(src,
  self)` (`refs`: `y`, `i`, `j`, `m:<sheet id>`, `k:<constant id>`; another matrix of the same size, no circle,
  `matReads`), `matFxEval` (`{z}` or `{err}` in words), `matRecalc`. Commands: `matNewDlg`, `matFromColsDlg` (the
  worksheet's selection or the sheet's columns with values), `matFromPicture`/`matPicture(file)`, `matTransform(sid,
  verb, fn, detail)` (in place; a computed sheet keeps its values, the formula dropped), `matTranspose`, `matFlipIt`,
  `matTurnIt`, `matCropDlg`, `matResampleDlg`, `matSetValuesDlg`, `matKeepValues`, `matDimsDlg`, `matRenamed` (the
  formulas reading a renamed matrix say its new name), `matArithDlg` (a new sheet with a formula, so it follows),
  `matToSheet(sid, "xyz"|"block")`, `matAddSheet`, `matDeleteSheet`, `matRenameBook`, `matRenameSheet`, `matDeleteBook`,
  `plotMatrix(sid, kind)` (a graph with no columns and `plot.mat`, `layout` heat; `plotBase` leaves `mat` out; `plotCols`
  never plots into one, `toggleColVis` makes a new graph instead). The window (`mx-<book id>`, `WINS[id].mx`, a document:
  `isDoc`, `docWinIds`, the taskbar, `matWinIds`; minimised, never closed): `syncMatWins` (in `renderAll`),
  `renderMatWin`, `mxSt(bid)` (per project and book: the sheet shown, the active cell `r`, `c`, the range's other corner
  `er`, `ec`, an edit), `mxDraw` (only the rows and columns in view, a whole one at a time, in `.mxview`, sticky at the
  scroller's corner over the spacer `.mxsp`; `MX_CW`, `MX_RH`, `MX_SW`), `mxBar`, `mxFoot`, `mxReveal`, `mxMove`,
  `mxEdBegin`/`mxEdPlace`/`mxEdEnd` (a box over the cell; what is not a number stays marked), `mxWrite` (cells into a
  sheet of original data, one undo step, one record entry), `mxPaste`, `mxSelText`, `wireMx` (the keys of a sheet,
  Shift and Ctrl with them, Delete, Ctrl+A/C/V, a drag, headers selecting rows and columns, tabs with a double click to
  rename and a right-click menu), `matMenuItems(sid)` (the cells' and tabs' right-click: Transpose, Crop, Rename and the like),
  **Fiji's menus** (FIJI_SPEC F.1, FRAME_SPEC U.1): the window has none; while a scan is the front document the one menu bar shows
  `MB_SCAN`, built by `mxMenuItems(id, k)` each in Fiji's order and names (`image`: Adjust (Brightness/Contrast… `mxBcOpen`, Threshold…
  `mxThOpen`, Size…, Canvas size…), Properties… (`matDimsDlg`), Color (`mxChanItems`), Stacks, Crop…, Duplicate…, Rename…, Transform, Zoom
  (`mxMagItems`' levels), Lookup tables (`mxLutItems`), then under *Kurve* Plot as graph (`plotMatrix`), Axes and colour bar
  (`mxAxItems`), Show results; `process` `ijProcItems`; `analyze` (the bar's key `mxanalyze`); `plugins`; `confocal`: Objective test…, Fit spots…, Detect spots…, Measure with
  errors…, Profile with errors…, Scan shift…; `file` and `edit` the scan's part of those two); the window holds no tools and no buttons (FRAME_SPEC U.2): its bar `.mxbar`
  is the cell's address and value, in the Cells view only, and Image and Cells stand beside its sheets' tabs (`.mxtabw`). **The scan's tools
  and panels in the frame**: `#mxTools` (`[data-mxt]`), `#mxFit`, `[data-mxpn="mxbc|mxth|mxroi|mxob"]`, `[data-mxplot]` in the toolbar
  (`syncScanTools`, `wireScanTools`, for `scanWin()`'s scan); its five panels are dock windows (`w-mxob`, `w-mxrd`, `w-mxbc`, `w-mxroi`, `w-mxth`,
  `WINS[k].pane`, `MX_PANES`): each scan's own elements (`mxPan(id, k)`), moved by `mxHouse()` (from `applyWins`) into the dock while their
  scan is in front, or a graph is and it was the last (`mxPaneScan`), and back into the scan's window (`.mxside`) where the dock would lie over the
  image (`dockFits()` false); `mxPaneUp(id, k)` brings the one asked for forward, one that opens of itself goes behind the one in use,
  `mxPaneClose(k)` (the tab's ×) switches it off for its scan. A test looks for a panel in the page (`.mxob:visible`), not in the scan's window. On a phone a tool chosen brings the image into view; `mxSelectAll`, `mxSelectNone` (`mxSelDrawn`); the
  magnification in the title (`.mxmagt`, the fit's while fitted, written by `mxImgBar`); Fiji's keys with Shift on the image (`Shift+A`
  Select none, `Shift+T` Threshold, `Shift+X` Crop, `Shift+P` Properties; C, M, K, T, H kept; the Reader's keep is t alone),
  **the image view** (IMAGE_SPEC I.2; `mxSt`'s `view` "img"|"cells", decided at the first drawing: an image unless the sheet
  holds nothing; `mag` (CSS px a cell along X), `cx`, `cy` (the image's point at the box's middle, in cells, row 0 the top),
  `imk`, `isel` (a cell selected on the image); `.mxview-sw` `[data-mxv]`, Image › Zoom, `.mxinfo` with `.mxdim` and
  `.mxread`, `.mximg` with its canvas; `.mxwin.mximgv` hides the cell's address and value): in MAT `IJ_ZOOM`, `ijZoomUp`,
  `ijZoomDown` (ImageCanvas's levels) and `ij8(v, min, max)` (create8BitImage's index); `mxAspect(s)` (a cell's height to its
  width: the steps when X and Y share a unit, else 1), `mxDisp(s)` (grays over the range as floats), `mxLut`, `mxImage(s, d)` (a
  canvas of nx × ny, X rising to the right, the top row the largest Y, an empty cell clear; `MXIMG` per values), `mxFit` (the
  whole image, a whole number of device pixels a cell from two up), `mxClamp` (centred while smaller than the box, else
  covering it), `mxCellRect(g, r, c)`, `mxImgAt(g, px, py)`, `mxImgDraw` (no smoothing; the selection in ImageJ's yellow; the
  box's `_g` `{tx, ty, mx, my, W, H, fx, fy, nx, ny, dpr}`), `mxMagText`, `mxDimText` (ImageJ's size line), `mxImgBar`, `mxRead`
  (the cell under the pointer, `box._pt`), `mxZoomTo(id, m, px, py)` (about a point), `mxZoomStep`, `mxZoomFit`, `mxImgReveal`,
  `mxSetView`, `mxMagItems`, `mxFocusEl` (matOpen and `winTakeFocus`), `wireMxImg` (the wheel a level a notch about the pointer,
  Ctrl+wheel and two fingers continuous, a drag pans, Shift selects, a click a cell, a double click fits; + − 0, the arrows with
  Y up, F2, Esc, Ctrl+C; its right-click menu; a ResizeObserver keeping the magnification); **the display** (I.3: in MAT `IJ_LUTS`,
  `IJ_FIRE`, `IJ_ICE`, `ijHSB`, `ijLut(key)` (LutLoader's tables and HiLo, 768 bytes), `ijLutInv`, `ijHist(z)` (FloatStatistics' 256
  bins of the floats: `{n, min, max, binSize, counts}`), `ijAutoStep`, `ijAuto(H, a)`, `ijEnhance(H, sat)`, `ijBCRange`, `ijBCPlaces`,
  `ijBCSet(k, v, dmin, dmax, min, max, sr)`; the tables as colour maps `ij:<table>` in `CMAPS` and `CMAP_LIST`, a name led by `~` the
  map reversed (`cmapStops`, `cmapOk`, `cmapCss` a strip; menus' items take `grad`); a sheet's `disp` {lut, inv, lo, hi} (`dispClean`, in
  `matClean`; `ijHistOf` per values; `matDispOf(s)` with `S.dispPv` a slider's preview; `matDispSet(sid, d, {burst, log})`; `dispText`,
  `lutName`, `mxDispRedraw`, `mxLut(k, inv)` 256 entries; `mxDispLine` the info line's `.mxdsp`); Image › Lookup tables (`mxLutItems`)
  and Image › Adjust › Brightness/Contrast…; `.mxiw` holding `.mximg` and the panel `.mxbc` (`st.bc`; `mxBcDraw`, `mxBcWire`,
  `mxBcToggle`, `mxBcOpen`, `mxBcAct(id, "auto"|"reset"|"set"|"enh", sid)` with `S.ijAuto` per sheet and `S.ijSat`; `#bsLo`, `#bsHi`,
  `#bsAll`, `#beSat`); `plotCfg` gives a matrix's graph its display (`cmap`, `matRng`) when the graph sets no `cmap`;
  `matTiff`'s `min`/`max`); **selections** (I.4: `MX_TOOLS` and `st.tool` (`.mxtools` `[data-mxt]`, the box's `data-tool`), `st.roi`
  (`{kind:"rect"|"oval"}` over the cell selection, `{kind:"poly", pts}`, `{kind:"line", x0, y0, x1, y1}`, `{kind:"point", pts}` in X and
  Y), `st.draft` (a polygon being drawn, `mxPolyEnd`), `st.roiId` (the manager's selection shown), `st.roiAll`, `st.ov` (results on the
  image), `st.rm` (the manager open); `mxD2S`/`mxS2D` (X and Y on the box through the cells' extent, `g.e`), `mxRoiNow`, `mxShape`,
  `mxHandlesDraw`, `mxHandles` (a rectangle's `nw`…`w`, a polygon's `v<i>`, a line's `a`, `b`), `mxOnRoi`, `mxOverlay` (in cyan: `ijx`
  crosses, `spt` ellipses, `ijp` lines, `ijm` regions, the manager's numbered), `mxRoiShift`, `mxRoiKeep`, `mxRoiShow`, `roiWord`,
  `mxRoiAdd` (T), `mxMeasure` (M: kept and measured, one undo step), `mxRoisMeasure(id, rois)`, `mxProfile` (K); the manager
  `.mxroi` in `.mxside` beside `.mxbc` (`mxRoiDraw`, `mxRoiWire`: `[data-roi]` rows, `[data-rma]` add, upd, del, meas, prof, clr,
  `[data-rmall]`, `#rnN`), `matRoisSet(bid, rois, undo, log)`, a book's `rois` `[{id, name, kind, x0, x1, y0, y1, pts}]` (`matClean`);
  `anaMakeTyped(kind, kp, {id, pre, undo, log, show})` an analysis of a typed kind without its dialog (`pre(q)` a change made with it);
  in ANA `IJ_ROI_KINDS`, `ijRoiReg`, `ANA_KINDS.ijrois` (`p.mat`, `book`, `rois`, `single`; keys `nm`, `kind` text, the Measure columns,
  `len`, `ang`; `report.ijr`) and its form `ANA_FORMS.ijrois` (`#aRm`, `#aRs`); `ijmStart` takes an oval or a polygon, `ijpStart` a line);
  **Process** (I.5: in MAT ImageJ 1.54f's Process menu on its 32-bit image, in Java's float arithmetic step by step: `ijF3(v, W, H,
  "smooth"|"sharpen"|"edges")` (FloatProcessor.filter3x3, the edges repeated, a width of 1 left as it is), `ijGaussKernel`,
  `ijConvLine`, `ijDownK`, `ijUpK`, `ijDownLine`, `ijUpLine`, `ijBlur1`, `ijGauss(v, W, H, sx, sy, acc)` (GaussianBlur: X then Y, past σ
  8.5 the line shrunk by ⌊σ/4⌋), `ijLineRadii`, `ijRank(v, W, H, radius, "mean"|"median"|"min"|"max"|"var")` (RankFilters: the circle,
  the double sums full at a row's start and after a NaN, the NaN-aware median from the cell's own value), `ijUnsharp`, `IJ_MATH` and
  `ijMathOp(v, op, c, lo, hi)` (FloatProcessor.process, ImageMath's reciprocal and NaN Background); BackgroundSubtracter's
  `ijBackground(v, W, H, {radius, light, create, parab, smooth})` (`ijJint` Java's (int), `ijBgFilter3` its 3 × 3 max and mean, `ijBall`,
  `ijShrink`, `ijRollBall`, `ijInterpArr`, `ijEnlarge`, `ijRollingBg`; `ijSlideParabola` (one guard: where no slope is below
  Float.MAX_VALUE it steps on, where ImageJ loops for ever), `ijCorners`, `ijFilter1D`, `ijParaboloid`) and `ijBgWhy` (a radius above 0,
  the paraboloid refused with empty cells, a ball too large for the image shrunk or to work out); beyond ImageJ `ijGaussSkip` (the
  Gaussian of the values over the Gaussian of the mask) and `ijRankSkip` (Mean and Variance over the cells with a value), a cell empty
  before kept empty; `IJ_PROCS`, `ijProcess(M, {op, sigma, sy, radius, weight, mop, value, lo, hi, skip})` → `{z, notes}` in the matrix's
  order (non-finite and Minimum's or Maximum's ±3.4e38 empty) or `{fail}`; in ANA `IJ_PROC_CMD`, `IJ_MATH_CMD`, `IJ_PROC_SN`, `IJ_RANK`,
  `ijProcLabel(p)`, `ANA_KINDS.ijproc` (`typed`, `mat`, `opensMat`, `baseOf` (an analysis named by its operation, read by `anaDlg` and
  `anaMakeTyped`), `titleOf` (the dialog's title); `p.mat`, `op`, `sigma`, `scaled` (σ in X and Y's unit, over ImageJ's pixel size),
  `weight`, `radius`, `mop`, `value`, `lo`, `hi`, `skip`, `light`, `create`, `parab`, `smooth`; the sheet a line of what was done; the method ImageJ's command; its matrix
  `sname` `<source>_<op>`, Z renamed where the operation changes it (Gradient of, Variance of, ln, a unit squared), and the source's
  lookup table, `disp`), which `anaWriteMat` takes (a new sheet `m.sname` and `m.disp`; worked out again it keeps the sheet's own);
  the matrix an analysis reads carries `disp`. The page: `ANA_FORMS.ijproc` (`#aIPm` (never a matrix made from the analysis edited:
  `matFromAna(sid, aid)`, `S.anaEdit` set by `anaDlg`), `#aIPo`, `#aIPs` with `#aIPu` (ticking it turns the σ typed into the other unit),
  `#aIPw`, `#aIPr`, `#aIPb` with `#aIPlt`, `#aIPpb`, `#aIPsm`, `#aIPcr` (Subtract background's), `#aIPk`, `#aIPq`, `#aIPv`, `#aIPl`/`#aIPh`, rows shown by `data-ipr`, `#aIPmsg` the cells σ comes to or the
  circle's), `ijProcItems(sid)` (in Fiji's order: Smooth, Sharpen, Find edges, Find maxima…, Enhance contrast…, Binary, Math (with Macro…, Set values, and Keep the values only), FFT, Filters (Gaussian blur first, Unsharp mask among them), Image calculator… (`matArithDlg`), Subtract background…; the window's Process menu `[data-mxproc]`, Process, Process),
  `ijProcRun(sid, kp)` (what needs no setting, through `anaMakeTyped`), `ijProcDlg(sid, op, mop)`, `ijProcOpen(aid, say)` (its window
  brought forward; a kind with `opensMat` opens its matrix after `anaDlg`, and `anaDone` after the worker when `S.anaOpen` names it);
  `mxFoot` says *Results of …* for an analysis's matrix); **Threshold** (I.6: in MAT `IJ_TH_METHODS` (Default, Huang, Intermodes, IsoData,
  Li, MaxEntropy, Mean, MinError, Minimum, Moments, Otsu, Percentile, RenyiEntropy, Shanbhag, Triangle, Yen), `IJTH` (AutoThresholder's
  methods as written, Java's int arithmetic where it has it: IsoData's sums and integer division, MinError's i·count and i·i·count,
  wrapping by `Math.imul`), `ijThBimodal`, `ijThNorm`, `ijIJIsoData`, `ijAutoThreshold(hist, method)` (bilevel first, −1 as 0) and
  `ijThreshold(M, {method, dark, skip})` (setAutoThreshold of a 32-bit image: `ij8` over the values' least and greatest, an empty cell
  in bin 0 unless `skip`, scaleAndSetThreshold's ±1e30 ends; `{t, lower, upper, min, max, hist, empty, n, inside}`); the sheet's
  `thr` {method or "manual", dark, skip, lo, hi} (`thrClean` in `matClean`, `matThrOf`, `matThrBy(s, method, dark, skip)`,
  `matThrSet(sid, t, {burst, log})` one undo step, `thrText`, `ijOfSheet(s)`), drawn in red over the image (`mxThrImage`, `MXTHR`,
  `st.thShow`); the panel `.mxth` in `.mxside` (Image › Adjust › Threshold…, Shift+T, `st.th`, `mxThToggle` (opening it thresholds by Default, as
  ImageJ's window), `mxThOpen(sid)`, `mxThDraw`, `mxThWire`: `[data-thm]` the method or By hand, `[data-thd]` dark, `[data-thk]` the
  empty cells left out, `[data-thl]`/`[data-thh]` a range typed, `.thn` the count and level, `[data-ths]` Show in red, `[data-tha]` auto,
  reset, mask, nan); Process's `mask` op (Convert to mask: 255 in the range, 0 elsewhere; `#aIPtm`, `#aIPdk`, `#aIPsk`, a range by
  hand in `#aIPl`/`#aIPh`; Process › Binary › Convert to mask…), Matrix › Threshold, Image › Adjust › Threshold…); **Analyze
  Particles** (I.6: in MAT `ijWand` (Wand.autoOutline, threshold and legacy mode, 8-connected, the thresholds as floats), `ijPolyMask`
  (PolygonFiller of a traced outline), `ijFloodMask` (FloodFiller.particleAnalyzerFill: the particle's own cells, its holes out),
  `ijTracedPerim`, `ijEllipseFit` (EllipseFitter), `ijHull` (FloatPolygon.getConvexHull), `ijFeret` (Roi.getFeretValues), `ijHullArea`,
  `ijParticles(M, {lo, hi, min, max (cells), cmin, cmax, exclude, holes})` (ParticleAnalyzer's scan row by row from the top of ImageJ's
  image, each particle filled with −Float.MAX_VALUE so it is not found again, with its holes when they are included; the size filter
  and Solidity count the cells with a value, as FloatStatistics' pixelCount; the statistics by `ijMeasure` over the region kind `mask`;
  Major and Minor 0 when the cells are not square to 1 %, as ImageJ's; `{rows [{n, cells, area, mean, sd, mode, min, max, x, y, xm,
  ym, perim, bx, by, w, h, major, minor, angle, circ, feret, feretx, ferety (ImageJ's pixels), feretangle, minferet, ar, round,
  solidity, intden, raw, median, skew, kurt, poly, px, py}], label (each cell's particle number), total, fraction}`); in ANA
  `IJ_PA_COLS`, `ANA_KINDS.ijparticles` (`typed`; `p.mat`, the threshold `method` (or "manual" with `lo`, `hi`), `dark`, `skip`, `min`,
  `max`, `units` (sizes in X and Y's unit squared), `cmin`, `cmax`, `exclude`, `holes`, `out` "none"|"mask"|"count"; a row a particle
  under ImageJ's names, the section *Summary* (`cnt`, `tot`, `avg`, `pct`, `mmean`), the method ImageJ's Set Measurements and Analyze
  Particles; `report.ijpa {mat, polys, labels}` the outlines; `mat` the particles (255) or their numbers); the page's
  `ANA_FORMS.ijparticles` (`#aPAm`, `#aPAt`, `#aPAd`, `#aPAk`, `#aPAl`/`#aPAh` by hand (`data-par`), `#aPAs0`/`#aPAs1` with `#aPAu`,
  `#aPAc0`/`#aPAc1`, `#aPAe`, `#aPAo`, `#aPAx`, `#aPAmsg` the count as set, past 250 000 cells when worked out), `ijpaStart(sid)` (the
  sheet's threshold, else Default with a dark background), the outlines and numbers drawn by `mxOverlay` in cyan, the report's
  *Show the outlines*, *Histogram of the areas*, *Open the matrix*; the Threshold panel's *Particles…* (`[data-tha="pa"]`), Matrix ›
  Analyze particles…, Analyze › Analyze particles…);
  **Scale bar, channels, histogram** (I.7: in MAT `ijJavaInt`, `ijD2s(x, d)` (IJ.d2s: DecimalFormat half even on the double's
  exact value, a tie found from the digits past it; negative d scientific), `ijD2sSig(x, sig, max)`, `ijD2sHist` (HistogramPlot's),
  `ijRound125` (ScaleBar.Utils.round, its power of ten by `+("1e"+k)`: `Math.pow(10, -4)` is not 10⁻⁴ here), `ijDigitsStr`, `ijDigits`,
  `ijScaleBar(o)` (computeDefaultBarWidth and setElementsPositions: `{W, H, pw, ph, unit, vunit, mag, width, wdig, height, hdig, thick,
  font, loc "lr"|"ur"|"ll"|"ul"|"sel" with sel, horiz, vert, hide, bg, tw(text)}` → `{hw, hd, vh, vd, hLabel, vLabel, hPx, vPx, hBar,
  hText, vBar, vText, hBg, vBg, outer, inner, auto}`, rectangles in the image's pixels), `ijComposite(chs, n, mode)` (CompositeImage's
  COMPOSITE: each channel `{z, lo, hi, lut, on}` through `ij8` and its table, sum clamped at 255, max or min; Int32Array 0xRRGGBB). The
  page: a sheet's `sbar` (`sbarClean` in `matClean`: `{w, wd, vh, vd, thick, font, loc, color, bg, bold, hide, serif, horiz, vert, sx,
  sy}`, `SB_COLORS` ImageJ's nine, `SB_LOCS`), `sbarGeom(s, sb, mag)` (the image as a pixel a cell's width, rows by `mxAspect`; a unit of
  none "pixels" for cells one apart, else X's name), `sbarDraw(ctx, s, sb, k, ox, oy)` (in `mxImgDraw` and `mxPicture`), `matSbarSet`
  (one undo step), `sbarDlg(sid)` (`#sbW`, `#sbT`, `#sbF`, `#sbC`, `#sbB`, `#sbL`, `#sbBo`, `#sbH`, `#sbS`, `#sbHz`, `#sbV`, `#sbVh`;
  the width ImageJ's default at the window's magnification, its digits as typed); a book's `comp` (`compClean`: `{on, mode
  "sum"|"max"|"min", off}`), `mxChans(b, s)` (the book's sheets of s's size), `mxCompOn`, `mxCompImage(b, s)` (`MXCOMP`; a cell empty in
  every channel on clear), `matCompSet`, `matCompColours` (`IJ_CHAN`: red, green, blue, grays, cyan, magenta, yellow; one undo step),
  `mxChanItems(sid)` (Image › Color, Data › Matrix › Channels), `mxDispLine` and `mxRead` (each
  channel's value) in a composite, the PNG the composite alone; `ijHistDlg(sid)` (H on the image, its right-click, the window's Analyze ›
  Histogram, Analyze › Histogram…, Analyze › Histogram: `ijMeasure` over `ijmStart`'s region in single precision, `.ijhistd` with `#ijhLog`,
  `[data-ijh]` list, copy, plot (an `ijmeasure` analysis and `ijmHist`)); Analyze › Scale bar…. `tools/ref/ij_scalebar.py` →
  `fixtures/ij-scalebar.json` (1620 numbers, 92 of the histogram's, 89 roundings, 680 bars, 12 composites; ref-test's
  `ijScaleBar.numbers`, `.bars`, `ijComposite.colours`, exact);
  **Axes and reading a scan** (I.8, the user's request of 08.12; after `mxImgDraw`): in MAT `matClimb(m, r, c, {k})` (from a cell to its
  brightest neighbour of eight while one is brighter; with k a cell's height the mean of the (2k + 1)² cells about it that hold a
  value, k = 1 the Reader's; `{r, c, steps, v, h}`) and `matCut(m, "row"|"col", k)` (a row or column as a profile, positions rising,
  `{u, v, t}`). The image view's **port** (`g.port`, the box less the axes' room; `g.f` the part of the image in view; `mxGeo(st, s,
  port, dpr, im)`; `mxImgDraw` measures the margins from the numbers in view, `mxMargins`, up to three times, refits only a view that
  was at its fit, `st.fitM`, clips the image to the port; `mxImgAt` is null outside it, a press there pans; `mxZoomTo`, `mxZoomFit`
  (`st.mag=null`, the drawing fits), `mxImgReveal` through it). `mxAxPref`/`mxAxSet(k, on)` (`kurve.mxaxes` `{ax, bar, grid}`, per
  browser; the axes and the colour bar on unless switched off, the grid when asked: the user's report of 17.12), `mxAxItems(id)` (the window's Image menu, the image's right-click and Data › Matrix's *Axes, colour bar and
  grid*), `mxAxCtx(box, ctx, s, comp)` (the box's font and tokens; `halo` the accent's opposite), `mxLabT`/`mxLabW`/`mxLabDraw`
  (tickLabel's numbers on the canvas, m×10ⁿ raised), `mxTk`, `mxAxTicks(g)`, `mxAxTitle(s, "x"|"y"|"z")` (the matrix's names and
  units, a qudi scan's *x position*, *y position* or *z position*), `mxAxesDraw` (a frame round `g.f`, ticks out, numbers, titles; the
  colour bar `mxLutStrip(lut, inv)` over `mxDisp`'s range, none in a composite), `mxGridDraw`, `mxAxSay` (what the axes show, in the
  image's `aria-label`). **The tools**: `MX_TOOLS` grows `reader` and `cross` (the radiogroup *Tool*); `st.rd` (the Reader's cell),
  `st.rdh` (the cell hovered), `st.xh` (`{x, y, mode}`, `mxXh(st, s, g)`: started on the cell at the middle of the view, kept within
  the scan), `st.rdHint`; `mxStepCell(g, s, r, c, dx, dy)` (a cell moved on the screen), `mxRdMarks` (the ring, the guides to the axes,
  the lines; the accent over `A.halo`), `mxRdTags` (their positions as tags just inside the image's edges), `mxRdReveal`, `mxXhReveal`,
  `mxXhHit` (6 px), `mxXhAt` (on a cell's centre), the panel `.mxrd` in `.mxside` (shown while either tool is chosen; `mxRdDraw(id)`,
  `mxRdCtx(id)`), `matKeepPoint(sid, x, y, after)` (a point among the book's selections, Point n, one undo step). Shared with the map
  graph's card: `scanReadSig`, `SR_MODES`, `scanReadHtml(o)` (`.srr`, `.srfind`, `.srxy`, `.srprof`; `data-srk` step, `data-srf` find,
  `data-srgo`, `data-sra` top/keep/copy, `data-srm` mode, `data-srl` a line's position, `data-srp` a profile, `data-srx` done; values
  `data-srv` n, x, y, z<k>, cz, cn, ph, pv, hint), `scanReadVals(root, o)`, `cutSvg(cut, at, o)` (a small graph at its panel's width: `o.w`, `xt`, `yn`, `yu`; ticks, numbers and titles,
  `g[data-axis="x|y"]`, `text[data-axt]`, `path[data-prof]`, `data-x0/x1/u0/u1/w`), `scanReadDrag(e, ctx)` (a press or a drag along a profile moves the other
  line), `axTitled(svg, xt, yt)` (axis titles on an objective test chart), `svgSup(str)`, `scanReadFind`, `scanReadLine`,
  `scanReadTop` (`matClimb` with k = 1), `scanReadKeep`, `scanReadText`, `scanReadEvent(e, o, root)`; o is `{s, chans, tool, pre, cell,
  setCell, step, xh, setXh, stepXh, keep, hint, hintNow, done}`; `scanLinePlot(o, which)` (27.12: *Plot it* beside each profile, `[data-srplot="h|v"]`, K every line shown: a sheet and a graph a line, with the shot noise `noiseStart` allows; a copy, one undo step), `panelChartMenu(e, plot, copy)` a right-click on a panel's small graph (`.srspark`, `.obchart`). Keys on the image with either tool: the arrows (a cell, Shift ten), Esc
  (the Rectangle), T (Keep it); a double click does not fit. **The map graph**: `rdCell`, `rdMatCtx`, `rdMatStep`, `rdMatIntoView`;
  `S.rdr {key, mat, r, c}`, `S.rdHover {mat, r, c}`, `S.rdMatHint`; `drawReaders`, `xhState`, `rdUnits` (the matrix's), `renderRdCard`
  (`card.dataset.mat`), `wireRdCard`, `rdText`, the plot's hover and click and `graphKey`'s arrows know `g.mat`. `renderTop`'s graph
  tools ask `graphDrawable()` (a matrix's graph too).
  **Process › FFT** (FIJI_SPEC F.2; the user's request of 17.12, *I cannot find FFT*): in MAT ImageJ 1.54f's `FHT` in Java's float
  arithmetic (`IJFHT`, `ijFhtTables`, `ijDfht3`, `ijTransposeR`, `ijRc2DFHT` (rows, columns, Bracewell's step), `ijSwapQ`, `ijFhtPS`
  (the power's logarithm scaled 1–254, at most e⁵⁰ apart), `ijPowerSpectrum`, `ijFhtOut`, `ijFMean`, `ijFftPad` (the image at the top
  left of a power-of-two square, the rest its mean), `ijFftMask` (the regions drawn on a spectrum: 255 or 0, symmetrised, smoothed three
  times by a 3 × 3 mean with the edges wrapped, as `FFT.doMasking`), `ijTileMirror`, `ijBandFilter`, `ijBandpass` (FFTFilter: the image
  mirrored to a square 1.5 times its size, Gaussians on the large and small structures, stripes with a tolerance), `ijFhtMul`, `ijFhtDiv`,
  `ijFdMath`), `IJ_FFT_OPS`, `IJ_FFT_MAX` (4096), `ijPow2`, `ijFftAxes(N, pw, ph)` (cycles per unit, X from −1/(2pw) to (N/2 − 1)/(N pw),
  Y from −(N/2 − 1)/(N ph) to 1/(2ph): Kurve's row j is ImageJ's N − 1 − j), `ijLagAxes` (offsets, the middle 0), `ijFftCells`, `ijFFT(M,
  {op: ps|raw|fht|re|im|ifft|bandpass|bpfilter|swap, regions, pass, large, small, stripes, tol})` (an empty cell the mean; `{z, N, ax,
  pw, ph, pad, tile, cells, holes, notes}` or `{fail}`) and `ijFdMathM(MA, MB, {op: correlate|convolve|deconvolve, inv})` (square powers
  of two of one size; a correlation's highest cell the move that brings the second onto the first). In ANA `IJ_FFT_LAB`, `IJ_FFT_OPT`,
  `IJ_FFT_FWD` (the forward outputs), `IJ_STRIPES`, `IJ_FFT_SN` (the new sheet's suffix: `_FFT`, `_PS`, `_FHT`, `_Re`, `_Im`, `_iFFT`,
  `_bandpass`, `_filter`, `_swapped`), `IJ_FD_LAB`, `ijAxWord` (*x frequency*, *x offset*), `ANA_KINDS.ijfft` (`typed`, `mat`, `opensMat`,
  `baseOf`; `p.mat`, `op`, `regions` (rect, oval, poly in the spectrum's X and Y), `pass`, `from` (the spectrum), `large`, `small`,
  `stripes`, `tol`; a frequency output numbered in cycles per X's unit (`sigRecip`), the rest at the matrix's own positions; rows of what
  was done, the method ImageJ's command) and `ANA_KINDS.ijfdmath` (two matrices, `p.mat`, `mat2`, `op`, `inv`; the row *Highest at*).
  Forms: `ANA_FORMS.ijfft` (`#aFTm`, `#aFTo`, `#aFTl`, `#aFTs`, `#aFTst`, `#aFTt`, `#aFTp`, hidden `#aFTr` and `#aFTf`, rows shown by
  `data-ftr`, `#aFTmsg`) and `ANA_FORMS.ijfdmath` (`#aFDa`, `#aFDo`, `#aFDb`, `#aFDi`, `#aFDmsg`). The page: `ijFftOf(sid)` (the FFT a
  matrix is the spectrum of), `fdPartner` (another matrix of its size not made by an analysis, else itself), `ijFftItems(sid)` (FFT,
  Inverse FFT, FFT options…, Bandpass filter…, FD Math…, Swap quadrants: the last item of the window's Process menu and Process › FFT
  ), `ijFftInverse(sid)` (a spectrum's source transformed again; the selection on the spectrum or the ones kept in Selections,
  `#ifW`, kept or taken away, `#ifP`), `ijFftRead(s, c, r)` (the readout's period in the source's unit and θ over a spectrum);
  `ijProcRun(sid, kp, kind)`. `tools/ref/ij_fft.py` (ImageJ's FFT classes again in NumPy's float32, NumPy's |FFT|² and `fftfreq`) →
  `fixtures/ij-fft.json`; ref-test's `ijFFT.<op>` and `ijFdMath.<op>` (exact), `ijFFT.numpy`, `ijFFT.axes`, `ijFFT.roundtrip`.
  **Process › Binary** (FIJI_SPEC F.3): in MAT ImageJ 1.54f's binary commands on a mask (a Uint8Array of 0 and 255, top row first; `fg`
  the objects' value, 255 with Black background, Fiji's and Kurve's): `ijBin3(px, W, H, dil, count, fg, pad)` (ByteProcessor.filter's
  ERODE and DILATE, a cell turned when `count` or more of its eight neighbours are of the other kind, the cells past the edge background,
  or objects when eroding with Pad edges), `ijBinOutline` (an object cell with no background neighbour made background, the edge cells kept),
  `IJ_SKEL1`, `IJ_SKEL2`, `ijBinSkel` (BinaryProcessor.skeletonize: the image padded with background, thinned by the two tables, even passes
  codes 1 and 3, odd 2 and 3), `ijBinFill` (Landini's fill: the background reached from the edge through four neighbours kept, the rest
  objects), `ijEdm(px, W, H, bgv)` (EDM.makeFloatEDM: the 8SSEDT in ints, (float), sqrt; Float32Array), `ijFindMax(F, W, H, tol, seg,
  isEDM)` (MaximumFinder.findMaxima, not strict, no threshold, the edges' maxima kept: getSortedMaxPoints and analyzeAndMarkMaxima with
  `trueEdmHeight` for an EDM; `seg` false its single points, else make8bit, cleanupMaxima, watershedSegment with the fate table and
  processLevel in the directions 7 3 1 5 0 4 2 6, cleanupExtraLines when not an EDM, every level below 255 made 0), `IJ_BIN_OPS`,
  `IJ_BIN_EDM`, `IJ_EDM_OUTS`, `ijBinary(M, {op, iter, count, black, pad, radius, out})` (an empty cell read as background, said, and left
  empty; a cell of another value refused in words; Median ijRank's mean rounded at 128; Ultimate Points the EDM where its single points
  are; Watershed the segmentation as objects; Voronoi the EDM of the background, turned over, segmented, its lines' distances; the EDM
  outputs Overwrite (float + 0.5 clamped), 8-bit, 16-bit, 32-bit as ImageJ converts; `{z, notes, before, after, npts, maxd}`). In ANA
  `IJ_BIN`, `IJ_BIN_CMD` (ImageJ's names: Close-, Fill Holes, Distance Map…), `IJ_BIN_SN` (the new sheet's suffix), `IJ_EDM_OUT`,
  `IJ_BIN_IT`, `ijBinLabel`, `ANA_KINDS.ijbinary` (`typed`, `mat`, `opensMat`; `p.mat`, `op`, `iter`, `count`, `black`, `pad`, `radius`,
  `out`; the sheet the settings and the object cells before and after, the points, the largest distance; the method ImageJ's Binary
  Options and command after `run("8-bit")`; an EDM's Z named Distance in cells). The page: `ANA_FORMS.ijbinary` (`#aBNm`, `#aBNo`,
  `#aBNi`, `#aBNc`, `#aBNr`, `#aBNe`, `#aBNb`, `#aBNp`, rows by `data-bnr`, `#aBNmsg` the objects' cells), `binOpts()`/`binOptsSet`
  (`kurve.binopt`: iterations, count, black, pad, EDM output, as ImageJ's Binary Options in its preferences), `MASKC`, `matMaskCount(s)`,
  `matIsMask(s)`, `ijBinRun(sid, op)` (at once with the options; not a mask: a toast with Convert to mask…), `ijBinDlg` (Median's),
  `ijMakeBinary(sid)` (the threshold set on the matrix made a mask at once, else Convert to mask's dialog), `ijBinOptsDlg(sid)` (`#boI`,
  `#boC`, `#boB`, `#boP`, `#boE`, `#boD` Do), `ijBinItems(sid)` (Process › Binary in Fiji's order: Make binary, Convert to mask…, Erode,
  Dilate, Open, Close, Median…, Outline, Fill holes, Skeletonize, Distance map, Ultimate points, Watershed, Voronoi, Options…; a mask's
  commands disabled with the reason on another matrix). `tools/ref/ij_binary.py` (the same classes again in Python from the source) →
  `fixtures/ij-binary.json`; ref-test's `ijBinary.<op>` (every cell, exact), and outside ImageJ `ijBinary.scipy` (SciPy's binary erosion,
  dilation, fill holes and the outline) and `ijBinary.edt` (distance_transform_edt below 13 cells).
  **The rest of Process and the Image Calculator** (FIJI_SPEC F.4a): in MAT ImageJ 1.54f's code in Java's float arithmetic:
  `ijJavaRandom(seed)` (java.util.Random in two 24-bit halves: `next`, `nextDouble`, `nextGaussian` by the polar method with `Math.log`,
  which in V8 is fdlibm's as Java's StrictMath.log is, `nextInt(bound)`; seeded as FloatProcessor.noise takes a macro's `random("seed",
  n)`), `ijNoise(v, sd, seed)` (each value plus (float)(nextGaussian()·sd), row by row from the top), `ijSalt` (SaltAndPepper.add: n =
  (int)(0.05·W·H), n/2 times 255 then 0, x then y by nextInt; ImageJ's is not seeded, Kurve's is), `IJ_SHADOWS` and `ijConv3` (filter3x3's
  CONVOLVE: North … Northwest), `ijKernel(text)` (a kernel typed: rows, an odd width and height, 101 a side at most; `{k, kw, kh}` or
  `{fail}` in words), `ijConvolve` (Convolver.convolveFloat: products in float, summed in double, times 1/Σk when normalised; ImageJ's
  convolution turns no kernel round), `ijTopHat` (two `ijRank` passes, less from the image unless only the opening or closing), `ijCircle`,
  `ijMedGuess` (getMedian and getNaNAwareMedian from a guess), `ijOutliers` (OUTLIERS: the guess carried along a line), `ijRemoveNaN`,
  `ijBitDepth`/`ijBitOp` (AND, OR, XOR as ByteProcessor's or ShortProcessor's, held to 0..255 or 0..65535: FloatProcessor's do nothing),
  `ijFInt`, `ijCalcOp`, `ijCalc(A, WA, HA, B, WB, HB, op)` (FloatBlitter's thirteen modes, image 1 the destination, the top left min(W) ×
  min(H)). `ijProcess` takes ops `noise` (`sd`, `seed`, `plain` for Add Noise), `salt` (`seed`; an 8-bit image only), `despeckle`,
  `outliers` (`radius` ≤ 100, `thr`, `which` bright|dark), `nans` (`radius`), `shadow` (`dir`), `convolve` (`kernel`, `norm`), `tophat`
  (`radius` ≤ 1000, `light`, `open`), and Math's `set` (`value`), `and`, `or`, `xor` (`bits`, a binary number); `IJ_PROCS` and `IJ_MATH` in
  Fiji's order, `ijSeedOk`, `IJ_SEED_WHY`. In ANA `IJ_SHADOW_DIRS`, `IJ_CALC`, `IJ_CALC_LAB`, `ijProcLabel` (a shadow by its direction,
  Add noise or Add specified noise), the method's macros (`random("seed", n); run("Add Specified Noise...", "standard=sd");`, `run("Remove
  Outliers...", "radius=r threshold=t which=Bright");`, `run("Convolve...", "text1=[…\n…] normalize");`, `run("Top Hat...", "radius=r light
  don't");`, `setOption("ScaleConversions", false); run("8-bit"); run("AND...", "value=bits");`), and `ANA_KINDS.ijcalc` (`typed`, `mat`,
  `opensMat`, two matrices `a.in.mat` and `a.in.mat2`; `p.op` one of `IJ_CALC`; the sheet the operation, the two, the cells; a division by 0
  left empty and said, two sizes said; the method `imageCalculator("<Op> create 32-bit", "A", "B")`; its matrix `<name>_<op>`, image 1's
  axes over the top left). The page: `ijProcItems` (Process in Fiji's order: … Enhance contrast…, Noise › (Add noise at once from a new
  seed, Add specified noise…, Salt and pepper (↓ but on an 8-bit image), Despeckle, Remove outliers…, Remove NaNs…), Shadows › (eight
  directions at once), Binary ›, Math › (Fiji's order, AND, OR, XOR ↓ but on whole numbers 0 to 65535, Set…), FFT ›, Filters › (Convolve…
  first, Top hat… last), Image calculator… (`anaDlg("ijcalc")`; Kurve's Arithmetic stays in Data › Matrix), Subtract background…),
  `ijSeed()`, `MDEPTH`/`matDepth(s)` (`{depth: 8|16|0, empty}` per values), `IJ_KERNEL0` (ImageJ's 5 × 5), `ijProcDlg`'s defaults (25 and a
  seed, radius 2 and threshold 50, ImageJ's kernel, 11110000); `ANA_FORMS.ijproc` grows `#aIPth`, `#aIPwh`, `#aIPtl`, `#aIPds`, `#aIPsd`,
  `#aIPse` with `#aIPsn` (New), `#aIPdr`, `#aIPkt` (a textarea) with `#aIPnz`, `#aIPbv` (rows by `data-ipr` o, h, sd, se, d, c, bv);
  `ANA_FORMS.ijcalc` (`#aICa`, `#aICo`, `#aICb`, `#aICmsg`). `tools/ref/ij_process2.py` (the same classes again in Python, java.util.Random
  in Python's integers and fdlibm's log written out) → `fixtures/ij-process2.json`; ref-test's `ijProcess.<op>` and `ijCalc.<op>` (every
  cell, exact), and outside ImageJ `ijProcess.scipyConv` (SciPy's correlate), `.scipyMorph` (grey opening and closing over ImageJ's
  circle) and `.scipyMedian` (median_filter of 3).
  **Image › Transform, Canvas Size and Duplicate** (FIJI_SPEC F.4b): in MAT `IJ_PIO2`, `ijDDdiv`, `ijTrig(r)` (`[cos, sin]` correctly rounded,
  in double-double after reduction by π/2: 29 201 angles in tenths of a degree against 40-digit mpmath, where V8's differ on 4 %),
  `ijBilin(px, W, x, y)` (FloatProcessor's private getInterpolatedPixel, its NaN rule), `ijCubic`, `ijBicubic(px, W, H, x0, y0, bg)`
  (FloatProcessor's own, Catmull–Rom; near an edge the bilinear held within 0 and W − 1.001; past −1 or W the background), `IJ_INTERP`,
  `ijRotate(v, W, H, angle, interp, bg)` (FloatProcessor.rotate about ((W − 1)/2, (H − 1)/2): None `(int)(xs + 0.5)` inside −0.01 ≤ xs < W),
  `ijEnlargeSize(W, H, angle)` (Rotator.enlargeCanvas: the rectangle's corners turned by RoiRotator about (W/2, H/2), rounded to float, the
  bounds rounded, no smaller than the image), `IJ_CANVAS_POS`, `ijCanvasOff(W, H, W2, H2, pos)` (CanvasResizer's nine places, Java's int
  division), `ijCanvas`, `ijTranslate(v, W, H, dx, dy, interp, bg)` (ImageProcessor.translate: whole offsets or None by getPixel, 0 outside,
  else getPixelInterpolated, bilinear 0 within a cell of the right and bottom edges), `IJ_BIN_M`, `ijBin(v, W, H, kx, ky, method)` (Binner:
  float sums, its median: the largest half and one more zeroed, the largest left; Min's and Max's ±Float.MAX_VALUE for a block of empty
  cells; `{z, w, h}`), `ijOut(G, r, w, h, Xf, Yf)` (ImageJ's result back to Kurve's rows and columns, a non-finite or ±MAXF cell empty). In ANA
  `IJ_TRANS`, `IJ_TRANS_LAB`, `IJ_TRANS_SN` (rotated, translated, binned, canvas), `IJ_BIN_METHODS` (average, median "Median (ImageJ's)",
  median2 "Median (the middle value)", min, max, sum), `IJ_POS_CMD`, `ijTransLabel`, `ijBinMedian` (Kurve's median, empty cells left out),
  `ANA_KINDS.ijtrans` (`typed`, `mat`, `opensMat`, `baseOf`, `titleOf`; `p.mat`, `op` rotate|translate|bin|canvas, `angle`, `interp` (a
  translation's None by default), `enlarge`, `dx`, `dy`, `kx`, `ky`, `method`, `w`, `h`, `pos`, `empty` (beyond ImageJ: the new cells empty);
  X and Y carried on at the matrix's spacing past its ends (one cell: ImageJ's pixel of 1), a bin's cell at the middle of its block; the
  sheet the settings, *New cells* and *Cells with a value*; a matrix one cell wide or high turned or moved by part of a cell only with None;
  notes for the cells a bin leaves over and for ImageJ's median; the method ImageJ's `run("Rotate... ", …)`, `run("Translate...", …)`,
  `run("Bin...", …)`, `run("Canvas Size...", …)`; its matrix `<name>_<op>`, the source's lookup table). The page: `ANA_FORMS.ijtrans`
  (`#aTRm`, `#aTRo`, `#aTRa`, `#aTRx`/`#aTRy`, `#aTRi`, `#aTRe`, `#aTRkx`/`#aTRky`, `#aTRb`, `#aTRw`/`#aTRh`, `#aTRp`, `#aTRz`, rows by
  `data-trr` a, x, i, e, k, b, w, p, z; `#aTRmsg` the new size and the cells left over, or the refusal), `ijTransDlg(sid, op)` (ImageJ's
  defaults: 15° bilinear, 15 and 15 cells with None, 2 × 2 average, the matrix's own size centred), `matDuplicateDlg(sid)` (`#dpN`, a name
  `<name>_1` (Fiji's `-1` is not a matrix's name), `#dpMsg` why one is refused, `#dpS` *Only the selection* when there is one: original data
  of its own, names, units, lookup table and header kept, a record entry *duplicated from …*). The window's Image › Adjust › Canvas size…,
  Image › Duplicate… after Crop…, Image › Transform's Rotate…, Translate…, Bin… after the quarter turns; Data › Matrix's Duplicate… and
  *Rotate, translate, bin*. `tools/ref/ij_transform.py` (the same classes again in Python, cos and sin by mpmath) →
  `fixtures/ij-transform.json`; ref-test's `ijTrans.rotate`, `.translate`, `.bin`, `.binMedian`, `.binMedian2`, `.canvas` (every cell, size
  and position, exact) and `ijTrans.scipy` (SciPy's ndimage.rotate and shift, order 1, and NumPy's block means, a cell inside the edges).
  **Fiji's tools** (FIJI_SPEC F.6, its first half): in MAT (before kProfile) ImageJ 1.54f's `Wand.autoOutline` as `ijWandTrace(v, W, H, x0,
  y0, {lo, hi, four, legacy, thr})` (the outline's corners on the pixels' edges; legacy: by sides, by corners too with a threshold or along
  a line a pixel wide, the first edge met taken; else holes and neighbours passed over by java.awt.Polygon.contains) and `ijWandSel(M, {c,
  r, mode "legacy"|"4"|"8", tol, thr {lo, hi}})` → `{pts, xs, ys, macro}` or `{fail}`; `ijLinePts(G, pts)` (PolygonRoi's floats: a whole
  number a pixel's centre, less their least), `ijLineLen(G, pts, free)` (getLength; free getFloatSmoothedLineLength), `ijAngleAt(G, pts)`,
  `ijBentProfile(M, {pts, free, single})` (ProfilePlot.getIrregularProfile: `d` i·pw, `s` the distance along the line, `late` a line that
  starts within a pixel of the image's first, as ImageJ counts from it), `kBentProfile` (its shot-noise errors), `ijPtsBad`; `ijRegion`'s
  polygons by the edges of each row (as fast for 20 000 corners). **A selection's kinds** (`IJ_ROI_KINDS`): `rect`, `oval`, `poly` (`sub`
  "free" by hand, "traced" the wand's: a polygon to every reader), `line`, `pline` (`pts`; `sub` "free" a freehand line), `angle` (three
  `pts`), `point`; `ijRoiName(r)` its name (roiWord). In ANA `ijPtsText`, `ANA_KINDS.ijprofile`'s `p.line` "line"|"pline"|"fline" with
  `p.pts` (column `s`; a width and a fit are a straight line's), `IJ_ZREGIONS`' `pline`, `ijrois` rows for a bent line (`len`) and an angle
  (`ang` alone). The page: `MX_TOOLS` in Fiji's order (rect, oval, poly, free, line, angle, point, wand, zoom, hand, reader, cross),
  `MX_LINES` (`line`, `pline`, `fline` under one button, `st.lt` the last), `mxToolKey`, `mxSetTool`, `mxToolMore(id, b)` (a second press, a
  right-click, ↓: the lines' menu, the wand's dialog; `[data-more]`), `st.draft` `{kind, sub, pts, cur}` ended by `mxPolyEnd`, `ROI_PTS`
  (20 000 points a selection), `mxRoiBox(st, s)` (the cells round an area, what Crop and Copy take), `mxRoiKeepLast`/`mxSelectRestore`
  (`st.lastSel`, Shift+E), `mxWand()`/`mxWandSet` (`kurve.wand` {mode, tol}), `mxWandThr` (the threshold while shown), `mxWandAt(id, cell,
  quiet)`, `mxWandDlg(id)` (`#wdT`, `#wdM`, `#wdMsg`; live, put back on Cancel; beside the outline and nothing dimmed: `formDlg`'s `o.clear` {x, y, w, h},
  `dlgBeside`, `mxRoiOnScreen`), `wandScatter`, `mxSelSay(st, s)` (the foot's words for a
  selection that is no rectangle), `mxGeomOf(s)` (ijGeom kept per sheet), `mxIsLine`, `ijLineProfile(s, o)`; `ANA_FORMS.ijprofile`'s `#aPLk`,
  `#aPLp`; the bar one row down to a window of 700 px by the container `mxb`. `tools/ref/ij_tools.py` → `fixtures/ij-tools.json`; ref-test's
  `ijWand.legacy`, `.4`, `.8`, `ijBentProfile.samples`, `ijLineLen` (exact), `ijAngleAt`, and outside ImageJ `ijWand.scipy`,
  `ijBentProfile.scipy`.
  **Edit › Selection** (FIJI_SPEC F.6, its second half): in MAT (before kProfile) `ijSelect(M, r, op, o)` → `{roi, q}` or `{fail, none?}` works a command of ImageJ 1.54f
  out on a selection `r` of a matrix: `circle` (same area and centroid, or `ijPratt` of points), `ellipse` (`ijEllipseFit`, `ijEllipsePoly`: 72 corners), `rectfit` (`ijRectFit` over the
  hull, `ijTurnedRect`), `hull`, `spline` (`ijSplineQ`: `ijTrimPoly`, `ijSplineEval`), `interp` {step, smooth, adjust} (`ijInterpPts`, `ijSmooth3`), `inverse`, `box`, `enlarge` {n cells}
  (`ijEnlargeQ` by `ijEdm`), `band` {n}, `scale` {sx, sy, centred}, `rotate` {angle, image}, `translate` {dx, dy, cells right and down}, `toarea` {width}, `toline`, `add`/`cut` {b}, `specify` {x, y, w, h,
  oval} in pixels; `ijSelFrom(M, {lo, hi})` Create Selection. A selection in ImageJ's pixels is `q` (`{k: rect|oval, x, y, w, h}`, `{k: poly, sub, xs, ys}`, `{k: comp, rings}`, `{k:
  line|pline|angle|point, …}` with a whole number a pixel's centre), from and to X and Y by `ijSelQ`, `ijSelXY`; `ijQMask`, `ijMaskIn` its cells, `ijTraceMask(m, w, h, x0, y0)` the outlines of cells
  (8-connected, always), `ijRingsQ`, `ijFillRings` (PolygonFiller, `ijRegion`'s too), `ijOvalPoly` (java.awt's flattened ellipse), `ijFloatPoly`, `IJ_SEL_MAX` (20 000 corners). **A composite** is a
  polygon with `sub: "comp"` whose `pts` hold every outline and `br` where each after the first begins (`ijRings(pts, br)`, a cell in when an odd number of outlines hold it); `ijSubs(r)`
  copies `sub` (`IJ_SUBS`: free, traced, ellipse, spline, comp) and `br` wherever a selection's points go: a new reader of `pts` goes through both. As text it is `ijPtsLines(pts, br)`, an empty line
  before each outline after the first, read back by `ijParsePts` (`br`, `bad`) and `ijKeepSub(o, pts, p0)` (what the form opened with, `S.anaP0`, keeps its `sub` while its points are untouched); `ijPxX`/`ijPxY` put a corner on ImageJ's image, one a rounding off a pixel's edge on it. In ANA `ANA_KINDS.ijselmask` (Create mask: `p.mat`,
  the region; form `#aSKm`, `#aSKr`, `#aSKx0`…, `#aSKp`). The page: `mxSelItems(id)` (Edit › Selection and the image's right-click), `mxSelCmd(id, op, o)`, `mxSelDlg(id, op)` (`SEL_DLG`; `#sdA`–`#sdD`, `#sdU`
  cells or the unit, `#sdK`, `#sdM`, `#sdQ`, `#sdMsg`; live, Cancel back; the last values in `S.selO`), `mxSelProps(id)` (Y: `#spN`, `#spP`), `mxSelFrom`, `mxSelMask`, `mxSelOf`, `mxRoiSet(st, s, r)` (a
  selection in X and Y put on the image), `mxSelSnap`; Shift or Alt with an area tool or the wand `st.comb` {op, roi, last} until `mxCombine(id)` or `mxCombOff(st)`; `ijRegAnnos` draws a region on a
  map, an outline each. `tools/ref/ij_select.py` (with `tools/ref/ij/AwtRef.java` on the JDK's java.awt.geom) → `fixtures/ij-select.json`; ref-test's `ijSelect.<op>`, `ijTraceMask.edges`, `.scipy`, `ijSelFrom.cells`.
  **Analyze's rest** (FIJI_SPEC F.7, its first half): in ANA `IJ_SETS` (Set Measurements' ticks, ImageJ's words, each its columns), `IJ_SET0`
  (what Measure had), `IJ_SET_FIJI`, `ijSetClean`, `ijLimOf`, `ijSetSpec(p, xu, yu, zu)` (the columns of `p.set`), `ijSetSay`; in MAT
  `ijMeasureSel(M, r, o)` (a selection's ImageJ row: `ijMeasure`, `ijPerim`, `ijShape` (the fitted ellipse, Feret's values, the hull's solidity;
  an oval's Feret its axes, a fitted ellipse's corners 0 and 36), `ijAreaFraction`, `ijLineRow`; `lim` the threshold, `v2` another matrix's
  values), `ijRectProfile`, `ijDistribution(vals, o)`, `IJ_CAL_FN`, `ijCalFit`, `ijCalF`. An analysis's input may be another analysis's table:
  `a.in.res` (which "r": `runAna`, `anaJob`, `anaSig`, `anaStale`, `anaReads`, `anaClean`). Kinds `ijsum`, `ijdist`, `ijcal` (mat). The page: `ijSetPref`
  (`kurve.ijset` {k, lim}), `S.ijRed` (Redirect to), `ijSetDlg`, `ijSetNow(sid)`, `ijSetKeep`, `ijResItems(sid, id)`, `ijResList`, `mxSummarize`,
  `mxDistribution`, `mxLabelAll` (`st.lab`), `mxClearResults` (asks when a graph reads them), `ijScaleDlg(sid)` (Set Scale: X and Y renumbered,
  selections, texts' places, regions of analyses scaled with them), `ijcalStart`; `mxProfile(id, vert)` on a rectangle. `tools/ref/ij_analyze.py` →
  `fixtures/ij-analyze.json`; ref-test's `ijMeasureSel.*`, `ijRectProfile.*`, `ijDistribution.*`, `ijCalFit.*`.
  **Text, Straighten, Tools, Gels** (F.7, its second half): in MAT `ijStraighten(M, {pts, free, width})`, `ijBoxCount(M, {sizes, black})`,
  `ijLineGraph(M, {lo, hi, reg})`, `ijGelLanes(M, {vert, first, at, od, invert, lo, hi})`, `ijCalBar(o)`, `IJ_CB_LOCS`, `ijGrid(o)`, `IJ_GRIDS`,
  `ijSplineNodes`, `ijSplineRun`. Kinds `ijstraight` (mat, or `mats` for `p.every`, the stack's slices), `ijfractal`, `ijlinegraph`, `ijgels`. **Kept with
  a matrix and drawn on it** (as `s.sbar`; a clean function each in `matClean`, one writer `matPropSet(sid, k, v, undo, log)`): `s.cbar` (`cbarClean`, `cbarGeom`, `cbarDraw`, `cbarDlg`),
  `s.grid` (`gridClean`, `gridDraw`, `gridDlg`), all by `mxMarksDraw(ctx, s, k, ox, oy, px, L, skip)` (`L` the drawings, `skip` the one being typed in) from `mxImgDraw` and `mxPicture`; `s.gel` {vert, lanes [[x0,
  y0, x1, y1]]} drawn by `mxOverlay` on the screen alone. `matKept(s)` is what a matrix made again by its analysis keeps of its own (display,
  bars, grid, threshold; its book keeps its drawings). Words on an image are drawings (below). Menus: `ijToolItems(sid, id)`,
  `ijGelItems(sid, id)` (Analyze › Tools and Gels); keys 1, 2, 3 (`mxGelFirst`, `mxGelNext`, `mxGelPlot`; `kurve.gelopt`).
  `mxXYText`, `mxSaveXY`, `ijCurveFit`, `S.mxSync` with `mxSyncView`, `mxSyncPt`, `mxSyncOthers` (images open in the same units; `st.synPt` the mark).
  `tools/ref/ij_analyze2.py` → `fixtures/ij-analyze2.json`; ref-test's `ijStraighten.*`, `ijBoxCount.*`, `ijLineGraph.*`, `ijGrid.*`, `ijCalBar.*`, `ijGelLanes.*`.
  **Images opened** (FIJI_SPEC F.11). Pure, in MAT after `matTiff` (they need PARSER's `inflateRaw`): `tiffOpen(u)` → `{kind, u, dv, le, big, pages [{w, h, bits, fmt, spp, comp, photo, planar, pred, tw, th, offs, cnts, desc, …}], small}` | `{fail}` | null (no TIFF);
  `tiffPage(f, p)` a page's values, a Float64Array a sample, the top row first (`tiffLzw`, `tiffPack`; `tiffKindWhy` what is refused); `pngOpen(u)` the same for a PNG (`{lace: true}` left to the browser); `imgSeries(f)` what belongs together: `{w, h, n, nc, chan, rgb, x, y (Y upwards), px {w, h,
  unit, yunit}, scaled, zpos, disp, inv, cmap, zunit, meta, notes, labels, at(c, k)}` | `{fail}`; `imgCells(v, w, h, bin)` a matrix's values (the bottom row first), `imgAxis` its X or Y when cells are averaged; `imgSequence(names)` the files numbered one after the other; `matTiffStack(ms, o)` a stack or
  channels as one TIFF. Every error they throw is a plain `Error` in words. The page (before `matFromPicture`): `isImg(f)` by its ending, `imgRead(f)` (the browser for JPEG, BMP, GIF, WebP), **`imgImport(fs, {gid, folder, apart})` the one door** (readFileIn, readFilesIn, `dropFiles`, `imgOpenDlg`), `imgAsk` the question
  for what is too large (`#igA`, `#igB`, `#igE`, `#igN`, `#igMsg`), `matNamer(p)` names a formula can read (qudi's too), `imgLutOf`; `IMG_MAXV` 32 million values an opening, `MAT_MAX` 16.8 million cells, `WALK_MAX` 2000 files of a folder; `exportStackTiff`. **A project file's large arrays**: past `PF_SMALL` (8 million values in the
  project) `pfPackSmall` writes `{$u16}` or `{$f32}` where nothing is rounded, such a file is `fv` 2 (every other stays 1); `pfText(doc)` the one text, or why it cannot be. `tools/ref/tiff_fixtures.py` (tifffile, imagecodecs, Pillow; `tools/ref/stack_write.mjs`) → `tools/ref/tiff/`, `fixtures/tiff.json`; ref-test's `tiffRead.values`,
  `matTiffStack.*`; img-test's *Images opened: damaged ones*.
  **Drawings on images** (FIJI_SPEC F.10; three parts in the code: what they are, working on them, their bar): `b.draw` on a matrix book, back to front, `{id, k, geometry, look, on (the one slice's id; else every), g (group)}`, places in X and Y,
  sizes in points of a picture whose longer side is `DW_PT` (720). Kinds: `DW_BOX` (rect round ellipse tri diamond hex star cross barrow bubble: `x0 y0 x1 y1`, `a` degrees clockwise, a bubble's tip `tx ty`), `text` (`x1` its width when dragged), `line` (`h`
  0/1/2 heads, `bd` its bend), `path` (`pts`, `shut`, `sm` smoothed, `hi` highlighter, `br` where each outline after the first begins, `mk` points). Look: `c w d f fo`; words `t s b i al tc tp` (in/above/below) `ne`. `dwClean` (in `matClean`),
  `dwOlder` turns F.9's `r.dr`, arrow selections and F.7's `s.texts` into them, `drawOnRule` in `save` drops one whose slice has gone (`projCheck` holds it), `drawGather` carries them through Images to stack and back.
  `dwMap(s)` X and Y to cells and back, `dwLay` lines of words, `dwBB`, `dwShape`, `dwLineGeo`, `dwDraw(ctx, s, L, k, ox, oy)` on the screen and in pictures alike, `dwOf(b, s)` a slice's, `dwNow(st, s)` as they are while one is dragged, `dwHit`.
  **Working on them**: `st.dw` {tool, lock, sel, one, dg, pv, nw, df, gd, tag, mq, ed, pe}, null when not drawing (its comment says each); `dwOpen(id, {tool, sel})`, `dwClose`, `dwKeep` the one writer (one undo step a change), `dwLooks` (`kurve.draw`, the last look
  of shape, pen, hi, text; `dwLookOf(t)` a tool's, a fill only for the kind of shape it was given to, `fk`), `dwFrame`, `dwHandles`, `dwSnap`, `dwDown/Move/Up`, `dwType1`/`dwTyped` (a textarea `.dwtx`), `dwStyle`, `dwArrange`, `dwMenu`, `dwKey` (before the image's own keys), `dwOver` handles and guides; `dwFromSel` (B) and `dwToSel` (*Make selection*);
  `DW_TAKE` the measuring tools a click takes a drawing up with. A command that selects something ends the drawing. **The bar** `#drawBar` in the toolbar (`.toolbar.dw` hides the rest): `[data-dwt]` tools, `[data-dwp]` panels (`.dwpop` in the pickers' slot) and menus, `[data-dwa]`;
  `dwBarSync`, `dwFit` drops labels in stages; it has no padding of its own, so that the image does not move. `#drawBtn`, `mxOverlayItems` (Image › Overlay). **Pictures**: `mxPicture(s, o)` → {cv, k, x, y, w, h}
  (o px, ax, bar, grid, range, draw; the axes by `mxAxesDraw` on an offscreen geometry), `mxSavePng(sid, o)` at once, `mxPngDlg(sid, seq)` (`.pngd`: `#pgI`, `#pgZ`, `#pgA`, `#pgB`, `#pgD`, `#pgS` the selection too, `#pgC` one contrast, `#pgV` the preview;
  `kurve.mxpng`), `mxSaveItems(sid)` (File › Save image as, and `#exportBtn` with a scan in front), `filesAsk(dir, names)`, `filesInto(dir, files)`, `filesZip(name, files)` (loops' too). Several PNGs are made four at a time, here and in `loopMake`: a busy browser waits a second before each `toBlob`.
  **The rest of Stacks** (FIJI_SPEC F.12): in MAT, after `ijZProject`, `IJ_F3` (gauss, median, mean, min, max, var), `ijEllipsoid`, `selK` (the k-th by selection), `ijFilter3D(Vs, W, H, {op, rx, ry, rz})` → `{out, voxels}` | `{fail}` (ImageJ's Filters3D and
  GaussianBlur3D; empty cells left out and kept empty), `ijStackStats(Ms, reg, {at, dz, lim})`, `slicePick(text, n)` (`1-10, 15, 20-100-5`, `9-1`) → `{idx}` | `{fail}`. In ANA the kinds `ij3d` (`mats`, a stack that follows), `ijmstack` (Measure stack: a row a slice, Set
  measurements' columns), `ijsstat` (`what`, `val`, `hc`, `hn`), `ijzproject`'s `p.group`; `stackSpots(S)` the slices' positions for matrices made one a slice. The page, before `mxStackItems`: **a slice in two stacks is one array of values** (`matCopyOf`, `stackBook`, which
  sets `zpos` `{by: "n"}` where the positions are not kept, or a header's z would be taken); `stackSubDlg`, `stackReverse`, `stackJoinDlg`, `stackCombine` and its dialog, `stackMeasure`, `stackStats`, `ijF3Items`; `S.anaAfter` `{id, fn}` what a command does once the worker is done; `dwFill(s, o)` a
  drawing's `{slice}`, `{slices}`, `{z}`, `{name}` on the slice drawn (`stackLabelDlg`); the stack from the side in the X–Y lines' panel (`srSideHtml`, `srSideDraw`, `srSideDrag`: **another slice writes the panel afresh, so a drag asks for its canvas anew at every move**, `srSideOpen`, one cell thick;
  `mxOrtho`, Shift+H). `tools/ref/ij_stack3d.py` → `fixtures/ij-stack3d.json`; ref-test's `ijFilter3D.<op>` (exact), `ijStackStats.*`; the fuzzer's `ijFilter3D`; `tools/flows/stacktools.mjs`.
  **Editing an image, a filter of one's own, To selection** (FIJI_SPEC F.14): in MAT, after `ijFdMathM`, `ijCustomFilter(M, F, {bytes})` → `{z, N, size, stretched, zero, notes}` (FFTCustomFilter: mirrored as the bandpass filter's, multiplied by F, whose middle is the frequency 0, stretched by the nearest cell; `bytes` over 255;
  an empty cell of F is 0) and `ijEdit(M, {op: invert|fill|clear|outside, reg (an ijRegion selection), value (null empties), lo, hi})` → `{z, n, region}`. In ANA `ijcustom` (`p.mat`, `mat2` the filter, `bytes`) and `ijedit` (`op`, `region` and its edges or `pts`, `value`, `lo`, `hi`; `IJ_ED_LAB`, `IJ_ED_SN`). The page:
  `mxEdArea(st, s)`, `mxEdit(id, op)` (at once but for *Fill…*), `mxZoomSel(id)`, `cuFilter(sid)` (the filter offered), `cuBytes`, `cuSize`; the forms `#aED…` and `#aCU…`; Shift+I. `tools/ref/ij_edit.py` → `fixtures/ij-edit.json`; ref-test's `ijEdit.<op>` and `ijCustomFilter.cells` (exact), `.numpy`; the fuzzer's both; `tools/flows/edits.mjs`.
  **Many images at once** (FIJI_SPEC F.13, Process › Batch…; before `ijProcItems`): the steps are the analyses that follow from the image in front, `batChain(sid)` → `{root, book, own, chain, left [[name, why]], fixed (other matrices read, the same for all)}`; nothing done yet, a Measure.
  Each image takes the example's place in a project that is never shown (`batProject(B, im)`, the ids the example's) and **the app's own code works it out** (`batWork`: `anaMatIns(a, p)`, `anaRunKind` in the worker, `anaApply`), so a new command that is an analysis is in Batch at once; one that draws
  something over an image adds its key to `batMarks` and, for its count, to `BAT_THING`. `S.bat` the window's state (kept while the project and the example are the same), its `rows` `{key, name, src {f | m | b}, u (a file's unit), ex, on, st wait|run|ok|bad, why, tabs, pics, reps}`; `batOpen(B, f)` a file as units (a slice or channel each; with `B.wide`, when a
  step reads a stack or several of the book, one), opened when its turn comes and let go; `batWhy` why it cannot take the place; `batPic` 8 bits of a picture (320 cells a side from `BAT_FEW` images on, `batSharp` the one shown large), `batDraw`, `batHere` (what was found on the smoothed image shown on the original); `batTables(B)` a summary row an image and a long
  table a step. The window `#batModal`: `batAll` the left side, `batShow`/`batOneShow` the right, `batGo` one image after the other, `batPut` the workbook (one undo step), `batSave("tif"|"png"|"mat")`. What an analysis found is drawn by `mxRepDraw(ctx, g, id, rep)`, for the image window too. `tools/flows/batch.mjs`.
  **The stack's player** (FIJI_SPEC F.10): `.mxstk` made once by `mxStkDraw` and changed in place (`[data-mxz]` play, prev, next, sl, fps; `.mxznum`, `.mxzlab`), so that a press is never lost and nothing moves; `mxStkKey` (← ↑ → ↓ Page up/down Home End < > , . \\; the arrows
  only while nothing is selected), `mxStkWheel`, `mxStkStep` (goes round at the ends), `mxPlay` (chained timeouts), `MX_ANIM`, `MX_FPS`; Space tapped plays, held pans (`spaceT`). `mxRoom` gives every slice the widest margins, `mxFitRy` one magnification for the tallest of them.
  **Image › Stacks** (FIJI_SPEC F.5, its first half): a stack is a book's matrices of one size, its slices in the book's order (`mxChans`; channels instead while the composite is on). In MAT `IJ_ZP` (`[key, ImageJ's name, prefix]`: avg, max, min, sum, sd, median), `ijFCmp` (Java's Float.compare: −0 before 0, NaN last), `ijZMedian`, `ijZProject(Zs, n, {method, start, stop, skip})` (ImageJ 1.54f's ZProjector on 32-bit slices: Average the double sum of the values with one over their count made float (doAverageFloatProjection); Max and Min from ∓Float.MAX_VALUE; Sum the float running sum; SD (n·Σv² − (Σv)²)/n from double sums, its root over n − 1 made float, 0 where not above 0; Median Arrays.sort's order, the two middle ones' float sum halved; where a slice is empty Sum, SD and Median leave the cell empty (ImageJ's NaN, 0, biased median), `skip` works them out over the slices with a value; `{z, empty, none, lost (cells whose SD sums cancel past nine digits), a, b, k, method}` or `{fail}`; the cells in any one order) and `ijZProfile(Ms, reg, {at})` (ZAxisProfiler: each slice's mean over `ijRegion`'s cells on slice `at`'s positions, FloatStatistics' double sum over the count made float; a straight line's (`kind` line) mean of `ijProfile`'s samples made float; `{mean, n, cells, region, geom}`). In ANA `IJ_ZP_CMD`, `IJ_ZP_SN`, `IJ_ZP_LAB`, `IJ_ZP_HOW`, `stackIns(ins)` (the slices, `which` "s", by `k`), `IJ_ZREGIONS` (`IJ_REGIONS` and line), `ijZRegOf`, `ijZRegText`, `ANA_KINDS.ijzproject` (`typed`, `typedWhat` "a stack", `mat`, `opensMat`, `baseOf` (*Max projection*); `p.mat` a slice, `method`, `start`, `stop`, `skip`; rows of what was done; its matrix `<PREFIX>_<book>`, the first slice's axes and lookup table; the method `run("Z Project...", …)`; notes for the empty cells and the cancelling sums) and `ANA_KINDS.ijzprofile` (`p.mat`, `region` and its edges, `pts` or a line's ends, `noise`, `t`; columns `sl`, `nm` (text), `z` (an X: the slices' positions, else `sl` is), `mean` (a Y), `sm` (its error, kMeasure's shot noise, not for a line), `n`; `report.ijz {mat, region}`). An analysis reads a stack by `a.in.stack` `{b (a book), nx, ny}` (`anaStackOf(a, p)`: the book's sheets of that size as they are now, so a slice added is read; `runAna` pushes each as `{which: "s", k, zv, zn, zu, book, mat}`, the worker job carries them; `anaSig`, `anaStale`, `anaClean`, `matFromAna` know it). The page (after `mxCompOn`): a book's `zpos` (`ZPOS_BY`: n, step with `z0` and `d` (ImageJ's voxel depth), key a header field; `name`, `unit`; `zposClean` in `matClean`), `zposKeyVal`, `zposKeyUnit`, `zposKeyName`, `zposKeys(ch)` (the fields every slice has as a differing number), `stackOf(b, s)` (`{ch, k, n, z, name, unit, by, key, auto, even, lost}`: with no `zpos` a field naming a z position taken by itself, metres in µm when X is; else the numbers), `stackLabel`, `mxStackOn(b, s)`; the strip `.mxstk` under the image (`mxStkDraw(id)` from `renderMatWin`: `[data-mxz]` prev, the slider `sl` (`.mxzsl`), next, play, `.mxzlab`), `mxStkGo(id, k)`, `mxStkStep(id, d)`, `MX_ANIM` (fps 7, bounce), `mxPlay(id, on)` (`st.play`), `mxAnimDlg` (`#anF`, `#anB`), `mxSetSliceDlg` (`#ssN`), `matAddSlice(bid)` (an empty matrix after the one shown), `ITS_METHODS`, `matOnto(s, W, H, how, empty)` (a matrix copied onto a larger size as ImageJ's Copy (center) or (top-left) places it, X and Y carried on), `matImagesToStackDlg(sid)` (`#itsN`, `#itsF` Title contains, `#itsM`, `#itsE`, `#itsK` Keep source images, ticks `[data-its]` (`itsS_<i>`), `#itsMsg`), `matImagesToStack(ids, {name, how, empty, keep})` (of one size moved into a new book, or copied with Keep or when an analysis made it; of different sizes copied; one undo step), `matStackToImages(bid)`, `matDispAll(sid)` (B&C's `[data-bca="all"]`, *All slices*), `mxStackItems(id)` (Image › Stacks in ImageJ's order, also Image › Stacks), `ZP_KEY` (`kurve.zproj`, the last method), `stackChoices`, `stackOptsHtml`, `stackInp`, `ijzStart`, `ijzpStart` (the window's selection), `mxZProfile(id)` (Plot Z-axis profile at once), `ijzPlot`, `ijzShow`; `ANA_FORMS.ijzproject` (`#aZPm`, `#aZPa`, `#aZPb`, `#aZPo`, `#aZPk`, `#aZPmsg`) and `ANA_FORMS.ijzprofile` (`#aZFm`, `#aZFr`, `#aZFx0`…, `#aZFp`, `#aZFa`/`#aZFa2`, `#aZFb`/`#aZFb2` a line's ends, `#aZFn`, `#aZFt`, `#aZFmsg`); `matDimsDlg`'s *Slices at* (`.mdstk`: `#mdKb`, `#mdK0`, `#mdKd`, `#mdKk`, `#mdKn`, `#mdKu`, the book's `zpos` set in the same undo step); `mxDimText` begins *3/5;*; keys > or . and < or , (Alt ten) and \\ in `wireMxImg`. `tools/ref/ij_stacks.py` → `fixtures/ij-stacks.json`; ref-test's `ijZProject.<method>`, `.<method>Skip`, `ijZProfile.<region>` (exact).
  **Make Montage, Reslice and Images to Stack's scaling** (FIJI_SPEC F.5, its second half): in MAT ImageJ 1.54f's resize on 32-bit images
  (v top row first) in Java's float arithmetic: `ijResize(v, W, H, W2, H2, interp)` (FloatProcessor.resize of a whole image: the
  destination's centre shifted xScale/4 when interpolating, bilinear held within 0 and W − 1.001 by `ijBilin`, bicubic `ijBicubic`, nearest
  by (int); one pixel wide or high `ijResizeLin`, resizeLinearly), `ijDownTable` (DownsizeTable: a kernel 1, 2 or 4 wide, its float weights
  normalised to 1), `ijDown1` (downsize1D), `ijResizeAvg` (ImageProcessor.resize(w, h, true): smaller along an axis by the table, larger by
  `ijResize`); `ijMontage(Zs, W, H, {columns, rows, scale, first, last, inc, border, bg, fg})` (MontageMaker.makeMontage2: tiles of
  (int)(W·scale) × (int)(H·scale), averaged when narrower than 200, row by row, the grid filled with bg first and the border with fg;
  `{z, W, H, w, h, tiles [{k, x, y}]}`) and `ijReslice(Zs, W, H, {rect [x, y, w, h] | line [x1, y1, x2, y2], start, outSp, inSp, count, flip,
  rotate})` (Slicer's resliceRectOrLine and getSlice: Line's ends as (int), whether a cut runs along whole pixels decided for each slice with
  Java's precedence, `(int)x1==x1&&(int)y1==y1&&x1==x2||y1==y2`, getOrthoLine with its bounds test, getLine by `ijAtFn`, a row a slice (the
  last first with flip), turned with rotate, then resized bilinear to (int)(N·inSp) rows; `{slices, W, H, n, ortho}` or `{fail}`). In ANA
  `IJ_RS_START`, `IJ_RS_SEL`, `ijMontGrid(n, W)` (ImageJ's default columns, rows and scale), `ANA_KINDS.ijmontage` (`typed`, `typedWhat` "a
  stack", `mat`, `opensMat`; `p.mat`, `columns`, `rows`, `scale`, `first`, `last`, `inc`, `border`, `font`, `labels`, `fill` "ij"|"empty", `bg`,
  `fg`; its matrix `Montage_<book>`, X and Y from the first slice's first cell at its spacing over the scale; `report.mtg {labels, font, tiles
  [{k, label, c0, c1, r0, r1}]}` in Kurve's cells; the method `run("Make Montage...", …)`) and `ANA_KINDS.ijreslice` (`p.mat`, `sel` all |
  rect | line, `x0`…`y1`, `start`, `out` (the output spacing in X's unit, else the slices' own), `count`, `flip`, `rotate`, `avoid`; the slices'
  spacing ImageJ's voxel depth when their positions are evenly spaced in X's unit and the cells square, else a cell a slice, said; a line whose
  slices would leave the matrix refused; `mats` a matrix a new slice, X along the cut (the source's X or Y, or a line's distance at a cell's
  width), Y the slices' positions (each its own with a row a slice, else stretched evenly), `sbase` `Reslice_<book>`; `zpos` the new
  stack's places; the method `run("Reslice [/]...", …)`). A kind may return `mats` (several matrices) and `zpos`: `anaApply` →
  `anaWriteMats(a, p, ms, zpos)` (a book of their sheets kept by place across recalculations, a stem free for all of them, *Reslice2_Stack_1*
  after *Reslice_Stack_1*; the book's `zpos`). The page (after `ijzShow`): `ijBestIndex(L, r, g, b)` (ImageJ's getBestIndex), `ijMontFill(s)`
  (black then white through FloatProcessor.setColor over the slice's display range made float, in its table), `ijmontStart(sid)`,
  `ijrsStart(sid)` (the window's straight line or rectangle, else the whole matrix from the top), `mxMontLabels(ctx, g, s)` (a montage's
  labels drawn over its image, white with a dark edge at each tile's foot, the font in cells, from `mxOverlay` whether or not the results are
  shown); `ANA_FORMS.ijmontage` (`#aMOm`, `#aMOc`, `#aMOr`, `#aMOs`, `#aMOa`, `#aMOb`, `#aMOi`, `#aMOw`, `#aMOf`, `#aMOl`, `#aMOe`, `#aMOmsg`)
  and `ANA_FORMS.ijreslice` (`#aRSm`, `#aRSs`, `#aRSx0`…`#aRSy1`, `#aRSa`/`#aRSa2`, `#aRSb`/`#aRSb2`, `#aRSo`, `#aRSst`, `#aRSn`, `#aRSf`, `#aRSr`,
  `#aRSv`, `#aRSmsg`); Image › Stacks' *Make montage…* and *Reslice…* after Stack to images, also Image › Stacks. Images to Stack's
  `ITS_METHODS` grow `small` and `large` (Scale (smallest), Scale (largest); `itsSize(ss, how)`, `#itsB` Bicubic interpolation shown for them),
  `matScaled(s, W, H, interp)` (ImageJ's resize over the matrix's own X and Y). `tools/ref/ij_montage.py` → `fixtures/ij-montage.json` (252
  resizes, 20 montages, 66 reslices on 6 images); ref-test's `ijResize.<interp>`, `ijResizeAvg.<interp>`, `ijMontage.cells`, `.tiles`,
  `ijReslice.<start|line>`, `ijReslice.refused` (exact).
  `matDataItems` (Data › Matrix: New matrix…, From columns…, From XYZ points…, From picture…, Open; what is done to one is in the
  scan's menus). The graph: `plotCfg` forces the heat layout while `plot.mat` names a matrix;
  `buildPlot` draws it with no column (`MAT`: `ps` from its names, no points, `matViewOf` the zoom in its X units or
  the extent, `matExtent`), `matMapSvg` (each pixel the cell holding it, `matCellAt`, or bilinear between centres for
  filled contours and lines; at the screen's pixels, 1200 a side, 2400 in an export; memoised by `heatMemo`; the
  colour bar titled by Z), `mapContours` (shared with the map of a series); `geo.mat`, `geo.matCell`, `geo.mapZ` (the
  readout names the cell); `matFit(s, v, pw, mh)` (IMAGE_SPEC I.1: the view at the cells' true shape, one scale when X and Y share
  a unit, else square cells, in a plot area of pw × mh, the binding axis as asked and the other grown about its middle over the
  scan; `{v, dx, dy}` the margins added), called by `buildPlot` before the plot area is sized (not for a figure's panel, not with
  `cfg.matFill`), the area before it `geo.matA`; `mapZoomBy(k, pt)` (a map's zoom about a point in the window's whole area, never
  past the scan, the whole scan no zoom; else X about the middle); `graphKey`'s + − 0 for a map, the Zoom tool's click (a map) and
  Alt+click (any graph); `matXYOf`, `matRangeOf` memoised per values; `mapMenuItems` for a matrix (drawn as, levels,
  colours, Show the matrix); `matGraph(id)`; `normalize` keeps a graph whose matrix is there and drops one whose
  matrix has gone; `syncGraphWins` never leaves a matrix's graph for the active column's; `snapSig` reads the values;
  the picture's chip names the matrix; `helpFor` gives `matrices`. Storage: `projArrs`, `matsMapZ` (IdbStore's
  `toRec`, `fromRec`, `recKeys`, `known` and its sweep of unused arrays), `pfDoc`/`pfCheck` (`$f64`). The Explorer
  (`mx:<book id>`, kind `mat`).
- **Signal processing and mathematics** (SIGNAL_SPEC, wave 5): the pure `==SIG:START/END==` block (after MAT; loaded by
  the compute worker, `tools/ref/run.mjs`, `tools/sig-test.mjs`). **5.1**: `fftAny(re, im, inv)` (in place on Float64Arrays: a
  power of two by `fftInPlace`, any other n by Bluestein's chirp, `bluePlan(n)` kept in `BLU`: c_m = exp(−πi m²/n) with m²
  carried modulo 2n as an integer, the convolution by radix 2 at M ≥ 2n − 1; the inverse divides by n), `fftC(re, im, N, inv)`
  (numpy.fft.fft/ifft at length N), `rfft`, `irfft` (Hermitian, the imaginary parts at 0 and N/2 unused), `fftFreq(N, d,
  one)`, `fftShift(a, inv)`; windows `SIG_WINDOWS` (`[key, name, parameter, default, hint]`: boxcar, hann, hamming,
  blackman, blackmanharris, flattop, bartlett, kaiser β, tukey α, gaussian σ), `SIG_WIN`, `SIG_COS` (the cosine sums, as
  SciPy's `general_cosine` over `linspaceV(−π, π)`), `sigWindow(kind, M, par, sym)` (periodic by default, one longer and
  cut, as `get_window`'s fftbins), `besselI0` (Cephes' `I0A`/`I0B` through `chbevl`, as NumPy), `winGains(w)` (`s1`, `s2`,
  coherent gain, noise bandwidth); `detrendV(y, "none"|"constant"|"linear")`, `npMod`, `unwrapV` (numpy.unwrap);
  `sigEven(x, y, min)` (finite pairs, sorted if not, resampled by straight lines onto as many evenly spaced points when a
  step differs from the median by 1e-6 of it, each said in `notes`; a repeated X or too few points refused);
  `spectrum(y, fs, {win, wpar, nfft, detrend, sides, shift})` (scipy.signal.periodogram with the FFT's other outputs: `f`,
  `re`/`im` unscaled, `amp` 2|X|/Σw one-sided, `pow` |X|²/(Σw)², `psd` |X|²/(fs·Σw²), `phase`, the gains); `medianBias`,
  `welchSegs`, `welch(y, fs, {win, wpar, nseg, over, nfft, detrend, scaling, avg, sides, shift})` (scipy.signal.welch).
  The ANA block's kinds: `sigRecip(u)` (a frequency's unit: s → Hz, ms → kHz, cm⁻¹ → cm, m → m⁻¹, m/s → 1/(m/s)),
  `sigSq`, `sigPer`, `sigDb`, `FFT_OUTS`, `SIG_DETREND`, `sigWinName`, `sigPadN`; `ANA_KINDS.fft` (`p.win`, `wpar`,
  `detrend`, `pad` "none"|"pow2"|a length, `sides`, `shift`, `unwrap`, `deg`, `outs`; per column `f<t>` (X), `amp<t>` (Y)
  and the others, the report's Transform and window tables, past 400 000 points `heavy`), `ANA_KINDS.psd` (`nseg`, `over`,
  `nfft`, `detrend`, `scaling`, `avg`, `sides`, `db`; `f<t>`, `p<t>`, `db<t>`), `ANA_KINDS.ifft` (`typed`, `xs`, `resIn`:
  `p.re`, `p.im` column ids, `sides`, `odd`; `t`, `re`, `im`). A kind with `resIn` is offered result columns in `anaDlg`
  (the result sheet in front is its sheet), never its own or an analysis's that reads it (`anaReads`, `anaResOk`). Forms:
  `sigWinHtml`/`sigWinWire`/`sigWinRead`/`sigWinOk` (`#aWw`, `#aWp`, `#aWpL`), `ANA_FORMS.fft` (`#aFd`, `#aFp`, `#aFpn`,
  `#aFs`, `#aFsh`, `#aFo_<key>`, `#aFu`, `#aFg`), `.psd` (`#aWn`, `#aWo`, `#aWs`, `#aWa`, `#aWdb`), `.ifft` (`#aIr`,
  `#aIi`, `#aIs`, `#aIo`). `SIG_PLOT`/`sigPlot(id)` (the tab's *Plot the spectrum*: the sheet's Y columns on a new graph).
  Analyze › Signal processing › FFT…, Power spectrum (Welch)…, Inverse FFT…; Help `signal`. References:
  `tools/ref/sig_fixtures.py` → `fixtures/sig-*.json`, judged in `ref-test.mjs`'s Signal processing section (`vec`, `cvec`, `obj`,
  `flat`, `sos` (sections as a set, the first in place), `fail`); the fuzzer's `fftC`, `welch`, `sosfiltfilt`,
  `correlate`, `interp1`, `lowessFz` (`lowessY` on the scale of max|x| over X's span: statsmodels' centring loses those digits;
  a disagreement settled by the same algorithm in 40 digits, `_lowess_mp`, at 1e-11: the robust rounds' median is ill-conditioned), `ruleOn`, `wavedecFlat`. `detrendV` takes
  the mean off by `sigSum` (Neumaier). **5.2**: complex numbers as `[re, im]` (`cAdd`, `cSub`, `cMul`, `cDiv` Smith's,
  `cSqrt` principal, `cAbs`, `cConj`, `cProd`); SciPy's prototypes `buttap`, `cheb1ap`, `cheb2ap`, `ellipap` (`agm`, `ellipK`,
  `ellipKm1`, `ellipJ` as Cephes' ellpj, `ellipDeg` SciPy's seven-term nome, `arcJacSc1` by Landen in reals), `besselap`
  (`besselPoly` by the recurrence, Campos-Calderon's starts, Aberth then Newton, conjugates averaged, the phase norm by the
  exact a_last in BigInt); `lp2lpZ`, `lp2hpZ`, `lp2bpZ`, `lp2bsZ`, `bilinZ`; `cplxReal`, `nearestIdx`, `polyC`, `singleSos`,
  `zpk2sos` ("nearest", mirror ties to the first); `iirDesign({kind, band, order, w1, w2, rp, rs})` (Wn over Nyquist; refusals
  in words, an unstable design too); `sosfilt(sos, x, zi)` → `{y, zf}`, `sosfiltZi`, `oddExt`, `sosfiltfilt` (SciPy's edge
  3·(2·sections + 1 − trivial)), `lfilter`, `lfilterZi` (the triangular system solved in closed form), `filtfilt`, `npSinc`,
  `firwin(taps, cut, {band, win, wpar})` → `{b}`, `iirNotch(w0, Q)` → `{b, a}`, `sosFreqz`, `baFreqz`; for the bench `iirSos`,
  `iirFreq`, `sosFreqzRI`. In PIPE (needed when PIPE_OPS is built): `FILT_KINDS`, `FILT_BANDS`, `FILT_W()` (257 frequencies
  log-spaced over three decades below Nyquist). Steps `filt` (`kind`, `band`, `order`, `taps`, `f1`, `f2`, `rp`, `rs`, `phase`
  "zero"|"causal"; `init` f1 = fs/20, f2 = fs/8; `extra {resp {f, db}, edges, nyq, u, zero}`) and `notch` (`f0`, `q`, `harm`,
  `phase`), both `dep` in `PIPE_ROWS`; a param's `unit: "1/x"` is `sigRecip` of X's (`unitOfParam`); `filtRespSvg(extra)` in
  `stepForm` (`.filtresp`). The search's `CMDK_SYN` has filters, notch, Welch. **5.3**: `convFull` (direct below 2·10⁶
  products, else by the FFT), `convSame`, `correlateFull` (numpy's "full"), `correlate(a, b|null, {norm "none"|"biased"|"unbiased"
  |"coeff", demean, maxlag})` → `{k, c, n}`, `csd(x, y, fs, o)` (`f`, `re`, `im`, `pxx`, `pyy`; the median of real and imaginary
  parts apart), `coherence`, `sigKernel(kind, w, dx, norm)` (sampled at j·dx, j = −h…h, cut at ±4 FWHM, ±25, the width, 12 decay
  lengths; `cut` the Lorentzian's lost area), `convolveY(y, k, "zero"|"mirror")`, `wienerDeconv(y, k, nsr|null)` (mirrored as
  fftFilter, K centred at 0, the ratio estimated as the top fifth's median power over the lowest twentieth's mean; `{y, nsr, gain,
  est}`). In the ANA block `sigAtStep`, `XC_NORMS`, kinds `xcorr` (`norm`, `maxlag`, `demean`; `lag`, `c`; the report's "That
  is" in words) and `coh` (`win`, `wpar`, `nseg`, `over`, `detrend`; `f`, `coh`, `mag`, `ph`), forms `#aXn`, `#aXm`, `#aXd`.
  In PIPE `CONV_KERNS`, `convKernelOf(d, p, ctx, sp, unit)`; steps `conv` (`kern`, `w`, `col` through `refData`, `norm`, `ends`)
  and `deconv` (`kern`, `w`, `col`, `nsr` blank), both `dep`. **5.7**: `interpPrep` (sorted, repeated X averaged), `triSolve`,
  `slopesOfM`, `splineSlopes(x, y, "not-a-knot"|"natural"|"clamped", d0, d1)` (second derivatives, not-a-knot folded into the
  first and last rows; three points not a knot the parabola), `akimaSlopes(x, y, makima)`, `pchipEdge`/`pchipSlopes` (SciPy's),
  `fminBounded(f, lo, hi, xatol, maxfun)` (SciPy's _minimize_scalar_bounded), `smoothCore(x, y, w, λ)` (Reinsch: band LDLᵀ, the
  band of the inverse by Hutchinson–de Hoog for tr A; `{g, M, gcv, edf}`), `smoothSpline(x, y, {lam, w})` (λ by GCV over (0, n)),
  `hermiteAt(x, y, d, xq, ext)` (PPoly form; ext "none"|"method"|"line"|"end"; `how` 0 measured, 1 interpolated, 2 extrapolated),
  `INTERP_METHODS`, `interp1(x, y, xq, {method, lam, ext, d0, d1})`, `GRID_METHODS`, `TPS_MAX` (3000), `gridXYZ(X, Y, Z, {method
  "tri"|"tps"|"shepard", nx, ny, x0, x1, y0, y1, smooth, radius})` (triangles through `delaunay`, rasterised by each triangle's box;
  the thin plate's ½·r²·ln r²; Shepard's points bucketed by R), `gaussSolve(A, b, N)` (blocked LU, 64 columns a panel, four rows of it at a time); for the bench
  `smoothCurve`. ANA: `INTERP_EXT`, kinds `interp` (`method`, `lam`, `d0`, `d1`, `grid` "n"|"step"|"col", `n`, `step`, `x0`, `x1`,
  `at`, `ext`; per column `x<t>`, `y<t>`, `h<t>` text) and `grid` (`typed`, `xs`, `mat`: `x`, `y`, `z` ids matched by row, `method`,
  `nx`, `ny`, ranges, `smooth`, `radius`; a summary sheet and `out.mat`). **An analysis's matrix** (decision 7): a kind with `mat`
  returns `mat {nx, ny, x, y, z, names…}`; `anaApply` → `anaWriteMat(a, p, m)` (a book `matBookNew` named as the analysis, its sheet
  `ana: a.id`; `a.out.mat` the book's id), `anaPatch(o, p)` adds `mats` to every save of analyses, `anaMatSheet(a)`, `anaMatPlot(id)`
  (`plotMatrix(…, "image")`); `matPut` refuses a sheet with `ana`; `matClean` keeps `ana`, `anaClean` a string `out.mat`; `anaCut`
  makes the matrix ordinary, `anaDelete` removes its book. Forms `#aPm`, `#aPd0`/`#aPd1`, `#aPl`, `#aPg`, `#aPn`, `#aPs`,
  `#aPr0`/`#aPr1`, `#aPa`, `#aPe`; `#aGx`, `#aGy`, `#aGz`, `#aGm`, `#aGs`, `#aGr`, `#aGnx`/`#aGny`, `#aGx0`… Analyze › Calculus ›
  Interpolate…, Data › Matrix › From XYZ points…. **5.4**: `analytic(y, N)` (scipy.signal.hilbert), `gradientV` (numpy.gradient),
  `extremaIdx(y, order, lower)` (argrelextrema, ends clipped), `envelope(x, y, {out, order, join, pad})` (`env` about the mean, `phase`,
  `freq`, `imag`, or `upper`/`lower`/`mean` through `interp1`); in PIPE `ENV_OUTS`, `ENV_JOINS`; step `env` (`dep`). **5.5**:
  `stft(y, fs, {win (tukey, α 0.25), wpar, nseg, over (⌊nseg/8⌋), nfft, detrend, scaling, mode "psd"|"magnitude"})` →
  `{f, t, z (a row a frequency), nf, nt, …}` as scipy.signal.spectrogram; kind `stft` (`mat`; `db`; the matrix's X the column's
  first X plus each centre, Y frequency), form `#aSm2` beside the Welch fields. **5.6**: `WAV_LO` (each wavelet's decomposition
  low-pass from PyWavelets 1.8, 17 digits), `GAUS_C`; in PIPE `WAV_FAMILIES`, `WAV_NAMES`, `WAV_MODES`, `WDEN_RULES`;
  `wavFilters(name)` (`dl`, `dh`, `rl`, `rh` derived), `wavExt(x, m, mode)` (PyWavelets' nine rules, repeated), `dwt(x, name,
  mode)` → `{a, d}` (i = 2o + 1; periodization 2o + F/2 on the column evened; antireflect shorter than the filter refused),
  `idwt` (the valid part, i + F − 2 − 2k; periodization the transpose), `wavMaxLevel`, `wavedec` → `{c: [a_L, d_L … d_1], level,
  max}`, `waverec`, `madSigma`, `sureThresh` (rigrsure), `wavThresh` (pywt.threshold), `wdenoise(y, {wav, level, rule, thr, scope,
  mode})`, `CWT_WAVS`, `hermiteH`, `cwtPsi(name, n)`, `scale2freq`, `cwt(y, scales, name, dx)` (2¹² points as PyWavelets 1.8); for
  the bench `wavedecFlat`, `cwtFlat`. Kinds `dwt` (`wav`, `level`, `mode`; `i`, `a`, `d<l>`, `x`, `ra`, `rd<l>`) and `cwt` (`mat`;
  `wav`, `s0`, `s1`, `ns`, `lin`, `yaxis`, `abs`); step `wden` (`dep`); forms `#aDw`, `#aDl`, `#aDm`; `#aCw`, `#aCs0`/`#aCs1`,
  `#aCn`, `#aCy`, `#aClin`, `#aCab`. Analyze › Signal processing › Wavelets ›.
  **5.8**: `trapW`, `simpsonW` (scipy.integrate.simpson's weights, Cartwright's last interval for an even count), `simpson`,
  `integPts(x, y, e, {rule, x0, x1})` (`{area, err (√Σw²σ²), abs, centroid, n, x0, x1}`, a range's ends read in by straight lines),
  `areaBetween(xa, ya, xb, yb, {x0, x1})` (`{area, abs, cross, n}`), `lowess(x, y, {frac, it, delta, deg, k})` (statsmodels', but each line in offsets from its own X, 2e-15 from 40 digits where
  statsmodels was 4e-11 for X far from 0 against its span;
  `deg` 2 Cleveland and Devlin's LOESS), `GK15`, `gk15`, `integrateFn(f, a, b, tol)` (adaptive Gauss–Kronrod); for the bench `ruleOn`,
  `lowessY`. Kinds `integ` (`x0`, `x1`; `trap`, `etrap`, `simp`, `esimp`, `abs`, `cen`, `n`) and `between` (`what`, `val`, `cx`), forms
  `#aIr0`/`#aIr1`; Smooth's `lowess`/`loess` (`frac`, `it`, `smLocal`; fitted at points a hundredth of X's range apart at most, a tenth of the fraction's share when
  smaller, as R's `delta`; its band check on the band and the neighbours scaled to 60 points together, with no robust rounds); `fitIntegral(f, a, b)` (through `fitView`, the error by
  central differences through the covariance) and `fitIntegralDlg` (Analyze › Fit tools › Integrate fit…: `#fiA`, `#fiB`,
  `#fiOut`; a log line and a toast with Copy). Analyze › Calculus › Definite integral…, Area between two curves….
- **Many variables** (MULTI_SPEC, wave 6): the pure `==MV:START/END==` block (after SIG; loaded by the compute worker,
  `tools/ref/run.mjs`, `tools/mv-test.mjs`). **6.2**: `MV_LAYOUTS` (`cols`, `curves`), `MV_SCALES` (`unit`, `none`, `pareto`),
  `mvLayout(p)`, `mvScaleOf(p)` (unit for columns, centred for curves unless chosen), `mvScaleWord`, `mvAnd`, `mvGrp`, `mvAt` (a
  curve read at X by straight lines), `mvTable(ins, p)` (the layouts into `{Xc (a Float64Array a variable), n, m, obs, rows, vnames,
  vx, vids, groups, unit, xn, xu, notes, gname}`: columns, a row when every variable has a value (by row, no Map); curves, each
  input's `pts` an observation, curves off the first's X read on it over the stretch they share, said; groups from `p.grp` or a
  header field `p.meta`, an input's `gv`), `mvCols`, `mvScale(C, how, names)` (columns; refuses a constant variable under unit or
  Pareto), `pcaLimits(ev, k, n, level)` (T² by the beta, Q by Jackson and Mudholkar, Box's g·χ²(h) where h₀ ≤ 0), `pca(X | {cols,
  n}, {scale, k, level, names, rows})` (`svd` of the scaled columns, `noU`; `{ev, share, cum, tot, k, r, mean, sd, f, Vc, Tc, t2, q,
  t2lim, qlim, qhow, rank}` and `V`/`T` as rows unless `rows:false`; Q 0 with nothing left), `pcaFlat` (the bench's), `PCA_LEVELS`,
  `ANA_KINDS.pca` (`cats`, `pts` a function of the layout, `heavy`; the sheet: `pc` X, `ev`, `pct`, `cum`; `vx` X (curves) or `var`;
  `mean`, `scl`, `l<a>` (Y for curves); `lx`, `ly`, `ln` (columns); `obs`, `grp`, `t<a>`, `t2h`, `qr`; per group `sx<j>` X, `sy<j>`,
  `sl<j>`; `hx`, `hy`, `hl` (named past a limit); `tlx`/`tly`, `qlx`/`qly` the limits; `zx`, `zy`, `bx`, `by`, `bl` the biplot (columns,
  60 variables at most); `report.pca {k, px, py, lay, vids, groups, curves, biplot}`, `marks`). A kind's `pts` may be a function of
  its settings (`anaInputs`); `anaPts` carries `gv` (the header field `a.p.meta`), `anaSig` reads it; `F.noMiss` hides Missing
  values; `anaDlg`'s `o.all` ticks every column of numbers. Page: `mvMetaKeys`, `mvFormHtml(p, {noScale, needGroups, open})` (`#aMl`,
  `#aMs` with `data-auto`, `#aMg`/`#aMgL`, `#aMh`/`#aMhL`), `mvFormWire`, `mvFormRead`, `ANA_FORMS.pca` (`#aMk`, `#aMa`, `#aMx`,
  `#aMy`), `pcaPlot(id, "scree"|"scores"|"loadings"|"tq"|"biplot")`, `pcaMaskOut(id)`. Analyze › Statistics › Multivariate ›
  Principal component analysis…; Help `multi`. References: `tools/ref/mv_fixtures.py` → `fixtures/mv-*.json` (scikit-learn,
  NumPy, SciPy, 40-digit mpmath), judged in `ref-test.mjs`'s Many variables section (`svd`, `sval`, `eig`, `obj`, `vec`, `fail`);
  the fuzzer's `svd.s`, `symEig.vals`, `pcaFlat`, `kmeansFrom`, `linkFlat`, `ldaFlat`, `plsFlat`, `plsCvFlat` (against scikit-learn within its reach; cross-validated predictions past the limit settled in 60 digits, `_plscv_mp`). **6.3**: `mvRows(Z, n)` (a row-major Float64Array),
  `mvD2`, `mvRenumber` (labels by the data, decision 8), `kmPP(R, n, m, k, rnd)` (greedy k-means++, 2 + ⌊ln k⌋ trials, refusing
  fewer distinct observations than k), `kmLloyd(R, n, m, C0, maxIter)` (Lloyd's with Hamerly's bounds, the lowest-numbered of equal
  centres, an empty cluster given the farthest observation), `kmeans(R, n, m, {k, seed, restarts, maxIter})` (the least within
  sum of squares of the starts), `kmeansFrom` and `silFlat` (the bench's), `silhouette(R, n, m, lab, cap, seed)` (a sample of cap
  past it), `mvPair`, `mvDist(R, n, m, metric)` (condensed; Euclidean or 1 − r, each row's deviations with its mean's rounding taken out and 1 − r as half the squared distance between the unit rows: 1e-14 of 50 digits where SciPy's pdist loses 3e-12 on rows with an offset; the fuzzer's `_link_mp` settles a disagreement), `LINK_METHODS`, `linkage(D, n, method)` (SciPy's:
  single by the spanning tree, the rest by the nearest-neighbour chain with Lance and Williams' updates; sorted and numbered by
  union–find), `cutTree(Z, n, {k | h})`, `dendroXY(Z, n)` (`{leaves, x, y}`, a ⊓ a merge, null between), `cophenet`, `linkFlat`,
  `mvClusterCols` (`cvx`/`cv`, `c<j>` the centres in the data's units, `px<j>`/`py<j>` the clusters on two variables, the clusters
  against the groups), `KM_MAX` (2·10⁵), `HC_MAX` (3000), `ANA_KINDS.kmeans` (`resIn`; `obs`, `cl` text, `grp`, `dist`, `sil`; `kc`,
  `kn`, `kss`, `ksil`; `svx<j>`/`svy<j>` the silhouettes; `kk`, `kin`, `ksi` k compared; `report.clu {k, lay, rows, vids, pair,
  scan, sil}`) and `ANA_KINDS.hclust` (`obs`, `cl`, `grp`, `lord`; `mi`, `ma`, `mb`, `mh`, `ms` the merges; `dx`/`dy` the dendrogram,
  `cx`/`cy` the cut; `report.clu {…, leaves, n, hcut, heat}`; with `p.heat` (PLOT2_SPEC 7.2, set by the report's *Heat map*) also
  `vdx` (an X)/`vdy` the variables' dendrogram (their own linkage on the scaled columns, columns of data only), `hx` (an X, the
  heights)/`hy` (the leaves' places) the dendrogram sideways, `mat` the scaled values in the dendrogram's order (row r the r-th leaf at
  Y = r + 1, X 1 … m in the variables' order, or a curve's X), `heat {vclu, vnames, m, cur, M, sym}`). A series' `gap` (true) breaks its
  line where a row is empty (`seriesSvg`).
  Page: `mvPairHtml` (`#aKx`, `#aKy`), `mvPairWire`, `mvPairRead`, `mvPairOk`, `ANA_FORMS.kmeans` (`#aKk`, `#aKs`, `#aKr`, `#aKm`),
  `ANA_FORMS.hclust` (`#aHm`, `#aHd` (1 − r off for Ward's), `#aHc` with `#aHk`/`#aHh`), `cluPlot(id, "dendro"|"clus"|"sil"|"scan")`,
  `cluPut(id)` (a categorical column `Cluster (<name>)` at the end of the data's sheet, a record entry), `heatDendro(id)` (the heat map:
  `p.heat` set and worked out once, then a figure of the variables' dendrogram above the map, the observations' to its left with
  `revX`, the map a graph of the analysis's matrix in cool to warm about 0 (`matRng`), X shared down the column and Y along the row, the
  axes' limits at the cells' edges, the names along the map's X and the dendrogram's Y (a matrix's axes take names, `catsOf`); one
  undo step). Analyze › Statistics › Multivariate › k-means clustering…, Hierarchical clustering….
  **6.4**: `lda(C, gi, G, {priors: "prop"|"equal", names, cov})` (the within-group deviations whitened by their own SVD, each
  variable by its pooled SD, the group means' spread by a second SVD: `{G, p, n, q, ng, pri, mu, mean, sd, ev (of W⁻¹B), wl, bart
  [{x2, df, p}], raw, cst, std, struct, scores, cen, cf, c0 (Fisher's), post, pred, loo, ploo, uni [{L, F, p}]}`; S_w = W/(n − G),
  `cov:"n"` W/n for the bench (scikit-learn 1.9's); the sign rule on the standardised coefficients; the posteriors about the overall
  mean; leave one out by Sherman and Morrison on vectors, a group of one leaving with its row; refusals in words: one group, n − G
  below the variables, a variable that does not vary within the groups, dependent variables), `ldaFlat` (the bench's),
  `ANA_KINDS.lda` (`cats`, `resIn`; refuses the curves layout naming PCA; `mvTable`'s `graw` and `gorder` the groups' keys and order,
  `freqLevels` their order; the sheet: `gname`, `gn`, `gpri`; `var`, `vmean`, `m<g>`, `wl`, `wf`, `wp`; `fn` X, `fev`, `fpct`, `fcum`,
  `fcc`, `fwl`, `fx2`, `fdf`, `fp`; `cvar`, `rc<k>`, `sc<k>`, `st<k>`; `gf<k>`; `kvar`, `kf<g>`; `ct`, `cp<h>`, `cc` and `lt`, `lp<h>`,
  `lc` the tables; `obs`, `grp`, `pred`, `loo`, `pp<g>`, `cs<k>`; `dx<g>` X, `dy<g>` a curve a group; `cx`, `cy`, `cl` the means;
  `report.lda {q, G, px, py, rows, vids, acc, accL, groups}`). Page: `mvFormHtml`'s `noLayout`, `ANA_FORMS.lda` (`#aMg` needed,
  `#aDp`, `#aDx`, `#aDy`), `ldaPlot(id)`. Analyze › Statistics › Multivariate › Discriminant analysis….
  **6.5**: `PLS_ALGOS` (`nipals`, `simpls`), `PLS_CV` (`loo`, `blocks`, `venetian`), `PLS_MAX` (15), `plsDot`, `plsTop(M)` (the
  first eigenvector of a small symmetric matrix), `plsCore(Z, Yz, A, n, algo)` (on scaled columns: NIPALS as scikit-learn's at its
  limit, each weight the first left singular vector of XₖᵀYₖ, X and Y deflated by each score, the rotations r_a = w_a − Σ(p_iᵀw_a)r_i;
  SIMPLS from what is left, X deflated along each loading and Y by each score, S worked out afresh, r made orthogonal to the
  loadings taken and the score X₀r itself made orthogonal to the earlier scores, r following, so T = X₀R; the sign rule on each weight;
  `{W, T, P, C, R, ssx, ssy, stop}`), `plsFit(Xc, Yc, {algo, a, scale, names, ynames, zeroOk})` (refusals in words: fewer than three
  observations (two for a fold's rest, `zeroOk`), a response of one value; `mvScale`'s `zeroOk` divides a constant variable by 1;
  `{…core, A, n, p, q, xm, xf, xsd, ym, yf, ss0x, sst, algo}`), `plsCoef(F, a)` (`{B, b0}` in the data's units), `plsPredict(F, a,
  Xc, m)`, `plsVip(F, a)` (Wold's), `plsFolds(n, cv)` (decision 7: never random), `plsCv(Xc, Yc, {algo, scale, amax, cv})` (each
  fold's model made again on the rest, its own means and scaling; a rest no component can be made of predicts its mean; `{A, pred,
  press, folds}`), `plsFlat`, `plsCvFlat` (the bench's, in scikit-learn's layouts). `ANA_KINDS.pls` (`cats`, `resIn`, `pts` for
  curves, `heavy`; columns: `p.y` the responses' ids, a row with every variable and no response predicted, one with some responses
  left out; curves: each input's `sv` (its value of the series variable, `anaSeriesOf`, named `svn`, `svu`) the response, a curve
  with none predicted; the number of components `p.ncomp`, else the least RMSECV (several: the greatest mean Q²); the sheet: `nc` X,
  `r2x`, `rc<k>`, `rv<k>`, `ry<k>`, `q<k>`; `vx` X (curves) or `vi` X and `var`, `b<k>`, `vip`, `w<a>`, `pl<a>`; `iy`, `ib`; `obs`,
  `ym<k>`, `yf<k>`, `yv<k>`, `ef<k>`, `ecv<k>`, `t<a>`; `mfx<k>`/`mfy<k>`, `mvx<k>`/`mvy<k>`, `lx`/`ly` measured against predicted;
  `sx`, `sy`, `sl` the scores; `pobs`, `pp<k>` the predictions; `report.pls {A, used, lay, q, ynames, curves, vids, npred, rows, prow,
  two}`). `anaPts` and the worker carry `sv`, `svn`, `svu`; `anaSig` reads the series. Page: `mvFormHtml`'s `noGroups`,
  `ANA_FORMS.pls` (`#aPy` with `aPy_<id>` ticks, the last column ticked by default, `#aPs` how many curves have a value, `#aPa`,
  `#aPk`, `#aPm`, `#aPc`, `#aPf`), `plsPlot(id, "mp"|"rmse"|"coef"|"vip"|"scores")`. Analyze › Regression › PLS regression…
  , and Analyze › Regression › PLS regression….
- **3D graphs** (PLOT2_SPEC 7.8, `ux/spec/D3_SPEC.md`): the pure `==D3:START/END==` block (after MV; loaded by `tools/ref/run.mjs`):
  `D3_AZ` (−60), `D3_EL` (30), `D3_ASP` (1, 1, 0.75), `D3_DIST` (3), `d3Basis(az, el)` (the screen's right `r`, up `u` and towards the
  viewer `e`, the rows of Rx(el − 90°)·Rz(−az − 90°)), `d3Frame(o, L, T, pw, ph)` (`o` {az, el, persp, asp, rx, ry, rz}: the box's half sizes
  `hs` (a half diagonal of 1), the scale `k` that fits the circle about the floor across and its tilt with the height up, so the box keeps
  its size while it turns about the vertical, smaller by D/(D − d) in perspective; `{k, cx, cy, B, hs, rg, persp, D, az, el}`), `d3Norm`,
  `d3Proj(F, u, v, w)` (`[x, y, depth]`, the depth larger towards the viewer, perspective s = D/(D − depth)), `d3Fwd`, `d3Edges(F)` (X and Y
  numbered along the floor's edges nearer the viewer, Z up the vertical edge furthest left on the screen, each with `out`, the unit vector
  away from the box's middle; the back walls `back {x, y, z}`; the edges on two back walls `rear`, the rest `front`), `d3Cells(F, X, Y, Z,
  nx, ny, step)` (the vertices at the cells' centres, every step-th row and column; a cell with a corner missing or outside the ranges left
  out; one whose projection is not convex split along its first diagonal; `{n, P (4 pairs a polygon), nv, dep, val, ri, ci, ri1, ci1, tri}`,
  counted first so the arrays are no longer than the polygons), `d3Count` (how many cells would be drawn), `d3Places(F, x, y, z, n, step)`
  (many points as `d3Fwd` places each, in arrays, `at` which of them),
  `d3Fit(items, k, c, kmax, c0, B0, B1)` (the largest scale, at most kmax, and the centre nearest c0 at which every box hanging from a
  point c + k·a is inside the area), `d3Order(dep)` (the painter's order, ties in their order; past 4096 by radix on the doubles' bits), `d3InvBilin`, `d3Inside`, `d3Flat` (the
  bench's). The page (before `buildPlot`): `D3_SURF` (map, mapmesh, mesh, lines), `D3_PROJ` (none, lines, map), `D3_BOX` (full, back, none),
  `D3_VIEWS`, `D3_BUDGET` (40 000), `D3_LIVE` (20 000), `D3_TURN` (160 000), `D3_TURNP` (60 000), `d3Wrap` (an angle into [−180°, 180°), left alone when it is), `d3Opts(cfg)` (the
  graph's `d3` `{az, el, persp, box, surf, proj, grid, asp}`, junk read as the defaults or held to its range), `d3Cols`/`d3ColOf` (the colour
  map's colours as strings), `d3Svg(o)` (from `buildPlot` for the layout `3d` with a matrix: the title, the colour bar (its room its
  numbers' widest), the frame, each axis's numbers as many as its edge has room for (`ticksOf`) and its title along its edge (`labsOf`),
  fitted with the box by `d3Fit` (the fit of a drag's start kept while it lasts, `S.d3drag.fit`); the back walls `[data-d3wall]` and their
  grid `[data-d3grid]`, `[data-d3rear]`; the scene `sc` (the floor's contour lines or colour map when `proj` and seen from above, the floor
  then half the values' height below them unless Z is typed; the cells from `d3Cells`; their order) drawn live into a canvas in a `foreignObject[data-d3cv]`, in a picture (another graph's, the
  away window's: `S.gctx`) as `image[data-d3img]` by `d3Raster`, in an export as `g[data-d3surf]` of paths up to `D3_BUDGET` and past it an
  image (`S.d3Rasterised`, `d3Note()` in the export's message); the front edges `[data-d3front]` (or the axes' `[data-d3axes]`), the ticks
  `[data-d3ticks]`, the numbers `text[data-d3num="k:v"]`, the titles `[data-axtitle="x|y|z"]`, the bar `[data-d3bar]`; `geo.d3 {F, dv, rx,
  ry, rz, mat, autos, coarse, sc}` with `heat` and `dist`), `d3Draw(ctx, sc)` (each cell stroked in its own colour against seams, not while
  turned: `sc.fast`), `d3SvgOf`, `d3PaintLive` (after `renderPlot`'s innerHTML: one canvas for good, `D3CV`, put in the new SVG and left as it is when the
  scene on it is the one to draw), `d3Hit(G, x, y)` (the frontmost cell under a point, its X,
  Y and Z bilinear from its corners, or barycentric in a folded cell's triangle; the readout), `d3SetView(az, el, how, burst)` (one undo
  step, a burst of keys one, a log line), `setD3Key`, `d3DragTo` (the angles follow the pointer a frame at a time, Shift to 15°),
  `d3MenuItems` (the graph menu's *3D*: View with `D3_VIEWS` and *Angles…* `d3AnglesDlg` (`#d3Az`, `#d3El`), Perspective, Surface, On the
  floor, Box, Grid on the walls, *Proportions and ranges…* `d3BoxDlg` (`#d3Pa`, `#d3Pb`, `#d3Pc`, `#d3xa`…`#d3zb`), Colour map, As a map). The
  plot's pointerdown starts `S.d3drag` on a 3D graph in the tools that read or zoom, its pointerup saves the turn or, a second click within
  450 ms, the first view; the wheel does nothing there; `graphKey`'s arrows turn it 5° (Shift 15°) as a drag would, 0 the first view;
  `onGraphDouble` the first view. `plotCfg` keeps a matrix's layout `3d`; `MAT_KINDS`' *A 3D surface* (`plotMatrix(sid, "3d")`, the matrix
  window's Plot button, Image › Plot as graph), the map's *A 3D surface*; the Format pane's Layout page (`#pdD3az`, `#pdD3el`, `#pdD3s`,
  `#pdD3f`, `#pdD3c`, `#pdD3b`, `#pdD3g`, `#pdD3p`; `pdSet`'s `d3.` paths), the layout list offering 3D for any graph (7.8b); `d3` in
  `FMT_KEYS`, `z` in `AX_ALL` (`ax.z` its title and typed range), `AXN`, `helpFor` (`d3`). `graphDrawable()` (a matrix or points) is what the
  exports, *Copy the graph as a picture* and a graph's ⋯ menu ask (they asked the active column's points, so a matrix's graph could not be
  exported from a project with no column). **Large surfaces** (23.12, D3_SPEC): more cells than `D3_BUDGET` (`D3_LIVE` while turned) are
  no polygons: `sc.dense {F, X, Y, Z, nx, ny, step, floor}`, `sc.cells {n, dense: true}`, drawn by `d3DrawDense(ctx, sc)` through the pure
  `d3Pixels(F, X, Y, Z, nx, ny, {x0, y0, w, h, s, step, col, lo, hi, floor, buf})` (`{col, id, zb, n}`: two rows of vertices at a time from
  the nearest, a depth a pixel, a cell under 4 px wide filled a column of pixels at a time, a pixel at least, and in each column the
  stretch already covered skipped) and `d3Down` (brought down from twice as fine), in bands of 4 million pixels; the mesh by `d3DrawMesh`
  (every k-th row and column, 5 px apart or more, hidden by `zb`; an outline on `mesh`); `sc.hit` the cell in front at each pixel, which
  `d3Hit` reads. While turned, every k-th row and column past `D3_TURN` (`sc.coarse`, `geo.d3.coarse`), the arrays reused (`D3BUF`). The
  live scene is kept (`D3KEEP {key, sc}`, the key everything it is made of) so a redraw that changes nothing of it takes 4 ms; `d3LetGo()`
  drops all of it (no 3D graph in front, another project). `d3FloorLines` keeps a matrix's contour lines (`D3FLOOR`, by its values).
  `tools/ref/plot2_d3.py` → `fixtures/plot2-d3.json`; ref-test's `d3Proj`, `d3Depth`, `d3Cells`,
  `d3CellVal`, `d3Order`; the fuzzer's `d3Flat`. **Points and traces** (7.8b; before `d3Svg`): `d3Curves(o, dv, cfg, pal, forExport)` (the
  curves `buildPlot` hands over, `o.curves` `[{c, act, pts}]` (the active curve and those drawn with it): each with a Z column (its series'
  `zcol`) its points as arrays (`pts`, `A` from `d3Pts(pts, zd)`, kept by the points, `D3PTS`), or for a `tmap` curve `triMapOf`'s triangles (`tri`); with none on any curve each a trace
  of the waterfall at `mapRows`' place (its order, or the series variable at real spacing, `rows`); one rule: a graph with a Z column on any
  curve is a graph of points, and a curve without one is left out (`left`, said under the graph `[data-d3left]`); `anyZ`, `sty` each
  curve's style and name, the ranges `x`, `y`, `z`, `zc`), `d3Items(F, K, dv, sc, many)` (each piece with its depth: `poly` a
  triangle coloured by its corners' mean Z, `seg` a segment of a line (joining the points in the order the curve's line joins them in 2D)
  or a drop line to the floor (`dv.drop`), `sym` a symbol in the curve's colour or by Z (`dv.zcolor`), `trace` a waterfall's line (`px`, `py`, `at` the points in `pts`) with
  its curtain to the floor (`dv.fill`, `base`); past `many` points (`D3_LIVE`, an export `D3_BUDGET`) the symbols are `sc.many`, arrays of
  those not hidden under others (`d3Seen`), after the items in the order (`sc.ni`), laid into pixels when nothing lies between them
  (`d3DrawMany`: `d3Mask`'s masks through the pure `d3Lay`), lines and traces what shows per half pixel (`d3Thin`), one drop line a
  place on the floor), `D3SYM` (a symbol's path per kind and size), `d3DrawItem`/`d3SvgItem` (`path[data-d3sym]`,
  `[data-d3trace]`, `[data-d3curtain]`). `d3Opts` reads `drop`, `zcolor`, `fill` (true only). `d3Svg` takes `curves`: the cells and the
  items in one painter's order (`sc.nc` cells first, then `sc.items`), the axes' titles from the curve's X and Y and its Z column's name,
  or for a waterfall the series (`seriesLabel`) or *Column* up the side, its Y numbered by the columns' names in their order
  (`catY`, `tlab`), a colour bar for a surface through points or points coloured by Z, a legend of the curves past one
  (`[data-legd3]`, a symbol or a line as drawn); `d3Draw` while turned puts round symbols of one colour one after another into one path
  (20 000 points at 30 ms a frame). `d3Hit` finds a point (within its radius) or a trace's point (6 px) first: the readout says its column,
  its values in their units and its row, and `seriesAt` gives its curve (its right-click). `d3MenuItems` adds, without a matrix, *Drop
  lines*, *Colour by Z*, *Filled to the floor* and *Up the side* (`MAP_Y` and `mapSeriesItem(cfg, ro)`, the series variable's submenu the
  map's menu shares); the Format pane's Layout page offers 3D for any graph (`#pdD3dr`, `#pdD3zc`, `#pdD3fl`). Plot setup's kinds under
  *3D* (`PLOT_DLG_SEP`): `scatter3`, `line3`, `surf3`, `wfall3` (`D3_KINDS` their curves' type; `MORE_KINDS` the three needing a Z;
  `PSU_KROLES` X, Y, Z or X, Y); one rule for a kind's type and layout, `psuType(k)` and `psuLayout(k)` (a layout's own, `3d` for the 3D
  kinds, none for a plot type), read by the preview, `psuApply`, `psuTrellis` and `psuSetGraph`; `psuTm(st)` (a column marked for a
  curve's third column is its Z where the kind has a Z, a map's or a 3D graph's, else its colour; the grid and `tmOn` read it: ticking Z
  for a 3D kind had marked a colour). Plot › Plot selected' *3D points* (`d3From(cids)`: each two columns a curve and its
  height, else Plot setup on the kind) and, with several, *3D waterfall*.
- **Worksheet** (`renderWs`, `setupWs`): a spreadsheet grid as in Excel, with Origin's label
  rows. Columns have fixed widths (`WS_W`, 100 px; `p.wsw[colId]` when dragged or autofitted by
  a double click on the header's edge, `wsSetWidth`, `wsAutofit`), never stretched to the
  window: empty "phantom" columns and rows fill the rest, and typing into one makes a column.
  Under the letters come Long Name, Units, Comments and F(x)= (rows -4 … -1, `WS_LABS`,
  `WS_TOP`, typed into like any cell) and a Sparklines row; Long Name, Units and F(x)= always
  show (the user chose one visible formula row over formulas that appear only in cells; the
  corner's ⋯ lists F(x)= ticked and fixed), Comments and Sparklines when the corner's ⋯
  (`[data-wsrows]`, `wsRowsMenu`) shows them, per project and browser (`wsRowsPref`/
  `wsRowsSet`, `kurve.wsrows`); `wsLabShown`, `wsLabRows`, `wsLabSnap` keep the selection off
  the hidden ones. **Header fields** (roadmap 7, slice 2; the ⋯'s *Header fields*, `meta` in
  `wsRowsPref`, offered while a column of the sheet has `meta`): `tr.meta` rows after the label rows,
  one per field (`wsMetaAll(m)`: the Original view's columns' `c.meta` keys, those that differ first, then the most common;
  `WS_META_MAX` 8 shown), each column's value as written (`wsMetaVal`), read only and outside the
  selection (a press on them is ignored); the field's name `th[data-mkey]` opens `wsMetaItems(k)`:
  *Use as the series* (`setSeries({mode:"meta", key})`, one undo step; disabled unless `metaKeys`
  lists it), *Copy the row*, *Hide the header fields*. Data rows are 22 px unless sized: the line under any row number (`.rzr` in
  `th.rh`, `data-rzr`) drags every data row of the sheet to one height (18 to 160 px, the line
  following the pointer), a double click on it gives 22 again; `p.wsrh` (`{sheet: px}`, saved
  as `wsw` is, `wsRowH`, `wsSetRowH`, the CSS variable `--ws-rh` on `#ws`), the label rows keeping
  theirs. A value typed into a cell that starts with `=` (`=log10(B1)`,
  as in a spreadsheet) moves to the column's F(x)= row, still being typed (`wsCommit` →
  `wsEditFormula(ci, init)`), with a toast that a letter is the whole column.
  **Formulas** (the F(x)= row, or "Set column values…" in the column and cell menus): a
  column computed row by row from others, `c.fx = {src, refs}`: the formula as typed and the
  column id each letter meant, so inserting or deleting a column never makes it read the
  wrong one (`fxShow` writes it with today's letters). Letters are columns, `x` the row's X,
  `i` the row number; `col(B)` and a leading `=` are accepted; the arithmetic is
  `compileExpr`'s, so nothing else can run. **Since SHEET_SPEC 3.1** it is the worksheet's grammar
  (rows `B[i-1]`, aggregates, conditions, text in quotes, other sheets, the project's constants; see
  Numerics): `refs` maps each name as typed (`B`, `Sheet2!B`) to a column id, or to `"k:" + id` for a
  constant; `fxSheetByName` (exact, else spaces and capitals ignored when one fits), `fxSheetRef` (a
  name bare or in single quotes), `fxShow` (each name as it is now: a letter, `'Sheet 2'!C`, a
  constant's name). `fxEval` builds `V`/`T` (a column's text cells past its last number counted, `txtLen`)
  and calls `fxRun`. **Constants** (`p.consts`, `[{id, name, v, unit, note}]`, in `UNDO_KEYS` and
  `UNDO_BYID`, merged constant by constant across tabs in `mergeProj`): `CONST_NAME`, `constList`,
  `constById`, `constByName`, `constNameWhy` (a column's letters, a cell, x, i, y, a built-in name, taken),
  `constClean` (in `migrate`), `constReaders`, `constTxt` (a value with every digit it has and none it
  has not), `constDlg` (Data › Columns › Constants…: `#kRows` rows `#kN_<i>`, `#kV_<i>`, `#kU_<i>`, `#kT_<i>`,
  `[data-kdel]` (a constant in use deleted by a second press, `#kHint` saying who reads it), `#kAdd`;
  Done refused while a row is wrong), `setConsts(list)` (one undo step, a log line naming each change,
  the formulas worked out again); the report's Method lists the column formulas and the constants
  (`methodLines`). `fxParse` (with errors in words: an unknown name,
  a cell reference like `B2`, a column using itself), `fxEval`, `recalcFx(p)` (every formula
  column after the ones it uses; a circle or a deleted input is an error in `FX_ERR`, shown in
  the header and the F(x)= cell), `setColFormula`, `wsFxHint` (the live check while typing).
  Values live in `c.data` and are computed again by `save` (whenever `cols` is saved) and
  `normalize`. A computed column is not raw data: `rawCols` and the fingerprint leave it out,
  and it cannot be typed, pasted or filled over. **Fill** (`wsFillPlan`, `wsFill`,
  `wsFillDrag`, `wsFillDbl`, `wsFillCtrl`): the square on the selection's corner (`td.fh`)
  drags down or right; two or more numbers continue their least-squares line, one number or
  text is copied, Ctrl swaps the two; a double click fills down as far as the column beside
  goes; Ctrl+D and Ctrl+R copy the first row or column. Computed cells are never written, nor
  values while the raw data is locked (one undo entry); labels fill right. **The Fill dialog** (`openFillDlg(kind,
  {col})`: a column's Fill column with, a cell's Fill (`fillMenuItems`), Edit › Fill; it is
  not on the bar, since a fill is done to a column): `FILL_KINDS` (series, growth series, evenly between two values, row
  numbers, repeat a list, random numbers with `FILL_DIST`, continue the trend), where
  (`fillTarget`: the selection, or the rows of the longest column; a column holding values
  there, chosen from one cell, gives way to a new one, with a role), `fillPlan(v)` (the
  dialog's values to `fillSeries`, the writes, the values `replaced`, or when locked the cells
  `skipped`, every refusal in words), the preview (cells, values, `fillSpark`), `doFill` (one undo entry, a
  raw-data record entry and a log line naming the fill and its seed); settings kept in
  `kurve.fill`. **Sort** (`S.wsSort`, `wsOrder`,
  `wsSortBy`) is the view only: `m.ord`/`m.inv` map sheet rows to data rows (`wsDR`), row
  numbers show the data row, and the data keep their recorded order; paste and fill ask to
  unsort first. **Find** (Ctrl+F, the search button; `wsFindOpen`, `wsFindRun`, `wsFindGo`,
  `S.wsFind`): every cell containing the text, labels included, marked `td.hit`; Enter,
  Shift+Enter and F3 step through them. `wsModel()` is the sheet (`S.wsm`: columns, row count, phantoms);
  rows are virtualised (`wsRows`, drawn around the scroll position), and past `WS_CWIN` (40)
  columns the columns too (`wsColWin`, `S.ws.cwin` `{a, b, lw, rw, x0, x1, span}`: the columns
  about the view, a spacer cell and `<col>` either side for the rest, so every column keeps its
  place; `wsTable(m)` draws the table, `wsView()` is what a scroll needs: the columns again when
  the view comes within 160 px of their edge, `wsColsOut`, else the rows; `wsRowHtml` draws a
  row's cells for the window); a column's sparkline is made only when its row is drawn
  (`wsSpark`, the model's `mkSpark`). `S.ws` is the selection
  (`{r, c, ar, ac}`: the active cell and the anchor of a range, plus `extra`, `win`, `edit`).
  Click, Shift+click, drag, a header or row number, the corner; arrows, Shift+arrows,
  Ctrl+arrows, Home/End, Ctrl+Home/End, PageUp/Down, Tab and Enter move as in Excel (after a run
  of Tabs, Enter goes to the next row in the column the Tabs began from, `S.ws.tabFrom`, the
  `how` of `wsMove`); typing starts an edit (an input method's `Process`, `Dead` or composing
  key opens the box empty for its text), F2 or a double click edits in place, Esc cancels,
  Delete clears (`wsBeginEdit`, `wsCommit`, `wsSetCell`: a label, a value, or `correctCell` for
  a recorded value when locked). An edit (`S.ws.edit`) remembers its column by id (`cid`) and
  its data row (`k`), and `wsSetCell` writes there in the sheet as it is now (`wsLive()`: the
  model is made again when the project object is not the one it was made from, `m.p`), so a
  delayed save landing while the next value is typed loses nothing. A value that is not a
  number stays in the box, marked `.bad`, on Enter, Tab or an arrow (Esc gives the cell back);
  left by a click elsewhere, the cell keeps its value and a toast names what was not taken.
  A drag held past the grid's edge (a range, the letters, the row numbers, the fill handle) scrolls
  it, faster the further out and on while the pointer is still, the selection or the fill
  following the edge cell (`wsAutoScroll(step, axes)`: `move`, `clamp`, `stop`).
  `renderWs` puts a spacer as tall as the rows into the body before restoring the scroll, so a
  redraw never jumps to the top; `wsRows(false)` redraws only when the view leaves the rows
  drawn (at either end of the sheet the margin does not apply). A sheet taller than `WS_PMAX`
  (15 000 000 px; browsers lay out nothing taller than about 2²⁵ px) scrolls in proportion:
  `wsScroll(m)` gives `{rowH, R, H, V, P, k}`, `wsVT(box, g)` the view's top in rows' height,
  `wsPhys(y, g)` the scroll position for one, and `wsRows` places the rows drawn where the view
  is (and redraws on every scroll); every row-to-scroll conversion (`scrollRow`,
  `wsEnsureVisible`, the scroll handler, `wsSetRowH`) goes through them. A double click is read from
  the press itself (`e.detail === 2` in the mousedown: a cell opens, a resize edge fits, the
  fill handle fills down), the `dblclick` listener kept as a fallback (`S.ws.dblAt`); a cell's
  first press is remembered (`S.ws.press`: its cell, whether on the fill handle, where and
  when), and a second press within 800 ms and 4 px acts on that cell, whatever is under the
  pointer after the first press scrolled a half-hidden cell into view. An edit
  outlives the rows drawn, as a spreadsheet's does: scrolled away, its text waits in `S.ws.edit`
  (`wsRows` moves the focus to the grid first), the grid takes the keys (Esc cancels, Enter, Tab
  and the arrows enter it, anything typed brings the cell back and goes on in it), and leaving
  the grid enters it. A move by
  the keys records `S.ws.want`: for 0.6 s the scroll handler brings that cell back if a scroll
  already under way (the wheel's smooth scroll) lands elsewhere; turning the wheel, or any
  new selection (`wsSelect`), clears it. Clicking
  a column letter, a row number, the corner or Ctrl+A makes the first cell the active one, as
  in a spreadsheet. `flushEdits` (on `pagehide`, `beforeunload` and the page hidden) enters a
  value still in its box and saves a delayed save at once, so leaving the page loses nothing. **Inserting and deleting**, where Excel has them: `wsInsertItems()` (the cell menu's
  Insert, the bar's `#addColBtn` "Insert", Edit › Insert: Row above, Row below, Column to the
  left, Column to the right, A column at the end, A sheet) and `wsDeleteItems()` (Delete:
  Rows…, Columns…); the column menu's Insert a column to the left / right and Delete; Ctrl+Shift+=
  and Ctrl+− in the grid (whole columns selected, `wsWholeCols`: columns; else rows). Rows:
  `wsRowsEdit("insert"|"delete", below)` (as many as are selected, above or below them;
  unlocked and unsorted only; refused past the data's end, where rows are empty already) moves
  every recorded column and, through `remapRawRows(p, fn)`, what names a raw row (masks,
  corrections, a peak label's `row`, a set's `ex` and `mem`, `S.sel`); one undo entry and a
  record entry. Columns: `wsInsertCols(side)` (as many Y columns as are selected, beside them on
  the sheet, the new ones selected, a toast with Undo), `deleteCols(ids)` (`wsDeleteCols`; one
  undo entry and a record entry; one column is always left). Copy and paste are TSV (`wsCopyText`, `wsPasteText`, the label rows
  included; a block pasted from A1 into an empty sheet is read as an import reads it, and with
  no X-like column, `detectRoles`, every pasted column is a Y and the sheet's empty X column
  moves after them, since `migrate` keeps an X column in every project). The bar above shows the cell's address (`#wsAddr`) and the **formula bar** (`#wsVal`:
  `#wsValIn` is typed into as Excel's, `wsBarBegin`, `wsBarEnd(dr, dc, stay)` (a computed
  column, or the F(x)= row, sets its formula through `setColFormula`; a value that is not a
  number is refused in `#wsValHint`), `wsBarCancel`), the alignment buttons (`#wsAlignSeg`,
  `wsAlignBar`), Plot (`#wsPlotBtn`: the quick list for the selected columns, or Plot setup
  with none, see Graphs), the lock and + Column, which lose their
  words in a worksheet narrower than 560 px (the `wsheet` container), the foot
  Count, Sum, Average, Min and Max of the selection (`wsStats`). Right-click is `wsCellMenu`
  (anchored by `pointerAnchor(x, y)`). `wsLetter(i)` names columns A…Z, AA…. The F(x)= cell
  opens for typing on one click (`wsEditFormula(ci)`). **Moving columns**: a mousedown on a
  letter of a whole-column selection starts a `colmove` drag (`body.colmoving`, `.wsmovebar`
  where they land, `wsMoveMark(x)`), and the column menu's Move (`colMoveItems`, Left, Right,
  To the start, To the end; `colMenuTargets` is the selection or the column) calls
  `wsMoveCols(ids, dir)` → `moveColsBefore(ids, beforeId, pad)`: this sheet's raw columns reordered
  among `p.cols` (other sheets' and derived columns keep their slots: writing the whole list from
  one sheet's left holes in it and froze the worksheet, the user's report of 25.11), `pad` empty Y
  columns put before the moved ones when they go past the last column into the empty ones (a drag
  onto them, `wsMoveMark` no longer stopping at the last; the menu's Right from the last column), a Y whose nearest-left X would change gets its
  `xcol` pinned (and a redundant one dropped), the selection kept, one undo entry,
  `recordRaw` (the order is part of the fingerprint) and a toast with Undo. **Alignment**:
  `p.wsAlign` (`{colId: "l"|"c"|"r"}`, in `UNDO_KEYS`), `wsSetAlign(ids, a, toggle)` (the same
  button again clears it), `wsSelAlignIds`, `colAlignItems` (the column menu's Align); cells
  take `.al-l`/`.al-c`/`.al-r`. **Hiding** (Excel's Hide and Unhide): `p.wsHide` (`{cols:[column
  id], rows:[data row]}`, in `UNDO_KEYS`), a view only (hidden values are plotted, fitted and
  exported). `wsHideOf(p)` (cleaned of what is gone), `wsHideCols`, `wsShowCols(ids|null)`,
  `wsHideRows`, `wsShowRows(rows|null)`, `wsHideSave` (one undo entry, a log line, a toast with
  Undo), `hideItems()` (Data › Hide, the cell and row menus; the column menu has Hide,
  Show beside it, Show every). A hidden column stays in `wsModel`'s columns as
  `{hidden:true, w:WS_HIDW}`, a 6 px marked strip (`th.ch.hidc`, `td.hid`) so the letters keep
  their places; `wsMove` and `wsSelect` step over it (`wsVisCol`), and a double click on it shows
  the run of hidden columns there. Hidden rows leave `wsOrder`'s `ord` (`inv` null for them,
  `nd` the data's rows, `n` those shown, `hidR`), so `wsDR` maps around them; the row after them
  is marked (`th.rh.hidab`, `wsHiddenAbove`) and a double click on its number shows them. The
  address (`wsBar`) names the data row, as the row number does. The foot says how many are
  hidden, with Show. **Filters** (SHEET_SPEC 3.3; a view, as hiding is): `p.wsFilter` (`{sheetId: {colId:
  condition}}`, in `UNDO_KEYS`), the conditions of the ANA block's `FILT_OPS` (`{vals: [cells]}` or `{c1, c2?, join}`;
  `filtCell`, `filtRule`, `filtCond`, `filtRows(cols, conds, n)`, `filtList`, `filtText`, `filtAll` (several columns'
  words, a column's own *or* bracketed), `filtNum`); `filtRuleOk`, `filtOk`, `filtClean` (in `migrate`), `filtOf(p, sid)`
  the one reader, `setFilter(sid, colId|null, cond|null)` the one writer (one undo step, a log line, a toast with Undo).
  The rows hidden are worked out when the filter changes, and kept (`S.wsFilt`, per project and sheet, `filtState`:
  `{hide (a byte a row), hid, n, stale, conds, ordFor}`; `filtEval`, `filtSame`): a value typed that would fail it stays in
  view, the state `stale` (said once by a toast, the funnels and the foot in the warning colour) until `filtReapply`; undo and
  redo clear the cache, so the view comes back with the data. `wsOrder` leaves them out as hidden rows (`m.filtR` the mask,
  `m.filt` the state; filtered alone, the order is made once and kept in `ordFor`). The header's funnel (`[data-filt]`,
  `.flt`, `.old`), the foot (`.wsflt`, `#wsFiltRe`, `#wsFiltClr`), `filtBlocks(m, what)` (paste, fill, the fill dialog
  and rows inserted or deleted: *Clear the filter first*), `filtValues` (a column's distinct cells and counts, null past
  200), `filtDlg(id)` (`.fdlg`: `#fdOn`, `#fdMv`/`#fdMc`, `#fdQ`, `#fdAll`, `#fdNone`, `#fdV_<i>`, `#fd1Op`, `#fd1A`,
  `#fd1B`, `#fd1Pct`, `#fdJoin`, `#fd2…`, `#fdN` counting the rows it would show), `filterItems(id)` (Data › Filter and the
  column menu's Filter). An analysis made on a filtered sheet: `anaDlg`'s `#aWhere` (ticked for a new one) puts the
  conditions in `a.in.where`, copied; `anaInputs` keeps the rows they pass on the data as they are, with a note (*Rows
  where …*), `anaSig` reads the columns they name, `runAna` says when one has gone, `anaClean` drops junk.
  **Conditional formatting** (SHEET_SPEC 3.4; a view kept with the project): `p.wsCf` (`{colId: [rule]}`, in `UNDO_KEYS`),
  the ANA block's `cfEval(v, t, rules, n)` (a fill a row: `{kind:"scale", pal:"seq"|"div", lo?, hi?, mid?}` in `CF_STEPS` (7)
  steps `s0`…`s6` or `d0`…`d6`, the median (or `mid`) at `d3`, a column of one value in the middle; `{kind:"hi", op (a
  filter's, or `dup`/`uniq`), …, fill}` with one of `CF_FILLS`; the first rule that has something to say decides) and
  `cfText`; `cfRuleOk`, `cfClean` (in `migrate`), `cfOf(c)` the one reader, `setCf(colId, rules, did)` the one writer (one
  undo step, a log line *put a colour scale on column B*, a toast), `cfFills(c, n)` (memoised in `CFM` by the values'
  array, the rules and the text map), `wsModel`'s `q.cf` and `wsRowHtml`'s `td.cf-<fill>` (`:not(.in)`, so a selected
  range shows the selection; a single active cell keeps its fill under its edge). Fills are tokens mixed from `--panel`
  (`--cf-red` … `--cf-grey`, `--cf-s0`…, `--cf-d0`…), so each reads in both themes and styles (contrast-test: words on
  each 4.5:1 or more). Dialogs: `cfScaleDlg(id, idx)` (`#csPs`/`#csPd` with `cfStrip`, `#csLo`, `#csHi`, `#csMid`, `#csN`),
  `cfHiDlg(id, idx)` (`#cfOp`, `#cfA`, `#cfB`, `#cfPct`, `cfSwatches` radios `cfF_<fill>`, `#cfN` counting the cells),
  `cfManageDlg(id)` (`#cfRows`, `[data-cfup]`, `[data-cfdn]`, `[data-cfed]` opening the rule's own dialog, `[data-cfdel]`);
  a new rule goes first; `cfItems(id)` (Data › Conditional formatting and the column menu's). Not in the check code, the
  CSV or the report.
  **Reshaping** (SHEET_SPEC 3.5; Data › Reshape): ten analysis kinds in the ANA block, each `rsKind(kind, label, base, help)`
  (`cells:true`) over `RS_FN`: `rsStack`, `rsUnstack`, `rsSplit`, `rsPivot`, `rsReduce`, `rsDedup`, `rsSort`, `rsTranspose`,
  `rsJoin`, `rsAppend`, on inputs of row-aligned cells (`{id, name, unit, role, sheet, sheetName, cells, rows, order}`), with
  `rsKey` (1 and "1" two keys, every empty cell one), `rsCmp` (numbers, then text by `RS_COLL`, then empty), `rsAgg`
  (`RS_AGGS`: count, sum, mean, SD, min, max, median, first; Neumaier sums), `rsLevels` (a categorical order, first seen, or
  sorted), `rsTolKeys` (numbers equal within a tolerance by sorted runs), `rsName`, `rsCol` (`cells:true`, which `anaWrite`
  keeps as numbers and text, no `fmt` unless all text). Each returns `{tables:[{cols}], report (rows read and made), notes}`.
  `anaInputs` hands a `cells` kind to `anaCells(a, cs, notes)`: every column's cells as the worksheet holds them (`catVal`),
  the rows chosen and a filter's (`a.in.where`) applied to the dialog's sheet, another sheet's columns (a join's, an
  append's) all their rows. `runAna` counts `cells` for the worker and passes them. Forms `RS_FORMS` (merged into
  `ANA_FORMS`): `rsSel`, `rsTicks`, `rsFirst`, `rsAggSel` over `S.anaCand` (the dialog's columns, `S.anaSid` its sheet); a
  form's `extra(p)` lists the columns it names beside those ticked (`anaDlg` adds them to `in.cols`): `#aSk_<id>`, `#aSn`,
  `#aSd` (stack); `#aUv`, `#aUg`, `#aUi` (unstack); `#aPg`, `#aPe` (split); `#aVr`, `#aVc`, `#aVv`, `#aVa`, `#aVt` (pivot);
  `#aDm`, `#aDn`, `#aDs`, `#aDx`, `#aDw`, `#aD0`, `#aDa` (reduce); `#aEk_<id>`, `#aEm`, `#aEt` (duplicates); `#aOb0…2`,
  `#aOd0…2` (sorted copy); `#aTn` (transpose); `#aJl`, `#aJs`, `#aJr`, `#aJh` (join); `#aAs_<sheet>`, `#aAb`, `#aAc` (append).
  The dialog hides *Missing values* and *Include masked points* for them. **Formula suggestions** (`fxsAttach(inp, {on, items})`, `fxsUpdate`,
  `fxsRender`, `fxsAccept`, `fxsKey`, `fxsClose`, `#fxSug` `.fxs`, `fxsOpen`): a list under a
  formula as it is typed, in the F(x)= cell (and a cell starting with `=`, `wsRestoreEditor`),
  the formula bar (`#wsValIn`) and a fit function (`#fbExpr`); `fxsSheetItems(self)` the columns
  by letter and long name (not the one computed), `x`, `i`, then `fxsBase()` (the functions from
  `FX_DOC`, `[args, what it does]`, and the constants, `FX_CDOC`; with `sheet` the worksheet's own,
  `FX_SDOC` and `FX_SMINMAX`, the project's constants, and each other sheet as `'Sheet 2'!` (kind
  `sheet`), and after a sheet's `!` that sheet's columns alone: `items(before)`); `fxsMatch` ranks by name
  prefix, then by a word of a column's name; `fxsSig(before)` the function whose brackets the
  caret is in and which argument. Keys: ↑/↓, Tab (Enter once an arrow has chosen), Esc
  (`_fxsHush` keeps it shut until the text changes), Ctrl+Space; its keydown is attached before
  the field's own, and the modal key handler leaves it Escape, Tab, Enter and the arrows; a
  letter after a digit (`1e5`) is a number. `wsFxHint` says an unfinished formula (an error at
  its end, or a name that a function starts with) quietly and marks a mistake inside it.
  `wsBarEnd` sends `=…` typed for a value to the F(x)= row, as `wsCommit` does. **The
  selection** is drawn by `td.in` (the `--ws-sel` fill)
  with 2 px edges on the range's outside only (`et`/`eb`/`el`/`er` setting `--et`… in one
  inset box-shadow), `td.cur` (a 2 px edge on the panel; with animations on, `wsCursor` draws
  it instead as `.wscur`, one frame in the scrolled content under the sticky headers that glides
  to the active cell in 90 ms, snaps on a jump of more than a screen or a redraw, hides while a
  cell is typed in, and `.ws.glide` takes `td.cur`'s own edge away), `th.hs` (a selected column's or
  row's header, tinted with a 3 px bar) and `th.hsel` (a whole selected column's letter,
  filled solid, the grab cursor). There are no colour swatches in the headers: a spectrum's
  colour belongs to the graph.
- **Pipelines**: `pipeOf(c)` runs a spectrum's steps on its input (`rawSeries(c)`, or its
  source's input or output) and caches the result per column; raw series are cached by array
  identity and, after a save hands back a deep copy, by content (`arrKey`, memoised per array).
  `finalOf(c)` is the output; `derived()` and `pointsAll()` are the analysed spectrum's final
  data, which is what the fit, the peak finder, the status bar and the exports use.
  `pipeSig(c)` summarises every enabled step and the raw data; a fit stores it, and `fitStale`
  says so when it changes. `stepParams(op, d)` gives a new step's settings from the data it
  will receive; `insertAt` places a step by `rank` (spikes before background before smoothing
  before normalizing).
- **Pending step**: a tool dialog previews its step as `S.pending` (`{col, at, step, all}`).
  `pipeSteps(c)` puts it into the spectrum's steps for `pipeOf`, so the graph, the History and
  every check see it, but it is not in the document: `applyTool` splices it into `c.pipe`
  (and onto every spectrum if `all`; a spectrum's first step opens History in the dock),
  `cancelTool` drops it. **Put it on** (11.11's *Show it on*, made right by the user's report of 08.12: a step put "on
  this graph" went onto the column, so a graph plotted later from the sheet drew it too, and deleting the graph left it): the
  Tool window's *This graph / A new graph / The column* (`data-tldest` `graph`, `new`, `data`; `pd.dest`, decided at
  `openTool` by `toolDestFor(c, pd)`: `new` when `toolDest()` remembers it (`kurve.tooldest`, `here` or `new`), `graph` when
  the column is a graph's own copy or the tool was set up on the graph (`S.place` `graph`: a press on `#plot`, `#figure` or a
  graph window, `.gwin`, its bar and title too) and the graph in front draws it (`toolCanGraph(c, gid)`, not a figure), else
  `data`; every column at once or the columns chosen are `data`; a column of a graph's own offers no *The column*;
  `retargetTool` and *Apply to* keep it possible). **This graph** is `applyToolGraph()`: each curve (the column, and the
  graph's other curves for *Apply to: this graph's curves*) becomes the graph's **own processed copy** of its column (`c.gown`
  the graph's id: a derived column, `src` the column, `from:"final"` and the step when it goes last, else `from:"raw"` with the
  column's steps copied and the step among them; its mask copied, its `fid`), in the curve's place in `g.cols` with its
  `series`, `use`, `hidden` and fills moved to it, and its colour as drawn kept when the graph colours by the table
  (`plot.colBy` unset); a curve that is a graph's copy already takes the step; one undo step, a log line, a toast (*on Graph 1
  only: Intensity in the sheet is unchanged*); a step with no settings set up on the graph goes the same way. **A new graph**
  is `applyToolNew()`: a derived column made from the column (`src`; `from:"final"` and the step alone when it goes last, else
  `from:"raw"` with copies of the steps before it and the step), named "<name>, <step>", owned by the new graph (`gown`, its id
  made first and given to `newGraphs`' `gids`), on a graph of its own (`newGraphs` with `patch`, `splitInto`,
  `activateGraph`), the column itself unchanged, one undo step. **The column** is the column's own pipeline, as before;
  `applyTool({here:true})` is it. **The rule** (`gownRule(p, patch)` in `save`, beside `xFileRule` and `bookRule`): a copy
  stays owned by a graph that draws it (re-pointed when its graph has gone but another draws it); taken off the graph that owned
  it by this save (the graph deleted, the curve taken off: against `S.projSrc`) and drawn by none, it goes, unless another
  column is made from it, a step reads it or an analysis does (then it stays, owned by none); its note goes on the log line (*and
  the processing done on it (Intensity, 2 steps)*); `deleteGraph`'s toast says so. A copy drawn by two graphs (combined with
  *Stay*, a project from before) is copied for the second, its steps with it (`gownSplit(cols, graphs)`, first in `gownRule`;
  FOLDER_BUGS 2); `applyToolGraph` adds to this graph's copies alone, and copies another graph's for this one; `projCheck` refuses
  a copy drawn by another graph. `duplicateGraph` copies the graph's own
  columns (new ids, steps copied) for the duplicate. Names: `specName` of a copy is `gownName(c)` (named after its graph when
  another column has its name, *Intensity (Graph 1)*, a second of the same name on one graph numbered), `specDup` leaves copies out, a legend uses `curveName(c)` (its column's name).
  The worksheet counts a column a graph draws through its copy as plotted; *Curves on it* (a graph's ⋯ and a panel's menu) leaves
  out other graphs' copies. `projCheck`: a copy is on the graph that owns it.
  **Apply to** (25.11, the user's request: spectra worked on together on one graph): `pd.all` is
  false (this column), `"graph"` (the other curves of the graph in front, `toolGraphOthers(c)`),
  `"sel"` (`pd.ids`, columns chosen in the Project Explorer, `openTool(op, {ids})`) or true (every
  column of its folder, `scopeCols(c)`, *Every column in Day 2*); the Tool window's segmented `[data-tlall]`, remembered as `toolScope()` (`kurve.toolscope`,
  col, graph or all) and set by `toolScopeSet(pd)`; `toolOthers(pd, c)` the others,
  `applyStepToAll(id, quiet, {measure, only})`, `stepCopyFor(s, y, at, measure)`; a new graph from
  `"graph"` or `"sel"` is a new column from each, together on one graph. **The other columns** (the user's report of 10.12,
  `ux/spec/FOLDER_BUGS.md`: with the same files in two folders, Every column replaced the other day's background subtraction,
  Average ticked every column, Line up chose the curve's own original, Subtract read an empty placeholder): one door,
  `peerList(c, {data, self, same, place, act, scope, xu})` (`{cols, groups:[{k, label, cols}]}`; `peerCols` its columns): Y
  columns with values or made from some (data columns with `data`), never a placeholder, not c (`self` lets it in), no graph's
  own copy but the graph in front's (none with `act`), made from c's data (`rootOf`) only with `same` (a last group *Made from the
  same data*, or in its place's with `place`), `scope` "folder" c's folder and those in it (`colFolderOf(y)`: its workbook's
  folder), `xu` those X units; groups *On Graph 1*, *In Samples › Day 2* (c's first), the other folders, headings only when more
  than one. `scopeCols(c)` is Every column's (`peerCols(c, {scope:"folder", act:true})`), `scopeWords(c)` "every column in Day 2";
  `colOptsHtml(L, v, lab)` a list's options under its groups (a value the list leaves out kept); `refGuess(c, xu)` Subtract's start
  (the one other column of c's sheet, else workbook, else folder, else none); `graphPeers(c, xu)` Average's and Line up's (the
  graph's other curves not of c's data). `paramControl`'s `refcol`, `col` and `cols` (headings `.colgrp`), the Tool window's
  Column list (`self`, `same`, `place`), `openTool`'s defaults, `retargetTool` (a column read of the new column's data, or in
  another folder when the new column's has one, chosen again), `toolOthers`, `toolScopeSet`, `applyStepToAll` (a copy of this
  very step, `from`, replaced; one of the same kind of another origin kept, the step added beside it), `copyPipeToAll` and the
  History's *Apply to* and *Give … these steps* read it. `stepById`, `colOfStep`,
  `stageOfStep` and `inputOfStep` look steps up by id in any spectrum, pending included, and
  `procWarnings` and the report skip the pending one. A project switch drops it.
- **Stages**: `S.stage` is the stage the graph shows (`null` = final, 0 = raw, k = after step k,
  n = final with step n in focus); `S.selStep` is the step being edited; `S.cmp` draws the
  raw data behind the final. `plotState()` gives the series, the stage before it (drawn grey,
  when on a comparable scale) and the step whose marks to draw (`stageMarks`: background curve,
  replaced spikes, anchors, regions, calibration lines). Fits and peak drafts are drawn on the
  final data only, and opening the Fit window returns the graph there. A zoom (`S.view`) remembers
  the X units it was made in (`S.view.xu`), so a wavelength range is not applied to Raman
  shifts; the fit's view is `curView()`, the drawn one is `S.geo.v`.
- **Tabs and splits** (FRAME_SPEC §6; before `tileWins`): `LAYOUT.mode` ("tabs", the default, or "float"), `tabsOn()` (tabs and wider than 860 px),
  `tabLive()` (and the project's panes are there), `tabKind(id)` "t" tables | "m" matrices | "g" graphs. A pane is `{t: [window ids]}`, a split `{d: "r"
  beside | "c" above, k: [panes or splits], s: [shares]}`; `TAB` `{pid, tree, vis (the documents in sight), rects, lines, undo, max, into, drag, hold,
  narrow, only, by, pin}`. **Which tab is in sight is not kept**: `paneOn(g)`, the pane's highest z among the open ones. `applyWins` asks `tabLay(W, H)` for each document
  in sight's rectangle (`tabSync` first: an open document without a pane gets one from `tabPlace(id)`, closed ones and those gone leave,
  `tabTidy`), sets `.win.tabbed` (its `.win-h` the right end of the row, its name, minimise and close hidden; `.slim` under 560 px) and draws what
  came into sight (`renderWin`, unless `TAB.hold`); code that opens a document sets its window open as before and never a rectangle.
  `winShown(id)`: open, on the desk and its tab in sight; `winOpen` stays *has a tab*: what draws or asks what is in front uses `winShown`
  (`renderAll`, `runSnaps`, `frontDoc`, `frontWinId`, `graphOnDesk`). `tabDocs(p)` every document by its window's id (a closed graph's is none).
  `tabGo(id)` brings a document into sight, worked on; `tabCloseMany(ids, what)`, `tabClose` (a graph marked `plot.shut` with no undo step),
  `tabMove(id, {pane, zone: "row" with i | "in" | "l" "r" "t" "b"})`, `paneSplit`, `tabTile` (Side by side: a pane for each graph and each scan, the tables in one; `tileWins` calls it), `tabOne`,
  `tabArrange(ids)` (tables left, graphs right), `toggleMax` a pane over the whole area; `layPush(what)`/`layUndo()` (30 layouts, this session's);
  `tabMenuItems`, `tabNewItems` (the +: `TAB.into` keeps the pane for what is made next), `tabClosed()`, `layoutItems` (Window › Layout),
  `setLayoutMode`. `renderTabs` draws `#tabs` (`.tabstrip`, its tabs `.tk[data-tk]` as the taskbar's, `.front`, `.on` in sight, `.behind`; `[data-tkx]`,
  `[data-tk-more]`, `[data-tabnew]`; `.tsplit[data-tl]`; `.tabempty`), `tabFit` folds what does not fit; `wireTabs`, `tabDrag` with `tabDropAt` and
  `#tabMark`, `tabLineDrag`, `tabSize`. The dock put away: `railIds()`, `#dockRail`, `dockUnfold`. Kept in `LAYOUT.tabs[pid]` `{tree, x (closed), z
  (last used last)}` (`tabStored`, `tabStore` from `saveLayout`; 60 projects) and as `extra.layout` of a project file (`pfLayout`, `pfOpenDoc`);
  `tabRestore` once a project, from `tabReady` in `renderAll` after every window is made (the first time: what was open, ten at most). More than
  `TAB_MANY` (6) workbooks made at once get no tab but the one shown. **Graphs beside the one worked on** (`wireSnaps`): `renderSnap` keeps each
  picture's geometry (`S.snapGeo[id]` `{geo, ps, u, w, h, xu}`, dropped when out of sight); `graphReading(ro, g, x, y, d, xu, yu)` the status bar's
  reading and `wheelView(x, y, dy)` the wheel's zoom are the live graph's too; `snapPass(e)` hands a drag begun on a picture to the live graph.
  **One folder at a time** (FRAME_SPEC 6.3, 7; before `tabClose`): `tabOnly(f|null, {noPush, quiet})` swaps the panes: `TAB.only` `{f, all: {tree, z} the panes of all documents, auto: the documents only showing the folder opened, more: those opened by hand while a
  folder is shown}`, `TAB.by[folder]` each folder's own arrangement; `tabApply(a, ids, strict)`. A document put away has no tab and `winState(id).open` false, nothing else (`tabPut(id)`); back in all, `auto` go and `more` stay. `onlyF()` the folder shown,
  `onlyCan()`, `onlyHas(f)`, `onlyItems()` the list of the chip, the strip's icon (`[data-xrk="only"]`) and Window › Layout › Show folder; `tabForget(ids)` (in `tabCloseMany`) takes a tab closed by hand out of every arrangement kept. `TAB.pin` the pinned tabs
  (`tabPin(id)`, `[data-tkpin]` in place of the ×): they stay through both and are left by *Close others*. Kept by `tabMore()` in `LAYOUT.tabs[pid]` `{…, only, by, pin}` and the project file, read back by `tabExtra(o)` (junk is nothing), `tabTake`. What is made
  is filed there (`xFileRule`). The folder gone, `tabReady` shows all. Left before the floating desk and Reset layout.
- **Windows** (`WINS`, `LAYOUT`): each window is `section.win#w-<id>` with a `.win-h` title bar
  and a `.win-b` body; `LAYOUT.wins[id]` keeps `{g: [x, y, w, h] as fractions of the desk,
  open, max, z, dock}`, saved per browser under `kurve.layout` (version 3, with `dockOrder`,
  `dockW` and `dockPin`; an older layout is ignored; every window state read back goes through
  `saneWin`, so NaN or absurd sizes put the window back where it starts). **The dock**: a
  window's `dock` (its default `WINS[id].dock`) puts it there while open (`isDocked`,
  `dockIds` in `dockOrder`, `dockRemember`/`dockForget` on opening and closing); `dockGeo()`
  is `{W, H, ids, on, dw, drawer, docsW}`, `deskSize()` the documents' part, which every
  fraction of a floating window is of; `applyWins` shows the docked window in front (highest
  `z`) below `#dockBar` (36 px, `TABH`) and hides the others, a drawer's at z 8000, and `renderDock` draws the
  strip (`.dk-lab`, tabs `[data-dtab]` with `[data-dclose]` and the window's `winBadge`,
  `[data-dhelp]`, `[data-dundock]`, `[data-dpin]` in a drawer or pinned, `[data-dhide]`), with a
  signature so it redraws only on a change, and puts `#dockEdge` over whatever window it touches
  (the z that `applyWins` measured, kept in `S.dockEz`); `refreshDock()` redraws the strip outside a
  layout (the tool's step named, a badge; called from `renderTaskbar`); `.win.docked:not(.max)>.win-h`
  is hidden; `wireDock` (tabs, keys, drag out, the edge, Help and Undock for the window in front), `undockAt`,
  `setDocked` (the title bar's `[data-wdock]`; a title-bar drag of 16 px undocks). Tile and
  Cascade leave the dock alone. **Motion** (`winMotionBegin`/`winMotionEnd` around `applyWins`'
  loop): the style rectangles before and after, and `WIN_VIS` (shown and minimised after the
  last layout). A window shown is `winIn` (from its taskbar button, `winTkRect`, when it was
  minimised; a docked one fades, so a tab change cross-fades; else it grows from 0.97); one
  closed or minimised is `winOut` (kept shown as `.wout`, inert and deaf to the pointer, at its
  old rectangle until it has faded or shrunk into its button, `S.winMinAnim` set by
  `minimiseWin`; reopened, `winStop`); one moved is `winFlip` (a transform from the old
  rectangle, 200 ms; at most 12 at once). Nothing animates while a pointer is down (a drag calls
  `applyWins` every frame), on the first layout, when the desk changed size (unless
  `S.animLayout`, set by the Explorer's switch), at phone width, or with `animOn()` false. Menus
  (`.still` when moving along the bar, `.up`, `.sub`), dialogs, pickers, the toast (and
  `hideToast`'s fade) and the Explorer animate by CSS keyframes on the individual `translate`
  and `scale` properties, so their own `transform` (the toast's centring, a dialog moved by its
  title bar) is kept; `details.grp`/`.more` slide where `interpolate-size` exists. `splitInto` gives a new graph its place: beside the worksheet
  (which keeps 300 to 44 %), else side by side, else stacked, never narrower than 480 px;
  else it takes the old graph's place and the old one is minimised. A window is open, minimised (`min`, its taskbar button kept;
  `minimiseWin`, the title bar's –, a click on the front window's button, tiling that leaves
  windows out) or closed (`closeWin`, the ×, a Done button: out of the taskbar). Documents
  (`isDoc`: graphs, the worksheet, trend graphs; `docWinIds`) keep their buttons
  (`keepsBtn`, all but a closed graph, `winShut`); a graph window's × closes the graph
  (`closeGraph`, see Graphs), and the others have none; panels (`panelIds`) are in the taskbar only while `inBar`, news or
  not. `barWinIds` is the windows in use in the taskbar's order. `renderTaskbar` draws the
  documents (graphs past four as `[data-tk-graphs]`, trend graphs past three as
  `[data-tk-trends]`), then the panels, then `fitTaskbar`, which hides the buttons that do not
  fit (panels before documents, minimised before open, the lowest `z` first, never the front
  window) into `S.tkMore` behind `[data-tk-more]` (every button measured once and as many hidden as the excess needs: hiding one
  and measuring again was a layout a button, 100 ms a save with 120 windows; S.6). `winMin`, `inBar`, `winStateName`,
  `frontWinId`; `winItem` (the front one ticked, "minimised" as a note), `panelItems`
  (Window › Tool windows: ticked while in use, a click opens or closes), `winFinder` (every window
  in use, searched), `windowItems` (the Window menu). `openWin(id, {render})`, `closeWin`, `toggleWin`, `focusWin`, `toggleMax`,
  `winTakeFocus(id)` (a window brought forward by its taskbar button or the Window menu takes
  the keys: the worksheet's grid, or its edit's box, any other window itself, `tabindex=-1`),
  `tileWins`, `cascadeWins`, `resetWins`, `renderWin(id)` (which window renders what),
  `renderTaskbar`, `setupWins` (move, resize, min/max buttons, and the "?" `[data-whelp]`
  that opens `helpFor(id)`). `renderAll` renders only open
  windows; a window renders when it opens. `showTab("fit"|"clean")` and `showDrawer(...)`
  remain as names for opening the Fit, History, Results and Discussion windows. `wireWin(el)`
  wires one window (the static ones at boot, a graph or trend window when it is made): a press
  anywhere in it brings it forward and, unless what was pressed took the focus itself, gives it the
  keys (`winTakeFocus`: the worksheet's grid, a live graph's `#plot`, else the window), so Delete or
  Ctrl+V after a press on a graph's numbers or a title bar no longer reach the worksheet behind;
  moving or resizing it selects no text (`winMoving`, `body.winmoving`). Graph windows
  are placed per project (`saveGraphLayout`, `restoreGraphLayout`: `LAYOUT.proj[pid]` for a
  project with several graphs, `LAYOUT.single` for one graph), so twelve tiled graphs do not
  leave the next project's graph tiny.
- **Project Explorer** (`#xpl` in `.work` beside the desk, `#xplSplit` its edge): the project
  as a tree, as Origin's. `p.tree` (in `UNDO_KEYS`) is `{folders:[{id, name, parent}], at:{key:
  folderId}}`, read through `treeOf(p)` (folders whose parent is gone go to the top, `at`
  entries naming no folder dropped) and written by `saveTree(t, log, {noUndo, undo})`, which also
  drops entries for items the project no longer has (`xKeys`). Items are keyed `wb:<book id>` (a
  workbook, filed as a whole, open by default to its sheets, rows `ws:<sheet id>` inside it that are not filed themselves:
  a sheet is where its book is, `xActiveFolder` reads a sheet's as its book's; a sheet's tooltip the columns holding values,
  `hasVals`; a sheet dragged onto a book row, `data-xbook`, moves there, onto a folder `sheetToFolder`; the files and their
  columns are not listed since 11.11: the worksheet shows them, and the file row's count disagreed with its list),
  `g:<id>` (graphs), `t:<id>` (trend graphs). **What is open is seen** (`xState(r)`, tabs only): in sight `.live` (bold; of a
  workbook's sheets the one shown, of a figure's panels the one worked on), with a tab plain, closed `.off` (the secondary colour; said
  in its `aria-label`); on the floating desk the front one bold and a closed graph's `i-eyeoff`. A row's facts are `about()`, worked
  out when asked for.
  `xRows()` flattens it (folders open unless closed, a figure's panels inside it, `S.xplExp` per
  project; a filter `S.xplQ` keeps matches and their ancestors), `renderXpl()` draws `.xr` rows
  (`role=treeitem`, `aria-level`, a roving tabindex, `--lv` indent, `data-xfold` on folders and
  the project), called from `renderAll` and `renderTaskbar`. `xSelect` changes the selection in
  place (redrawing on the first click would lose the double click); `xOpen` opens (a graph:
  `showGraph`; a sheet: `showSheet`); `xMenu(r)` is each kind's menu with Move to; `xNewFolder`,
  `xRenameFolder`, `xDeleteFolder` (what it held moves up), `xMove` (no folder into itself), each a log line naming
  what it did (`xKeyName(key)`, “the workbook Raw”, “Graph 3”; `xWhere(fid)`; S.6);
  F2 and Delete on a sheet are `renameSheet` and `deleteSheet`. **Several at once** (25.11, the
  user's request): `xSelect(key, focus, how)` (`toggle` Ctrl+click, `range` Shift+click and
  Shift+arrows from `S.xplAnchor`, `keep`; Ctrl+A every row, Esc back to one), `S.xplMany` (`{pid,
  keys}`, more than one, never the project's row; `xMany()`), `aria-multiselectable`; `xSelRows()`,
  `xSelWhat(rows)` (graphs, plain ones, sheets, trends, matrix books, folders, and the Y columns of
  the sheets and the graphs' curves), `xSelWords`, `xMultiMenu(rows)` (the right-click on a selected
  row and Shift+F10: open, close, side by side, combine, as the panels of a figure, export as one
  picture (`exportAllSvg(ids)`, `allGraphsSvg(pw, ph, k, only)`), plot their columns together,
  *Process their columns* (`toolMenuItems({col, ids})`), move, delete), `xMoveMany(keys, folder)`,
  `xDeleteMany(rows)` (one confirmation, `deleteSheet(sid, {quiet})`, `matDeleteBook(bid, {quiet})`,
  the first sheet kept); each one undo step through `undoGroup(label, fn)` (`pushUndo` once, the
  commands' own held by `S.undoHold`); a selection dragged moves together.
  `xFile(keys, folder)` files without an undo entry of its own (after a change
  that made one); `xNew(keys)` puts what is made while the Explorer is shown into the active
  folder (`xActiveFolder`: the folder selected, or the selected item's). **Since 27.11 that is one
  rule, `xFileRule(p, patch)` in `save`**: a save that makes a sheet, a graph, a trend graph or a
  matrix book files what is new (its keys against the store's copy, `S.projSrc`, by `xKeysOf`;
  commands change the page's copy before they save) into the active folder, and a save carrying the
  tree (an undo) is left alone; an import never refiles the sheet it adds to. The calls to `xNew`
  that remain are harmless (a duplicate goes beside its source by `xFile`). A folder's menu: *New
  sheet here*, *Import files here…* (a new sheet in it, then the picker). One click opens a sheet,
  graph, matrix book or trend graph (`wireXpl`'s click, `e.detail` 1, the keys kept in the tree); a
  folder or the project's row is selected by a click and opened by a double click.
  `wireXpl()`: keys (arrows, Home/End, Enter, F2, Delete, the menu key), HTML5 drag within the
  tree (`text/x-kurve-node`, `S.xdrag`; a drag counts only when its `dataTransfer` carries that
  type, since the row dragged can be redrawn away before its `dragend`) onto folders, and a
  sheet onto a graph window (its Y columns with values plotted there); the splitter; Alt+1.
  **Where it is** (FRAME_SPEC 6.3, U.5, 26.12): `XPL` (`kurve.xpl`: `open` false when folded by hand, `w` 180–520, 220 by default, `over`
  Preferences › Layout's *Over*) per browser. `xplCan()` from 1100 px with tabs (1600 on the floating desk) unless `over`; `xplRoom(dock)`
  whether the documents keep `xplNeed()` beside it and the dock (780 px, 960 with two panes across, `paneCols`); `xplBeside()` both and
  `open`: a pure answer of the widths, so it folds and comes back by itself with nothing to remember. `applyXpl()` (first in `applyWins`,
  before `dockGeo` reads the desk) shows it beside, the strip `#xplRail` (38 px, wherever documents are tabs and the tree is not beside:
  `renderXRail`, `[data-xrk]` tree, t, g, m; `xDocs()` every document in the tree's order, `xKindItems(k)` a kind's list, opened to the
  icon's side by `openMenu`'s `side`), or both with the tree over the documents (`S.xplNarrow`, `xplDrawer()`, `.xpl.over`), which
  goes with an item opened or a press outside. In use when its room goes it stays, over them, until the keys go on elsewhere (`S.xplHeld`). `xplLive()` whether what is made goes into the
  folder selected (shown, or folded for want of room only). `body.treeside` hides `#xplBtn` where the strip or the tree does its work.
  `dockFits()` counts the desk as it will be. **The selection follows** (`xFollow`): a document selected in the tree gives way to the one
  worked on when that changes elsewhere; a folder selected stays. **A picture on hover** (`xPeekSoon`, 500 ms, `xPeek`, `#xPeek`,
  `xPicture(r)`): a graph by `buildPlot` at 320 × 208, a figure by `figSvg`, a sheet by `wsSnapHtml`, a scan by `mxImage`; none for what is
  in sight, whose facts are the row's `title`; the arrow keys show it too; gone with any press, key or wheel. `renderXpl` writes only what
  differs (`box._h`): every layout asks for it.
  **Colour labels** (FRAME_SPEC 6.3, 6): `p.labels` (`{key: colour}`, in `UNDO_KEYS`; the tree's keys, `d:` `wb:` `ws:` `g:` `t:` `mx:`), `LABS` seven colours; `labOf(key)` the one reader, `setLab(keys, colour|null)` the one
  writer (one undo step, a log line), `labItems`, `labMenu(keys)` (a row's, a tab's and a sheet tab's menu, several rows', Window › Colour label); `labRule(p, patch)` in `save` drops the label of what has gone, `labClean` in `migrate`, `mergeMap(base,
  mine, theirs)` puts two windows' together (and an undo's); `labSq(colour)` the square (`.lsq[data-lab]`, its edge mixed with the ink) on a row, a tab's icon (`.tki`), a sheet's tab, the taskbar, a menu item (`lab`), a search result;
  `labSay` its words. `projCheck` holds each to a thing there.
  **The filter in a folder** (6.3, 8): `S.xplIn` the folder searched, set when typing begins from the folder selected; `xScopeF()`, `S.xplAll` how many there are in the project, `xHead()` the field's placeholder, the line `#xplScope` with `#xplWhole`, and the chip `#xplOnly`.
  A colour's name typed finds what has that label.
  **Related, what belongs to a document** (FRAME_SPEC 8; before `wireXpl`): documents as keys `ws:<sheet>`, `g:<graph or figure>`, `t:<trend graph>`, `mxs:<matrix>`, `mx:<book>` for the book an
  analysis made (`relMat(sid)`). `relLinks()` (kept per project object, `RELW`) is `relRead(p)`: `up`, `down` (document → document → the link `{how: draw|step|panel|ana|fx|copy|out, cols, aid, side}`), `reads`, `readers`,
  `own` (a sheet's columns), `ord`, `fits`; read, never kept, but for a copy's source: **a command that copies something into a new sheet or matrix writes `of`** (`ofMx(…matrix ids)`, `["t:"+id]`; `ofClean`). `relOf(keys)` → `{up,
  down, same}`, `relFits(keys)`, `relGroups(keys)` → `[[Made from|Fits|Used in|Same data, rows]]` (rows are the tree's `r`, with `say`, `cols`, `note` the letters, `relLetters`); `relDoc()` the document in front, `relOpen(r)` (a sheet
  with its columns selected: `goColumn(...ids)`), `renderRel()` from `renderXpl` (`#xRel`, `#xRelH`, `#xRelL`, `#xRelSplit`; `XPL.rel` open, `XPL.rh` its height), `relItems`/`relMenu(keys)` for the strip (`[data-xrk="rel"]`) and
  the right-click menus, `goRel()` Alt+2 and Window › Related. A new way to make a document of another adds its link to `relRead`: `projCheck` refuses an analysis or a graph with curves that names no source.
  **Renamed together**: `relNamed(keys, old, self)` (what is made of it and named after it, `namedAfter`), `relNames(list, v)`, `relWithHtml`/`relWithShow` in the dialog (`#fdRn`, `#fdWith`), `relRenameSave(o)` the one save of every
  rename of a sheet, a workbook, a matrix or its book (a result sheet's analysis takes its name).
- **Graphs**: `p.graphs` (in `UNDO_KEYS`) is `[{id, name, cols, plot}]`, every graph the
  project has and none until something is plotted (a new project, `blankProject`, has
  `graphs:[]`); each shows its own list `cols`, in order, so a column made later joins no graph
  unasked, and none is special: the first is made, deleted and named like the last. Ids are
  `newGid()` ("g" and a random part), never used again. A graph shows one curve at least:
  `toggleGraphCol` refuses to take off the last (offering Delete the graph), and taking the
  analysed curve off the graph in front makes another of its curves the analysed one, so that
  graph stays in front (`stashDrafts`, `S.glead`). **Closed graphs**: `plot.shut`
  (`graphShut`, `graphOpen` (a panel is open while its figure is), `setGraphShut(id, on)` with
  an undo entry and no log line, `closeGraph` from the ×, the ⋯ menu's Close this graph, which
  brings an open graph forward when the one in front closes) is the project's, so the graph is
  off the desk wherever it is opened: `syncGraphWins` closes a shut graph's window and opens
  one that was shut and no longer is (an undo, a colleague; `S.gshut` remembers per project),
  `saveGraphLayout` records a shut graph as open so its place is kept. `showGraph` opens a
  shut one; `graphsMenuItems` notes "closed" (Window › Graphs, the taskbar's Graphs button);
  the History's graph box says Closed with Open it. `plotBase(pl)` is a new graph's look from
  another's (no spectra, ranges, title, labels, list or state); `graphBase(from)` uses it.
  **Plotting** (`plotCols(cids, {type, layout, into, undo})`, one undo entry): a Y column as
  it is, an `ignore` column made a spectrum, a selected X column what the Ys are plotted
  against (each the selected X nearest to its left, `xcol`), into `into`, else a new graph
  (with `plotBase` of the graph in hand); a graph coming onto the desk shares the worksheet's
  place (no graph open) or the front graph's (`splitInto`, which takes a missing or closed
  `from` as the worksheet's place, or none). `toggleColVis` (the worksheet's and the curve's
  show or hide) toggles the column on the graph in front, and with no graph on the desk (none,
  or the one in front closed) plots it on a graph of its own, never beside a closed graph's curves.
  `plotItems(cids)` is the menu (PLOT_TYPES, panels, offset, heat map, Add to a graph), from
  the worksheet's `#wsPlotBtn`, Plot › Plot selected, the cell menu and the
  column menu (`wsSelColIds`, `plotTargets(cid)`); its first item is **Plot setup…**:
  `openPlotDlg(cids)` (also first in Plot, and what `#wsPlotBtn` opens when nothing plottable
  is selected), as Origin's Plot Setup (`ux/spec/PLOT_SPEC.md` slices 2 and 7; `.psu`, the sheet
  `.plotdlg.psuw`): **Kind**, a button (`#psuKind`, `.psu-kic` the kind's picture, `#psuKindN` its
  name, "As drawn now" on a graph) opening `PLOT_DLG_KINDS` as a gallery in the pickers' slot
  (`fpOpen`, `.fpick.kindpick`, `.pgal`, the design system's PlotGallery: a card per kind drawn
  with the curves, `plotDlgCard(k, ser)`; hovering or focusing one previews it; `S.plotDlgKind`
  remembered); **Columns** (`#psuSheet` a sheet or every sheet with its file, `#psuQ` a filter),
  a grid of roles (slice 7: `PSU_ROLE` x, y, ey, ex, lab, size, col, z, ez, each its header, use
  and tooltip; `PSU_KROLES` per kind, lines' X, Y, Y error, X error, Labels, a map's X, Y, Z, Z
  error; `psuRoles(st, cols)` adds any role a column shown is marked with; `useRole`, `roleUse`):
  a row per column with its rows and sparkline (`.psu-n`, `.psu-spk`, gone on a phone), a box
  `input[data-prole][data-pcol]` per role, one ticked a column, refused where `psuWhyNot(c, u)`
  says (disabled, the reason its title), a Y or X error's way `select[data-pside]`; `st.use` the
  uses (`PSU_USES`, `e:z` the Z error); **Curves** (`#psuCurH`, *Curves (2)*; `st.curves`, `[{y, x (null for
  the row number), e:[{c, k}], lab, zcol, scol, ez, type}]`, started by `psuStart(cids)` from the
  selection as `plotCols` reads it, with the marks they make; `psuBuild(st)` the curves the marks
  make: a Y against its own X when marked, else the nearest X marked to its left; an error column
  to its own Y when marked, else the nearest Y to its left; a Z error to the curve whose Z it
  belongs to, else the nearest Z to its left; `psuSig` tells two apart). **The grid decides**
  (DESKTOP_SPEC D.12, the user's report of 10.12: Add and Replace went): `gridSet(id, k, on)` (a column ticks
  one box; ticking a Y puts its curve on the list at once, `putOn` (psuBuild's curve, its own error
  columns with it, parts another curve has kept there), unticking or another box takes it off,
  `takeOff` (the marks only it used unticked); an X ticked or unticked, `reX(c, on)`, the curves psuBuild gives
  it or that had it; a part, `toPart`, to the curve psuBuild gives it (`hasPart`, `dropPart`, `PART_K`), a B or C with no
  Y left of it the first curve). Each curve one row as the legend reads it (`tr[data-pcur]`, `aria-selected`, selected
  by a click on its words or ↑/↓; Alt+↑/↓ and Delete on the row): a grip `[data-cgrip]` (dragged by pointer events on
  `window`, `.psu-drag`, `body.psu-dragging`), a sample `[data-csym]` (`sampleSvg`: its line, its symbol or both in its
  colour, `curCol`) opening `openSymbolGrid` with `o.colors` (Automatic and eight of the scheme's, `st.color`, the
  series' `color`; `o.noSym` for a curve drawn as a line), its name `.psu-cn` (`specName`), *against* `select[data-cx]`
  and its parts `select[data-cpart][data-cy]` as chips (`partsOf`: what it has and what its kind needs; `candOf`,
  `setPart`; `optName`: a column's name, its letter where two share one), on a graph *Processing* `select[data-cproc]`
  (`procFrom`: the graph's own copies with steps, `st.inherit`, one of the same file chosen by itself, FOLDER_BUGS 11),
  `+` `[data-cadd]` a menu of what it lacks (`addable`), and × `[data-cdel]`; the row selected opens its range
  `data-crng` with `data-cra`/`data-crb` (by X only when `psuSpan(q)` finds X steady), axis `data-cax` and group
  `data-cgrp` with its steps `data-gstep` under its line (`#psuDet` inside the row, `detHtml(q)`); with none, *Tick a
  column's Y to add a curve*. **A new plot** (D.11): `psuEmpty()` (no curves, nothing ticked, into a new graph, the kind
  `S.plotDlgKind`, the sheet in front), `openPlotDlg(null, {fresh:true})` (Plot › New plot…), the top bar's `#psuNew`
  (`empty`, whatever the dialog was opened on); Into (`#pdlgInto`, in `#psuWhere`, `whereHtml`/`whereSet`); and the preview `#pdlgSk`, `plotSetupPv(st, kind, W, H)`: the
  graph itself, a graph `__psu` and the columns' changes (`put`) made for one drawing through
  `withGraph` and `buildPlot` and taken back, ids prefixed `psu-` (a histogram still
  `plotDlgSketch` through `plotDlgSer` and `plotDraw`). Below 860 px the columns and the curves
  are tabs, the kind above them
  (`.psu-tabs`, `data-ptab`, `.psu[data-tab]`). **Kinds that need another column** (slice 5):
  `PLOT_DLG_KINDS`' third row (`more`: `bubble`, `cmap`, `labels`, `errbox`, each with its
  tooltip as a fourth entry), `MORE_KINDS` (what each needs beside every curve, `scol`, `zcol`,
  `lab` or X and Y errors, its words for the log, its note, and `eb:"box"` for error boxes),
  `psuType(k)` (a kind's plot type: its own, symbols for these, none for a layout), `psuNeed(st)`
  (the note in `#psuNeed`, naming the curves without; Plot waits, `valid` too), cards drawn by
  `plotDraw` and `plotKindIcon`; error boxes are the series' `eb:"box"`, drawn by `errSvg` (a
  rectangle spanning each point's X and Y errors, filled under the data, `path[data-ebox]`, bars
  where a point has only one), also in the curve's Error bars menu and the Format pane.
  **Remembered setups** (slice 6): `psuState(cids, g0)` makes the dialog's working copy;
  `psuRemember(st)` at a new graph's OK keeps the kind and each column's use per project and sheet
  in this browser (`kurve.psu`, `psuMemAll`, the last 20 projects by `psuNewest`), `psuMemOf(sid)`
  reads it back (a kind that is not one, or uses that are not an object, read as nothing),
  `psuRecall(st)` starts the dialog from it (the columns selected still the curves; a remembered
  X or error bars only where the column still is one, so nothing an undo took back returns),
  `psuSheetOf`, `psuLastFor(cids)`, and *Plot like the last time* (`plotLikeLast(cids)`, in
  `plotItems` after Plot setup…, its note the kind) runs `psuApply` with no dialog, or opens the
  dialog when `psuNeed` says something is missing. `psuApply(st, {into, g0})` is OK for both.
  OK: one undo entry; data columns made X or
  error bars, a Y's X (`xcol`, `"row"` for the row number, read by `xColFor`; the other Ys of
  the sheet pinned to the X they had), an error column's owner and kind, said in the toast and
  the log (`plotCols`' `say` and `note`, through `psuColChanges(curves)`); then `plotCols(ids,
  {into, use, series, type|layout})` (`use` and `series` merged into the graph's) or
  `histogramCols`. The column menu's *Plot against* has *Its row number* (`setXOf(id, "row")`).
  **On a graph** (PLOT_SPEC slice 3, Origin's Layer Contents): `openPlotDlg(null, {gid})`, from
  `plotsOf(gid)` (*What it plots…* in the graph's ⋯ menu, a panel's `figPanelItems`, the plot's
  right-click `graphMenuItems`, Plot › Graph contents…; not a figure itself): the title
  *What Graph 1 plots*, `psuFromGraph(g)` the graph's curves with their ranges, axes, labels,
  colour and size and the marks they make, no kind chosen (`st.kind` null: each curve keeps its
  type, the gallery checked only when one is picked; the histogram card disabled), no Into but
  *On <graph>* and *Make a new graph instead* (`#psuToNew`, `toNew()`: `g0` let go, the kind the graph's layout or its
  curves' one type, else none and each curve its own type in `psuApply`; the graph left as it is), the preview the graph itself changed in place for one drawing (its annotations
  and zoom), OK `psuSetGraph(gid, curves, st, kind, ov, said)`: the list, each curve's `use` and
  `series` (`zcol`, `scol`, a type when chosen) or the layout, one undo entry (none when nothing
  changed), the active curve moved to the first when taken off the graph in front, a log line and
  a toast naming what changed. A
  `type` given to `plotCols` goes to every spectrum it plots, not only the analysed one. `ensureGraph()` (Peaks, Fit, Integrate)
  brings forward a graph showing the analysed column (`graphForCol`), opening it if closed, or
  plots the column on a new graph when none shows it. `GID()` is the graph in hand (`S.gctx` while drawing
  another, else `S.gid`, the one in front, null when the project has no graph); `GP()`/`plotOf(id)` its settings (`{}` with no graph,
  so `plotCfg` gives the defaults), and every
  reader of plot settings goes through them; `savePlot(patch, log)` writes them (a
  graph's `hidden` becomes its `cols`; its log line is prefixed with the graph's name; with no graph only annotations are saved).
  `plotCfg()` counts a spectrum not on the graph as hidden, so every `cfg.hidden` check works
  unchanged. Annotations of every graph are `p.annos` (in `UNDO_KEYS`), each tagged `g` with its graph
  (`annoInGraph`; `addAnno`, `labelFoundPeaks` and the Format dialog tag them; `deleteGraph`, `deleteFigure`
  and a panel deleted take theirs, `combineGraphs` re-tags them); a peak set
  (`grp`) belongs to its spectrum and shows on every graph that draws it (`projAnnos(q)` reads another
  project's, in either form). `graphIds`,
  `graphOf`, `graphName`, `inGraph`, `graphShows`, `graphCols`, `multiGraph` (more than one), `winOfGraph`
  (a graph's window is its id, a panel's its figure's; null for none), `graphOfWin`. **Live and pictures**: one
  ribbon and one plot (`#gRibbon`, `#gPane`, with `#plot`, `#figure` and their handlers) move
  into the window of the graph in front (`moveLive`, which marks that window `.haslive`), and wait in
  `#gPark` (hidden, `parkLive`) while there is none; every graph window is made by `syncGraphWins`
  (the first graph's too: there is no fixed graph window); the others show `.gbar` (chips of their
  spectra) and `.gsnap` (a picture). `activateGraph(id, colId)` brings one forward: it keeps
  the old one's zoom and spectrum (`S.gv`, `S.glead`), parks drafts per spectrum
  (`stashDrafts`, `S.dstash`), sets everything before `save({activeY})` (which redraws at
  once in this browser), and draws the old one's picture straight away. A pointerdown on a
  graph window activates it (a chip's click is read there, since activation hides the chip);
  `syncGraphWins()` (first in `renderAll`) makes and removes windows, puts a graph in front when
  the one there has gone (`graphFallback`: one showing the analysed column, the front-most open
  one, any), and brings forward the graph that shows the analysed spectrum when the one in front
  does not (`graphForCol(cid, {open})`: its own graph first, then the smallest, open before
  closed; null when none shows it, and then nothing moves).
  `withGraph(id, fn)` draws as another graph: its settings, lead (`leadOf`) and zoom
  (`viewFor`) put in place and every live state (stage, selection, drafts, preview) set aside,
  then restored. `runSnaps` redraws only pictures whose `snapSig` changed (size, palette,
  settings, annotations, each spectrum's `pipeSig`, name and mask, zoom, fit, bands, a
  pending step on it), 24 ms at a time; `scheduleSnaps(delay)` coalesces. Ids in a picture
  are prefixed so its clip paths are its own. **Linked zoom** (`S.linkX`, `kurve.linkX`, off
  unless it reads `"1"`; `setLinkX`, from Window › Graphs and a graph's ⋯ menu): another graph takes the front one's X range as `{x0, x1, xu, yAuto}` and
  `resolveYAuto` fits Y to what is in range (offset and heat layouts are left whole).
  Making and changing: `newGraphs(groups, opt)`, `newGraphFrom(ids)` (it takes half of the
  front graph's window, `splitInto`), `onePerSpectrum`, `allInOneGraph`, `duplicateGraph`,
  `renameGraph`, `deleteGraph` (any graph, the first too: off the project with its
  annotations, never data; another open graph comes forward, and the worksheet has the desk
  when no graph is left; its zoom, lead and figure focus go), `toggleGraphCol`, `showGraph`; menus `graphWinItems(id)` (the ⋯), `graphsMenuItems` (the taskbar's Graphs
  button and Window › Graphs), `newGraphItems`. **Combining**: `combineGraphs(srcs, into,
  {cids, keep, layout, at})` puts the spectra of graphs `srcs` (and spectra `cids`) on `into`
  (a graph id or `"new"`), copies each spectrum's series style
  from where it came unless the target has one, and unless `keep` deletes the source graphs
  with their annotations re-tagged to the target; one undo entry, a log line and
  a toast. A new graph takes a deleted source's window, the drop point (`placeWinAt`) or half
  the source's (`splitInto`). Dragging is `startGraphDrag(e, {gid, cid, click})`, pointer
  events on `window` (a click under 6 px runs `click`; Escape cancels; at phone width holding
  near the top or above the taskbar scrolls): from the grip `[data-gdrag]` in every graph
  window's title bar (shown only with several graphs, `body.mgraph`; a click opens
  `combineMenuItems(id)`, also the ⋯ menu's Combine) or a picture's chip `[data-gchip]`
  (the window's capture-phase pointerdown no longer activates on these; their click does).
  `gDropAt(x, y, o)` reads `elementsFromPoint`: a graph window or a graph's taskbar button
  (`dropTarget`, `already` when a chip's spectrum is on it), the bare desk for a chip; the
  ghost (`.gghost`) says what a drop would do (`dropText`), the target is outlined (`.gdrop`),
  and Ctrl, Alt or Cmd at the drop keeps the graph. `combineDlg(into)` (Window › Graphs ›
  Combine graphs…): which graphs, onto which (or a new one), the layout, keep or not.
  `syncGraphWins` moves the live plot out of a window before removing it (`rescueLive`). `tileWins` puts the graphs in a grid on the
  left (as near square as the desk allows, the last row stretched) and the rest in a column;
  when a graph would be under 250 × 235 px that way, the graphs take the whole desk and the
  other windows are minimised. A picture smaller than 250 × 160 px is drawn at that size and
  scaled down, so its labels never collide.
  **Figures** (panels, as Origin's graph layers and Merge Graphs): a figure is a graph in
  `p.graphs` with `fig = {rows, cols, cells:[{gid, r, c, rs, cs}], shareX, shareY, gap,
  letters, w, h}` and no spectra of its own; its panels are ordinary graphs with no window of their own. `figOf(id)` (the figure a graph is a panel of), `isFigId`,
  `deskGraphIds` (the documents: figures, not their panels), `drawGraphIds` (what draws
  spectra: panels, not figures), `figOrder`, `figLetterOf`/`figLetter`, `graphTitle` ("Figure 1
  › (b) Graph 3"), `figNb` (the sides another panel touches). `winOfGraph(panel)` is the
  figure's window (`section.win.gwin.figw`: `.fbar` chips `[data-fpanel]`, `.figgrid` of
  `.fcell[data-fcell]` made by `figCells`); `winShut` counts a panel as shut, so the first
  graph's own window closes while it is a panel and comes back after (`S.gshut`). `layoutFigs(only,
  {quiet})` (in `renderAll` before `renderPlot`, and on the grid's ResizeObserver) measures each
  panel's margins (`figMeasure`: `buildPlot(…, {measure:true})` under `S.figMeasure`, memoised)
  and `figLayout` gives each cell its rectangle and the margins of its column (widest left and
  right) and row (tallest top and bottom), an inner shared edge keeping only what is really
  there; `S.figLay[fid] = {m, W, H}`, `S.figSmall[fid]` (one text size for every panel).
  `plotCfg` for a panel: the inner shared axes' numbers and titles off, the shared range
  (`figRange`: every panel's data, in the first's X units) as the limits when none are typed,
  `figPrune` (numbers at a touching edge give way, in `drawFrame`), `figLetter`, `figM` (its
  margins: `buildPlot` takes `opt.figM || cfg.figM`). `moveLive` puts the live pane into the
  panel's cell and the ribbon above the grid; `activateGraph(fig)` brings `S.figAct[fid]` or the
  first panel; `viewFor` links X (shareX) and Y (shareY) between panels (`xAuto` when only Y
  is linked, `resolveYAuto`); `runSnaps` draws a panel's picture at its cell's exact size.
  Pictures and exports: `figSvg(fid, W, H, colEx, k)` (every panel in its place, ids prefixed),
  `figH`, `handPic(W, H, k)` (the graph in hand as a still picture, a panel bringing its figure:
  `exportSvg`, `exportPng`, `exportVec`, `copyGraphPicture`), `expBuild` (at the size asked),
  `exportGraphIds`/`allGraphsSvg` (a figure is one item, lettered inside). Commands:
  `makeFigure(gids, o)`, `figPerSpectrum`, `figAddPanel(fid, {gid|cids})`, `figRemovePanel(gid,
  {del})`, `figMovePanel`, `figSave`, `deleteFigure(fid, withPanels)`, `duplicateFigure`,
  `figDlg` (Panels…: Share X and Share Y as lists, `FIG_SHX`/`FIG_SHY`), **shared per column or
  row** (roadmap 4, slice 4): `fig.shareX` is `true` (every panel), `"col"` (the panels of one
  column) or false, `fig.shareY` `true`, `"row"` or false (`figShareOf`, in `normalize`);
  `figRange(fg, key)` over `"all"`, `"c:<n>"` or `"r:<n>"` (cells by their first column or row,
  memoised per key in `FIGRNG`), `figShareKey(F, c, k)`, `figShareRng(fg, c)` (`{x, y}` the ranges a
  panel shows, in `plotCfg` and the pictures' signature), `figSharedWith(F, a, b, k)` (`viewFor`'s
  link: a zoom followed only where the axis is shared); touching, pruned numbers and margins are as
  for every panel. `newFigureDlg` (its Share X shows ticked and fixed while the panels will
  be in one column, from its `valid`), `figMenuItems` (the figure's ⋯), `figPanelItems`;
  **spans**: a cell's `rs`/`cs` (`figLayout` and `figNb` already honour them) are set by
  `figSpan(gid, dr, dc, whole)` (into empty cells only, `figFits`; refused in words) from the
  panel's Span submenu (`figSpanItems`: a column wider or narrower, a row taller or shorter,
  across the whole row); `figSpot` finds the first free place for a span, `figPackSpans` packs
  cells in reading order keeping their spans (adding and taking out panels, Panels… when the
  grid shrinks, and `normalize` when `figClash` finds cells outside the grid or overlapping),
  `figRowsOf`; `figMovePanel` swaps with a panel of the same size or moves into empty cells;
  `graphIn(el, w)` is the graph under a point of a graph window (a figure's panel), for drops;
  `gDropAt`'s `kind:"fig"` (`figTarget`) makes a dropped graph a panel and a chip a new panel.
  `normalize` keeps figures and cleans their cells (each graph in one cell, none a figure,
  inside the grid). The History has a box per panel (`graphTitle`), the Explorer a figure row
  with its panels inside.
- **Tools and menus**: `TOOL_GROUPS` lists every op by kind; `toolMenuItems({col, at})` is
  the menu the History's "+" and Step buttons open, one submenu per group (a group of one
  tool stays a plain item); `dataMenu` (Sheets, Columns `columnsMenuItems`, Sort, Filter…; Subtract baseline…, Clean, Transform, Calibrate; Reshape; Matrix), `plotMenu`,
  `analyzeMenu` (Curve fit…, Peak fit…, Fit tools, Regression; Find peaks…, Integrate…; Signal processing, Calculus, Statistics, Spectroscopy
  `spectroscopyItems`; `anaIt(kind)` an analysis's item, its name the kind's label), `figureMenu`, `exportItems()` (Export, with *Copy graph* and *Copy
  results*). **The menu bar** (FRAME_SPEC U.1): `MB_DOC` and `MB_SCAN` (`[[key, name]]`), `scanWin()` (the scan's window when it is the
  front document, by `docWinIds` and z; `MB_AS` puts another in its place while a list is built), `barKind()` "doc"|"scan",
  `renderMenuBar()` (from `applyWins`: the buttons written again only when the kind changes, an open menu closed), `wireMenuBar()` (listeners on
  the bar, once), `menuItems(key)` each list (File, Edit, Window and Help are one menu in both sets, File and Edit with the
  scan's part). `tools/ux/menucheck.py` compares a crawl of both sets with `ux/spec/menus-after.txt` (`--write` writes it afresh);
  `tools/ux/words.mjs` measures the lists (names, lengths, repeats, depth), `tools/ux/paths.mjs` looks up every *Menu › Item* that Help, a message or a
  tooltip names, `tools/ux/find.mjs` types 122 words people use into the search and says which command answers (`--held` a second list, not to be tuned to).
  A label is a name of two or three words, 28 characters at most, with an ellipsis when a dialog follows; what it does more is its tooltip. `sortViewItems(ci)`
  is Data › Sort and the cell menu's; Edit's Copy, Paste (`wsPasteMenu`), Clear, Fill and Find act on the worksheet. The menu bar
  moves to another menu only after the pointer rests 150 ms on its name.
  **The search** (Ctrl+K in the global key handler, the title bar's `#findBtn`, Help › Search…; `#cmdkModal`, a
  modal through `openModal` with `_cancel`): `cmdkIndex()` walks both sets, the front document's first, each command once
  (its top menu, path and name; the scan's *Analyze (scan)*), to three levels, leaving out separators, headings and swatch rows, each entry `{top, icon, path, label, op, run,
  kbd, title, kw (DOC_KW[op]; `toolItem` returns its `op`), checked, enabled, why, front}`; a scan's commands are there with no scan too, greyed, built on a stub matrix, and
  run with a graph in front they bring the scan forward; `cmdkTerms(q)` the words typed, a phrase of
  `CMDK_SYN` (`CMDK_PHRASES`) kept whole; `cmdkScore(it, words, spare)` (what people call it: `CMDK_SAY[name]` or
  `CMDK_SAY["Menu › name"]`, `cmdkSay`, the whole phrase 40, begun 16; the name itself 45, its beginning 20; then word by word: the name's start 12, a word's start 9, a
  word of what it is called 8 (10 the whole), the submenu it is in 7, anywhere 6, a synonym in the name 8 (`cmdkSynOf`, `CMDK_SYN`), the menu's words 3, the step's search
  words 2, the tooltip 1; a word of one or two letters only at a word's start; +12 the front document's, +1 enabled, +2 a step; `spare` words may be missing);
  `renderCmdk` (nothing typed: *Recent documents*, `gotoRecent`, then *Recent commands* from `kurve.cmdk`, `cmdkRecent`/
  `cmdkRemember`, else *Start here*, six; else the best 40 grouped by menu in the order of each
  group's best, `cmdkMark` bolds the words, `.syn` says "matches <word>" or the tooltip,
  disabled ones `.off` titled *Not available now*, or *Needs a scan or a matrix*), `cmdkHi` (the highlight, `aria-activedescendant`,
  scrolled by hand), `cmdkMove` (↑/↓ and PageUp/PageDown over the disabled), `cmdkRun` (remembers,
  closes, then runs on a timer, an error logged and toasted), `setupCmdk` (Ctrl+K inside closes;
  a press on the backdrop closes). `tools/ux/terms.py` leaves `CMDK_SAY` and `CMDK_SYN` out: it is what people
  type, not what Kurve says.
  **Names with a choice** (COVERAGE_SPEC C.1, 2.1.2027): `CMDK_AS[command]` `[[the choice's words, [names], run]]` (one of a family inside a larger dialog: *Paired t-test*; `cmdkChoices(it)`), the fit models by
  `cmdkModelAs(qn)` (`cmdkFit(model)`), drawn as *opens on …* and run as `it._as.run`; names compared by `cmdkNorm` (hyphens, 1-sample as one sample; `CMDK_STOP` the words passed over); **a new analysis, step
  method or plot kind adds its other names there**. `CMDK_RC`: what only the right-click of a column, a curve or an axis offers, listed too (`rc()` in `cmdkIndex`). `docSearch` finds the articles of the same commands (`docSearch0` the words alone).
  `tools/flows/names.txt` the 208 names of another program's menus, `names.mjs` types them.
  **Documents in it** (FRAME_SPEC §7, U.6; before `CMDK`): `gotoDocs()` every workbook, sheet, graph, figure and its graphs, trend graph, matrix book and its sheets, folder,
  named column with values (`{doc, key, what, icon, label, path, r, run}`) and other project (`proj`), made in one pass over the columns (2 000 columns 3 ms: ask nothing per
  item that walks a list); `gotoScore(it, q, words)` (the whole name 62, its beginning 22, a word's start 9, inside 6, in its place 3, its kind 2; a word at least in its own name);
  `renderCmdk` cuts a menu's group where the best document stands, `GOTO_MAX` (12) documents with *12 of 40*, `Projects` 5, at the foot *Search Help for “…”* (`openHelp(null,
  {search})`). `cmdkPv` the picture of the one marked (`xPicture`), `goSheet`, `goColumn` (selected as a click on its letter), `xReveal(key)` a folder opened to in the tree;
  `xAbout(r)` what a document holds, for the tree and the search. **A menu that lists documents** marks what opens one `goes: true` (left out of `cmdkIndex`: the document is in the
  list itself) and a list of what a command can be done to `into: true` (its items named *Add to graph: Graph 3*). A new such list does the same.
  **Back and forward** (`NAV`, after `gotoRecent`; `#navBack`, `#navFwd`, Alt+←/→, the mouse's buttons 3 and 4, Window › Back, Forward): `navOf()` the open project's `{L, i}`, at most
  fifty places by key (`ws:`, `g:`, `t:`, `mxs:`), this session's; `navNote()` (from `renderXpl`) notes the document in front once it has rested 200 ms, `navNow()` at once;
  `navStep(d)` passes over what is gone, `navGo(d)`, `renderNav` (their tooltips name where they lead). Not while the objective test places its shape (`data-tool="place"`:
  Alt+arrows are its tenth of a cell).
  `openTool(op, {col, at, p})` opens the Tool window with a pending step (ops without settings
  are added at once by `addPipeStep`); `renderTool` shows the target spectrum, its **Input** (the
  data the step reads, which is where it goes: Original data, or After <a step's short name>,
  the step's number when two have one name; the design system's ToolWindow), a before-and-after
  chart (`beforeAfter`) and the step's form.
- **Step forms** (`stepForm(s)`, `wireStepForms(box)`): one form per step, generated from its
  op's `params` schema (types `num`, `int`, `odd`, `log`, `sel`, `bool`, `col`, `cols`,
  `anchors`, `refs`, `code`), the same in the Tool window and the History inspector. Sliders
  preview live (`setParam(s, k, v, false)` + `schedulePreview` → `refreshLive`) and commit on
  change, with one undo entry per control per burst (`beginStepEdit`); a pending step is never
  saved. Anchor and range picking are pointer modes (`S.mode` `anchor` / `range`, `S.pick`).
  The op's `help` is not printed in the form: it is the step's help article's lead and the
  menu item's tooltip. A setting's `hint` is its label's tooltip (`.tipd`, a dotted
  underline). In the History the form ends with "About this step" (`data-act="help"`); the
  Tool window has its title bar's "?" instead, so it calls `stepForm(s, {tool:true})`.
- **History** (`renderFlow`, `flowLayout(per)`; roadmap 6, slice 2: **zoom**, `flowZoom()`/
  `setFlowZoom(z)`, 30 to 200 %, `kurve.flowzoom`, the canvas's CSS `zoom`, the bar's `.fzoom`
  (`#fZoomOut`, `#fZoom` back to 100 %, `#fZoomIn`, `#fZoomFit`) and Ctrl+wheel; **wrapped lanes**,
  `S.flowPer` lanes across (from the view's width at that zoom), `flowLayout` putting the lanes past
  it in bands below (`n.band`, a row between), the original data's box over the first band, the
  graphs' boxes under the last; `S.flowPack` (`#fPack`, *Wrap lanes*, on); a step dragged within
  its lane's own steps (`m.c===n.c`) by the pointer's travel over the zoom, and moved by id (the
  boxes hold the cache's copies of the steps; `stepMenuItems` finds the live step by id too);
  roadmap 9, slice 3: past `FLOW_VMAX` (300) boxes only those about the view are drawn, a screen
  beyond it each way (`flowDraw(force, keep)`, `S.flowL {L, cur, win, keys}`, again on a scroll
  that comes within half a screen of what is drawn; the selected box and the one with the keys
  always drawn; `flowEdgesSvg(L, win)` the lines that cross the window; the keys' `go` and
  `scrollFlowTo` draw a box before going to it; `renderFlowNodes` redraws the canvas alone); a
  lane of a lower band is fed by a short line over its box (`e.stub`), not a line from the
  original data's box behind the bands above):
  lanes of boxes, one per spectrum, placed depth
  first so a derived spectrum branches off its source's original or processed box; an
  "Original data" box above the columns (their check codes); step boxes in order (dashed while
  pending); the processed box; a
  Peaks box when the spectrum has a peak set (its labels typed in the inspector, what it was
  found with, a warning when the processing changed since); a Bands box when bands are drawn on
  its axis (`integ:` + id: the areas, shares and ratios); a fit box when the spectrum has
  fits; with several graphs a box per graph (`kind:"graph"`, key `graph:<id>`) below the spectra, fed by dotted lines from the last box of
  each spectrum it shows, with its layout, annotations, recent changes and discussion
  (selecting it brings the graph forward); otherwise a Figure box below everything when the
  graph has lines, ranges, text or labels
  of its own (each listed with Edit and Delete, and the recent changes to the figure from the
  log). Steps that read another spectrum (`deps`) get a dashed line
  from it. `S.flowSel` is the selected box (`table`, `figure`, or `raw:`, `src:`, `step:`,
  `final:`, `peaks:`, `fit:` + id); selecting drives the graph's stage. Boxes drag to reorder, the "+" on a line
  inserts a step there, arrows move between boxes, Alt+↑/↓ moves a step, Delete deletes it,
  right-click opens its menu. `flowInspector(node)` shows a step's form and actions, the
  raw record and fingerprint, the final data's numbers and new-spectrum actions, or the list
  of fits, and under each its discussion (`flowDiscHtml`). A box with comments carries a badge
  (`.fn-c`, open threads, or the resolved count greyed); clicking it opens the discussion, and
  C on a box does too. `S.flowInsp` hides
  the inspector; `S.flowTab` is `flow` or `log`.
- **Python** was removed (round 6, the user's request): no window, menu item, worker or Pyodide.
  A project made with it keeps each Python step as a stored result (see the pipeline's
  `python` op); nothing can run code.
- **Preferences** (`openPrefs`, `#prefModal`, the gear `#prefBtn`, File and File › Preferences…
  , Ctrl+,; as the design system's: History, Appearance with Theme Light, Dark,
  System and Style, Animations, Layout (*Project Explorer* Beside or Over, `XPL.over`), Graphs (*Link the X zoom of graphs*, `#prLinkX`, `setLinkX`, off
  by default; 25.11), Typing text, After an import, Errors; each switch's explanation
  its tooltip, Done alone in the footer): `PREF_DEF` (`history`, `anim`, `flowAuto`, `notify`), `prefGet(k)`/`prefSet(k, v)`
  under `kurve.pref.<k>`, per browser. **History off** (`histOn()` false) keeps nothing from then
  on: `save` writes no log line (a deferred error line aside), `makeStep` no `t`/`by`,
  `fitHistory` no new entry, `recordRaw` keeps the fingerprint but no record entry (so
  `rawVerified()` still holds), `who()` names nobody, the History does not open by itself, and
  the Log tab says the history is off; `clearHistory()` empties a project's log, fit history and
  record (confirmed, one undo entry). **Errors** are kept either way: `noteError` (the
  browser's list, `kurve.errors`, the last 50, shown in Preferences with Copy and Clear),
  `logError` (that, and a project log entry `{err:true}`), and the window's `error` and
  `unhandledrejection` listeners. **Messages** (27.11, `notify`, off): `toastKind(msg, opt)` (`opt.kind` "done" or "say", else
  `TOAST_SAY`, a warning or refusal's words, then `TOAST_DONE`, a report's), and a "done" message with Messages off goes to
  `sbSay(msg, opt)` (a message whose action is Undo is "done" unless it warns, 26.12; `tools/ux/said.mjs` measures every message against
  FRAME_SPEC §2; `#sbMsg` in place of the status bar's hint, six seconds, ten with its button; `#toastMsg` keeps the text)
  instead of the toast. **Animations**: `animOn()` (the preference and not the
  system's reduced motion), `applyAnim()` sets `data-noanim` on the root, which every CSS
  animation is guarded by. *Open the Overview* is `kurve.ovAuto`.
- **Discussion** (`threadIndex`, `threadHtml`, `wireThreads`, `threadAct`, `renderThread`,
  `flowDiscHtml`, `renderFlowDisc`, `refreshComments`, `goNode`, `goAnchor`,
  `reportDiscussionHtml`): a comment is `{uid, text, anchor, t, resolved, resolvedBy, parent?,
  edited?, deleted?}`. The first comment of a thread carries the anchor: a point, a spot, the
  fit, or a History box (`{type:"node", key, col, label}`; `nodeAnchor(key)`, and `nodeLabel`
  says "(since removed)" when the step or graph is gone, until undo brings it back; a key from
  before version 5, `figure` or `figure:<n>`, the first graph's box then, is the graph it became,
  `p.mainWas`, through `nodeKeyNow`/`legacyFigGraph`, in `threadIndex`, `nodeLabel` and `goNode`). A reply names its
  thread in `parent` and a reply to a resolved thread reopens it; deleting a first comment that
  has replies leaves "This comment was deleted" (`deleted`), and every delete offers Undo.
  Only your own comments can be edited or deleted. The same thread markup and handlers serve
  the Discussion window (Open/All filter) and a box's inspector; drafts live in `S.cDrafts`
  keyed `node:<key>`, `reply:<id>` or `edit:<id>`, so a redraw never loses what is typed, and
  the caret is kept (`keepCaret`/`putCaret`). Comments live beside the project, not in it:
  undo never takes a colleague's words back. The report ends with every thread, and each step
  in its Processing list says how many threads it has. **Unread** (roadmap 10, slice 1): per
  browser and project (`kurve.seen` `{pid: {base, th: {thread id: time}}}`, `seenAll`, `seenOf`,
  `seenSave`; `seenBase(pid)` on a project's first comments here, so an old project is not all
  new); `cmtMine`, `cmtNew(c, tid)` (someone else's, after `max(base, th[tid])`), `threadNew(t)`,
  `unreadCount(list)`; a comment new says New (`.cmt.new`, `.newc`), its thread `.thr.unread`, a
  History box's badge `.fn-c.new` (and *n new* in its label), the Discussion's title badge and
  `winBadge("disc")` count them (`.badge.new`), the Discussion bar *n new* and *Mark all read*
  (`data-dread`, `seenMark()`); `seenSoon()` (after `renderThread`, `renderFlow`, `renderFlowDisc`)
  reads the threads with something new on screen `SEEN_MS` (1.5 s) later (`seenMark(list)`: each
  read up to its newest comment). **Mentions** (slice 2): `mentionPeople()` (`S.profiles` with a
  name, not oneself; `refreshProfiles` asks for the mentioned too), `setupMentions()` (one list,
  `.fxs.msug`, under any comment box, `textarea.ctext` or `#cText`, on `@` and the start of a name;
  ↑/↓, Enter or Tab, a click, Esc; its keys taken before the box's own), `mentionsIn(text)` (the
  ids whose `@Name` the text holds, a longer name first), `withMentions(o)` on every post and
  `mentions` on an edit; `cmtTextHtml(c)` marks the names (`.ment`, `.ment.me`); `mentionsMe`, a new
  comment naming you says *Mentions you*; `mentionToast(list, before)` (in the comments' watch, by
  `S.cKnown`) says the latest that arrived, with Go; `threadForMe` and the Discussion's *For you*
  (`S.discFilter` "me"). **Proposals** (slice 3): a comment's `propose {step, op, col, from, to,
  applied?}` (only the settings changed); `PROP_TYPES`/`propParams(s)` (sel, text, bool, col, log,
  int, odd, num, as shown), `proposeDlg(key)` (*Propose settings…* in a step's composer,
  `data-cact="propose"`: `formDlg` with `paramControl`'s fields, ids `pp-…` so none is twice in the
  page, a range and its number kept together, Post waiting for a change, a reason `#ppWhy`; a new
  thread on the step), `propState(pr)` (`gone`, `has`, `moved`, `propSame`), `propHtml(c)` (the
  changes by `paramText`, where it stands, *Apply* `data-cact="papply"` unless the step has them or
  is gone), `applyProposal(cid)` (one undo step, `s.p` merged, a log line naming whose, a toast with
  Undo, `applied {by, t}` on the comment); the report lists each proposal.
- **Statistics window** (`renderStats`): descriptive statistics of every spectrum (final or
  raw, all X or the visible range: n, mean, SD, SE, median, min, max; the spectral measures,
  X at max, noise σ, S/N, area and centroid, behind *Noise, S/N and area*, `#stSpec`,
  `S.stOpt.spec` "on"/"off", else on when `looksLikeSpectrum` of the active column; `statsData`
  returns `spec`, and `statsTsv` copies the same columns), the visible-range integral
  (`measureHtml`, over `viewRng()`, never the fit's range), and Pearson r between spectra on the
  analysed one's X (`corrMatrix(cols, rng, only)`: each pair once; past 12 spectra a column of
  each against the analysed one, not a square table); Copy gives it as TSV. Past `STAT_MAX` (200)
  columns the tables list the first 200 and the active and selected ones, with a *Show them all*
  button (`data-stall`, `S.stAll`); Copy (`statsTsv`) gives every column. `statRow` is kept per
  series and range (`STATM`, `statRow0` the work; the row given back with today's column).
- **The Fit panel's form** (FRAME_SPEC U.4, 26.12; the same pattern in Peaks and Objective test: what it works on, the task with what it gave, folds, the
  foot): `fitModeSeg()` its head (`.fithd`: the kind, `#fwN` the points, `#fitSets`), `fitWhereHtml()` (`.fwhere`, a row `.fwr` each: `#fwCol`, the range), and
  the **folds** `pfold(key, title, sum, inner, {id, open, tip, cls})` in a `.folds` (`details.grp.pdcard`, joined into one list by CSS, the Format pane's too): `sum` the
  present value on the row, HTML or a function that `foldSums(box)` asks again after a change in the panel; open ones in `S.pdOpen` (one listener on the
  document). Keys `fit-how` (Weights: `fitHowSum`), `fit-cons`, `fit-int` (`fitIntSum`), `fit-graph` (`fitGraphSum`), `fit-when` (a peak fit's *Fit control*); `#fitCtl` and
  `#fitLog` are folds with states of their own. `renderFit()` keeps the keys in the field they are in, and what is typed there, across its redraw (`renderFit0`). A
  draft's `gi` is the starting values as `guessDraft` measured them: untouched, they are measured again on a new range (`setFitRange`). The model list marks the best
  match by its name (`.mp-i.best`), which Enter takes. A test reaches a folded field by `reveal(locator)` (flows' lib.mjs) or `fold(p, sel)` (fit-drive).
- **Peak fit panel** (`renderPeakFit`): with no peaks, finding them; with peaks, `.plist`: a row `.pcard-h` a peak (`[data-psel]`, its centre, FWHM and area, the fitted
  values while the draft is the fit), the one selected (`S.selPeak`) open under it (name, shape, `.ptab`), the baseline the last row (`[data-bsel]`, open while `S.pfBase` and no
  peak is), `#ptype` every peak's shape (*Several* when they differ), and finding again the fold `#pfPanel`. The finder (`pfPanelHtml`: `pfKeepHtml` the rule and its value, `pfMoreHtml` the rest, folded, `pfRejHtml`;
  the finder's settings in `S.pf`, a live preview on the graph from `pfRun`, the peaks it would
  find in a table and the ones not counted as peaks with their reasons, each with an Add button;
  `runPeakFinder(append)` seeds the draft from them, measuring a peak on a larger one's tail
  from its own valleys); its header's **Add**, `#pfAddMode`, is the Add peak pointer mode; both fits have
  an *On the graph* fold (`fitResidHtml(peaks)`, `.fitshow`: the residuals `#fitResid`, the
  confidence band `#fitBandC` (`bandConf`), the prediction band `#fitBandP` (`bandPred`), and
  for a peak fit each fitted peak shaded `#fitPkFill` (`series.__peaks.fill`)), also Analyze › Curve fit…
  ; for the residuals `residOn(cfg,
  fit)` is every reader's door (`resid` true or false by hand; "auto" or missing: on for a peak
  fit, off for a curve fit; `residHint()` the fit the window is set to make); then the
  confidence level. The curve
  fit's model starts from `suggestModel()` (`{id, why}`, memoised per series: linear, expdec,
  boltz or gauss from the points' shape) unless the project has a `prefModel`; while another is
  chosen the window says *Suggested:* with the model's name as a button (`#useSugg`, the reason
  its tooltip), and nothing while it is the one chosen. `pfBaseline` subtracts the draft's
  baseline before searching without changing it. Its *Label only* hands the peaks to
  the Peaks window's set instead (`findPeaksInto`, over the fit's range). Above both kinds of
  fit, `fitWhereHtml` says what is fitted: Column (with several; `goSpectrum`) and Range from
  … to …: **all the data** unless typed or taken from the zoom with *View* (`#fwView`), the
  points it holds at the head (`#fwN`, "81 points") (
  `fitRngOf(c)` reads `S.fitRng[pid:colId]` `{x0, x1, xu}`, null for all, or a fit's own `range`
  on the same processing (a fit keeps its points' ends as `range` either way; `allX: true` says that
  none was typed, and `batchTemplate` then gives a null range: every column over all of its own data); `setFitRange(a, b)`, `xExtent`; `fitRange`/`fitPoints` read it, and
  zooming never changes it; `buildPlot` shades what it leaves out, `g.fitrange`, while the Fit
  window is open and the Peaks window is not; `fitFoundPeaks` takes the set's range;
  `wireFitWhere`), and the
  footer ends in **Done** (`#fitDone`, closes the window). Each peak card has a name field
  (`data-pname`, `setPeakName(k, v, "draft")`), and under the fit a row of chips says what the
  labels show (`data-fplf`, `fplToggleField`) with More… (the Format dialog's `fpeaks` page).
- **Peaks window** (`openPeakFinder`, `renderPeaks`, `wirePeaks`): finding peaks without
  fitting them. A spectrum's **peak set** is peak labels on the graph, annotations with
  `grp:"pk:<colId>"`, each with its typed label `lab`, its mark `mk`, the finder's numbers
  `pk:{h, w, snr}` and `manual` when placed by hand; `p.found[colId]` records the set
  (`{opts, sig, at, by, style, ex, mem, n, rng, xu, follow, re}`: the finder's settings, the
  processing it was found on, the style shared by the set (`PK_STYLE`: `mk`, `show`, `rot`,
  `dec`, `unit`, `color`, `size`), peaks removed by hand that a new search leaves out
  (`{x, xu, row}`), the labels of peaks a search no longer finds, given back when one finds
  them again, the range and X units it was found over, whether it follows the processing, and
  when it last did). Each peak's annotation carries its recorded `row`. `peakSearchOn(c, opts,
  rng, xu)` searches any spectrum's final data (masked points out, a straight baseline through
  the lowest fifth; never the fit's), and `mergePeakSet` makes the result the set: the same
  peak is within a quarter of its width in the same units, or on the same recorded row give or
  take three after a change of units, so labels survive a conversion to wavelength.
  `findPeaksInto` (the analysed spectrum, over the view) and `findPeaksEvery` (every spectrum,
  one undo entry) use them; every change to the finder's settings searches again at once.
  **Following**: `followPeakSets()`, first thing in `renderAll`, finds a set again with its own
  settings and range whenever its spectrum's `pipeSig` changes, with no undo entry of its own
  (undoing the step brings the old set back with it) and a log line; off per set
  (`follow:false`, "Find them again whenever the processing changes"), and then the set says
  it is out of date. `allFoundTableText` is every set in one table (Copy all).
  `peakText(style, lab)` is what a label shows (`show`: the position, your label or else the
  position, both, only yours, nothing); `{x}` in any label or line text stands for the
  position (`annoPos`). `setPeakStyle` restyles the whole set, `setPeakLabel` types one
  label, `removeFoundPeak` (also what Delete on a set's label does), `clearFoundPeaks`,
  `addToPeakSet` (the Label tool on a spectrum with a set), `peakRows`/`foundTableText` (the
  table; `said` has `{x}` written out), `fitFoundPeaks` (seeds `S.pdraft` from the set and
  opens the Fit window: fitting is optional). The window's parts, labelled in one or two words
  as the design system's PeakFinder is (the longer sense in each tooltip): the **column**
  (always shown, with Every column), the range (All, + View, + Select on graph) and *Keep if* with its value; then the table; then folds:
  **Search settings** (`pfFormParts(o)` `{keep, rest, more}`, the finder's form under `pk-pf…` ids so the Fit window's can be
  open too; Method, Noise, Log scale, Direction, Smoothing, Min width, Min
  spacing, Max peaks, each list's short names the last entry of `PF_METHODS`, `PF_MODES`,
  `PF_NOISE`, their long ones for the log and the History; Auto-update, Defaults), **Peaks** (a
  table with a label field each, Find, remove, Copy, Clear, Add), **Rejected** (the fold `#pkRej`: the
  candidates not counted as peaks, with Add), **Identify** (naming from known lines), *In every column*
  (`pk-across`, with several sets on one axis: each matched peak once, its spread, in how many, one
  label for every one, a chart button for its trend), On the graph (`pk-graph`: Mark, Label: `PK_MARKS`,
  `PK_SHOW`), and a pinned footer on one row: **Done** (closes the window; the peaks stay),
  then the optional Fit…, Integrate and Labels…. **Regions**: parts of the spectrum
  searched each with its own finder settings. A set keeps them (`found[c].regs`, `[{id, x0, x1,
  o}]` in its units; `rng` too when there is one, for older readers); before a set,
  `S.pkRegs[c.id]`. `normRegs`, `regsOfSet(f)` (an older set's `rng` is one region with its
  `opts`), `pkRegsOf(c)`, `pkRangeOf(c)` (their span, or null), `pkSelReg` (the one whose
  settings the form shows, `S.pkReg`), `searchRegions(c, regs, xu, base)` (each region
  searched alone, results laid end to end, a peak found twice counted once), `setPkRegs(regs,
  why)` (one undo entry, searches again), `addPkRegion` (the view, or a drag: `pickPkRange`,
  `S.pick.pkr`, read in `setPickedRange`), `removePkRegion`, `setPkRange(rng)` (one region). Each
  region's edges drag on the graph (roadmap 3, slice 5): `buildPlot` draws a transparent strip on
  each (`data-prh="<id>:x0|x1"`, a `<title>`), the plot's pointerdown takes it in the Zoom, Pan
  and Label tools (`S.prdrag {col, id, edge, x0, regs, moved}`, a copy of the regions the drawing
  reads while it lasts), `dragRegion` follows with a tip, `commitRegionDrag` is `setPkRegs` (one
  undo step, a new search); a press without moving selects the region. The
  table (`.pkregs`: edges typed, `pfSummary` of its settings, the peaks in it, ×); the
  **Search settings** (`#pkHow`) and *Keep if* edit the selected
  region's (`#pkRegSel`), with Same for all, or with no regions `S.pf`. `findPeaksInto({regs|rng})`,
  `findPeaksEvery` (the analysed spectrum's regions on every spectrum on its axis) and
  `followPeakSets` (the set's own) all go through `searchRegions`. While the window is open
  `buildPlot` shades what no region covers (`.pkrange`) and numbers the regions, the selected
  one in the accent colour. **Noise** (`PF_NOISE`, `o.noise`): `pkSearchOpts(c, o, pts)`
  turns the settings into `peakSearch`'s: for `auto` the error bars (`sigma`, each point's `e`)
  when every point has one, else, and for `counts`, counting statistics
  when it can (`countNoise`: √N from the counts as recorded in each point's row, averaged over
  five channels, through `countsPerY` (counts 1, counts per second the live time from
  `specMeta`/`liveTimeOf`) for the raw and the final units; null when the final unit is not
  counts), else `local` (counts asked for) or `global`. **Known lines** (`#pkId`, Name them
  from known lines): `LINE_LIBS` (the natural background's gamma lines and calibration
  sources, keV, with intensities), the project's lists `p.lines` (`[{id, name, unit,
  items}]`, in `UNDO_KEYS`; `editLineList` (paste or read a file, `parseLineList`),
  `deleteLineList`), `lineLibs`, `lineLib`, `lineScale` (eV, keV, MeV; null otherwise),
  `linesFor(lib, xu)` (the lines in the spectrum's units, or why not), `idfOpts` (`S.idf`,
  `kurve.idf`: list, tolerance, label form, keep typed), `idMatchOpts` (a typed tolerance, or
  each peak's FWHM with half the median as a floor), `identifyPeaks(c)` (`matchLines`, then each
  peak's annotation gets `line {x, name, lib, d}` and its label by `lineLabel`; a label typed
  by hand, `typed`, stays; one undo entry; `S.idLast` for the summary and the offset),
  `nuclidesFor(c)` (the set's peaks, `idPeaksOf(c, rows)` each with the net counts of a counted
  window around it, the spectrum's range, the efficiency curve) and `nuclideTableHtml(c)` (under
  *Identify* once peaks are named: nuclide, verdict `NUC_V`, lines found of expected, the strongest,
  whether the strengths agree; the lines and shared peaks on a line under each, `tr.rmore.show`);
  `identifyPeaks` names a peak after a present nuclide's line in reach rather than an unlikely one's.
  `setPeakLine`/`peakLineMenu` (the table's Line column: the lines near a peak), and the copied
  table and the report carry the line and the peak's offset from it.
  `pkUndo` makes one undo entry per burst of the same kind of change.
- **Integrate window** (`openIntegrate`, `renderInteg`, `wireInteg`): bands measured without
  a fit. `p.integ = {bands, ref, avg, show}`: each band a window `{id, x1, x2, xu, lab, base}`
  in the X units it was drawn in, applying to every spectrum on that axis (`bandsFor(c)`), so
  the same windows give the same bands of every sample; `ref` the band the others are divided
  by, `avg` the points averaged at each end of a line baseline, `show` whether the graph shades
  them. Nothing measured is stored: `bandCalc(c)` runs `integrateBand` on the final data
  (masked points out, the spectrum's `noiseSigma`, its error bars if any), memoised per final
  series, and adds `pct` of the total and `ratio`/`ratioErr` to the reference, so the numbers
  follow the processing. `addBand`, `updateBand`, `removeBand` (and Delete on a selected band,
  `S.bandSel`), `clearBands`, `saveInteg`; `pickBands()` turns on the range pick
  (`S.pick = {integ:true}`), which stays on for the next band until Esc; `bandsFromPeaksUI`
  puts windows around the Peaks window's set, or around peaks found now, in place of the bands
  on that axis. The table (name, edges, baseline, area ± error, height, position, FWHM, %,
  ratio, the reference radio; narrower windows drop columns by container query, and on a phone
  the edges are dragged on the graph instead) or, for several spectra, a row per spectrum
  (`integEveryRows`, `integAllText`); Copy is TSV (`integTableText`, the counting columns appended
  by it to `integTableText0`'s). **Counting** (roadmap 3, slice 2): `countSetup(c)` says whether a
  spectrum's bands can be counted (`{kc, t, why, unit}`: its unit counts, or counts/s with a live
  time, `countsPerY`; no step but those in `COUNT_SAFE`, which move X, scale Y or leave points out;
  not a derived spectrum; `why` in words otherwise), `bandCalc` adds each band's `cnt`
  (`countBand`) and `res.cs`, and `integCountHtml(res, ro)` is the *Counting* part under the table
  (`details#igCnt`, `S.igCnt`; `table.igcnt`: net counts ± σ, the rate, detected or not against the
  critical level, a band's `ig` (emission probability, %) and `eff` (full-energy efficiency, %)
  typed (`data-igk`, one undo entry, refused in words outside 0–100), the activity or, not detected,
  the detection limit as one, `activityOf(cn, t, eff, ig, effErr)`, the efficiency's error carried;
  *Detected* a column of its own (`td.igdet`, Yes or No, the critical level its tooltip), a window
  wider than the resolution marked by its name and said in a note under the table; narrow, the rate
  left out and the two settings' headings their symbols, `.hw`/`.hn`). The report's band integrals add a
  counted table per spectrum. **The detector's curves** (slice 3): `p.detcal = {eff:{pts:[{E, eff,
  err}], deg, xu}, fwhm:{pts:[{E, w}], deg, xu}}` (in `UNDO_KEYS`; `detCalOf(p)` cleaned,
  `detCurve(kind, xu)` the fitted curve for that X unit, memoised in `DCMEMO`); `bandEff(q, ec)` a
  window's efficiency, typed or the curve's at its centre (`from`, the field's greyed placeholder and
  its tooltip); a window wider than 1.3 times the resolution curve there is marked (`.warnc`, "two
  lines?"). `detCalDlg(kind)` (Analyze › Spectroscopy › Efficiency curve…,
  Resolution against energy…): `formDlg` with a table of points (`#dcRows`, `data-dci`/`data-dck`,
  `data-dcdel`), `#dcAdd`, `#dcFrom` (efficiency: the counted windows with their emission and the
  source's activity `#dcAct`, ε = N ÷ (A·t·I); resolution: the windows' FWHM and the fitted peaks'),
  `#dcDeg`, the drawing `dcPlotSvg(rows, cv, eff, xu)` (log–log for the efficiency) and `#dcMsg`;
  Save is one undo entry and a log line; listeners on the dialog's own elements. On the graph
  `bandsSvg("under")` shades each band between the curve and its baseline and dashes the
  baseline, and `bandsSvg("top")` draws its edges (`data-bh`, drag one) and a strip along the
  top with its name (`data-bb`, drag it to move the window): `S.bdrag`, `dragBand`,
  `commitBandDrag` (one undo entry per drag). Only the analysed spectrum's, on the final data,
  overlaid or on its own axis. The Peaks window's *Integrate* is `bandsFromPeaksUI` too.
- **Overview** (`openOverview`, `renderOverview`, `overviewOf(d)`, `overviewSteps(o, c)`):
  what a spectrum is like before anything is done to it, from the data as recorded or after
  processing (`S.ovStage`). `overviewOf` (memoised per series) measures the points (missing,
  order, repeats, gaps, evenness from `spacing`), the noise, the bands (`detectBands`, after
  `despikeY` has set spikes aside) with their widths in points, the spikes, flat tops at the
  maximum, points below zero (a warning only past five times the noise), and the background
  the Subtract background step would take with its own suggested settings, called flat,
  sloping or curved against the strongest band. `overviewSteps` turns that into first steps
  in pipeline order (sort, average repeats, remove spikes, resample, subtract the background,
  smooth only if the narrowest band spans 7 points or more), each opening its tool
  (`openTool`) with settings measured from the data, and marked done when the spectrum already
  has the step. It opens after an import that plots one column, when that column looks like a
  spectrum (`looksLikeSpectrum(c)`: 50 points or more, in order, evenly spaced, a band at least
  five times the noise; the same test gates *Label the peak at…* on a curve and the statistics'
  spectral measures) (`autoOverview`, off per browser under
  `kurve.ovAuto`), from Analyze › Spectroscopy › Spectrum overview…, and from a raw box in the History.
- **Reading values** (the `readers` module after `MODE_HINT`; DESIGN.md, Menus and the toolbar):
  two pointer modes, `reader` and `cross`. `readerCurves()` (the curves drawn, their points on
  screen), `readerNear(px, py, maxd)`, `rdPin(hit, say)`, `rdStep(dk, dc)` (along a curve, between
  curves), `rdIntoView`, `rdFind(axis, txt)` (the nearest point with that X or Y, brought into
  view), keyed per project and graph (`rdKey`); the X–Y lines `xhState()` (`{x, y, mode}`),
  `XH_MODES` (both, vertical, horizontal; `xhMode`/`setXhMode`, `kurve.xh`), `xhCrossings(rc, axis,
  at)` (by interpolation on screen), dragged by `xhDown`/`xhMove` (`S.xhdrag`). `drawReaders()`
  draws `#rdLayer` over the plot (rings, guides, the lines with hit strips `data-xh="v|h|c"`, tags
  `.rdtag`) after every `renderPlot`; `renderRdCard(full)` the card `#rdCard`, fixed in `#app`
  (so it goes anywhere on the screen, over any window, and a dialog makes it inert; z 38, under
  the Explorer's drawer, dialogs, menus and toasts; hidden with no graph on the desk), rebuilt
  only when its `data-sig` changes, the values written in place; `placeRdCard` (where it was put,
  else the top right of `#figure`, always whole in the window, again on the window's `resize`),
  `rdMem`/`rdMemSet` (`kurve.rdcard`: `x`, `y` once moved, `w`, `h` once resized; what does not
  read is nothing), `RD_MIN`, its head `[data-rdmove]` dragged and double-clicked (back by the
  graph) and its grip `[data-rdgrip]` dragged (`.rdmoving` while either), `wireRdCard`, `rdText`
  for Copy. The keys are in `graphKey`. Neither writes to the project. On a matrix's map (`g.mat`) both read cells, their card the
  image view's panel (IMAGE_SPEC I.8, `rdMatCtx` and `scanRead…`; see Matrices).
  `graphOnDesk()`/`syncGraphTools()` (end of `renderTop` and `applyWins`) hide the toolbar's
  `.tg` group with no graph on the desk (`body.nograph`); the menus keep their shape, and Plot ›
  View and Figure's items are greyed without `GID()`.
- **Values typed or picked** (`comboHtml(attrs, val, list, {unit, ro, ph})`, `CMB` the lists,
  `setupCombos`): a text field carrying the form's own attributes (`data-pd`, `data-num`,
  `data-min`/`data-max`, clamped by the Format dialog's `onVal`) and `.combo-b`, which drops the
  list (`toggleMenu`, `focus:"checked"`: `openMenu` puts the keys on the checked radio item);
  ↑/↓ step through the list (`comboSet` dispatches input and change). The Format dialog's `cmb`
  replaced its sliders but opacity's; the text bar's size is one (`.tszc`).
- **Transitions that survive a redraw** (`setupMotionKeep`, `MKEEP`, `ctlKey`, `segKey`): a
  switch changed or a segmented choice clicked is remembered for 500 ms; when a redraw puts its
  twin in its place (a MutationObserver), the knob's slide or the fill's cross-fade is played on
  the twin with `animate`.
- **Typing on the graph**: one box for every text, `inlineBox(o)` (`.inled`: `#inledIn`, an
  input or for several lines a textarea, formatted or LaTeX (`richMount(box)`, its editor
  `#inledInNed` with `data-enterkeeps`; the box's keys and blur listen on both), `rtool("inledIn")`,
  ⋯ `data-inmore` for `o.more`, and `.inled-pv`: in LaTeX the text typeset by
  `texPreview(v, 17, o.st)` in its own style once it has LaTeX, else the keys and a few examples;
  formatted, the keys only; redrawn on the input's `richmode` event). `o.el` (or `o.rect`) is what it covers; Enter
  keeps (`o.keep(v)`), Esc leaves (`o.cancel`), a click elsewhere keeps unless the symbol grid
  is open (`spOpen`). Built on it: `inlineEditTitle(k)` (graph and axis titles,
  `titleStyleOf(k)` for the preview), `inlineEditLegend(hit)` (`"title"`, or `"leg:<id>"`: the
  series' `label`, `__fit` too; the title box goes above the legend when there is none),
  `inlineEditAnno(id, {fresh})` (labels and text, and the text of lines, ranges, arrows and
  shapes; a set's peak takes `lab`; empty text on a label or line shows its position) and
  `inlineNewText(pt)`. `annoDouble(id, onText)` is the double click (and Enter or F2 on a
  selected annotation): typing for labels and text, and for a line's, range's or shape's text
  when the press was on it (`S.andrag.txt`), else its Format page. Rich text groups carry
  `data-rt`, so `[data-rt], text` finds what to cover. In dialogs a rich field is `.rfield`: the
  field, `rtool(id)` and `texPv(id, v)` (`.texpv[data-texpv]`, kept up to date by an input
  listener in `setupRichTools`, empty while formatted).
- **Formatted or LaTeX** (DESIGN.md, Text: two ways to type it): every `[data-rich]` field is
  mounted by `richMount(root)` (a MutationObserver in `setupRichTools`, and directly by
  `inlineBox` and `renderPlotDetails` before they restore the focus): `richApply(inp, want)` puts
  a contenteditable editor before it (`.inp.ned`, `.multi` for a textarea, id `<input id>Ned`,
  `inp._ned`, `inp._mode` `"nat"` or `"tex"`) and, formatted, shows `natHtml(texToNat(value))`
  and hides the input (`.rich-hid`: focusable, tabindex -1, aria-hidden; focus sent to it goes to
  the editor, `richFocus(inp, all)`), the `.rfield`/`.inled` marked `.nat`. LaTeX is
  `prefGet("texLatex")` (`texLatexOn()`, `PREF_DEF` false), set by `setTexMode(latex, from)`
  (the `[data-rtmode]` button of `rtool`, Preferences › Typing text), which applies to every
  mounted field; a value `texToNat` cannot show stays `"tex"` (a toast when it was the field
  clicked). `natWire`: every edit writes `natToTex(natRead(ned))` into the input and dispatches
  `input` (`natSync`); leaving dispatches `change` (not when the focus went into the symbol
  list); Enter in one line dispatches `change` and then a keydown Enter on the input (a dialog's
  OK), in several lines a `<br>` (`insertLineBreak`); Ctrl+B/I/U and `format*` inputs other than
  scripts are refused; paste is plain text. `natScript(inp, "^"|"_")` is
  `execCommand("superscript"|"subscript")`, and `natTools` (on `selectionchange`) presses x² or
  x₂ where the caret is. The pure part is in the TEX block: `texToNat(src)` (runs `{s, v}`, v 1
  raised, -1 lowered; null for maths, fractions, roots, accents, fonts, set spaces, nested
  scripts, a stacked sub- and superscript, or `\{x\}`), `natToTex(runs)` (`natEsc`: `\ $ { } ~`
  escaped, placeholders `NAT_PH` kept; `{}` between a subscript and a superscript), `natMerge`;
  `tools/tex-test.mjs` checks that every text written back draws as before. **The symbols**:
  `SYM_KINDS` (eleven kinds, about 240, each `char name words`), `SYM_TEX` (LaTeX's usual
  command, from `TEX_SYM` less Kurve's own names), `openSymPicker(btn, target, {keys})` (`.sympick`:
  a search `.sysearch`, kinds `.syk` with grids `.sygrid`, the hovered one named in `.syname`;
  the editor's selection kept and put back; formatted, `insertText` of the character; LaTeX, the
  command, with `{}` before a letter; Shift+click keeps it open; arrows, Enter, Escape).
- **The legend selected** (`S.legSel = {g, hit}`, `hit` `"box"`, `"title"` or `"leg:<id>"`): a
  click selects (a dashed outline round the legend, the entry shaded, both drawn by
  `buildPlot` with `pointer-events="none"`; every entry and the title have a transparent hit
  rectangle, `geo.legOrd` their order); a click on what is selected, a double click, Enter or
  F2 types over it (`inlineEditLegend`); ↑/↓ move through `geo.legOrd`, Esc lets go; a click
  elsewhere, an annotation selected or a project switch clears it. Right-click selects too and
  opens `legendMenuItems(hit)`.
- **One menu order for text** (DESIGN.md): `textMenu(o)` builds the right-click menu of
  anything with text: its name; Edit text; Size (`TXT_PTS`), Bold, Italic, Colour (swatches,
  Automatic); `o.own`; Format…; Delete. `titleMenuItems(k)` (with `titleTxt(k)`: the graph
  title's `txt.title`, an axis title's own `ax[k].tst`), `legendMenuItems(hit)` (an entry's
  menu adds the curve's Hide, Show only and Show every (`curveShowItems`), Leave it out of the legend, Back to the name, its line…, and the legend's own items under
  Legend), `annoMenuItems(id)` (`ANNO_TX` maps the text keys onto the annotation's). An axis
  title's own style, `ax[k].tst` (`{fam, name, size, b, i, u, color}`, in `FMT_AX`), is drawn
  through `AT(k)` in `buildPlot` (every axis title's `TS.axis` under it) and edited on its axis
  page by `txtBarHtml("axt:"+k, …)` (`pdTxtGet`/`pdTxtSet` map `axt:` onto `ax.k.tst`).
- **Adding annotations**: the Format pane's Labels page has one Add button
  (`data-pdaddmenu`, a menu of `ANNO_ADD` with icons) calling `pdAddAnno(k)`; `addLineDlg(t)`
  (Figure › Annotate › Vertical line…, Horizontal line…) is one dialog: direction and text as
  segmented radiogroups (`data-lns`), the position in the axis's units, your own text in an
  `.rfield`, colour, style and width.
- **By the keys** (roadmap 6, slice 3; in `graphKey`, before the points' keys): `kbTargets()` (the
  graph's annotations as drawn, `#plot [data-anno]` in document order, then the draft's peaks whose
  dots are drawn, `S.geo.handles` of kind `c`), `kbTab(back)` (Tab and Shift+Tab select the next or
  previous, said in `#plotSay`; past either end the selection goes and the browser moves the focus
  on, so the graph never keeps it), `kbNudgeKey(ev)` (the arrows, a pixel or with Shift ten:
  `nudgeAnno(id, dx, dy)` moves an annotation as a drag of its body would, through `dragAnno` with
  `S.andrag` set for one call and no snapping, saved each time, logged once; `nudgePeak(k, dx, dy,
  wd)` moves the selected peak's dot through `applyHandle` (centre and height) or its side handle
  outward for `[`/`]` (`{`/`}` ten), `renderFit` after 250 ms), `kbPeakOn()` (a peak selected with
  its dot drawn), `kbBurst(key, label)` (one undo entry for presses on one thing within 1.5 s while
  that entry is still the newest, `S.kbBurst`). Esc lets go of a peak too; a press on a peak's dot
  lets go of the annotation, so the arrows act on what was pressed last.
- **Peak draft**: the peak set being built is `S.pdraft` (`{base, peaks, init, fixed, x0,
  fitAt}`), outside the document. `draftOverlay()` draws it on the graph before it is fitted:
  dashed curves per peak plus their sum, a numbered dot per peak (drag: centre and height) and,
  for the selected peak, side handles (drag: FWHM) and, when its shape has a parameter of its own
  (roadmap 6, slice 4; `SHAPE_PAR`: a pseudo-Voigt's `mu`, a Pearson VII's `m` on a log scale, a
  Fano's `iq` with zero marked), a diamond on a 72 px track over its number (under its top when
  that is off the plot), at its centre parameter so a Fano's moving top does not move it
  (`shapeParOf(type)` with the shape's own `bounds`, `shapeT`/`shapeV` between the track and the
  value, `shapeHandleOf(d, m, k)`, none for a fixed one; `data-h="k:s"`, a `geo.handles` entry
  with the track's `x0`/`x1`, kept on the drag as `S.hdrag.tr`, `shapeAtPx` catching zero within
  3 px; `,` and `.` step a fiftieth, `<` and `>` ten, `nudgeShape`). `applyHandle` keeps area/width
  consistent (kind `s` keeps the height, so the top stays and the tails change) and respects
  fixed parameters; `handleTip` adds the shape's value. `fitAt` equals the fit's `at` while the draft is exactly that
  fit, which is how the overlay knows not to draw a duplicate; every edit to the draft clears
  it. `recenterBase` re-expresses the baseline coefficients when the view (and so `x0`) moves (not a
  Shirley or Tougaard one). A Shirley or Tougaard baseline (FIT2_SPEC 4.7): `pdraftModel` compiles
  `withDataBase(spec, fitPoints(), draftBopt(d))` (the points by `dbPts`, memoised per list; `d.bopt {dir, C, D}`,
  its side from the X name: kinetic is "down"); `seedBaseline` and `pfBaseline` take `dataBaseSeed`; the card
  shows its parameters in words (`BASE_LABEL` ya, yb, B), Tougaard's `#pbDir`, `#pbC`, `#pbD` (`data-bopt`, `TG_DIRS`;
  a change re-seeds, one undo step; C above 0, D 0 or above, else refused) and, without the points, a note;
  `runPeakFit` stores `bx`, `by`, `bopt` in the spec (refused in words without the points); `fitOne` works it out
  from its own points and seeds its ends from them; `fitTogetherPrep` refuses it; `methodLines` says how it was
  found.
  `setPeakShape` changes a shape keeping centre, width and height. Every peak has a stable `id`
  (assigned in `pdraftModel`, which also writes tied values into `init`); ties are set from
  the chain-link button beside a parameter (`tieMenuItems`, `setTie`, `askTie` for a ratio or a
  spacing) or "One width" (`shareWidths`, `widthsShared`). `setTie` re-points peaks that
  followed the newly tied one, `removePeak` frees peaks tied to the removed one, and dragging a
  tied peak moves what it follows, so a group moves together. `runPeakFit` fits only the free
  parameters (tied ones fixed, the model applying the ties) and `linkResult` fills in the tied
  values, errors, covariances; the spec stores `id` and `tie`, and Method lists every tie.
- **Saving**: `save(patch, log)` writes at once; `saveSoon` (typing in the worksheet, column
  widths) waits 0.7 s, and any `save` before then carries the waiting patch with it, first
  (`wsPatch`, `wsPid`), as does a project switch.
- **Undo**: at most `UNDO_MAX` (40) steps, fewer when the arrays only they hold pass `UNDO_BYTES` (256 MB; `undoTrim`, the last three
  always kept). `pushUndo(label)` before any mutation (the step keeps its `label` and time `t`, kept
  when it moves to the redo stack and back), `undo`/`redo`; **the undo list** (roadmap 6, slice 1):
  `undoListItems()` (this project's run at the top of each stack, `undoRun`, newest first with
  how long ago, then Redo), `undoMany(k, re)` (k steps, each as Ctrl+Z, one message with *Redo
  them*), `openUndoList(btn)` from Edit › Undo list… and a right-click on `#undoBtn`/`#redoBtn`;
  snapshots of `UNDO_KEYS`
  (`cols` carries the pipelines and masks, `raw` the fingerprint record, `fits` the fit history,
  `userFns` the project's fit functions, `found` the peak sets, `integ` the bands, `graphs`
  the extra graphs, `batch` and `series`, `trends` the trend graphs, `tree` the Explorer's
  folders, `wsAlign` the worksheet's alignment, `wsHide` its hidden columns and rows) plus both drafts (`S.pdraft`, `S.draft`). A snapshot copies everything but the columns' data
  arrays, which it shares (`cloneCols`): raw values are only ever replaced. Undo and redo wait
  while a pointer button is held anywhere (`S.ptrDown`, `heldBlocks`), so a drag cannot write
  back what was undone under it. It is per-session and local on purpose — rewinding your
  own edits, not other people's: a step keeps `after`, the columns as its change left them, taken
  (`undoAfter`) when the next step begins or when something arrives from another tab or a
  colleague (`onProjects` with `S.selfEmit` false: `save` sets it while the store tells this
  window of its own save), and `applySnapshot` then puts the step's columns together with what is
  there now (`mergeCols(after, step, now)`): this window's change goes, what came in since stays,
  cell by cell, and the original-data record goes on from what is there. `after` has the step's
  other parts too (`afterK`), and each is put back by `undoMergeKey(k, after, step, now)`: as it was
  when nobody else changed it; thing by thing for the lists of things with ids (`UNDO_BYID`: graphs,
  annotations, sheets, trend graphs, functions, fit settings, line lists, formats, templates; `mergeById`:
  this window's changes undone, another's kept, a thing changed since elsewhere theirs with each field this change made put
  back where nobody changed it since (matrices, compared as values, whole), in the order as it is now unless this change was a
  reordering, `mergeOrder`); the log
  and the record keeping the lines and entries added elsewhere; any other part another window
  changed since keeping that change (`jsonEq`). Destructive actions confirm themselves with a toast that
  carries an Undo button (`toast(msg,{action,run})`).
- **Storage**: `IdbStore` (IndexedDB, this browser: a share of the disk, not localStorage's few
  megabytes, so a scan of a million rows is a project like any other), `LocalStore` (localStorage,
  for a browser with no IndexedDB: `boot` falls back to it when `IdbStore.open()` fails) and
  `makeDbStore(db)` (claude.ai artifact runtime, shared realtime). **IdbStore**: the database
  `kurve` with `projects` (a record per project, `_rev` its version), `arrays` (a column's values
  of 256 or more, under a key of their own, `akey(pid, arr)` through the `AKEY` WeakMap; the
  record holds `{$a: key}`, `toRec`/`fromRec`, `recKeys`; stored as a `Float64Array` with NaN for a
  missing value by `idbPack` when every value is a finite number or null, read back by `idbUnpack`
  on every path; a browser takes no single value past about 133 MB, so one of more than `IDB_ONE` values (16 million) goes in pieces: `{$parts, n}` under
  its name, each piece under name~0, name~1…; every put, get and delete of an array is `idbPut`, `idbGet`, `idbDel`) and `comments`. **Only the open project's values are in memory** (23.12, DESIGN.md): every other project is *cold*,
  whole but for its large arrays, each the name it is stored under (`idbStub`: `{$a, n, e}`, `e` when none is a value, one object a key;
  `isStub`, `isCold(pid)`, `coldRec`, `mapArrs(p, f)`). `load` makes all cold and warms the one that will open; `warm(pid)` reads a
  project's values (the record and its arrays together, another tab's version taken; about two million values at a time; an array still
  alive elsewhere, an undo step's, reused through `LIVEARR`'s WeakRefs, so it stays the same array), `cool(pid)` lets them go once all
  are stored and nothing waits to be written. `openProject(id)` of a cold one is `openWhenRead(id)` (a promise; the status says
  *Opening…*, the project on the desk stays till then; `S.opening`); `coolSoon()`/`coolOthers()` cool the others 3 s after one is left,
  the last left kept while they come to `WARM_MAX` (10⁶) values. **Whatever reads another project's values asks `await warmProj(id)`
  first** (`bringIn`, `pfDocOf`; `pfDoc` throws on a cold one) and takes it again from `S.projects`; whether a column has values is
  `colHas(c)`. `dropCaches()` empties what is kept by column or matrix when another project opens. Memory is what the page reads: `save(pid, patch)` puts `cloneProj(patch)` into memory and emits at
  once (synchronously, as before), then queues a write (`queue`, per project, coalescing): one
  transaction reads the record and writes it, only the arrays not yet stored (`have`), and drops
  the arrays the project no longer names. When the stored `_rev` is not the one this tab last read
  or wrote, another tab wrote in between: `mergeProj(base, mine, theirs)` puts the two together
  (each part from where it changed; `mergeCols` column by column and, a column changed in both,
  cell by cell; sheets and workbooks one by one, one changed in both field by field (making the first workbook stamps every
  sheet, which must not take back the other tab's rename), in the order of the tab that reordered them (`mergeOrder(base, mine,
  theirs, items)`: the other tab's new ones after their neighbour there); both tabs' log lines and raw-data record entries, the
  check code recomputed) and
  memory takes the result. Tabs tell each other by a `BroadcastChannel` (`kurve.store`: `p`, `del`,
  `c`), and `heard` reads the record in unless this tab is writing that project (its write merges).
  `pend` counts saves not yet written; `flushSync()` (from `flushEdits`, on `pagehide`,
  `beforeunload` and the page hidden) writes them in one transaction committed at once, since a
  write that first reads is cut off by the page going; it first ends every write still under way
  (`txs[pid]`, each marked `_byFlush`, whose `write` then returns quietly), which would hold the
  stores and take the flush's bookkeeping for another tab's write, and keeps its books (`rev`,
  `base`) only once its transaction has completed. A refused write (`fail`: `quota_exceeded`
  or `storage`; `failNext` simulates one for the tests) marks the project `dirty`: the status bar
  says Not saved (again whenever that project is opened, `openProject`), leaving the page asks
  first (`beforeunload`), and the next write that succeeds stores all of it. `load` moves the
  localStorage keys of earlier versions (`kurve.p.*`, `kurve.c.*`, `kurve.v1`) in (`adopt`) and
  removes them once stored, and deletes arrays no record names. `stored(pid)`/`storedAll()` read
  what is stored, as the page would (the tests use them; `LocalStore` has them too). **The page's
  copy** (`S.proj = cloneProj(cur)` in `onProjects`, `S.projSrc` the store's version it came from)
  shares the columns' values with the store's (values are replaced, never changed in place;
  `cleanArr` turns what is not a finite number into null once per array, as the JSON copy did):
  a JSON copy of a million values on every save made each one take a second. A worksheet edit
  waiting for its delayed save (`wsPatch`) is merged with what comes in (`mergeCols(wsBase, ...)`,
  `wsBase` the stored columns when the first waiting edit began), so another tab's new column is
  not overwritten. **LocalStore** keeps one key per project (`kurve.p.<id>`) and per
  project's comments (`kurve.c.<id>`), so a save writes only its own project; another tab's
  writes arrive through the `storage` event (`onStorage`) and are emitted like any change. A
  save starts from the project as stored (`read`), so two tabs changing different parts of one
  project keep both, unless an earlier write failed (`dirty[pid]`: then memory has it, and the
  next write that fits stores everything). A refused write throws (`fail`: `quota_exceeded` or
  `storage`): the status bar says Not saved and `writeErr` says why; a project deleted elsewhere
  throws `gone`. Ids carry a random part (two made in one millisecond). The single key of
  earlier versions (`kurve.v1`) is split up on `load`, or kept and used as before
  (`legacy`) if there is no room to. All three expose the same interface: `watchProjects`, `create`, `save`,
  `remove`, `watchComments`, `addComment`, `updateComment`, `deleteComment`, `importComments(pid,
  list)` (a project file's threads under a project just made: each store keeps a reply under its
  thread, `makeDbStore` mapping the parent ids it gives). To add a real
  backend (Firebase, Supabase, a custom server with WebSockets), implement this interface.
  With LocalStore and no projects at all, `onProjects` creates an empty one, so a first visit
  has a worksheet to paste into. **Projects coming and going**: `S.pendingOpen` is set by
  `createProject` only when the new project is not listed yet (a shared store lists it before
  `create` resolves), and `onProjects` keeps the current id only while it is that pending one;
  `S.gone` holds projects deleted here, filtered out of every list. `deleteProject` adds to it,
  removes, then (if no list has done so) `leaveProject(pid)` (drops a waiting worksheet save,
  forgets its layout, clears `S.pid`) and opens the most recent other project, saying which;
  a project deleted elsewhere is left the same way, with a toast. `save` never writes to a
  gone project. Names: `projName`, `isUntitled` ("Untitled project", "(2)" too, and the older
  "Untitled analysis"),
  `uniqueProjName(nm, except)` (every new project; imports that rename an untitled one),
  `batchProjName(names)` (what the files' names share, or "first to last"); `switchProject`
  (the list's run) toasts what is in the project. **Bringing in** (File › Import from project…
  , the Explorer's project menu, `bringInDlg(gid)`, `bringIn(groups, onto, gid)`): `copySpectra(q, cids)`
  copies chosen spectra with their sources and what their steps read (`stepReads`, from each
  op's `deps`), their X (nearest left of the root) and error columns, with new column and step
  ids (`ref`, `cols`, `reads`, `readSigs` remapped), a computed column as values, and
  `origin {pid, proj, col, t, by, computed?}` (the History's Original data box says "Brought in");
  an X column equal to the last one here is shared. Peak sets (`found`, `pk:` annotations) and
  series styles come too; one undo entry, a raw-data record entry and a log line naming the
  project. Onto the graph in hand, a new graph, or one each (an empty project gets a new graph). `projSpectra(q)`, `otherProjects()`.
- **Project files** (FOUNDATION_SPEC 1.1; the module after the report, before `figName`): a
  `.kurve` file is gzip (`CompressionStream`) of JSON `{format:"kurve-project", fv (PF_FV, 1), v,
  saved, by, fp, project, comments, extra}` (`pfDoc(pid)`: the project as stored without its id, each
  column of 256 values or more that `idbPack` packs written `{$f64: base64 of the Float64Array, n}`
  by `pfPackCol`, `pfB64`; the threads with their ids, `pfComments`; `extra` `{}`, kept for later);
  `pfGzip`, `pfCanWrite`. `saveProjectFile(copy)` (File › Save project…, Ctrl+S; Save a copy to a
  file…, Ctrl+Shift+S): `flushEdits`, `fpSettle`, then with `showSaveFilePicker` (and not the
  claude.ai runtime) the picker the first time and the handle again after (`PF_HANDLES`, per
  project for the session; a write refused forgets it and asks again, once; a cancel is nothing),
  else `saveFile` (a download); `pfMark(pid, name)` saves `p.file {name, at}` (not in `UNDO_KEYS`;
  the project field's tooltip). `backupProjects()` (File › Back up all projects…): `{format:
  "kurve-backup", fv, saved, projects:[docs]}`. Opening: `pickProjectFile` (`#projFileIn`),
  `isProjFile` (a name ending `.kurve`: `#fileIn`, `readFileIn` and the drop send it here),
  `openProjectFile(f)`: `pfRead` (the gzip's magic, inflated by `DecompressionStream` and counted,
  refused past `PF_MAXIN`, 512 MB, a `let` the drive lowers; parsed), `pfCheck` (`format`, `fv` (a
  newer one "made by a newer Kurve"), a backup's projects each, `cols` an array of columns with ids
  and no id twice, every `$f64` decoded by `pfUnpackCol` and its length checked; comments with ids;
  `{doc}`, `{docs}` or `{fail}` in words, toasted and logged, nothing made); a backup's projects in
  a `formDlg` of ticks (`pfb<i>`); `pfOpenDoc(doc, fname)`: `createProject` with no log line (the
  name made unique there, `migrate` and `normalize` as for any stored project), waits for the new
  id, `importComments`, a toast of what it holds, then `pfVerify(pid, fp, fname)` (`rawHashJob`
  in 12 ms slices, compared with the file's `fp` and the record's last entry; a difference names
  both and is logged). Opening is no change of a project: nothing to undo.
- **State**: global `S`; the current project is `S.proj` with `cols` (see Columns above),
  `activeY`, `raw` (`{fp, hist}`), `meta` (captured from the imported file's header), `plot`
  settings (`style`, `logY`, `grid`, `resid`, `revX`, `hidden`, and from the Format dialog
  `logX`, `gridMinor`, `gridColor`, `gridLw`, `gridDash`, `gridX`, `gridY`, `plotBg`, `mL`,
  `mR`, `mT`, `mB` (margins, null measured), `layout`, `offset`, `legend`, `legendPos`,
  `legendText`, `legendTitle`, `legendFrame`, `legendCols`, `legendLine`, `legendSp`,
  `legendFill`, `legendOp`, `legendBd`, `legendLw`, `legendR`, `frame` (`box`, `l` or the
  older `axes`, `none`), `frameLw`, `frameColor`, `font`, `fontFam`, `fontName`, `titleItalic`,
  `txt` (per kind of text), `title`, `titleDx`, `titleDy`, `cmap`, `scheme`, `peakScheme`,
  `peakLab`, `peakLabRot`, `peakLabDec`, `axisMatch`, `annos`, `series[id]` and `ax.x|y|y2`,
  see Rendering; per graph, in `graphs[i].plot`), `graphs` (see Graphs), `annos` (every graph's
  annotations, see Rendering), `batch`, `series` and
  `trends` (see Batch fits), `fit`, `fits` (the fit history:
  numbers, the processing, and a decimated thumbnail of each fit), `userFns`, `found` (the
  peak sets, see the Peaks window), `integ` (the bands, see the Integrate window), `wsw`
  (worksheet column widths), `log`, optional
  `prefFit`/`prefModel` (what an example opens with), and `v` (document version 4; `migrate()`
  upgrades v1–v3 in place, turning v3's table-wide `steps` into steps on every spectrum and
  computed columns into derived spectra, and `normalize()` saves the upgrade at once). Panel
  state is `S.mode` (pointer tool), `S.fitMode` (`curve`/`peaks`), `S.sheet` (`raw`/`final`),
  `S.ws`/`S.wsm` (the worksheet's selection and model),
  the stage and pending state above, `S.flowSel`/`S.flowTab`,
  `S.pf` (the peak finder's settings, saved per browser under `kurve.pf`), `S.pfPreview`,
  `S.pkLast` (the Peaks window's last search, for its turned-down list), `S.bandSel`,
  `S.bdrag`, `S.igEvery` (the Integrate window's selected band, band drag and every-spectrum
  view), `S.ovStage` (the Overview's raw or final data),
  `S.plotPreview` (the Format pane's working copy, for a burst; `S.pdTab` its page, `S.pdSel` the
  spectrum, `S.pdAnno` the annotation, `S.pdPos` where it was dragged), `S.ttdrag`/`S.axdrag`
  (a title or an axis being dragged), `S.arrowDraft` (an arrow being drawn), `S.shapeDraft`
  and `S.shapeKind` (a box or ellipse being drawn, and which), `S.guides` and
  `S.snapRing` (alignment guides and the point an arrow snaps to, drawn on screen only),
  `S.altKey` (Alt held: no snapping), `S.insetCfg` (an inset's settings while it is drawn),
  `S.exp` (the export dialog's settings), `S.pkRng` (a Peaks window range before there is a set),
  `S.fldrag`/`S.fplClick` (a fitted peak's label being dragged or clicked), `S.stOpt`, `S.fitRng` (the fit's
  range per column, see the Fit window), `S.annoSel` (the selected
  annotation; Delete removes it), `S.legSel` (the legend, its title or an entry, selected),
  `S.gsel` (a curve, the fit or an axis selected), `S.ctxFromWs`/`S.wsTouch` (a column's menu in
  the graph's bar),
  `S.plotDlgKind` (Plot setup's last kind), `S.comments` with `S.cDrafts`, `S.cReply`, `S.cEdit` and
  `S.discFilter` (the Discussion window's Open/All). Window positions are `LAYOUT`.
- **Rendering**: `buildPlot(W,H,palette,colEx,opt)` returns an SVG string used both on screen and
  for export; on screen it also records `S.geo` (transforms, handle positions, `logX`, `heat`).
  `colEx` is the export's colours; inside, `forExport` means a still picture (no handles, hit
  zones or side effects on `S`), which is also what `opt.inset` asks for, drawn in the
  screen's colours. `opt.k` scales every text (for an export at a size in points), and ticks
  space out with larger text (`tkDen`).
  It reads the plot settings through `plotCfg()`, which is a gallery card's preview while one
  is hovered (`S.hoverPv`, `hoverPreview(pv)`), else the Format pane's working copy while it
  is open. Each spectrum has a style from `serStyle(id, active, …)`: `type`
  (`PLOT_TYPES`: line, scatter, linesym, stick, area, step; with the graph's `style` "auto",
  the default of every new graph, `autoType(id)`: a line for 500 points or more, or 40 or more
  sorted with even spacing, symbols otherwise; a curve's own `series[id].type` wins, and
  `plotTypeItems(c, ro)` is the Plot type submenu, Automatic first), `color`, `lw`, `dash`, `sym`
  (`SYMS`: 19, filled, open (an `o` before the name) and strokes, `symD`, `symOpen`, `symName`, `symGlyph(k, color, w)`;
  chosen from `openSymbolGrid(btn, cur, pick, {color, size})`, a grid in the pickers' slot with the size, from Plot
  setup, the Format pane's `#pdSym` (`data-pdsym`) and a curve's right-click *Symbol…*), `ss`, `fill`, `op`, `label`;
  the fit curve's is `series.__fit`.
  The Y axis's automatic title is `autoYTitle(d, others, layout)`: the active column's name and
  unit, or with several curves overlaid or offset their shared name, else their shared unit,
  else "Value" (`autoYOf()` for the graph in hand: the title's placeholders).
  `seriesSvg` draws one spectrum as a handful of paths whatever its length. **What the screen
  can show** (DESIGN.md, Large data): past `DEC_MIN` (3000) points, `decOn(n, full)`, a line,
  area or step keeps per column of `decW()` pixels (1, or ½ on a high-density screen) its
  first, lowest, highest and last point in order (`m4`), symbols one per spot of half that
  (`spotsOf`), sticks `m4` at half; `errSvg` merges Y bars per half column where they overlap,
  keeps caps one per quarter-pixel spot and X bars one per pixel, a band at each column's
  widest; the grey earlier stage is `m4`'d; more than 1500 residuals are two paths (stems per
  column, dots per spot) and the outlier rings one. `geo.full` (`!!colEx`: every export, the
  clipboard, the report) draws every point; pictures on screen are decimated like the live
  graph. A drive compares the two drawings by what is inked: no pixel inked in one is blank in
  the other for lines, areas, steps and bands; under 0.2 % for symbols and error bars. On screen a
  curve whose X runs one way (`xOrder`, memoised per list) reads only the points in view and two
  beyond each side (`viewSlice(pts, geo)`, by halves; null in an export, for columns, or under
  `DEC_MIN` points), a plain line of many points is decimated as it is read (`m4pts(pts, X, Y, w)`:
  `m4`'s choice exactly, no pair per point), masked points are looked at only when there are some,
  and the automatic view is worked out once per list (`autoViewOf`, `AUTOV`; a copy each time).
  The status bar counts with `sbCount(d, logY, vr, mask)` (memoised per series), making no points.
  `rawSeries` notices a copy by comparing values (`sameVals`, which stops at the first difference)
  and, for a few values typed over (64 at most, each staying in or out of the series), changes the
  series of before (its X and rows shared). `axisTicks` honours
  each axis's `min`, `max`, `step`, `minor`, `fmt` (auto, decimal, scientific) and `dec`. Ticks
  (`niceTicks`, `axisTicks`) are counted by index with a cap, never added up step by step, and
  `tickLabel` gives as many digits as the step needs (ticks 10⁹ apart on 1.7×10¹⁸ all differ).
  The drawn view goes through `saneView`/`saneRange`: finite, ascending, wider than nothing and
  than 10⁻¹⁰ of its own size, within ±10³⁰⁷; the wheel stops zooming at that width.
  **Scales, breaks and the second X axis**: X and the main Y go through `axScale(a, b, log,
  brks, gapFrac)`, a value to a fraction along the axis and back (`f`, `inv`), with `segs`
  (the visible stretches) and `gaps`; `S.geo.sx`/`sy` keep them, so `toData` inverts through
  the breaks, and `S.geo.rx`/`ry` (value per pixel within a stretch) make panning follow the
  pointer. **Breaks** are `ax.x.brk`/`ax.y.brk` (`[[a, b], …]`, data, not format), cleaned by
  `brkList` (sorted, merged, inside the view, at most 8, ignored past nine tenths of the
  axis): each a 10 px gap, the rest in proportion, so both sides keep one scale; or, with a third
  value (roadmap 5, slice 2: `[a, b, at]`, `at` the gap's middle as a fraction along the axis from
  its low end, 0.03 to 0.97, a reversed axis counting from the low values too), the gap there and
  each side with a scale of its own (`axScale` moves the knots; places that would cross or crowd,
  or leave less than 2 % at an end, are not used; `brkList` keeps a place only when it reads). The
  break dialog's *Gap at* (`#fdBt`, 5 to 95 %) and the axis page's `pd<k>bk<i>c` (`.brk.i.2`,
  `data-pct`) set it. X breaks in
  every layout but the heat map, Y breaks with overlaid or offset spectra, never in an inset.
  Ticks per stretch, merged so no numbers collide (`mergeTicks`); each gap is covered (`g.brk`)
  after the frames and cut with two strokes. `suggestBreak(k)` offers the widest empty stretch
  in view, `breakDlg(k)`, `clearBreaks(k)`; the axis page lists them (`data-pdbrkadd`,
  `data-pdbrkdel`, paths `ax.x.brk.i.j` in `pdSet`). **The second X axis** is `ax.x2` (`on`,
  `conv` one of `X2_KINDS`: nm, µm, cm⁻¹, eV, THz, Raman shift, `lin` a·x+b, `expr` a formula
  in x through `compileExpr`; `from` when the X units are not read by `xUnitKey`, `laser`
  (default from the spectrum's Raman shift step, `laserOf`), `a`, `b`, `f`, `name`, `unit`,
  and the usual axis style, which follows the X axis's unless set, `axisCfg(cfg,"x2")`).
  `x2Conv` gives the function or an error in words; `x2Layout(F, SX, len, o)` samples it per
  stretch (refusing one that is not finite or not one-to-one), tries evenly stepped numbers
  first (they must fit, fall within a factor of three and cover the axis), else takes
  candidates from short stretches and keeps the roundest (`niceScore`) that fit, each round
  for its interval (`stepOf`), placed by bisection. It sits across from the X axis (top,
  or the bottom when X is at the top), the X axis's mirrored ticks give way to it
  (`x2Edge`), its numbers are `data-axis="x2"` (double-click, right-click; not dragged), and
  `S.geo.x2err` is what the Format page shows. `showX2`, `x2AutoTitle`, `figNotes` (the
  report's caption: the ranges left out and what the second axis shows).
  **Text styles**: `TS` in `buildPlot` holds one style per kind of text (`TXT_ELS`: title,
  axis, ticks, legend, labels, peaks), each `txtStyle(cfg, el, base, kfam)` = the graph's font
  and size (`fs`) under `cfg.txt[el]` (`fam`, `name`, `size` in points, `b`, `i`, `u`,
  `color`, `align`; `fam:"default"` is Kurve's own face); `tAt(st, fill)` writes its SVG
  attributes, `tLab` draws a tick label (plain or m×10ⁿ, turned), `textBlock` draws text of
  several lines, turned, in a box. `textW`/`labW` measure text with a canvas in its own font.
  **Axes and frame**: `axisCfg(cfg, k)` resolves an axis's `ticks` (in/out/both/none), `tlen`,
  `mlen`, `tw`, `mirror` (default: on with a box frame), `labs`, `lrot` (0/45/90), `color`,
  `lw`, `line`, `pos` (x: bottom, top, zero, at; y: left, right, zero, at; the right axis is
  always right), `at`, `off` (outward, px), `tshow`, `talign` (start/center/end along the
  axis, `axAlign`) and `tdx`/`tdy` (the title dragged, px); `frameOf(cfg)` is `box`, `l` (the
  axis lines alone) or `none`, with `frameLw`/`frameColor`. Margins are measured: the numbers
  in their font, ticks pointing out, offsets, titles, a right axis, a colour bar, an outside
  legend; `mL`/`mR`/`mT`/`mB` override them. `drawFrame(top, h, yt, Yf, showXLab, yLabels,
  labCol, main)` draws the frame, the axis lines (one path at a corner), ticks (`tkSpan`,
  `tkOut`), the ticks across from each axis (its mirror: `mirror`, their own direction
  `mticks` → `mdir`, and numbers there `mlabs`, room for them in the margins), and records
  where the numbers went (`drawn`) so the
  titles sit beside them wherever the axes are. Stacked panels keep X at the bottom and Y on
  the left; double Y keeps Y on the left. On screen the main frame also draws a transparent
  zone over each axis's numbers (`data-axis`: drag, right-click, double-click) and records
  `geo.axes`. The grid takes `gridColor`, `gridLw`, `gridDash`, `gridX`, `gridY`; `plotBg`
  fills the plot area. **Edge by edge** (the Format dialog's frame page): `frameEdges(cfg)`
  says whose ticks and numbers each of the four edges carries (an axis's own, the edge across
  from it, the right Y axis with two, the second X axis), `edgePicSvg` draws the frame small
  with each edge's state (click one, `S.pdEdge`), `pdEdgeSet(edge, "ticks"|"labs", v)` and
  `pdEdgesAll(v)` write the working copy; the quick style "Out on the axes, in across"; the
  axis page and the axis menu have the edge across too. The title takes `TS.title.align` and `titleDx`/`titleDy`. `layout` (`LAYOUTS`): overlay,
  offset (a waterfall, each trace labelled), stack (a panel per spectrum, shared X, the
  analysed one on top), dy (the others on a right axis), heat (one row per spectrum, drawn as
  one image from `heatImage`, with a colour bar; `CMAPS`), box and violin (`isDistLayout`:
  every spectrum on the graph a category along X, in the table's order, named under it,
  `dist`/`distC`/`distV` in `buildPlot`, its values the final data less masked points (and
  those at or below zero with Log Y); the view 0.5 to n + 0.5, Y over the values (a violin's
  kernels reach past them); boxes by `boxStats` (whiskers Tukey's, or the extremes with
  `cfg.distWhisk` `range`, `DIST_WHISK`), the median heavy, the mean a diamond, outliers open
  circles; violins by `kdeAt`, each as wide at its widest, the box a thin bar inside and the
  median a dot; `cfg.distPts` the values as jittered dots (at most 5000 a box); each `g[data-dist]`
  with a `<title>`; no legend, fit, annotations by data X, breaks, second axes or inset;
  `S.geo.dist`, the readout names the category; `distMenuItems` is the graph menu's Box chart /
  Violin plot, the Format dialog's layout page has both settings, and Plot (the worksheet's)
  has Box chart and Violin plot). **Grouped and notched** (roadmap 4, slice 2): `cfg.distBy` (a
  column id, data, not format: `plotBase` leaves it out, a column gone reads as none) splits each
  curve's values by that column's value in their recorded row (`distGroups`); `buildPlot`'s
  `distK` are the categories (`{c, k, j, g, x, w, vals}`: a cluster per group at j + 1, a curve's
  box offset within 0.8 of it, `w` its share), `distG` the groups (none past `DIST_GMAX`, or when a
  curve fails), X numbered by the groups and titled by the column, a `column` legend entry per
  curve when there are several, the legend's corner search over the boxes; `g[data-distg]`;
  `S.geo.distK`/`distBy` for the readout (the category whose slot holds the pointer).
  `distByOpts()` (the active curve's sheet's columns with numbers, not a curve drawn, each with
  `distGroups`' refusal as `why`), `distByItems()` (*Grouped by*, Nothing first), `distByName()`.
  `cfg.distNotch` (in `FMT_KEYS`; boxes only): `path[data-notch]`, narrowed to 0.55 of the box at
  the median over the notch kept within the quartiles, the median line as narrow; the tooltip
  gives the notch. The Format pane's layout page has Notches (`#pdDn`) and Grouped by (`#pdDb`).
  **Charts of categories** (PLOT2_SPEC 7.1): `LAYOUTS` grows `dot`, `mean`, `catbar` and `pie`; `DIST_LAYOUTS` (box, violin, dot,
  mean, catbar: `isDistLayout`) and `KIND_LAYOUTS` (those and the pie, `isKindLayout`: left out of *Several curves*). In the ANA
  block, pure: `dotPlace(py, r, kind, hw, seed)` (a dot plot's offsets: `jitter` the same every time, `swarm` each dot at the
  nearest free place to the middle beside the neighbours within 2r, their forbidden spans merged, `stack` rows 2r tall; a swarm
  whose rows would pass 1.6 hw laid in rows, `fell:"stack"`; past the room pressed in, `squeezed`), `pieSlices(items, sort)` (the
  values above zero, `left` the rest, shares and ends a, b as fractions of a turn from Neumaier's running sums), `catSummary(vals,
  {stat, err, conf})` (mean with sd, se or the t interval, the median with the quartiles or the sign test's order-statistic interval
  and its `level`, sum, count; `{n, v, lo, hi, sd, se, level}`). `DIST_STATS`, `DIST_ERRS`, `distStatOf(cfg)` (cfg.`distStat`,
  `distErr`, `distConf`, junk read as the mean's 95 % interval), `distStatWords`, `DOT_KINDS` (cfg.`dotKind`), `DOT_LINES`
  (cfg.`dotLine`), cfg.`distJoin`; in `buildPlot` `distS` (each category's summary), `distSO`, `distStk` (catbar grouped with
  several curves and cfg.`colStack`: each category `from`/`to` at its group's place, `pct` of the stack's absolute sum), the view
  over the summaries (catbar from zero), `g[data-dist]` with `[data-distmean]`, `[data-distci]`, `[data-catbar]`, `[data-dotline]`,
  `[data-distjoin]`; the Y title `Mean of Yield (t/ha), 95 % interval` (`distYl`); `distMenuItems` (every kind, then each one's
  settings; `distStatItems(cfg, ro)`), the Format pane's Layout page (`#pdDk`, `#pdDl`, `#pdDs`, `#pdDe`, `#pdDc`, `#pdDj`, `#pdDcs`).
  **Pies** (`pieSvg(o)`, called by `buildPlot` for the layout `pie` before the margins: no axes; `pieOpts(cfg)` reads cfg.`pieStart`
  (degrees, 90 the top), `pieCw`, `pieHole` (0 to 0.8), `pieLab` (a list or "name,pct", `PIE_LABS`, `PIE_LAB_SETS`), `pieLabPos`
  (`PIE_POS`), `pieDec`, `pieSort`; `pieName(c, q, cfg)` (the row's text X, the labels column, its X, its row), `pieRings(cfg,
  curves)` (a ring a curve with values, masked points out), `pieAt`, `inkOn(col, pal)` (dark or white words by luminance), a ring
  `g[data-ser][data-ring]`, a slice `path[data-slice=row]` with its `<title>`, labels inside when their box's corners are in the
  slice else outside on each side pushed apart (`[data-pielead]`), the rings named under the chart (`[data-pierings]`), its own
  legend of the slices (`[data-legslice]`, only when the labels do not name them); `S.geo.pie {cx, cy, o, rings [{id, r0, r1,
  slices [{i, name, v, share, a, b, dx, dy}]}], left}` with `heat` and `dist` true, so only pinned annotations draw and `addAnno`
  pins a text, an arrow, a box or a polygon on any chart of categories). `pieHit(g, x, y)` (the readout, the right-click's *Pull the
  slice out*), `pieTogglePull(id, row)` (series[id].`pull` {row: 0.12}, a double-click on a slice; one undo step),
  `pieMenuItems()` (the graph menu's *Pie chart*), `PIE_STARTS`, `PIE_HOLES`, `PIE_DROP` (the curve menu's items a pie leaves out);
  the wheel, zoom, pan, mask and readers do nothing on a pie. Plot setup's `PLOT_DLG_KINDS` has a *Categories* row (`PLOT_DLG_SEP`),
  `PSU_KROLES` for each, `plotKindIcon` and `plotDraw` sketches; `plotItems` lists them. **A trellis**: Plot setup's *Group by* has
  `#psuByAs` (*Each value*: Curves on one graph, A panel of a figure), `psuTrellis(curves, sp, use, series, kind, by)` (a graph per
  level named after it, `uniqueGraphName`, a curve one colour in every panel, then `makeFigure` sharing X and Y; one undo step);
  `psuSplit` returns `lv`. **Polar graphs** (PLOT2_SPEC 7.3): the layout `polar` (`LAYOUTS`, `KIND_LAYOUTS`; a matrix's graph keeps it, as
  heat). In the ANA block, pure: `POL_UNITS`, `POL_TURN` (360, 2π, 400), `POL_ZEROS`, `POL_ZDEG`, `polarFrame(o, L, T, pw, mh)` (`o` {unit,
  zero, rot (the pan's turn, degrees), cw, hole, r0, r1, t0, t1}; the region (a disc, a ring, a sector of either) fitted into the box and
  centred, its extent from the arcs' ends and the compass directions between them; `{cx, cy, R, z0, sg, turn, hole, o}`), `polarFwd(F, θ,
  r)` (φ = z0 + sg·θ·360/turn, ρ = hole + (1 − hole)(r − r0)/(r1 − r0); θ less its whole turns first and the screen angle reduced, each
  by `%`, exact, so an angle of several turns keeps its digits; null outside [r0, r1] or the sector), `polarInv(F, x, y)` (`{th, r,
  rho}`, θ in [0, turn) or from the sector's lower end), `polarJoin(pts, turn, maxDeg)` (each step the short way round, in pieces of
  3° at most), `polarFlat` (the bench's). The page: `POL_MAPS`, `numKey`, `polarOpts(cfg)` (cfg.`polMap` theta-r | r-theta, `polUnit`,
  `polZero`, `polCw`, `polHole` 0 to 0.8, `polR0`, `polR1`, `polT0`, `polT1` (a sector needs both), `polGridR`, `polGridT`; junk read
  as the defaults; the ranges are data, left out by `plotBase`), `polAngText` (radians as multiples of π), `polarSvg(o)` (called by
  `buildPlot` for the layout with a column or a matrix: the title, the legend, a matrix's colour bar, the region `[data-polbg]`, a
  matrix's map `image[data-polmap]` (each pixel inverted, `matCellAt`), the circles and spokes `[data-polgrid]` (their own switches,
  not the toolbar's Grid), the frame, the angles `[data-polang]`, the radius's numbers `[data-polr]` along a spoke between two
  (a sector's first edge), each a line and a half from the last kept and clear of the angles, the radius's title the Y axis's
  (`autoYTitle`), the curves `g[data-ser][data-polser]` (`[data-polline]` joined by `polarJoin`, an area to r0, `[data-polerr]` error
  bars along the radius, `[data-polsym]`); `S.geo.polar {F, po, mat, z(θ, r), left (points with no place)}`, `S.geo.v {x0: 0, x1: turn,
  y0: r0, y1: r1, pol, rot}`). The radial range typed, else the view's (`S.view.pol`: the wheel scales r1 by 1.18), else the data's
  from 0 (from the smallest below 0); the Pan tool's drag turns `S.view.rot`; the readout θ and r (and a matrix's value). Menus:
  `polMenuItems()` (the graph menu's *Polar*: Coordinates, Angle in, Zero at, Clockwise, Hole (`POL_HOLES`), Range and sector…
  (`polRangeDlg`: `#prR0`, `#prR1`, `#prT0`, `#prT1`, one undo step), Circles, Spokes, As a rectangular map), `mapMenuItems`' *A polar
  map*, `plotItems`' *Polar*, Plot setup's *Coordinates* row, the Format pane's Layout page (`#pdQm`, `#pdQu`, `#pdQz`, `#pdQh`, `#pdQcw`,
  `#pdQgr`, `#pdQgt`); Help `polar` (F1 on a polar graph). `tools/ref/plot2_polar.py` (mpmath at 40 digits from the definition, with
  complex numbers) → `fixtures/plot2-polar.json`; ref-test's `polarFrame`, `polarFwd` (pixels), `polarInv` (the arc off, r along
  R(1 − hole), less its last bit), `polarJoin`; the fuzzer's `polarFlat` (relative to the largest coordinate). The drawing places every
  point once (`polarPlace(F, TH, RR, X, Y, n)` into typed arrays, NaN where none; `polarFwd` is it for one) from `polarPts(pts, map)`
  (θ, r, errors as typed arrays with their extent, memoised per list of points in `POLM`), joins each step by `polarDelta` and
  `polarPieces` (shared with `polarJoin`), and past `DEC_MIN` points on screen keeps a line's vertex half a pixel from the last,
  symbols and error bars one per spot, many circles as one path of round dots (`data-dots`); an export draws every point.
  **Ternary graphs** (PLOT2_SPEC 7.4): the layout `ternary`. In the ANA block, pure: `TERN_K`, `ternFrame(L, T, pw, mh)` (an
  equilateral triangle as large as the box allows, centred: `{A (top), B (bottom left), C (bottom right), side, h}`), `ternNorm(a, b, c)`
  (each part over the sum; null for a part below 0, not finite, or no sum), `ternFwd(F, fa, fb, fc)`, `ternInv(F, x, y)` (the parts
  from areas, each on its own), `ternGrid(F, k, v)` (a part's line at v between the two sides at its corner), `ternTick(F, k, v, cw)`
  (on the side the part's numbers go along, rising to its corner: anticlockwise A along C→A, B along A→B, C along B→C, clockwise the
  reverse; `{x, y, dx, dy}` pointing out along its grid line), `ternFlat` (the bench's). The page: a curve's B and C are its series'
  `tB`, `tC` (column ids; `ternCols(c, cfg)`), read at each point's recorded row (`ternPts(pts, B, C)`: the normalised parts as typed
  arrays, the rows, `left`; memoised per points and the two columns' values in `TERNM`); `ternOpts(cfg)` (cfg.`ternSum` 1 | 100, `ternCw`,
  `ternGrid`; in `FMT_KEYS`), `ternarySvg(o)` (called by `buildPlot` for the layout with a column: the title, the legend, the triangle
  `[data-ternbg]`, the grid `[data-terngrid]` at 0.1 … 0.9 (every fifth under 320 px), the frame `[data-ternframe]`, the ticks
  `[data-terntick]` and numbers `[data-ternnum="k:v"]` (×`ternSum`), the corners' titles `[data-axtitle="ta|tb|tc"]` (cfg.ax.`ta`… typed,
  else the first curve's columns; `plotCfg` copies them, `AXN`, `inlineEditTitle`), the curves `g[data-ser][data-ternser]` (symbols
  unless the curve's own type is a line: `[data-ternsym]`, `[data-ternline]`; decimated on screen as the polar graph), what was left
  out said under it (`[data-ternleft]`); `S.geo.tern {F, o, names, autos, left, none}`, `heat` and `dist` true so annotations pin); the
  readout the three parts; the wheel, zoom and pan do nothing (as on a pie). Menus: `ternMenuItems()` (the graph menu's *Ternary*: Each
  row adds up to, Clockwise, Grid lines, Parts B and C… (`plotsOf`)), `plotItems`' *Ternary* (`ternaryFrom(cids)`: each three columns
  in the sheet's order a curve and its B and C, said in the toast; else Plot setup on the kind), the Format pane's Layout page (`#pdTs`,
  `#pdTcw`, `#pdTg`). Plot setup: roles `tb`, `tc` (`PSU_USES`, `PSU_ROLE`, `PSU_KROLES.ternary` Y, B, C; `useRole`, `psuWhyNot`, `psuSig`,
  `psuBuild` (a part to the nearest Y on its left), `psuFromGraph`, the preview, `psuApply`, `psuSetGraph` write `tB`/`tC`), a curve's line
  its B and C (`partsOf`, `partCol`, `setPart`; no *against*), `psuNeed` (each curve needs both), `psuTernGroup(st)` (Ternary chosen
  with a multiple of three curves and no parts: grouped by threes, at the dialog's start and on picking the card), a curve's column
  ticked as B or C leaves the list for the curve on its left. The worksheet counts a curve's `tB`, `tC`, `zcol`, `scol` as plotted.
  Help `ternary`. `tools/ref/plot2_ternary.py` (mpmath at 40 digits; each place checked against python-ternary's projection) →
  `fixtures/plot2-ternary.json`; ref-test's `ternFrame`, `ternFwd`, `ternGrid`, `ternInv`; the fuzzer's `ternFlat`.
  **Vectors** (PLOT2_SPEC 7.5): a curve's `series[id].vec` (`vecOf`: `{kind: "am", a, m}` an angle and a length column, or `{kind: "xy",
  x2, y2}` a second point's; `serStyle` carries it) draws its points as arrows (`seriesSvg` → `vecSvg(pts, st, X, Y, geo)`: each read at its
  row, `[data-vecshaft]` one path of shafts, `[data-vechead]` the heads, `geo.vecPts` for the readout's *angle … length …* or *to …*). In
  the ANA block, pure: `vecEnd(x, y, a, m, k, unit)` (the angle on the graph, counterclockwise from X: degrees less their whole turns, exact,
  radians as they are, which `Math.cos` reduces exactly; y down), `vecHead(x0, y0, x1, y1, h, w)` (a triangle shortened to two fifths of a
  short arrow), `vecFlat` (the bench's). `buildPlot`: one scale for every arrow by angle and length (`vecK`: cfg.`vecScale` px a unit, else
  the longest a twelfth of the plot's shorter side) handed on by `zSt` (`vk`, `vu` cfg.`vecUnit`, `vhead` cfg.`vecHead` (`VEC_HEADS`), `vhs`
  cfg.`vecHs`), and the key `[data-veckey]` (a round length, `niceWidth` of half the longest, in the length column's unit; cfg.`vecKey`).
  `vecMenuItems(c)` (the curve's right-click *Vectors*: Heads, Angle in, Length scale… (`#vsK`), Key, Columns… (`plotsOf`), Draw as a curve
  again), `vectorsFrom(cids, kind)` (`plotItems`' *Vectors: angle and length* and *Vectors to a point*: each three columns a curve and its
  two; else Plot setup on the kind). Plot setup: kinds `vecam`, `vecxy` (`MORE_KINDS` `need` "vam", "vxy"), roles `va`, `vm`, `vx2`, `vy2`
  (Angle, Length, X₂, Y₂) on a curve's line, `psuVec(q, kind)` what is written. The worksheet counts their columns as plotted.
  **Radar charts** (PLOT2_SPEC 7.5): the layout `radar`. In the ANA block: `radarAng(k, K)` (90° − 360°·k/K, the first spoke up, clockwise),
  `radarFrame(L, T, pw, mh)` (the middle, half the shorter side), `radarPlace(F, k, K, v, lo, hi)` (null outside [lo, hi]), `radarFlat` (the
  bench's). The page: `RADAR_BY`, `radarOpts(cfg)` (cfg.`radarBy` rows | cols, `radarScale` one | own, `radarGrid` poly | circle, `radarFill`,
  `radarR0`, `radarR1`), `radarRange(vals, r0, r1)` (from 0, or the smallest below 0, to the largest, on round numbers), `radarSvg(o)` (each
  row a spoke named by `pieName` and each curve a polygon, or each curve a spoke and each row a polygon (40 at most); `[data-radargrid]`,
  `[data-radarnum]` up the first spoke, `[data-radarspoke]` the names, `[data-radarrng]` each spoke's own range, `g[data-radarpoly]` with
  `[data-radarline]` (open across a missing value, unfilled then) and `[data-radarvert]`, `[data-radarleft]` the values out of range;
  `S.geo.radar {F, K, o, verts, rng, left}`, the readout the spoke, polygon and value; no zoom or pan), `radarMenuItems()` (the graph menu's
  *Radar*: Spokes, Range, Range from and to… (`#rrA`, `#rrB`), Grid, Filled), the Format pane's Layout page (`#pdRb`, `#pdRs`, `#pdRg`,
  `#pdRf`), `plotItems`' *Radar*, Plot setup's card under *Coordinates*. Help `vectors`, `radar`. `tools/ref/plot2_vectors.py` (mpmath at
  40 digits) → `fixtures/plot2-vectors.json`; ref-test's `vecEnd`, `vecHead`, `radarPlace`; the fuzzer's `vecFlat`, `radarFlat`. **Columns** (`PLOT_TYPES` `column`): bars from zero, as wide as
  a histogram's bins (`histOf(id)`, the step's `bins.w`) or 0.8 of the median spacing, several
  spectra as columns side by side (`colGrp`, `cgk`/`cgn` through `zSt`); a graph of columns
  stands on zero and is widened to whole columns when nothing is typed or zoomed. **Stacked**
  (roadmap 4, slice 3): `cfg.colStack` (`COL_STACK`: side, `stack`, `pct`; in `FMT_KEYS`) on an
  overlaid graph of two column curves or more (left axis, not log Y): `colStk` in `buildPlot`
  (`{m: {id: Map(x to twelve digits → [from, to])}, lo, hi, mode, ids}`, the table's order, values
  below zero downward, `pct` each of the sum of sizes at that X; masked points out), the view taking
  in the stacks, `zSt` giving each curve `stk` (and no error bars), `seriesSvg` drawing a column
  from `from` to `to` the whole width, Y titled Share (%) for `pct`, the legend's corner search over
  the stacks and, for `pct` with the legend automatic, the legend below; `S.geo.colStk {mode, ids}`.
  `colStackItems()` (a column curve's right-click *Columns*), the Format pane's layout page
  (`#pdCs`). **Names along X**: `ax.x.cats` (`[[x, name]]`, data, not in `FMT_AX`), `catsOf(ax)`
  (cleaned: a finite X that is not empty, a name trimmed to 60 characters, 200 at most, sorted),
  drawn by `xTicks` in place of the numbers (not on a log, curved, heat or box axis);
  `catXs()` the graph's X values, `catNamesDlg()` (a field each, 60 values at most, else a toast;
  one undo step through `setAxisKeys`, a log line), from the X axis's menu (ticked while set) and
  *Columns*.
  **Histograms**: `histogramCols(cids)` (Plot › Plot selected › Statistical › Histogram, Analyze › Statistics › Descriptive › Histogram (the selected
  columns, or the active one), a spectrum's right-click; one undo entry) makes `Histogram of …`, a spectrum derived
  from each column's final data with a `hist` step, each on a graph of its own, several in a
  figure; `editHistStep(cid)` opens the step in the History (right-click Histogram bins…).
  **A distribution over it** (roadmap 4, slice 1): a histogram curve's `series[id].dist` (one of
  `DIST_KINDS`: `normal`, `lognormal`, `exp`), set by `setHistDist(id, kind)` (the right-click's
  *Distribution over it*, radio items, one disabled with `distFit`'s reason; one undo step, a log
  line, a toast with Kolmogorov–Smirnov's D and p); `histCurve(c, kind)` (memoised per the step's
  input in `DISTM`) fits `distFit` to the values the step counts (its input's Y or X) and gives
  `y(x)` as the histogram is shown (counts n·w·f, probability w·f, percent 100·w·f, density f,
  cumulative k·F at the bin's right edge), `text` (the legend's: the parameters with their errors,
  the unit for a normal's, a mean for an exponential's) and `tip`; `buildPlot` draws it
  (`path[data-hdist]` with a `<title>`, the fit's colour, overlaid layouts) after the curve's legend
  entry (`distOn`), and the automatic view rises to its top.
  **Maps** (the heat layout; its grid and picture kept for the curves' points, view, size and
  colours they were made from, `heatMemo` over `HEATM`, a few at once, so a save that changes none
  of them draws them as they were; `heatImage` reads the colour map from `cmapLut(name)`, 1024
  places, and a curve's points are `seriesPoints`', kept per series in `SPM`, shared and never
  changed by a caller):
  `cfg.mapY` (`index`, or `series`: `mapRows` puts each spectrum at its `seriesVals`, sorted,
  falling back to the order with `why`), `cfg.mapKind` (`MAP_KINDS`: image, filled, lines,
  both), `cfg.mapLevels` (about n, `mapLevels`: round numbers inside the range, in log10 with
  Log Y), `cfg.mapLab`; rows between spectra interpolated in a straight line (`mapAt`); contour
  lines by marching squares (`contourLines`, saddles split by the cell's mean, segments joined
  into polylines), their values written along the longer stretches where they clear each
  other; the levels across the colour bar. `S.geo` keeps `mapRows`, `mapSeries`, `mapLevs`,
  `mapWhy`, `mapZ(x, y)` (the readout's value). Cuts: `mapCutX(x)` (the series' `cuts` `[{x,
  xu}]`, a dashed line and a trend graph of `cut@x`, `valueAtX`, one undo entry), `mapCutY(row)`
  (the nearest spectrum, `mapNearest`, on a graph of its own); `mapMenuItems` (the graph
  menu's Map). **A map from scattered X, Y, Z** (roadmap 4, slice 5): a curve of type `tmap` (not in
  `PLOT_TYPES`: Plot setup's kind `tmap` in `PLOT_DLG_KINDS`/`MORE_KINDS`, needing a Colour column,
  `psuType` giving `tmap`; `plotTypeItems`' *Map from X, Y and its colour column*, enabled with a
  `zcol`; a new graph's `style` stays `scatter`) and its `zcol`: `seriesSvg` (no `viewSlice`) asks
  `triMapOf(pts, zc)` (the points with a value, `delaunay` in NUMERICS, memoised per Z column in
  `TRIM`; `{tri, X, Y, Z}` or `{fail}`) and draws `triImage` (each pixel's value by barycentric
  interpolation in screen space, at most 700 × 500 on screen and 1400 × 1000 in an export, through
  the colour map at the colour bar's range, `zSt`'s `zlo`/`zhi`/`tcm`/`tlev`) as `image[data-tmap]`,
  and `triContours` at `mapLevels` as `path[data-tlines]`, by the series' `tkind` (`TMAP_KINDS`:
  image, both, lines; in `serStyle`); `geo.tmapZ(px, py)` the value under the pointer (the readout);
  the colour bar as for symbols coloured by a column; no legend entry. `tmapItems(c)` (a `tmap`
  curve's right-click *Map*: drawn as, levels, colour map, a failure as its heading), `pointsOfCol(c)`.
  **Styling**: `serStyle`'s `conn` (`CONN_KINDS`: `smoothD`, Catmull–Rom or a
  clamped uniform B-spline, up to 4000 points), `lord` (`LORD_KINDS`, the order a line joins its
  points, the user's report of 19.11: `auto`, as recorded unless X runs one way apart from noise,
  then by X, and not across a jump back over half the span (an angle past 360°, a sweep starting
  again), each run on its own; a loop or a sweep there and back as recorded; `data`; `x`.
  `lineRuns(pts)` (memoised per list of points in `LORD`: `{ord, run}` or null; a loop or a cloud,
  as many steps back as forward, left before sorting) and `lineSeqs` give `seriesSvg` the runs for a
  line, line and symbols, steps and an area, decimated or not, masked points out; the curve's
  right-click *Join the points*, the Format pane's *Order* `#pdLord`), `zcol`/`scol` (`zMapOf`: a third column's
  value at each point's recorded row, as a colour from the map or a size; the first series
  coloured gets a colour bar, `zbar`, room made in the margin; the first series sized gets a
  size legend, `sb`, after it: a few round values from `axisTicks` within the range, largest at
  the top, in the series' symbol (`zMapOf`'s `sz(v)`), titled by the column, `g[data-sizeleg]`,
  off with `cfg.sizeLeg` false, in `FMT_KEYS` with `distWhisk` and `distPts`), `fillTo`/`fill2`
  (`fillBetweenSvg`: over the X both have, split where they cross, overlaid only, under every
  series) and `hatch` (`HATCHES`, `hatchSvg`: lines clipped to the region, so PDF and EPS draw
  them); `zSt` hands `seriesSvg` the mapping and an id (`hid`) for its clip. The legend goes in the emptiest
  corner, a chosen one, outside on the right, below the graph (`below`: as many columns as
  fit, rows read across), where it was dragged (`legend:"custom"`, `legendPos` as fractions
  of the plot area), or nowhere; it can have a title, columns (`legendCols`, filled down),
  its own text style, line samples of any length (`legendLine`), row spacing (`legendSp`), a
  frame and background of its own (`legendFrame`, `legendFill`, `legendOp`, `legendBd`,
  `legendLw`, `legendR`), and its text in each spectrum's colour (`legendText:"match"`); a
  series with `leg:false` is left out of it. **Colour schemes**: `SCHEMES` (Kurve's: the eight hues of `COL_TINTS_LIGHT`/`_DARK`,
  validated for colour-blind and normal vision on the graph's light and dark backgrounds,
  UX_SPEC §3.5; Okabe–Ito; viridis in table order; black and greys with dashes; the older
  `categorical`, the same hues, `hide`n from the list) and
  `PEAK_SCHEMES`; `yTint(id, light, scheme)` (the scheme passed by `serStyle`, else read from `plotCfg()`) and `peakColor(k)` read them, so the graph, the legend, the
  worksheet header, the fit panel and the results table change together. Every scheme colours
  by table order, so a colour stays with its spectrum; the analysed one is drawn heavier, never
  recoloured. **Colour profiles** (the user's request of 07.12): `plot.colBy` (in `FMT_KEYS`; none, each column its place in the
  table; `"graph"`, the curves counted along the graph's `gcols`, hidden ones too; `"file"`, a hue for each file, `c.fid`, `c.file` or
  the sheet, its curves stepping the line style), `COL_BY`, `profPlaces(cfg)` (each curve's place, memoised per settings in `PROFM`),
  `profOf(cfg, id, light)` (`{color, dash, sym}` or null: past a scheme's colours the line style steps through `DASH_STEP`, a symbol
  plot's symbol through `SYM_STEP`; greys step the style first; `tintAt`'s fourth argument spreads viridis over the graph's curves),
  read by `serStyle` (own style, then the profile, then a group's steps, then the table's colour), the chips of a graph not in front
  and `schemeCard`; `COL_PROFILES` (`[key, label, scheme, colBy, tooltip]`: column, graph, okabe, file, viridis, mono),
  `colProfileOf(cfg)`, `colourItems(gid)` (Figure › Colours, the graph's Curves › Colour every curve; the heading counts the curves
  drawn alike), `colourEvery(gid, key)` (the scheme and how it counts, the curves' own colours and dashes taken off, one undo step, a
  log line), `curvesAlike(gid)` (curves drawn in another's colour and line style, through `withGraph`; combining says it in its
  message), `clearOwnColours(gid)` (the Format pane's Colours: *Counted* `#pdCb`, and *Give them the scheme's* `data-pdcolown`). On two Y axes with one
  other spectrum each axis's numbers and title take its spectrum's colour (`axisMatch`).
  **Annotations** (`p.annos`, each tagged `g` with its graph's id, `{id, t, x, y, x2, text, color, lw, dash, size, unit,
  rot, bold, font, ser, dx, dy, xu, yu}`, and on labels `mk`, plus `grp`, `lab`, `pk`,
  `manual` on a peak set's, `t` one of `v`, `h`, `band`, `text`, `label`; and from the Format
  dialog `fontName`, `pt` (size in points, over `size`), `i`, `u`, `align`, `ang` (any angle;
  the older `rot` means 90, `annoAng`), `box` (`line`, `fill`, `both`) with `bg` and `bd`,
  `lpos` (where a line's or range's text goes), `edge` (a range's edge lines), `op`, and on
  text `pin:"plot"` with `fx`, `fy`: placed by fractions of the plot, so it stays put when
  zooming; `annoTextStyle` gives a text's style over `TS.labels`) are drawn by
  `annoSvg(layer)` in three layers (ranges under the data, lines over it, text and labels on
  top, under the legend) and only on data in the units they were placed in (`xu`, `yu`).
  `text` null shows the value, `""` shows nothing, and `{x}` in it the position. A `label`
  points at a spectrum point (`ser`, in that spectrum's colour unless `color` is set) and
  marks it (`mk`): `sym` a triangle above it, `drop` a line down to the axis, `vline` a
  dashed line through the plot with the text along it at the top, `lead` (the default, and
  what older labels are) a leader line, `none`. Its text is offset by `dx, dy` pixels from
  where the mark leaves room (`labDy`); a moved text gets a leader back to its mark. Another
  spectrum's labels are drawn only where that spectrum is drawn on these axes: overlaid, and
  not hidden.
  `addAnno`, `updateAnno`, `deleteAnno`, `editAnno` (the Format pane's Labels page,
  open at it), `annoMenuItems` (type its label, mark it with, turn, box, align, centre,
  pin, text position, width, and for a set's peak mark or label every peak with), `pinAnno`,
  `centreAnno`, `peakNear` (the top of the peak under a click), `addPeakLabel`,
  **Arrows** (`t:"arrow"`, tail `x, y`, head `x2, y2`, or pinned `fx, fy, fx2, fy2`; `head`
  `end`/`open`/`both`/`none`, `hs` its size; text beyond the tail): `arrowSvg`, `annoEnds`
  (an annotation's ends on screen), drawn with the Arrow tool (`S.mode` `arrow`, `makeArrow`)
  whose head snaps to a data point (`snapNear`), ends dragged by their handles (`data-ah`).
  **Insets** (`t:"inset"`, the range `x0, x1, y0, y1` with empty Y fitted to the data,
  placed by `fx, fy, fw, fh`, `box`, `conn`, `titles`, `ts`): `insetSvg` draws the graph again
  through `buildPlot(…, {inset})` with `S.insetCfg` (no legend, title, annotations or residuals,
  smaller text), ids prefixed, the region outlined and joined to the inset by the corners
  whose lines run outside both boxes; `makeInset` makes one from the zoom on view, in the
  emptiest corner that does not cover the region; its corner handle (`data-ah="se"`) resizes
  it. Dragged text snaps to the plot's centre and other text (`S.guides`).
  **Boxes and ellipses** (`t:"rect"`/`"ellipse"`, `SHAPE_T`; corners `x, y, x2, y2` or pinned
  `fx, fy, fx2, fy2` like arrows, `twoEnds(a)`; `color`, `lw` (0: no outline), `dash`, `fill`
  and `op`, `rx` (a box's corners), `behind` (drawn in the layer under the data), `text` inside
  at `lpos` with `align`): `shapeSvg`, drawn with the Shape tool (`S.mode` `shape`,
  `shapeKind()`/`pickShape(k)` remembered in `kurve.shape`, the toolbar button opens
  `shapeMenu`; Shift makes a square or circle; `S.shapeDraft`, `makeShape`); corner handles
  `data-ah="00"…"11"` resize, the body moves. `annoWhere(a)` says where any annotation is.
  **Curved arrows and polygons** (roadmap 5, slice 1): an arrow's `bend` (−1 to 1, null straight;
  `arrowGeo(ax, ay, bx, by, bend)`: the control point off the chord's middle by bend × its length,
  square to it, positive to the right going from tail to head as seen; the curve's middle and its
  path), drawn by `arrowSvg` as a quadratic with the heads along the curve; selected, a diamond
  `data-ah="b"` at the curve's middle bends it (`dragAnno`: twice the pointer's offset from the
  chord's middle, square to it, over the length); the menu's *Curve*, the Format pane's `#pdAnBend`;
  *Swap its ends* turns the bend round. A polygon (`t:"poly"`, `ANNO_KINDS.poly`): `pts` [[x, y]] or
  pinned `fpts` [[fx, fy]] (`polyPts(a, g)` on screen, `polyPin(a, g, on)` the patch to pin or tie
  it, in `pinAnno` and the Format pane), `closed` (unless false), and a box's `color`, `lw`, `dash`,
  `fill`, `op`, `behind`, `text` at its middle; corner handles `data-ah="v<i>"`; drawn with the Shape
  tool's Polygon (`SHAPE_KINDS`, `kurve.shape`): `polyClick` on each pointer-up (the first corner
  again, or a second click within 500 ms and 6 px, finishes), `S.polyDraft {pts, cur, t}` drawn as
  `[data-polydraft]`, the rubber band on pointer moves, `graphKey`'s Enter (`finishPoly`, three
  corners at least, else a toast), Backspace and Escape; `setMode` drops it. The menu's *Closed*;
  `ANNO_ADD`'s Polygon (a triangle in the view).
  **Text with LaTeX** (the `==TEX:START==`/`==TEX:END==` block, pure, tested by
  `tools/tex-test.mjs`): titles, axis titles, legend entries and title, annotation text,
  colour-bar and size-legend titles and fitted peak labels are drawn by `richText(str, {x, y |
  tf, anchor, st, fill, attrs})`: plain text as one `<text>`, text that `texNeeds` laid out by
  `texBox` (`texLayout` measured with the text's own font through `textW`, cached in `TEXC`)
  and written by `texSvgOf` as positioned `<text>` pieces, rules and dots in a `<g data-rt>`
  carrying the attributes a `<text>` would; `richW` measures. `texParse` makes the tree
  (`TEX_SYM`, `TEX_FN`, `TEX_BIN`, `TEX_REL`, `TEX_ACC`, `TEX_FONT`, `TEX_SP`; text mode outside
  `$…$` with `^{}`/`_{}` only with braces, maths inside with LaTeX's italics and spacing;
  fractions, roots with an index, accents, `\left…\right`, `\mathrm`, `\text`; 2000
  characters at most; an unknown command stays as typed), `texHtml` writes HTML (Results, the
  report, the Format dialog's list) and `texPlain` plain text (menus, lists). Unicode's raised
  and lowered characters (cm⁻¹, R², x₀) are set as real scripts (the design system: the glyphs sit
  too high and look clipped): `uniRuns(s)` splits a text into runs, `texUni(s)` writes them as
  `^{…}`/`_{…}` (in `richText` and `richW`, so the graph typesets them), `supHtml(h)` as `<sup>`/`<sub>`
  outside tags, titles, code and SVG (the report); in the page a MutationObserver
  (`setupSupify`, `supifyIn`, `supifyText`, `SUP_SKIP`: never in a field, a list, code, the
  formatted editor, the symbol list or SVG) does the same to text as it arrives (inside a span
  when its parent is a flex or grid box, so the pieces stay one item), so code reading
  `textContent` sees "cm−1". The data keep the characters as typed. `textBlock` uses
  `richText` per line. `rtool(id)` puts x², x₂ and a symbol grid (`openSymPicker`) beside a
  field, and Ctrl+Shift+= / Ctrl+= wrap the selection (`setupRichTools`, fields marked
  `data-rich` and the inline editors). The PDF and EPS writer maps what the standard fonts
  lack (`VEC_SAME`, `AFM_SYM`).
  `labelFoundPeaks`, `shadeRange` (a range pick), `addLineDlg`, `clearAnnos`.
  **Fitted peak labels** (`fitLabels` in `buildPlot`; a draft being set up shows `numLabel`, its
  number and name; straight after a fit, `ov.same`, the fitted labels are drawn with the
  handles): what each says is `fplText(cfg, k, name, m, u)`, from `fplFields(cfg)` (`peakLab`
  `"custom"` with `peakLabShow`, a list from `FPL_FIELDS`: number, name, centre, height, FWHM,
  area, area %; the older `num`, `pos`, `numpos` read as lists; `off`) or your own text
  (`peakLabTpl`, `fplTpl`, with `{n} {name} {xc} {h} {fwhm} {area} {pct}`), numbers by
  `fplVal` (`peakLabDec`, `peakLabErr` ± errors, `peakLabUnit`), one line or stacked
  (`peakLabSep`). Where: `peakLabPos` (`FPL_POS`: above, inside, a row along the top spread so
  none overlap, with leaders), `peakLabRot`; a label that would rise above the plot sits beside
  its peak. Look: `peakLabMk` (`FPL_MARKS`: dot, drop line, vertical line), `peakLabCol` (each
  peak's or the text's), `peakLabBox`, `TS.peaks`. All these are format (`FMT_KEYS`); drag
  offsets are not (`peakLabOff`, pixels by peak id, `S.fldrag`, a leader back to the peak).
  On screen each label is `g[data-fpl][data-fplid]`: drag, double-click to name its peak
  (`namePeakDlg`), right-click for `fplMenuItems(k)`, hover
  tip. A peak's **name** is `spec.peaks[k].lab` (carried by the draft, `runPeakFit` and
  `batchTemplate`; `peakMetrics` returns it as `name`): `setPeakName(k, v, from)` writes it on
  the fit, the draft and every batch row by peak id, and turns the name field on; Results, the
  copied table, the report and the CSV show it. The Format dialog's page is `fpeaks` (Defaults
  resets it, `fploff:` puts dragged labels back).
  **Fonts**: `FONT_LIB` (`[key, label, stack, kind, web family?]`: web fonts from Google,
  then common installed ones; `FONTS` adds Kurve's), `fontStack(key, name)` (loads a web font
  the first time it is drawn, `loadWebFont`, and tries Google for a name not installed),
  `fontInstalled` (a canvas width test against two fallbacks; `document.fonts.check` says yes
  to anything), `fontOk`, `fontNameOf`, `fontRedraw` (redraws when a font arrives).
  `openFontPicker(btn, cur, pick, opt)` lists them by kind, each in its own face
  (`loadFontPreviews`: subsets named `KP <family>`), with search, a name box and, where the
  browser allows, this computer's fonts (`queryLocalFonts`). The graph's font is
  `fontFam`/`fontName` and `font` (a scale); `fontMenuItems` is Figure › Text.
  **Colours**: `openColorPicker(btn, cur, onInput, onDone, opt)` (a saturation/value square
  and hue strip drawn in CSS, hex, Kurve's colours, recent ones in `kurve.colors`, an eye
  dropper; `onInput` at most once a frame while dragging), `colorBtn`. **Text bars**:
  `txtBarHtml(path, st, auto, opt)` (font, size in points with `#ptSizes`, B, I, U, colour,
  alignment) and `wireTxtBars(root, get, set)`. Axis and graph titles carry `data-axtitle`:
  dragged (`dragTitle`, `commitTitleDrag`; home within 5 px), typed in place
  (`inlineEditTitle`; `editAxisTitle` calls it), `setAxisTitle`; their menu is
  `titleMenuItems(k)`. An axis's numbers (`data-axis`) drag the axis (`dragAxis`: off its
  edge, snapping to zero, or to a value; `commitAxisDrag`), and their menu is
  `axisMenuItems(k)`; `setAxisKeys(k|"all", patch, log)`, `setTxtKey(el, patch, log)`. The
  peak finder's preview marks (`S.pfPreview`) are drawn on screen only. Right-click:
  `openGraphMenu` → `graphMenuItems` (swatch rows are `{swatches, current, pick}` menu
  items; `seriesAt` gives the curve within 14 px of a point, or `"__fit"` where the fit's curve is
  nearer (its screen points, `geo.fitPx`, kept by `buildPlot` with the path's `data-fitc`), or
  none, and then the plot's own menu with Add here inline; `commentAt(pt)` is Add here › A comment
  here…; the fit's menu has Show residuals, Results, Copy the results table, Fit window and Remove
  fit; a band's strip or edge gives `bandMenuItems(id)` (baseline, the reference, `regionItems`,
  the band table, remove), and a shaded range's menu `regionItems(lo, hi, xu)` too: Zoom to it,
  Fit in this range (`setFitRange`), Integrate it). **What is selected** (DS_SPEC slice 4):
  `ctxOf()` is `{kind, lab, name, title?, id|k, items}` for, in order, a whole column selected in
  the worksheet that the graph shows while `S.ctxFromWs` (set by `wsPaintSel` while `S.wsTouch`,
  the last press or key in `#ws`, `setupCtx`; a press on `#plot` clears it), the annotation
  (`S.annoSel`, "Region" for a shaded range), the legend (`S.legSel`), a band (`S.bandSel`), and
  `S.gsel` (`{g, kind: "curve"|"fit"|"axis", id|k}`, set by a click in Zoom or Pan, an axis's
  numbers clicked, or a right-click, `gSelect(sel, quiet)`; Esc in `graphKey` lets go of it, the
  annotation and the band); its `items` are the thing's right-click menu (`graphMenuItems(id)`,
  `axisMenuItems`, `annoMenuItems`, `legendMenuItems`, `bandMenuItems`, `colMenuItems`, which
  `openColMenu` now opens). `renderCtx()` (from `renderPlot`, `wsPaintSel` and `renderTaskbar`)
  shows `#ctxBtn` (`.rb.ctx`, `data-rmenu="ctx"`, `menuItems("ctx")`) after `#ctxSep` in the
  graph's bar, and outlines the thing by a rule in `#gselCss` (a drop-shadow on `g[data-ser]`'s
  paths or `path[data-fitc]`, a dashed box on `rect[data-axis]`), so the drawing is untouched;
  Shift+F10 on the graph opens that menu. **The status bar's readout** (DS_SPEC slice 6) is the
  pointer's place while it is on the graph (`S.sbHover`, set by the plot's pointermove, cleared
  by its pointerleave), else `renderSbStats()` (from `renderCtx`, so on every selection change;
  `#readout`'s `_sig` keeps it from redrawing the same; it redraws an open Statistics window when
  it changes): `sbStatsOf()` is `{lab, cells:[[name, value]]}` for the worksheet's cells while
  `S.wsTouch` (`wsSelStats()`: n, mean, SD, median, min, max, memoised per model and rectangle
  by `sbMemo`; `wsSelLabel()` the range), else `ctxOf()`'s curve (`statRow(c, "final")`,
  memoised per series) or region (a shaded range by `integrateBand` with a line baseline, a band
  by `bandCalc`), written as their windows write them (`fmt(v, 5)`; `fmtPM`, 6 and 4 digits for a
  band); `.sb-stats` spans. The Statistics window adds a row *Cells B1:B9* and marks the selected
  curve's row. **The Format pane** (DS_SPEC slice 5; once the Format
  dialog, and still called so in code comments): `openPlotDetails(id, page)` opens the tool
  window `format` (`#w-format`, docked, `#pdBody` and the foot `.fmtfoot`; pages `series`
  with `S.pdSel`, `ax:x|y|y2`, `frame`, `text`, `legend`, `layout`, `labels`, or
  `anno:<id>`; the old tab names map through `PD_PAGES`; `"colours"` All curves), `renderPlotDetails(o)` (at the top the
  graph, `#fmtG` a list when several are open, else its name, `.fmt-top`; then three parts, `PD_PARTS`, `pdPart(page)`, `[data-pdpart="curves|axes|graph"]`,
  the page last shown in each `S.pdLast` (26.12, FRAME_SPEC U.4; the one list `#fmtSel` before). **Curves**: `.fcl` a row `.fcr` for each of `pdCurves()`, this
  graph's alone: `button.fcs[data-pdc]` its colour (the picker), `.fcn[data-pdsel]` its name, `.fce[data-pdeye]` shown or hidden; first `data-pdsel="__all"`
  (All n curves: the scheme, how it is counted, plot type, style, `#pdAlw`, `#pdAss`, written by `pdSet("allser.<key>")`), last the fit; under it the page: Colour
  (`[data-pdsw]` swatches, Automatic, More…), Line, then folds. **Axes** and **Graph**: chips `.fmt-it [data-pdpage]`, `[data-pdaxadd]` a second X or Y. A fold is
  `fold(key, title, sum, inner)` (`details.pdcard`, `sum` its present value); the page named in `#pdHead`; what is chosen is outlined on the graph; a
  matrix's graph has no Curves; each page in groups; focus, scroll, and a text field's value and caret
  kept across redraws, and a redraw from a save, `{fromSave}` from `renderWin`, skipped while a
  field of the pane is being typed in; sizes and widths are
  `cmb` fields, opacity the only sliders; the Text page has the graph's font and size,
  then a folding card per kind of text, `details.grp.pdcard[data-pdcard]`, its summary saying how
  it looks, its open state in `S.pdOpen` (a capture `toggle` listener that checks
  `isConnected`); a text bar is a row labelled Font; Labels has Add in its heading,
  `.pd-hadd`), `pdSet(path, v)` on
  the working copy of a burst (`pdWk()` makes it from `pdBase()` and sets `S.pdT`, 400 ms;
  `pdCommit()` saves it as one undo entry, `pushUndo` with `S.pdCommitting`, then `savePlot` with
  `pdLog`; `pushUndo`, `undo`, `redo`, `activateGraph`, a project switch, `closeWin("format")` and
  `flushEdits` commit first, and a commit on another graph, `S.pdGid`, is dropped) (`series.`, `ax.`, `allax.`, `txt.`, `annos.<id>[.key]`, `hidden.`, or a
  top-level key) with `pdGet`, `pdTxtGet`/`pdTxtSet` (an annotation's text bar maps to its
  own keys, `ANNO_TX`), `pdPreset` (quick styles), `pdAct`, `pdAnnoEditor(a)`, and
  `closePlotDetails()` (commits, closes the pane). It follows the graph's selection
  (`fmtFollow(c)` from `renderCtx` when `ctxKey(ctxOf())` changes on the same graph, `S.fmtFollow`, `S.fmtGid`); *Defaults*
  resets the page (top-level keys to null: `savePlot` merges) and commits;
  *Use on every graph* is `formatEveryGraph` (`FMT_KEYS`, `FMT_AX`: format, not data,
  ranges, titles or annotations; through `styleFrom(src, pl)`, which puts a missing key back to
  its default). **Formats**: `fmtOf(pl)` is a graph's format alone; `FMT_BUILTIN` (Kurve's,
  journal, classic, slides, minimal), the project's (`p.formats`, in `UNDO_KEYS`, `projFormats`,
  `saveProjFormats`: saved and shared with the project, so a colleague has them) and a
  per-browser library (`fmtLib`, `fmtLibSave`, under `kurve.formats`); `saveFormatAs` asks
  which (the project by default when the store is shared), `renameFormat`, `copyFormat`,
  `deleteFormat`, `allFormats()`; `useFormat(f, every)` gives one to the graph or every
  graph, `formatMenuItems` lists them by group (Figure › Styles, and the Format pane's
  More…), and the Format pane's Saved styles button opens them as a gallery
  (`openStyleGallery(btn, apply, src)`, `.fpick.sgalpick`: the graph drawn in each,
  `styleCard(f, base)` through `withGraph`, one a frame; hovered or focused, the graph shows it;
  a click applies it to the working copy and commits; Escape or a press outside puts the graph
  back, `fpOpen.onClose`); "saved style" is the interface's word for a format. All curves (Curves)
  chooses the curves' scheme from a gallery too, as does Figure › Colours › Colour scheme… (`schemeCard(k)`: the graph's
  curves, eight at most, in the scheme's colours; `SCHEME_SHORT` the cards' names, the scheme's
  `name` the tooltip; `[data-pdscheme]`, hovered or focused it previews, a click is `pdSet`). `txtAuto(cfg, el)` is a kind of text's automatic style.
  **Templates** (PLOT2_SPEC 7.7, Origin's graph templates; before `setupPlotDetails`): a graph's look and what it plots, without
  its data. `tplOfGraph(gid)` (`{kind, fig, panels}`, no name or id yet; a figure's `fig` its grid, `{rows, cols, shareX, shareY,
  gap, letters, w, h, cells [{k, r, c, rs, cs}]}`, and a panel a cell), `tplPanelOf(g)` (`{look, curves, grps?, distBy?}`),
  `tplLook(pl)` (the graph's settings less `TPL_DROP`: annotations, the list, titles, use, groups, series, a matrix, the polar
  ranges; each axis less `TPL_AXDROP`: its title, range, breaks and names), `tplCurveOf(pl, c, ids)` (`{name, unit, st (its
  series style less the columns it reads), refs (each column it reads by name: `TPL_REFS` colour, size, a ternary's B and C, the
  labels, a vector's, `fillTo` by place), ax, grp, hid}`), `tplKindOf(P)` (its layout, else the graph's plot type, else its first
  curve's; "auto"), `tplKindName`, `tplOk` (what reads); stores `p.templates` (in `UNDO_KEYS` and `UNDO_BYID`; `projTemplates`,
  `saveProjTemplates(list, log, undoLabel)`, one undo step) and `kurve.templates` (`tplLib`, `tplLibSave`), `allTemplates()` the
  project's first, `tplWhere`, `tplSummary`, `tplCurveCount`; `saveTemplateAs(gid)` (`#tpN`, `#tpKP`/`#tpKB` project or browser,
  `#tpD` the default for its kind; a name already there replaced), `renameTemplate` (`#tpR`), `copyTemplate(t, to)`,
  `deleteTemplate` (a toast with Undo), `setTplDefault(t, on)` (one a kind), `tplDefault(kind)`. **Plotting into one**:
  `tplPlan(t, ys)` (`{flat, as, extra, missing}`: each curve the selected Y of its name, else the next by place; columns past them
  `extra`; what is missing in words), `tplFindRef(y, name)` (a column read beside a Y: that name on its sheet, nearest, the right
  first), `tplPlotOf(P, cs, extra)` (`{ids, pl}` a panel's settings for those columns), `plotIntoTemplate(t, cids)` (a missing
  part said by `confirmDlg` with *Plot what there is*; one panel through `plotCols(ids, {base: pl, undo, note})`; a figure's graphs
  and the figure in one save and undo step), `templateItems(cids)` (Plot › Templates, the worksheet's Plot › Into template),
  `tplManageItems()` (Rename, the default, Keep it in this browser too / Put it in this project, Delete). `plotCols` takes a
  kind's default template for a new graph (its curves in the template's order; `o.base` and `o.into` skip it). Plot setup's Kind
  gallery has a row of the project's and one of this browser's (`data-pk="tpl:<id>"`, `data-ptpl`; `tplOfKind`, the preview by
  `tplPlotOf` on a graph `__psu`), and OK with one is `plotIntoTemplate`. `migrate` keeps what reads, each id and name once (a
  name again gets " (2)"), one default a kind and none a figure's; `projCheck` checks those. `fmtOf`/`styleFrom` know every axis
  (`x2`, `yo`, `y3`, `y4` too).
  `renderTop`, `renderWs`, `renderPlot` (+ `renderStatusBar`), `renderStages` (now the graph
  window's stage chip and its Original/Processed/Both, `renderViewSeg`), `renderFit` (it also refreshes
  `renderResults`, `renderTabMarks` and the status bar), `renderFlow`, `renderTool`,
  `renderStats`, `renderPy`, `renderThread`, `renderLog`, `renderAll`. Dense data (over 1500
  points) is drawn as one path of dots, and error bars as one path. **Per frame, once**: where
  each point is on the screen (`scrOf(geo, pts)`, per drawing; `scrSpan` the points within
  reach of the pointer by halves when in screen order, `scrNearest`; `nearest`, `readerNear`
  and `xhCrossings` use them; `rdPts` keeps another curve's list for the readers), the analysed
  mask (`isMasked`, finding the column again only when the project, `activeY` or the list of
  columns changes), `fitPoints` (`fitPtsMemo`: the points, range and mask), `ptsExtent`,
  `xExtent` (per array), a fit's residuals at the points drawn (`residsOf`, by the fit's `at`,
  model, range and parameters), `resAbsMax`, `diagAt` (each row's place in a fit's analysis);
  the status bar counts in a loop; `afterView()` after a zoom or pan renders the Fit window only
  while it is open (else the status bar). The worksheet's sparklines are `sparkPts` (the first,
  lowest, highest and last of each bucket of rows, one pass), as is any long `sparkSvg`.
- **Error bars** (`ERR_KINDS`; and a Z error, `ax:"z"` (zEr±), whose `of` is a map's Z column: the map's readout
  gives the value and error of the point within 8 px, `geo.tmapErr`): an error column (role `e`, `of` its spectrum) is Y both ways
  (the default), Y upward (`side:"+"`) or downward (`side:"-"`), or the same for X (`ax:"x"`);
  `errKind`, `errTag` (the worksheet's yEr±, yEr+, yEr−, xEr±…), `errKindName`, `errColsOf(id)`
  (by kind), `hasErrCols`. `errColFor(id)` is the ± Y column only; `yErrData(id)` is the
  spectrum's error as `rawSeries` reads it (the ± column, or the mean of + and −, memoised per
  pair of arrays), so processing, weighted fits and band areas carry one error as before.
  Drawing (`errGeom(c, d)`, memoised per series and arrays): a point's bars by its recorded row
  `q.i` and carried error `q.e`: + and − in their recorded ratio, scaled as the processing
  scaled the error; X bars times `xErrScale` (the local slope of drawn X against recorded X,
  signed, 1 when X is untouched), so a converted axis converts its errors. `errSvg(g, pts, st,
  X, Y, pal, masked, o)` returns `{under, over}`: a band (`st.eb==="band"`, runs split where a
  point has none) under the series, bars with caps over it, X bars either way; drawn for every
  spectrum shown (overlay, offset, double Y, stacked panels), at any stage. The style keys are
  the series' `eb` (`bars`, `band`, `none`), `ebColor`, `ebLw`, `ebCap`, `ebOp` (the Format
  dialog's Error bars group, the spectrum's right-click Error bars, headed by `errSourceText(c)`:
  the column they come from, or carried through the processing). `setErrKind(id, kind)` and
  `errKindItems` (the column menu's Use as error bars); a locked correction refuses a column that
  is only drawn. The fit's **prediction band** (`cfg.bandPred`, dashed, `data-pband`) beside the
  confidence band (`cfg.bandConf`, default on), both in `FMT_KEYS`: the curve's variance plus
  the residual variance (reduced χ²) unweighted, the nearest point's σ² weighted, or s² for an
  orthogonal distance fit that found the Y scatter.
- **Axis scales** (`AX_SCALES`): `scaleKind(cfg, k)` is `log10` when `logX`/`logY` (the old
  switches, still the only log10), else `ax[k].scale` (`ln`, `log2`, `recip`, `orecip` with
  `ax[k].c`, default 273.15, `sqrt`, `prob`), else `lin`. `scaleFn(kind, ax)` gives `{tf, ti, ok,
  lo, hi}`; `axScale(a, b, log, …)` takes it in place of `log` and sends a value it cannot show
  off the low (or high) end, never to NaN. `buildPlot` leaves such points out (`inDom`), pads the
  automatic view in the scale's coordinates and keeps any view where it can draw (`scaleRange`),
  draws Y through `SY`, puts `fx`/`fy` in `S.geo` (pan and wheel zoom move in fractions of the
  axis through them), and numbers the axis with `scaleTicks` (powers of e or 2, the probability
  paper's percentages, or round numbers by `x2Layout` with the identity; `lab.b` is a label's
  base for `tLab`/`labW`). Breaks are for linear and log10 axes only. `setAxisScale(k, kind)`
  (one undo entry; the axis menu's Scale, Figure › Axes, the Format dialog's Type through
  `pdSet("axscale.k")`); Log Y on the toolbar clears a curved Y scale. `probit` (in NUMERICS,
  tested) is the probability scale's transform. **Dates and times** on an axis: `ax.fmt` `time`
  (seconds as h:mm:ss) or `date` (seconds since 1970, UTC), `timeTicks` (steps from a second to
  a year, the day written where it changes), `fmtDur`, `fmtDate`. **The second Y axis** (`ax.yo`,
  like `ax.x2` across from Y: `on`, `conv` one of `YO_KINDS` (`lin` with `a`, `b`, `name`,
  `unit`; `A2T` transmittance from absorbance; `T2A`; `expr`, a formula in y), its style
  following Y's in `axisCfg`): `yoConv`, `yoAutoTitle`, `showYo`; laid out by `x2Layout(f, SY,
  mh, {rot:90})` (`yoL`, errors in `S.geo.yoerr`), on the right or the left when Y is on the
  right (`yoRight`, `yoEdge`, Y's mirrored ticks give way), `data-axis="yo"`, not with double
  Y, a heat map or stacked panels; `frameEdges`, the axis lists (`setAxisKeys("all")`,
  `allax.`, quick styles, `fmtOf`, `styleFrom`, `plotCfg`) and `figNotes` know it.
- **Styles and controls** (the tokens at the top of the `<style>`): one token set per theme
  and per style. After the tokens' rules comes the design system's review of 25 October
  (DS_SPEC slice 1): fields as wide as what they hold (`:where(input[type=text])` 12em, decimal
  ones and the fit's range 7em, selects as wide as their choices, `.frow` controls
  `justify-self:start`), windows rounded to 12 px (9 in Graphite), the taskbar (`.tk`, `.tk.front`,
  `.tk.on`, `.tk.min`, `.tk.proj` with `.tk-chev`, `.tkacts`), the dock's strip (`.dk-lab`, `.dtab.on`),
  the project name as a field (`.titlebar .proj`), `.ro` (a fact in a read-only field), `sup`/`sub`
  (but `.ned sup` keeps `vertical-align:super`: `execCommand`'s superscript state reads it), `.rtab`'s
  value and error columns and `.grid2 .det` (for slices 7 and 8). Tooltips name the thing and its
  shortcut ("Zoom", "Help (F1)", "Undo adding … (Ctrl+Z)"); a setting's `.tipd` hint explains.
  No internal identifier is shown (the worksheet's foot counts rows and columns; the status bar
  says "Saved"). Sizes are tokens too (UX_SPEC §3.5, `ux/spec/TOKEN_MAP.md`): six type sizes
  `--fs-cap` 11, `--fs-tab` 12, `--fs-body` 13, `--fs-title` 14, `--fs-head` 16, `--fs-hero`
  20 px; spacing `--sp-1` … `--sp-8` (2, 4, 6, 8, 12, 16, 24, 32 px; a negative margin that
  cancels a padding is `calc(var(--sp-n) * -1)`, and an offset tied to a scroller's padding,
  `.composer`, `.pkfoot`, the windows' `.fbar`, the menu's search, moves with it); radii
  `--r-s` 4, `--r` 6, `--r-l` 8 px (`--r-win`, `--cb-r` alias them). A raw size in the CSS is
  one TOKEN_MAP.md justifies (a pill, a font sample, a layout offset) or a mistake. States:
  disabled is `--ink-off` words (4.5:1 or more) and a dashed `--rule-2` edge, never opacity;
  pressed is `--press` with an inset shadow; words on a filled status shape (step numbers,
  badges on `--badge`, the danger button) are `--on-fill`; on a highlight (a menu item under
  the pointer, a selection) secondary words take `--ink`. Text has two colours: `--ink`, and `--muted` for what is secondary (7:1 or
  more against every panel, in both themes and both styles); `--ink-2` is a near-ink for
  labels and buttons, and `--faint` is for lines and icons, never words. Headings (`.gh`,
  `.sect`, `.pane-h h2`, menu groups) are sentence case in the text colour, not small grey
  capitals. Bench is bare `:root` plus the two dark blocks; Graphite is
  `:root[data-style="graphite"]` plus its own two dark blocks, and every token Graphite sets in
  light it sets again in dark (see the rules below). `styleSetting()`/`applyStyle(s)` keep
  `kurve.style` and the root's `data-style`, and the inline script in `<body>` applies it
  before the first paint, as it does the theme. The data colours (`--data`, `--fit`, …) are
  shared, so the figure does not change with the style. Controls are drawn from tokens, never
  from the browser's own look: `--r`/`--r-win` (radii), `--ctl-on` (what "on" looks like:
  a slider's fill, a switch, a ticked box), `--focus`/`--focus-soft` (focus rings; blue in
  both styles). Sliders (`input[type=range]`) have a track filled up to the value from `--p`,
  which CSS cannot read from the value: `paintRange(el)` sets it on every input and change,
  and `setupRanges` watches the document (a `MutationObserver` that looks only at added nodes
  holding a slider, one `paintRanges` per frame) for sliders a render adds. A checkbox inside
  `.chk` or `.switch` is a **switch** (`--sw-*`; its knob is a radial gradient whose
  `background-position` slides, so it animates with no pseudo-elements); one in `.colpick` or
  a fit table stays a **box** (`--cb-*`, the tick an SVG in `--chk-img`, dark on light
  accents); radios are drawn too. Lists get a drawn chevron (`select:not([multiple])`).
  Segmented controls take `--seg-bg`, `--seg-bd`, `--seg-on`, `--seg-on-ink`, `--seg-sh`
  (the chosen one filled with the accent, white text; Graphite black), windows `--win-sh` and
  `--win-sh-act`. Numbers typed into forms and slider readouts are in `--mono`. **Contrast**
  (DESIGN.md; `tools/contrast-test.mjs` measures it in both themes and styles): words 7:1 or
  more on every surface, edges (`--rule`, `--win-bd`, `--cb-bd`, `--sw-off`, `--trk`) 3:1 or
  more, text on the accent 4.5:1. Surfaces from back to front: `--paper` (the desk, darker
  than any window), `--chrome`, `--well` (round a graph in its window: `.graph-win`,
  `.graph-pane`, `.gsnap`, `.figgrid`), `--panel`, `--panel-2`, `--panel-3`. Windows:
  `--win-bd` (every window's edge), `--win-bd-act`, `--win-h-bg`/`--win-h-ink` (a title bar),
  `--win-h-act-bg`/`--win-h-act-ink` (the front window's, filled with the accent; its icons,
  sub-title and buttons take the ink). Buttons `--btn-bg`/`--btn-bg-h`; a menu item under the
  pointer `--hi` with a 3 px accent bar; `--ws-grid` the worksheet's cell lines. What is on or
  in front is filled, not tinted: `.tb[aria-pressed="true"]`, `.seg` choices (`aria-pressed`
  or `aria-checked`), `.tk.front`, an open `.mb`.
- **Menus and dialogs**: `openMenu(trigger, items, opt)` renders any menu (menu bar, project
  list, Export, column header, graph) from `{label, run, kbd, note, checked, radio, enabled, danger}` items
  (`note` is muted text on the right, as the project list's "3 spectra · 2 graphs"),
  `"-"` separators and `{group}` headings, with arrow-key, type-ahead and Escape handling.
  An item `{label, sub}` (`sub` a list or a function returning one) opens a submenu to the
  side on hover (after 110 ms, with the same grace leaving it), on a click, or with →; ← and
  Escape close it (`buildMenu`, `openSub`, `closeSubs`, `menuOpen.subs`). A menu with a
  search box (`opt.search`) searches every submenu and lists the matches flat with their path;
  `menuItems(name)` defines the menu bar's lists. `openModal`/`closeModal` make everything behind a
  dialog inert, trap Tab, route Escape to the dialog's `_cancel`, and return focus; the import
  wizard, `confirmDlg` and `formDlg` use them. A font or colour picker
  open over a dialog keeps Escape and Tab for itself: the modal key handler looks at
  `fpOpen`/`cpOpen`/`spOpen` first, and a menu opened from a dialog closes on Escape.
- **Two displays** (the design system's DetachedWindow and DisplayMenu, DS_SPEC slice 10; the
  `AWAY` map, before the empty desk's code): a graph (not a figure, not closed) or one of
  `AWAY_PANELS` (Results, Statistics, Help, Overview, Discussion) moved into a browser window of
  its own (`detachWin(id, screen)`: the title bar's `[data-wpop]`, Window › Move to new window,
  Ctrl+Shift+D, Window › Open on display; `canDetach`; `window.open` named `awayName(id)`,
  refused at phone width). The main window keeps the project, undo and saving; the detached
  window is a page it writes (`awayWrite`: the root's attributes, the app's stylesheets and
  `#kSprite`, a strip `.dwin-h` with the name, the project, Live or Paused, the pointer's reading
  or the last message `.dwin-msg`, the display list `.dwin-disp`, Return to desk; and the page's
  own small script, `AWAY_SCRIPT`, put before the stylesheets because a script waits for them,
  which notices when `kurveServes(name)` stops answering and asks `kurveReattach(window)` on
  Reconnect). A graph is drawn there by the main window (`awayGraph`: `withGraph`, `buildPlot` at
  that window's size, a signature from `snapSig` and `viewFor`), and its wheel, drag and double
  click set the graph's view (`S.view` for the graph in front, `S.gv` for another), the reading
  under the pointer through the drawing's `geo` and `toData`. A tool window's body is mirrored
  (`awayMirror`, on a MutationObserver of the original: the HTML, each field's value, the scroll
  and the focus kept), and its clicks, changes, input and Enter or Escape are sent back to the
  original by their place in the tree (`awayPath`, `awayAt`), which stays in the main page,
  `open` but hidden (`winAway`: `applyWins`, `dockIds` and `frontWinId` leave it out), doing what
  it always did; a message the action toasts shows there too (`S.awayLast`). `scheduleAway` (from
  `renderAll` and `renderPlot`) and `awaySync` keep them up to date, the theme and style
  following (a MutationObserver on the root, `setupAway`); a window closed by the user, or found
  closed by the poll every second, comes back (`returnWin`, `returnAllToDesk`). The taskbar's
  `.tk.away` (dashed, no pill, `.tk-disp` with the display's number; a click focuses that
  window), `winStateName`/`awayWhere` ("on Display 2", "in a window of its own"), the Window
  menu's Move to new window, Open on display (where `getScreenDetails` exists: `loadScreens`,
  `S.screens`, `screenOf`; the permission asked once, from a click) and Return all to desk.
  Switching projects brings them back first (`awayLeave`, remembered in `LAYOUT.awayOf`) and
  `awayOffer` offers to reopen them one at a time (a click opens one window; Preferences'
  `awayReopen`); Preferences › Displays has `newGraphsOn` (a new graph from Plot opened on that
  display, `plotCols`) where the screens can be listed.
- **Help** (`DOCS`, `openHelp(id, {search})`, `renderHelp`): a window (`#w-help`, not in
  `WIN_ORDER`; in the taskbar only while open), not a dialog, so it stays open beside what it
  explains. `DOCS` is the articles, each `{id, g (one of DOC_GROUPS), t, kw, lead, body, win?}`
  with HTML bodies built from small helpers (`K` keys, `DL` a definition list, `DA` a link,
  `MP` a menu path, `TIP`). Links are `<a data-doc="id">` or `"id#anchor"`; `data-doc-open`
  opens the window an article describes, `data-doc-ex` an example. A processing step's
  article is written by `stepDoc(op)` from `PIPE_OPS` (its `help` as the lead, its `params`
  with their `hint`, or `DOC_PARAM["op.k"]`, and options), plus `DOC_STEP[op]` (methods,
  checks), `DOC_MENU[op]` (where it is) and `DOC_KW[op]` (search words); `docList()` puts them
  after "Processing steps". `docBody` fills the generated parts (the step list, the curve
  models from `MODELS`, where data are stored). `docSearch(q)` needs every word somewhere
  (title 8, keywords 4, body 1), `docSnip` shows where; an article opened from a search has
  its words marked (`docMark`). `S.help` is `{id, q, back, nav}`: Back, and the contents shown
  over the article when the window is narrower than 620 px (a container query on
  `#w-help .win-b`, with a "Contents" button). `WIN_DOC` maps a window to its article,
  `helpFor(id)` adds the tool's step and the Fit window's mode, `frontWin()` is the window F1
  asks about. The old ids `h-start`, `h-keys`, `h-about` still work. A new window, tool or
  setting needs its article, `DOC_STEP` notes or `hint`: the drive checks every article
  renders and every link resolves.
- **Export**: file names come from `safeName(base, ext)` (any script kept; only what a file
  system refuses, control characters and leading dots go; "kurve" when nothing is left) and
  `figName()` (the project and, with several graphs, the graph).
  `saveFile(name,data,mime)` uses the claude.ai `downloads` runtime when present and
  falls back to `Blob` + `<a download>` otherwise, so exports work from disk. `exportSvg` and
  `exportPng` (the same SVG rasterised at 2.5×) go through `embedFonts(svg)`, as do the
  all-graphs figure and the report: each web font face the SVG draws (family, italic, bold)
  is fetched from Google Fonts as a subset of the letters drawn and embedded as data in a
  `<style>`, in parallel, cached per request (`FONT_EMB`), whatever arrived after 10 s;
  offline the figure goes out as it is. **For a paper or slides** (`openExportFigure`,
  `renderExportFigure`, `doExportFigure`, `#expModal`): a size (`EXP_SIZES`: journal columns,
  a slide, as on screen, or any in mm, in or px), the tick numbers at a size in points there,
  lines and symbols scaled with the text (laid out k times smaller and drawn k times larger,
  so everything keeps its screen proportions) or as drawn (`opt.k` scales only the text),
  SVG at a physical size (`expDress`), PNG at 150–1200 dpi with a pHYs chunk (`pngWithDpi`,
  `crc32`) or TIFF (`tiffEncode`, PackBits, with its resolution), white or transparent, this
  graph or all; `expBuild` makes the SVG, `expInfo` its size (`pxW`, `pxH`, `pt`), written in
  read-only fields of the form (`#expPx` for a raster, `#expPtV` the tick numbers' size when
  they are as on the graph; the design system's ExportFigure), each format's use its button's
  tooltip (`EXP_FMTS`), a raster too large for the browser a note in the form; the footer is
  Cancel and Export alone. The preview is the SVG itself with prefixed ids, and the settings
  are kept in `kurve.export`. **PDF and EPS**
  (`svgToVector(svg, {kind, wPt, hPt, title})` → `{blob, miss}`, `exportVec(kind, all)`, the
  dialog's PDF and EPS): the figure's SVG parsed and walked (`g`, nested `svg` with its
  viewBox and clip, `clip-path`, `transform`, `rect`, `circle`, `ellipse`, `line`, `path` with
  arcs and quadratics made cubics (`vecPath`), `polyline`, `image` decoded to RGB and alpha,
  `linearGradient` as strips, `text` and `tspan` as lines of runs) into PDF content (opacity
  by ExtGState, images as XObjects with an SMask, streams deflated by `CompressionStream`
  when there is one, a cross-reference table, the title in UTF-16) or PostScript (EPSF-3.0,
  colours mixed with white by their opacity, images as hex, fonts re-encoded to WinAnsi in
  the prolog). Text uses the standard fonts (`vecFont`: Helvetica, Times or Courier by the
  family's generic name, bold and italic; Symbol for Greek and signs, `AFM_SYM`) measured with
  their AFM widths (`AFM_W`, WinAnsi codes, from Adobe's metrics) so anchors land right;
  Unicode super- and subscript digits are drawn raised and small (`vecPieces`), a halo is a
  stroked pass under the fill, an underline a rule; a character none of the fonts has is
  written as ? and listed in `miss` (`vecMissNote`). **The graph's own fonts in a PDF** (roadmap 5,
  slice 3): `vecFaces(doc)` (the web faces the text asks for, as `embedFonts` judges web), fetched
  together before the walk (`ttfFetch(fam, b, i)`: Fontsource's TrueType Latin subset on jsDelivr,
  `https://cdn.jsdelivr.net/fontsource/fonts/<id>@latest/latin-<400|700>-<normal|italic>.ttf`,
  `fsId`, memoised per face in `TTF_MEMO`, a failure forgotten so it is asked again; 9 s for all),
  read by `ttfParse(buf)` (`{u, upm, bbox, asc, desc, cap, ia, adv, map, ps, ng}`, null for CFF
  outlines or what does not read); `vecPieces(str, ps, size, miss, ef)` puts what the face has in it
  (codes its glyph numbers, `uni` the characters, the font `"E:<face>"`), the rest in the standard
  fonts; the page writes the glyphs as hex; `embObj` writes the face as Type0 / CIDFontType2 with
  Identity-H, `/CIDToGIDMap /Identity`, the widths of the glyphs drawn (`/W`), a FontDescriptor
  with `/FontFile2` (the whole file, deflated) and a ToUnicode map. `svgToVector` returns `emb`
  (the families embedded) and `fell` (the faces that did not arrive), said by `vecFontNote` in
  `exportVec` and the export dialog; `o.embed:false` asks for none; EPS embeds nothing. `exportCsv` (every column with units, the mask
  flag, the fit, residual, baseline and each peak curve, plus commented blocks for metadata,
  the fingerprint, the processing steps with their warnings, the marked peaks with their
  labels, the band integrals, and fit statistics),
  `exportRawCsv` (the raw data under a comment header that says how to check its
  fingerprint), `exportRecipe` (the steps as JSON), and `exportReport`, a self-contained HTML
  document with or without a fit (figure, notes from `fitWarnings`, fitted peak table, the
  marked peaks of every spectrum with their labels (`reportPeaksHtml`), every spectrum's band
  integrals with how they were measured (`reportBandsHtml`), full parameter
  table with t, p, CI and dependency, statistics, the raw-data record, every processing step
  with its warnings and a filmstrip, the fit history, method, session log; with several graphs
  every graph too). `resultsText` is the same as TSV for `copyResults`. With several graphs,
  `allGraphsSvg(pw, ph)` draws each (through `withGraph`, as it is on the desk) into one SVG
  lettered (a), (b)…, for `exportAllSvg`, `exportAllPng` and the report; `exportAllCsv` writes
  every spectrum's final X and Y side by side with each one's steps. `copyGraphPicture` puts
  the graph (or a panel's figure, `handPic`) on the clipboard as a PNG at 2.5×, handing
  `ClipboardItem` a promise so the click still counts; a browser that refuses gets the PNG
  export offered (Publish, the graph's right-click and ⋯ menus).
- **The loop** (`ux/spec/LOOP_SPEC.md`, 28.12): a figure made once, made again from other files. **The format**, the pure `==LOOP:START/END==` block (after D3; needs PIPE, PARSER and TEX; `loadKurve(path, ["TEX", "LOOP"])` in `tools/ref/run.mjs`):
  `LP_STEPS` `{op: [name, {setting: name | [name, {option: name}]}]}`, the public names of every step, setting and option, in people's files and so **never changed or taken away** (frozen by `tools/ref/loop-names.json`; a new step or setting
  gets a name, then `node tools/loop-test.mjs --write`), `LP_NOT` (ops a loop cannot have, with the words); `loopStepOut(op, p, ref)` (a step in a loop's words; what does not apply, its `show` false, left out), `loopStepIn(o, where, names, bad)`
  (read back; `{ask: v}`, `"measured"`; columns `"@name"`), `lpNear` (did you mean), `lpMatch(pattern, name)`, `loopPatterns(names)`, `loopGroups(L, files, to)` → `{groups [{key, files {role: index}, bad}], spare}` (`to` `{index: [role, group] | null}`
  what was put right by hand), `loopFieldText`, `loopFields(L, meta, dec)`, `loopLabel(parts, vals, plain)`, `loopUsed`, `loopCheck(o)` → `{ok: the loop as it runs}` | `{mistakes: [where: what, in words]}`, `loopText(json)`, `LP_EXAMPLE` (LOOP_SPEC's),
  `loopDescribe(json?)` the format in words for an assistant, made from PIPE_OPS. **The page** (before `setupExportFigure`): `loopOf(gid)` → `{loop, lost (what is not carried, in words), group, file, meta, dec, names}` | `{fail}`, read off the graph by
  where its curves come from: every column of an import keeps its place in the file (`fc`), a sum of its values (`fs`, `valSum`: values typed over since are said) and the first Y how the file was read (`rd`, `readingOf`); colours and dashes are written as drawn,
  as are titles nobody typed. `loopRead(L, F, role)`, `loopCol(b, word)`, `loopProject(L, files, G, ans)` → `{pr (one project of the whole run: a sheet and a graph a group, ids from their places, `gall` the graph of all), groups [{key, gid, files, vals, bad,
  notes, at}]}`, `loopTry` (what only shows once the steps have run; settings measured), `loopTimes`, `loopRun(L, files, to, ans, put)` all of it. `loopLib`/`loopLibSave`/`loopKeep(json, id, more)` (`kurve.loops` `[{id, name, at, json, pic (its figure, small, `lpPic(svg)`, read by `lpPicOf`), eg (the names it was made from)}]`, both for this browser only), `openLoop(id)`, `openLoopFile(f)`
  (`isLoopFile`: `.kurveloop`, `.kurverun`; the picker, a drop), `loopMistakes`, `loopMenuItems()` (File › Loops), `loopItem(g)` (*Save as loop…*, in the graph's ⋯ too). **What changes from sample to sample is marked** (`lpMk`, `.lpmk`; 2.1.2027) in names (`lpParts(pattern, name)`, `lpNameHtml`), labels and the page; the interface says *sample*, the format `group`. `saveLoopDlg()` (`.lpdlg`: the figure `#lpPv`, `#lpN`; a file's name `#lpf<i>` with the sample marked, dragging over letters marks those in every name, its pattern `#lpp<i>` behind the pencil `[data-lppat]`, `#lpa<i>` what it is, `#lpw<i>` group|one|nearest-in-time, `#lpt<i>`, what another sample would be called `#lpNext`; labels `#lpb_title|all|x|y|l<i>|t<i>|file`; under the one in use `#lpSug` `[data-lpadd]` what the file can put in, `#lpMoreF` or `[[` all of it, and `#lpEd` `[data-lpf="i:d|u"]`, `[data-lpout]` for a marked value pressed; *Ask each time* the switches `#lpk_x|y|make|<k>`, *measured on each file* `#lpm_<k>`; `#lpMake`, `#lpW`…; *Save and open*, or *Save*, `formDlg`'s `alt`), **a label with fields** `lboxHtml`, `lboxRead`, `lboxInsert` (a contenteditable with the values `.lpc[data-f]` in it). **A loop's own page** is `kurve.html#loop=<id>` (or `#loop=run`, a run file's, through
  sessionStorage): `LOOPRUN` (at the top of the script; null on every other page), where `localStorage` takes nothing but `kurve.loops` and `kurve.errors` (`LOOPRUN.write` for the one hand-over), the store is `MemStore`, `renderAll` draws nothing, `#app` is hidden; `RUN` `{id, J, L,
  files, to, ans (what was asked, and `off`, the groups not ticked), G, R, dir, run, n}`, `loopBoot`, `loopPage` (three steps at the left: `#lpKinds`, `#lpSpare`; `#lpAsk`; the foot `#lpAs`, `#lpDir`, `#lpGo`, `#lpSay`; the figures in `#lpMain`), `loopAdd(files)`, `loopRefresh`, `loopShow()` (all but the pictures written again: `loopItems()`, `loopKinds`, `loopEmptyHtml` in `#lpDrop`, the bar `#lpBar` with `[data-lponly]` and `[data-lpview]`, a card a sample `loopCard` in `#lpFig` `.lpfig[data-lpk]`, `.bad` with the lists that put it right `loopFix`, `.off` pale; the table `loopListHtml` in `#lpTab`; one large `loopBigHtml` in `#lpBig`, `loopBig`, `loopStep`, ← → Esc), `loopPut` (a list or a tick changed, wherever it stands), `loopAskHtml`, `loopDraw` (`RUN.pics` keeps each picture until the next is drawn), `loopMake` (a folder by `showDirectoryPicker`, else a `.zip`; the run file; PNGs say what they were made from), `loopRunFile`, `loopChange()` (*Change loop…*, `#lpChange`: `saveLoopDlg(ed)`, its steps' values fields `#lpv_<k>`; `loopWhole(json)` every part written the long way), `loopTake(json)`, `[data-lpon]` and `#lpAll` the ticks, `[data-lph]` a field under another name (added to the loop's `header`), `[data-lpopen]` *Open in
  Kurve*. A new global listener or a write to storage asks `LOOPRUN` first. **A figure as a file**: `figureFile(o, base)` → `{blob, name, mime, w, h, notes}` (throws in words; `o.built` an `expBuild` made before, `o.text` a PNG's iTXt), the export dialog's too.
  **Fits, bands and values** (LOOP_SPEC 9, 2.1.2027). Pure: `LP_MODELS`, `LP_SHAPES`, `LP_BASES`, `LP_WEIGHTS`, `LP_PEAKV`, `LP_FITV`, `LP_BANDB`, `LP_BANDV`, `LP_PARTS` the public names, frozen by `tools/ref/loop-fit-names.json` (a new model gets one, then
  `node tools/loop-test.mjs --write`); `loopFitOut(T)` a fit's template in a loop's words, `loopFitIn(o, where, bad)` back, `loopFitValue(T, o, w, bad)` what a field names, `loopVersion(json)` (2 with a fit, part, band or graph of values), `loopOther(L, files, spare)` files named as the
  pattern's own with another number changing (*Take as sample*, `loopNamed`). The run: `loopRun(L, files, to, ans, put, {stopped, memo, on, only})` → `{G, R, done, of, common}` in the order files, steps, fits, values, labels, graphs, fitted by `fitSolve` in up to four workers
  (`computeRun`'s `slot`, `CWX`), each fit kept by its data and settings (`RUN.fits`); a group's `bad` (left out), `hold` (not ticked), `look` (to look at), `fits`, `vals`; `RUN.common` what is true of four in five; `loopFitLabels`, `loopValueGraphs` (the sheet `sv`, graphs `v0`…), `loopValueAt`,
  `loopValueCols`, `loopValuesHtml` (`[data-lpview="vals"]`, `#lpVgAdd`, `[data-lpsort]`), `loopValuesXlsx`, `loopOwnHtml`/`loopOne` one sample's own range and starts (`ans.one`, `[data-lpone]`), `#lpStop`, `loopMoved` (the run file's values against these). A loop's fit takes `t.strict`:
  weights that cannot be had leave the sample out. `fontRedraw` draws the loop's figures again when a font arrives.
  **A graph ready for a paper** (LOOP_SPEC 6): `ax.y.fitx` (Y fitted to the X range typed: `yFitIn`, `axTyped`; set when an X limit is typed and Y has none, `#pdyfx`), `titleFit`/`titleSvg` (a long title on up to three lines, then smaller), `axisFit`, `#expName`.
- **Files from someone else are data** (28.12): `drawClean(o)` in `normalize` takes `<`, `>` and `"` out of every string in the graphs' settings, annotations, trends and formats but the texts (`DRAW_TXT`: titles, labels, names, units, formulas), `annoClean` the wrong kinds. A new
  setting that holds free text goes into `DRAW_TXT`; anything from the document put into markup is escaped (`noteHtml`'s `raw` only for markup of our own). `tools/safe-test.mjs` tries them all.
- **Kurve as a program** (`ux/spec/DESKTOP_SPEC.md`, 01.01.2027; `desktop/`, Electron). **The same `kurve.html`**: `HOST` (`window.kurveHost`, lent by `preload.cjs`; null in a browser) at the top of
  the script is the one question, and everything of the program's is behind it. `desktop/main.js` (one window a project; `calls` the handful of calls the page has; closing and quitting; one instance, `alone()`: a start hands its files over and waits to hear that they were taken (`handed.json`), else it tries again until it is the one that runs, and `coming` keeps a program that took a file from ending before its window is there; `KURVE_DATA` the cache's folder, a file `portable` beside the program puts
  it in *Kurve data* there; `JOB` a loop run without a window, `--loop FILE --out FOLDER [--replace] FILES…`: a process of its own with a temporary folder, its page `#loop=job`, lines on stdout, `finish(code)` never in the first second and a half; Windows' `query-session-end` has what was typed written and holds the answer for a second (`sessionAsked`: once answered, Windows and Electron end every part of a program at once), `session-end` ends Kurve unasked;
  `wrong(e)` the program's own errors into `errors.log` and the page's list; `BUILD` the commit and day `prepare.mjs` wrote; the jump list; `global.kurveTest` only when not packed), `files.js` (read, `put` written beside and put in its place, `save` with the size, time and content code it expects (`moved`: another time alone is no change), the previous save (put in its place only once the new one is written), rename, the recent list; paths only of files the person chose), `fonts.js` (Google's and jsDelivr's font addresses answered
  from files), `updates.js` (the one request to the network), `prepare.mjs` (copies `kurve.html` into `app/` with *this browser* made *this computer*, and the fonts: **run it after every change of the page**, `npm start` and `dist.mjs` do), `dist.mjs win|linux` (the installer and the portable .zip, or an
  AppImage, into `dist/`; no wine needed), `installer.nsh` (*Open with* for data files; a double-click's command in quotes), `icons/` (`tools/desktop/make-icons.mjs`). The page is `kurve://app/kurve.html`: no Node, sandboxed, scripts by a nonce (`NONCE`, for the detached windows' too), every address but its own refused.
  **In the page** (the module *Kurve as a program*, before `figName`): the store is the cache (`hostStore`); a project there has `file` `{path, name, size, mtime, sha, at}` and `unsaved` (since when), `opened`, none of them written into a file (`pfDoc`). `save` marks `unsaved` unless the save is `hostQuiet(fn)`'s or only of `HOST_OWN`'s keys
  (**a save that is no change of the project, a document closed or a view kept, goes through `hostQuiet`**, or the program asks to save after looking). `hostOpened(r, o)`, `hostFiles`, `hostSave(as)`, `hostRevert`, `hostPrevious`, `hostRename`, `hostAskClose` (`choiceDlg(title, text, ok, alt, danger)` → "ok", "alt" or null), `hostClosing`, `hostQuitting`,
  `hostKept()` (the cache's projects open in no window; each window holds the lock `kurve-open-<id>`), `hostSweep`; the start page `#startPage` (`hostStart`, `hostDrawStart`: four tiles `.sp-tile[data-spa="new|data|dlg|ex"]`, unsaved work `.sp-un`, recent projects as a gallery `.sp-rec[data-spr]` with `#spQ` past eight, `hostFind`, and the loops `[data-spl]`; `HOSTS.recent`, pictures `hostPic` in `kurve.pics`, tabs `kurve.filelay`); menus `hostFileItems`, `hostRecentItems`, `hostWindowItems`, `hostSizeItems`; `hostCross` what is dragged from another
  window's Project Explorer (`bringIn`, `bringMat`); `hostRestore` a backup as files; `hostKey` (Ctrl+N, O, W, Tab, F11, before the grid's own keys); `hostAlt` (Alt, F10 and Alt with a letter, `HOST_ALT` the letters, each once in a bar: a new menu needs one); `hostBuild()` which Kurve it is; `loopJob` (the loop's page with nobody in front of it: `loopMake({replace})` gives back what it made). Its Help pages are put over the browser's after `DOCS`. Chromium's `file` pickers, downloads and `window.open` go through the program's dialogs there (`saveFile`, `pickOpen`, `pickOutDir`).
- **Boot**: `boot()` asks `window.claude.use(...)` for `db`, `user`, `room`, `downloads`. Outside
  claude.ai these are absent, so the app falls back to `LocalStore` and hides presence.

## Running outside claude.ai

Works fully as a single-user app, exports included. Only collaboration (shared projects,
presence, names) depends on the claude.ai runtime and would need a real backend behind the
`LocalStore` / `makeDbStore` interface. Since 15.11 local is the target (PARITY_SPEC decision 10):
review between people goes by `.kurve` files (wave 11), and the shared store is not built on.
A project is a file there, with a window of its own, and the cache is a folder of Kurve's: **Kurve as a program**, above. Commands are built there by
`node desktop/dist.mjs win` (on Linux too); the packages come with `npm ci` in `desktop/`, and Electron's own file with `npx install-electron` there.

## Checking a change

**Words.** What the app shows follows the glossary (`ux/UX_SPEC.md` §3.6): column (a curve on
the graph), active, original and processed data, check code, tool window, saved style,
Untitled project, not counted as a peak; spectroscopy's words (spectrum, band, background…)
only in Analyze › Spectroscopy and its panels. Code names (`raw`, `final`, `rawFp`, `p.raw`,
`S.sheet`) are not renamed. `python tools/ux/terms.py [path]` counts the
words off the glossary in every prose literal of the file, and in fragments joined to a number
or a name (`n + " spectra"`) (`--list term` shows where); it
reads 0, and a new string should keep it there. Help's search words (`kw`) keep the old words
so either finds the article.

**Flows first** (`ux/spec/QUALITY_SPEC.md` §3): a change that a person will use is checked by a flow in `tools/flows/`, a
person's task done through the interface alone (clicks, keys, the file picker, drops, the menus: `lib.mjs`'s `menu`, `row`,
`ctxItem`, `pickFiles`, `openProjectFile`), the state only read with `read()`, whose body may call only the functions that look
(`READ`; `node tools/flows/lint.mjs` refuses anything else and any `evaluate`). A flow starts from a lived-in project
(`tools/flows/fixtures/*.kurve`, made by `node tools/flows/make-fixtures.mjs`, which may use the app's internals): folders inside
folders, several files whose columns share their names, graphs filed with their sheets, a figure, steps, analyses. `related.mjs` what belongs to a document (FRAME_SPEC 8: from a graph to the columns it draws and back, statistics, a figure, several columns; a fit, a background of another sheet;
a scan, what was copied out of it and made by Process, deleted and had back; renamed together and undone; the menus, the strip, the search, the keys, folded and sized; 1024 and 390 px, the floating desk); `samples.mjs` two samples kept apart (FRAME_SPEC 6.3: colour labels on rows, tabs and sheets, undone, deleted and back; one folder at a time by its menu, the chip, the strip and Window, a guest, a tab closed and a workbook made meanwhile, all
back as they were; pins; the filter in a folder; a project file; 1024 and 390 px, the floating desk); `goto.mjs` one box to go anywhere (FRAME_SPEC §7: documents, sheets, columns, folders and projects by part of their names, the one before
this one by Ctrl+K and Enter, a picture, Help for what is left; Back and Forward by the arrows, the keys and the mouse, over a closed and a deleted graph; a scan; 1024 and 390 px); `tree.mjs` the project tree beside them (FRAME_SPEC 6.3: what is open
seen in it, its edge, folded for the Fit window and back, the strip's lists, over the documents, by hand, a picture of a graph, a sheet, a figure and a scan, what
is made next filed beside what is worked on, *Over* in Preferences, 1920 to 390 px and the floating desk); `tabs.mjs` documents as tabs (FRAME_SPEC §6: tabs pressed, closed and had back, dragged to an edge, a row and a pane, the lines
sized, graphs beside read, zoomed and dragged, what is made beside its kind, eight workbooks, the project's file, floating and back, the dock put away,
1024 and 390 px); `fitdata.mjs` a fit as data (FIT2_SPEC 4.9: two samples fitted one after the other, both
fits kept, read by the X–Y lines and the Reader, one differentiated, integrated, subtracted from the other sample, made a curve, its values on
a sheet, refitted, removed and undone; a peak fit's peaks each a curve); `panels.mjs` the Fit, Peak fit, Peaks and Objective test panels' (FRAME_SPEC U.4: a curve fitted with its folds set and said, three peaks a row each, peaks marked, every panel's height at 1440, 1366 and 390 px); `format.mjs` the Format pane's
(FRAME_SPEC U.4: three curves' colours by their squares and together, the eye, the axes and the graph's parts, another graph, a scan's map, every page at 1440, 1024 and 390 px); `week.mjs` is
the first (last week's project carried on); `columns.mjs` the worksheet's small commands (COVERAGE_SPEC C.7: a temperature series sorted, cut and pasted, copied with names and to a new workbook, a formula's values kept; a table split by sample, a filter's rows kept, cleared; 1024 and 390 px); `replicates.mjs` replicates side by side (C.10: three runs' means with error bars, a test a row with p adjusted, columns merged); `clouds.mjs` many points, many variables (C.11: two columns as a map of counts and of density, with histograms, points by density, every pair of four; 1024 and 390 px); `lifetimes.mjs` lifetimes and strengths (C.12: R's aml data with its numbers, an outcome corrected; thirty bars' Weibull modulus on Weibull paper, thresholds, median ranks, over a histogram; 1024 and 390 px); `settings.mjs` one's settings taken to another computer (C.14) and a trace of thirty thousand points decimated (C.13); `graphsteps.mjs` the user's report of 08.12 (a clean-up and a transform on a graph,
the graph deleted, the column plotted again from the sheet drawing the sheet's values; undo; two curves keeping their colours; a
duplicate's own processing; a step on the column on purpose; a copy taken off its graph); `datasets.mjs` the user's report of 08.12
(two samples in a project, each processed on its graph, a third file imported, a column clicked in each sheet, another project
and back, the graph in front exported, its own menu and a press on it: every graph window draws its own curves alone); `folders.mjs`
the user's report of 10.12 (Samples › Day 1 and Day 2 from the Explorer, the same two files imported into each, each day's sample
plotted and its background subtracted on its graph, Every column from Day 2's sheet, Average and Line up on Day 1's graph, the
graphs combined with Stay and a step on one, Plot setup from a sheet opened in the Explorer and into a graph that draws it, a
reload; a graph duplicated into the other folder, its curve replaced by that folder's sample keeping the processing); `books.mjs` the workbooks' (two samples, a workbook each, a sheet moved between them,
last week's project opened with its sheets where they were); `drawings.mjs` drawings as in Word and Paint (FIJI_SPEC F.10: a diagram on two scans by the pointer and the keys, moved, sized, turned, copied, several lined up, grouped and ordered, words, pen, polygon, bubble; every slice saved as a picture and each picture's pixels read; a folder; the stack taken apart and together;
what F.7 and F.9 had made opened; 1440, 1024 and 390 px); `images.mjs` images opened (FIJI_SPEC F.11: a stack with its pixel size and step, colours, a camera's picture given its scale, ten numbered files and kept apart, a table among them, refusals, a stack too large asked about, saved as one TIFF and back, a project file; 1024 and 390 px); `player.mjs` the stack's player (nothing moves from slice to slice, one press pauses it, the keys, the wheel, scans of different shape and brightness; 1024 and 390 px); `loop.mjs` a figure made once, then for every sample (LOOP_SPEC: a background subtracted, saved as a loop with fields in its title, four samples dropped on its page, one put right and one left out, the range changed, the .zip, a sample opened in Kurve, the run made again to the byte, renamed, sent,
deleted, opened by a drop; two of five samples ticked at a range of their own, a header that calls the exposure otherwise, the loop changed; one written wrong; 1024 and 390 px); `figures.mjs` a graph ready for a paper (LOOP_SPEC 6: Y with the X range typed, a title of a sentence, a file's name); `headers.mjs` files' headers (FILES_SPEC F.1 to F.3: an Andor file's settings after its data, a Cary's log of each sample, a plate reader's concentrations, six instruments' files at once, characters, dates and a series over them); `readings.mjs` files read the same way every time (F.4: kept by name, used by themselves, refused by name and reason, *Import settings…*); `import.mjs` the import of many files' (a run of six files into last
week's project by their names, a workbook each, a folder typed once for two rows ticked, undone and redone; a folder of subfolders;
files onto a sheet that holds data, sharing its X; Read by itself…; files dropped on a folder); `subject.mjs` one subject's (a curve
clicked, a column of another sheet clicked with the graph in front staying, a graph opened, the arrow keys, nothing to undo);
`axes.mjs` more Y axes' (a logger's four quantities each on an axis of its own from its right-click, a further axis moved and made
logarithmic from its numbers, a range typed in the Format pane, What it plots…, a click on a curve on the right axis moving nothing,
the Mask tool through its axis, a waterfall keeping its order, an export, a reload, 390 px); `templates.mjs` graph templates' (three
files of three sensors, the first sample's graph formatted and saved as a template from its ⋯ menu, the second plotted into it equal
setting by setting with its curves found by name, a template lacking a column said before anything is made and undone, the default
for line graphs taking the third sample, renamed, copied to the browser, deleted and undone, a figure of two panels saved and plotted
into, Plot setup's gallery rows, a reload); `d3.mjs` 3D graphs' (qudi's NV scan imported into last week's project and drawn as a 3D
surface from its matrix window's Plot button, the readout on a cell, turned by a drag, undone and redone, by the arrow keys in one step,
back by a double-click, a mesh and the contour lines on the floor and perspective from its right-click, Z's range typed, the azimuth
in the Format pane, exported as SVG and PDF, F1's article, a reload, 390 px; 7.8b: a profilometer's points from Plot setup's *3D points*
with the height marked Z, the readout on a point, coloured by Z, drop lines undone, Plot setup remembering the Z for a *3D surface*
through the points exported as triangles, the Plot menu's *3D points*, five spectra as a *3D waterfall* named by their columns, at the series variable from the
numbers in their names, filled to the floor, the readout on a trace, a reload); `colours.mjs` the user's reports of 07.12 (four runs plotted
and combined into twelve curves drawn alike, then a colour profile from the Curves button and Figure › Colours, Ctrl+Z, the Format pane,
a reload; the Pan tool and the middle button held through wheel turns, a zoom box and a polygon through one); `scan.mjs` the user's
request of 08.12 (qudi's NV scan with its axes titled from the file, the X–Y lines typed onto an emitter and moved by a click on a
profile, the Reader found near another and climbed to its top, kept and undone, a reload; a depth scan's z; its graph read with the
toolbar's tools; 390 px); `plotsetup.mjs` the user's reports of 10.12 (DESKTOP_SPEC D.11 and D.12: Plot › New plot… with a
column highlighted, empty, two columns of other sheets ticked into a new graph alone, undone; What it plots… sent to a new graph
by *Make a new graph instead*, the graph left as it was; New plot in the dialog; four columns imported, two Ys ticked into the list
and the preview at once, one unticked, a row dragged by its grip and moved by Alt+↑/↓, one taken off by its ×, the last given a
range in its own row, What it plots… showing the same rows). `fft.mjs` Process › FFT's (FIJI_SPEC F.2: the NV scan's power spectrum
from the window's Process menu, numbered in cycles per µm, a period read off it, inverted back to the scan, an oval round its
middle kept (a low pass), the Bandpass filter through its dialog, the scan correlated with itself at no offset, Swap quadrants
undone, a cell typed over followed, a reload; Process › FFT's options, a matrix not a power of two padded; 390 px). `fijimenus.mjs`
Fiji's menus on the matrix window (FIJI_SPEC F.1: the NV scan's window, its five menus and their items in Fiji's order, the tools in
Fiji's order, the magnification in the title, Zoom, Brightness/Contrast, Threshold, a lookup table, Select all and none, the ROI
Manager, Measure, FFT, Save as TIFF and Surface plot through the menus, the Shift keys, the old buttons' commands in Data › Matrix, every
item of the five menus clicked once; the bar one row at 1600, 1440 and 1024 px, nothing past the screen at 390). `binary.mjs` Process ›
Binary's (FIJI_SPEC F.3: the NV scan's Binary commands waiting for a mask, a threshold set by Image › Adjust, Make binary from it,
Watershed, Fill holes, Outline, Skeletonize, Erode, Open, Close, the distance map, ultimate points and Voronoi each the cells ijBinary
gives, Binary Options with Do and a 32-bit output kept in the browser, Median… with its radius, undo, a cell of the scan typed over
followed through the mask to the watershed, a reload; Convert to mask… from Analyze with Black background off; 1024 and 390 px).
`process.mjs` the rest of Process's (FIJI_SPEC F.4a: the NV scan's Process, Noise, Shadows, Math and Filters in Fiji's order, Salt and
pepper waiting on counts, AND… taking the scan as 16-bit and waiting on a noisy copy, Remove outliers… with a refusal, seeded noise the
same twice and its macro, Add noise, Despeckle, NaN background… then Remove NaNs…, Shadows › North, Convolve… refusing an even kernel and
a word, Top hat…, Set…, the Image Calculator's Subtract and Divide, Salt and pepper and AND… on a mask, undo, a cell typed over followed
by the outliers, the noise and the subtraction, a reload; the dialogs at 1024 and 390 px). `transform.mjs` Image › Transform's, Canvas
Size's and Duplicate's (FIJI_SPEC F.4b: the NV scan's Image › Transform, Adjust and Duplicate where Fiji has them, Rotate… 30° bicubic
enlarged to 87 × 87 with an angle refused, Translate… by 2.5 and −1 bilinear, Bin… 4 × 3 by ImageJ's median and the middle value with the
row left over said and a factor refused, Canvas size… larger at the top left with the new cells empty and smaller in the middle, Duplicate…
of a rectangle drawn on the image with a name taken and one a formula cannot read refused, and of the whole scan, Data › Matrix's Bin…,
undo, a cell typed over followed by every result but the duplicates, a reload; the dialogs at 1024 and 390 px). `seltools.mjs` Fiji's
tools' (FIJI_SPEC F.6a: an emitter of the NV scan outlined by the Wand at no tolerance, with one, and by the threshold, drawn round by
hand, both measured by M, a segmented line across it with a corner added and taken out and its profile plotted by K, a freehand line, an
angle, the magnifying glass, Restore selection, the manager's names, a reload; the profile's dialog with a segmented line; the bar at 1440,
1024 and 390 px). `selection.mjs` Edit › Selection's (FIJI_SPEC F.6b: the NV scan, an oval, a rectangle added with Shift and a
circle cut out with Alt, the ring measured; a circle of 1 µm by Specify, a band by its dialog with Cancel, a mask of it and the selection
back; each fit of an area drawn by hand, the dialogs showing what they make as it is typed, points on a rim with one taken out, a line typed
by its properties, line to area and back and profiled, a threshold's cells kept, named and reloaded; the dialogs at 1024 and 390 px).
`sizespots.mjs` spots of a size (FIJI_SPEC F.8a: a real qudi scan that glows, Plugins › Tracking, the size and the pixel time read, a size and a word refused, a height asked for, the rings, the positions plotted, a cell typed over
followed and undone, a reload; the simulated NV scan's emitters where they were put; the dialog and the bar at 1024 and 390 px).
`localthr.mjs` a local threshold (FIJI_SPEC F.8c: the rules as pictures and in red on the image, what is refused, Cancel, the mask counted again from the file, the emitters in its areas, their values from the scan, cells typed over, a reload; a real scan that glows from the Threshold panel's *Local…*; a rule's settings; 1024 and 390 px).
`coloc.mjs` the light two scans share (FIJI_SPEC F.8d: two detectors with half of the light in both, each on a glow; what is refused, Cancel, typed and Costes' levels, the outlines on both scans, the graphs, a cell typed over followed and undone, a reload; two scans that share only a glow; a part of the scan; a sample that moved, laid on by Align scans; 1024 and 390 px).
`linescans.mjs` a line scan taken out and analysed (IMAGE_SPEC I.8, 13: the X–Y lines' row and column, K, undo, the scan changed, the map, a right-click, the objective test's and a drawn line, each fitted; 390 px).
`follow.mjs` the same spots from scan to scan (FIJI_SPEC F.8b: five scans of one place, their times, what is refused, twelve spots each with one number though one goes dark and one wanders off, the drift and the heights plotted, a cell typed over
followed and undone, a reload, a scan deleted; aligned with a scan of another place among them, the stack in Z project; a glowing scan's emitters by their size; the dialogs at 1024 and 390 px).
`unplaced.mjs` a qudi image whose file does not say where the scan was, opened alone and with its data file.
`compare.mjs` two objectives compared (OBJECTIVE_SPEC §9: the NV scan beside a sharper, brighter one of the same place moved, the differences and their intervals, the same emitters one by one, each scan's own NA typed, an emitter left out in
the other window followed, the copy, undo, a reload; another place, a scan whose µm are a quarter off, three scans in one book each with its own objective, a scan alone; depth scans; 1024 and 390 px).
`asymmetry.mjs` the asymmetry along the axis (OBJECTIVE_SPEC §11: a depth scan with 0.6 radians of spherical aberration, five emitters each found once, the averages, the list, the averaged spot against what the scan was made with, one emitter's line, the copies, undo, a
reload; the collar turned the other way compared, a good objective, a scan of the plane; 1024 and 390 px).
`encircled.mjs` all the light in a shape (OBJECTIVE_SPEC §12: an emitter's projections and the radii that hold half and four fifths of its light, a background typed and taken back, dragged off and centred, a rectangle, the scan's corner, the copies, a cell typed over, undo, a reload; a depth scan's
projections; the averaged spot's radii; 1024 and 390 px).
`power.mjs` counts against the laser's power (OBJECTIVE_SPEC §14: nine emitters at six powers, two read from the files' names, one typed in µW and one wrong, an emitter chosen and one left out, a scan off, the copies, undo, a reload; a scan of another place; far from saturated; a curve measured on one emitter in the Fit window; 1024 and 390 px).
`field.mjs` maps across the field (OBJECTIVE_SPEC §13: a wide scan whose spots widen and dim towards the edge, the width, the height and the background with their middle found, an emitter chosen on the map and one left out, the copies, undo, a reload; three small scans on one map; a depth scan's focus bent; 1024 and 390 px).
`emitters.mjs` every emitter's and their averaged spot (OBJECTIVE_SPEC §8 and §10: the NV scan's thirteen in the table with their averages beside the theory, a Gaussian chosen by its χ²/ν, one unticked, chosen by its ring and the
arrows, its lines and back, fewer and more of them, another NA changing nothing measured, the copy and a histogram of it, a changed scan leaving the copy alone, undo, a reload; a depth scan; an empty one; 1024 and 390 px).
`objective.mjs` the objective test's (OBJECTIVE_SPEC: the NV scan, a circle 2 µm across where it is clicked, an emitter's width along x, y and a
turned line beside the theory's, dragged, by the arrows, centred when asked, an empty place, averaged, refusals, NA typed, the lines plotted as a
copy that a changed scan leaves alone, undo, a reload; a rectangle turned by its handle and kept, polygons typed and drawn, the whole scan, the
next scan; a depth scan's width along z; 390 px; the image still under the pointer at 1024 and 1600 px). `analyze.mjs` Fiji's Analyze menu (FIJI_SPEC F.7a: the NV scan's emitters measured by the ticks of
Set measurements, summarized, one column's distribution plotted, labelled, cleared; only inside the threshold and redirected; a rectangle's
profile both ways, the scale set from a line and carried by what reads it, a calibration; the dialogs at 1024 and 390 px). `analyze2.mjs` the Text
tool, Straighten, Tools and Gels (F.7b: texts written, moved, edited, turned and undone, the calibration bar and grid in the picture, a matrix made
again keeping its text; a segmented and a freehand band laid straight; box counting on a mask, a drawn graph read back into X and Y, an oval's
coordinates saved, two images in step; a gel's lanes marked by 1, 2 and 3, plotted and undone in one step; the dialogs at 1024 and 390 px). `edits.mjs` cells cleared, kept alone, filled and inverted, a mask drawn on the FFT as a filter, To selection (FIJI_SPEC F.14; 1024 and 390 px); `batch.mjs` one image's steps done to a folder (FIJI_SPEC F.13: each number the one the same steps give by hand, a damaged file, one in other units, one without a pixel size, steps and images unticked, stacks, saved; 1024 and 390 px); `stacktools.mjs` the rest of Stacks (FIJI_SPEC F.12: five scans looked at from the side by pressing and dragging in the cuts, a cut opened, a place measured in every slice, the stack's numbers, six filters in 3D that follow, substacks, turned round, joined, side by side, averaged in
groups, every slice labelled, in the pictures too; 1024 and 390 px); `stacks.mjs` Image › Stacks' (FIJI_SPEC F.5a: five qudi scans of the NV sample at z 1.5 to 3.5 µm
imported and gathered by Images to stack… into one book, moved; Image › Stacks in ImageJ's order after Color; the slider, the keys > . < , and
Alt, ◀, the animation; Z project…'s Max, Average and the SD of slices 2 to 4 each the kind's, an SD of one slice refused; a cell cleared leaving
the sum's cell empty and said, Leave empty cells out; Plot Z-axis profile of a rectangle plotted against z in µm from the headers, the means
the kind's, the emitter brightest in focus; Properties' slices evenly spaced and the profile following; Add and Delete slice; B&C's All
slices; Stack to images and Undo; a reload; the dialogs at 1024 and 390 px; F.5b: Make montage… from ImageJ's defaults with a border and
labels, every cell the kind's and the border the display's highest, Reslice… along a line drawn and of the whole matrix from the top,
named and placed, a cleared cell followed by both, Images to stack… of a scan and a smaller duplicate scaled to the largest, Undo, a reload).
`ONLY="words"` runs the pages of a flow so named. A read may call `RegExp`, `tplOfGraph`, `projTemplates` and `tplLib` too, and the
helpers click a menu's radio and tick items (`[role^=menuitem]`).
**The document's rules** (`projCheck(p)`: ids unique, sheet names unique, every
error column's owner, every derived column's source, the active column a Y there, graphs' curves and panels there, annotations'
graphs, folders' parents and no circle, every tree entry's folder and item, no two Y columns shown under one name) are checked
after every save on a page served from 127.0.0.1 or with `kurve.check` set (`projCheckOn`, `projCheckAfter`, `S.checkFails`): a
rule broken is a console error, so every drive, fuzzer and the lab day fail on it. A new kind of thing in the document adds its
rules there.

`node tools/ds-test.mjs [path]` (Playwright) checks what each slice of the design system
(`ux/spec/DS_SPEC.md`) changed: the taskbar, the dock's strip, the tooltips, the absent
identifiers, the real superscripts, the fields' widths; run it after touching the frame.
`node tools/review-drive.mjs [path]` (Playwright) checks the user's reports, each as it was made
(29.10: a file into a sheet made with + by the dialog, a drop, several files and a copy from
another project, a named placeholder kept, undo; the X zoom each graph's own until linked from the
⋯ menu; the readers' card dragged onto the worksheet, resized, its least size, kept across the X–Y
lines and a reload, whole in a smaller window, put back by a double-click, inert under a dialog,
junk from storage; 05.11, a day of lab work: a million-row file saved quickly, counted as
1 000 000 and back after a reload, two tabs typing in two columns, the keys after a press on a
graph, an undo in one tab keeping the other's newer column and cell, a tab closed mid-edit reaching
the other tab, a window's corner dragged past the browser's edge, rows sized, kept and reset, error
columns in other languages, a narrow window of its own, the dock's edge dragged to the far left
and back; 19.11, =9 typed into an empty sheet's F(x)= row giving 32 values that follow the sheet,
and a radius from 280 down to 50 with jitter imported as X and drawn with no step back, as recorded
when asked, masked, exported and decimated, an angle past 360° in two runs, a loop kept round, 2θ
and φ as axis names; 12.12, the import's picker starting where the last file was chosen, after a step, an export and a reload,
a cancel, a start no longer there, a refusal falling back to the file box, a folder, the project files' own place); add a
section to it for each report fixed.
`node tools/lab-day.mjs [path] [minutes] [seed]` (Playwright) is a working day of erratic use through
the pointer and keys (typing junk into cells and fields, sizing columns and rows, zooming, every
pointer tool, wandering the menus and right-click menus, dialogs answered at random, windows
dragged, resized, maximised and minimised, the dock, undo bursts, the search, Back and Forward, examples, files
imported, screen sizes, the theme, a sheet's own window, a matrix made, typed into and changed, COVERAGE_SPEC's new dialogs and a curve read off a picture, Analyze › Curve fit…'s, Signal processing's,
Calculus' and Statistics › Multivariate's dialogs with their lists and ticks changed at random and run or left, their tools' steps kept or cancelled, coffee breaks), sampling
memory, page elements, listeners, lag, long tasks and storage every 30 s into a CSV, and at the end reloading and comparing
every project; run it for a long while (40 minutes) after touching windows, storage or rendering. `BIAS=text` makes the
actions whose name holds the text twenty times as likely, to watch a new one closely (`BIAS="import|Explorer"` either). A page
that holds more than 300 000 elements is a failure, said with the largest subtree followed down from the body (`[too many
elements]`).
`node tools/plot-drive.mjs [path]` (Playwright) checks what each slice of `ux/spec/PLOT_SPEC.md`
added (slice 1: a curve on the right axis and undone, ranges by rows and by X for one curve or
every one, labels from a column, an export, junk from storage; slice 2: Plot setup opened on a
selection, the options a column refuses, error bars and labels marked and added, Up, Down,
Remove, Replace with a ticked column, every sheet and the filter, Cancel changing nothing, OK
with a range, an axis, labels and error bars in one undo entry said in the toast and the log, the
row number as X, a data column made X with the other columns kept on theirs, into a graph with
curves, and the tabs at phone width; slice 3: What it plots… in its four menus, opened on a graph
with its axes, labels and no kind, a curve taken off, reordered and given a range in one undo step
said in the log, the active curve taken off, a kind for every curve, no step when nothing changed,
Add with error bars, a figure's panel; slice 4: every curve in one group and how each step looks,
a curve's own colour winning, one type for the group, a group of one dropped, undo, Plot setup's
Group column on a graph and on a new one, junk from storage; slice 5: the four cards drawn with the
data, Bubbles waiting for a size and naming the curve without one, error boxes in the preview, the
graph and an export, labelled points, colour by value, a kind on a graph said in the log; slice 6:
the kind and uses remembered per sheet, the dialog starting from them, Plot like the last time
with no dialog, not on another sheet, the dialog when the size column has gone, error bars undone
not given back, junk from storage; slice 7: the kind a button, the grid's roles per kind, a curve's parts set
from its line and its + menu, the symbol grid from Plot setup, the right-click and the Format pane, a Z error marked,
carried to the column and read by the readout); since, the roadmap's later slices, each in a section of its
own (comments unread and read, for one); run it after touching the graph's drawing or Plot setup.
`node tools/fit-drive.mjs [path]` (Playwright) clicks and types into what each slice of the
curve fit (`ux/spec/FIT_SPEC.md`) from slice 5 on added (Find X/Y: the readouts against the
functions, a redraw while typing, Fill a column… both ways, undo); run it after touching the Fit
window or Results. Slice 6: the fit's columns (values, the check code untouched, a new fit
written, out of date, `resid(B)` typed, `fit(B)*2` refused, the fit removed and undone, a reload). Slice 7: the Weights list, counting weights said everywhere,
a column of 1/σ² equal to the Y error fit with scaled errors, refusals, a column of weights deleted,
the prediction band for each kind; the apparent fit (offered only on a logarithmic axis, the
line through the logarithms, drawn in the data's terms without units, Results' row and note, its
residuals, Find X/Y, a refusal, the axis made linear again). Slice 8: a formula start typed,
measured, refused and measured again by Guess; a constraint read as typed, the follower in the
grid and fitted with its error carried, Results' row, a refusal by the box and by Fit, a model
change clearing them, two decays kept in order, 1 iteration, a reload. Slice 9: the menu, saved
in the browser and the project (one undo step), used again and undone, Analyze › Curve fit…'s list,
deleted and back; following set at once, a mask change refitted with a log line, one undo taking
both back, a refit that cannot be made said in the notes. Slice 10: the editor's refusals (a start,
a derived value), a function saved with its category, formula start, meaning, constraints and
derived values, the Fit window starting with them, the derived value and its error in Results,
the model list's category, the organizer (renamed and filed in place, undone, deleted). Wave 4: 4.6 (the list of 106 in eight
kinds, sixteen Origin names found by the search, Debye's heat capacity picked, guessed and fitted with its units, a gamma
distribution over binned counts with its mean, X past 1 refused in words, units of 1/x²), 4.1 (polynomials solved
directly, far from zero, with limits) and 4.8 (Robust offered and chosen, a bisquare line against robustFit, the outliers'
weights drawn as the residuals' size, Results' section and note, the statistics and the Method; Bootstrap intervals ticked,
worked out in the worker as bootFit gives them, Results' section, Another seed with Stop, undo, a fit of every column robust,
a reload, a refusal, Huber on a decay; a robust peak fit and its bootstrap of the residuals) and 4.7 (the baseline list's
Shirley and Tougaard and the shapes' EMG and Doniach–Šunjić, a Shirley baseline seeded, fitted with two peaks, named in the
Method and kept across a reload, Tougaard's settings in its card with C refused at 0, a global fit refused, both shapes fitted,
your Gaussian as a shape through the editor giving the built-in's numbers, the steps in Data › Transform and the History).
**The bench** (PARITY_SPEC wave 0; `tools/ref/README.md`): `node tools/ref-test.mjs [path]` checks
Kurve's numerics against `tools/ref/fixtures/*.json` (40-digit mpmath for special functions and
tails, SciPy, NumPy and statsmodels for procedures) and NIST's certified data (`tools/ref/nist/`: the
ANOVA, linear, univariate and 27 nonlinear sets, read from NIST's own files), each function's worst error against its target in `tools/ref/targets.json`; one short of its target
names the slice that brings it there (`until`) and must not pass where it stood (`now`).
`tools/ref/make-fixtures.py [--check] [--only name,…]` makes the fixtures again (`--only fx` writes or checks those
files alone, so a newer NumPy does not rewrite the rest) and `tools/ref/diff-fuzz.py [seed]
[n]` (`FUZZDUMP=file` writes every failing case in full) throws random cases at the same functions (`xlsxBytes`: random sheets
written by Kurve, every cell read back by openpyxl and pandas; both need Python 3.13 and the packages in `$PYREF`,
see the README; `tools/ref/run.mjs` is the pure blocks under node, any function by name).
`node tools/loop-test.mjs [path] [--write]` (node) checks the loop's format: every step and setting named and none of the names in `tools/ref/loop-names.json` changed, random steps written and read back, a step run with and without the settings that do not apply, files into groups,
labels holding any value, mistakes of every kind said in words, damaged files, the description; random fits of every model and shape written and read back, bands, graphs of values. `node tools/loop-drive.mjs [path]` (Playwright; `ONLY="words"`) makes 23 kinds of graph, saves each as a loop, runs it on the same files and compares the drawings character by
character, then other files and what each is left out for. Run both after touching the pipeline's settings, a graph's settings, the import or the loop.
`node tools/safe-test.mjs [path]` (Playwright; a minute) gives every setting of a graph, a curve, an axis and an annotation markup, attributes that close early and values of the wrong kind, then every kind of text in a project file, seen in every window, the menus and the report.
Run it after adding a setting, a window or a place that shows something out of the document.
`node tools/desktop/files.mjs`, `windows.mjs`, `outside.mjs` (the real program, Playwright's `_electron`, half a minute to a minute each; `lib.mjs`'s `start`, the system's dialogs answered with `k.answer`, `real: true` leaves them), `ending.mjs [moments] [from] [to]` (a file opened while the last window closes), `shutdown.mjs [rounds]` (Windows ends with a value in a cell of each of three projects), `loop.mjs [program]` (a loop without a window: lines and exit codes),
`many.mjs` (several projects at once, one of 60 graphs and a million cells: memory, time and typing against budgets), `day.mjs [steps] [seed]` (a random user of projects and files, values left half typed among them, every window, file and the cache compared after each step; `V=1` prints them: run some seeds after touching saving, closing, opening or the cache), `files-test.cjs` (reading and writing by itself), `packed.mjs [program]` (as people get it, after `dist.mjs`) and
`look.mjs [folder]` (pictures of it, at a laptop's 125 and 150 % too) test the program; on Windows also `native.mjs [words]` (Windows' own dialogs by the real keys, a shutdown and one called off, files locked, read only, on the network, the clipboard, fonts, the screen's scale, Alt) and `installed.mjs` (the installer page by page, the taskbar's recent list, an update over a running Kurve: it installs and removes Kurve, so it refuses where Kurve is installed; `windows.ps1` the real mouse, keys, windows, dialogs and screen); `node desktop/prepare.mjs` first. As root they start themselves again as nobody, with the sandbox on. Run them after touching storage, `save`, the project file, a picker, or anything that asks `HOST`. The suite does, where the packages are installed; and GitHub on a real Windows after such a push (`.github/workflows/windows.yml`): read its result before calling a change of the program done
(`gh api repos/osama-sab/kurve/actions/runs?per_page=3`, then `…/actions/jobs/<id>/logs`; a failed check is an annotation). Playwright comes with `desktop/`'s own packages.
`node tools/mem-test.mjs [path]` (Playwright; `ONLY="Projects"` runs the sections so named; half a minute) measures what large projects
hold after a garbage collection against budgets (a 3D surface of 4 million cells, twelve 3D graphs, 300 000 points, five projects
stored, forty values typed into a large matrix) and checks what holding less could break: a surface drawn into pixels against the
polygons, the readout, two tabs with a project whose values are not in memory, undo after leaving one, copying from one and a backup,
the check codes of values typed quickly. Run it after touching the 3D drawing, storage, undo or a cache.
`node tools/perf.mjs [path]` measures what a person waits for (boot; a million rows: save, a value
typed, draw, zoomed draw, worksheet, saved to a project file and opened from one; one-way ANOVA of a million
values and Tukey's 45 pairs; rank tests of a million values; 2000 columns:
save, worksheet, History, Statistics) against
budgets of about three times what was measured. `tools/suite.sh [--snap] [path]` runs everything
(the node tests, the bench, the flows' lint and the flows, the drives in parallel, a fuzzer seed, the menu crawl, then the budgets
alone) and prints one line a test; with `--snap` on a copy of the last commit, with `--work` on a copy of the working tree
(what is about to be committed: `--snap` once tested S.3's commit while S.4 was meant), so editing goes on while it runs. A new numeric function gets its fixture, target and
fuzz generator before it is used.
`node tools/ana-drive.mjs [path]` (Playwright) checks analyses (FOUNDATION_SPEC 1.3): every step's row flag, a
result sheet made, read only, worked out again by itself after a value and a step, Original, masked points,
made points said, Only when asked and Recalculate, groups, an input deleted, a reload, junk from storage, Cut
and Delete with undo; and STATS_SPEC 2.1 (the statistics ticked, the interval's level shown with it, a 99 %
interval and type 6 percentiles against their formulas, the method in the report, a blank mode said, rows 3 to 8,
listwise, frequency counts of text and in bins of a width, the graphical summary and its one undo, junk settings,
a reload), and 2.2 (the tests ticked, each against its function, no verdict or sentence, the Q–Q
plot's columns and graph kept on recalculating, Grubbs repeated, Mask with the analysis worked out again and one
undo, Mark, groups' rows, Dixon, a reload), and 2.3 (one sample against tTest1 at a 99 % interval, a stored α read as
its interval, Student's by group with nothing said of the variances, paired in the sheet's order, every spreads test,
proportions and Fisher's test typed, a refusal, a reload), and 2.4 (the dialog's comparisons and Control, F, p, η² and
Welch's F against anova1, Tukey's and Dunnett's p (the worker's), Holm with no interval, the means plot, grouped by a
text column, followed after a value typed, a refusal, a reload), and 2.8 (each rank test through its dialog against
its function: paired, Pratt's zeros and the normal approximation, Dunn's Bonferroni, Friedman's complete rows, a
refusal, a one-row result shown as names and values, a reload), and 2.9 (each coefficient against its function, pairwise
and listwise N, a section a coefficient, the scatter matrix in one undo step, a refusal, a reload), and 2.10 (a
cross-table of text, a table of counts named by a column, McNemar, a negative count refused, a reload), and 2.5 (X
columns offered, the response on the first Y, text a factor that stays one, every number against linModel and
lmContrast, rows left out said, an empty cell's coefficient named, a response of text refused, followed, a reload), and 2.6
(the table, partial η², the means and cells against lmEst, Tukey and Bonferroni, simple effects, the interaction plot and its
undo, the main effects figure, three factors, one refused, a reload), and 2.7 (wide with a group and two within
factors against rmAnova, long with a subject missing a value, the defaults of the subject and within factor, Holm's paired t,
the profile plot, a refusal, a reload, no id twice in any kind's dialog), and 2.11 (the fields shown per test, the power at
sizes and the size for a power against powerAt, Cohen's d, the power curve and its undo, the exact binomial test, a refusal, a
reload), and 2.12 (Groups and Positive offered, each area, SE, interval, Youden's point and the comparison against rocTest
and rocCompare, the curve with the diagonal, a lower score positive, a third group refused, a reload), and FIT2_SPEC 4.2
(Analyze › Curve fit…'s doors, the Weights list, a weighted fit's coefficients, VIFs, condition number, each row's influence and a
row predicted against linModel and lmPredict, the planted outlier's Cook's distance, the partial residual figure and its undo,
best subsets ordered by BIC against bestSubsets, Fit one of them…, 21 columns refused, a reload), and 4.3 (the doors, every
model offered by kind, four models' χ², AICc and weights against fitByDesc and fitCompare, the nested pair's F test, no
verdict, the fit on screen offered first, followed after a value typed, data sets with every parameter and the centre alone
shared, refusals, a reload), and 4.8 (the linear model's bootstrap through its dialog, its errors and intervals on the sheet
as the kind gives them with that seed, the report's section and method, followed, a reload), and 4.4 (Analyze › Curve fit…'s Surface
fit…, X, Y and Z from their roles and one column twice refused, a paraboloid's coefficients, errors and units against surfFit,
the fitted surface as a matrix and its map in one undo step, the residual map, followed, a formula's parameters listed as typed
and a fixed one refused without a value, a turned Gaussian from a matrix, its residuals as a matrix, the matrix deleted, a
reload), and 4.5 (Analyze › Curve fit…'s Implicit fit…, X and Y from their roles and one column for both refused, a circle's and an
ellipse's parameters listed, an ellipse's errors, units, distances, feet and curve against implFit, Plot it over the data
and its undo, followed, a formula asked for, refused without parameters and without starts, fitted, points on a line refused,
a reload); `ONLY=2.11` runs one section.
`node tools/stats-test.mjs [path]` checks the distributions' properties (the tails adding up to
1, each quantile giving back its value, symmetry, rising, the limits, counts' probabilities adding
up to 1 and their tails being their sums, Cauchy's t, closed forms), and the descriptive statistics'
(a shift, a power of two, the order and a change of sign, every quantile type within the values and
rising, one, two and equal values, Tukey's hinges), and the normality and outlier tests' (each one's size at
5 % over 20 000 normal samples, Shapiro–Wilk's p uniform below 0.3, invariance, Grubbs' critical values as
ASTM E178, repeated and masked, refusals), and 2.3's (each test's size under its null, the t and d intervals'
coverage, the exact tests at or below their level, the noncentral t at δ = 0), and 2.4's (F's and Welch's size,
Tukey's and Dunnett's family-wise error at 5 % from their quantiles, Tukey–Kramer, Bonferroni and Scheffé below, the
studentized range of two and Dunnett's one comparison as t), and 2.8's (U's and T+'s exact distributions against
enumeration, each rank test's size, the shift's interval covering, refusals), and 2.9's (Kendall's counts against
enumeration, a shift, a scale and a monotone change, each test's size, Fisher's coverage, partial r as residuals' r), and
2.10's (χ²'s and G's size, Fisher's and McNemar's exact tests at or below 5 %, a table turned round, refusals), and 2.5's
(the F tests' size, the intervals' coverage, a shift, a scale, the rows' order, codings and types agreeing, a contrast, refusals), and 2.6's
(a balanced design's estimated means the plain ones, Tukey's family-wise error, simple effects' size, an empty cell, refusals), and 2.7's
(F's size under sphericity, Greenhouse–Geisser's near 5 % where the uncorrected F is too liberal, two conditions as a paired t,
offsets and order changing nothing, ε within its bounds, refusals), and 2.11's (the exact binomial test's power the sum over
the counts propTest1 rejects, the t tests', the ANOVA's and the F test's power the rate at which Kurve's own tests reject, α at
no effect, rising with the size, the size found the first to reach the power, the noncentral tails at λ = 0, refusals), and 2.12's
(the area as U over n₁n₀, the trapezoids adding up to it, a lower score positive and a rising change, Youden's J, DeLong's
interval's coverage of a binormal area and its test's size, refusals), and reshaping's (stack then unstack gives the columns back, a
sorted copy a sorted permutation, a pivot's totals adding up, a full join the inner and both sides' unmatched, one row a key after
duplicates, refusals), and multiple regression's (leverages adding up to the coefficients, a deleted residual against refitting
without the row, Cook's distance's definition, a VIF as 1/(1 − R²), weights doubled changing nothing, the 95 % prediction
interval's coverage, best subsets against every subset fitted, a column forced in, refusals), and comparing fits' (the nested F
test's size over 2 000 data sets, Akaike's weights adding up to 1, nesting by a fixed parameter, two columns from one model told
apart about 5 % of the time, refusals), and honest intervals' (a robust line not pulled by planted outliers, Huber's efficiency,
its H1 error against its spread, the bootstrap interval's coverage of a known slope, a seed's numbers again, a linear model's
bootstrap, refusals), and surface fits' (each model recovered within four errors, a polynomial's fitted values whatever the
origin of x and y, a coefficient fixed, refusals), and implicit fits' (a circle, an arc, an ellipse and a formula
recovered within four errors, a shift and a turn moving the curve with the points, each distance the radial one or the nearest
of a sampled ellipse, the radius's error against its spread over 300 repeats, refusals); run it, ref-test and a fuzzer seed
after touching the STATS or ANA block.
`node tools/qudi-drive.mjs [path]` (Playwright; `ONLY=Q.1` runs one section) checks qudi's confocal scans and ImageJ's
measurements (`ux/spec/QUDI_SPEC.md`): Q.1, the files of `tools/ref/qudi/` imported by the Import button, four at once, five
dropped, a 1D scan into the dialog, each matrix's positions, values and header fields against `fixtures/qudi.json`, Plot it, the
Dimensions dialog's header fields, undo, a reload, a refusal; Q.2, a qudi scan saved for ImageJ from the matrix window's menu and
Publish, the file matTiff's, the message, and ImageJ's calibration of it (`tools/ref/ij_read.py`) giving the scan's positions, an
uneven X refused; Q.3, Measure from the matrix window and Analyze (the whole matrix, an oval with single precision, a
polygon typed, each value against ijMeasure, the histogram, the region drawn on the map, Plot the histogram, refusals in the
dialog, a changed cell followed, a reload); Q.4, Find maxima and Profile from the ImageJ submenu and Analyze (the
prominence and count, minima, a refusal, each row against ijMaxima, ImageJ's command, the maxima ringed once however often asked,
two spots of a test matrix at their centres with edges left out, a profile along the middle row giving that row's values, against
ijProfile, plotted and drawn on the map, a diagonal, a changed cell followed by both, a reload). Run it after touching the import or
the matrices. Q.5, Spots (the NV scan read from qudi's classic file as the reference has it, the dialog's shot noise, pixel time and
prominence from the header and the scatter, a refusal, each row against spotFit, the 13 emitters within their errors of the truth,
the method, the rings once however often asked, the positions plotted with both errors, elliptical spots and their residuals as a
matrix from the matrix window's menu, a spot typed into the scan found when it is worked out again, a reload); Q.6, Profile's Beyond
ImageJ (the noise and pixel time from the header, a width refused below zero, each column and the fit kProfile's, the NV spot's FWHM,
the method, the samples plotted with their errors and the fit, an edge's 10–90 % width in counts, followed, a reload); Q.8, the shift between a scan
and its back scan (the dialog from the matrix window, a scan against itself refused, each number shiftFit's, the lag found within its
error of 1.5 nm, the moved scan as a matrix and its map, followed, a reload, the second scan deleted); Q.7, Measure's Beyond
ImageJ (the noise and pixel time from the header, a ring refused below zero, each column kMeasure's, a spot's light 61 times its error).
`node tools/img-drive.mjs [path]` (Playwright; `ONLY=I.1` runs one section) checks images worked as ImageJ works them
(`ux/spec/IMAGE_SPEC.md`): I.1, the NV scan's map with square cells in a wide, a tall and a square window, a box zoom, Alt+click
out, a click in about the cell, the keys, never past the scan, a series' heat map unchanged; I.2, the image view (its magnification
through ImageJ's levels by the wheel, the keys and the list, Fit, a pan, a resize keeping the cells square, the readout); I.3, the
lookup tables and Brightness and Contrast against ImageJ's; I.4, the selection tools, handles and keys, the ROI Manager and its
Results, the overlays; I.5, Process (its menu, Smooth at once, Gaussian blur through its dialog in the scan's unit, Median, Log, NaN
background, Subtract background by the ball and the paraboloid, each against ijProcess cell by cell, a result following its source and another made from it, its own settings never
offered its result, empty cells spreading as ImageJ's or left out, Process, undo, a reload); I.6, Threshold and Analyze
Particles; I.7, the scale bar (its default width at the magnification, its white run on the screen and in the PNG as long as its pixels,
growing with the zoom, undo, a vertical one at the upper left), the channels (ImageJ's colours, each cell the colour ijComposite gives, one
left out, the brightest, the readout), the histogram (H, ImageJ's numbers, Log, Plot it) and a reload.
`node tools/img-test.mjs [path]` checks the image analyses' properties (QUDI_SPEC Q.5 to Q.8): a spot's position, FWHM, peak and
background each with an error equal to its spread over 300 Poisson repeats and no bias, the reduced χ² near 1, a lone spot split
in at most 1 %, an elliptical spot fitted round not split, two spots 0.8 FWHM apart found as two and biased when fitted as one, the
axes' origin and units, the NV scan against its truth and its time, refusals; a profile's peak across a diagonal 0.3 µm wide and an
edge in counts, each parameter's pull over 300 repeats, Gaussian noise from the scatter, a width of a pixel ImageJ's samples, refusals,
its time; the shift between two scans: known shifts to half a step, its error over 150 Poisson repeats and 100 with Gaussian noise, the
cross-correlation steadier than the phase correlation with few counts, the second moved onto the first, the kind's units and offsets,
refusals, its time; Edit › Selection by 24 000 random commands in random chains (none throws, every corner a number, what is added, cut,
inverted or banded the right cells). Run it after touching the MAT block's image analyses.
`node tools/sheet-drive.mjs [path]` (Playwright; `ONLY=3.1` runs one section) checks the worksheet as a table
(`ux/spec/SHEET_SPEC.md`, wave 3): 3.1, formulas typed into the F(x)= row (an aggregate, rows of other rows, a running
sum, text compared, `=` as equality, another sheet by a name with its spaces left out, that sheet renamed and a column
inserted there, four refusals in words, the live check, the suggestions of a function and of a sheet's columns, undo),
constants through their dialog (a name refused, added, read, renamed and changed, undone, deleted in use by a second
press and undone, the report's Method, a project file, a reload, junk from storage, two tabs adding one each), and
thirteen formulas of before giving the same values in the new grammar; 3.3, filters (the column menu's Filter, a condition
through the dialog and its count, the funnel and the foot, values ticked and searched on a text column, two columns, two
conditions joined by or with ties kept, undo and redo, a value typed that fails staying in view until Apply again, paste,
fill and rows refused with Clear it, sorting the rows shown, an analysis taking the filter as its rows and keeping them
when the filter changes, following its own conditions when the data change, junk from storage, a reload, a project file);
3.4, conditional formatting (cfEval's kinds, ties, text, empty and a column of one value; a scale and a highlight through
their dialogs and the count, a new rule first, the fill read as drawn and the selection over it, Manage's order, edit and
undo, text highlighted with capitals ignored, a value typed taking its fill, three dialogs in a row leaving no listener
behind, clearing a sheet's rules and undo, junk from storage, a reload); 3.5, reshaping (the menu's ten kinds, each through its
dialog with its result checked, a stack followed after a value typed, a reshape on a filtered sheet taking the filter's rows, Cut
from its data keeping numbers and text, undo, a pivot across a reload); 3.2, two worksheet windows (a sheet opened in a window of its own from its tab's menu, the other window a picture, a press on a
picture's cell bringing it forward with the cell selected and the keys going to it, the tab of a sheet in its own window, a
column dragged onto the other window and undone, the sheet renamed, deleted and undone with its window, a reload, closed by its
×, Window › New worksheet window, the last sheet kept, both windows at 1024 and 390 px); 3.7, Excel (a workbook's sheets listed with their sizes, a
hidden one said, Every sheet and none ticked, one sheet through the dialog named after its Excel sheet with names and units from
its frozen rows, every sheet at once on sheets of their own with one undo step, record entry and log line, the comments row, a
column of one formula said in its comment, a password and a cut file refused in words, a drop keeping every digit and 007 as
text, Publish's workbook read back with its frozen rows, digits, text and dates, an HTML table pasted with its spans filled);
3.6, matrices (New matrix… from Data › Matrix with a formula of x and y, a name a formula cannot read refused, typed into with
a value refused and kept, arrows, Tab, a block cleared, every change a record entry with the SHA-256 of its rows, a block
pasted, Set values… reading another matrix and following it, transposed and undone with a formula of another size said,
flipped, turned, cropped and resampled through their dialogs against the MAT block, Arithmetic… as a computed sheet, a
rename followed by the formulas, From columns… with X and Y from the first row and column, From a picture… in PIL's grey,
plotted with its image and lines and the readout naming the cell, an export, To columns, the Explorer, a delete confirmed
and undone, a project file, a reload, two tabs each making one, junk cleaned).
`node tools/text-drive.mjs [path]` (Playwright) checks text cells (FOUNDATION_SPEC 1.2): typed
among numbers, marked, left out of a curve, Numbers only refusing and Text only keeping 007 and
back, undo, the status bar's count, sorting, find, copy, clear, rows inserted and deleted, the
check code against SHA-256 with text quoted, a reload, a pasted block with a quoted tab, a project
of numbers keeping its check code, text from storage in every broken form, two tabs.
`node tools/file-drive.mjs [path]` (Playwright) checks project files (FOUNDATION_SPEC 1.1): every
example saved and opened again equal, comments and replies with it, the check code compared; a
million rows; the same file twice; an older document version upgraded; eleven kinds of bad file
refused with nothing made (a gzip bomb among them, `PF_MAXIN` lowered); Ctrl+S writing one file
again, a copy, a file that can no longer be written; the menu, a drop, the import picker; a backup
made and two of three restored. Run it after touching storage, `migrate`/`normalize` or the comments.
`node tools/sig-test.mjs [path]` and `node tools/mv-test.mjs [path]` check the properties of waves 5 and 6 that the
references cannot show (`ux/spec/SIGNAL_SPEC.md`, `ux/spec/MULTI_SPEC.md`: a transform and its inverse, Parseval, filters'
responses, the factorisations' identities, PCA, clustering and discriminant analysis invariant to units and the rows' order, leave
one out as refitting, NIPALS and SIMPLS the same for one response, every PLS component the least squares fit, refusals) and their
budgets; `node tools/sig-drive.mjs [path]` and `node tools/mv-drive.mjs [path]` (Playwright; `ONLY=6.5` runs one section) click
every menu item, dialog and control each wave adds, read the result sheets against the pure functions, plot from the reports and
undo, follow a change, reload, and at the end look at every dialog of the wave at 1024 and 390 px (placeholders that fit, nothing
wider than the screen). Run them after touching the SIG or MV block.
`node tools/fit-test.mjs`, `node tools/pipe-test.mjs`, `node tools/parser-test.mjs` and
`node tools/tex-test.mjs` cover the numerics, the processing steps with their checks and the
fingerprint, the parser, and the LaTeX typesetter (nesting, italics, spacing, fractions, roots,
accents, escapes, limits). Each takes an optional path to test a working copy instead of
`kurve.html`. `node tools/contrast-test.mjs [path]` (Playwright) measures the interface's
colours as the browser resolves them, in both themes and both styles, against DESIGN.md's
rules; run it after touching a token or a state's look.
`node tools/odd-test.mjs [path]` (Playwright with Chromium; `ONLY="two tabs"` runs the sections so named) runs every example end to end (the
Raman band fitted and its peaks found without the spike, the decay fitted, the infrared bands
found and fitted, the raw polystyrene's Overview steps applied and its bands found; each report
and CSV written, no page errors), and drives the app in unusual ways that
once hung it, lost data or drew nonsense: 300 turns of the wheel, a nanosecond time axis, equal
and crossed axis limits, two tabs saving (and adding a column each at once; one making a workbook and moving a sheet into it while the other renames a sheet, and undoes it), a project of a
million rows kept and quick to save, a change saved just before a reload, a refused write (Not
saved, said again on opening the project, stored by the next write), a full localStorage (no
IndexedDB), the old single-key store moved into IndexedDB and a corrupt
layout, typographic minus signs, file names in any script, times across midnight, undo while
holding a label, 300 spectra, a long graph name, a straight line through one X, a formula 300
deep, breaks read from storage in every broken form, a second axis that cannot be numbered, a
curved one, a PDF's cross-reference table and size, an EPS's bounding box, characters no
standard font has, broken formats in the store, graphs coming and going (a project with none,
the first deleted like any other, its comments and folder not passing to the next graph, the
analysed curve taken off a graph of two, a graph's last curve, a column shown while the graphs
are closed), a curve fit held to one iteration or started where its
model cannot be evaluated, limits (strict right at the start, every parameter held by equal
ones, crossed ones from storage, ones of the wrong shape), the curve fit's models (a fit stored
as `poly2` before, a model that is gone, every guess on X through 0, X a model cannot take,
a function that does not compile in the list), the confidence level and residuals (a level or a
kind of residual that is junk from storage, a fit from before, every parameter fixed, two
points), 200 000 points (drawn, zoomed, hovered, smoothed and shown in the worksheet within
a time, an export keeping every point), and a sheet of 600 columns (only those about the view
drawn, each cell and letter its own column wherever it is scrolled, End, a name typed while its
column is scrolled away, a range across 300 columns, a column sized out there), and two thousand
files imported at once (a map of them saved quickly, the History drawing the boxes about the view
with the keys going past them and a far box gone to, Statistics' 200 rows and Show them all, a
value typed and undone). Run it after touching storage, the axes, the
parser, undo or the PDF and EPS writer. It serves the file over HTTP (a server of its own, on a
free port) and waits for each page to be ready (a project on the desk), never a fixed time.
`node tools/sheet-fuzz.mjs [path] [seed or a-b] [steps]` drives the worksheet as an erratic
user would (see its header) and checks the data, the drawing, the fingerprint and the store
after every step, and a reload at the end; a few minutes a seed, `V=1` prints every step and
`SLOW=n` runs the page n times slower (Chrome's CPU throttling). Several runs at once change
the path a seed takes (what is in view when it picks a cell), which finds more than one alone.
Run some seeds after touching the worksheet, editing, saving or undo. To look at a PDF or EPS, render it: Ghostscript
(`gs -dSAFER -dBATCH -dNOPAUSE -sDEVICE=png16m -r110 -dGraphicsAlphaBits=4 -dTextAlphaBits=4`,
with `-dEPSCrop` for an EPS) or PyMuPDF; at low resolution without anti-aliasing a small
circle looks like a star. For anything else the UI
has no test file: drive it in a real browser (Playwright with Chromium works headless),
click every control you touched, and watch for page errors. Screenshots at 1440, 1024 and
390 px wide, in both themes, catch most layout mistakes. Windows overlap: bring the one you
are about to click to the front (`focusWin`) or the click lands on whatever lies over it,
and a window that has just opened, closed or moved is still animating for about 220 ms (wait,
or set Preferences › Animations off with `prefSet("anim", false); applyAnim()`). Comments, ties and user functions have no store or network of
their own: `postNodeComment`, `setTie` and `editUserFn` can be driven directly.

## Things that have bitten, and the rules that came out of them

- **NaN and Infinity do not survive `JSON.stringify`**, and every project round-trips through it
  on save. An uncertainty that could not be computed is stored as `null`, never `NaN`, or the
  "± unknown" it should print silently becomes a bare number after a reload.
- **`medianStep` is signed on purpose.** A wavenumber axis runs high to low, so an odd-order
  Savitzky-Golay derivative taken with a positive step comes back with the wrong sign.
- **Thousands grouping never starts with `0`.** `0,051` is a decimal comma, not `51`. The
  US-thousands rule in `toNumber` requires a leading `1-9` for that reason. `12,345` on its own
  is genuinely ambiguous and is read as a point-decimal; the import wizard's decimal override
  and preview plot are the escape hatch.
- **Fix the class, not the reported case.** Both of the above shipped as fixes to one example
  and failed on the next one along.
- **Anything added to the UI must be clicked once before it is called done.** "Reverse X"
  shipped with a checkbox, a renderer and no `onchange`; the derivative sign and the Add-peak
  hint were the same shape of mistake.
- **Patch scripts must report what they applied and what they missed.** One that threw partway
  wrote nothing, and five fixes were believed to be in the file for an hour. And one that missed
  must write nothing: a shared helper wrote whatever it had applied, and a half patch was saved
  over the working copy. The helper refuses to save after a miss; a helper that finds text
  itself converts line endings as `rep` does.
- **The container is not a disk.** A cloud session's container is reclaimed when it idles or
  when a usage limit stops the session: three slices of the design-system work, and every test
  drive kept in the scratchpad, were gone at the next start, and were rebuilt from the
  conversation. Commit and push each slice as soon as its tests pass, and keep the drives that
  matter in the repository (`tools/ds-test.mjs`), not in the scratchpad.
- **A browser's own editing reads its own style.** The formatted editor toggles a superscript
  with `execCommand("superscript")`, and Chrome decides whether the caret is already in one from
  the computed `vertical-align: super`; a global `sup{vertical-align:.5em}` (the design system's)
  made every second press add another superscript. `.ned sup` keeps `super`.
- **A redraw of part of a thing must keep what the whole computed.** `refreshDock()` drew the
  dock's tabs from a fresh `dockGeo()`, which has no z for the dock's edge; the edge fell under
  the docked window and could not be dragged. The z `applyWins` measures is kept (`S.dockEz`).
- **Patch scripts must not eat backslashes, or line endings.** A CSS escape `\25B8` went through
  a tool that read `\25` as an escape and left a control byte plus a literal "b8" beside every
  collapsible heading for several releases. Prefer real characters or SVG over escapes in CSS.
  And a script that reads `kurve.html` in text mode writes it back with LF: convert back to
  CRLF, or the diff claims every line changed and hides what really did. It happened again in wave 5's first slice and went
  unseen for seven commits: `tools/suite.sh` checks it first now (`crlf`).
- **A file read well alone can be read wrong beside its siblings, and a file read wrong alone can be read right beside them.**
  The user's report of 15.12 named no file, and the user's own Andor files imported cleanly; the causes were found only by a
  battery of files as other instruments write them, each read alone and then several together into workbooks. The first fix of
  the batch (the files of one layout read alike) made things worse at once: two-column files with no header from two sources
  shared a "layout", and one's decimal points turned the other's decimal commas into thousands. Siblings are files with the
  same names and the same header's fields, and a decimal mark is only taken from siblings that write the same marks. Test a
  rule that reads files together with files that are not alike.
- **A page's file box opens where the browser last opened one.** Kurve's import box is an `<input type=file>`, and Chrome
  keeps one last folder for every such box of every page; the user found the import opening in the browser's cache folder after
  an analysis and an export. No page can set that folder; the File System Access pickers can (an `id` and a `startIn` handle),
  so the import, the folder, the project files and the pictures each start where that kind of file was last chosen, and only a
  browser without them keeps the browser's own folder. A test that asked for a file chooser never saw this: the drive stubs the
  pickers and checks what each was asked to start in.
- **The preview pane serves a snapshot**, so `location.reload()` re-runs stale code. Navigate to
  the file again after editing.
- **Undo has to cover the panel you are working in, not just the document.** The peak set being
  built lives in `S.pdraft`, outside `UNDO_KEYS`, so Find peaks / Clear / Delete peak were logged
  and not undoable — the History note promises a record the app then could not keep. `snapshot()`
  now carries `pdraft` (and the curve draft) too.
- **A unit built from two others is not a unit when half of it is missing.** An area printed as
  `cm⁻¹` because the Y column had no unit is dimensionally false; `unitFor` returns nothing rather
  than half an answer.
- **"Reset to estimates" means all of it.** It re-seeded only the baseline, so after a shape change
  it handed the fitter back the seed that had just failed. A peak that has run off the end of
  the spectrum is now put back on the largest feature no other peak is describing, not on the
  nearest edge point.
- **The report is the artefact that leaves the building.** Every caveat on screen — excluded
  components, dependency, at-bound, singular covariance, non-convergence, staleness, patterned
  residuals — has to be in it. That is why they all come from `fitWarnings`.
- **Two spectra with no common X do not belong in one row.** Adding a column whose X range does
  not overlap the project's appends rows instead of lining up by row number, so every value
  keeps the X it was measured at, and the import dialog now suggests a new project instead.
  The toast and the log say the same thing, because they used to say opposite things from one
  shared string.
- **Transient UI has to be torn down on a project switch too.** The hover tooltip stayed on
  screen across a switch, showing the previous project's point, value and units. So does any
  field guarded by `document.activeElement` — guard on the project id as well, or a rename in
  progress freezes the name of a project you are no longer looking at.
- **`toFixed` sized from an uncertainty needs a ceiling.** A synthetic curve fitted by its own
  generating function drives the error to ~1e-23, and 24 decimals of floating-point noise makes a
  correct fit look broken. Past 12 decimals `fmtPM` states the error as an exponent instead.
- **The first demo is the product.** Raman example → Find peaks used to take the cosmic-ray
  spike for a peak and end in a wall of red errors; the IR example found noise bumps on a band's
  flank, and seeds three times too wide collapsed a component. Spikes (`minPts`), prominence and
  the one-sided width seed fixed the class. Run each example end to end after touching peak
  finding or seeding.
- **Hiding a grid item moves its siblings.** With the drawer folded, its splitter went
  `display:none` and auto-placement dropped the drawer into the splitter's zero-height row, under
  the status bar. Grid children that can be hidden get an explicit `grid-row`/`grid-column`.
- **A `<details>` created open fires `toggle` later**, after a re-render may already have
  replaced it, and the stale event reopened a group the user had just seen close. Toggle handlers
  check `isConnected` before recording anything.
- **A class name is global, on the body too.** `body.tabs` for the mode and `.tabs{position:absolute}` for the rows laid the whole page out as a
  row of tabs. The mode's class is `tabdesk`, the rows' `tabhost`.
- **What was hidden most of the day had rules nobody met.** New things go into the folder of the tree's selection; while the tree was a drawer the
  rule was rarely on, and in view all day it filed a plot of one sample in another's folder. Showing something always means going through what its
  presence does.
- **What is not drawn is not brought up to date.** A sheet behind a tab kept its model (`S.wsm`) as it was when it was last drawn, and with it the
  whole project of that moment: a copy of a large scan held for nothing, and a selection read off columns of before. A thing that commands read is
  made again with the save, in sight or not. The memory budget found it; no story had.
- **A place that does nothing must not be where people let go.** A tab dropped in the middle of its own pane went nowhere and said nothing. It
  had passed every story, whose drops were aimed at the edge by whoever knew. In its own pane anywhere is the nearest edge now.
- **Keep one fact once.** A pane's tab in sight could have been stored beside the windows' order; it follows from the order, so nothing that
  brings a window forward had to learn of tabs, and the two cannot disagree.
- **One of a thing is a limit nobody chose.** `p.fit` was one fit because the first Kurve had one column. With two samples on a graph the
  first fit vanished when the second was made, in every version since, and no test noticed, as each fitted one column. Ask of every single
  value in the document whose it is; one that belongs to a column is kept by column.
- **What only draws cannot be worked on.** A fit was parameters and a line; every tool reads columns, so no tool saw it. Making its curves
  columns, found by their id and stored while used, gave them every tool at once, where a door in each tool would have missed the next one.
- **A fit belongs to its column.** Drawn over another column it is a curve through data it never
  saw; `shownFit()` keeps it off the graph while Results still lists it, marked out of date.
- **v3 has no `p.x`.** "Attach to point" and a comment's anchor chip still read `P().x[i]` and
  threw on click. Look points up with `pointByRow(i)`.

- **A save hands back a fresh copy of the project.** In this browser the store notifies
  synchronously and `onProjects` replaces `S.proj` with a deep copy, so a step or column object
  held from before `save()` is stale afterwards: a toast that counted a new step's warnings
  through the old object always said there were none. Look things up again by id after saving.
- **Noise on a band's top is not distortion.** Measuring what smoothing took off a band by
  comparing noisy tops counted the noise it removed as damage, and flagged every window.
  Distortion is measured on an ideal band of the same width in points (`idealLoss`). A band
  four points wide is barely sampled: even a 5-point Savitzky–Golay takes 5% off it, and the
  suggestion falls back to higher orders (6 over 9 points keeps 97.7%).
- **arPLS bridges under bands even when soft**, because it weights their points to nothing.
  The band-eating check is for methods that do follow bands (a symmetric ALS, a small rolling
  ball or SNIP window); test it with one of those.
- **Thousands of SVG elements make every layout read slow.** 20 000 circles made each forced
  layout cost about 200 ms, and the Clean up panel reads one. Dense data is one path of dots.
- **A slider has no undo of its own.** Ctrl+Z was swallowed while focus sat on a range input;
  the app's undo now applies unless focus is in a text field.
- **A zoom belongs to the units it was made in.** A wavelength range applied to Raman shifts
  shows nothing; `S.view.xu` records the units and the view is ignored where they differ.
- **A threshold as a percentage of the largest peak cannot see a small peak.** The finder's 5%
  floor hid a band three decades below the main one, however clear of the noise it stood. The
  default is now signal to noise, with percent, absolute height, decades and a log-scale
  search as choices, and every candidate turned down says why.
- **A shoulder has no valley.** Measured against the higher of its two saddles, a
  second-derivative candidate on a band's top had a prominence of zero and was thrown out as a
  one-point spike. Shoulders are measured within their own width.
- **Windows climb.** Every focus raises a window's z-index, and with the desk not a stacking
  context of its own they rose above the menus and dialogs. `.desk` has `isolation:isolate`.
- **`scrollIntoView` scrolls clipped ancestors too.** Bringing a section into view scrolled the
  whole desk, which has no scroll bar, and moved every window. The desk, the windows and their
  bodies are `overflow:clip`; scroll the inner container by hand.
- **Two ids in two places are one id too many.** The Plot details heading and its Title field
  were both `#pdTitle`, and the field could not be reached.
- **A slider's readout is its own.** A text field in the same form row wrote its value into the
  row's first `<output>`; only range inputs update an output.
- **A click that redraws the graph swallows the double click.** The graph redraws on the first
  click (to select a point or an annotation), the element pressed is gone, and the browser
  then fires neither the second click nor `dblclick`: "double-click to see all the data" had
  quietly stopped working. With the pointer captured, `click` and `dblclick` are addressed to
  the graph, not what was pressed. `pointerup` detects double clicks itself (`S.gClick`,
  `S.annoClick`, `S.legClick`), `downEl` remembers what was pressed, and `onGraphDouble`
  does what the old handler did; the `dblclick` listener stays as a fallback, guarded by
  `S.noDbl` so nothing happens twice.
- **A test that awaits a dialog waits forever.** `page.evaluate(()=>editLegendTitle())`
  returns the dialog's promise, which resolves only when the dialog closes; call it without
  returning it. And a toast can lie over the thing a test clicks: hide it first.
- **Old keys come back from storage.** An upgrade that only wrote the new keys left `x` and `y`
  of a v1 project in storage, and the next reload brought them back. `migrate` deletes legacy
  keys every time, and the upgrade writes them as null.

- **A parameter at its limit has no standard error.** A Voigt whose Gaussian width went to zero
  reported a height of 2282 ± 151 553: the curvature at the bound gave the width an error of
  3e7, and the bisection noise in its FWHM, divided by a 1e-10 step, multiplied it. Tables now
  say "at its limit", the delta method leaves such a parameter out, and FWHM errors use a
  smooth approximation.
- **A width going to zero is not always a broken peak.** The "collapsed width" check was written
  for the split pseudo-Voigt, whose halves must each be real; a Voigt at a Gaussian width of
  zero is a Lorentzian, and was flagged unusable until shapes could say they are `convolved`.
- **A dictionary of built-ins needs `hasOwnProperty`.** `EXPR_FN["constructor"]` is `Object`, so a
  formula calling `constructor(x)` compiled. Any lookup keyed by user text uses own properties,
  and objects keyed by parameter names are `Object.create(null)` (a parameter may be called
  `__proto__`).
- **Names of people keep their capitals.** "1 fano (breit–wigner–fano) peak" came from lower-casing
  model names for sentences. `lcFirst` lower-cases only names that are not eponyms, and shapes
  have a `short` name for the middle of a sentence.
- **A thing centred with `left:50%` gets half the screen.** The toast's auto width was computed
  against the half of the viewport to the right of its left edge, so on a phone it wrapped
  into six lines. It is `width:max-content` under its `max-width`.
- **A comment on a step outlives the step, and must say so.** Anchors keep the label the box had
  when the thread began; the live label is used while the step exists.

- **A function declared twice is the last one, silently.** `copyText` existed twice with
  different signatures; the later won, and "Results table" was toasted as a whole sentence for
  several releases. A new `peakTableText` nearly shadowed the fit's. Grep for
  `function name(` before adding one; the duplicate check is
  `grep -oE '^(async )?function [A-Za-z0-9_]+' kurve.html | sort | uniq -d`.
- **A redraw from a save must not take what is being typed.** Every save re-renders the open
  windows, so a table of text fields loses a half-typed value to a colleague's save (or any
  save). The Peaks window keeps the focused field's value and caret across its redraw.
- **A threshold is not a verdict on a peak someone has named.** Raising the finder's threshold
  and lowering it again dropped the labels typed on the peaks in between. A set now remembers
  the labels of peaks a search no longer finds (`mem`) and gives them back.
- **One undo entry per burst means one kind of change.** Merging every peak change within
  2.5 s let "find again" ride on a style change's entry, so one undo took back both, and a
  removal in between. `pkUndo` merges only the same kind of change with nothing else between.
- **A labelled mark and a fit's number compete for the same pixels.** Both sat on the peak's
  top. The fit's number moves inside the peak where a set's label is.
- **An example with one band cannot test a peak finder.** The Raman example is a single Si
  band; drive peak finding with the IR example (four bands, one a shoulder).
- **A menu's anchor must be an element.** The worksheet's cell menu handed `openMenu` a
  plain object with a rectangle, and the outside-click test (`contains`) threw.
  `pointerAnchor(x, y)` places a real (invisible) button there.

- **A delayed save must not outlive a later one.** Typing a value saves 0.7 s later; a fill
  within that time saved at once, and then the delayed save wrote back the raw-data record
  from before the fill, so the fingerprint no longer matched. Any save now carries the
  waiting patch with it, first, and a project switch flushes it.
- **A formula must name columns, not positions.** Letters are positions; stored as letters,
  deleting column C would make `D*2` read what used to be E. A formula stores the id each
  letter meant and is shown with today's letters.
- **Computed is not recorded.** A formula column's values are derived from raw data; hashed
  with it, adding a formula would have said the raw data changed. `rawCols` leaves computed
  columns out, and they cannot be typed over.
- **A sorted view is not a sorted table.** Reordering recorded rows would change what the
  fingerprint hashes and every mask and correction that names a row. Sorting maps sheet rows
  to data rows and shows the data row's number.
- **Adding a label row renumbers the others.** Label rows were -3 … -1 in a dozen places;
  F(x)= made them -4 … -1. They are `WS_LABS` and `WS_TOP` now, and a test that typed into
  "row -3" had to change with them.

- **One name, one meaning.** `integrateBand` returned `err` for the area's uncertainty and, when
  a window was too small, `err` for the reason. Every band then looked failed, its ± blank and
  its reference disabled. The reason is `fail` now; a field that is sometimes a number and
  sometimes a sentence will be read as the wrong one somewhere.
- **Equal numbers are not always a bug.** Two bands showed the same "area" to 17 digits: it
  was the error, and the windows held the same number of points with the same noise. Check
  what is printed before chasing it.
- **Below zero after a background is noise, not news.** The Overview warned about 332 points
  below zero on a spectrum whose background had just been subtracted. It warns past five
  times the noise only, and otherwise says "within the noise".
- **A table must fit the window it opens in.** The band table overflowed its default window
  and hid the reference and delete columns. Secondary columns go by container query, and on a
  phone the editable edges give way to dragging on the graph.

- **A window is not a manual.** Every window explained itself in paragraphs, read once and
  then in the way. Explanations live in the Help window, a setting's in its tooltip; a window
  keeps its labels, its numbers, warnings about this data, and one-line empty states.
- **A container query cannot restyle its own container.** The help's two columns were set on
  the element that was the container, so a narrow window hid the contents and squeezed the
  article into the 216 px column meant for them. The container is the window body.
- **A class name is global.** The help's numbered list was `ol.steps`, which already styled
  the pipeline's step list as flex rows: every sentence broke into columns. New components get
  names of their own (`dsteps`); grep a class before using it.
- **A form stretched across a maximised window is hard to read.** Controls in a `.frow` stop
  at 440 px, and the Fit button at 360 px.

- **A style's light tokens follow the theme's dark ones.** `:root[data-style="graphite"]` and
  `:root:not([data-theme="light"])` have the same specificity, and Graphite comes later, so in
  dark mode its light values win over Bench's dark ones. Graphite's dark blocks therefore set
  again every token its light block sets; tokens it leaves alone (the data colours) keep
  Bench's value for the theme.
- **`none` cannot join a list.** A thumb's hover ring is `var(--th-sh), 0 0 0 5px …`; with
  `--th-sh: none` the whole declaration is invalid and the ring never shows. "No shadow"
  tokens are `0 0 0 0 transparent`.
- **A re-rendered form detaches what you held.** Clicking a step's switch re-renders its form,
  so a test that kept the element handle read a detached node. Look controls up again after
  anything that saves.

- **Every reader of a setting goes through one door.** With one graph, `p.plot` was read in
  sixty places. Several graphs meant sending every one of them through `GP()` and every write
  through `savePlot`; a reader left on `p.plot` would quietly show the first graph's setting
  on another. Grep `\.plot\b` after touching plot settings: only a graph's own `g.plot` and the
  upgrade of an older project (`migrateGraphs`, `projAnnos`) may use it.
- **A picture must not borrow ids.** Every graph drawn by `buildPlot` has a `clipM`; eleven
  pictures on one page share ids, and a clip path resolves to the first. Pictures and the
  combined figure prefix their ids.
- **A click that hides what it pressed is not a click.** Bringing a graph forward on
  pointerdown hides its chip bar, so the chip's click never arrived. What was pressed is
  read in the pointerdown itself.
- **Set the state before the save.** In this browser `save()` redraws synchronously, so the
  graph in front, its zoom and its spectrum are all in place before `save({activeY})`, or
  the redraw paints the new spectrum with the old zoom.
- **Compare before you save.** Plot details decided whether to reset the zoom by comparing
  the new layout with `P().plot` after saving it, which is always equal: the reset never
  happened. Capture the old value first.
- **A check reads the data its result came from.** The runs test and the peak checks
  compared a fit with the analysed spectrum's points; with one fit shown at a time that was
  nearly always the same spectrum. A batch showed seven rows of "residuals run in long
  stretches" that were the first spectrum's points against the others' fits. `fitPts(f)`
  reads the spectrum a fit was made on.
- **A layout belongs to its project.** Twelve tiled graphs in one project left the next
  project's only graph a twelfth of the desk. Graph windows are placed per project.
- **A flag that waits for an event must know the event may have come first.** `pendingOpen`
  kept a new project on the desk until the store listed it; a shared store lists it before
  `create` resolves, so the flag was set after the fact and never cleared, and deleting that
  project left its graphs on screen with the next import going into it. The flag is set only
  if the project is not listed yet, deletions are remembered (`S.gone`), and the desk leaves a
  deleted project at once. Test a store's events in both orders.
- **A window that goes takes what it holds.** The live plot is moved into the window of the
  graph in front; removing that window (the graph merged, deleted, or of the project just
  left) removed the plot, and every later render threw. Windows give the plot back first.
- **Two projects with one name are one project to the eye.** Every batch import was called
  "3 spectra", every graph "Graph 1": after a switch nobody could tell which graphs were
  whose. New projects get names of their own, and the taskbar says whose windows these are.

- **A step too small to change a number never arrives.** Ticks were made by adding the step to
  a value until it passed the axis's end; zoomed far in (the wheel turned a few hundred times)
  or on numbers near 10¹⁷, `v + step === v` and the tab froze for good. Count by index with a
  cap, and keep every drawn range wider than the precision of its own numbers.
- **Precision is relative.** Three significant digits label ticks at 1.7×10¹⁸ one second apart
  as eight copies of "1.7×10¹⁸"; a determinant from raw sums is rounding noise when every X is
  the same (a "slope" of 8 with R² −2) and loses every digit when X is near 10⁹. Size digits from
  the step; fit about the mean.
- **One key for everything is one writer for everything.** Every save wrote the whole store, so
  a second tab's save wiped the first tab's new projects, and a write the browser refused was
  swallowed while the status bar said Saved. One key per project, the storage event, and a
  refused write that says Not saved.
- **A flag set from a timestamp is not unique.** Two projects created in one millisecond got one
  id, and the second replaced the first. Ids carry a random part.
- **What comes back from storage is untrusted.** A saved layout of NaN and 10⁹ made a window
  757 000 000 000 px tall; it is checked (`saneWin`) like any other input.
- **Text from documents is not ASCII.** A column copied from a PDF has −, not -; a French
  spreadsheet writes 1 234,5 with a no-break space. Seven rows of eight were read as text, and a
  project named in Japanese exported as ".csv", a hidden file with no name.
- **Undo while holding something lets go of nothing.** Ctrl+Z during a drag undid the label's
  creation, and letting go wrote it back from the drag's copy. Undo waits for the button.
- **A square table of n spectra is n² cells.** The correlation table of 300 spectra was 90 000
  cells, redrawn on every save: ten seconds a save. Past a dozen it is a column.
- **A clock without a date wraps.** Times of day put 00:10 before 23:50; read in the order the
  spectra came, a reading twelve hours earlier than the last is the next day.

- **A font that is not there looks like no change.** Choosing Calibri or Helvetica on a
  computer without them drew the fallback, so "changing the font of the axis titles did
  nothing". The picker says which fonts are not on this computer (`fontInstalled` measures
  widths; `document.fonts.check` answers yes for any name), and the web fonts load from Google.
- **An SVG drawn as an image sees no fonts but its own.** A PNG export is the figure's SVG
  drawn on a canvas, and an image cannot use the page's fonts: a graph in Inter came out in
  the fallback, and an SVG opened elsewhere has only that computer's fonts. Exports embed the
  web fonts they use (`embedFonts`), only the letters drawn.
- **A margin in pixels cannot fit a font chosen later.** The left margin was 74 px whatever
  the numbers; larger tick numbers or a longer number ran into the axis title. Margins are
  measured from the text in its own font.
- **A picker over a dialog needs its own keys.** The dialog's capture-phase Escape closed
  the whole Format dialog when it was meant for the colour picker, and Tab was pulled back
  into the dialog. The modal handler lets an open picker have both.
- **Deleting a key does not reset it.** `savePlot` merges, so a key deleted from the working
  copy kept its saved value. Resetting writes null.
- **A slow network is still a network.** Fetching fonts one after another timed out and threw
  away what had arrived. Every face is requested at once and what is there at the cutoff is
  used.

- **One flag, one meaning.** `forExport` meant both "export colours" and "a still picture
  with no handles". An inset needed a still picture in the screen's colours, so `buildPlot`
  takes `colEx` for the colours and derives the still flag from it or `opt.inset`.
- **Markup must not eat names.** Spectra are called `sample_01` and `run^2` by their files;
  only braces (`_{…}`, `^{…}`) make scripts, and an unknown `\name` stays as typed.
- **A wrapping toolbar hides its own bug.** The toolbar had been two rows at 1200–1366 and
  1600 px, unnoticed, until one more button made 1440 wrap too. Measuring rows, not looking
  at one width, found it; `fitToolbar` now drops labels in stages while it would wrap.
- **A test must find things again after anything that scrolls.** At phone width, clicking a
  toolbar button scrolled the page, and a drag computed from the graph's earlier position
  landed elsewhere: it looked like the arrow tool was broken.
- **Printed size and screen size are different questions.** A figure 85 mm wide is 321 CSS
  pixels: drawn there with screen fonts its text was huge beside the data. The export sets the
  tick numbers' size in points at the printed size and scales the rest of the figure with it.

- **A global fit's starts must agree with what it shares.** Seeded from each spectrum's own free
  fit, a spectrum without the second band brought a width of 10⁴⁸ and an area to match, and
  the whole fit went with it. Each spectrum is now first fitted with the shared parameters held
  at the template's values.
- **An inverse by n solves is n⁴.** Fine for a peak fit's twelve parameters; a global fit's
  hundreds took seconds. The elimination is done once and replayed per column, which is the
  same arithmetic.
- **A dialog's body outlives the dialog.** A change listener added to `#formBody` kept firing in
  the next dialog (renaming a trend) and threw. Listen on the elements the dialog made.
- **A label's markup is not its text.** Curve parameters are HTML (`<i>&tau;</i>`); stripping
  the tags left `&tau;` in the batch table's headings. `phPlain` decodes what it strips.
- **A test that returns a dialog's promise still waits forever.** `page.evaluate(()=>
  openBatchDialog())` hung a drive for ten minutes: write `()=>{ openBatchDialog(); }`.

- **A window with no way out reads as a wizard.** The Peaks window ended in Fit these peaks,
  Integrate them and Lines, labels and legend, so people thought they had to pick one to
  finish. A window that does a job ends in Done, and the rest is marked optional.
- **An implicit range is an invisible one.** The finder searched whatever the graph was
  zoomed to and said so nowhere, and changing a setting while zoomed changed the range too.
  The range is shown, typed, picked on the graph, shaded, kept with the set, and its own undo
  step.
- **An overlay can hide what it is for.** With the Fit window open after a fit, the draft's
  overlay drew only peak numbers, so label settings could not be seen where they were
  chosen. When the draft is the fit, the fitted labels are drawn.
- **A template literal in static HTML is printed as typed.** The Format dialog's footer showed
  `Formats ${ICON("chev","sm")}`. Static markup cannot call functions; scan it for `${` (strip
  the scripts, then search).
- **A backslash in a template literal is an escape.** A help example `\nu_{1}` would have
  become a newline and "u_{1}"; rich-text examples in `DOCS` double the backslash.

- **A copy made key by key drops the next key.** `plotCfg` rebuilt `ax` from x, y and y2, so
  the second X axis, saved and undone like any setting, was never drawn. It happened again with the ternary graph's corners
  (`ax.ta`, `tb`, `tc`): a title typed was saved and never drawn, until the drive typed one. And a third time with the third and
  fourth Y axes: a saved style applied dropped them, and every axis alike missed them, as `styleFrom`, `setAxisKeys("all")`,
  `allax.` and the quick styles each kept a list of five. There is one list now, `AX_ALL`, which an axis is added to; `plotCfg`
  copies every axis the settings name.
- **The first branch that matches wins.** `pdSet` sent `ax.x.brk.0.1` to its general `ax.`
  branch, which wrote a key called "brk" of value 0.1's parent. A specific path goes before the
  general one.
- **A tolerance for "is a whole number" needs a floor.** `stepOf(14)` asked whether 14/5×10¹⁵
  was a whole number within 10⁻⁹, and it was: zero. Every number came out as round as can be.
  Relative tolerance only, and a quotient of at least one half.
- **A curved axis cannot take a linear axis's numbers.** Wavelength over wavenumbers, stepped
  evenly, crowds at one end and leaves the other bare; picked for roundness alone it reads 35,
  20, 14. Even steps when they fit and cover the axis, else the roundest numbers, each round
  for the interval it falls in.
- **A text field that redraws its form on change takes itself away mid-event.** The redraw
  removed the focused field, its blur fired a second change, and the form was rebuilt inside
  its own rebuild. A field that redraws (`data-redraw`) does it after the event.
- **A row counted by offsetTop counts centred separators as rows.** A check of the toolbar said
  it wrapped at every width; it wrapped at none of them but 900 px. Measure as `fitToolbar`
  does. And text uppercased by CSS is uppercase in `innerText`.
- **A standard font has standard widths.** Text anchored at its middle or end is placed by the
  width of what is drawn; a PDF that names Helvetica without its metrics would set every
  centred title off by the difference. The writer carries the AFM widths of every font it
  names, and Symbol's for what Latin-1 lacks.

- **Counts are counted.** A gamma spectrum's noise is √N: tens of counts where the continuum is
  high, a few where it is not. One noise figure for the whole spectrum (a median, set by the
  quiet channels) made the Overview find 204 "spikes" and the finder call the continuum's
  wiggles peaks. The finder takes √N from the counts as recorded; any check that compares a
  height with "the noise" should ask which noise.
- **A name the user's code may reuse is not ours.** The epilogue read `e` (error bars) after a
  labelling example had used `e` for an energy, and every run failed with "e must be a
  sequence of numbers". A mode that returns no data does not read the data.
- **A constant used while the script loads must come before its user.** An array of examples
  naming a template string declared further down throws on load (the temporal dead zone) and
  takes the whole app with it.
- **file:// is no place to test storage.** Chromium sometimes gives two pages opened from
  file:// storage of their own, or reloads one without a write it just made: odd-test's tab and
  store checks failed about one run in three, on the committed version too, while two tabs over
  HTTP never did (16 of 16). odd-test serves the file over HTTP and waits for each page to have
  a project on the desk, not for a fixed time.
- **A wait that swallows its timeout hides that it never worked.** The first readiness check
  asked for `window.S`, which a top-level `const` never is, and every page waited its full 15 s
  before carrying on as if ready. Check a wait once without its `catch`.
- **"Not open" was two states.** Minimised and never opened looked alike (dashed) in a taskbar
  that listed every window, so nobody could tell what they had left where. Open, minimised and
  closed each look different now, and closed ones leave the taskbar.
- **Grey is not a hierarchy.** Four shades of text (ink, ink-2, muted, faint), faded buttons
  and small grey capitals made state words, headings and window names hard to read, and the
  app look like a template. Two text colours, the secondary one at 7:1 or more; headings in
  sentence case and the text colour; a state shown by shape (raised, flat, a bar), not by
  fading the words.
- **A list of everything is not a list of what is in use.** The Windows button listed every
  window, most never opened, under Open, Minimised and Closed. Lists show what is in use (as
  Excel's Switch Windows does); what is not is reached from its menu, and a list that can grow
  (twenty graphs) groups, folds into "more" or becomes a search.
- **Sticky inside padding floats.** A footer `position:sticky; bottom:0` in a scroller with
  14 px of padding stopped 14 px above the edge, and a table row showed beneath it. Offset it
  by the padding.
- **A string inside a template's expression is a string.** `${MP(…)}` written inside a
  double-quoted string in a `${DL([...])}` was not interpolated: it ended the string and broke
  the whole script. Inside those arrays, concatenate (`"+MP(…)+"`).
- **A model of the sheet goes stale with the project it was made from.** Every save hands back
  a fresh copy of the project; the worksheet's model held the old copy's columns, so a value
  typed while the 0.7 s delayed save landed went into a column nothing read any more: typed at
  an ordinary pace, ten values out of twelve came back blank. Writes go through `wsLive()`, and
  an edit names its column by id. Any object held across a save is a stale one.
- **A scroll put back before the content exists is put back to zero.** `renderWs` emptied the
  body and then restored `scrollTop`, which the browser clamped to the empty table's height:
  every value typed far down the sheet jumped the view to the top. The spacer goes in first.
- **A redraw on the first press swallows the double click, in the worksheet too.** At the top
  of the sheet `wsRows` redrew the rows on every selection (its margin test could never pass
  there), so the second click landed on a new element and the browser sent no dblclick:
  double-click to edit did nothing in the first rows. The margin test knows the ends, and the
  double click is read from the press's own count.
- **Leaving the page is an event.** A value saved 0.7 s after Enter was lost to a reload or a
  closed tab within that time; the page now enters and saves what waits when it is hidden.
- **A refusal that drops what was typed is a lost value.** "1.2.3" and Enter used to close the
  box with a toast; the text is kept in the box now, marked, until it is put right or
  cancelled.
- **Locked by default is not what a spreadsheet user expects.** Recorded values that could not
  be typed over made manual entry and correction a dialog per cell. Editing is the default and
  every edit is recorded; the lock is a choice of the project.
- **A random user finds what a script does not.** `tools/sheet-fuzz.mjs` (seeded clicks, typing at any speed, junk, scrolling and waiting mid-edit, undo, paste, sort, lock,
  resize, minimise) checks after every action that the data, the drawn cells and the
  fingerprint agree, what is stored is what is on screen, and a reload gives the same data. Its
  own mistakes (clicking the cell being typed in, `insertText` that fires no keydown) look like
  bugs: read the trail first. And it serves the page over HTTP: loaded from file://, two runs
  in thirty came back from a reload with an older project, the storage quirk odd-test met.
- **Plotting is the user's decision.** An import made every Y column a spectrum and asked
  how to graph them before anything else; columns meant for arithmetic first (a dark
  current, a reference) went straight onto graphs. Every column now comes into the worksheet
  with the role chosen for it, Plot is a choice that defaults to "Not yet", and graphs close.
- **A project just created is not current yet.** `afterImport` returned at once because `P()`
  was still null after `await createProject`: imports into a new project got no worksheet
  forward and no message. `whenOpen` waits for the store to list it.
- **Opening a window again opens it where it was.** Un-closing a graph in
  `syncGraphWins` put it back at its full size, over the worksheet that had taken its place;
  the plot decided where it goes by whether it was open before the save, not after.
- **A column that drifts upward looks like an axis.** `detectPaired` took a dark current
  rising steadily for the X of an X,Y pair. Pairs are assumed only when every other column
  covers much the same range as the first.
- **A title with a fixed share pushes the buttons out.** `.win-t` did not shrink, and one more
  button (the graph's ×) put the minimise button out of reach with a long name. Titles shrink.
- **A cell kept in view must be let go when another is chosen.** After Enter the sheet keeps
  the new cell in view for 0.6 s (`S.ws.want`); a cell selected within that time was scrolled
  away from, and the edit begun in it closed, so Tab, Tab, Enter failed one run in two in a
  test that typed at once. `wsSelect` forgets it; `wsMove` sets it after.
- **An undone edit is not in the log.** An undo within 0.7 s of typing a value saved the
  snapshot with the waiting edit merged first, and the edit's log line was added after the
  snapshot's log: the log said a value had changed that the undo had put back. A save that
  brings its own `log` drops the waiting line.
- **A step cut back to a limit is not a step.** Box limits were kept by projecting each step
  onto them; with one limit binding, the other parameters crawled along it, and a decay held at
  τ ≥ 2 ran all 400 iterations without settling, short of the true minimum. Found on the first
  screenshot of the new grid, not by a test: the tests had only checked where a bound fit ends.
  A parameter on its limit that the step would push past now sits the step out (an active set),
  and the fit settles where the same fit with it fixed there does. Test a fit's iterations,
  not only its answer.
- **Scrolling is not leaving.** An edit whose cell was scrolled more than 30 rows away was
  entered there and then, so the Esc that followed had nothing to cancel and kept what was
  typed; the random user found it (seed 9). The edit waits while its cell is out of view.
- **An earlier stage drawn behind must be on the same X.** Channels drawn behind energies are
  another graph on one axis: the ghost and the before-and-after chart check X's name and unit,
  not only Y's scale.
- **A double click is one gesture, and the first press can move the page.** A cell cut by the
  view's bottom and right edges is scrolled into view by the first press; the second, at the
  same place on the screen, then lands on the cell's fill-handle corner, and a double click
  meant to edit a value filled 233 cells down the column over recorded values. The second press
  now acts on what the first pressed. Seen as "fails under load", it was geometry: running
  three at once only changed what the random user had in view, and so where it clicked.
- **A constant is not a column.** Wave 3's fuzzer found `k + 1` coming out empty: the rows a formula has
  were the longest of the names it read at the row, and a constant has no length. Rows are decided by
  columns alone; an aggregate of a constant counts the formula's rows. A size taken from "what it
  reads" must ask what each thing read is.
- **A binary search needs a predicate that rises.** The exact binomial test's region for *less* searched
  for the first count where "below zero, or past α" held; −1 made it true at the start too, so for four
  trials the search stopped there and the power was 0 instead of 0.452 (the fuzzer, once its packages
  were installed). Each `bs` predicate is now false up to the boundary and true after it.
- **A text cell is a value.** A fill wrote numbers wherever `data[r]` was null, so under the lock it overwrote a recorded
  text and, unlocked, left the text behind the number; on reload the cleaner dropped it, and what was on screen and what
  came back differed (the worksheet fuzzer, seed 10, once filters changed its path). A formula set on a column of names
  kept its names too (seed 9). Anything that asks whether a cell is empty asks `cellTxt` as well, and a number written
  takes the text away (`dropTxtAt`).
- **Undo puts the view back with the data.** A filter keeps the rows it hid until it is applied again, so that a row being
  typed in does not vanish; undoing the value that made it fail left the row hidden. Undo and redo work the filter out
  afresh.
- **A dialog's body outlives the dialog, again.** The filter's and conditional formatting's dialogs listened on
  `#formBody`, which every later dialog reuses, so their `show` ran in the next dialog and threw. Listen on the dialog's
  own content (`#formBody .fdlg`), which goes with it.
- **A checker that lost its place passes.** `tools/ux/terms.py` read code by hand, and an apostrophe in a comment inside a template's `${…}` turned what
  is text into code and code into text from there on: some 140 texts were never read, and the count stood at 0. A comment that happened to turn it
  back showed one word that had been wrong for weeks. It reads JavaScript as JavaScript does now, every one of 64 585 texts where a real parser
  finds one. A check that can pass by not looking says how much it looked at, and that number is compared once with something else's.
- **A checker that reads code by hand can be thrown by a regex.** `/'/g` inside a template's `${…}` (the quoted sheet name
  in a formula) made `tools/ux/terms.py` lose its place between quotes, and six lines of code further on read as prose. Keep
  quote characters out of regexes inside templates (`split("'").join("''")`).
- **A window restored hands back the keys.** Minimised, the worksheet lost the focus to the
  page; restored from its taskbar button, typing went nowhere. A window brought forward by the
  user takes the keys. And a test that measures a window while it grows out of its taskbar
  button clicks the desk, and one that measures a cell while a wheel's smooth scroll runs (it
  may start a frame or two later, and below 860 px it is the page's) clicks a row 136 rows
  away: wait until what is aimed at has held still, as a person does.

- **A class name is global, again.** The outline of a graph a file is dragged over reused
  `fdrop`, which the History already uses for its 3 px insertion line, absolutely placed and
  deaf to the pointer: the graph window shrank to a line under the drag, and the drop fell
  through to the desk. A test that dispatched the drop at once never saw it, because the class
  was added a frame later. Grep a class before using it, and drop where the user would, after
  the dragover has done its work.
- **A drag's state belongs to the drag.** The tree remembered what was dragged in `S.xdrag`
  and forgot it on `dragend`; when the row dragged was redrawn away, its dragend reached
  nothing, and the next file dropped from the computer onto a folder was taken for a move
  within the tree and swallowed. A drop counts as the tree's only when its `dataTransfer`
  carries the tree's type.
- **A value a scale cannot show goes off the axis, not to NaN.** On a square-root or
  reciprocal axis a negative or zero value has no position; NaN in one coordinate breaks a
  whole path. Such values go off the low or high end (clipped), and the series leaves them out.
- **A date is only a date when its order is known.** 03/01/2024 is March in one country and
  January in another; only year-first dates are read, and in UTC, so a project reads the same
  wherever it is opened.

- **Two panels that touch share an edge.** With X shared the rows touch, and the top panel's
  lowest Y number and the next one's highest were drawn on the same pixels, one half hidden
  under the other's picture. Numbers within half a line of a touching edge give way.
- **A text size chosen by width differs between panels.** `buildPlot` draws smaller text below
  480 px, so a figure whose columns were 2 : 1 had two sizes of text side by side. A figure
  decides once for all its panels.
- **A label at the middle of every line piles up where the lines run together.** Every level
  of a narrow band's contours was written at one height, on top of the others. Labels go
  where they clear those placed before, along the longer stretches, or not at all.
- **A name is taken more often than you think.** The figure's panel menu was first written as
  `panelItems`, already the Window › Panels list; the duplicate-function check caught it
  before it replaced the other. Run it before the first drive.

- **Errors in X are not weights.** The first try at X errors in fits weighted each point by
  σ_y² + (f′σ_x)² (effective variance): the errors came out right and the slope stayed pulled
  flat, because X itself was still taken as exact. A test of the mean over 300 repeats caught
  it; orthogonal distance regression fits each point's X. Test a fit against its bias, not
  only its scatter, and against a closed form where there is one (Deming's line).
- **A first step can move only the hidden unknowns.** From an ordinary fit's result, the
  first orthogonal distance step moves the shifts in X and leaves the parameters where they
  are (the ordinary residuals are orthogonal to the model's gradient), and a convergence test
  on the parameters alone stopped there. Settled means nothing moves.
- **A statistic of 30 points is loose.** A drive expected the Y scatter found beside X errors
  ten times larger to be near its true 0.3; from 30 points it can be anywhere from 0 to 1.5.
  Check what is fixed by construction (the reduced χ² is 1), and test the estimate itself in a
  unit test with enough points.
- **A fit's units are its own spectrum's.** Results, the copied table and the report took the
  units from the analysed spectrum, so a batch row shown for another spectrum, or a fit kept
  while another spectrum was analysed, carried the wrong units. `fitUnits(f)`.
- **A derived spectrum's name is not its values' name.** A histogram's X was named "Histogram
  of Length" (the new spectrum's own name) instead of Length; the input of a derived spectrum
  now carries the source's value name (`yn0`).
- **A loop over the spectra must not rebuild the settings it was handed.** The columns and the
  size legend each asked every spectrum's style once per drawing, and every style asked
  `yTint`, which rebuilt the whole plot configuration: with 300 spectra a save went from about
  3.5 s to 5.6 s, and odd-test's limit caught it. `serStyle` passes its scheme to `yTint`; a
  save is now under 2 s. Pass what you have down rather than fetching it again per item.
- **Rounding up is not rounding.** Bin widths went to the next round number above, so a
  Freedman–Diaconis width of 1.09 became 2 and the histogram lost half its detail. The nearest
  round number, by ratio.

- **A tint is not a state on a poor screen.** The front window's title bar, a toolbar switch
  that was on and the chosen button of a segmented control were tints of 10 to 25 % of the
  accent, and borders were 1.4:1: on a low-contrast laptop the user could not make out what
  was on, chosen or in front. States are filled, edges are 3:1, words 7:1, and
  `tools/contrast-test.mjs` measures it in every theme and style.
- **Two editors for one job read as two jobs.** The axis title's box, the label's box and the
  legend's dialog had different buttons and keys, and the right-click menus around them listed
  different things in different orders: the user took the difference for a bug. One box
  (`inlineBox`), one rich field (`.rfield`), one menu order (`textMenu`).
- **A type for the plot is a type for every spectrum plotted.** `plotCols` gave a chosen plot
  type to the analysed spectrum alone: three columns plotted as symbols drew one as symbols
  and two as lines. It goes to every spectrum it plots.
- **Markup that cannot nest is not markup.** `PER_{log_{10}}` came out with a stray brace, as
  the old rich text read one level of braces. Text is LaTeX now, parsed into a tree; and a
  script's base joins the word before it (`PE` and `R` were two runs, measured apart).
- **A symbol the standard fonts lack must be mapped, or a PDF writes "?".** `\circ` came out
  as ? in the PDF. Every symbol the typesetter can produce is mapped (`VEC_SAME`, `AFM_SYM`)
  and the drive checks the PDF's missing list.
- **An attribute with no value is HTML, not XML.** A marker written `<g data-rt …>` worked on
  screen, and every export of a graph with typeset text failed: the figure's SVG is parsed as
  XML for PDF and EPS and loaded as an image for PNG. Attributes in drawn SVG always have a
  value (`data-rt="1"`); regression's ff4 caught it.
- **A patch that adds a function before deleting the old one finds two.** Inserting the new
  `annoMenuItems` and then looking for the old one by its first line found both, and the
  script stopped (writing nothing, as it must). Delete first, insert after.
- **A third value is not off.** `resid` gained "auto", and every reader that tested
  `resid !== false` read it as on, a drive's check included. A setting that grows a value gets
  one door (`residOn`), and every reader goes through it.
- **A project always has an X column.** `migrate` puts one back at the start when none is
  left, so making the first pasted column a Y only pushed the data one column to the right.
  The empty X column goes after the pasted ones instead.
- **A range that follows the zoom is a range nobody chose.** The fit's range was the graph's
  zoom; looking closer at a band changed the result and marked the fit out of date. The range
  is all the data until set, and shown.
- **One word is still a word.** The glossary counter skipped literals of fewer than two words,
  so `n + " spectra"` passed it 23 times. Fragments joined to a number or a name count now.

- **A test's helper builds today's project.** odd-test's `mkSpec` made its project with
  `blankProject`, which now starts with no graph; three checks failed for want of a graph to
  read ticks from, which looked like broken axes. The helper plots its column, as a user would.
- **A hint that shouts at what is not finished is noise.** The formula bar was red for every
  formula being typed (`max(A, B` is missing a bracket, `sq` is not a column): the only thing
  a user saw while typing was an error. A mistake at the end, or a name a function starts with,
  is said quietly.
- **Motion must not move what the user holds.** `applyWins` runs on every frame of a window
  drag; animating each change would chase the pointer. Only what the user asked for animates:
  not while a button is held, not when the desk is resized, not on the first layout.
- **A window on its way out is still on the desk.** Kept shown while it fades or shrinks into
  the taskbar, a closed window took clicks meant for what was under it; it is inert and deaf
  to the pointer until it is gone, and a window reopened mid-way stops going.
- **An animation on `transform` replaces the element's own.** The toast is centred and a
  dialog is placed by `transform`; an entrance written with `transform` snapped them to the
  wrong place at its end. Entrances use the individual `translate` and `scale` properties.
- **What the code needs kept is not what the user must keep.** The first graph could not be
  deleted, because it was `p.plot`, which also stored every graph's annotations; then it could
  only be emptied and hidden, and its id "main" was reused, so whatever named it (a comment on
  its History box, its Explorer folder) passed to the next first graph unless keyed by a
  generation. A special case grows special cases. Version 5 made it a graph like the others in
  `p.graphs`, with an id of its own, the annotations a list of their own (`p.annos`), and a
  project no graph until something is plotted; nothing names "main" any more but the upgrade.
- **A list that means "everything" is a bug waiting.** The old first graph, without a list of
  its own, showed every column, those on graphs of their own too: two curves meant to be apart
  were drawn together on it, and taking a curve off a graph sent the desk to it (the graph that
  "showed" the curve). Every graph lists its curves; nothing shows a column it was not given.
- **A closed graph is not a target.** With the graph in front closed, showing a column in the
  worksheet added it to that closed graph, beside a curve nobody could see; opened later it held
  two. Closing the graph in front brings an open one forward, and with none open a column
  shown gets a graph of its own.
- **An upgrade can be read twice.** The store may hand the old form back before the upgrade's
  save lands (a save in between emits it); a random id for the migrated first graph would then
  make two. Its id is fixed (`MAIN_WAS`), the upgrade adds nothing already there, and the save
  of the upgrade is made once a project (`S.upg`).
- **One more button can push a switch out of reach.** *1 iteration* made the Fit window's
  footer two rows in the 356 px of the dock, and the sticky footer then covered the
  *Residuals under the graph* switch: a drive's click landed on the footer. *Remove fit* moved
  into the fit's summary; count a footer's buttons against the dock's width.
- **An editor may write an escape as its character.** A patch's old text `Levenberg\u2013`,
  saved through a file writer, became `Levenberg–` and no longer matched the source, which
  writes the escape. The script reported the miss and wrote nothing, as it must; match escapes
  as the source has them.
- **A test project must fit in the store.** A drive's 300 000-point project was refused by
  localStorage (a few megabytes), so `createProject` never opened it and the drive fitted the
  previous project. Make a slow fit from fewer points and a slower model (a user's function).
- **A rule of the same weight written earlier loses.** The model picker's width (`.mpick`) was
  written in the CSS above the font picker's (`.fpick`), which it is built on, and lost to it:
  the list stayed 300 px wide and cut every formula. A component built on another's class
  takes both in its selector (`.fpick.mpick`).
- **A fixed element has no offsetParent.** A drive's test of visibility (`offsetParent !==
  null`) said the picker never opened, and that it had closed when it was open. Ask for the
  element, or its rectangle.
- **A diagnostic worked out on every render costs every render.** `renderFit` redraws Results,
  and Results first worked out the residual analysis for the fit each time it drew: a third
  of a second for a peak fit of 4000 points and eight Voigt peaks, paid on every fit with
  Results closed. It is worked out only while Results is open, a heavy one when asked, and the
  notes time one sweep of the model before deciding to.
- **A class name is global, once more.** The pickers' entrance was first written for `.fp`,
  which is the History's code for a fingerprint: every check code would have faded in. The
  pickers are `.fpick` and `.cpick`; grep a class before styling it.

- **A form that draws itself again on a change takes its own transitions with it.** A switch
  flicked or a segmented choice clicked was replaced, within the same event, by a control
  already in its new state, so its CSS transition never ran and the user saw toggles snap. The
  change is remembered and played on the replacement (`MKEEP`); a redraw that cannot be
  avoided need not look like one.
- **An editor that is not an input must still be the input.** The formatted editor is a
  contenteditable, and every form reads inputs (`data-pd`, `input` and `change` events, Enter
  for OK, `label for`, focus restored by id after a redraw). The input stays, hidden but
  focusable; the editor writes it and announces what an input would, focus sent to the input
  goes to the editor, Tab skips the hidden input, and a redraw mounts the new editor before the
  focus comes back (`richMount` in `renderPlotDetails`, not only the observer, which runs too
  late for that).
- **`{x}` is a group to LaTeX and a placeholder to a label.** The first converter from typed text
  to LaTeX escaped every brace, so a label's `{x}` would have stopped showing the position. What
  the app fills in is kept as typed both ways, and `\{x\}` (braces meant as characters) stays in
  LaTeX rather than becoming the placeholder.
- **A list opened from a value opens on the value.** The value lists opened with their first
  item under the keys, so ↓ and Enter from 18 px picked 10 px. `openMenu(…, {focus:"checked"})`.
- **A field squeezed by its neighbours in a dock shows two characters.** The fit's range fields
  shrank to fit the row in the 356 px dock and read "1(" for 1550; the row wraps instead.

- **Two places for one thing is one too many, again.** Formulas could be typed in a cell or in
  the F(x)= row, and the row appeared only once a formula existed: the user found it
  unintuitive and chose the row, always shown. A cell's `=` still goes there.
- **A command people look for has to be where they look.** Inserting rows lived only in the
  cell menu, under other names, and columns could only be added at the end ("+ Column"): the
  user asked where insert was. It is now where Excel has it: the cell menu, the column menu,
  Edit, the bar and Ctrl+Shift+= / Ctrl+−.
- **A spread is an argument list.** `Math.min(...a)` throws "Maximum call stack size exceeded"
  past about 120 000 values; at 200 000 points the Fit window, the peak finder, the Peaks
  window and the statistics threw. `amin`/`amax` loop; nothing spreads a column.
- **A walk stops where its answer is known.** The spike check counted every point above a
  candidate's half height to compare the count with 3; from each of thousands of noise maxima
  on a band it walked the whole band, and smoothing 200 000 points took four seconds. It counts
  to 3. A model suggestion smoothed with a window summed per point (a running sum now), and the
  peak finder dropped duplicate candidates by comparing each with every earlier one (`filter`
  with `some`: fourteen seconds to open the Peaks window; a set now). And what is asked for
  cheaply should not pay for what is not: `looksLikeSpectrum` read the Overview, which fitted
  its background first; `overviewOf`'s `bg` is now worked out when read.
- **A screen has a thousand columns of pixels.** 200 000 points drawn one by one made a 2.7 MB
  path, redrawn on every turn of the wheel (nine seconds for ten turns). Drawn per pixel column
  (first, lowest, highest, last), the line covers the same pixels; exports still draw every
  point. Compare two drawings by what is inked, not by shade: hundreds of overlapping strokes
  darken an anti-aliased edge that one stroke shades lightly, and a test of shades failed a
  drawing that covered exactly the same pixels.
- **A frame asks again what the last one knew.** Every redraw rebuilt 200 000 residuals by
  object spread, filtered every point for the status bar's count and the fit's points, and
  every pointer move mapped every point through the axes; a hidden Fit window was re-guessed
  after each zoom. Each is kept with what it came from (the points, the fit, the drawing) or
  skipped when nothing shows it.
- **A wait for stillness starts its clock when it starts.** The random user's `visibleCell`
  kept the time of the last movement from its previous call, so straight after a wheel it saw
  the old scroll position as already still, measured a cell, and double-clicked a row 28 rows
  away once the wheel landed: it looked like the worksheet scrolling by itself. The clock is
  reset per wait, and a wheel waits for its scroll. And a click that enters a value still in
  its box over a locked cell opens the correction dialog: what the harness typed next was the
  reason. Read the trail, and the harness, before the app.
- **A drag remembers where it began, and the view can move under it.** The Pan tool worked out each move from the view its
  press began with, so a wheel turned while panning was undone by the next move (the user's report of 07.12); a zoom box kept
  its first corner in pixels while the data under it moved, and a polygon's corners clicked before a zoom moved off their points.
  Whatever a drag or a draft holds in screen pixels is read in the data before the view changes (`heldBefore`) and put back after
  (`heldAfter`), around every zoom by the wheel and the keys; a new kind of drag that keeps a start in pixels goes there too.
- **A label is a promise about where a thing goes.** *Show it on: This graph* put a step on the column, which every graph of it
  draws, so a graph deleted and plotted again from the sheet showed the processing the user believed had stayed on the graph,
  while the sheet showed the values as recorded. Its tooltip said what it did; its label said otherwise, and a label is what is
  read. Where a thing is stored must be what its label names (a step on a graph is now the graph's own copy of the curve).
- **The subject is not the picture.** S.5 let a column be chosen without bringing its graph forward, and the graph in front
  went on drawing "the active column" as its main curve, over its own: a column clicked in another sheet, or a file just
  imported, appeared on a graph that had not got it, and stayed there across a project switch. After the step on a graph became
  the graph's copy (the same day), any click in the sheet chose a column on no graph, so every graph seemed to repeat another
  sample's plot. A thing drawn is drawn from its own list; what is being worked on is a separate question (`asDrawn`).
- **A ninth colour made up is no colour.** Eight hues by the table's order drew twelve curves combined from four graphs as four
  pairs alike. Past a scheme's colours the line style steps (`profOf`); and a command that chooses colours for every curve takes
  off the colours the curves had of their own, or it looks like it does nothing.
- **A name is taken, once more.** `fpMemo`, the fingerprint's cache, nearly became the fit
  points' too: a `let` collides as a function does, and the syntax check caught it.
  `grep -oE '^(const|let) [A-Za-z0-9_]+' kurve.html | sort | uniq -d` finds them.
- **An element put into text is an item of a flex box.** Setting ² as a `<sup>` split "1/σ²" in
  the Fit window's switch label into three flex items, the label's gap between them: "(1/σ 2 )".
  A test of the markup passed; a screenshot of another slice showed it. Text changed in place
  keeps its pieces in one span where its parent lays children out.
- **The same number twice must read the same.** The status bar first wrote a curve's mean to six
  digits beside the Statistics window's five; a test comparing them found it. A number shown in
  two places is written by the same rule.
- **A window not redrawn shows the past.** The Format pane was left out of `renderAll`'s list of
  windows; after an undo it still showed the undone value, and a click on that switch set the
  graph to what it already had, so the burst saved nothing and the undo after it took back the
  step before. A window added to the desk is added to that list.
- **Where a menu is shown must be visible when it is shown.** The Column menu in the graph's bar
  first appeared while the worksheet was in front, and in front the worksheet can cover the graph:
  the button was there and could not be pressed. It follows the last place pressed or typed in.
- **A script waits for the stylesheets before it.** The detached page's own script (the one that
  notices the main window has gone) came after the app's stylesheets, among them Google Fonts';
  offline, or with that request held, the sheet never loaded and the script never ran, so the
  page never said Paused. A test that aborts the font requests found it. The script goes first.
- **A mirror sends events back by place, not by id.** A detached tool window's body is a copy of
  the original's HTML, so every id is there twice in two documents; what was clicked is found
  in the original by its place in the tree, which the copy has the same because it is made from
  it after every change.
- **A preview is a third copy of the settings.** The galleries show a card on the graph while it
  is hovered; written into the Format pane's working copy, a hover would have started a burst and
  saved itself 400 ms later. It is a copy of its own (`S.hoverPv`), read before the working copy
  and never saved, put back on leaving, on Escape and when the pane closes; `withGraph` sets it
  aside as it does the working copy.
- **A word in the glossary and a word on a button are two jobs.** The glossary's "not counted
  as a peak" replaced "turned down" in prose; the design system's heading for the same list is
  *Rejected*. A heading of one word keeps the glossary's phrase in its tooltip and in Help, so
  either finds it.
- **A view's setting must not reach what leaves the building.** Results' parameter table is the
  report's too (`paramTableHtml`); switching the intervals off in Results would have taken them
  out of every report saved after. The report asks for the whole table (`paramTableHtml(f,
  true)`), and the copied table and the CSV never read the switches.
- **A table in the dock is as wide as its widest row.** Results' parameter column kept its name,
  unit and meaning on one line, so in the dock the standard error was off the right edge: a
  screenshot found it, no test did. In a narrow Results the meaning goes under the name, and (05.11)
  t, p, the interval and the dependency go on a line under each parameter (`tr.rmore`), as a peak's
  shape, height, FWHM and share do under its centre and area: the table fits the dock.
- **A search judged by its tests alone finds what the tests ask.** The palette passed its checks
  and still answered *export* with "Save this style…" and *power spectrum* with nothing: twenty
  queries read by eye found four wrong answers. Read a ranking's results, not only its first.
- **A placeholder is not a column.** A new sheet starts with an empty X and Y, as a new project
  does; a file added to it kept them, one between its X and its Y, which the user saw as a
  column made at random. Every way in (the dialog, a drop, several files, a copy from another
  project) adds after what a sheet holds, so each needed the same rule: what holds nothing and
  was given nothing gives way (`blankCol`). A placeholder someone has named is theirs and stays.
- **What changes other windows is chosen, not given.** Linked zoom was on unless switched off,
  so zooming one graph zoomed them all, which looked like a bug to someone who never asked for
  it. A setting that reaches beyond the window it is used in starts off, and is offered where the
  person is (the graph's ⋯ menu), not only in a menu elsewhere.
- **A tool's card belongs to the screen.** The readers' card was a child of the graph and kept
  inside it, so on a small graph it covered the curves it was reading. A floating card is fixed in
  the app, kept whole in the window, moved and resized, and remembers where it was put.
- **A store that cannot hold a file loses it in silence.** A scan of a million rows was larger than
  localStorage's few megabytes: the status bar said Not saved, switching projects said Saved (the
  other project's), and a reload brought back the empty project it had been imported into. Nothing
  asked before leaving. Projects are in IndexedDB; a refused write keeps the project marked, says
  so whenever it is opened, and leaving the page asks first. Import heavy files in tests, not only
  ones that fit.
- **A deep copy per save is a copy of every value.** Every save handed back a JSON copy of the
  whole project: a second for a million rows, on every typed value and every switch. The page's
  copy shares the columns' values (they are replaced, never changed in place) and the store writes
  only the columns whose values are new; a save of that project went from 1 s to 35 ms.
- **A write that first reads is cut off by the page going.** The new store reads the project and
  writes it in one transaction, so two tabs merge; a row height dragged and the page reloaded
  within the delayed save's 0.7 s was lost, since the page went before the read came back.
  Leaving writes what waits in a transaction committed there and then (`flushSync`).
- **What waits to be saved holds a whole list.** A worksheet edit waiting for its delayed save
  held the whole list of columns; another tab's new column arrived meanwhile and was written over
  when the edit was saved: two tabs typing in two columns kept one. Waiting edits and concurrent
  writes are put together column by column (`mergeCols`).
- **A page's copy must be a copy from the start.** Opening a project handed the page the store's
  own object (only later saves handed back copies). The old store never noticed, as it read the
  project from storage at every save; the new one compares a write with what it last read, and
  typing changed that too, so a merge with another tab took this tab's new columns for old ones
  and dropped them, one run in two. `openProject` copies (`cloneProj`), as `onProjects` does.
- **An undo is a snapshot of everything.** Undo put back the columns as they were before this
  window's change, and with them took back what another tab or a colleague had changed since: a
  column they added, a cell they typed. The rule was written down ("your own edits, not other
  people's") and never held with two writers. A step now keeps the columns as its change left
  them, and undoing merges.
- **A press that takes no focus leaves the keys where they were.** A graph's numbers and the title
  bars call `preventDefault` on the press, so the focus stayed in the worksheet, and Delete or
  Ctrl+V pressed while looking at the graph cleared or pasted cells behind it. A press in a window
  gives it the keys unless it focused something itself.
- **A phone layout reaches a window of its own.** The detached window copies the app's stylesheet,
  so below 860 px its graph took the phone layout's 52vh and filled half the window. The detached
  page overrides the rules that size a window's body.
- **Past the edge of the browser a drag selects.** A window's corner dragged beyond the browser's
  window selected every word on the page. Moving and resizing set `user-select:none` on the page.
- **A hash of everything on every key is a second at a million rows.** A typed value waited for
  the SHA-256 of the whole table (its text built, encoded, hashed), then for a million point
  objects made only to count them in the status bar, and for a key of every value made only to
  notice a copy. The check code keeps its definition (`sha256sum` still reproduces it) and is
  worked out in the background past 150 000 cells, settled before an export; the status bar
  counts; a copy is noticed by comparing values, which stops at the first difference; and a few
  values typed over change the series of before instead of building it again. A typed value: 1.5 s
  before, 70 ms now.
- **A store has more than one door.** Column values went into IndexedDB as one block of numbers;
  the load read them back, but `stored()` (the tests' way in) did not, and the random user saw
  columns stored as objects. Every read of the arrays goes through `idbUnpack`.
- **An undo that merges one part puts the others back whole.** Columns were merged with what came
  in from another tab, but graphs, annotations and the rest were put back as the snapshot had them:
  undoing an annotation took back the other tab's newer graph name. Every part of a step now goes
  back beside what came in since.
- **A browser lays out only so tall.** At 22 px a row, a sheet of 1.6 million rows was taller than
  Chrome's 2²⁵ px; the box stopped there and the last 75 000 rows could not be scrolled to. Past
  15 000 000 px the scroll bar stands for the rows in proportion.
- **A width with no limit becomes another layout.** The dock's edge dragged far left made the dock
  wider than the documents could stand beside, so it turned into a drawer over the whole desk,
  whose edge could not be dragged back. A size a person drags stops at the limit of the layout it
  belongs to.
- **The noise the data state comes first.** The Raman example's counts carry error bars about
  1.6 times √N (a camera's read noise and gain); the finder's Automatic noise took √N from the
  counts and called a wiggle at 541.75 cm⁻¹ a second peak. Running every example end to end found
  it, where each part's own test had passed. Error bars on every point are the noise now, before a
  figure the finder works out.
- **A row nobody shows is still made.** Every save made a sparkline for each of a sheet's 600
  columns, with the row of them hidden, and laid out 20 000 cells for the 40 on screen: a second
  a save. What is drawn is what is in view, and what is in a hidden row is made when it is shown.
- **A walk of the list for each item is a square.** `colById`, `yCols().findIndex`, `xColFor` and
  `errColsOf` each walked every column, and each was asked once a column or more: with two thousand
  columns a save took a second and a half, though no single function looked slow. A render now asks
  the columns once (`inRender`); a heat map coloured each pixel by parsing its colour map's hex,
  and made 600 000 points again on every save. Profile with thousands, not tens.
- **A claim of precision is a claim until it is measured.** CLAUDE.md said erf and erfc were
  accurate to double precision for as long as they existed; the first comparison with a reference
  found erf computed as 1 − erfc (seven digits gone at x = 1e-8) and erfc five digits short near
  its switch at 2.5. Write the accuracy down only from a test against an outside reference.
- **A reference is checked too.** The bench first took SciPy's word: its incomplete beta was 7e-3
  off at a = 883 (Kurve's was right to 3e-11, as 40-digit arithmetic showed), it gave 0 for values
  near 1e-290 that Kurve had right, and a quantile asked of it as (1 + level)/2 lost the digits of
  a tail Kurve had kept as 1 − level. Special functions are judged in 40 digits (mpmath); a case
  where Kurve and the reference disagree is settled by a third, not by the reference.
- **A flaky check is a bug until shown otherwise.** odd-test's "a change saved just before a
  reload is kept" failed when the suite ran its drives side by side and passed alone, and was
  taken for the load. Slowed down on purpose (Chrome's CPU throttling) it lost a rename one time in
  four even at full speed: the page's last flush waited behind a write still reading, which then
  took the flush's books for another tab's write and put the old name back. The check now runs
  eight times on a machine slowed six times. Make the conditions a failure needs, and count.
- **A version announced before it is kept is the version before.** Wave 0's fix made the last
  flush keep its books (the version written) only once its transaction completed, and the message
  to the other tabs still read the books: it named the version they already had, so they read
  nothing, and what a closed tab was typing never reached the tab left open. At full speed a later
  message hid it; the suite's drives side by side showed it, and slowed six times it was lost eight
  times in eight. A message says what was written, not what is known yet.
- **An algorithm can hang on its input's last digit.** With the old log-gamma replaced, t's p value
  at 10⁷ degrees of freedom was still 3e-10 off. The prefactor was right; the continued fraction,
  near x = 1 with a = 5e6, depends on x a million times over, and x = ν/(ν + t²) as a double is
  5e-17 off. Didonato and Morris's expansion works from ln x = ln(1 − y), which is exact there:
  1e-15. Before tuning a formula, ask which input it is sensitive to and whether that input is
  known that well.
- **A test that waits for a new project must know when none is made.** An example opened on an
  empty desk goes into the project there, so a drive that waited for one more project in the list
  waited fifteen seconds and failed, though the example was open. Wait for what the action changes
  (the active column), not for what it sometimes changes.
- **Random cases find what a grid misses.** The fixed grid of 568 cases showed the incomplete beta
  at 3e-10; a thousand random ones found 4e-10, and t's quantile at a million degrees of freedom
  10⁻⁸ off. Fixtures pin the behaviour; the fuzzer looks for where it breaks.
- **A count beside a list counts the list.** The Explorer's file row said 4 columns and listed 3
  (it counted the X and error columns it did not show), and the user found the same kind of
  mismatch "across the app". A count shown next to a list is worked out from what the list
  shows, or left out; and one place lists one thing (the sheets, not the files' columns again).
- **Red that says nothing is noise.** A parameter's row turned red past a dependency of 0.99,
  and the user asked what it was. A colour means a state and says it in words where it is
  shown (a note naming the parameter), or it is not used.
- **The mean's rounding is in every difference from it.** 2.2 took it out of the deviations; 2.3's t tests
  still subtracted the double mean from μ₀, and with values near 10⁶ (a spread of 0.1) t moved at 3e-9. The
  fuzzer found it within a minute; the fixtures, near 10, had not. `msd` gives the rounding (`e`) for whoever
  subtracts.
- **A comment swallows the line it is put on.** A patch put `// a column plotted stays a curve` in the middle
  of a line of `anaWrite`, and the `const text=…` after it became comment: every analysis threw "text is not
  defined". The syntax check passes it. Comments inside code lines are `/* … */`, and every drive runs.
- **Copy the algorithm, then measure it.** SciPy's Kolmogorov distribution switches to Pelz and Good's
  expansion past 140 values for speed; ported faithfully it was 5e-6 off at 500 values, which only a 40-digit
  Durbin matrix showed (SciPy agreed with the port to 1e-15). The reference one copies is a reference for
  the copy, not for the truth.
- **A correction can be the error.** The mean was Neumaier's sum over n "corrected" by the mean deviation
  from it, the textbook second pass. Where the values cancel (a mean of 5e-6 from values near ±1) each
  deviation is rounded at the values' scale, and the correction added 2.5e-14 to a mean the sum alone had to
  2e-16. The fuzzer against exact rationals found it; the fixtures, offset sets that the second pass is for,
  had not. And a median of two middle values is rounded: distances measured from it put a MAD 2 % off near
  10¹³. Measure a numerical habit against exact arithmetic on the data that would defeat it.
- **A cut keeps its end marker.** The patch helper's `cut(start, end, new)` replaces up to `end`, not including it;
  passing `end` again as `new` doubled two comment lines, one of them glued to code. A syntax check passes it; grep
  what a cut leaves (`*/\/\*`, a line twice).
- **A reference can be the thing that is wrong, again.** SciPy's studentized range was 7e-6 off on a p of 3e-8 and
  drifted past ν = 10⁴; four disagreements, settled in 40 digits, were all SciPy's. A reference too slow to run is no
  reference: nested adaptive quadrature in mpmath took seven minutes a value; fixed Gauss–Legendre at two orders
  takes thirty seconds and checks itself.
- **A one-sided tail is a tail, in the reference too.** The correlation reference formed a lower tail as 1 − (1 − p)
  at 40 digits and gave 0 for a p of 1e-49; the fuzzer blamed Kurve, which was right. And a fuzzer that never asks
  for |r| near 1 never sees 1 − r² lose its digits: generators reach the ends of what a function takes.
- **A refinement that converges can converge to the wrong answer.** The linear model's covariance was refined on XᵀX,
  which settles at κ(X)²·ε a step: for a polynomial of degree 10 its corrections fell to 1e-14 and stopped, the
  standard errors 2e-13 off. Each correction was exact; the iteration could not see its own error. The augmented system
  [I X; Xᵀ 0] converges at κ·ε; which one is used is decided from the conditioning, not from how small the steps look.
- **JSON writes a large double as an integer that is not the double.** `JSON.stringify(3.391541843989872e19)` is
  "33915418439898720000", which Python reads as an exact integer 1792 away: an error of 5e-17 that was not there. Write
  numbers for an exact comparison with `toExponential(17)`.
- **A recurrence drifts, and a filter can raise the drift.** Kurve's FFT made its twiddle factors by multiplying by one step's
  rotation again and again: a few parts in 10¹⁶ a stage, invisible in a low-pass filter, but the self-deconvolution raises
  high frequencies ten thousand times, and the fuzzer found it 1.2e-12 from `numpy.fft`. Each factor is worked out directly now
  (7.5e-15). Judge a numerical shortcut by what is done with its result.
- **A test of the blocks alone cannot see the page's names.** A baseline's label was first `baseName`, which the import
  already had for a file's name: fit-test and pipe-test, which load the pure blocks only, passed, and the page did not load at
  all. Run the duplicate checks (functions, then `const` and `let`) before the first drive, as the rule says.
- **A name is taken, once more.** The linear model was first written as `lmFit`, which is the Levenberg–Marquardt fitter;
  the later declaration would have replaced it everywhere. It is `linModel`.
- **A pure block calls only what is in the blocks.** The analyses formatted a factor's levels with `fmt`, which lived outside
  them: the page found it, the worker and `run.mjs` did not, so a linear model with numbers as factors, large enough for the
  worker, threw. No test ran a kind on the blocks alone with numbers as factors. `fmt` moved into the ANA block, and
  stats-test runs kinds that format levels on the blocks alone.
- **An identity is not a method.** Type II and III sums of squares by Wald's identity, b_Tᵀ V_TT⁻¹ b_T, are exactly the fit
  lost without a term, and lost five digits where a factor's columns nearly made another column (an X near 1910 with no
  intercept): the fuzzer's seed 3 found 6e-11 where the target is 1e-14. Inverting the block and summing a form that cancels
  is what loses them; a refit's residuals in double-double do not. The form is kept where its condition and cancellation say
  it is safe (a refit of every term made a model of pairs six times slower), and refitted otherwise.
- **A fixed point can be slow as well as right.** The robust fit's reweighting stopped at 200 rounds on a case the fuzzer
  found, 5e-9 from statsmodels: near a kink of the median (the middle residual changing places) each round closed only 9 % of
  the gap, and it needed 245. The limit is 1000 rounds, and a fit that reaches it says it did not settle. A limit on rounds is
  set from the slowest case measured, not from the typical one.
- **A disagreement is replayed before it is explained.** The random check crashed on a case where Kurve said there is no curve; a likely story (heights flat at every power) was true of other cases and not of this one. The same draw run again showed emitters far past saturation given up; measured on the app's own path a first repair cured one of three; the rounds looked at one by one showed the cause (a spot flat on top found as two, its second half taken off as a neighbour's light).
- **Two programs that agree may share a habit.** Kurve and its reference both read a spot over the cells of its core, and for two emitters in three a cell on the edge went in and out for ever. Both stopped at round 60, in the same phase, and agreed to 1e-4. A new random generator moved the dice, one case differed, and replaying it round by round
  showed the loop, a sign in the reference and, in the next seed, a size kept for good after one failed fit. An iteration says whether it settled, and a check counts the rounds.
- **A list of tests written by hand forgets.** Three sections of img-test were written, passed when run by name, and were never in the list the suite runs: a week of green that had not looked. What is to be run is read from what there is, and a check that swallows its own waiting (`.catch(() => [null])`) is the same hole: it was in a story written the same day.
- **A flaky test can be a slow program.** One check of 59 failed in the suite: the pictures were not in the folder after a second and a half. Called timing and waited for longer, it would have passed. Repeated 18 times under load it failed 17 times, and the times written down showed a full second before each PNG: a browser encodes a canvas when it is idle, or after a second. Fifty slices on a busy computer would have taken a minute in silence. Four are made at a time now, in loops too.
- **A limit raised is tried at the limit, and through a reload.** Images of 4096 × 4096 were let in, opened, drawn and read right, and no browser stores a value that large: *Not saved*, and gone with the page. The check that found it was an old one that expected the old limit. What the largest thing allowed has to go through (kept, read again, saved as a file, undone) is gone through with the largest thing.
- **A preview is not the file.** The picture in the dialog was right and the files lacked the drawings and the axes: the ticks were read again after the dialog had closed, when nothing in it counts as shown. One reading of the settings serves both; a test of saving opens what was saved.
- **Ask it for what is not there.** Laying scans on each other passed every simulation of scans that belong together. A scan of another place among them was joined in 9 of 120: at some shift two bright spots always meet, and the
  correlation of two mostly empty pictures is then high. A method that finds the best match needs a test where there is none.
- **A failure can move.** Told the emitters' size, the search found them on a glow at once, and the fits then spread over the glow, 3 µm wide. The slice had been planned as a change of the search. See where the result fails, not where the first step did.
- **A reader tested on files one writes oneself reads one's own files.** qudi's files were written for the tests from qudi's source as it is now; the first files of somebody else had a header no version in qudi's history writes, and none was read. And a cause is looked up before it is written down: they were called an older qudi's for an hour.
- **A method tested on made scans is tested on what was thought of.** Every emitter's finder was right on hundreds of simulated scans, all of them dark between the spots; the first real scan glowed. A real file is tried before a method is called done, and the simulations then take what it showed.
- **Two implementations agreeing is not a reference.** The fixture's "Gander, Golub and Strebel's ellipse" had two of its eight
  points transposed; Kurve, SciPy's least squares and its ODR all agreed on the ellipse through the wrong points, and only the
  paper's printed values (2.6996, 3.8160, 6.5187, 3.0319, 0.3596 rad) showed it. A published example is checked against what is
  published. And a reference is checked too: SciPy's parametric fit left a point on the far side of a thin ellipse and stopped
  short, and its ODR ran off to its iteration limit on those eight points even from the optimum.
- **A root near −1 and a root near 0 want different variables.** An ellipse's distance by Eberly's root s lost four digits for a
  point near the long axis inside a thin ellipse (s near −1, s + 1 cancelling); worked in w = s + 1 instead it lost them near the
  curve (s near 0). It is worked in s, and again in w when the root is below −½, and the distance taken as |s| times a vector
  that has no difference of nearly equal numbers. 40-digit references at the hard places found both; a sampled curve did not.
- **An empty sheet has no rows, so a formula of no column had none.** `=9` in a new sheet showed
  nothing and said "0 values": the rows of a formula that reads no column were the sheet's, and only
  values make rows. Text cells did not count either. Ask what a size taken from "the sheet" is when
  the sheet is empty, and when it holds only text.
- **A line through the rows' order is a statement about the rows.** A radius read from 280 down to
  50 stepped back where its positions jittered, and the line zigzagged on the steep parts; a loop
  must keep its order, a jittered axis must not, and an angle past 360° must not be joined back
  across the graph. Tell them apart by how far each point is from where its X puts it, not by
  whether X is sorted.
- **`\b` after a non-ASCII letter never matches.** `2θ` and `φ` were in the list of axis names for
  as long as it existed and never matched: to JavaScript's `\b` a Greek letter is not a word
  character. Unicode names end in a look-ahead for `\p{L}` with the `u` flag.
- **A variable taken out is grepped for.** Removing the Explorer's files took `fids` out of
  `autoImport`, and three `return {fids}` further down threw on every dropped file; the syntax
  check passes a reference to a name that does not exist. `review-drive`'s drop caught it. After
  deleting a declaration, grep its name.
- **A reference's quadrature nodes are numbers too.** The control charts' d₃ was first worked out at 24 digits with Gauss–Legendre
  nodes and weights from NumPy, in doubles: the inner integral of a density came out some 1e-16 above 1, and 1 − F(w) integrated
  against 2w out to 16 made the reference 1e-14 high, the same in both orders, which therefore agreed. Kurve was blamed before the closed form
  for n = 3 (E[R²] = 2 + 3√3/π) showed Kurve right to the last digit there and the reference wrong (corrected, it showed Kurve's
  E[R²] − d₂² up to 9e-15 off for other n, by cancellation, and d₃ is now from the density: 4e-16). Nodes
  at the reference's precision, and a closed form checked inside the reference script itself. The same day SciPy's t.isf(0.005, 6)
  was found 7e-15 off (Kurve's 3e-16), and a Q–Q band's top 1.5e-13 off in Kurve (1 − p near 1 taken from p): every quantile a
  reference or Kurve needs near 1 is taken from the upper tail, and Student's t in a reference at 30 digits.
- **An angle of many turns is a number of many digits.** A polar graph took cos and sin of θ as given; at three turns, or with the
  zero turned by the pan, the angle's last bit is three times coarser and a place moved by 3e-12 px, and a narrow sector's frame,
  from its ends' angles, by 5e-15 of its radius (the fuzzer). θ less its whole turns, and the screen angle less its, are taken by
  `%`, which is exact, before any trigonometry. Reduce an angle where it is exact to, not after it has been rounded.
- **1 − r is not computed as 1 − r.** The fuzzer's suite seed found hierarchical clustering's heights 3e-12 off SciPy's, and 50
  digits found both off: rows on an offset of 1000 lose the mean's rounding in every deviation, and 1 − d/(‖a‖‖b‖) cancels near
  r = 1. With the mean's rounding taken out and 1 − r as half the squared distance between the unit rows, Kurve is within 1e-14;
  the fuzzer now settles such a disagreement in 50 digits, since SciPy is the one 3e-12 off.
- **A quantity worked out one way and used another way drifts apart.** SIMPLS took its score as X̃r, the deflated X times the
  weight, and the model predicts by X₀r: equal in exact arithmetic, apart by each deflation's rounding, multiplied by 1/‖t‖ where
  a later component was small. The fixtures, scaled tables, passed at 9e-14; the fuzzer's unscaled ones were 8e-8 off a 40-digit
  answer while NIPALS kept 1e-14. A vector is computed by the operator that will use it (t = X₀r, kept orthogonal with r
  following), and an algorithm is judged on the tables that defeat it, not on the ones it was written against.

- **A rule written at call sites is a habit, not a rule.** "What is made goes into the active folder" was fifteen calls to `xNew`;
  the sixteenth command (the worksheet's +) had none, and one call filed the wrong thing (the sheet an import added to, which then
  moved). "A fresh project" was decided four times, each too narrowly. A policy is written once, where everything passes (the
  save), and a bug in one copy is fixed by removing the copies (QUALITY_SPEC §3.5).
- **A test that calls the code skips the path the person takes.** 2 910 `evaluate` calls against 1 328 clicks: `openTool(op)`
  with the column wanted can never find that the menu takes another. Every 27.11 report was between a person's action and the
  function. Flow tests drive the interface and only read state (QUALITY_SPEC §3.1).
- **A test project is blank; a person's is lived in.** Folders made before files, a dozen files whose columns all have one name,
  ten graphs: none of the drives started there, and four of the seven reports need it (QUALITY_SPEC §3.2).
- **Names of different kinds can be one name.** Two columns called *run_3* were told apart by where they are, one by its workbook, another by its sheet; each rule was right, and a sheet named *Book 1* made them one again. What is told apart by several rules is compared at the end, whatever rule gave it. The document's check said so the moment the random
  user typed it; no story had.
- **Two notions of "what I am working on" disagree.** The worksheet's selection and the active column were different things, and
  a command took the one the person could not see. What is selected is what is worked on.
- **A test against itself passes.** Profile's fitted widths were judged against the same fit of the noise-free scan; both were blurred alike
  by ImageJ's reading of a line, and a bias of 11 % (33 % at worst) stood behind a perfect pull. A measurement is judged against the truth it was
  made from, noise-free first: that takes one line and shows any bias at once.
- **A readout that appears must have its room.** The line of numbers over an image was empty with the pointer off it and wrapped to a second
  row with the pointer on it, so the image moved down under every click in a narrow window. Room is given by the layout, not by the words.
- **A free fit finds something in noise.** Three errors high was passed by one noisy cell on 45 % of empty lines; as wide as a cell at least,
  under 1 %. Try a rule for "something is there" on places where nothing is.
- **A name shown must name one thing.** "Intensity" three times in a list is no choice at all.
- **A picture keeps what it was made from unless told not to.** A 3D graph kept a polygon of 200 bytes for each of 4 million cells
  after drawing them, and a save drew them all again. What is kept after a drawing is what the next question needs: the cell under each
  pixel, not the cells. And a redraw first asks whether anything it draws has changed.
- **Fewer cells is not the same picture.** Drawing every fourth cell of a scan would have been the easy saving, and would have lost an
  emitter one cell wide. All cells are looked at; only what is hidden or under a pixel is left out.
- **What is in memory and what is stored are two sizes.** The page's start read every project whole, because the list of projects was
  the projects. A list needs names and counts; the values are read when a project is opened. Anything that reads another project's
  values must say so (`warmProj`), and what cannot run without them fails loudly rather than writing a stub.
- **A model that is not the theory's is not compared with the theory.** The objective test put a Gaussian's FWHM beside the diffraction limit's, and a perfect objective beat it by a tenth. Before two numbers stand side by side,
  make the case where they must agree and see that they do: the theory's own spot, without noise, through the fit.
- **Ending a worker ends what waits in it.** Stopping one job in the compute worker terminated it, and any job queued behind was never answered: with one job at a time nobody saw it; the second scan's fit hung for good. The jobs
  that wait are sent to the next worker. A shared thing that one user can end needs to know its other users.
- **A comment at the end of a line that a later edit joins swallows code, twice more.** 25.12: the emitter finder's limit (`if(seeds.length>EMIT_MAX)`) had been behind a `//` since the day it was written, and the same slip broke a patch the same
  morning. Inside a line that goes on, `/* … */` only; `grep -nE '//[^"`]*(return|if\\()' kurve.html` finds candidates.
- **What is expected must not steer what is measured.** The search for emitters took its smoothing from the theory's width, so another NA typed moved the widths. A story that typed it and compared the table before and after
  found it.
- **A count is not a limit on memory.** Forty undo steps are nothing for text and 1.3 GB for a large matrix. A list that keeps values is
  held to their size.
- **A tab in front hides the one behind.** Two panels that stood under each other became two tabs of the dock, and keeping a shape, which opens
  the selections, took away the panel being worked in. What opens of itself goes behind; only what was asked for comes to the front.
- **A hand-over nobody takes is a loss.** A second start of the program gave its file to the first and ended, which is right while the first is there and silence when it was just ending (one moment in 22 on Linux). Whoever hands something over waits to hear that it was taken.
- **A flag set by a question outlives the answer.** Windows asks every program before it shuts down, and another one may say no. Kurve took the question for the end and never asked about unsaved work again. What is only asked changes nothing; what is told does.
- **After the answer there is no time.** With three projects open, the value typed last was gone after one shutdown in twenty: the windows share a store, and the last of their writes was cut off. The first cure waited for the writes after Windows' second message, and passed 99 of 99 imitated shutdowns here; on GitHub's Windows it lost **every** value, as a program is ended the moment it has answered (Electron's source says so). What has to be done is done before the answer. And an imitation has to have the manners of what it imitates: the test here kills Kurve at once now.
- **A copy takes the rules of what it copies.** The save kept from before was a copy of a read-only file, so it was read only, and every later save failed on replacing it. And it was replaced before the new save had worked, so a save that failed took the good copy with it: first the new thing, then the old one's place.
- **Refreshing what one knows forgets what one should ask.** Renaming a project read the file's size and time again, and with them somebody else's change became one's own, to be written over unasked. Over a hundred written checks had passed it; a random user of projects and files found it within an hour of being written.
- **A file is one thing at a time.** Renamed while its save was still being written, a project came back under its old name, and the window with it; saved while it was being renamed, there were two files. A save, a renaming and a
  going back each wait for the one before (`hostTurn`). A random user found it on a slow Windows in a run whose next ones were green: a failure that later runs do not repeat is looked up all the same. And the first test of it
  passed on the faulty page, as a question stood open behind it: a test of a fault is run on the faulty version first.
- **What a window said of itself is a moment old.** The program opens a file in a window that says it is empty; a value typed since, or still in its cell, was in the project it replaced. Whoever gives way looks at itself first, and what is typed is entered before anything asks what there is.
- **Look at what was killed.** On Windows a start after a crash ended at once, and a lock still held was the likely story; I wrote it into the documents before I had seen it. A trace showed the crash had never happened: Playwright starts a program there through a command line, and the test had killed that (`k.crash()` ends the program itself).
- **Looking marked the project as changed.** In the browser every save is the same; in the program a save means *ask when closing*. A menu opened chose its column, a tab closed was written down, and each was a change. Found by the first picture of the program, not by 83 checks, all of which changed something first. A test of "nothing happened" is a test too.
- **A time is not a content.** A file was "changed by somebody else" when its time differed; network drives round times and sync programs touch files. Before a person is told something alarming, compare the thing itself. Found by reading the code as a stranger, with every test passing.
- **A tool that writes a path writes it without quotes.** The installer's double-click command was unsafe for everybody with a space in their name. What a packaging tool registers is read back once, from the system it was registered in.
- **Bash reads a script as it runs it.** `tools/suite.sh` was edited while a run of it was under way, and the run read the new
  lines from the old offsets and ended in a syntax error, its summary lost. Run the suite on a snapshot (`--snap`) when its
  files may change meanwhile, or leave them alone until it ends.
- **"The same" is compared to the last character, not looked at.** A loop's figures looked right in the first pictures. Compared as drawings with the ones made by hand they differed in a dash, a name that depended on another file being there, a title. Where two ways must give one result, make both and compare them whole.
- **What was done to the data changes its noise.** The correlation of two scans is right once their shot noise is taken out, and every simulation said so. The first story that went the way a person goes, Align scans first, gave 1.08, more than can be: a scan read between
  its cells has less noise, and the moved scan no longer said how long a cell had counted. A result made from data carries what is known of its noise. (The same story found the dialog offering a scan's own original to compare it with.)
- **Ask whose hands will use it.** Drawings were first built as Fiji has them, from a plan that compared Kurve with Fiji line by line, and every check passed. The user had Word and Paint in mind, as nearly everyone who draws. Before a tool people know from elsewhere is planned, write down
  what their hands do there, in a table, and keep to it.
- **One cause found is not every cause.** An image that jumped from slice to slice had its margins made equal, and jumped on for scans of another shape. The report had said *images of different sizes*; the first test had used images of one size. Test with what the report names.
- **What is hidden must have no effect.** A histogram's first bin, typed under one rule, was still used under another whose form did not show it. Running every step with and without the settings that do not apply found it; the form shows it now.
- **A file from someone else is not a document of one's own.** Every setting of a graph had been written into the drawing as it stood in the file for a year, because they all came from Kurve's own menus. People send each other project files. What comes out of a file is tried with what an enemy would put there.
- **A page with another purpose shares the browser.** The loop's page is the same program; left alone it would have written which project was open last, the windows' places and the dock's width over the desk's. It says once, at the top, what it may write.
- **A drop target can lie under the window dragged from.** A workbook's tab dragged onto another workbook's window fell on the
  first window, which covered the second; the drop is offered on the taskbar button too, and a test aims, as a person does, at
  what is visible.

## Roadmap

Done, the user's choice of 26.10: the app brought up to the Kurve design system (a claude.ai
Design System artifact made from this repository and reviewed on 25 October). The differences,
the decisions and ten slices are `ux/spec/DS_SPEC.md`. Slice 1 done: the frame as the system
has it (the taskbar flat with a raised key in front, the project's field first and Tile and
Cascade in a tray; the dock a strip of icon tabs the docked window hangs from, Help, Undock and
Hide on it; the project name a field; windows rounded to 12 px; fields as wide as their
content), tooltips that name, no internal identifiers, Unicode scripts set as real ones in the
page, the graph and the report. Slice 2 done: the menus in the order of the work (File, Edit,
Data, Plot, Analyze, Figure, Publish, Window, Help): the Graph menu's tools into Plot › View,
Figure › Annotate and Axes, and Analyze › Fit; Statistics and Spectroscopy submenus of Analyze;
the background step Data › Baseline › Subtract baseline…, beside Linear detrend…; File ›
Export and Edit's copies Publish. Slice 3 done: Find a command (Ctrl+K, Help › Find a command…),
every command of the menu bar by its name, its menu or a word people use for it, grouped by
menu with where it lives, Enter running it, the commands used last when nothing is typed. Slice 4
done: what is selected has its menu in the graph's bar (a curve, the fit's curve, an axis, a band
or shaded range, an annotation, the legend, a column selected in the worksheet), the same as its
right-click menu, the thing outlined on the graph. Slice 5 done: the Format pane, the Format
dialog docked as a tool window, live (no OK; a burst of changes one undo step), Selected at its
top, turning to what is selected on the graph. Slice 6 done: the status bar answers questions
(cells selected: their range, N, mean, SD, minimum and maximum; a curve: the same; a band or a
shaded range: area, peak, FWHM, span), each number as the Statistics or Integrate window writes
it, the Statistics window listing the cells selected. Slice 7 done: the Fit window and Results as
designed: the range a readout of its points, the suggestion one word, *In the results* switches
chosen before the fit (confidence intervals, analysis of variance, the correlation and
covariance matrices, residual analysis, a peak fit's every parameter), footers of buttons only;
Results with Value and Standard error in columns of their own, derived quantities under a group
row, the statistics beside the table, the sections chosen open; notes one line, the number first,
with their fixes as buttons (Fit again, Mask, Show residuals, Limits…), in Results, the Peaks
window, the History and the Fit window. Slice 8 done: dialogs and windows as designed: the
import dialog's detected settings tinted with a Detected key, Put it in as New sheet, Add to
Sheet 1 or New project (replacing the project is File › Replace the data…, behind a
confirmation), the rows a readout, a footer of buttons; the figure export's pixels and tick size
in read-only fields, each format's use its tooltip, Cancel and Export alone; Preferences grouped
as the system's, with a System theme and Done alone; a tool window's Input (the data the step
reads); the Peaks window in one- or two-word labels (Search, Settings, Find, Add peak, Rejected,
Identify; Done, Fit…, Integrate, Labels… on one row); and the empty desk's headline, Import data,
over an empty worksheet. Slice 9 done: galleries drawn with the data: Plot setup's kinds as cards
of the columns ticked (hovering one shows it in the sketch), the colour schemes as cards of the
graph's own curves and the saved styles as the graph drawn in each, both shown on the graph while
hovered or focused and applied by a click. Slice 10 done: two displays: a graph or a tool window
that reads more than it is typed into (Results, Statistics, Help, Overview, Discussion) moved into
a browser window of its own (its title bar's button, Window › Move to new window, Ctrl+Shift+D,
Window › Open on display), kept up to date by the main window, which keeps the project: a graph
drawn there and zoomed, panned and read there; a tool window's body mirrored, its clicks and
changes acting on the original; Live or Paused, Reconnect, Return to desk, a display list; the
taskbar's dashed button with the display's tag; Return all to desk; Preferences › Displays. The
design system's ten slices are done.

Then: the curve fit as complete as Origin's fitting dialogs (`ux/spec/FIT_SPEC.md`, the
roadmap's first item). Slice 1 done: Fit control in the Fit window (the method named, the
iterations at most, the tolerance), stored with each fit and said by Results, the report and
the CSV; *1 iteration*, one step from the starting values, which it replaces; the iterations
listed as they go (reduced χ², λ, the parameters), steps taken one at a time following Fit's
own path; a long fit run in slices with *Stop*; the curve at its starting values drawn dashed
while the Fit window is open; fits of every column run with the template's control. Slice 2
done: one parameter grid, each parameter with its unit and meaning, its start and Fix, limits
for every model (lowest and highest, each "or equal" or strict, over a function's own, none
typed as none), the fitted value with its 95% interval and dependency, and the digits it is
shown with; one view at a time in the dock, every column in a wider window; equal limits hold
a parameter, crossed ones are refused in words; the limits are kept with the fit, stated by
Results, the report and the CSV, and used by fits of every column, together or not. Slice 3
done: 25 models in six kinds (a polynomial of order 1 to 9; one, two and three decays, growth,
a rise to a plateau; Boltzmann, logistic, dose–response, Hill, Gompertz, Michaelis–Menten;
Gaussian, Lorentzian, Voigt, pseudo-Voigt, Pearson VII, log-normal and extreme-value peaks;
power law, logarithm, Arrhenius; sine and damped sine), each parameter with its meaning and
unit, a guess from the data, derived values with errors; picked from a list by kind with a
sketch and the formula of each, searched by name, purpose, parameter or Origin's name; X a
model cannot take refused in words. Slice 4 done: a confidence level for every fit (90, 95, 99,
99.9% or any), for its intervals, its bands and its outlier limit; the analysis of variance; the
correlation and covariance of the parameters; residuals regular, standardised, studentised and
studentised deleted, under the graph and in six views in Results; outliers past a Bonferroni
limit, ringed, listed and masked in one step; all of it in the report, the copied table and the
CSV. Slice 5 done (after the design system's ten slices): Find X/Y in Results, answered as it is
typed: the curve's Y at an X with its error and interval (the confidence band's there), every X
in the fit's range where it takes a Y with each one's error, a touch without a crossing said, a
value never reached with what the curve takes there; and a column of the sheet read either way
into new columns beside it, recorded as a fill is. Slice 6 done: the fit in the worksheet, the
fitted values and residuals beside the column fitted as computed columns (`fit(B)`, `resid(B)`,
formulas that can be typed too), out of the original data, written again by each new fit and
marked out of date with it. Slice 7, its first half: how points count, a *Weights* list (none,
the Y error, counting statistics 1/y, a column's values), absolute weights taken as they are and
relative ones scaled by √(reduced χ²), a point that cannot be weighted refused in words, the kind
said in Results, the report and the CSV; and the apparent fit, as the points look on the
graph's logarithmic axes (a straight line on Log Y an exponential, on log–log a power law), drawn
in the data's terms and analysed in the axes'. Slice 8 done: starting values as formulas of the
data in range (`max(y) - min(y)`, `xat`, `fwhm`), shown as typed and measured again by Guess and
each fit; constraints, one a line: a parameter that follows a formula of the others (its error
carried, as a tie's), and an inequality that keeps two in order at every iteration
(reparametrised as a difference that cannot go below 0); refused in words where they mean
nothing; kept with the fit and stated by Results, the report and the CSV. Slice 9 done: fit
settings saved by name in the project or the browser, as saved styles are (the model, the starts
or their formulas, limits, constraints, weights, control, the range), used from the Model heading
or Analyze › Fit; and a fit that follows its data, made again whenever its column's processing,
data or mask change, with a log line and no undo step of its own. Slice 10 done: the function
editor grown (a category, each parameter's meaning, starts as formulas of the data, constraints
the Fit window starts with, derived values with their errors) and an organizer for your functions
(by category, renamed and filed in place, edited, deleted, copied between the project and the
browser). The curve fit's ten slices are done.

Then Plot setup as Origin's (`ux/spec/PLOT_SPEC.md`, the roadmap's next item). Slice 1 done: what
each curve of a graph uses, kept on the graph and not the data: a range of rows or of X it draws
(the axes fitted to it), the right Y axis for any overlaid curve but the active one, labels from a
column beside each point; on the curve's right-click (Range…, Right axis, Labels from), in every
export, undone with the graph, dropped when it no longer reads. Slice 2 done: Plot setup rebuilt,
in three parts beside the graph drawn as it will be: the kind (cards drawn with the curves); the
columns of a sheet or every sheet, each with what it is (X, Y, Y or X error, labels, colour,
size), started from the worksheet's roles and marked several at a time; the curves on the graph,
a list of their own (Add, Replace, Remove, Up, Down), each with its X (any X of its sheet, or the
row number), range and axis. OK is one undo step, and what it changes of the columns is said.
Slice 3 done: the same dialog on a graph (*What it plots…*, Origin's Layer Contents): its curves to
add, replace, take off, reorder, re-range or move between axes, each keeping how it is drawn until a
kind is chosen; a figure's panel the same. Slice 4 done: groups, as Origin's: curves that share their
plot type and step their colour, symbol or line style together (all three, or one with the others
alike) from the first curve's, each curve's own style still winning; from the curve's right-click
and Plot setup's Group column; the legend lists every curve. Slice 5 done: the kinds that need
another column beside each curve, as cards of their own (bubbles, colour by value, labelled points,
error boxes), Plot waiting with a note until each curve has it; error boxes also a way to draw any
curve's error bars. Slice 6 done: Plot setup remembers, per sheet in this browser, the kind it last
plotted and each column's use, starts from them, and *Plot like the last time* plots a selection
that way at once; what it remembers never changes a column. Plot setup's six slices are done. Slice 7 done (12.11, the user's request): the kind a button opening the gallery; the
columns a grid of the roles the kind takes (X, Y, Y error, X error, Labels; a map's X, Y, Z and Z error); each curve one
line of what it uses, every part a menu; the symbols seen and chosen from a grid (19 of them, here, on a curve's
right-click and in the Format pane); a Z error kept with its column and read by the map's readout.

Then, from the user's reports of 29.10: a file added to a new sheet no longer leaves the sheet's
empty columns between its own (the dialog, a drop, several files and a copy from another project
alike); the X zoom is each graph's own until linked (in a graph's ⋯ menu or Window › Graphs); the
Reader's and X–Y lines' card goes anywhere on the screen, resized by its corner, its place and size
kept, a double-click on its head putting it back by the graph. `tools/review-drive.mjs` checks
each report as it was made.

Then, 05.11, the user's request to use Kurve as a lab technician would, typically and not: typing
by hand, sizing columns and rows, very heavy files, many projects and tabs, many windows, a long
day. Found and fixed: projects are kept in IndexedDB (a file of a million rows had been lost on a
reload, silently), every save no longer copies every value (a second a save at a million rows; now
35 ms), two tabs typing in two columns of one project keep both, an undo takes back this
window's change and keeps what another tab changed since, leaving the page writes what
waits and asks first when the browser refused it, the status bar says Not saved for that project
whenever it is opened; a press in a window gives it the keys; moving a window selects nothing;
rows are sized by the line under a row number; a narrow window of its own is laid out as itself;
error columns in German, French, Italian and Spanish; counts of thousands grouped; the dock's edge
stops where the documents keep their room. Measured and
fine: a 40-minute day of 1 300 erratic actions with memory, page elements and listeners flat, and
three tabs on one set of projects. `tools/lab-day.mjs` is that day.

Then, 11.11, the user's review: **information hygiene** as a principle (`ux/UX_SPEC.md` §3.8,
DESIGN.md principle 7: a working window shows what was asked for and what judges it, the rest in
the report, the History and tooltips), applied to Results (three columns; t, p, the interval and
the dependency as switches, off; no packed second lines; no red rows; no time of the fit; settings
listed only when not the usual ones, `statsBrief`). The Explorer lists sheets, not files (a file
row said 4 and listed 3). The graph's Original / Processed / Both went (a graph shows the
processed data; the History's boxes show a stage). Curves hidden, shown alone and all shown again
from the graph's *Curves* button, a curve's right-click and its legend entry. A step goes on this
graph or on a new graph (a new column made from this one, the original untouched). Data ›
Calibrate (X on reference peaks with a parabola now, energy, scale X, Y by a reference's
response); subtracting another column at a scale fitted so it cancels, with an offset, over a
range, shifted in X, from a data column. A dropped file no longer throws (`fids`).

Then, 05.11 to 06.11, the rest of the roadmap, items 3 to 10 (each in the list below with its date):
counting spectra (analysers' files, counted windows with their activities, the detector's curves,
nuclides by their lines, region edges dragged); plots (a distribution over a histogram, grouped and
notched boxes, stacked columns with names along X, shared axes per row or column, a map from
scattered X, Y, Z); figures (the graph's fonts in a PDF, a break with its own scale each side,
polygons and curved arrows); getting around (the undo list, the History zoomed and wrapped, the keys
on annotations and peak handles, shape handles); many spectra (a parameter following the series,
trend graphs as graphs, header fields in the worksheet, global fits in a worker); more files
(JCAMP-DX, SPC, OPUS, Princeton SPE); under the hood (every example run end to end, the worksheet's
columns drawn about the view, thousands of columns); working together (new comments, mentions,
proposed settings applied in one click).

Then, before slice 5, the user's issues from before 19.10: the Graph menu and the toolbar's
graph group only while a graph is on the desk; reading values with a Reader (a point pinned on a
click, stepped along and between curves, found by a typed X or Y, in a card on the graph) and
X–Y lines (dragged across the graph: every curve's Y at one X, where each crosses one Y, either
line alone); the fit's bands and peak shading switched in the Fit window (*On the graph*) and the
Graph menu; sizes typed or picked from a list instead of slid, opacity alone a slider; each kind
of text folded under a line saying how it looks; text typed formatted, as in a word processor
(raised and lowered characters, about 240 symbols searched by name, no preview), or in LaTeX,
stored as LaTeX either way; switches and segmented choices that keep their transition through
the redraw they cause; boxes put in their rows (the edge-by-edge choices, Add, a link, the fit's
range in the dock).

Then, also before slice 5, the user's review of the worksheet, Plot setup and large data. The
F(x)= row is always shown (the user chose it over formulas that appear only in cells; `=` in a
cell still goes there). Rows and columns are inserted and deleted where Excel has it: the cell
menu's Insert and Delete, the column menu, Edit, the bar's Insert, Ctrl+Shift+= and Ctrl+−, as
many as are selected. Plot setup was compared with Origin's (its three panels, the Range dialog,
Layer Contents) and the plan is `ux/spec/PLOT_SPEC.md`, the roadmap's second item. Graphs of
50 000 points and more are drawn as the screen can show them (per pixel column; exports keep
every point), and what each frame asked again is kept: at 200 000 points a draw is about 40 ms
(170), ten turns of the wheel 1.3 s (9.3), smoothing 0.3 s (4.6), the Peaks window
1.3 s (14), a pointer move with the Reader under 1 ms; nothing spreads a column into arguments any more (it threw past 120 000 values).
The random user's two failures were its own: a stillness clock left running, and a correction's
reason typed as a value.

Between slices 1 and 2, from the user's bug reports: graphs as one list (document version 5).
A project has no graph until something is plotted, so a project can be worksheet calculations
alone; the first graph is a graph like the others, deleted from the project like any other,
with an id of its own; annotations are a list of their own (`p.annos`); there is no fixed graph
window. Older projects move over on opening: the first graph keeps what it showed but for the
columns that have graphs of their own (it used to draw every column, so two curves meant to be
apart were drawn together on it), its labels, its place in a figure and the Explorer, and the
comments on its History box. Taking the analysed curve off a graph of two keeps that graph in
front (it used to jump to whichever graph "showed" the curve, which looked like the graph had
been lost); a graph's last curve cannot be taken off (Delete the graph is offered); closing the
graph in front brings an open one forward, and a column shown while the graphs are closed gets
a graph of its own instead of joining a closed one. The worksheet's "not plotted" means on no
graph, not "not on the graph in front".

Then, from the user's question "why not several worksheets?": sheets, as a workbook has. Tabs under
the grid (click, double-click to rename, right-click to move or delete, + for a new one), Data ›
Sheets, a row per sheet in the Project Explorer; each sheet its own letters, rows, X columns,
formulas, sort and hidden rows; columns moved to another sheet with their error bars, keeping
the X they are plotted against; a file imported, dropped or copied in beside data on a sheet of
its own, named after it. Graphs show columns from any sheet. The worksheet's two views are
called the Original and Processed views now, as "sheet" names a tab.

Done in this round: the user's review after the UX rework's slice 5. The worksheet hides and shows
columns and rows, as Excel's Hide and Unhide (a marked strip, a marked row number, a double click
to show them, from the menus and Data › Hide and show), kept with the project and a view only.
A formula gets suggestions as it is typed (the columns by letter and name, x and i, every
function with its arguments and what it does, the constants; an argument hint inside a call),
in the F(x)= row, the formula bar and a fit function, and an unfinished formula is no longer an
error in red. Windows, menus, dialogs, toasts and the worksheet's cursor move briefly and
smoothly, as a desktop's and Excel's do, and not at all with Preferences › Animations off or
the system's reduced motion. Original and Processed appear only once there is processing. A
Preferences dialog (a gear in the title bar, File and Edit › Preferences…, Ctrl+,) has a
switch to keep no history at all, only errors. A new project, and an import, show the worksheet
alone: nothing is plotted until the user plots it. Python was removed (old projects keep their
Python steps' stored results). Afterwards, from a question: the first graph can be deleted like
any other (it was the one graph that could not be), and, since the next first graph reuses its
id, what named the old one (its History box's comments, its Explorer folder) does not pass to
the new one.

Round before: the user's review of the interface. Columns move by dragging their letters,
or from their menu (Left, Right, To the start, To the end), each spectrum keeping its X; values
align left, centre or right; the value box above the grid is a formula bar, and F(x)= opens on
one click; the selection is a strong fill with a dark edge and filled headers; Fill moved from
the bar into the column's and the cell's menus, and the colour swatches above the columns went.
Plot setup, as Origin's: the kind of plot as pictures, the X, the Ys ticked, the graph, a
sketch. Text with LaTeX in every title, legend entry and label, typeset by Kurve's own engine
(scripts nested to any depth, maths in italics with its spacing, fractions, roots, accents,
fonts) in the graph's font, so the same on screen and in SVG, PNG, PDF and EPS, with a preview
wherever it is typed. The legend selected by a click and typed over in place; one typing box
and one right-click menu order for everything with text; each axis title's own font and style;
one Add menu in the Format dialog, and a proper dialog for a line. A new palette for screens
with little contrast, measured by `tools/contrast-test.mjs`. DESIGN.md now records the
interface's decisions and their reasons, round by round. A fix: plotting several columns with
a chosen type drew only the analysed one in that type.

Two rounds before: plots Origin has and Kurve lacked (the roadmap's next item). Histograms
of a column's values, made by a step so they follow the processing (bins chosen for the data
by Freedman–Diaconis, Sturges or the square root, or a number or width typed, a start; counts,
probability, percent or a density with area 1, cumulative), drawn as columns, a figure of
one per column; Columns as a plot type for any spectrum, several side by side. Box charts
(quartiles, median, mean, whiskers by Tukey's rule or to the extremes, outliers) and violin
plots (kernel densities with the box inside) of every spectrum on a graph, the values
scattered over them if asked. Fits with errors in X by orthogonal distance regression, for
curve, peak and batch fits, with or without Y errors. A legend of sizes for symbols sized by
a column. Figure panels spanning several rows or columns. A fix: Results showed a fit's units
from the analysed spectrum rather than its own.

Three rounds before: the next plotting options the user chose. Figures of panels, as Origin's
graph layers and Merge Graphs: graphs become the panels of one figure in rows and columns (a
panel per spectrum in one command, graphs chosen from a list, or a graph dropped on a figure),
their plot areas lined up by measuring every panel's margins, X or Y shared (one range and one
zoom, numbers on the outer edge only, the panels touching, the numbers at a shared edge giving
way), lettered (a), (b)…, columns and rows of chosen widths and heights; the panel clicked is
drawn live in its cell and the others as pictures; every export, the PDF and the report write
the whole figure. Maps of a series: the heat map against the series variable at real spacing
(rows between spectra interpolated), as an image, filled contours, contour lines with their
levels written along them, or the image with lines, the levels marked on the colour bar; cut
at one X (a trend graph of every spectrum's value there) or at one value of the series (the
nearest spectrum on a graph). Styling: points joined by a spline or a B-spline, symbols
coloured or sized by a third column with a colour bar, the area between two spectra filled
in two colours, hatched fills that PDF and EPS keep, and the graph copied to the clipboard as
a picture.

Four rounds before: the plotting options the user chose. The import dialog never plots, and
files dropped on the window are read and plotted at once (on the graph they land on, a new
graph, or an Explorer folder; "Read it differently" undoes and opens the dialog). A Project
Explorer as Origin's: folders and subfolders, the worksheet, each file with its spectra and
data columns, every graph (hidden ones too) and trend graph, dragged between folders, onto
graphs to plot, renamed, deleted, filtered, by the keys, and new things filed in the active
folder. Error bars in X and in Y, both ways or one side (Origin's six kinds), carried through
the processing and drawn as bars or a band, per spectrum; a prediction band beside the fit's
confidence band. Axis scales: ln, log₂, reciprocal and offset reciprocal (Arrhenius), square
root, probability; dates and times read from files and the worksheet and numbered on the axis;
a second Y axis in other units (transmittance over absorbance, a × y + b, a formula). Fixes:
a graph dragged over by a file shrank to a line (a class name shared with the History).

Five rounds before: plotting when you are ready, from a user's request. The import dialog
lists every column of the file with what it becomes (X, a spectrum, error bars, data kept for
formulas, or left out), reads X,Y pairs only when they look like pairs, and plots nothing
unless asked: Plot is Not yet (the worksheet takes the graph's place), one graph, one each
or stacked, remembered; several files the same. Columns are plotted from the worksheet
(select them, Plot: a type, panels, a new graph or added to one; a data column becomes a
spectrum, a selected X is the axis). Graphs close (×) and stay in the project, opened again
from Window › Open a graph, the History or Undo; graph tools open them. The first graph keeps
its own list of spectra once plotted, so later columns do not join it. Fixes: an import into a
new project did nothing after the import (no message, no worksheet); an undo just after typing
a value left the undone change in the log; a cell chosen just after Enter could lose the edit
begun in it.

Six rounds before: the worksheet for manual work, from a user's bug report. Typing far
down the sheet no longer jumps to the top, and values typed one after another are all kept
(they were lost whenever the delayed save landed mid-entry). Raw data is editable like any
spreadsheet (type over, clear, paste and fill over, insert and delete rows, every change one
undo step and an entry in the raw-data record), and the project can lock it, which brings back
the correction steps. A value that is not a number stays in its cell to be put right; input
methods type into cells (full-width digits are numbers); Tab, Tab, Enter returns to the first
column; double-click edits in the first rows too (it did nothing there); a column letter
selects with its first cell active; leaving the page saves what was just typed. A random-user
harness drives the worksheet in hundreds of unscripted steps and checks the data after each.

Seven rounds before: reading, windows and filling, from a user's review. Text has two
colours, the secondary one darker (7:1 or more in every theme and style), and headings are
sentence case in the text colour instead of small grey capitals; disabled controls are dimmer,
not unreadable. Windows as in Excel: the project's documents (graphs, worksheet, trend graphs)
keep their taskbar buttons, panels appear only while in use, open and minimised look different
by shape, many graphs share a button, and what does not fit goes under "n more"; the Window
menu lists the windows in use (a search past a dozen), Panels ticks every panel in use, with
Minimise the others and Close the panels. A Fill dialog as Excel's Fill › Series and Origin's
Fill Column With: series by a step or a factor with a stop value, evenly between two values
(linear or log), row numbers, a list repeated, random numbers (uniform, whole, normal,
Poisson counts) from a seed, and the trend of the values above; into empty cells of a column
or a new one, with a preview, one undo step and a record entry.

Eight rounds before: a gamma spectrum, from a user's file of background radiation. One-column
files of counts per channel are read (a .TKA file's live and real time into the metadata, X
the channel number from 0 or 1, √N error bars as a computed column, counts per second by a
step); calibrated to energy by a step (coefficients, remembered for the next file, or fitted
to peaks of known energy), by a worksheet formula that becomes the X axis (Use as X, Plot
against), or by Python. The peak finder knows that counts are counted: its noise is √N from the
counts as recorded, so the continuum's wiggles are not peaks and a line on a few counts is; it
searches regions, each with its own settings ("Peak finder settings", renamed from "How to
recognise a peak"). Peaks are named from known lines within a tolerance (each peak's FWHM by
default): the natural background's and calibration sources' gamma lines, or your own list
pasted or read from a file, kept with the project; or by your Python code, which gets the
peaks and the lines. The taskbar tells open, minimised and closed windows apart, with a close
button and a Windows list. Each edge of the frame has its own ticks and numbers, set by
clicking the edge in a picture of the frame.

Nine rounds before: figures, further. Boxes and ellipses drawn with a Shape tool (resized by
their corners, filled or not, behind the data or over it, with text inside, pinned or at data
values). Axis breaks on X and Y, suggested over the widest empty stretch, cut with two strokes,
the two sides on one scale, followed by zoom, wheel and pan, and named in the report. A second
X axis in other units (wavelength over Raman shift with its laser, micrometres over
wavenumbers, energy, frequency, a·x+b, any formula), numbered where the first axis has those
values, evenly when it can and with round numbers when it is curved, refusing a conversion
that is not one-to-one. Formats kept in the project, so a colleague who opens it has them,
or in the browser, renamed, copied and deleted from one menu. PDF and EPS from Kurve's own
writer: vectors, clipping, opacity (PDF), images, gradients, insets and every graph as one
figure, text in the standard fonts placed by their own widths. The toolbar keeps to one row
down to 860 px.

Ten rounds before: bugs found by using the app the way nobody does. A tab that froze for good
(ticks added up after a deep zoom), tick labels all alike on a nanosecond axis, NaN drawn for
equal or extreme limits; a second tab wiping the first's projects, a full store that still
said Saved, two projects sharing an id, a corrupt saved layout; typographic minus signs, French
thousands and multi-line headers lost on import, hex read as numbers, file names emptied of any
non-Latin script; a straight line through one X, slopes losing their digits near 10⁹, formulas
that overflowed the stack; times of day out of order across midnight, time zones ignored;
undo during a drag; ten-second saves with 300 spectra, 200 ms undo steps on big projects; long
names pushing title-bar buttons out of reach; batch rows of deleted spectra. Each fixed by its
class, and `tools/odd-test.mjs` keeps them fixed.

Eleven rounds before: graphs and projects, from a bug report. Deleting a project could leave its
graphs on the desk and the next import going into it (a store's events in the other order); a
graph in front that went away took the live plot with it. Both fixed. The taskbar names the
project its windows belong to, the project list says what each holds, new projects get names
of their own, the import dialogs name the project they add to, and exports name the graph.
Graphs plotted one by one are put together by holding and dropping (a graph by its grip, a
spectrum by its chip, onto a graph, its taskbar button or the desk; Ctrl keeps the graph
dropped; it scrolls on a phone), from menus, or in Combine graphs… with a layout; spectra
come from another project with their processing, peaks and colours.

Twelve rounds before: finding and labelling peaks, from what people asked. The Peaks window
says where it looks (the spectrum, always shown, and From … to … typed, taken from the view
or dragged on the graph, shaded there, kept with the set) and ends in Done; the Fit window
says which spectrum and range it fits, and ends in Done too. Fitted peaks are labelled with
any of their number, name, centre, height, FWHM, area and share, or your own text; with
errors and units; above, inside, or in a row along the top with leaders; turned, marked,
boxed, dragged; each peak can be named, and its name goes to Results, the report and the
exports.

Thirteen rounds before: many spectra at once. Global fits beyond Origin's NLFit: tick what every
spectrum shares (centres, widths, areas, shapes, the baseline, or parameter by parameter; a
curve model's parameters), each spectrum first fitted with those held so the fit starts where
it belongs, one block-sparse Levenberg–Marquardt problem, every row a normal fit that says what
it shares, errors from the whole covariance, out of date when any spectrum changes. The same
peak followed across the spectra, from the peaks found in each fit or marked in the Peaks
window, with one label for all of them and trends of their positions with no fit. Trend graphs
on the desk: several quantities, left and right axes, lines with slopes, SVG, PNG, the report.
Each spectrum keeps its file's header, and a field that differs (a temperature, the time it was
taken) is what a series can be plotted against.

Fourteen rounds before: figures for papers. Super- and subscripts, Greek letters and symbols in
every title, legend entry and label (`cm^{-1}`, `\alpha`), with buttons and a word
processor's keys; arrows drawn by dragging, their heads snapping to data points, with heads
of four kinds; insets made from a zoom, dragged and resized, outlined on the graph with
lines to the inset; guides that line text up with the plot's centre and other text; an
export for a journal column or a slide (sizes, the tick numbers at a size in points in
print, lines scaled with the text or not, SVG at its size, PNG with its dpi recorded, TIFF,
transparent backgrounds, a preview); formats saved by name and used on any graph in any
project, with five of Kurve's; a toolbar that keeps to one row at every width.

Fifteen rounds before: formatting the graph like a word processor, beyond Origin's Plot Details.
Each kind of text (title, axis titles, tick numbers, legend, labels, fitted peak numbers) has
its own font, size in points, bold, italic, underline and colour; a real font picker (each
name in its face, search, web fonts that look the same everywhere, which fonts this computer
lacks, any name, this computer's fonts) and colour picker (smooth, hex, recent, eye dropper);
fonts embedded in exports. Axes: position (an edge, zero, a value, set off outward), line,
ticks in, out or both with their lengths and widths, mirrored or not, numbers turned, titles
placed along the axis and dragged anywhere, typed in place; axes dragged by their numbers.
The frame as a box, the axes only or none, quick styles, a styled grid, a background, margins
measured from the text. The legend's columns, size, samples, box, and a place below the graph.
The Format dialog as a pane of pages with live preview, moved by its title bar, used on every
graph at once. Labels and text over several lines, turned to any angle, in a box, aligned,
pinned to the plot or centred in it; lines and ranges with their text placed and their edges;
richer right-click menus on axes, titles, the legend and annotations.

Sixteen rounds before: batch fits and trends. The analysed spectrum's fit fits every spectrum,
started from its result, from the neighbour in the series, or from the peaks found in each;
every result is a normal fit (drawn on every graph, in Results with its notes, a Fits box in
the History, replaced by a fit by hand, out of date when its processing changes). The Batch
window's table (each peak's centre, height, FWHM, area and share, or each curve parameter,
R², χ², band integrals and ratios) and trend plot against the order, a number in the names,
or typed values, with a weighted straight line (slope ± error). CSV, SVG and the report.
A fix to the runs test and peak checks, which read the analysed spectrum instead of the
fit's own.

Earlier still: several graphs per project, each in its own window, beyond Origin's:
one graph per spectrum in one command, tiled; click any graph to work on it (its zoom,
spectrum and drafts come back, every window follows); only the graph in front is live and the
others are pictures redrawn when what they show changes, so twelve graphs cost little more
than one; linked X zoom; chips, a ⋯ menu per graph, a Graphs button in the taskbar; a box per
graph in the History with its log lines and discussion; all graphs as one lettered figure,
every spectrum in one CSV, every graph in the report; importing many files, or every column
of one file, as one change with a graph each; applying a step to every spectrum with
settings measured on each; graph windows placed per project.

Earlier still: two interface styles, Bench and Graphite, chosen in Window › Style, with
every control drawn from tokens (sliders with a filled track, switches, checkboxes, radios,
lists, segmented controls, windows) instead of the browser's own look.

Earlier still: a Help window (an article for every window, tool and step, search, a "?"
on every window, F1), and a review of every window: explanations moved into Help and
tooltips, one-line empty states (the History of an empty project included), short status-bar
hints and toasts, spectrum pickers only when there is a choice, forms that stop at a
readable width, and the Peaks window's sections in one style.

Earlier still: integration without a fit (bands dragged on the graph, local baselines,
areas with noise-propagated errors, heights, positions, FWHM, shares and ratios to a chosen
band, windows around the peaks, every spectrum at once, a Bands box in the History, the CSV and
the report) and the Overview of a new spectrum (spacing, noise, bands, spikes, flat tops,
background, and first steps that open their tools), opened after an import.

Earlier still: worksheet formulas in Origin's F(x)= row, the fill handle (series and
copies, double-click, Ctrl+D/R), sorting the view, find (Ctrl+F); peak sets that follow the
processing (labels kept, even through a change of X units) and peaks found in every spectrum
at once; a fix for a delayed worksheet save overwriting a later one.

Earlier still: the worksheet as a spreadsheet grid (fixed column widths, empty cells
beyond the data, range selection with Count/Sum/Average, Excel's keys, resizable and
autofitting columns, Origin's Long Name/Units/Comments rows); short menus with side submenus;
fonts for the graph and its labels; the Peaks window (find, mark with a symbol, drop line,
vertical line or leader, type each label, fit only if you choose); typing labels and text
straight on the graph; Peaks and Figure boxes in the History.

Earlier: comments on every History box (threads, replies, resolve, edit, delete
with undo, badges, the Discussion window's filter, the report); Python in the flow chart (new
spectra from Python, dashed arrows from the spectra code reads, out-of-date warnings and "Run
Python again"); user-defined fit functions with a library; true Voigt and Fano shapes; tied
peak parameters (one width, area ratios, fixed spacings).

Next, in order:
1. The curve fit as complete as Origin's fitting dialogs, the user's choice; the task, its
   decisions and its slices are `ux/spec/FIT_SPEC.md`: fit control shown and set, with a
   1 Iteration button and the iterations listed; one parameter grid with limits for every
   model; about 25 more models, searchable, each with a sketch; a confidence level, ANOVA,
   the covariance and correlation matrices, studentised residuals, residual plots and
   outliers; Find X/Y (done); the fitted values and residuals in the worksheet (done); counting and
   column weights, an apparent fit (done); starting values and constraints as formulas (done); fit
   settings saved by name, and fits that follow their data (done); the function editor grown, and
   an organizer (done; all ten slices done 29.10). In the docked Fit window, in Kurve's words, running no code
2. Plot setup as Origin's, the user's question ("why can I not choose how I want to plot the
   graph, for example the range, which axis is the error axis"); the comparison, the decisions
   and six slices are `ux/spec/PLOT_SPEC.md`: what each curve on a graph uses (`curveUse`: its
   range by row or by X, its axis, a label column), Plot setup rebuilt in three parts (the
   columns of every sheet; what each column is, X, Y, Y error ±/+/−, X error, labels, colour,
   size; the curves on the graph with Add, Replace, Remove, order, range and axis) with the real
   graph as its preview, the same dialog on an existing graph (Origin's Layer Contents), groups,
   kinds that need more columns, and setups remembered (all six slices done 29.10)
3. Counting spectra, further: other analysers' files (Maestro .Spe with its calibration, N42: done
   05.11; CHN and CNF are binary), FWHM and efficiency against energy (done 05.11), net peak areas
   over a local continuum with their counting errors and activities (done 05.11), a nuclide named by
   the set of its lines (their intensity ratios, interferences: done 05.11), region edges dragged on
   the graph (done 05.11): the roadmap's item 3 is done
4. Plots Origin has and Kurve lacks, further: a distribution fitted over a histogram (normal,
   log-normal, exponential) with its parameters (done 06.11); box charts of one column grouped by another, notched
   boxes (done 06.11); stacked and grouped bars with category names (done 06.11); per-row or per-column shared axes in a
   figure (done 06.11); a map from scattered X, Y, Z (triangulated) rather than from spectra
   (done 06.11): the roadmap's item 4 is done
5. Figures, further still: the graph's own fonts embedded in a PDF (done 06.11), a break at a chosen place
   with its own scale on each side (done 06.11), polygons and curved arrows (done 06.11): the
   roadmap's item 5 is done
6. Getting around: a visible undo list (done 06.11), flow chart zoom and packed lanes (done
   06.11), keyboard access to annotations and peak handles (done 06.11), handles for shape
   parameters (Lorentz fraction, Pearson m, Fano 1/q; done 06.11): the roadmap's item 6 is done
7. Many spectra, further: a parameter that follows the series in a global fit (a centre linear
   in temperature, a rate from Arrhenius), trend graphs formatted like any graph, the files'
   header fields as rows of the worksheet, global fits in a worker: all done 06.11, the roadmap's
   item 7 is done
8. More files: JCAMP-DX, then SPC; OPUS and SPE last: all done 06.11, the roadmap's item 8 is done
9. Under the hood (projects in IndexedDB: done 05.11; a cell typed into a million rows quick, the
   graph drawing what is in view, every row of a sheet reachable: done 05.11; `tools/odd-test.mjs`
   grown to run every example end to end, the worksheet drawing only the columns in view, speed
   with thousands of columns: done 06.11): the roadmap's item 9 is done
10. Collaboration follow-ups: mentions, a comment that proposes settings for a step and can be
   applied in one click, unread markers: all done 06.11, the roadmap's item 10 is done
11. Closing the gap with Origin, the user's request of 07.11 ("not for show, but properly and
   robustly"): the plan is `ux/spec/PARITY_SPEC.md`: the bar every slice clears (outside references:
   NIST's certified values, SciPy and statsmodels fixtures committed in `tools/ref/`; simulation of
   a test's size and an interval's coverage; a fuzzer against the reference; refusals in words),
   ten waves (the bench; project files, text and categorical columns, analyses with result sheets,
   distributions; statistics; the worksheet as a table; regression and fitting; signal processing;
   many variables; plots; automation; files), and its nine decisions, all taken 07.11 (an analysis
   reads the processed values, switched per input; Ctrl+S saves a project file; no cell formulas,
   column formulas grown; an analysis keeps its own rows; numbers keep their check code; no free
   layers; 3D last, our own renderer; survival, MANOVA and DOE only if asked). Wave 0, the bench,
   done 07.11 (references, the fuzzer, the compute worker, budgets, `tools/suite.sh`; erf, erfc and
   the normal quantile brought to double precision on the way). Wave 1's plan is
   `ux/spec/FOUNDATION_SPEC.md` (1.1, 1.4, 1.2a–d, 1.3a–c); slice 1.1, project files (Ctrl+S, Open a
   project file…, backups), done 07.11; slice 1.4's distributions (the STATS block: ln Γ, the
   incomplete beta and gamma and nine distributions with both tails and quantiles, every p value
   now to 10⁻¹³), done 07.11, its noncentral, studentized-range, rank and normality distributions
   moved to the wave-2 slices that first use them; slices 1.2a to 1.2d, text in the worksheet, kept by imports, categorical columns, and graphs reading them, done 07.11; slices 1.3a to 1.3c, analyses with result sheets (Statistics on columns), their History box, Results and report, and the
   worker, done 07.11: wave 1 is done. Wave 2's plan is `ux/spec/STATS_SPEC.md` (statistics, twelve slices in
   the order it gives); slice 2.1, descriptive statistics whole (Statistics on columns with every statistic
   Origin's has, R's nine quartile methods and Tukey's hinges, the divisor, rows, listwise; Frequency counts;
   the Graphical summary), done 12.11, checked against exact rationals (the mean, the MAD and values past 10³⁰⁰
   put right on the way); slice 2.2, normality and outliers (Shapiro–Wilk, Lilliefors, Anderson–Darling,
   D'Agostino's K², Kolmogorov–Smirnov; a Q–Q plot; Grubbs and Dixon's Q, masked or marked; Kolmogorov's exact
   distribution, which closed `distFit`'s gap), done 12.11; slice 2.3, comparing means and spreads (t tests
   with d and g, Levene, Brown–Forsythe, Bartlett, F, proportions and Fisher's exact test), done 12.11; the
   user's rule the same day, Kurve reports and the user judges (no sentence, verdict, check or advice), applied
   to 2.2 and 2.3 and kept for every slice after; slice 2.4, one-way ANOVA (the table, η², ω², Welch's F, eight
   comparisons with the studentized range and Dunnett's t worked out to 1e-15, a means plot; NIST's sets to the digits
   their decimals allow), done 12.11; slice 2.8, nonparametric tests (Mann–Whitney with the Hodges–Lehmann shift,
   Wilcoxon signed-rank, the sign test, Kruskal–Wallis with Dunn's, Friedman, Mood's median test, two-sample KS;
   exact distributions), done 12.11; slice 2.9, correlation (Pearson's r with its interval, Spearman's ρ, Kendall's
   τ-b, partial r, their matrices, a scatter matrix; 1 − r² in double-double), done 12.11; slice 2.10, counts in tables
   (χ², G, Fisher's exact test of any size, McNemar, Cramér's V), done 12.11; slice 2.5, the linear model (numbers and factors,
   interactions, powers, either coding, types I to III, contrasts; every number to the last digit or two of exact
   arithmetic up to a condition of 1e12, NIST's Longley and a polynomial as hard as Filip's included), done 12.11; slice 2.6,
   two- and three-way ANOVA (types I to III, partial η², estimated means, comparisons, simple effects, interaction and
   main effects plots), done 12.11; slice 2.7, repeated measures (one or two factors within, one between, wide or long
   data; Mauchly's test, the Greenhouse–Geisser and Huynh–Feldt corrections, partial η², the cells' means, paired
   comparisons, a profile plot; exact against rationals and statsmodels), done 13.11; slice 2.11, power and sample size
   (t tests, one-way ANOVA, the exact binomial test, two proportions, variances, χ² tests; power at sizes, the size for a
   power, a power curve; the noncentral F and χ², and the noncentral t's upper tail, to 1e-15), done 13.11; slice 2.12, ROC
   curves (the area with DeLong's interval, Youden's cut-off, scores compared by DeLong's test, the curve; exact against every
   pair), done 13.11: wave 2's twelve slices are done. Wave 3's plan is `ux/spec/SHEET_SPEC.md` (the worksheet as
   a table, seven slices in the order 3.1, 3.3, 3.4, 3.5, 3.7, 3.2, 3.6; its fourteen decisions, 14.11); slice 3.1,
   formulas further (rows by offset and number, aggregates, conditions, text compared, other sheets, the project's
   constants; NumPy and exact sums agreeing to 3e-16, a fuzzer of random expressions; the exact binomial test's power
   for small sizes put right on the way), done 14.11; slice 3.3, filters (values ticked or conditions, a view kept with the
   project, applied again when asked, an analysis keeping a filter as its own rows; pandas agreeing on every row), done 14.11;
   slice 3.4, conditional formatting (colour scales and highlights, ordered rules, fills from the panel's colour reading in
   both themes), done 14.11; slice 3.5, reshaping (stack, unstack, split, pivot table, reduce rows, duplicates, a sorted copy,
   transpose, join, append, each an analysis following its data; pandas agreeing to 2e-16 on 68 results), done 14.11; slice
   3.7, Excel (workbooks read from their cells, every sheet or the ones ticked, dates and times by their formats in either
   date system, frozen rows as names, units and comments, a formula's cached value; Publish › Data as Excel; a web page's
   table pasted with its spans; openpyxl agreeing on every cell of 13 workbooks, and openpyxl and pandas reading Kurve's
   own), done 14.11; slice 3.2, two worksheet windows (a sheet in a window of its own beside the worksheet window, one live
   grid in the one in front and a picture in the other, a column dragged across), done 14.11; slice 3.6, matrices (books
   of grids of Z with their X and Y, made by size and formula, from a block of columns or a picture, typed into, in a
   window of their own; transposed, flipped, turned, cropped, resampled, added, put back in columns; plotted as maps;
   NumPy, SciPy and PIL agreeing on 106 cases, every transform exact and resampling within 2e-16), done 14.11: wave 3's
   seven slices are done. Wave 4's plan is `ux/spec/FIT2_SPEC.md` (regression and fitting, wider: eight slices in the order
   4.1, 4.2, 4.3, 4.8, 4.6, 4.7, 4.4, 4.5; NIST's reference data reached and committed, 14.11); slice 4.1, polynomials by QR
   (a straight line or a polynomial of order 1 to 10 solved directly in X centred and scaled, shown in powers of x and
   computed about the centre; NIST's certified polynomials, Filip's among them, to 13–15 digits, rationals far from zero to
   the last digit, NIST's 27 nonlinear sets through Levenberg–Marquardt from both starts), done 14.11; slice 4.2, multiple
   regression (weights, variance inflation factors and the condition number, each row's influence, predictions with their
   limits, partial residual plots, best subsets of up to 20 columns; statsmodels and every subset enumerated agreeing to
   1e-12), done 14.11; slice 4.3, comparing fits (Compare models: two to five fit settings on one column's points, their
   criteria and Akaike's weights, the F test of nested pairs; Compare data sets: one setting on several columns, alone and
   shared; SciPy's curve_fit and statsmodels' compare_f_test agreeing to 1e-13, the tests' size by simulation), done 14.11;
   slice 4.6, more models (from 25 to 105 in eight kinds, Physics and Distributions new: rational functions, segments, growth
   curves, isotherms, steps, fourteen more peaks, Debye's and Einstein's heat capacities, Planck's law, Curie–Weiss, Tauc's edges,
   Fourier series, distributions and their cumulative curves; each recovered from its own guess, each function against mpmath
   to 4e-14, found by Origin's names), done 15.11;
   slice 4.8, honest intervals (robust curve and peak fits by Huber's or the bisquare's weights, their weights drawn as the
   residuals' size; bootstrap intervals of cases or residuals in the worker, beside the curvature's, and of a linear model's
   coefficients; statsmodels' RLM agreeing to 1e-11, the bootstrap's coverage by simulation), done 15.11;
   slice 4.7, peak fits further (the EMG and Doniach–Šunjić shapes, your function as a shape, Shirley and Tougaard baselines
   fitted with the peaks; Shirley and Tougaard in Subtract baseline and Fourier self-deconvolution in Data › Transform; NumPy
   written from the papers agreeing to 1.2e-13), done 15.11;
   slice 4.4, surface fits (a plane, polynomial surfaces to order 5 solved directly, turned Gaussian and Lorentzian surfaces and
   your formula of x and y, from three columns or a matrix; the fitted surface and the residuals as matrices drawn as maps), done
   15.11; slice 4.5, implicit fits (a circle, an ellipse or a formula f(x, y) = 0 through points measured in both coordinates, by
   each point's exact distance to the curve; SciPy polished on the exact distances agreeing to 1.2e-7 of an error, distances to
   ellipses against 40 digits to 2e-15 near the long axis and a few parts in 10¹⁶ of the axis near the curve), done 15.11:
   wave 4's eight slices are done, and its end (the suite, two 40-minute lab days with Analyze › Fit's dialogs, screenshots at
   three widths in both themes and styles; Origin's tutorials not reached, its site refused here). Added 15.11, at the user's
   request, before wave 5: Kurve runs locally for now (PARITY_SPEC decision 10: people work together by passing `.kurve`
   files, which carry the discussion and the review); a wave 10, the first start (a tour of the app; who you are: a name,
   an organization and an id another user cannot reproduce; the terms and conditions; a fingerprint on what is exported and
   imported; the user's suggestion, its design discussed when the wave starts); and a wave 11, last, review as in Word (its
   names from wave 10's identity, comments on every kind of thing, tracked changes shown where they were made with Simple, All, No markup and Original, Accept and
   Reject, the round trip of a reviewed file back into its project, Compare and Combine, Restrict and Inspect; a Review menu,
   a Review tool window, the toolbar and the status bar), its eight slices in `ux/spec/PARITY_SPEC.md`. Wave 5's plan is `ux/spec/SIGNAL_SPEC.md` (signal processing and
   mathematics, eight slices in the order 5.1, 5.2, 5.3, 5.7, 5.4, 5.5, 5.6, 5.8; its eleven decisions, 18.11); slice 5.1, the
   transform with its output (FFT of any length into a result sheet, ten windows, Welch's spectrum, the inverse; NumPy and
   SciPy agreeing to 2e-15), done 18.11; slice 5.2, filters designed (Butterworth, Chebyshev I and II, elliptic, Bessel and FIR
   as SciPy designs them, in sections forwards and backwards, the response drawn; a notch; SciPy agreeing section by section), done
   18.11; slice 5.3, correlation and convolution (auto- and cross-correlation with lags in X's unit, coherence, convolution with a
   shape or a column, Wiener's deconvolution; NumPy and SciPy agreeing to 2e-15), done 18.11; slice 5.7, interpolation into
   columns (eight interpolants as SciPy's, extrapolation asked for, the smoothing spline by GCV; scattered points into a matrix of
   the analysis's own by triangles, a thin-plate spline or Shepard's weights), done 18.11; slice 5.4, envelopes (the Hilbert
   envelope, phase and frequency; the curve through the extrema; SciPy agreeing to 2e-14), done 18.11; slice 5.5, the spectrogram
   (scipy.signal.spectrogram into a matrix of the analysis's own, drawn as a map), done 18.11; slice 5.6, wavelets (PyWavelets'
   DWT in nine modes over levels, denoising, the CWT into a matrix; PyWavelets agreeing to 1.4e-14), done 18.11; slice 5.8, calculus
   further (Simpson's rule and the area between two curves as analyses, the fitted curve's integral with its error, LOWESS and LOESS in
   Smooth; SciPy and statsmodels agreeing to 1.5e-14), done 18.11: wave 5's eight slices are done, and its end (`kurve.html`'s CRLF line
   endings put back and checked by the suite; LOWESS made quick and its band check honest; fuzz generators for the wave's later
   functions; a 40-minute lab day with its dialogs and tools, which found an implicit fit run on the page for 1.7 s; screenshots at
   three widths in both themes and styles, which found a matrix's name and cut placeholders; Origin's tutorials not reached, its site
   refused here). Wave 6's plan is `ux/spec/MULTI_SPEC.md` (many variables, five slices in the order 6.1 to 6.5; its eleven
   decisions, 19.11); slice 6.1, the factorisations (the singular value decomposition by QR with column pivoting and one-sided
   Jacobi, the symmetric eigenproblem as JAMA's, signs by a stated rule; 40-digit Hilbert and graded matrices to their own digits),
   done 19.11; slice 6.2, principal components (columns or curves as observations, scaled or not, every eigenvalue, loadings,
   scores, Hotelling's T² and Q with their limits, the scree, scores, loadings, T²–Q plots and the biplot; scikit-learn agreeing),
   done 19.11; slice 6.3, clustering (k-means from k-means++ starts with a seed, restarts and silhouettes, hierarchical with four
   linkages and its dendrogram as a curve, the clusters numbered by the data and put in the sheet; scikit-learn's clusters and
   SciPy's merges exactly), done 19.11; slice 6.4, discriminant analysis (canonical functions, Wilks' Λ, coefficients and
   structure, Fisher's classification, every row and every row left one out; 40-digit determinants, scikit-learn's posteriors),
   done 19.11; slice 6.5, PLS regression (columns or curves against the series variable, NIPALS or SIMPLS, the components by
   cross-validation, coefficients, VIP, predictions for the rows and curves with none; scikit-learn and 40 digits agreeing to
   1e-14), done 19.11: wave 6's five slices are done, and its end (SIMPLS's score taken from X₀ itself, found by the fuzzer 8e-8 off
   on unscaled columns and now as NIPALS; the measured-against-predicted curves renamed, found by the screenshots; every dialog of
   the wave at 1024 and 390 px; a 40-minute lab day with the wave's dialogs, 1 123 actions, memory and listeners flat; every sheet shown no longer drawn twice, found measuring the analyses' time on the page). Wave 7's plan is `ux/spec/PLOT2_SPEC.md`
   (plots, eight slices 7.1 to 7.8 in that order; its nine decisions, 26.11); slice 7.1, charts of categories (pies and doughnuts,
   dot plots, means with intervals, columns by category, a panel for each value of a column), done 26.11; slice 7.2, statistical
   charts (control charts with Western Electric's and Nelson's rules, Pareto, Bland–Altman and forest plots, Q–Q plots against five
   distributions with a band, a heat map with dendrograms), done 27.11; slice 7.3, polar graphs (θ and r in degrees, radians or
   gradians, any zero and direction, a hole, a sector, lines the short way round, a matrix as a polar map; every place within 6e-13 px
   of 40-digit mpmath), done 27.11; slice 7.4, ternary graphs (each row's three parts, B and C a curve's columns as a colour is,
   fractions or percentages, either way round, the rows with no place said; within the doubles' last bit of 40-digit mpmath and
   python-ternary's projection), done 27.11; slice 7.5, vectors and radar charts (a curve's points as arrows by angle and length at
   one scale with a key, or to a second point; radar charts by rows or by curves, one range or each spoke its own), done 27.11;
   slices 7.6 to 7.8 after the stabilisation (below: more Y axes and templates 02.12, 3D 03.12): wave 7's eight slices are done

Then, 19.11, the user's request: qudi's confocal files read with their positions, and ImageJ's statistics on them; the plan is
`ux/spec/QUDI_SPEC.md` (eight decisions, four slices: Q.1 reading qudi's files, Q.2 a TIFF ImageJ opens with its calibration, Q.3
ImageJ's Measure, Q.4 Find Maxima and Plot Profile, each checked against qudi's own writers and ImageJ 1.54f). Slice Q.1 done 19.11:
both of qudi's kinds of file become matrices with the scan's positions in µm, every header line kept, a 1D scan a curve. Slice Q.2
done 19.11: a matrix saved as a 32-bit TIFF ImageJ opens with its calibration, each pixel's centre the cell's position to a part
in 10¹⁵; checked with Pillow and ImageJ's reading written out from its source (running ImageJ's jar was refused here). Slice Q.3
done 20.11: ImageJ's Measure on a matrix over the whole of it, a rectangle, an oval or a polygon, into a result sheet under ImageJ's
names; its cells, order statistics, mode and histogram exactly ImageJ's arithmetic, its moments within 8e-16 of exact arithmetic
(ImageJ's own raw sums 1.8e-7 off on an SD, its kurtosis meaningless on values with a large offset). Slice Q.4 done 20.11:
ImageJ's Find Maxima (prominence, strict, edges, light background) and Plot Profile of a straight line on a matrix, each a result
sheet that follows its matrix, the maxima ringed and the line drawn on its map; every maximum and every sample exactly the arithmetic
of ImageJ 1.54f's MaximumFinder and ProfilePlot as written out from its source; the matrix window's ImageJ submenu. QUDI_SPEC's four
slices are done. Then, 20.11, the user's request: the suite run, and analysis better than ImageJ; QUDI_SPEC grew decisions 9 (the
pixel time known, every number with its shot-noise error) and 10 (beyond ImageJ, beside it) and slices Q.5 to Q.8. Slice Q.5 done
20.11: spots fitted as two-dimensional Gaussians by Poisson's maximum likelihood, each position, FWHM, peak, background and volume
with an honest error (pulls of SD 1 over 300 repeats), spots that make one maximum split by the likelihood ratio, the NV scan's 13
emitters found within their errors; SciPy agreeing to 1e-7 of the errors. Slice Q.7 done 20.11: Measure's sums with their shot-noise
errors, a background from a ring about the region, the sum less it and the signal to noise; exact against fractions, the errors the
spread over 2000 Poisson repeats. Slice Q.6 done 20.11: Profile's samples across a width with their errors, and a Gaussian peak's FWHM or
an error-function edge's 10–90 % width fitted with the samples' correlation (they share cells); SciPy's curve_fit agreeing to 6e-8 of the
errors, pulls of SD 0.95 to 1.06 over 300 repeats, where a fit ignoring the correlation would make the FWHM's error a fifth too small. Slice Q.8 done 20.11: the shift between two scans
to a hundredth of a cell by Guizar-Sicairos's upsampled cross-correlation, with its error by data fission; NumPy's registration the
same grid point on six cases, pulls of SD 0.95 to 1.08 over 150 repeats, a back scan's lag of 63 nm found as 63.5 ± 1.5 nm. QUDI_SPEC's
eight slices are done. Then, 20.11, the user's report: zooming out was hard and resizing the window stretched the pixels; and
more of ImageJ, worked as ImageJ works images, integrated into Kurve. The plan is `ux/spec/IMAGE_SPEC.md` (ten decisions, seven
slices: I.1 the map's shape and zoom, I.2 the image view, I.3 lookup tables and contrast, I.4 selections and the ROI Manager, I.5
ImageJ's filters, I.6 threshold and particles, I.7 scale bar, channels, histogram). Slice I.1 done 20.11: a matrix's map keeps its
cells square at any window shape, zooms out by Alt+click, −, or 0, and never past the scan. Slice I.2 done 20.11: the matrix
window opens a scan as an image, each cell a block of the screen's pixels at its true shape whatever the window, zoomed through
ImageJ's levels by the wheel about the pointer, + − 0, Fit and 100 %, panned by a drag, ImageJ's size line and the cell under the
pointer over it, cells selected on it starting the commands, the sheets as channels; Image and Cells on its bar. Slice I.3 done
20.11: ImageJ's thirteen lookup tables (and Kurve's maps, inverted or not) and Brightness and Contrast beside the image (the histogram,
Minimum, Maximum, Brightness and Contrast as ImageJ's sliders, Auto saturating more at each press, Reset, Set…, Enhance contrast), kept
with the matrix and followed by its graph, its TIFF and a PNG of the image; a Python port of ImageJ's source exact on every number.
Slice I.4 done 20.11: ImageJ's selection tools on the image (Rectangle, Oval, Polygon, Straight line, Points, the Hand), handles, the
arrows, M, K and T; the ROI Manager kept with the book and measured into its Results sheet, which follows the matrix; what the analyses
found drawn over the image in cyan. Slice I.5 done 21.11: ImageJ's Process menu (Smooth, Sharpen, Find edges, Gaussian blur, Unsharp
mask, the rank filters, Math, Subtract background by the rolling ball or the sliding paraboloid), each a new matrix that follows its
source, exact to ImageJ's source. Slice I.6 done 21.11: Threshold (its sixteen methods, shown in red) and Analyze Particles (outlines,
ImageJ's measurements, a summary), exact to ImageJ's source.

Then, 25.11, the user's reports, before I.7: a column moved left on a project of several sheets froze the worksheet (the move wrote
one sheet's columns over every sheet's), and none could move right into the empty columns past the last (now they can, an empty
column left in their place); the worksheet's Original / Processed switch had come back with the first step (gone from the bar: a
column's processed values are shown when asked for, with a chip back); Preferences has *Link the X zoom of graphs* (off by default);
a step goes on a column, the curves of the graph in front, or every column (*Apply to*, remembered), and on a new graph from each;
spectra are lined up on every peak they share (*Line up with another column…*: a coarse shift by cross-correlation, the peaks paired
and centred by a fitted Gaussian, a shift, line or parabola fitted to them all by weighted least squares, with its error), and a
reference peak is centred by a fit rather than its top three points (a step from before keeps three); several graphs and sheets are
selected at once in the Project Explorer and acted on together, each command one undo step.

Then, 27.11, the user's reports (a sheet made in a subfolder at the top, an import moving the other sheets, the first import losing
the sheets made before it, a double click needed in the Explorer, a step going on another sheet's column of the same name, a graph
left out when combining, the message after every import, sheets in different folders sharing one window) and the question of why an
app whose suite passed missed them. Fixed the same day through one rule each (`xFileRule`, `projBlank`, `wsHandCol`, `specDup`,
`toastKind`), with `tools/review-drive.mjs` 27.11 driving them as reported. The answer and the new way of working are
`ux/spec/QUALITY_SPEC.md`: stories through the interface first (flow tests that only read state), lived-in projects, invariants
checked after every action, one rule in one place, a bug fixed as a class, bug bashes before features, the model as a layer of its
own, done meaning used. **Features stop** (wave 7 at 7.6, its code kept, its documents to come) for its stabilisation: S.2
invariants and the lived-in projects, S.3 workbooks (books of sheets, a window and a folder each, as Origin's and Excel's), S.4 an
import of many files that puts each in a folder, book and sheet of its own choosing, S.5 one subject for every command, S.6 a bug
bash on all of it. S.2 done 27.11 (`projCheck` after every save, `tools/flows/`, a lived-in project). S.3 done 28.11
(`ux/spec/BOOK_SPEC.md`): workbooks, each a window with its own sheets' tabs, filed in a folder as a whole; New workbook from
File, Window and a folder's menu; a folder's New sheet here and Import files here going into its workbook; a tab dragged onto
another workbook, or Move to workbook ›; a drop on a folder into its workbook, an Excel file a workbook of its own, a result
sheet in its input's; older projects grouped by their folders (document version 6); `tools/flows/books.mjs` the story. S.4 done 28.11
(`ux/spec/IMPORT_SPEC.md`): several files, or a folder (File › Import a folder…, or dropped), in one dialog with a row per file
and the project's tree as it will be beside: each file's sheet, workbook and folder from an arrangement (each on its own, all
together, by their names, by a header field, as their folders; each group a sheet, a workbook, or a folder with its workbook)
or typed, rows ticked set together; one undo step, one log line saying where they went; a drop goes by the arrangement the
project used last; `tools/flows/import.mjs` the story. S.5 done 28.11 (`ux/spec/SUBJECT_SPEC.md`): one subject for every
command, from the last place worked in (a curve clicked on the graph, a column selected in the worksheet once it rests, a graph
opened in the Explorer); choosing is no undo step, log line or message and brings no window forward; the status bar's *Working on
…*; `tools/flows/subject.mjs` the story. S.6 done 28.11: the bug bash (six scripts, two lab days of 40 minutes biased to imports,
the Explorer, workbooks and the subject, three fuzzer seeds, the suite) found ten things, each fixed with a flow or a drive: a
waiting step following the subject, the subject first in a phone's status bar, folders' commands in the log, workbook pictures
redrawn only when changed and the taskbar measured once (a save with 120 windows 244 → 66 ms), two tabs' sheets merged field by
field and in the order of the tab that reordered (in undo too), the first imported workbook in front. The stabilisation is done;
wave 7 resumes at 7.6's documents. Slice 7.6 done 02.12: up to four Y axes (any overlaid curve on the left, the right, a third or a
fourth axis, each on its side and set off outward, with its own range, scale, ticks, title and colour; from the curve's right-click,
What it plots… and the Format pane); its flow (`tools/flows/axes.mjs`, the first slice of a wave under QUALITY_SPEC §3) found that
S.5's choosing by a click and the rule "the active curve stays on the left" disagreed, and the class was fixed: choosing a curve
changes nothing drawn but its emphasis (any curve on any axis, its fit and handles drawn and dragged through its axis; the legend,
a waterfall and a heat map in the graph's own order). Slice 7.7 done 02.12: graph templates, as Origin's: a graph's or a figure's
look and what it plots (each curve's style, axis and group, the columns it reads by name), kept in the project or the browser, a
second sample plotted into it from Plot › Templates, the worksheet's Plot or Plot setup's gallery (each curve by its column's name,
else by place, anything missing said first), and a template the default for its kind of graph; its flow (`tools/flows/templates.mjs`)
found a new graph made by a kind's default template taking its columns in the selection's order rather than the template's, and
a template's kind read from its first curve's type rather than the graph's. Slice 7.8a done 03.12 (`ux/spec/D3_SPEC.md`): a matrix as a
3D surface in a box with three axes, turned by dragging and the arrow keys (each turn one undo step), coloured, with a mesh, as a mesh
with its hidden lines taken away or see-through, its contour lines or colour map on the floor, in perspective or not, its proportions
and ranges typed; drawn back to front, on screen into a canvas (a surface of 200 × 200 cells in 84 ms, turned at 20 ms a frame), out
as polygons up to 40 000 and an image past them; the box and its labels fitted together so they stay on the graph at 390 px; every
place within 2.3e-13 of a pixel of 40-digit mpmath. Its flow (`tools/flows/d3.mjs`) found a matrix's graph that could not be exported
in a project with no column (the exports asked the active column), fixed for every matrix graph (`graphDrawable`). Slice 7.8b done
03.12: points at their X, Y and a third column's value (symbols, coloured by Z, drop lines to the floor, a line in 3D), a surface of
triangles through scattered points, a series of curves as a 3D waterfall in their order or at the series variable, filled to the floor;
Plot setup's *3D* kinds and Plot's *3D points* and *3D waterfall*; the readout and right-click on a point; 20 000 points turned at 30 ms a
frame. Its flow found Plot setup marking a column ticked as Z for a 3D kind as a colour (one rule now, `psuTm`); wave 7's eight slices
are done.

Then, 07.12, the user's reports: panning with the left button held while zooming out with the wheel jumped back at every move (a pan
worked from the view its press began with), fixed for everything a drag or a draft holds in pixels (`heldBefore`, `heldAfter`: a pan
carries on from the wheel's view, a box's corner stays on its data point, a polygon's corners on theirs, a text or band moved carries
on from where it is); and a graph of twelve curves combined from four graphs drew its colours twice over (eight hues by the table's
order): colour profiles for every curve of a graph (Figure › Colours, Curves › Colour every curve; along the graph or a hue for each
file, then dashed; colours of their own taken off), `tools/flows/colours.mjs` the story.

Then, 08.12, the user's report: a clean-up and a transform done on a graph, the graph deleted, and a new graph plotted
from the sheet drew the processed data. *Show it on: This graph* (11.11) had put each step on the column, which every graph of it
draws. Fixed the same day: a step done on a graph is that graph's (its own processed copy of the curve, which goes with it), a
step can still go on the column (*The column*, where a tool set up from the worksheet puts it), and the rule is in `save`
(`gownRule`). `tools/flows/graphsteps.mjs` the story.

Then, 08.12, the user's report: "when running multiple projects, the app gets confused and repeats the same plot of a different
processed graph". Traced: the graph in front drew the active column as its main curve whether or not it was one of its own, so a
column clicked in another sheet, or a file just imported, was drawn over another sample's graph, and remembered with the project.
Fixed the same day: a graph draws its own curves (`asDrawn`), a press on it makes its curve the one worked on.
`tools/flows/datasets.mjs` the story.

Then, 08.12, the user's request: a qudi scan's axes, x and y or z as the file has them, and the Reader and the X–Y lines to locate
things on it (IMAGE_SPEC I.8). Done the same day: the image view's *Axes* (axes titled from the file, a colour bar, grid lines, per
browser), the Data reader and X–Y lines as tools of the image view with a panel (a cell pinned, stepped, found by position, climbed
to its object's top, kept as a point; the lines' crossing and the row and column as profiles), the same on a scan's graph; with only a
scan in the project the graph's toolbar had been off. `tools/flows/scan.mjs` the story.

Then, 10.12, the user's request: Kurve run locally, for security, and friendlier with several projects and with one project of
many workbooks, sheets and graphs. Proposed the same day, after looking at how Origin, Prism, JMP, Excel, Tableau, VS Code and
JupyterLab do it: `ux/spec/DESKTOP_SPEC.md` (a project a `.kurve` file, one per window, with recovery apart from saving; a desktop
program by Electron with no network; documents as tabs with splits, the Explorer always beside them, Go to by name, Back and
Forward, related documents, an overview of the project; ten slices), and on the user's list the same day, Plot setup's *New plot* (D.11: an empty
setup into a new graph, not the highlighted column's) and its curves as a list that reads (D.12: the grid decides, a curve
one row as the legend reads it, no toolbar; a disabled ghost button no longer drawn with an edge). Decided 10.12: Electron;
Windows first, then macOS and Linux; documents as tabs and splits; the title bar's project list goes, unsaved work kept in Kurve's
cache (closing warns: Save, Close and keep in the cache, Cancel; the next start asks which cached project to open, with each
one's last session's date). Then: the floating desk kept as a setting, installers unsigned for now, the cache keeping only the previous save.

Then, 11.12, the user's choices: installers signed with a certificate of our own (in place of unsigned: OV from a certificate
authority, its key in the authority's cloud service or on a token, the program, installer and uninstaller timestamped;
DESKTOP_SPEC decision 1); and a check of the user's idea of a recipe, a saved run that opens a small window, sorts the files
dropped in (a signal and its background for each colour centre) and writes a PNG of each with the background subtracted, an
exact X range and labels from the files' headers. On the user's Andor pair Kurve's own functions, chained by a script, did it
in about 0.7 s, and found three gaps (Y not fitted to a typed X range, a long title cut off, an export named after the project).
Proposed as D.13, after D.2. The same day: the certificate is left to the end, just before the program is given out (builds
until then unsigned, for testing), and recipes are to be written by people's own AI assistants as well as by Kurve: plain JSON
with a schema, steps and settings by the names the menus show, *Copy a description for an AI* in Help, every mistake refused in
words that can be pasted back, data and formulas only, never code (D.13).

Then, 10.12, the user's report: the same workflow in two subfolders goes wrong, above all plotting and transforming a graph with
other columns. Found the same day and noted: `ux/spec/FOLDER_BUGS.md` (14 entries: *Every column* replacing another
graph's background subtraction, a step on this graph changing another graph that shares its curve, *Average* ticking every
column of the project, *Line up* choosing a curve's own original, Subtract reading an empty placeholder, a sheet opened from the
Explorer not the subject, Plot setup pairing another sheet's curve with this sheet's X, names that never say the folder, and
more). Most share one cause: "the other columns" taken from the whole project (`yCols()`). Measured on the way: pages opened from disk in Chromium share
one storage, so any HTML file opened from disk can read every stored project. Its decisions are the user's; nothing built yet.
Then, asked to fix them, fixed the same day but 12 (tabs and splits, D.5): one list of the other columns (`peerList`), Every
column the folder's, a graph's copy one graph's (`gownSplit`), names by folder, workbook, sheet or letter (`specWhere`), Replace
in What it plots… giving the graph's processing to the other folder's column (`stepsFor`), the Explorer's sheet the subject,
Plot setup from it, OK that changes nothing, the workbook window's subtitle, the untouched Book 1 taken over, *New folder here…*.
`tools/flows/folders.mjs` the story.

Then, 10.12, the next of DESKTOP_SPEC's list (the user's reports of the same day): D.11 and D.12 done. Plot › New plot… and Plot
setup's *New plot* start from nothing, whatever is highlighted; *What it plots…* has *Make a new graph instead*. The curves are a
list the grid decides (a Y ticked is a curve at once, unticked it goes; Add and Replace went), each curve one row as the legend
reads it (a grip, its sample in its colour opening the symbols and colours, its name, what it is plotted against and its parts as
chips, a ×), the row selected opening its range, axis and group in itself; on a graph a column ticked can take the graph's own
processing of a curve of the same file (*Processing*, the old Replace's). A disabled ghost button keeps no edge (it had one, and
looked more like a button than the ghost buttons that worked). `tools/flows/plotsetup.mjs` the story.

Then, 12.12, the user's requests: a way to follow the plan's changes without reading the specs through, `PLAN.md` (an
overview of one page, each change a line with a link to its section and to its diff); and D.13 looked into: it is the Origin
plan's wave 8 (one format and one runner for recipes, analysis templates and batches), built on the import, the steps, the
templates and the export as they are, in a page of its own with a store in memory, the export split into making a figure and
writing it, public names kept for good for every step and setting, every setting written, columns by their role, `[[field]]`
for what is read from a file; the three gaps fixed first for everyone; the walls ahead (fonts, folders from a browser, later
versions, messy pairing, a schema for good) in DESKTOP_SPEC's D.13, its open questions the user's.

Then, 12.12, the user's report: after an import, an analysis and an export, Windows' file dialog for the next import opened in
the browser's cache folder. Fixed the same day: the import, Import a folder, Open and Save a project file, a picture and a list
of lines open the browser's own pickers where it has them (Chrome and Edge), each starting where that kind of file was last
chosen, kept across a reload; elsewhere the browser's file box as before. `tools/review-drive.mjs` 12.12 drives it.

Then, 12.12, the user's decisions on DESKTOP_SPEC: an update check from GitHub's public releases and nothing else on the
network (it can be turned off); the program only, with a portable build for computers where nothing may be installed (whether
the page in claude.ai ends too is open); the Project Explorer beside the documents or over them, a preference. On D.13: no
fitting yet; files paired by patterns each person writes (`Nr*` and `Nr*_BG`); figures per group, all in one, or both, as the
person chooses; settings fixed or asked when it runs, with a preview, so one window makes Nr1 to Nr3 at one range and Nr4 and
Nr5 at another; a run file beside the figures (the recipe as run, the values asked, the raw files' paths and check codes) that
rebuilds the project, in place of a `.kurve` a run. The recipe is called *Loop* (File › Save as a loop…, `NV.kurveloop`);
its labels take header fields through a list of fields named once, with labels as parts, under eight rules that keep it from
causing bugs (DESKTOP_SPEC D.13, point 8). The page in claude.ai stays as it is; the work is done with the program from now on.

Then, 12.12, the user's remark: *we have to improve the import wizard engine, since files come in different formats*.
Measured on ten spectrometer exports the same day: a header written after the data is lost, a field named with °, µ, ¹ or ä
is dropped (`parseMeta`'s `\w`), a key and value split by a tab just before the data are taken for the columns' names, the
same name in two sections keeps one, more than 40 fields or a name past 48 characters go silently, and a Windows-1252 or
UTF-16 file without a byte-order mark is misread (`readAsText` as UTF-8). The plan is `ux/spec/FILES_SPEC.md` (the Origin
plan's wave 9 begun: headers whole, encodings, values read one way, a reading kept by name, Andor's `.sif`, a corpus of real
files with people's own kept out of the repository in `tools/ref/private/`), its first four slices before the loop.

Then, 15.12, the user's report: *importing several .txt files into different workbooks, some do not import properly and
repeat that weird extra column with enumeration of natural numbers*. The user's own Andor files imported cleanly; a battery of
files as instruments write them found how a file's X is lost to a column of 0, 1, 2…, and each was fixed as a class: a header
of names and values (`Setting 1\t0.75`, LabSpec's `#Laser=\t532`) longer than a short scan was taken for the data, or run
into it and its first column made text; its last line taken for the columns' names; an index (Pixel, LightField's Column)
taken for X with the wavelength a curve; an X swept there and back taken for a curve; a column written with a decimal point
in a file of decimal commas (Andor's counts beside its wavelength) read as thousands, a thousand times too large, and a
wavelength to three decimals with a comma read the same way; files of one instrument in one run read differently; and a file
with no X at all given a column of row numbers beside the worksheet's own. Now each column takes its own decimal mark, the
files of one layout are read alike, a file with no X has an empty X column (said in the dialog's row, its notes and a drop's
message), and the dialog says what it found (a column with the other mark, an index kept as data, no X).
`tools/flows/import.mjs`'s last page and `tools/review-drive.mjs` 15.12 drive it, `tools/parser-test.mjs` 21c reads each case.

Then, 17.12, the user's report: *for the confocal scans from qudi, I cannot see the x and y axis as well as the contrast
axis*. The image view had them since 08.12, off until asked for from its Axes menu. Now a scan opens with its axes (x and
y, or z, from the file) and its colour bar, the grid when asked; the window opens across most of the desk, the empty
worksheet's headline goes when a matrix comes in, and the first fit is taken once the window's rows are filled (a depth scan
opened cut off at its top and bottom). `tools/flows/scan.mjs` and `tools/review-drive.mjs` 08.12 check the default.

Then, 17.12, the user's request: *the UI is much different from Fiji ImageJ and missing lots of analysis capabilities, I cannot
find FFT*. The plan is `ux/spec/FIJI_SPEC.md` (Fiji's menus beside Kurve's item by item, seven decisions proposed, eight slices),
and testing a confocal objective `ux/spec/OBJECTIVE_SPEC.md` (its questions answered the same day; built after FIJI_SPEC). Slice
F.2 done 17.12: Process › FFT on a matrix (FFT, Inverse FFT with regions drawn on the spectrum kept or taken away, FFT options,
the Bandpass filter, FD Math, Swap quadrants), each a new matrix that follows its input, every cell ImageJ 1.54f's in float
arithmetic, a spectrum numbered in cycles per µm with the readout's period; Custom filter since 2.1.2027 (F.14). `tools/flows/fft.mjs` the story.
Slice F.1 done 19.12: the matrix window's bar is Fiji's menus (File, Edit, Image, Process, Analyze, each in Fiji's order and under
Fiji's names, Kurve's own under a heading *Kurve*), the tools in Fiji's order, the magnification in the window's title, Fiji's keys
with Shift; one row at 1440 and 1024 px; Data › Matrix and the image's right-click keep Kurve's list. `tools/flows/fijimenus.mjs` the
story (every item of the five menus clicked).
Slice F.3 done 19.12: Process › Binary on a mask (Make binary, Convert to mask, Erode, Dilate, Open, Close, Median, Outline, Fill holes,
Skeletonize, Distance map, Ultimate points, Watershed, Voronoi, Options with Do), each a new matrix that follows its mask, every cell
ImageJ 1.54f's (a second port in Python, and SciPy's erosion, dilation, hole filling and exact distance transform beside).
`tools/flows/binary.mjs` the story.
Slice F.4's first half done 21.12: the rest of Process (Noise: Add noise and Add specified noise from a seed, the same cells as ImageJ's
after `random("seed", n)`, Salt and pepper, Despeckle, Remove outliers, Remove NaNs; Shadows; Math's Set, AND, OR, XOR; Filters' Convolve
and Top hat) and ImageJ's Image Calculator (its thirteen operations on two matrices), each a new matrix that follows its input, every
cell ImageJ 1.54f's (a second port in Python with Java's random number generator and fdlibm's logarithm, and SciPy's correlation,
grey opening and closing and median beside). `tools/flows/process.mjs` the story.
F.4's second half done 22.12: Image › Transform's Rotate (any angle, nearest, bilinear or bicubic, the canvas enlarged first or not),
Translate (by cells or parts of one) and Bin (ImageJ's average, median, min, max and sum, and the true median beside), Image › Adjust ›
Canvas Size (nine places) and Image › Duplicate (a copy, of the selection if there is one), each but Duplicate a new matrix that follows
its input, every cell, size and position ImageJ 1.54f's (a second port in Python, and SciPy's rotate, shift and block means beside).
`tools/flows/transform.mjs` the story. F.4 is done.
F.5's first half done 22.12: a book's matrices of one size are a stack's slices, stepped through by a slider under the image, the keys and
an animation, their positions their numbers, evenly spaced or a header field each has (qudi's z position, taken by itself); Image › Stacks'
Add, Delete, Next, Previous and Set slice, Images to stack (moved as they are, or copied), Stack to images, Z project (ImageJ's six methods)
and Plot Z-axis profile (plotted at once), each a result that follows the stack; B&C's All slices; every cell and mean ImageJ 1.54f's (a
second port in Python), a cell where a slice is empty left empty where ImageJ's sum, SD or median would read it. `tools/flows/stacks.mjs`
the story. F.5's second half done 22.12: ImageJ's resize (nearest, bilinear, bicubic, and with averaging when smaller), Make Montage (tiles,
scale, border, ImageJ's fill from the display or empty, the labels drawn over the image), Reslice (from an edge of a rectangle or the
whole matrix, or along a line, flipped, turned, stretched by the slices' spacing; a stack of its own) and Images to Stack's Scale
(smallest) and Scale (largest); every cell ImageJ 1.54f's (a second port in Python). F.5 is done.
F.6's first half done 23.12: Fiji's tools on the image (Freehand, the segmented and freehand lines, Angle, the Wand by a tolerance or the
threshold, the Magnifying glass), each measured, profiled and kept with the book, Restore selection; every outline, sample and length
ImageJ 1.54f's (a second port in Python, and SciPy's labelled areas and interpolation beside). `tools/flows/seltools.mjs` the story. F.6's second half done the same day: Edit › Selection's
commands (fit circle, ellipse, rectangle and spline, hull, inverse, enlarge, band, specify, turn, scale, move, masks and back, lines and
areas), Shift and Alt to add to a selection or cut from it, selections of several outlines; every command ImageJ 1.54f's (a second port in
Python and Java's own geometry), but for half a pixel it has wrong. `tools/flows/selection.mjs` the story.

Then, 24.12, the user's choice (*rest of the menu*): F.7, the rest of Fiji's Analyze menu, with words on the image. Done the same day: what is
measured chosen from ImageJ's list, limited to the threshold or read from another matrix; Summarize, Distribution, Label, Clear results; Set
scale from a line of known length; Calibrate; a rectangle's profile; a Text tool; Straighten; Analyze › Tools' nine (XY coordinates, box counting,
line graphs read off a picture, the calibration bar, the grid, windows in step) and Gels. Every number ImageJ 1.54f's (two more ports in Python,
which found four mistakes). Its flow found the image window's foot taking a second line in the middle of a drag, so the image moved under the
pointer: one line now, whatever it says. `tools/flows/analyze.mjs` and `analyze2.mjs` the stories. F.8, Fiji's plugins, was chosen the day after.

Then, 23.12, the user's choice: *Objective test* (OBJECTIVE_SPEC, the user's request of 17.12 and its answers). Done the same day for one
emitter: a shape by its size where it is clicked, the counts along the lines through it beside the image as it moves, averaged over a width,
fitted (Gaussian, Airy, Lorentzian, ridge, edge) beside what theory gives for the objective across and along the axis, the lines out as a copy
that does not follow the scan. Found on the way: Profile's fitted width had been 11 % too wide on average at the NV scan's cells, up to a third,
from ImageJ's blurring reading of a line (corrected, one reading for both now); and a narrow window's image jumped down when the pointer entered
it, as the line of numbers over it wrapped (it keeps its room). `tools/flows/objective.mjs` the story. Next, when asked:
asymmetry along the axis, projections and encircled energy, maps across the field, brightness against power (all done 25.12).

Then, 24.12, the user's choice (*A table of …*): every emitter of a scan in one table (OBJECTIVE_SPEC §8), done the same day: each found and fitted in two dimensions, its FWHM along the scan's axes with its error,
the averages of those ticked beside the theory, ringed on the image, copied out. Found on the way: the test's Gaussian, the fit to begin with, reads the theory's own spot 2 to 11 % narrower than its FWHM, so a perfect
objective looked better than the theory; the theory's pattern is the fit to begin with now, in both halves. `tools/flows/emitters.mjs` the story, which found that typing another NA had moved the widths.

Then, 25.12, the user's choice (*Start with the test, then the averaged spot*): two objectives compared (OBJECTIVE_SPEC §9), done the same day: this scan beside another, their widths and heights each beside its own theory, the
differences with their intervals, the same emitters recognised in both and compared one by one, the scans' µm checked against each other. Its flow found the worker's waiting jobs lost when one was stopped. `tools/flows/compare.mjs` the
story. Then, the same day, the averaged spot (§10): the emitters of a scan laid on their centres and averaged, finer than its cells and with no pattern fitted, beside the theory's; both scans' over each other in Compare. Found on the way: the
smoothing was first allowed by the fits' width, which a pattern that does not suit reads too wide, so the average took on half of its fault; it is allowed by the width the average itself shows.

Then, 25.12, the user's word (*Do them in that order*): the four parts left of the objective test. The asymmetry along the axis (OBJECTIVE_SPEC §11), whose stories found an aberrated spot's own lobe taken for a second emitter; projections and
encircled energy (§12), whose simulations found the averaged spot's feet a little too low in noisy scans, as each cell had been weighed by its own count; maps across the
field (§13), whose reference found a wrong sign in an error the simulations had passed. and brightness against the laser's power (§14), where a check
before building found that heights fitted plainly put the saturation power 47 % too high. `tools/flows/asymmetry.mjs`, `encircled.mjs`, `field.mjs` and `power.mjs` the stories.

Then, 25.12, the user's request: *Fiji plugins, take example files for qudi scans that involve nv centers to compare them*. Four chosen for such scans (FIJI_SPEC F.8, its decisions 6, 8 and 9): spots by their size (TrackMate's detector), the same spots
from scan to scan, Auto Local Threshold, Coloc 2; written from the published methods, as the plugins are GPL. The first real scan found (Apache-2.0, kept in `tools/ref/qudi/real/`) glows by itself: the emitter table, tested only on dark fields, finds one emitter
6 µm wide there. On published nanopillars with NV centres (CC BY 4.0, a piece kept) both find the array. Six qudi scans of one NV structure (published with no licence, so not kept) then showed that the files of another version of qudi were not read at all (put right 26.12) and that the structure moves by 2 µm between scans, F.8b's case. F.8a done the same day; reading its peak by a parabola, as is usual, was up to 0.07 of a cell off, so it is read between the cells. `tools/flows/sizespots.mjs` the story.

Then, 26.12, the user's *Ok* to following the same NV spots from scan to scan: F.8b (FIJI_SPEC). *Follow spots…* and *Align scans…* in the Plugins menu, tried first on the six real scans, where the sample had moved by more than its spots are
apart. Asked for the wrong thing on purpose, a scan of another place, the first version joined it one time in thirteen; and a size typed for scans that glow needed another fit, not only another search. `tools/flows/follow.mjs` the story.

Then, 27.12, the user's *Yes, make sure … I can take out the line scan graph to analyse the data as a graph in kurve itself … Once done, build the local threshold*: the X–Y lines' row and column could only be copied as text; *Plot it* now stands beside each (IMAGE_SPEC I.8, 13;
`tools/flows/linescans.mjs`). Then F.8c, tried on simulated glows before it was planned: Fiji's rules as published mark a third to a half of a dark scan, so a cell has to be past its level by 3 times the shot noise. `tools/flows/localthr.mjs` the story. Next, on the user's word: Coloc 2.

Then, 28.12, the user's *Files, then the loop*: files read as instruments write them (FILES_SPEC), worked out first on some 90 real files published with papers,
of whose headers almost none had been kept. F.1 to F.4 done the same day: headers whole (before and after the data, any script, sections, each column's own),
characters found, a value of a header read one way for everyone (dates as instruments write them), and how files are read kept by name and used by itself for
the next ones. `tools/flows/headers.mjs` and `readings.mjs` the stories.

Then, the same day, the second half: loops (LOOP_SPEC, DESKTOP_SPEC D.13), planned against the code in seven slices and built. A graph read off with everything that made it, saved by *File › Loops › Save as loop…*, its labels with fields out of the headers; a page of its own that takes the
files of any number of samples, says what is missing and makes the figures with a run file beside them; a description for people's own AI assistants. Comparing a loop's figure with the one made by hand, character by character, found what no look at it had; a last test with hostile values found
that a colour in a project file could run a script, closed for every file. `tools/flows/loop.mjs` the story.

Then, 31.12, the user's choice: *Coloc 2 for scans* (FIJI_SPEC F.8d), the last of the four plugins. Tried on simulated pairs first: with a glow in each of two unrelated scans the plugin's test says "more than chance" half of the time and its levels call half of the light shared. So three numbers with the glow and the shot noise taken out, each
beside what chance gives, and the plugin's own under them. `tools/flows/coloc.mjs` the story. Next, when asked: the desktop program (DESKTOP_SPEC D.1).

Then, 01.01.2027, the user's choice: the *Desktop program* (DESKTOP_SPEC D.1 to D.4). Kurve run in Electron as it is first, then built around it: a project a `.kurve` file with a window of its own, a cache for what is unsaved, a start page, the three answers at closing, an installer and a portable build for Windows, one for Linux. Tested here on Linux (103 checks) and the
installer under wine; unsigned. `tools/desktop/` the stories. The same day the user ran it on Windows and agreed to GitHub Actions: `.github/workflows/windows.yml` builds and tests it on a real Windows after
every push that touches the page, the program or its tests. Its first run found file types left behind by the uninstaller, and led to a file lost when it is opened just while Kurve is closing.
Then, the same day, *I don't have a Mac to test it on, for now let's keep going with the Windows build* (DESKTOP_SPEC, *At home on Windows*): everything a person meets on Windows tried on a real one, six faults put right (a shutdown called off, a read-only file, a change
of somebody else's before a renaming, a file opened over a value just typed, typing into a wide table), Alt for the menus, a loop from a script, the version with its commit. Left: signing, a release, macOS once there is a Mac.

Then, the same day, the user's *Go ahead* to *Related* (DESKTOP_SPEC D.8, FRAME_SPEC §8): for the document in front, under the tree, what it was made from, its fits, what was made of it and what reads the same data; a
graph's sheet opens with the columns it draws selected; copies out of a scan remember it; what is named after a sheet is renamed with it. Read from the project, so older projects have it. `tools/flows/related.mjs` the
story. D.9 (the project at a glance) and D.10's lab days are what is left of DESKTOP_SPEC's list, beside signing, a release and macOS.

Then, 23.12, the user's report: *there are some ram issues, make the app run more efficiently for large projects with 3d graphs*.
Measured first, then four causes fixed: a surface of more than 40 000 cells drawn straight into pixels, no polygon kept (a 2000 × 2000
scan 1.1 GB to 240 MB, 15 s to 0.7 s, a save 15 s to 24 ms; its dense meshes now read as meshes); points hidden under others left out;
only the open project's values in memory (eight projects of 21 MB: 165 MB to 25, the start's peak 1.1 GB to 440 MB); undo held to
256 MB. `tools/mem-test.mjs` holds each to a budget; D3_SPEC's *Large surfaces* has the figures. Then F.6, the
user's choice; the objective test after FIJI_SPEC.

Then, 26.12, the user's word: *when it comes to user-experience, the ability to find a functionality in the most efficient way is really
important … everything has to be placed logically and written in a professional concise manner*, and yes to one frame. The plan is
`ux/spec/FRAME_SPEC.md` (measured, rules for where a command is, what it is called and what each bar is for, six slices). U.1 done the same day:
one menu bar for the document in front (Fiji's over a scan, with *Confocal*), one home a command, names of two or three words, Export for Publish, the
search over both sets in the words people use; 614 commands listed where there were 891, 48 of 50 words kept aside answered first where 29 were. A step goes on the
document in front. `tools/flows/menus.mjs` the story; `tools/ux/words.mjs`, `find.mjs` and `paths.mjs` measure it.
U.2 the same day: the scan's tools in the toolbar and its panels in the dock, a scan's window the image alone (`tools/flows/sidepanel.mjs`). U.3 too: messages of one
line (4 of 632 past the rule where 116 were), what is in plain sight said in the status bar with its Undo, four places there, no message over the taskbar
(`tools/flows/messages.mjs`, `tools/ux/said.mjs`). U.4, panels that do not scroll, begun the same day with the user's report on the Format pane's
*Selected* list (*it includes the data, axes and graphs … I don't know what to click*): three parts, this graph's curves alone, a colour changed by the square beside
its name; and the X–Y lines' profiles as graphs with ticks, numbers and titles (`tools/flows/format.mjs`, `scan.mjs`). Then, *Rework those panels*: Fit, Peak fit, Peaks and Objective test, from up to three screens on a
laptop to next to nothing to scroll (`tools/flows/panels.mjs`). Then U.5, below.

Then, 26.12, the user's question: *why can I not do analysis operations on the fits? Nor can I use for the other tools such as the x-y lines,
it appears as an extra visual, not some data that I can operate on*. A fit's curves are columns now (FIT2_SPEC 4.9), taken by every tool that
takes one, and each column keeps its own fit (a project had kept the last one alone). `tools/flows/fitdata.mjs` the story.

Then, the same day, *start tabs and splits* (FRAME_SPEC U.5, DESKTOP_SPEC decision 6): the documents as tabs in panes, beside and above each
other, in place of windows over each other and the taskbar; every graph in sight answers the pointer and the wheel; the layout kept with the
project and in its file; the floating desk a setting. `tools/flows/tabs.mjs` the story.

Then, the same day, the user's *Yes* to the tree beside them (U.5's third part, FRAME_SPEC 6.3): the Project Explorer stays in view at the documents'
left from 1100 px, folds to a strip of icons while a tool window needs its room, shows what is open, and a picture of what is not; a document
selected in it follows the one worked on, found while building it (a plot of sample B went into sample A's folder). `tools/flows/tree.mjs` the story.
Then, the same day, *Go ahead*: U.6, one box to go anywhere (FRAME_SPEC §7), the last of the six: Ctrl+K and *Search* in the title bar find documents, columns, folders and projects
beside the commands, with a picture; Back and Forward. Found on the way: the menus' own lists of documents had put four rows of one name in the search, and asking each column for its
letter took 1.7 s in a project of 2 000. `tools/flows/goto.mjs` the story. 

Then, the same day, the user's *Project tree*: the last of it (FRAME_SPEC 6.3, 6 to 8): colour labels, one folder at a time with pinned tabs, the filter in a folder. Found on the way: a word selected in the
tree and dragged threw (a drag that starts on text; the random user, once it had folders to play with), and labels beside the icons took the ends of the tabs' names. `tools/flows/samples.mjs` the story.

Then, 28.12, the user's request: *draw something on the image stack to compare both of them … export these images separately with the drawings*. F.9 done the same day (FIJI_SPEC): what is selected is drawn over the image on every
slice, an arrow among the line tools, and each slice saved as a picture of its own with what is drawn on it. The first files saved lacked what their preview showed; the story opens every file it saves now. `tools/flows/drawings.mjs` the story.

Then, the same day, the user's *photoshop, paint, word and every other software has better implementation for drawing diagrams, fix it* and the play button that *springs back and forth and becomes hard to pause again*. F.10 done the same day:
drawings as things of their own with a bar in place of the measuring tools, used as in those programs (shapes, pen, text; handles, several at once, order, align, group), and a player whose button and image keep their places, with Space and the
arrows. F.9 had been built the way Fiji does it and passed 60 checks; none of them asked whether it is how people draw. `tools/flows/drawings.mjs` and `player.mjs` the stories.

Then, 02.01.2027, the user's report: *refine the look and UI of the loop, right now it is not easy to use visually … Not only loop itself, the start menu of the app and the create loop menu in the app itself*. Looked at in pictures of every step first: the windows spoke of patterns, fields and groups, and the figures one came for were at the bottom. What changes
from sample to sample is marked now, in real names and in the title, the same everywhere; the loop's page is a gallery beside three steps; the program's start page has four ways to begin, projects known by their pictures, and the loops (LOOP_SPEC 5, DESKTOP_SPEC *startpage*).

Then, the same day, the user's *Then go ahead with the Fiji part of the app*: four slices (FIJI_SPEC §5). F.11, TIFF images and stacks opened and saved, done the same day. Real stacks showed what made ones had not: 120 tabs in a row, channels whose tabs all read the same, and a project file whose
one text three such stacks would have passed. Found beside it: three sections of img-test that the suite had never run, as a list written by hand lacked them. F.12, the rest of Stacks, done the same day: the stack from the side in the X–Y lines' panel, a place measured in every slice, six filters in 3D, stacks cut, joined, set side by side and labelled; its story found a drag that lost its place when the slice changed.
`tools/flows/images.mjs` and `stacktools.mjs` the stories. F.13, the same on many images, done the same day too (*Process › Batch…*): nothing recorded, as every command is a step that knows its image; 200 images of 1024 × 1024 in 51 s, half of what it was before long arrays went to the worker as blocks of numbers (`wkPack`). `tools/flows/batch.mjs` the story.

Then, the same day, the user's *Go ahead with that suggestion, fits in loops, then missing features*: LOOP_SPEC 9 built in its eight slices. A loop takes its fit and its bands along, each sample fitted from several places, its values in labels, a table, graphs and an Excel file, what is doubtful said.
Real spectra (silicon's line at eight temperatures, SciPy's numbers met) changed two things no made file had shown: a remark true of all is said once, and the page offers the part of the files' names that changes. `tools/flows/loopfit.mjs` the story.

Then, the same day, the rest of that suggestion, *then missing features*: COVERAGE_SPEC's second priority (C.7, C.10 to C.14), so 182 of the other program's 245 commands are in Kurve as they are and 25 another way; 6 wait until asked for, 32 are left on purpose. Each was settled against an outside reference, and each story found something that had been
wrong for longer: a one-column file's heading of several words lost, curves of a group all drawn as the first, a logarithmic axis under two decades with no numbers, a preference that had never taken effect, a style out of a project file that could throw. Next: versions and AutoSave (VERSIONS_SPEC).

Before it, the same day, the user's *Add fits into loops in the spec … be strategic* and *Coverage_spec should come before the Autosave*. Planned, not built: LOOP_SPEC 9 (fits in loops, FL.1 to FL.8; the start found on each sample, no sample's numbers from another's, a fit that is not
right never silent). Tried on simulated samples before it was written: the example's numbers as a start are right in 41 of 110, three starts with the lowest χ² in 102. F.14, the small ones (*Clear*, *Clear outside*, *Fill…*, *Invert*, *Custom filter…*, *To selection*), the same day: 214 of ImageJ's 255 image commands. The order since: COVERAGE_SPEC (C.1; fits in loops proposed next; its first and second priority), then versions and AutoSave. Three wrong results found on the way were put right.

Agreed 01.01.2027, the user's idea, not built yet, after COVERAGE_SPEC since 02.01: **versions, then AutoSave** (`ux/spec/VERSIONS_SPEC.md`, DESKTOP_SPEC D.14, before D.9, signing and a release): earlier states of a project kept by pieces named by their content, what changed between two of them
read by id, one thing or all of it brought back, and then the file written by itself, each a preference and local only. Found while reviewing it: an automatic save may not call `flushEdits` (it enters a half-typed value),
`files.save`'s one previous copy would be a minute old, and the log keeps 80 lines.

## Known gaps

- The frame (FRAME_SPEC U.2): of a scan's panels one is shown at a time (tabs), but in its own window at 1100 px and narrower; on a phone the scan's tools are at the top
  of the page, not over the image; each scan keeps its own panels, so a panel does not follow from scan to scan as ImageJ's one Threshold window does

- Memory: the open project is in memory whole, so one project larger than the browser gives a page (about 4 GB in Chrome, less on a
  small computer) cannot be opened, and two tabs each hold their own; a matrix's values take 8 bytes a cell, or about 16 once one cell is
  empty; an analysis, a fit or an export works on copies of its columns while it runs. With no IndexedDB (localStorage) or in a shared
  workspace every project's values are still in memory

- The same work in two folders (10.12): Every column is the column's folder's (the whole project from the top; several folders
  at once by the Explorer's selection); the second folder's graph opens as a tab beside the first's; files dropped on
  a folder leave an untouched Book 1 where it is (the folder's menu, New workbook here and New sheet here take it over); graphs
  are not named after their folders; a graph's processing is given to another column by Replace in What it plots…, not by a
  command of its own; sheet names stay the project's, so the same file in two folders makes *sample* and *sample (Day 2)*

- A step on a graph (08.12): steps put "on this graph" before the change are on their columns (nothing says which graph they were
  meant for; the History shows them, and a step's box deletes it); a graph's copy keeps the name its column had (a column renamed
  later is not followed); the column's fit, peak set and peak labels stay with the column, so a graph whose curve becomes its own
  copy no longer draws them (they are of the data before the graph's steps); a copy made from the column's original data (a step
  put before the column's own) does not follow later changes of the column's steps; an analysis reads the sheet's columns, not a
  graph's copies

- Reading a scan (I.8): the axes, colour bar and grid are this browser's for every matrix (not per matrix; in its PNG when ticked, Plot makes
  a figure with every setting of its axes); the colour bar is not shown for a composite of channels, and the profiles are of the sheet shown alone; the
  Reader reads whole cells (no point between their centres); the X–Y lines on the image land on cells' centres when dragged, on a
  graph they are continuous; a long axis title is squeezed into its frame's length; Find takes an X and a Y, not a cell's row and
  column (the Cells view does)
- Colour profiles: a ninth curve along the graph is dashed, not a new hue (by design); a profile counting along the graph repaints
  the curves after one taken off the graph (hiding keeps them); a hue for each file knows the file a column came from by its import
  (`fid`, `file`), else its sheet; Plot setup's kind cards show each column's own colour
- Workbooks (QUALITY_SPEC S.3): sheet names are the project's (two workbooks cannot each have a Sheet1, as Excel's can), so a
  formula reads any sheet by its name alone; books are not reordered (the first is the worksheet window's); a book's window is
  never closed, only minimised; a book cannot be saved alone as a file
- One subject (QUALITY_SPEC S.5): one column at a time (a command on several columns selected is a tool's *Apply to*); the
  worksheet's choice waits until its selection rests (450 ms), so a command run before reads the selection itself; the graph in
  front may not show the active column after a choice made elsewhere (it draws its own curves, about the one last worked on
  there; the Fit, Peaks and Integrate windows bring one that shows the column when they open, and a press on the graph makes its
  curve the one worked on); a matrix window's commands read the matrix in front
- Importing many files: each is read with the automatic choices (the one-file dialog for one, Read by itself… for the rest);
  a folder's files at most 200; one file into a blank project through the one-file dialog keeps the sheet's name (Sheet 1),
  where several name the first sheet after their first file

- Kurve as a program (`desktop/`): two displays of different sizes are tested by no machine; no macOS build (there is no Mac to try it on); unsigned, so Windows warns before it runs; an update is said, not installed; a single column is not dragged between windows; two computers on one network folder are told of each other's saves when saving, not before; a project open in two
  windows is not possible (the window it is in comes forward). The cache is one person's, on one computer.
- Two displays: a graph (not a figure) and five tool windows (Results, Statistics, Help, the
  Overview, Discussion) can go into a window of their own; the worksheet, the History and the
  forms stay on the desk. A detached graph is a view: it zooms, pans and reads, but has no
  pointer tools, handles, labels to drag or right-click menu, and draws no fit draft or preview.
  A detached tool window's menus, pickers and dialogs open in the main window. The windows
  belong to this session: after a reload of the main window each asks to be reconnected, and
  reopening them with a project is offered one window per click (a browser opens one per
  click). Placing a window on a given display needs the browser to list the screens (the
  Window Management API: Chrome and Edge, after asking once); elsewhere it is dragged across
  by hand
- Formatted text has one level of raised and lowered characters (no script on a script, no
  sub- and superscript stacked; those stay in LaTeX), no bold or italic inside a text, and uses
  the browser's own superscript command (`execCommand`), which every browser still has
- Text with LaTeX: no matrices, arrays, aligned equations, `\newcommand`, or colours and sizes
  inside a text (the whole text has one colour and size); a legend's rows and a label's lines
  keep their spacing however tall a fraction in them is; the Help shows fractions and roots on
  one line (HTML), the graph sets them properly
- The legend: its entries are the spectra and the fit; there is no free line of text in it (a
  text pinned to the plot does that), and entries are typed over one at a time
- An axis title's own style is font, size, weight, slant, underline and colour; its place is
  the axis's (along it, or dragged)
- Moving columns moves whole columns of the Original view (not cells within a column, not the Processed
  view's); the colours of the interface follow DESIGN.md's rules, but the graph's own colours
  (data, grid, a colour picked for a label) are the figure's and are not checked
- Project Explorer: several items are selected in the tree only (not in the taskbar or the windows);
  their menu acts on graphs, sheets and their columns as above, not trend graphs' or matrices' own
  commands (they are moved and deleted together); it lists sheets, graphs and
  trend graphs, not columns (the worksheet does), so a column cannot be filed in a folder apart
  from its sheet; folders organise the tree only (they do not hide or
  show windows as Origin's active folder can); dropping on a folder imports and plots with the
  automatic choices only
- Error bars: X errors are fitted (orthogonal distance) in curve, peak and batch fits, not in a
  global fit, a band's area or a trend line; the residual panel shows residuals at the
  measured X, and the prediction band leaves the X errors out; a weighted
  fit uses the mean of upward and downward errors (X errors too); a derived spectrum has its source's carried
  error only, both ways; an X error's scale under a step that resamples X is the local slope
  between neighbouring points
- Scales: breaks only on linear and log10 axes; the right axis of double Y, the heat map's
  colour bar and trend graphs stay linear or log10; ln and log₂ axes are numbered in whole
  powers; the probability scales are the normal and the Weibull one (no logit). Dates are read
  year first and in UTC (no local time zone, no day-first or month-first dates), times of day
  as h:mm(:ss); the second Y axis needs a conversion one-to-one over the view, and is not drawn
  with double Y, a heat map or stacked panels

- Analysers' files: .TKA, Maestro's and the IAEA's .Spe and N42 (2006 and 2011) are read with
  their times and energy calibration; of an N42 file with several spectra the longest is read,
  and its FWHM and efficiency calibrations, regions and nuclide results are not; other text
  formats are read where their numbers make the longest block, and binary ones (CHN, CNF) not at
  all
- Energy calibration is a line or a parabola; there is no FWHM or efficiency calibration, and
  from peaks each one's channel must be given (a source's lines are not matched on their own)
- Counting statistics: the noise comes from the counts as recorded in the same row, so after
  smoothing it is overstated (peaks look a little weaker than they are), and after a step that
  changes the unit (normalizing) the finder falls back to measuring the noise; it is the
  background's √N at a peak's base, not a net-area significance
- Regions are typed, added from the view or a drag, and their edges dragged on the graph; the
  Fit window's finder has none
- Known lines name peaks by position, nearest first; a nuclide is then judged by the set of its
  lines (found, missing, their strengths when counted windows give areas), but a shared peak's
  counts are not divided between its nuclides, and a sum or escape peak is not recognised.
  Positions convert only among eV, keV and MeV
- Counting (the Integrate window's): the continuum under a line is a straight line through the
  channels at the window's edges (no step continuum, no fitted background); the emission
  probability is typed per window (or taken from nothing: a named line's intensity is not used yet);
  the efficiency typed or from the project's one curve (one detector and geometry a project), its
  error carried but not the emission's; no decay correction, no coincidence summing, no
  self-absorption. The resolution curve marks wide windows; the peak finder does not use it
- On the floating desk the worksheet and trend graphs minimise but never close (as tabs, every document closes and stays in
  the project); a closed panel
  shows no news in the taskbar (open threads show in Window › Tool windows and on the History's
  boxes); a formula reads columns of its own sheet by letter (one that has moved to another sheet
  is still read, and shown as `Sheet!L`, but cannot be typed so); sheets cannot be copied
  whole
- Fill writes numbers down one column: no text or date series, no fill across a row by a
  series, no Excel-style flash fill; random numbers come from a seeded mulberry32, fine for
  simulation, not for cryptography
- Plotting from the worksheet plots whole columns (no range of rows, no plot of a selection
  of cells), against an X column; a closed graph is closed for everyone who opens the
  project, and a viewer who cannot edit cannot open it
- Counts in tables: no exact test past two million tables, no Monte Carlo p, no McNemar–Bowker (larger square
  tables), no Cochran–Mantel–Haenszel (strata), no residuals table
- The linear model: no random effects, no transformations typed as a formula (log y, centring), interactions
  only none, every pair or every combination (not chosen one by one), powers of every number column alike; type III by
  dropping a term's effect-coded columns (with an empty cell this is not SAS's estimable-function type III); a design
  conditioned past about 1e12 has columns called aliased that exact arithmetic would still separate; contrasts one at
  a time (no joint F of several); the residual plots are the result sheet's columns plotted as any (partial residual plots
  apart); weights are a column's values only (no weights from the errors of a column); predictions are for the rows of the
  sheet with no response (not a sheet of new X); best subsets of numbers only (no factors), no stepwise selection
- Robust fits: Huber's and the bisquare's weights only (no least trimmed squares, no MM-estimator), started from least squares
  (so the bisquare can settle where least squares points it, with many outliers on one side); not with the X errors or
  constraints between parameters; the residual analysis and the outlier limit are worked out with the base weights, not the
  robust ones. Bootstrap intervals: percentile ones only (no BCa, no studentized bootstrap), of the fit on screen only (not a
  row of a fit of every column, not a global fit, not with the X errors); after a reload of a fit with Bootstrap ticked the
  bootstrap is not worked out again until the next fit or Another seed
- Comparing fits: curve-fit settings only (a peak fit is compared once written as a function); every setting fitted with the
  same weights over the same points (a setting's own range and weights are not used); nesting is found for the same model with
  parameters fixed, polynomials and the exponential decays (other special cases are not tested by F); Compare data sets shares
  every parameter or one, without constraints, and its F test of nonlinear fits is approximate
- Two- and three-way ANOVA: factors only (a covariate is the linear model's); the comparisons are of each factor's means
  (not of the cells, not Dunnett's or Games–Howell's); simple effects of one factor at the levels of another, averaged over a
  third; the interaction plot is of the first two factors ticked; a mean over an empty cell is left empty (no SAS-style
  estimable means)
- Repeated measures: two within factors at most and one between; the univariate tests with their corrections (no
  multivariate tests, Pillai's or Wilks'; no mixed model, so a subject missing a cell is left out, not modelled); paired
  comparisons of a within factor's levels by Bonferroni or Holm (none of the between factor's, no simple effects); the
  profile plot of the first group when there are two within factors and groups
- Power and sample size: two-sample t tests with equal variances only (no Welch), two proportions by the pooled z's normal
  approximation (no exact test), the χ² test from Cohen's w (not from a table of proportions); no power for repeated
  measures, the linear model, correlation or rank tests; the exact binomial test's size searched to 20 000 trials
- ROC curves: two groups only (no multi-class), the empirical curve (no binormal or smoothed curve, no partial area), DeLong's
  interval only (no bootstrap), Youden's cut-off only (no costs or prevalence), scores compared two at a time on the rows both have
- Correlation: no point-biserial, polychoric or distance correlation, no comparison of two r's, no matrix of p
  values on the graph; partial r over the rows complete in every column only
- Rank tests: exact p only without ties (with ties the normal approximation, as R; no permutation p); the
  Hodges–Lehmann intervals from order statistics (R's exact ones; Hollander and Wolfe's normal ones, where R solves
  for them), and none past two million differences; Dunn's comparisons for Kruskal–Wallis only (none after
  Friedman); KS's exact p counts ties as if there were none (as SciPy), so it is conservative there
- One-way ANOVA: one factor; Welch's F but not Brown and Forsythe's; Dunnett two-sided only, against one control;
  Holm without an interval; Games–Howell and Dunnett are worked out in the worker (a second or so for many groups);
  in the narrowest dock a comparisons table scrolls past its lower end
- Analyses: these kinds and those above (Statistics on columns, Frequency counts, Normality tests, Outliers); no weights, no
  statistics on rows, one column of groups; normality tests against the normal only (no other distribution's
  goodness of fit, no Chen–Shapiro); Shapiro–Wilk's p is Royston's approximation, high above about 0.3;
  Kolmogorov's p past about 4600 values is Pelz and Good's expansion (about nine digits); Dixon's Q is r₁₀ alone
  (not Dixon's r₁₁, r₂₁, r₂₂ for larger samples), and Dixon's p takes 7 ms, its critical value a fifth of a second;
  two-sample tests take the first two columns ticked in the sheet's order (no swap); proportions and Fisher's test
  read counts typed, not columns; NIST's StRD univariate sets are not yet in the bench (the host was unreachable when 2.1 was
  checked; exact rationals stand in); one table a kind (its report's other sections are text); an analysis
  being worked out by the worker is started again after a reload (the job is not stored); a result column has no lock
  of its own in its header (its tab has)
- Text cells: a categorical column's order is by hand with ↑/↓ (no drag); Group by is for a new graph (What it
  plots… keeps a graph's curves) and splits into derived columns, one a level, that do not follow new levels typed
  later; a categorical X is the whole column's levels (a curve's own range does not narrow the names); several files
  imported at once (a batch) keep their numbers alone; a formula reads a text cell as empty; the fill
  handle copies numbers only; a pasted block keeps its text when its fields are split by tabs (a
  spreadsheet's), else it is read as an import reads it. Rows are inserted and deleted whole, never
  cells shifted within a column; a comment attached to a point keeps its row number when rows
  above it are inserted or deleted; the sorted view is a view, so a value typed into it takes
  its sorted place
- Numbers across from an axis: on the top panel only when stacked; not across from a second X
  axis; a heat map's Y edge has none
- Help cannot be opened over a dialog (a dialog makes the desk inert), so the import wizard
  has no "?" of its own; their articles are in the contents. Articles have
  no pictures, and search matches words, not meanings
- A global fit shares a parameter's value, or makes it follow the series as a straight line or
  Arrhenius (no other law, no quadratic, not two series at once); a parameter cannot be tied to
  another parameter across spectra; it runs in a worker where the page can make one (a content
  policy that refuses blob: workers leaves it on the page, holding it for a large one), and stops
  at 900 parameters. It needs
  the template's peaks in every spectrum (not with the peaks found in each)
- Fitted peak labels are styled as a set (one font, colour rule and box for all); a label can
  be moved on its own but not restyled on its own. In a row along the top they can sit under
  the legend. A peak's name reaches a batch fitted from the template's peaks, not one fitted
  from the peaks found in each spectrum
- Peaks are matched across spectra by position alone, nearest first: two bands that cross
  along the series swap tracks. A marked peak's trend gives its position and the Y at its top,
  not an area (integrate it, or fit)
- Trend graphs have their own fixed style (not the Format pane), linear axes only, and plot
  every quantity against the one series variable of the project; *As a graph like any other*
  makes an ordinary graph of their numbers, a copy that later fits do not change
- Combining: a spectrum is held by its chip on a graph that is not in front, not from the live
  graph's legend or a worksheet column; a graph merged into another brings its spectra, their
  styles and its labels, not its axes, titles or format. Bringing in copies (a later change in
  the other project does not follow), and leaves behind fits, band windows, comments and
  trends; a computed column arrives as its values
- Figures: a panel spans only empty cells (it never pushes another aside), and spans are set
  from the panel's menu, not by dragging its edges; a figure cannot be a panel of another; X is
  shared by every panel or by the panels of a column (a panel spanning columns by its first), Y by
  every panel or by those of a row (by its first), not both ways at once; a shared range is the panels' data in the first panel's X units, and a panel in
  other units keeps its own; the text is small in every panel when the figure's columns are
  narrower than 400 px; a picture panel shows no readout until clicked
- Maps: the rows between two spectra are a straight-line interpolation; the side always spans
  the series (a Y zoom is not followed); contour levels are round numbers (about n), not
  values chosen one by one; a level whose lines have no stretch 60 px long goes unlabelled; a
  cut at one value of the series shows the nearest measured spectrum, not one interpolated. A
  map from scattered X, Y, Z is linear within Delaunay triangles (no smoothing, no kriging, no
  extrapolation past the points' outline), up to 20 000 points, its contour lines unlabelled, one
  map a curve, coloured on a linear scale
- Styling: the size legend is for the first spectrum sized by a column, in round values within
  its range; colour and size are read by
  recorded row, so a derived spectrum's points take its source's rows; a fill between two
  spectra is drawn only with overlaid spectra, and only between two spectra (not to a value or
  the fit); a spline can overshoot between unevenly spaced points; hatching is in the series'
  colour at one spacing; copying a picture needs a browser that allows images on the
  clipboard
- Histograms: bins of one width (no variable bins, no bins by quantile); a histogram is of one
  spectrum's Y or X, all its points (no range of rows). A distribution drawn over it is a normal,
  log-normal or exponential one, fitted to every value by maximum likelihood (no fit to the bins,
  no Weibull, gamma or mixture; its Kolmogorov–Smirnov p value is generous, as the parameters come
  from the same values; a Gaussian curve fit of the bins still works). Columns stand on zero (no
  other baseline); stacked columns are the overlaid column curves on the left axis, in the table's
  order, matched by X to twelve digits; their error bars, labels from a column and the readers'
  values are of each curve's own values, not of the stack. Names along X are typed per graph
  (the worksheet has no text cells), 60 X values at most, and are not drawn on a log or curved
  axis
- Charts of categories: a pie's slices take the scheme's colours by name (a slice has no colour of its own), its labels are one
  style, it has no 3D look and no slice dragged out by the pointer (a double-click pulls it by an eighth of the radius); a dot plot's
  dots are circles of the curve's symbol size; means, medians, sums and counts only (no geometric mean, no weighted mean), the
  median's interval from the order statistics at the level reached; a trellis is made once from Group by (a new level typed later is
  no new panel)
- Polar graphs: one radial axis and one angular axis (no second radius, no log radius, no radial axis turned to another angle than
  between two spokes), spokes every 30° (π/6, 50 gradians) whatever the zoom, the radius zoomed at the rim only (not about a point),
  a matrix's map by its nearest cell (no smoothing between cells); no annotations at a data place on it (pinned ones only), no
  wind rose (stacked bars by direction), no Smith chart
- Ternary graphs: symbols and straight lines (no ternary contours or filled regions, no zoom into a part of the triangle, no
  ternary error bars), the grid at tenths or fifths, a curve's B and C its own columns read in its rows (not from another sheet)
- Vectors: the automatic view covers the arrows' starts, not their ends (an arrow at the edge is clipped); one scale for every arrow
  of a graph by angle and length; heads of one size; no streamlines or vector fields from a matrix. Radar charts: forty polygons at
  most when each row is a polygon; no radar of a matrix, no axes turned or ordered by hand
- Statistical charts: control charts with 3σ limits only (no CUSUM, EWMA, moving average or Hotelling's T² chart, no limits other than
  3σ, no phase I and II, no runs restarted after a change), the rules Western Electric's or Nelson's (not chosen one by one); a Pareto
  chart of one column of categories (no second level, no "Other" gathered); Bland–Altman without a regression of the differences on
  the means (no proportional bias); forest plots of the fixed and DerSimonian–Laird effects only (no Hartung–Knapp, no REML, no
  subgroups, no funnel plot); Q–Q plots of five distributions with the location 0 (no three-parameter Weibull or gamma); the heat
  map's rows and columns by the clustering's linkage (not reordered by hand), its variables clustered on columns of data only
- Box and violin charts: one box per spectrum on the graph, in the table's order, or each split
  by a column of groups on the active curve's sheet (60 groups at most, numbers only, in
  ascending order: the worksheet has no text cells to name them; the grouping is set on the
  graph, not in Plot setup); no reordering but the table's; the names along X cannot be
  turned or styled apart from the tick numbers; a violin's bandwidth is Silverman's, not set;
  at most 5000 values scattered per box; no fit, annotations at data X or inset on them
- A step shown on a new graph makes a new column from the column (its source). Made from the
  source's processed data (a step that goes last), it follows every later change to the source's
  steps; made from its original data (a step that goes before others), it has copies of the steps
  before it, which do not follow. Curves are hidden per graph (each panel of a figure its own)
- Several graphs: the X zoom is linked, not Y or the pointer (panels of a figure link Y when
  they share it); there is no keyboard shortcut to step through
  the graphs (the browser keeps Ctrl+Tab); a picture shows no readout until it is clicked. A
  graph's annotations stay on it if one of its spectra moves to another graph
- A batch import reads each file with the automatic choices (the single-file dialog's
  overrides of delimiter, decimal mark and start line apply to one file). Each spectrum keeps
  its own header's fields, shown as rows of the worksheet (eight at most, read only), and the
  project's own metadata is the first file's
- Peak handles move centre, height, width and the shape (a pseudo-Voigt's Lorentzian fraction, a
  Pearson VII's m, a Fano's 1/q), by the pointer or the keys; a Voigt's two widths keep their
  ratio when its width is dragged, and their share is typed
- Ties are between the same parameter of two peaks; there are no free-form constraints between
  different parameters. A function of yours as a peak shape has no handle for its own extra
  parameters on the graph, and is not offered by the peak finder's seeding (it seeds the shape
  chosen in the list)
- Comments are plain text; a mention is said by a message while the project is open (no e-mail or
  notification outside the page), and only people the project knows by name can be mentioned. A
  proposal is a step's plain settings (lists, switches, numbers), not its anchors, reference peaks,
  pairs or code, nor a new step or another order of steps. What was read is kept per
  browser (a comment read on another computer is new here), and judged by the comments' times
- Surface fits: equal weights only (no weights from a column or a matrix), no X or Y errors, no bootstrap or robust surface;
  your formula of x and y with lines naming values is written into a matrix's formula on one line; the fitted surface as a
  matrix is a copy made when asked (a later fit does not change it); no 3D drawing yet (PARITY_SPEC 7.8: a map instead)
- Implicit fits: equal weights only (no weights, no errors per point in x or y), a circle, an ellipse or one formula (no conic
  in general, no implicit surface); an ellipse starts from the algebraic ellipse, and with points scattered by a good part of
  its shorter axis there can be a lower minimum nearby (give starts); a formula's foot is Newton's projection from the point,
  so for a curve that folds near a point the foot found may not be the nearest; a formula's curve is drawn by contouring over
  the points' box, 160 cells a side
- Shirley and Tougaard: in the peak fit worked out from the points in its range (a fit of every
  column from each column's own; refused when fitting every column together), Tougaard's from at most
  8000 points; the universal and three-parameter cross-sections only; no active Shirley–Proctor, no
  Shirley with a slope; a Doniach–Šunjić has a kink in its slope at α = 0, and an EMG's tail goes to
  higher x only. The self-deconvolution assumes Lorentzian bands and even spacing; no maximum entropy
  or Fourier deconvolution by a measured line shape
- Signal processing (wave 5): a transform of a length that is not a power of two goes by Bluestein's chirp (no mixed radix), a
  few times slower; X not evenly spaced is resampled by straight lines first (said), never transformed as it is (no Lomb–Scargle);
  filters are designed from an order and edges typed (no order found from a specification, as buttord; no Parks–McClellan; no
  filter typed as coefficients), and a step filters one column at a time; deconvolution is Wiener's (no Richardson–Lucy, no
  blind deconvolution); coherence and the cross-spectrum by Welch's segments only. Wavelets: Haar, Daubechies 1–20, symlets
  2–20 and coiflets 1–5 (no biorthogonal, Meyer or complex continuous wavelets, no packets, no transform of a matrix). The
  spectrogram is SciPy's, with no reassignment or synchrosqueezing.
- Interpolation: scattered points are gridded by Delaunay's triangles in straight lines (not Clough–Tocher's cubic or natural
  neighbours), a thin-plate spline up to 3000 points, or Shepard's weights within a radius; a smoothing spline's λ by GCV only.
- Calculus: Simpson's rule is in the analysis, not the Integrate window (whose windows measure bands); the fitted curve's
  integral is said in its dialog and the History, not in Results, the report or the CSV, and is worked out numerically for every
  model; no double integral over a matrix; LOESS is local parabolas in one X (no several X, no degree above 2).
- Many variables (wave 6): PCA on the covariance or the correlation (centred, unit variance or Pareto), with no rotations
  (varimax, oblimin), no factor analysis, no robust PCA, rows with a missing value left out (not pairwise), a matrix sheet's rows
  not read as observations; k-means with Euclidean distances alone, up to 200 000 observations, and hierarchical clustering of
  observations (not variables) up to 3 000, single, complete, average or Ward's linkage on Euclidean or 1 − r distances (no
  centroid or median linkage, no k-medoids, DBSCAN, mixtures or fuzzy clusters); linear discriminant analysis on columns only (no
  quadratic or regularised, no stepwise selection; curves through PCA's scores); PLS with at most 15 components, cross-validated
  by leave one out, contiguous blocks or venetian blinds (no Monte Carlo, no O-PLS, PLS-DA, kernel PLS or variable selection), a
  curve's response its value of the project's one series variable. Curves on different X are read on the first's X over the
  stretch they share. No Cox model, MANOVA or design of experiments (only if asked)
- Lifetimes: right-censored units only (none known to have failed between two times, none entering late), one distribution with a plot of its own (Weibull; no log-normal or exponential life fit with stopped units), no mixture of two ways of
  failing, no unbiasing factor for a modulus from few bars (ASTM C1239's); a threshold found has intervals from its standard errors, and none with a shape of 2 or less; median ranks give no intervals
- Making an analysis's result sheet holds the page for about 0.1 s (0.07 to 0.15 s measured), most of it drawing the sheet's
  columns; the work itself goes to the worker past its size
- The worksheet fuzzer's seed 1 (`tools/sheet-fuzz.mjs kurve.html 1`, step 61, on the version before text
  cells too): after an undo, a click and a value typed and held past the delayed save, the view scrolls
  back towards the undone cell and Enter enters the value without moving; found 07.11, not yet fixed
- Accuracy short of the plan's targets, each measured by `tools/ref-test.mjs` and the fuzzer and
  owned by a slice of `ux/spec/PARITY_SPEC.md`: the Kolmogorov–Smirnov p of a distribution over a
  histogram is Kolmogorov's series, 3e-2 off at 20 values (slice 2.2)
- The iterative fit (Levenberg–Marquardt with a numerical Jacobian) meets NIST's 27 nonlinear sets to
  6–11 digits with Fit control's tolerance at 1e-15 (5–10 at the default 1e-12); from NIST's first
  start MGH17, BoxBOD, MGH10 and Eckerle4 end in another minimum or none (right from the second);
  Lanczos1's standard deviations, whose residuals are the data's own rounding, cannot be had in doubles
- Models: 106 built in (Origin has about 200; not its electrophysiology and chromatography lists in full, nor models of
  several X or defined by a differential equation, nor a double logarithm), and polynomials of order 1 to 10; the normal and
  Weibull cumulative curves are the error-function step and Weibull growth, and the Cauchy cumulative the arctangent step;
  Planck's laws take X in nm or THz and Nernst's y in volts at 25 °C, as their formulas say; a polynomial is
  solved about the middle of its X (FIT2_SPEC 4.1), but with a coefficient fixed it is solved in
  powers of x, and far from x = 0 that is refused when the powers cannot be told apart; the
  guesses are measured heuristics (two or three decays from a grid of 16 decay times, a wave's
  period from at most 600 points), and a sketch shows typical values, not the data's; your
  functions have no kind of their own in the list yet
- What a curve uses: further Y axes for overlaid curves only (four at most: left, right, a third and a fourth), one right axis
  for all of them; with no other curve on the left axis the active curve is drawn there whatever its own; the readers (Reader,
  X–Y lines) read the left axis's curves only; stacked panels still put the active curve's panel at the top, so choosing a curve
  in a stacked graph brings its panel up; at 390 px four axes leave the plot about 110 px; a range is by rows or by X, not both
- Plot setup: a Z error is kept and read by the map's readout, not drawn (3D will draw it, PARITY_SPEC 7.8); a
  symbol's size is one per curve (not sized by a column there: Bubbles do that); a curve's colour there is Automatic or one of
  the scheme's eight (any colour is the Format pane's); a column of a graph's own processing given to another column only in
  What it plots… on that graph, and the X marks given to curves follow the grid (an X unticked that a curve still uses keeps it)
- Plot setup: a Y column cannot be made an X or error bars there (nor an X a Y): the worksheet's
  header menu changes those roles; a curve is a column (a graph cannot draw one column twice, as
  against two X columns); colour and size from a column are set here but styled in the Format
  pane; What it plots… is for a graph or a panel, not a whole figure (each panel has its own)
- Groups: a group steps through the graph's scheme from its first curve's place and through
  Kurve's lists of symbols and line styles (not lists of your own, as Origin's increment lists);
  the legend lists every curve of a group, not one entry for the group; groups are a graph's, not
  across the panels of a figure
- Remembered setups are this browser's, per project and sheet (not in the project, so a colleague
  starts afresh), the last one only (a look kept by name is a template), and only
  for a new graph (What it plots… starts from the graph)
- 3D graphs: a matrix's surface, points with a Z column (a symbol, a line, or a surface of triangles through them) and a waterfall of
  curves; on a graph of points a curve without a Z column is left out, and curves on another X than the active curve's are not drawn
  (as in an overlay); no lighting or shading, no transparency, no 3D bars or pies, no symbols sized by a column in 3D, projections on the
  floor only (not the walls), linear axes only, no error bars in 3D (a Z error column is kept and not drawn);
  the ranges are typed, not zoomed by the pointer; the painter's algorithm is exact for one surface seen from one side, so a surface
  that folds over itself can draw a far piece over a near one where their depths cross (not past 40 000 cells, where each pixel keeps
  the nearest); a mesh past 40 000 cells is every few rows and columns; a picture of a 3D graph not in front, and the
  window of its own on another display, draw it as an image; the readout names the cell, not a point between the cells' centres
- Templates: a curve is matched by its column's name, else its place (not by unit or by a pattern); the columns a curve reads
  beside its Y are found by name on its sheet only; a template keeps no annotations, titles, typed ranges or breaks (a template
  of a figure keeps its grid, not the panels' shared ranges); it is plotted into, not applied to a graph that exists (a saved
  style does that); a figure cannot be a kind's default; no template files (`.otpu`), and Origin's are not read
- Kinds with another column: a bubble's size and a colour come from one column per curve (no
  second size column for another curve on one Add: each curve's own is marked beside it); an
  error box needs both errors of a point, and a point with one is drawn with a bar
- Your functions: a derived value has no unit of its own (it is shown without one); a category is
  one word or phrase, not a tree; the organizer works on one function at a time
- Saved fit settings are a curve fit's (a peak fit's peaks are its own); a column's weights and a
  range in other X units are not carried. Following is the fit on screen's (not a batch row's), and
  it refits from the last values with the stored settings (formula starts are not measured again)
- Constraints: curve fits only (a peak fit has its ties); an equality's formula reads parameters,
  not the data; an inequality is between two parameters (not `a < 2*b`, not three at once); not
  with the X errors or a fit of every column together; a formula start reads the data's measures,
  not other parameters' starts
- The apparent fit: curve fits only (not a peak fit); log axes only (not a reciprocal or square
  root axis); not with the X errors; its axes are the graph's when it is fitted, kept with it
- Weights: counting is Neyman's χ² (σ² = y from the data, not the model), so it is biased a little
  low on counts of a few; a column's weights are not used with the X errors, nor by fits of every
  column; a global fit takes the Y error or counting only
- Related: copies taken out of a scan before 1.1.2027 do not say which; peaks, bands, selections, comments and copies brought from another project are not in it; a sheet's columns are selected only when they stand side by side
  (their error columns among them; else the first); a trend graph's sources are the columns its fits, peaks or bands are on; the one document in front at a time
- Tabs: Undo layout is this session's; a tab does not say that its document has unsaved work (a project is saved as a whole, DESKTOP_SPEC D.1); a
  second workbook in sight is a picture until pressed (one live grid); the pointer over a graph beside gives its values, not its points' tips or
  handles; a document is in one pane only (no two views of one graph); a tab is not pinned, a row of the Project Explorer not dragged into a pane;
  colour labels have no names of their own and are not in the report or the exports, a matrix book is labelled as a whole; one folder is shown at a time (not two together: pin what is to be compared), not with floating windows; Back and Forward are this session's and go to documents, not to
  the cell, zoom or panel one was in; the search finds names, not values or comments, and no column without a name
- A fit's curves as columns: no confidence or prediction limits among them; a fit of every column's rows are in the lists up to a dozen (past
  that, the active column's), and not drawn all at once; a column's own fit cannot be subtracted from the column itself (*Residuals* and
  *less its baseline* are that), only on a column made from it
- The fit in the worksheet: one pair per column, its own fit (or its batch row); the values are
  at the fit's points in range (no curve past them, no curve on a finer grid); `fit(B)` is a
  whole formula, never part of one; a derived column's fit has no rows to go in
- Find X/Y: the curve is searched on a grid of 1200 steps over the fit's range (400 for a column
  filled), so two crossings closer than a step are found only if the curve dips across; a touch
  counts only when typed to nine digits of the curve; X is searched within the fit's range only
  (Y is read anywhere); the errors are the delta method's, first order, and a touch has none; a
  column filled keeps its values when the fit changes; the values typed are not in the report
- Residual analysis: the leverage is from the Jacobian, so a curve's studentised deleted
  residuals are the first-order answer (exact for a model linear in its parameters); a fit
  with the X errors has none; the panel under the graph shows residuals against X only (the
  other views are in Results); the ANOVA's model row is against the uncorrected total, as
  Origin's NLFit (R² is the corrected comparison); no Durbin–Watson statistic; a global fit's
  row is analysed on its own points; the confidence level is the fit's, not chosen per graph
- Limits and digits are the curve fit's: a peak fit keeps its shapes' own bounds; Share stays
  in Fit every column… rather than the grid; digits change what is shown, not the numbers kept
  (the CSV and the copied table keep every digit), and a fit of every column takes the
  template's
- Fit control is the curve fit's: a peak fit and a global fit run with the defaults (400
  iterations, 1e-12); *1 iteration* is a Levenberg–Marquardt step (not with the X errors); the
  list of iterations keeps the last 200 rows, is this browser's alone and is not in the
  project; *Stop* is heard between slices, so an iteration slower than a slice ends first
- Where the file dialogs start: only where the browser has its own pickers (Chrome and Edge, Kurve opened as a page of its
  own); Firefox and Safari, and Kurve inside claude.ai's frame, open the browser's file box wherever the browser last opened one.
  Data files and project files each have one place (not one per project); a file dropped on the window is not remembered as a
  place
- Project files: a file is the project at the moment it was saved (the browser cannot keep a file
  in step with a project, nor watch one); opening one always makes a new project (Copy from another
  project merges); the file written again by Ctrl+S is remembered for the session only (after a
  reload the browser asks where once more); Firefox and Safari download each save; a file inflating
  past 512 MB is refused; Origin's `.opju` is not read
- Python is gone: a project made with it keeps each Python step's stored result, which cannot
  be run again or changed (it does not follow a change to its input)
- With the history off, nothing is recorded from then on, so a report or the original data's
  record has nothing for that time; the switch is per browser, so in a shared project each
  person's choice covers only their own changes
- The History wraps its lanes into bands across the view (a lane of a lower band shows a short
  line over its box for the original data), and zooms as a whole (no zoom to a part of it); past
  300 boxes a fast scroll can show a frame without the next boxes. Statistics lists 200 columns
  until asked for the rest
- Band integration uses the same windows for every spectrum on an axis (no per-spectrum
  shift of a window to follow a moving band), straight or level local baselines only (no
  curved local baseline, no Shirley), and the points inside the window (no interpolation to
  the exact edges); overlapping bands are integrated separately, not deconvolved, which is
  what the peak fit is for. Bands are shaded only in the overlaid and double-Y layouts
- The Overview's judgements (a spike's height, a flat background, 7 points for smoothing,
  5 below zero) are fixed thresholds; it describes the analysed spectrum only, not a batch
- A line joins its points in the order of X only where X wavers (each point within a few places of
  its sorted place, and no more than half as far back as forward); noisier, it is joined as recorded
  (or by X when asked). An angle past 360° is drawn as two parts on a linear axis: there is no
  periodic axis that runs on through 0°
- Double Y puts every other spectrum on one right axis; there are no free graph layers or
  per-panel settings in the stacked layout. An inset shows the graph's own spectra over a
  range, overlaid or offset, never in a heat map, and not another graph
- Annotations: no freehand lines; a polygon's corners are dragged one at a time (not typed), a
  curved arrow is one quadratic bend (no S-curves), and a box, ellipse or polygon cannot be turned;
  rich text is scripts and symbols only (no
  bold or italic inside a text, no nested scripts); snapping is text to text and to the plot's
  centre, and an arrow's head to data points; the keys move an annotation's body (not a corner,
  an end or a bend), and step through the graph's annotations in the order they are drawn
- Large data on screen: at a million points the whole curve draws in about 35 ms and a zoom into
  a part of it in a few (only the points in view are read when X runs one way; when it does not,
  every point is). The worksheet draws a screen of rows in about 14 ms however many there are;
  past 680 000 rows (15 000 000 px) its scroll bar stands for the rows in proportion, so one pixel
  of it is more than a row. Past 3000 points a curve is drawn per column of pixels, so two points
  within half a pixel are one symbol and a dashed line's dashes fall a little differently; the
  exports draw every point. A fit, the peak finder and the processing use every point, so a fit
  of 200 000 points takes seconds, run on the page
- Storage in this browser is IndexedDB, as large as the browser lets a page be (a share of the
  disk). Two tabs changing the same cell keep the later value, and other parts
  of a project (a graph's settings, the annotations) are put together whole, the later tab's
  winning; in a shared workspace (claude.ai) two colleagues' changes to the columns at the same
  moment still keep the later list. A browser with no IndexedDB keeps projects in localStorage,
  a few megabytes in all. A value typed into a column of a million rows is entered in about 70 ms;
  its check code follows a second or so later, and the record shows *working it out…* until it
  does; a processing step on that column runs again in full
- Undo puts back each part beside what came in since from another tab or a colleague: the columns
  cell by cell, lists of things with ids thing by thing, and any other part (the fit, the peak
  sets, the bands, a graph's settings inside one graph) whole, so an undo of a part another window
  changed since leaves that part as the other window made it, this window's change in it kept
- Seen once (24.12, the suite on a loaded machine), not explained: a value typed into a million rows and the page reloaded at once came back as it was before. 142 reloads after that, at every
  moment from the key to two seconds later, the machine slowed up to six times, one to four million rows, kept every value; odd-test's *a large project* now says whether the value was in memory
  when the page went, so the next time tells the typing from the store
- Rows of a sheet are sized together (every data row one height), not one by one; the label rows
  keep 22 px
- The worksheet draws only the rows and (past 40) the columns about the view; a fast scroll can
  show a frame of empty cells before the next are drawn. An axis title longer than its axis is cut off at
  the plot's edge
- Export: a PDF embeds the graph's own font from Fontsource (online: a font that cannot be
  fetched, a CFF one, a character outside its Latin subset and every EPS use the standard fonts,
  Helvetica, Times, Courier, Symbol); the font is embedded whole, not cut to the letters drawn
  (tens of kilobytes a face); a character outside Latin-1, Greek and
  common signs (Chinese, an emoji) is written as ? (the export says which); EPS has no
  transparency, so shading is mixed with white and hides what is under it, and its image of
  a heat map is hex, so large. A raster larger than the browser's canvas (about 16 000 px a
  side) is refused with a reason
- Fonts: web fonts come from Google Fonts, so offline only installed fonts show; an export
  embeds a web font only if it arrives within 10 s; a font is judged installed by its widths
  against two fallbacks, so one that measures exactly like one of them reads as missing
- Axes: an axis at zero or at a value stays at the bottom in stacked panels, and Y stays on
  the left with two Y axes; numbers turn 0°, 45° or 90° (Y: 0° or 90°); titles are dragged in
  pixels, so a resized graph keeps the offset, not the proportion. Breaks are a gap in
  proportion or at a place with a scale each side (a break's place is typed, not dragged), Y breaks
  only with overlaid or offset spectra, at most eight shown; the second axis is X only, sits
  across from the first and cannot be dragged, and a conversion must be one-to-one over the
  whole view
- A peak set follows its spectrum's processing, but not a change of the finder's settings made
  while another spectrum is analysed: "Every spectrum" applies them to all. Two identical
  spectra overlaid draw their labels on top of each other
- Worksheet formulas are whole-column (row by row, another row read by `B[i-1]`); there are no
  cell formulas, no relative formulas when filling right, no replace in find, and sorting never
  reorders the recorded data (by design)
- Workbook windows: one window a book, showing one of its sheets; the windows behind are pictures
  (their first 40 columns, scrolled by the wheel, not dragged; no selection shown); the Processed
  view shows the active column whichever window it is in
- Matrices: one grid a sheet (not several matrix objects in one, as Origin's), real values only (no complex), no 3D
  surface yet (PARITY_SPEC 7.8), no gridding of scattered points into one (5.7), a picture read as one channel or grey
  (not kept in colour); a formula reads x, y, i, j, constants and other matrices of the same size, cell by cell (no
  neighbours, no sums over a row); a matrix's graph draws it alone (no curves beside it, no readers, no cuts of it as a
  map of a series has), and the matrix window has no History box, no hidden or sized rows and columns, no fill
- Follow spots and Align scans (F.8b): shifts only (no turn, no stretch, no drift within one scan); no splitting or merging of tracks; a scan of another place crowded with faint spots is laid on the others about one time in forty; scans with one spot each can always be laid on each other
  (said); the time is the file's, when it was saved; past twelve scans each is compared with the next five; the heights' columns are the first 30 spots'; *Spots about* is the window's until the page is loaded again, and a pair closer than 0.8 FWHM is one emitter there unless both read as the usual shape
- Colocalization (F.8d): two scans at a time, on the same cells; light that leaks through a filter counts as shared; no answer for each emitter (Follow spots); without a pixel time r is 1 to 3 % low; the errors a little narrow with a handful of emitters; a matrix made by Process (smoothed, binned) has another noise than its values say; the plugin was not run beside it
- Local threshold (F.8c): a mask only (no position or width); a faint spot beside a very bright one can be lost, a structure's glowing edge is marked; Otsu's rule takes seconds past a few hundred cells a side with a wide circle (in the worker, no red while it is set); one radius for the whole scan; Fiji's plugin was not run beside it
- Spots of a size (F.8a): one size at a time, places and heights only (no width: a fit's flat background is wrong on a glow); TrackMate itself was never run beside it; the objective test's *Every emitter* and Spots still take the
  background as flat and dark, and on a glowing scan the first finds the glow (one emitter 6 µm wide on the real scan) and can take a minute
- Opening images (F.11): JPEG, JPEG 2000, Zstandard, WebP and LZMA inside a TIFF are refused (by name), as are complex values; makers' own formats (CZI, LIF, ND2; of an LSM or STK only what is plain TIFF, said), an OME set over several files and a pyramid's smaller levels are not read; of a GIF the first picture; 32 million values an opening, 16.8 million cells an image; an image's values are kept as numbers of 4 or 8 bytes each in memory, so several large stacks fill a project (a project file holds up to about 190 million 16-bit values)
- Fiji's menus on the matrix window (F.1): File has no Close, Revert or Import; Edit no Cut, Paste or Draw (Clear, Fill and Invert take an area, not a line, and make a new matrix);
  Image no Type or Show Info, its Overlay no Flatten (drawings, texts, bars and grids stay over the values; the picture saved is it), no images as overlay;
  Fiji's keys with Ctrl+Shift are taken by the browser, so Kurve takes them with Shift alone; the tools are Fiji's eleven and Kurve's two
  (no elliptical or rotated rectangle tool, selection brush or arrow); Edit › Selection has no Image to selection, a
  selection no stroke width or colour of its own, and one added to or cut from is cells' edges from then on (not the corners drawn)
- Analyze's rest (F.7): Set measurements has no decimal places, Invert Y or Display label; Redirect to is this session's; the Results measure every
  selection kept on the matrix, not a list built up press by press; Distribution of one column; Calibrate makes a new matrix (ImageJ calibrates
  the image in place) with ImageJ's functions but Rodbard's NIH Image one; a line graph is read from grey values (a coloured graph's lines by their
  channel), its curves joined as ImageJ joins them; a gel's bands are measured by Integrate, not the Wand on a picture of the plot; Synchronize
  windows follows images in the same units, open and not minimised; a text's size is the image's, one look a text
- Drawings on images (F.10): no rubber or brush, no pictures put on an image, no connectors that follow their shapes, one look a text; not carried to a graph made by Plot or to a matrix made by an analysis; the pictures of a stack a file each (no side by side). The bar is for images: graphs keep their own arrows, boxes and labels
- The stack's player: slices of different shape share scale and middle, so the shorter one leaves room above and below; a stack past 60 slices has its margins from 60 of them and can grow once
- Process › Binary (F.3): on a mask, a matrix of 0 and 255 only (ImageJ's 8-bit binary image; Make binary or Convert to mask makes
  one); Outline draws its line inside the objects, as ImageJ's documentation says (ImageJ's source read as written, with Black
  background, would draw it outside: not checked by running ImageJ); Make binary needs a threshold set on the matrix, else it opens
  Convert to mask's dialog (ImageJ's own picks one); the options are this browser's, as ImageJ's preferences are its computer's
- The rest of Process (F.4a): Salt and pepper on an 8-bit image only, from Kurve's seed (ImageJ's is not seeded, so its cells differ);
  AND, OR and XOR on whole numbers 0 to 65535 only (ImageJ changes nothing on a 32-bit image); no Shadows Demo, no 3D filters, no Show
  Circular Masks; Convolve's kernel typed (not opened from a file or saved); the Image Calculator always makes a new 32-bit matrix
  (ImageJ's in place and 8-bit results are not offered)
- Stacks (F.5a): one dimension of slices (no hyperstacks of channels, slices and frames together; a book's composite is its
  channels, its slices otherwise); a stack's slices keep each its own display unless All slices gives them one; no 3D Project, Montage to
  Stack, Insert, Stack Sorter or Magic Montage; the side views are of the slices as they are (stretched to scale only when evenly spaced in X's
  unit, no smoothing between slices), the range that of the slice shown; the 3D filters' radii are in cells and slices, 50 at most; Reslice not of a polyline or freehand line, nor of a hyperstack, its line ends whole pixels as ImageJ's (Line.x1…), its lines
  refused when they would leave the matrix (ImageJ reads 0 there, or stops at its edge), shown with its positions up (ImageJ puts the
  first slice at the top); Make Montage's labels drawn over the image, not into its values; Plot Z-axis profile's error from shot noise
  is not worked out for a line (its samples share cells); the slider steps whole slices (no wheel through them: the wheel zooms)
- Image › Transform (F.4b): Rotate turns about the middle only (no grid lines, no rotation of a selection alone); ImageJ's Bin median
  is ImageJ's (the value just below the middle one), Kurve's middle value beside it; positions after Bin are each block's middle, not
  ImageJ's calibration (which keeps its origin in pixels); no Scale (Kurve's Resample is Image › Adjust › Size…), Flip Z is Stacks › Tools › Reverse, no Results to
  Image; Duplicate copies one matrix (no stack's range of slices), as original data that does not follow
- Process › FFT (F.2): FD Math takes two square matrices of one power-of-two size, as ImageJ's; Inverse FFT
  inverts an FFT's own source (not FD Math's spectrum, and not a spectrum typed over); a transform of 4096 a side at most; an
  empty cell is filled with the mean before the transform (in ImageJ it makes every value NaN), said in the result's notes
- Objective test, Compare: two scans at a time; which scan is B and whether the same emitters are compared last as long as the page (the copy keeps the result); heights compare the light collected only at the same laser power,
  pinhole and time a cell, which Kurve cannot check; the same emitters are found from about six in both scans on, moved along the plane by any amount but turned by less than 5°, never mirrored; no saturation, no comparison of an xy scan with a depth scan
- Objective test, Power: scans of the plane only, three powers or more; the excitation taken as the theory's spot in the measured width; blinking, bleaching and a power typed wrong show as a large χ²/ν only; two objectives' series read one after the other (no comparison of the two curves)
- Objective test, every emitter: a pair closer than about 0.8 FWHM (or a faint one on coarse cells) reads as one long emitter, to be unticked; the ticks and the emitter chosen are the page's, not the project's (the copy
  keeps them); a flat background over each fit; the averaged spot read along the scan's axes only (no turned profile), light spread past about 3 FWHMs not seen, its widths without an error under four emitters; the trend across the field a slope and one round bowl, an emitter in two scans counted twice; the χ²/ν shown is the fit chosen's alone (the others are tried by choosing them)
- Objective test, one emitter: a spot taken as round with its centre on the line
  (off it, a Lorentzian or an Airy pattern reads too wide: Centre on the spot); the theory scalar, a point, an evenly filled lens, no
  polarisation, no refractive index mismatch (deep in diamond the axial width is longer), nothing for a turned line on a depth scan or for an
  edge; a shape needs X and Y in one unit, evenly spaced; its copy is a snapshot, not an analysis; encircled energy in the largest circle the shape
  holds, about the shape's own centre, not of a depth scan; projections along the scan's axes only (not along a turned shape's)
- qudi and ImageJ: qudi's classic (from January 2017; its files of 2015 to 2016, in micrometres and laid out differently, are not) and qudi-iqo-modules files are read (not qudi's HDF5 or NPY storage, a 3D scan, or a
  scan's pulsed or ODMR data); ImageJ's Measure, Find Maxima (its list of maxima: not the segmented image, the point selection
  or the count alone) and Plot Profile of a line, straight, segmented or freehand (no bent line wider than a pixel, no column
  average of a rectangle) on a matrix, not Analyze Particles, thresholds or filters; checked against ImageJ 1.54f's arithmetic
  written out from its source and Pillow's reading, as ImageJ itself (its jar) was not run here (`tools/ref/ij/IJRef.java` is
  ready for it). Spots: a Gaussian on a flat background (no Airy pattern, no measured PSF, no sloping background in a window), seeds
  from ImageJ's maxima only (a spot too faint to make one is not looked for, but one hidden in another's maximum is split off), at
  most three added a group; elliptical spots closer than their FWHM share their light ambiguously (round spots then); a scan's pixel
  time from qudi's headers (typed otherwise), count rates in c/s, counts/s or Hz, not kc/s
- Excel: `.xlsx` and `.xlsm` only (not `.xls`, `.ods`, nor one protected by a password or a zip64
  file); a formula's value as Excel last worked it out (a formula is never carried over or written);
  styles, charts, pictures, comments in cells and defined names are not read; a header is frozen
  rows of text or the line above the numbers (not a table's header row, nor a merged header over
  sub-columns); several sheets come in with the automatic choices (one at a time for the dialog's);
  the export writes values, names, units and comments, frozen, and nothing of the graphs; an HTML
  table pasted is the first table on the clipboard, a nested table's text joined to its cell
- Reading a file's columns (15.12): a header of
  numbers and numbers ("1\t0", "2\t3") longer than the data is taken for the data; an X in no order at all (not one way, not
  swept) is not taken as X; a column of a point before exactly three digits in a file of decimal commas, with no other proof,
  is read as thousands; a tab file of whole numbers with thousands commas and no decimal point anywhere is read as decimal
  commas (the dialog's Decimal setting puts either right); a file's siblings are found by its delimiter, columns, names and
  header fields, so bare two-column files of two sources are siblings (their decimal mark is still taken only from files that
  write the same marks)
- A file's header: of a file with several tables the longest is read, the others counted and said; a table whose counts run on in a line with X
  from a start and a step (Rigaku `.asc`, Bruker `.uxd`) comes in as columns of counts (FILES_SPEC F.5); a heading that is only a word or two on a
  line of its own is told from a note by what follows it; the worksheet's Header fields rows show eight at most
- Loops: no peaks marked without a fit, no bootstrap intervals, no fit of every sample together (a shared parameter) and no statistics over the samples; a fit's remarks are judged by fixed limits (LOOP_SPEC 9.5); no matrix or figure of several graphs, no column typed in the worksheet or computed by a formula, no points masked by hand (each said when saving); a column named after its file gives a Y axis title *file* until it is changed; the group's fields come from its first
  file's header only; the figures are named by group and field (no counter); into a folder only in Chrome and Edge (a .zip elsewhere); a loop lives in one browser until its file is sent; a `.kurveloop` is opened by a drop or File › Loops, not by a double-click (that waits for the desktop program); inside claude.ai's
  frame a page of its own may not be opened. Two samples on one figure with settings of their own per group are not possible: every group is treated alike but for what its header says
- Import settings read text, one Excel sheet, analysers' and JCAMP-DX files; not a whole workbook, SPC's, OPUS's or qudi's own formats; a first line
  typed is a line number (not "after the line that says…")
- Binary instrument formats other than SPC, OPUS and Princeton's SPE are not read, nor SPC's old
  format (before 1996) or its log block, nor an OPUS file's other blocks (one spectrum is read, the
  first of absorbance, single channel, interferogram), nor an SPE file's regions of interest or
  binning (its rows are read as they are) or a calibration unit other than nm; text exports only. JCAMP-DX is read but
  for files in pages (`##NTUPLES`, NMR), the forms of `##XYDATA` other than (X++(Y..Y)), and more
  than the first block with data of a linked file
- The preview pane serves a snapshot of the file, so `location.reload()` re-runs stale code —
  navigate to the file again after editing, or you will test the previous version
