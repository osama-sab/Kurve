# What is still missing, and what to build of it

The user's request of 2.1.2027, with sixteen screenshots of a desktop analysis program (its Statistics, Analysis, Worksheet and Tools
menus, a column's right-click menu, its plot gallery and its tool strips): *"look at these images and find what is missing in kurve,
what we should prioritize, what we should keep and what we should leave"*.

This plan is the answer. Every command in the screenshots was looked up in Kurve: in its menus (`menus-after.txt`) and inside its
dialogs, where most of them turned out to be, by each dialog's own help. What is missing is sorted into three priorities. What Kurve
already does its own way is kept. What does not belong in Kurve is left, with the reason. Built so far: [C.1](#c1).

## 1. How it was counted <a id="1-how"></a>

Each item of the screenshots, leaf by leaf (a submenu's commands, not the submenu), against `kurve.html` on this branch as of 1.1.2027
(commit 78f621e). ✓ Kurve has it; ≈ Kurve has it another way, named beside it; — missing. A command shown twice (Sort Columns by Label is
in the worksheet's menu and in the column's) is counted twice. *Peaks and Baseline* was not opened in the screenshots and is not counted:
it is Kurve's strongest part (the peak fit, the finder, twelve backgrounds). The second tool strip (a colour, a column's role, set values,
statistics, recalculate, templates, a new sheet) is in Kurve's menus and tool row entire, and is not counted item by item.

How each missing command should behave was read from its public documentation and from the method's own papers (§9).

## 2. Where it stands, counted <a id="2-count"></a>

**245 commands: 182 in Kurve as they are, 25 another way, 38 missing.** Of the 38, 6 are the third priority's, built when someone asks (§5), and 32 are left
(§7). When it was first counted, in the morning of the same day, it was 149, 28 and 68: the first priority brought twelve, the second eighteen and three more that had been there another way.

| Screenshot | Commands | ✓ | ≈ | — | Of the missing, built / left |
|---|---|---|---|---|---|
| Statistics | 54 | 50 | 3 | 1 | 0 / 1 |
| Analysis: Mathematics, Data Manipulation, Fitting, Signal Processing | 51 | 43 | 3 | 5 | 2 / 3 |
| Worksheet | 24 | 14 | 8 | 2 | 0 / 2 |
| A column's right-click menu | 24 | 22 | 2 | 0 | 0 / 0 |
| Plot gallery | 47 | 30 | 5 | 12 | 3 / 9 |
| Tools | 26 | 8 | 2 | 16 | 1 / 15 |
| Tool strip | 19 | 15 | 2 | 2 | 0 / 2 |
| **All** | **245** | **182** | **25** | **38** | **6 / 32** |

What this says: statistics, fitting and signal processing are all but whole, and one dialog in Kurve often does what takes a menu of
eight items there. The worksheet had every reshaping command but lacked small everyday ones (Cut, number formats, copying columns to
another sheet), and has them since. The real gaps were elsewhere, and the first priority closed them: a formula could not be drawn as a curve, a loop's area not be
measured, points not be picked by drawing round them, spectra stored as rows not be plotted as they are, and a published curve not be read off a picture.

### Each screenshot, command by command <a id="2-list"></a>

**Statistics.** Descriptive: Statistics on Columns ✓ (Column statistics…); Statistics on Rows ✓ (C.10); Cross Tabulation and Chi-Square ✓
(Contingency tables…: Pearson's χ², Fisher's exact, McNemar); Discrete Frequency ✓ and Frequency Counts ✓ (Frequency counts…: bins, or
each distinct value or text); 2D Frequency Counts/Binning ✓ (C.11); Distribution Fit ✓ (the histogram's fitted normal, log-normal,
exponential, Weibull and gamma, with the Kolmogorov–Smirnov distance); Normality Test ✓ (Shapiro–Wilk, Lilliefors, Kolmogorov–Smirnov);
Correlation Coefficient ✓ and Partial Correlation ✓ (Correlation…: Pearson, Spearman, Kendall's τ-b, partial r); Grubbs ✓, Dixon's Q ✓
(Outliers…). Hypothesis tests: one-sample, paired and two-sample t ✓ (t tests…); one- and two-sample variance ✓ (Variance tests…; on one sample since C.1: the count had it wrong);
one- and two-sample proportion ✓ (Proportions…); two-sample and paired t-test on rows ✓ (two, C.10). ANOVA: one-way ✓, one-way and two-way
repeated measures ✓ (with Mauchly, Greenhouse–Geisser and Huynh–Feldt), two- and three-way ✓. Nonparametric: one-sample and paired
Wilcoxon ✓, sign test ✓, two-sample Kolmogorov–Smirnov ✓, Mann–Whitney ✓, Kruskal–Wallis ✓ (with Dunn's comparisons), Mood's median
✓, Friedman ✓; the three combined dialogs for k independent, paired and two independent samples ≈ (the same tests, one dialog each).
Survival: Kaplan–Meier ✓, Cox model —, Weibull fit ✓ (C.12). Multivariate: PCA ✓, k-means ✓, hierarchical clustering ✓, partial least squares ✓
(under Regression), discriminant analysis ✓. Power and sample size: all eight ✓ (Power and sample size…: t tests one, two and paired,
one and two proportions, one and two variances, one-way ANOVA). ROC curve ✓.

**Analysis.** Mathematics: Interpolate/Extrapolate Y from X ✓ and Interpolate/Extrapolate ✓ (Interpolate…: straight lines, three cubic
splines, Akima, PCHIP, a smoothing spline, extrapolation only when asked; a fit's *Y at X*); Trace Interpolation ✓ (C.3); Interpolate Z from
XY —; 3D Interpolation —; XYZ Trace Interpolation —; Set Column Values ✓; Simple Curve Math ✓ (Scale and offset, Column arithmetic);
Normalize Columns ✓; Simple Column Math ✓; Differentiate ✓; Integrate ✓; Polygon Area ✓ (C.3); XYZ Surface Area —; Average Multiple Curves ✓
(Average columns…, interpolated onto one X). Data manipulation: Subtract Reference Data ✓ (a reference column, interpolated, scaled by
hand or fitted); Reduce Duplicate X ✓; Reduce by Group ≈ (Pivot table…, Reduce rows…); Reduce to Evenly Spaced X ✓ (Resample…).
Fitting: linear ✓, linear with X errors ✓ (orthogonal distance), polynomial ✓, multiple linear regression ✓, nonlinear curve ✓, implicit
✓, surface ✓, exponential, single peak and sigmoidal ✓ (106 models), Compare Datasets ✓, Compare Models ✓ and Rank Models ✓ (Compare
models…: AIC, AICc, BIC, ΔAICc and Akaike's weights over any number); Simulate Curve ✓ and Simulate Surface ✓ (C.2). Signal processing: Smooth ✓,
FFT filters ✓, IIR filter ✓ (Digital filter…: Butterworth, Chebyshev I and II, elliptic, Bessel, FIR), STFT ✓ (Spectrogram…), FFT ✓
(FFT, inverse, power spectrum), continuous wavelet ✓, decompose ✓, reconstruction ≈ (the decomposition gives each level's share, which
add up to the column), multi-scale DWT — (of images), wavelet denoise ✓, wavelet smooth ≈ (denoising), convolution ✓ (and
deconvolution), coherence ✓, correlation ✓ (cross and auto), Hilbert transform ✓ and envelope ✓ (Envelope…: the transform itself, the
amplitude, phase and instantaneous frequency), Decimation ✓ (C.13).

**Worksheet.** Sort Range ascending, descending and custom ≈, Sort Columns ≈, Sort Worksheet ≈ (the view is sorted; rows are put in a
new order only as *A sorted copy*, by up to three keys); Sort Columns by Label ✓, Clear Worksheet ✓ (C.7); Worksheet Script —; Worksheet Query ≈
(Filter, a view); Copy Columns to ✓ (C.7); Split Columns ≈ (Split by groups: a group's levels or every n rows, side by side); Append ✓; Split
Worksheet ✓ (C.7); Split Workbooks —; Pivot Table ✓; Stack ✓; Unstack ✓; Remove/Combine Duplicated Rows ✓; Reduce Columns ✓ (C.10); Reduce Rows ✓;
Transpose ✓; Convert to XYZ ≈ (Stack columns; a matrix's *To columns*); Convert to Matrix ✓ (From columns, From XYZ points: Delaunay,
thin-plate spline, Shepard); Conditional Formatting ✓.

**A column's right-click menu.** Plot ✓; Cut ✓; Copy ✓ (with the names and units, or the digits as shown, by *Copy as*); Copy Columns to
✓ (C.7); Paste ✓; Insert ✓; Delete ✓; Clear ✓; Remove Links ✓ (an analysis's *Cut from its data*, a formula's *Keep values only*); Set As ✓ (Use as); Set As Categorical ✓;
Set Column Values ✓; Fill Column with ✓; Sort Column ✓ (the view); Sort Worksheet ≈; Sort Columns by Label ✓; Normalize ✓; Frequency
Count ✓; Statistics on Column ✓; Hide/Unhide ✓; Move Columns ✓; Format Cells ✓ (C.6); Conditional
Formatting ✓; Properties ≈ (name, unit and comment typed in the label rows; *Its history and processing…*).

**Plot gallery.** 2D: Line ✓, Scatter ✓, Line + Symbol ✓, Function ✓ (C.2), Bar ✓ (columns, stacked, to 100 %), Pie ✓ (with a hole), Area ✓,
Multi-Y ✓ (up to four Y axes), Multi-Panel ✓ (figures), Zoom ✓ (Inset, with its lines to the region), Box ✓, Grouped Box ✓, Violin ✓,
Histogram ✓, 2D Kernel Density ✓, Scatter Matrix ✓ (C.11), Probability ✓ (Q–Q plot, a probability axis), Pareto and QC ✓, Contour ✓, Heatmap ✓,
Vector ✓, Ternary ✓, Stock —, Bridge Chart —, Profile ≈ (a map's profile at one X; a scan's Plot profile), Smith Chart —, Windrose —,
Radar ✓, Polar ✓, Parallel Plot —, Trellis ✓ (Plot setup's panels by a group), Double Y Trellis —, Cluster ≈ (panels by a group, each its
own scales with Share X and Share Y off), Row-wise ✓ (C.5). 3D: Line + Symbol ✓ (3D points), Function ✓ (C.2), Vector —, Bar —, Surface ✓, Ternary —,
Tetrahedral —, Waterfall ≈ (the waterfall layout, in 2D), Multi-Y —, Walls and Ribbons —. Templates: your own ✓, a library shipped with
the program ≈ (Styles). Recently used ≈ (*Plot like last time*).

**Tools.** Options ✓ (Preferences); System Variables —; 3D OpenGL Settings —; Protect Project ≈ (*Lock original data*; no password);
Audit Log ✓ (the History's log, the original data's record and its check code); Fitting Function Builder ✓ (New function…); Fitting
Function Organizer ✓ (Function library…); Theme Organizer ✓ (Styles); Import Filters Manager ✓ (Import settings…); Package Manager —;
Custom Menu Organizer —; Virtual Matrix Manager —; a script function builder and its samples — (two); a LabVIEW link —; a group folder's
place and manager — (two); Transfer User Files ✓ (C.14); Palette Editor ≈ (Colour scheme…); Digitizer ✓ (C.9); Video Builder —; MATLAB, R, Rserve,
Python and Mathematica consoles — (five).

**Tool strip.** Pointer ✓, Zoom in ✓, Zoom out ≈ (Show all, the wheel), Screen reader ✓ (X–Y lines), Data reader ✓, Data selector ≈ (a
curve's Range…, Integrate's windows, a fit's range), Regional data selector ✓ (C.4), Mask ✓, Draw data —, Text ✓, a table on the graph ✓ (C.8), Arrow
✓, Line ✓, Rectangle and ellipse ✓, Pan ✓, Equation ✓ (LaTeX in any text), a graph in the graph ✓ (Inset), Layers —, a picture on the
graph ✓ (C.8).

## 3. Decisions proposed <a id="3-decisions"></a>

1. **Kurve's way stays where it is a choice, and the names people bring find it.** Rows are sorted as a view and put in a new order only
   as a copy, because every step, mask and selection refers to the row as recorded. A filter is a view. Processing is a step in the
   History, never an edit. One dialog covers a family (t tests, power, proportions) rather than a menu item per variant. Someone who
   looks for *Paired t-test*, *Rank models* or *Hilbert transform* by that name finds the command, opened on that choice (C.1).
2. **The first priority is what a physicist meets in a week**: theory drawn over data, loops, picking points off a graph, spectra stored
   as rows, numbers shown with the digits wanted, a table of results on the figure, and a published curve read off its picture. The
   second is the rest of the table and statistics work; the third waits until someone asks.
3. **Its place in the plan: before versions and AutoSave** (VERSIONS_SPEC), taken 2.1.2027 (the user: *Coverage_spec should come before the
   Autosave*). C.1 first, then the first and the second priority; the third still waits until someone asks.
4. **Lifetimes come in; the Cox model stays out.** Survival analysis was left until asked. Two of its methods are physics: the strength
   of a brittle material and the breakdown field of an insulator are read as Weibull distributions, and parts tested until they fail, some
   still working at the end, need Kaplan–Meier (C.12). The Cox model's regression on covariates is medical, and stays out until asked.
   *Taken 2.1.2027, with the go-ahead for the second priority.*
5. **No code.** Consoles for other languages, a worksheet's scripts, building functions in code, packages and custom menus stay out: Kurve
   runs no one's code (the user removed Python), and its recipes, loops, templates and saved settings do the repeating.
6. **Every number against a reference**, as every analysis in Kurve is: SciPy, R, statsmodels, shapely, lifelines, matplotlib, each used
   to make fixtures and never copied from. Each slice says which.
7. **Charts for other trades are left**: stock, bridge, wind rose and Smith charts; and 3D bars, 3D ternary, tetrahedral, walls and
   ribbons, which Kurve's own 3D renderer would draw at great cost for few users.

## 4. The slices at a glance <a id="4-glance"></a>

| Slice | What | Priority | Replaces (—) |
|---|---|---|---|
| [C.1](#c1) | The names people bring find their commands | 1, first | (the 28 ≈) |
| [C.2](#c2) | A formula as a curve, and made-up data | 1 | Function, 3D Function, Simulate Curve, Simulate Surface |
| [C.3](#c3) | Loops: their area, and points along them | 1 | Polygon Area, Trace Interpolation |
| [C.4](#c4) | Picking points by drawing round them | 1 | Regional data selector |
| [C.5](#c5) | Rows as curves | 1 | Row-wise |
| [C.6](#c6) | How numbers are shown | 1 | Format Cells |
| [C.8](#c8) | A table and a picture on the graph | 1 | the table, the picture |
| [C.9](#c9) | Reading a published curve | 1 | Digitizer |
| [C.7](#c7) | The worksheet's small commands | 2 | Cut, Copy Columns to (2), Sort Columns by Label (2), Clear Worksheet, Split Worksheet |
| [C.10](#c10) | Across columns | 2 | Statistics on Rows, t-tests on rows (2), Reduce Columns |
| [C.11](#c11) | Many points, many variables | 2 | 2D Frequency Counts, 2D Kernel Density, Scatter Matrix |
| [C.12](#c12) | Lifetimes and strengths | 2 | Kaplan–Meier, Weibull Fit |
| [C.13](#c13) | Decimation | 2 | Decimation |
| [C.14](#c14) | Your settings in one file | 2 | Transfer User Files |
| [C.15](#c15) | A graph in motion | 3 | Video Builder |
| [C.16](#c16) | Three more plots | 3 | Parallel Plot, Double Y Trellis, 3D Vector |
| [C.17](#c17) | A scan at given points, and a surface's area | 3 | Interpolate Z from XY, XYZ Surface Area |

## 5. Slices <a id="5-slices"></a>

Every slice ends as every slice does: its drive and flow through the interface (each new menu item, button and field clicked once), its
numbers against the reference named, the suite green, CLAUDE.md, DESIGN.md, the Help and `menus-after.txt` brought up to date, one undo
step for each change of the project, and nothing non-finite saved as anything but null.

### Priority 1

**C.1 The names people bring find their commands.** <a id="c1"></a> Search… (Ctrl+K) and the Help's search find a command by the names
other programs give it, and open it on the choice the name means: *Paired t-test* opens t tests… on Paired; *One-sample test for variance*
Comparing spreads… on one sample; *Rank models* Compare models…; *Hilbert transform* Envelope… on the transform; *STFT* Spectrogram…;
*IIR filter* Digital filter…; *Cross tabulation* Contingency tables…; *Simple curve math* Scale and offset; *Reduce by group* Pivot table…;
*Subtract reference data* Column arithmetic… on a reference; *Zoom plot* Inset; *Trellis* and *Cluster plot* Plot setup's panels by a
group; *Fit linear with X error* Curve fit… with *Include the X errors*; *Worksheet query* Filter; *Split columns* Split by groups…. The
words are never shown, as the fit models' search words (`kw`) are not; one table holds them, each with the command and the choice.
**Checks**: every name of the 28 ≈ and of the ✓ filed under another name, typed into Search, lands on its command with its choice made
(a flow types each); a name that means two commands lists both.
**Done 2.1.2027.** All the names of the sixteen screenshots that Kurve has an answer to (176, `tools/flows/names.txt`) were typed first: 123
found their command in the first place, 53 did not, among them *STFT*, *Hilbert transform*, *Convert to matrix* and *Axis break*. All 176 do now. Beyond the
plan: each of the 106 fit models by its own name; what only a right-click offers is listed; a command that cannot run now says why, and Enter
runs no other in its place. Typing them also found that a test counted as there was not: *One-sample test for variance* opened a dialog that
needs two columns. It is built (a column's SD against a value, by χ², with the SD's interval), checked against 40-digit arithmetic.

**C.2 A formula as a curve, and made-up data.** <a id="c2"></a> *Plot › New graph › From a formula…*: y = f(x) typed in the worksheet's
formula language (`compileExpr`: named values on lines above, pi and e, every function), with parameters typed beside it (a = 2.5, tau =
3e-6) and changed with the graph live, over an X range; drawn on the graph in front or a new one. Also a curve x(t), y(t) over t (a loop,
a Lissajous figure, a spiral) and r(θ) on a polar graph. The curve is a column that follows its formula: plotted, exported, analysed and
fitted like any other, its points as `fitCurve` places them (even, doubled until straight lines between them are within a thousandth of
its height). *Made-up data* (Analyze › Fit tools › Simulate…): a model of the library or a function of yours at parameters typed, at the
X of a column or an even grid, with noise if asked (normal of an SD, or counts by Poisson, from a seed as the fills' random numbers) into
a sheet: data whose answer is known, to try a fit on. The same for z = f(x, y) into a matrix (a formula or a surface model), drawn as a
map or a 3D surface. **Checks**: the curve equals the formula at each point to rounding; the sampling's thousandth; a parameter changed is
one undo step and redraws; a seed gives the same noise, and the noise's mean and spread are right over 10⁵ points; a column and a matrix
survive saving and opening; a fit to noise-free made-up data returns the parameters to 1e-9.
**Worked out against the code (2.1.2027).** One dialog for the family, *Plot › Formula curve…*: y of x, a model of the library, x and y of t, r of θ,
z of x and y. Left the formula, each name in it a parameter with a field and a slider; right the graph itself, with the curve on it, drawn as one
types. It starts from what is in front: the graph's range and units, and a name such as *tau* or *A* from its data, as the fit's starts are. OK
makes it an analysis without inputs (kinds `func` and, for a matrix, `funcz`): its sheet holds X and Y, its settings the formula, so undo, the History,
the report and the project file have it already, and *Formula…* on the curve's right-click opens it again. *Analyze › Fit tools › Simulate data…* is the same
dialog opened on a model with noise. What to look out for, and what is done: a theory curve must not change the Y title of measured data
(it has no say in the automatic title) nor become what the next command works on (the measured column stays active); a pole leaves a gap, not a line
across; θ is in radians in the formula whatever the graph is numbered in; a loop leaves the curve out and says so.
**Done 2.1.2027.** As worked out. `tools/cover-test.mjs` the formula at every point, the sampling's thousandth, poles, the noise's mean and SD over 100 000
points, eleven models made and fitted back to 1e-9; `tools/flows/formula.mjs` the story, 1440 to 390 px. Left: noise on a curve in t; a theory curve in a loop (L.2's
format would need a formula column).

**C.3 Loops: their area, and points along them.** <a id="c3"></a> A hysteresis loop (B against H, polarisation against field,
magnetisation against field), a cyclic voltammogram or a sweep up and down is a curve whose X goes out and back. *Analyze › Calculus ›
Enclosed area…*: the area inside it by the shoelace formula over its points in order, signed by the direction it runs (anticlockwise
above zero), per cycle when X is swept several times (the cycles split at the turning points, as the import's `sweepLike` finds a sweep),
each cycle closed from its last point to its first with the gap said; a curve that crosses itself (a figure eight) has each lobe's signed
area and their sum; the error from the points' error bars carried through the sum, as a band's integral carries it; the unit X·Y, or none
when either is missing (`unitFor`'s rule). The Help says what the area means for the common pairs: field in A/m and flux density in T give
J/m³ lost per cycle. *Interpolate…* gains **Along the curve**: points evenly spaced along the path (by its length, with X and Y each scaled
by its range, or by the points' order), in straight lines, a spline in the length, or PCHIP; n points, or n per cycle; into X and Y
columns, so a loop's two branches stay two and loops of different runs can be averaged point for point. **Checks**: areas against
shapely's for random simple polygons; an ellipse of 2000 points gives πab to 1e-6; a square loop gives 4·Hc·Ms exactly; the sign turns with
the direction; a figure eight's lobes; three cycles found in a swept file; a loop starting on its descending branch; along the curve against
SciPy's `splprep`/`splev` and straight lines by length.
**Worked out (2.1.2027).** What is hard is not the sum but where a cycle begins. X turns where it has come back by more than a fiftieth of its range, so
jitter makes no turns. Three ways to cut are tried: from a highest X to the next, from a lowest X to the next, and from the X it started at to where it
passes it again the same way. A magnetisation curve measured from zero runs its first branch once, outside the loop: cut at the starting X it
would not close. So of the cuts whose ends meet (within a twentieth of the range in X and Y) the one that leaves the fewest points out is taken, and with none
that closes the one that closes best, its gap said. What is left over is said too. A curve that crosses itself is taken apart at its crossings, each lobe with its own sign;
lobes under a hundredth of the largest are noise where two branches lie on each other, counted in the sum and not in their number. Beside the area each
cycle gives where it passes Y = 0 and X = 0 going each way, which for a hysteresis loop are the coercive fields and the remanences.
**Done 2.1.2027.** As worked out, and *Each cycle on its own* along the curve, so that cycles can be averaged row by row. Areas to 5 parts in 10¹⁶ of exact
fractions, lobes as shapely's faces with their winding numbers, points along as SciPy's splprep (`tools/ref/loop_fixtures.py`); 400 random sweeps of one to
five cycles, half with jitter, every cycle found (`tools/cover-test.mjs`); `tools/flows/hysteresis.mjs` the story. *Definite integral…* and *Interpolate…* say so
when an X goes out and back, as both put the points in the order of X. Left: a cycle is found from X alone, so a curve of several turns in X that is one closed
shape is one only when its ends meet (*The whole curve as one* says it by hand).

**C.4 Picking points by drawing round them.** <a id="c4"></a> A *Lasso* tool on the graph's row beside Mask: drawn freehand or clicked
corner by corner round points; those inside (of the curve in front, or of every curve with Ctrl) are selected (Shift adds, Alt takes
away), counted in the status bar, and their rows selected in the worksheet. Their right-click: Mask, Restore, Copy (with names and units),
To a new sheet, Fit only these. The Mask tool takes the lasso's shape as well as its rectangle. **Checks**: inside or not against
matplotlib's `Path.contains_points` for random polygons; on a logarithmic, a reversed and a right axis; the rows right after sorting,
cropping and averaging steps (each point's recorded row); one undo step.
**Worked out and done 2.1.2027.** Drawn round points of another curve than the one worked on, nothing would be selected by the rule above, and nobody would know why:
the curve with most points inside is taken then, and becomes the one worked on. A hand closes a loop past its beginning, so the part gone round twice counts as
inside (the winding number, where matplotlib and Photoshop's rule leave it out). The Mask tool keeps its box: masking what a lasso holds is one key (Delete) away,
so it needs no second shape. *Fit only these* masks the others, one undo step, where a fit could have kept a list of rows of its own: a mask is seen, and counts for
the statistics too. The selection is this session's and no undo step. 129 136 of 200 000 points taken in 0.25 s. `tools/flows/lasso.mjs` the story. Not on pies,
polar, ternary, radar and 3D graphs, box charts and maps; in stacked panels the top one alone.

**C.5 Rows as curves.** <a id="c5"></a> A sheet whose rows are spectra (kinetics, a time-resolved series, a plate reader, a camera's
lines): *Plot › New graph › Rows as curves…* takes the rows chosen (all, a range, every nth) as curves against X from a row (the first, the
column names read as numbers, or one chosen), each named by the first column, which can be the series variable (a time, a temperature).
Made as a sheet turned round that follows its source (as an analysis's sheet does, marked *the rows of …*), so steps, fits, batch fits and
maps work on it unchanged. The import offers it when a file's first line is numbers running one way and the rest are rows of the same
length. **Checks**: a file of 200 rows by 1024 wavelengths plotted, drawn as a map and fitted in a batch; a cell of the source edited
changes its curve; names and the series from the first column; the import's offer.
**Worked out and done 2.1.2027.** Two kinds of file need two places for X: with an empty corner or units in the names the first line is the columns' names; with a word or a
number in the corner (*Time (s), 400, 405…*) the import reads the wavelengths as the first row. The dialog looks at both and is right on each; numbered repeats
(*run 1 … run 9*) and tables whose every row rises are not offered. The corner's words name what the rows are. The graph is drawn in the dialog as it will be;
past 40 curves a map against the key is the suggestion, its side the key and its colour bar the quantity (a series' map can have a title on its colour bar now).
Eight curves or more go along one range of colours. *Every 3rd row* counts curves, not the row of X. 200 curves of 1024 points made and drawn in 1.5 s. The sheet
follows its table; its settings are changed from its tab. Found on the way: a result sheet that grew columns put them at its end; they are in order now.
`tools/flows/rows.mjs` the story. Left: one key column (not two), and at most 2000 curves.

**C.6 How numbers are shown.** <a id="c6"></a> A column's *Number format…* (its menu, and for the columns selected): automatic (as now),
a number of decimals (0 to 15), of significant digits (1 to 17), scientific (1.23 × 10⁻⁴ or 1.23E-4), engineering (the exponent a multiple
of three). It changes what is shown, never the value: the formula bar shows every digit, the CSV keeps every digit, the xlsx writes the
format with the number, and a workbook's formats come in with its numbers. **Checks**: each format on 0, a negative, 1e-300, 1e300, an
empty cell, a text cell (left alone); saved and opened; an xlsx out read by openpyxl with its format code; an xlsx in keeps its decimals.
**Worked out and done 2.1.2027.** Powers of ten as a spreadsheet writes them (1.23E-4): a cell is narrow, and the graph has its own way. Rounded from the number's exact
value, half away from zero, checked against Python's exact decimals for 343 numbers in 20 ways from 5e-324 to 1.8e308 (`tools/ref/numfmt_fixtures.py`); openpyxl reads
Kurve's workbook with the codes meant, Kurve reads openpyxl's. What is shown is one thing and the value another wherever a cell is used: the value box, typing over,
copying and finding take every digit (finding takes both). Result sheets and computed columns too; labels taken from a column on a graph follow it. Per cent, fractions
and optional decimals of Excel's (0.0##) are not taken over. `tools/flows/digits.mjs` the story.

**C.8 A table and a picture on the graph.** <a id="c8"></a> *Figure › Annotate › Table*: a fit's parameters with their errors and units,
and the statistics chosen (R², reduced χ², n), as a table on the graph that follows the fit (refitted, it changes; out of date, it says so),
or a block of a sheet; in the graph's text style, dragged and sized, and in every export as text (searchable in a PDF and an SVG).
*Figure › Annotate › Picture*: a PNG, JPEG or SVG on the graph (the sample, the setup, a logo), kept in the project and drawn in every
export. **Checks**: the table's values are Results' to the digit after a refit; the exports hold them as text; a picture survives saving
and opening; a picture past 5 MB is refused in words.
**Worked out and done 2.1.2027.** The table keeps no numbers: it says what it shows and is worked out each time it is drawn, by the functions Results and the worksheet write
with, so it cannot differ from them (0.07 ms a table). A curve fit: the parameters ticked with units and errors, derived values, the formula (all 106 models' turned into the
graph's own typesetting), the statistics; a peak fit: a line a peak; cells: up to 12 columns and 40 rows, their digits the columns' number formats. Values line up at their ±. An
out-of-date fit is said in the table, in an exported figure too. A table or a picture keeps to the corner it stands in, so a longer number or another figure size pushes
it inwards, never out; a new one goes where it covers the fewest points, a wide one in smaller letters. On every kind of graph, in panels, in every export. A photo larger than
2400 points a side is brought down rather than refused; what is then still past 5 MB is. A project's pictures are shared by its copies and undo steps, never copied, and go with
the last annotation that shows them. Found on the way: numbers in a graph were measured with the font's own figures and drawn on the screen with the page's fixed-width ones,
which in a font that has both (Inter) put them up to 6 px beside their place; an export was right. A loop leaves both out and says so: a table's fields follow a sample when
loops fit ([LOOP_SPEC 9](LOOP_SPEC.md#9-fits)). `tools/flows/tables.mjs` the story; 1 185 hostile settings in `tools/safe-test.mjs`.

**C.9 Reading a published curve.** <a id="c9"></a> PARITY_SPEC 9.5, brought forward. A picture of a graph (a file or pasted) behind a graph
window; each axis set by two points on it (linear or logarithmic, either way round), a picture that is turned or skewed set by three
points; points picked by clicks or traced along a colour with a step; into a sheet of X and Y named and united as typed, plotted over the
user's data; the picture kept with the sheet, so the points can be checked and moved later. **Checks**: graphs Kurve draws of known
curves, exported as PNG at three sizes and two turns, read back within a pixel; logarithmic axes; a traced curve against its formula.
**Worked out and done 2.1.2027.** *File › Curve from picture…*, a window of its own and not a picture behind a graph: one marks on the picture, zoomed to its pixels, and the
graph comes after. Three steps: the picture (a file, a drop, Ctrl+V); two ticks of each axis, clicked and typed, a click going onto the tick beside it; the curves, each by its
colour or by clicks. **Four marks are enough for a turned and a skewed picture** (not three points and a setting); what the turn is, is said. A line is followed through the
picture as the best way along its colour, so a crossing line, a legend's sample or the gaps of a dashed one do not lead it astray, and its thickness is taken off at a narrow
peak; symbols by their middles, also where a line joins them; points clicked, moved, selected and deleted afterwards, with a glass on the pixels and an undo of their own. Out comes an
analysis's sheet that keeps the picture (*Change settings…* opens it with everything marked) and a graph, or the points on a graph of the user's, named and with the marks' scales. **Measured** on 13
pictures drawn by matplotlib (three sizes, turned 1.7° and 90°, skewed, logarithmic, a grid, dashed in a JPEG, symbols with and without lines;
`tools/ref/graph_fixtures.py`): a line's points lie 0.003 to 0.05 px from the curve in the middle, 1.3 px at worst (the JPEG); all 31 symbols found, the worst 1.1 px off; the ticks' values within a pixel's
share. Kurve's own graph, exported and read, gives its curve back. **Left**: a loop along its colour (by hand, or in two boxes), polar and ternary graphs, a photograph of a bent page, the axis' numbers read by
themselves (they are typed: a wrong one would be silent), bars. `tools/flows/readcurve.mjs` the story; 375 hostile settings in `tools/safe-test.mjs`; `tools/cover-test.mjs` C.9.

### Priority 2

**C.7 The worksheet's small commands.** <a id="c7"></a> *Cut* (Ctrl+X: copied, then cleared, one undo step; refused in words on a
computed column). *Copy* with a choice: values, with names and units, every digit. *Copy columns to…* another sheet or workbook, new or
there, values or their formulas: a copy, never a link. *Sort columns by* name, unit, comment, a header field, or the values of a row: each
X kept first with its Ys; the columns move, nothing else. *Clear sheet*: the values, keeping names and roles, or everything; asked first.
*Split into sheets* by a group's levels or every n rows, each sheet named after its level. *Keep values only* for a column with a formula,
as a matrix has. *The rows shown, to a new sheet*: a filter's result kept. **Checks**: each one undo step and a record entry where values
change; the rows' recorded identity kept; a split's sheets add up to the whole.
**Done 2.1.2027.** *Edit › Cut* and *Copy as* (*Names and values*, *Digits as shown*; *Copy* gives every digit already); *Data › Columns › Copy columns to…* and *Sort columns…*, *Data › Sheets › Split into
sheets…* and *Clear sheet…*, *Data › Filter › Rows shown to sheet*; *Copy to sheet…* and *Keep values only* in a column's menu. Numbers in names are ordered by their value (*5 K, 5.5 K, 10 K, 100 K*). Two things decided on the
way: a copy of some of the rows takes the values alone, since a background subtracted from part of a curve is another background (the message says that the steps stayed behind); and a split goes into a workbook of its own unless told
otherwise, as twenty tabs in the row of the sheet one works in are in the way. `tools/flows/columns.mjs` the story, `tools/cover-test.mjs` C.7.

**C.10 Across columns.** <a id="c10"></a> Replicates stored side by side. *Statistics on rows…*: for the columns ticked, each row's n,
mean, SD, SE, median, minimum, maximum, sum (as chosen) as columns that follow their inputs. *Reduce columns…*: every n columns merged (by
the mean, the sum, the first) or every nth kept. *Tests on rows…*: in each row two sets of columns compared by Welch's, Student's or the
paired t, with the difference, its interval and p, and p adjusted over the rows (Holm, Benjamini–Hochberg). **Checks**: against SciPy's
`ttest_ind` and `ttest_rel` along rows and statsmodels' `multipletests`; missing cells (n per row); 10⁵ rows in the compute worker.
**Done 2.1.2027.** *Analyze › Statistics › Descriptive › Statistics on rows…*, *Hypothesis tests › Tests on rows…*, *Data › Reshape › Reduce columns…*. Each row's numbers and tests against exact fractions at 50 digits (4e-16 on t, 2e-15 on p), p
adjusted against statsmodels. The two sets are told from the columns' names (*ctrl 1…4*, *drug 1…4*) and can be ticked otherwise; a text column names the rows. Found on the way: the import took *ctrl 1* for the X of its sister columns whenever its
values happened to rise all the way, as they do in a sorted table. Three columns or more in a row with one name and another number each are repeats of one measurement now, and none of them is an axis. `tools/flows/replicates.mjs` the story.

**C.11 Many points, many variables.** <a id="c11"></a> *2D frequency counts…*: X and Y counted into a grid of bins (each axis by the
histogram's rules or typed) as a matrix of counts, probability or density, drawn as a map, with the two histograms beside it if asked.
*2D density…*: Gaussian kernels (a bandwidth per axis by Scott's or Silverman's rule, or typed) on a grid, and the points coloured by their
density. *Scatter matrix*: every pair of the columns ticked as a figure of small scatter plots, each diagonal its histogram, r in the
corners if asked; also from Correlation…. **Checks**: counts against NumPy's `histogram2d` (its last edge included); the density against
SciPy's `gaussian_kde` to 1e-12; each panel's points equal its columns; 10⁶ points in the worker.
**Done 2.1.2027.** One command for both, *Analyze › Statistics › Descriptive › 2D distribution…* (counts in a grid of bins, or a smooth density), drawn at once in the same undo step; from its report *Map with histograms* (a figure of three)
and *Points by density*. *Plot › Plot selected › Statistical › Scatter matrix*, and the button of a correlation's report: up to six columns, a square of graphs with the histograms on the diagonal, r in each pair. Counts exactly NumPy's. On a
cloud far from zero SciPy's density is itself 5e-13 off 40 digits, so the reference is the sum in 80 bits, which SciPy has to agree with: Kurve is 7e-13 off at worst on the grid and 2e-15 at the points. A million points are counted in
under a second and their density takes some 15 s in the worker. `tools/flows/clouds.mjs` the story, `tools/cover-test.mjs` C.11.

**C.12 Lifetimes and strengths.** <a id="c12"></a> Times to failure, or strengths at failure, some stopped short (still working when the
test ended). *Analyze › Statistics › Lifetimes › Kaplan–Meier…*: the survival curve as steps with Greenwood's interval, the median and its
interval, stopped units marked; groups compared by the log-rank test. *Weibull analysis…*: the shape β (the Weibull modulus) and scale η by
maximum likelihood, stopped units included, and by median-rank regression (Bénard's ranks), with intervals, the B10 life, on Weibull paper:
a new axis scale, ln(−ln(1 − F)) against ln t, beside Probability (%); a threshold (three parameters) if asked. The histogram's fitted
distributions gain Weibull and gamma. **Checks**: against R's `survfit` and `survdiff`, lifelines' Weibull fitter with stopped units, and
SciPy's `weibull_min.fit` without them; Bénard's ranks to their formula; β and η recovered from 10⁴ simulated samples within their
intervals 95 % of the time.
**Done 2.1.2027.** *Analyze › Statistics › Lifetimes › Kaplan–Meier…* and *Weibull analysis…*, each drawn at once. lifelines could not be built here (one of its parts ships no wheel), and R is not installed: the references are exact
fractions and 40 digits, with statsmodels' survival functions and SciPy's fit of censored data agreeing, and the numbers R prints for its *aml* data and NIST's handbook for ten failures of twenty (1.7208 and 606.5280). Found by simulation
before the default was chosen: of 10 000 samples of ten units, the 95 % interval from the standard errors held the tenth's life 88.5 % of the time, the one from the likelihood 93.7 %; the likelihood's is offered first. The interval of a
threshold found is from the standard errors, and there is none with a shape of 2 or less. On the way: a file with one column lost its name when that had more than one word (*Strength (MPa)* became a note and the file's name took its place)
and got channel numbers for an X; a logarithmic axis of less than a decade had no numbers; and a group of curves can now be *one colour*, each of a type of its own, as points with their line and limits are. `tools/flows/lifetimes.mjs` the
story, `tools/cover-test.mjs` C.12, `tools/ref/life_fixtures.py`.

**C.13 Decimation.** <a id="c13"></a> *Data › Clean › Decimate…*: every nth point kept after a low-pass filter at the new Nyquist frequency,
run forwards and backwards so nothing is delayed (as SciPy's `decimate` with `zero_phase`), a step in the History that warns when it takes
away a band. **Checks**: against `scipy.signal.decimate`; a sine above the new Nyquist frequency gone, one below it kept.
**Done 2.1.2027.** *Data › Clean › Decimate…*: one point in n after the filter, the mean of each group, or nothing. SciPy's own `decimate` was not taken as it is: its Chebyshev filter is of even order and passes a level 0.05 dB too low, twice,
so that everything, a constant too, comes out 1.1 % smaller. Kurve's is of order 9 with a ripple of 0.01 dB, which keeps a level exactly and a slow wave to 0.2 %. Error bars are carried through the filter, and equal the scatter of the points
kept to 2 % on 200 000 simulated points. The first n is measured from the narrowest clear band; a band left with fewer than four points is said. `tools/ref/decimate_fixtures.py`, `tools/cover-test.mjs` C.13, `tools/flows/settings.mjs`.

**C.14 Your settings in one file.** <a id="c14"></a> Preferences' *Export your settings…* and *Import…*: what this computer keeps of yours
(your functions, saved fit settings, import settings, styles, templates, colour schemes, preferences) as one file, to carry to another
computer or give to a colleague; an import lists what is new, what differs and what is the same, and adds or replaces as chosen.
**Checks**: out and back in unchanged; a name that clashes is asked about; no project's data is in it.
**Done 2.1.2027.** Preferences › *Your settings*: *Save to a file…* and *Load from a file…* (not *Import settings*, which is the name of how files are read), or the file dropped on the window. The file goes without a loop's picture and the names of
the files it was made from. Loading lists new things ticked, things of the same name that differ with three ways (mine, the file's, both), the same ones counted; preferences one by one and not ticked; *Undo* takes all of it back. Tried with 775
hostile parts (`tools/safe-test.mjs`), which found that a style, a template or a fit setting out of any file, a project's too, could hold a part of the wrong kind and throw when used. There are no colour schemes of one's own to carry. Found on the
way: *New graphs on another display* had been kept as a yes or a no and never took effect. `tools/flows/settings.mjs` the story.

### Priority 3

**C.15 A graph in motion.** <a id="c15"></a> A graph stepped through the series (each spectrum in turn over the rest in grey, a map's cut
moving, a stack's slices) saved as a video (WebM through the browser's recorder, MP4 where the program can) or as numbered PNG frames; the
frame rate and the series' value in the title chosen. **Checks**: each frame equals the still export at that step; the video's length.

**C.16 Three more plots.** <a id="c16"></a> Parallel coordinates (each row a line across the columns' axes, coloured by a group or a value;
beside PCA). Panels by a group with a right Y axis each. Vectors in the 3D box (from X, Y, Z and dX, dY, dZ). **Checks**: each drawn from
known data; each in every export.

**C.17 A scan at given points, and a surface's area.** <a id="c17"></a> *Values at points…*: a matrix read at the X and Y of a sheet's rows
into a column (nearest, bilinear, or a thin-plate spline through scattered points): a scan at its emitters' places, a map at the samples'.
*Surface area…*: the area of z(x, y) by two triangles a cell, X, Y and Z in one unit, over the matrix or a selection, for topography.
**Checks**: bilinear against SciPy's `RegularGridInterpolator`; a plane's and a spherical cap's areas against their formulas.

## 6. Kept as Kurve does it <a id="6-kept"></a>

The ≈ are kept (28 when counted first; three became ✓ with C.7 and C.12). Each is either Kurve's way on purpose, or a command inside a larger dialog; C.1 makes
them findable by their other names.

- **Sorting and filtering are views** (the worksheet's three sorts, Sort Worksheet, Worksheet Query): the recorded row is what steps, masks,
  selections and the record refer to. A new order is made as a copy.
- **Processing is steps** (Simple Curve Math, Subtract Reference, Reduce Duplicate X, Evenly Spaced X, Normalize): seen in the History,
  each checking its own work, undone one by one, run again on new data by a loop.
- **One dialog for a family**: the three combined nonparametric dialogs, t tests, variances, proportions, the eight power analyses.
- **Figures instead of free layers** (Cluster plot, Profile plot, Zoom plot): panels with shared or own axes, insets and the readers.
- **Another name for the same thing**: Split Columns is Split by groups; Convert to XYZ is Stack columns; Reduce by Group is the pivot
  table; wavelet reconstruction and smoothing are in decomposition and denoising; a column's properties are its label rows; the palette
  editor is Colour scheme…; the audit log is the History's log with the original data's record; a project is protected by *Lock original
  data*, not a password; recently used is *Plot like last time*; the shipped template library is Styles.

## 7. Left, and why <a id="7-left"></a>

- **Code, and reshaping the program** (11): the MATLAB, R, Rserve, Python and Mathematica consoles, a worksheet's script, building
  functions in code and their samples, the package manager, custom menus, system variables. Decision 5; Kurve's menus are laid out once
  for everyone (FRAME_SPEC).
- **That program's own machinery** (5): 3D OpenGL settings, virtual matrices, a LabVIEW link, a group folder's place and manager. Kurve
  has no such parts; a shared folder of functions and templates may come with working together (PARITY_SPEC wave 11).
- **Charts for other trades** (4): stock, bridge, wind rose, Smith chart. A Smith chart comes if someone measuring in radio frequencies asks.
- **3D drawn at great cost** (5): 3D bars, 3D ternary, tetrahedral, 3D several Y, walls and ribbons. Decision 7.
- **Rare** (4): 3D interpolation of values in space, trace interpolation of XYZ points, two-dimensional wavelets of images, splitting a
  project into several workbooks at once.
- **The Cox model** (1). Decision 4.
- **Layers** (1): free layers were decided against (PARITY_SPEC decision 6); figures, insets and several Y axes do their work.
- **Drawing data by hand** (1): points made up by clicking are data nobody measured. A background's anchors are placed by hand already,
  and a published curve is read by C.9.

## 8. The order <a id="8-order"></a>

C.1 at once. Then the first priority in the order C.2, C.3, C.4, C.5, C.6, C.8, C.9: each of them alone gives the user something, and
the later ones build on nothing before them, so the order can change at a word. The second priority after the first, in the order of
the table; the third when asked. All of it before versions and AutoSave (decision 3). Both priorities were done on 2.1.2027; next are versions and AutoSave. Fits in loops ([LOOP_SPEC 9](LOOP_SPEC.md#9-fits)) come
after the first priority (the user, 2.1.2027: the missing features first); C.8's table is built so that its fields can follow a loop's sample later.

## 9. Sources <a id="9-sources"></a>

- The sixteen screenshots of 2.1.2027, and each missing command's public documentation for what it does.
- Kaplan, E. L. and Meier, P. (1958), Nonparametric estimation from incomplete observations, *J. Am. Stat. Assoc.* 53, 457–481;
  Greenwood, M. (1926), the variance of the survival curve.
- Weibull, W. (1951), A statistical distribution function of wide applicability, *J. Appl. Mech.* 18, 293–297; Bénard, A. and
  Bos-Levenbach, E. C. (1953), median ranks; IEC 61649 (Weibull analysis); ASTM C1239 (the strength of advanced ceramics).
- The shoelace formula for the area of a polygon; Scott, D. W. (1992), *Multivariate Density Estimation* (the kernels' bandwidth).
- The references for the checks: SciPy, NumPy, statsmodels, R's survival package, lifelines, shapely, matplotlib, openpyxl.
