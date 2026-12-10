# UX rework changelog

One entry per Phase 4 slice: what changed, which finding it answers, and the measured effect.
Before-and-after screenshots are in [`evidence/slices/`](evidence/slices/) (`<slice>-before-…`
and `<slice>-after-…`, 1366×768, light and dark, taken by `tools/ux/shots.py`). Task re-runs
are in [`evidence/logs/slices/`](evidence/logs/slices/) (taken by `tools/ux/tasks.py`).

## Slice 1: design tokens and the colour and contrast pass

**What changed** (CSS, and the default curve colours):
- **Sizes became tokens** (UX_SPEC §3.5, `spec/TOKEN_MAP.md`):

  | Kind | Before | After |
  |---|---|---|
  | Type sizes | 17 | 6: `--fs-cap` 11 · `--fs-tab` 12 · `--fs-body` 13 · `--fs-title` 14 · `--fs-head` 16 · `--fs-hero` 20 px |
  | Spacing values | 36 | 8 steps: `--sp-1` … `--sp-8`, 2 · 4 · 6 · 8 · 12 · 16 · 24 · 32 px |
  | Radii | 13 | 3: `--r-s` 4 · `--r` 6 · `--r-l` 8 px |

- **Left raw, each justified** in TOKEN_MAP.md:
  - 3 sizes: the font sample, the symbol picker's glyphs, the x² button's script.
  - 5 radii: pills and round shapes.
  - 5 spacing values: hairlines and two layout offsets.
  - 10 colours: the colour picker's gradients, checkerboards, the export page.
- **Offsets tied to a padding moved with it**, so no sticky footer floats: the two sticky
  footers, the windows' search bars and the menu's search box.
- **States:**
  - Disabled controls are drawn with `--ink-off` words and a dashed edge, where before they
    were faded to opacity .40–.55.
  - Pressed has its own fill, `--press`, and an inset shadow.
  - On a menu highlight, shortcuts and arrows take the primary ink.
- **Words on filled status shapes** (step numbers, badges, the warning dot, the danger button)
  use `--on-fill`, and badges sit on `--badge`.
- **The default curve colours** are the validated eight hues, in worksheet order.
  - The analysed curve keeps its colour and is drawn heavier.
  - The older "Distinct hues" scheme is the same hues, and is hidden from the list.

**Findings it answers:**
- **The token audit** (Phase 3): 21 font sizes and 196 colours, as the plan counted them.
- **Contrast** (Phase 3 measurements):
  - White on dark mode's status fills read at 1.8–2.0:1.
  - White on light mode's badge read at 4.2:1.
  - Secondary words on highlights read at 5.4–6.9:1, where 7:1 is needed.
  - Disabled words were faded by an amount that depended on the control.
- **The curve palette:** the old default failed the colour-blind check in both themes.
  - Teal against green: ΔE 8.5 even for full colour vision, in light.
  - Violet against periwinkle: ΔE 5.0, in dark.

**Measured effect:**

| | Before | After |
|---|---|---|
| `tools/contrast-test.mjs` | 133 checks, all passing; 24 of the new checks fail on the old file | 189 checks, all passing |
| Text on status fills (step numbers, badges) | 1.8–4.2:1 | 6.5–8.1:1 |
| Disabled button, as drawn | faded by opacity | 6.1–6.9:1, opacity 1 |
| Curve palette, worst adjacent pair (light / dark) | fails: normal vision 8.5 / 5.0 | colour-blind ΔE 9.1 / 8.4, normal vision 19.6 / 19.3 |
| T1 re-run (1366×768, light and dark) | 7 clicks, 59 keys | 7 clicks, 59 keys: unchanged |

- **No task got worse.** No task's path changed: this slice changes what things look like,
  not where they are.
- **Tools, after the slice:**
  - fit, pipe, parser and tex tests: all pass.
  - odd-test: 51 of 51.
  - sheet-fuzz, seeds 1 and 2: clean.
  - Duplicate-function check: no function is declared twice.

## Slice 4: menu and toolbar restructure

**What changed** (`ux/spec/menus-after.txt`, UX_SPEC §3.3; DESIGN.md, Menus and the toolbar):
- **The menu bar**: File, Edit, Data, Plot, Analysis, Statistics, Spectroscopy, Window, Help.
  - Math is gone: its tools are Analysis › Mathematics and Analysis › Smooth and filter.
  - **Spectroscopy** is new: the Overview, cosmic-ray spikes, background, Find peaks, known
    lines, the X-axis tools and the corrections, which were spread over five menus.
  - New graph moved from Window to Plot. Copy from another project (once "Bring in…", in four
    places) is in File and the Explorer's project menu.
  - Edit gained the worksheet's Copy, Paste, Clear and Find, and the two Copy commands that
    were in Export.
  - Items show only when they can apply: Fit every column…, Batch results, a trend graph, the
    second axes' pages, the inset, and Python (under Analysis › More until a project uses it).
  - The labels are the spec's ("Original" and "Processed" for raw and final, "column" for
    spectrum in the menus, "saved style" for format, "Drop lines", "Two Y axes").
  - Moving along the bar opens the next menu only after the pointer rests 150 ms on its name.
- **The toolbar**: Explorer │ Import, Export │ Undo, Redo │ Zoom … Shape │ Show all │ Reverse X,
  Log Y, Grid.
  - The switches are off until there is data.
  - Comment shows only in a shared project; alone, it is the right-click's *Add here › A
    comment here…*.
  - Raw / Final / Compare is on the graph window's own bar as **Original · Processed · Both**,
    beside the same menus as the menu bar (Data, Plot, Analysis, Statistics, Spectroscopy).
  - The plot-type and layout lists went to Plot and a curve's right-click.
  - Residuals went to the Fit window and Analysis › Fit.
  - Add peak is a button in the peak fit's part 2.
- **Right-click menus**:
  - Each holds what belongs to the thing clicked, then Add here, then Format graph…, Copy the
    graph as a picture and Export (the File › Export list).
  - A curve's menu now needs a click on the curve; elsewhere the plot's menu has Add here
    inline. It used to give the active curve's menu wherever you clicked.
  - Graph ▸, Several spectra ▸, Font ▸, Legend ▸, Find peaks and Integrate bands left the
    graph's menu (all are in Plot, Analysis or Spectroscopy).
  - The axis menu leaves the outward offset and the edge across to the Format dialog.
  - The column menu has Use as ▸ (X, Y, Error bars, Other data) and Active.
  - The cell menu follows UX_SPEC's order.
- **Help** cites the new paths (every `MP(…)`, `DOC_MENU`, the toolbar, export and saved-style
  articles).
- **One route added to the spec**: Window › Graphs › *A figure of panels…*, beside Combine
  graphs…. Phase 1's T9 looked for the figure dialog under Window; without it, T9 would have
  gained a wrong turn when New graph moved to Plot.

**Kept for later slices, on purpose:**
- The approved removals (R1 Graphite, R2 the one-band example, R3 the steps as JSON, R6 all
  graphs as one figure) are slice 7's.
- The processing tools keep their names until slice 3: Remove a region, Sort by X, Subtract or
  divide by another spectrum, Average with other spectra.
- Derivative, as a new column… stays beside Derivative… until slice 6 merges them.
- *Report* and *Histogram* have no ellipsis, unlike the spec's names: both act at once.
- *Format graph…* carries no "Double-click": a double click on the plot shows all the data.

**Findings it answers:**
- **Phase 1 T1**: *Export the figure* was the last item of a 116-item right-click menu, off the
  screen at 1366 × 768.
- **T2**: crossing the menu bar opened a menu by itself.
- **T6**: Statistics › Histogram made one histogram for three selected columns.
- **T9**: *A figure of panels…* was found under Window only by searching.
- **The Phase 2 inventory**:
  - six routes to copy from a project, four names for one export, three menus for integrating;
  - spectroscopy mixed into the general path;
  - plot type, layout, Raw/Final/Compare, Residuals and Add peak on the toolbar.

**Measured effect:**

| | Before | After |
|---|---|---|
| Menu bar items (crawl) | 320 | 272 |
| A curve's right-click: rows / items | 28 / 116 | 12 / 45 |
| The plot's right-click: rows / items | 20 / 98 | 14 / 27 |
| The fit curve's right-click: rows / items | 25 / 102 | 9 / 31 |
| The X axis's right-click: items | 68 | 54 |
| `tools/ux/menucheck.py` | — | 0 spec items missing, 0 extra; 6 conditional; 9 kept for later slices |

Task re-runs: `tools/ux/tasks.py` runs the same paths on the slice-1 file and on this one, at
1366 × 768. Logs are `evidence/logs/slices/s4-before-*` and `s4-after-*`. Hovers (opening a
submenu) are now counted too; the second KLM column adds 1.1 s for each.

| Task | Before: clicks · keys · hovers · wrong turns · KLM (+hovers) | After | |
|---|---|---|---|
| T1 type, plot, titles, PNG | 7 · 59 · 1 · 0 · 35.1 s (36.2) | 7 · 59 · 1 · 0 · 35.1 s (36.2) | same |
| T2 straight-line fit | 13 · 45 · 2 · 4 · 47.0 s (49.2) | 13 · 45 · 2 · 4 · 47.0 s (49.2) | same |
| T5 log10 column, plot | 6 · 44 · 2 · 1 · 28.2 s (30.4) | 6 · 44 · 2 · 1 · 28.2 s (30.4) | same |
| T6 statistics and histograms | 21 · 2 · 0 · 2 · 56.2 s (56.2) | 19 · 2 · 1 · 1 · 50.9 s (52.0) | **better**: one Histogram for the three columns |
| T8 Raman: spikes, baseline, peaks | 18 · 2 · 2 · 0 · 48.3 s (50.5) | 19 · 0 · 2 · 0 · 50.4 s (52.6) | **worse by one click** (+2.1 s), see below |
| T9 two-panel figure, SVG, PDF | 18 · 4 · 5 · 1 · 48.8 s (54.3) | 18 · 4 · 4 · 1 · 48.8 s (53.2) | better by a hover (PDF is one level up) |
| T10 restyle, tick size, reverse X | 10 · 4 · 1 · 0 · 28.7 s (29.8) | 10 · 4 · 1 · 0 · 28.7 s (29.8) | same |
| T12 explain the project | 4 · 1 · 1 · 0 · 10.9 s (12.0) | 4 · 1 · 1 · 0 · 10.9 s (12.0) | same |

- **In dark mode** T1, T2 and T8 count the same as in light.
- **T8 got worse, and it is the one touched task that did.**
  - It drew the Raman spectrum (1024 points) as dots, and made it a line from the toolbar's
    plot-type list: one click and two keys.
  - That list is now in Plot and the curve's right-click: right-click, Plot type, Line, which
    is two clicks.
  - Slice 5's default (UX_SPEC §3.7: a line for many evenly spaced points) removes the step
    altogether, which would make T8 one click and two keys better than before. I did not pull
    it forward without asking, since slice 5 comes after the stop.
- **Phase 1's own counts** differ a little from the before column (T2 15, T8 19, T12 10 clicks):
  that run included a list click the headless browser did not take, and more History boxes
  read. The before and after columns run the identical script.

**Tools, after the slice:**
- fit, pipe, parser and tex tests: all pass.
- contrast-test: 189 of 189.
- odd-test: 51 of 51.
- sheet-fuzz, seeds 1 and 2: clean.
- Duplicate-function check: none.
- A drive of every control the slice touched: 41 of 41, no page errors. It covered the menu
  bar's order and delay, Edit's worksheet commands, Sort the view, the graph's Original,
  Processed and Both, the plot's and a curve's right-click, Add here › A graph title and A
  comment here…, Export › Graph as PNG, the axis and column menus, Statistics › Histogram,
  Residuals in the Fit window and Analysis › Fit, Add a peak, the Spectroscopy menu and its
  tools, Several curves, Window › Graphs, and Python appearing once used.

## Slice 2: layout and docking

**What changed** (UX_SPEC §3.2):
- **The first screen is two windows**: the worksheet (44 %) and the graph (56 %), side by
  side. History no longer opens on a first visit.
- **The dock.** The tool windows open as tabs in one column at the desk's right, one shown at
  a time, and the worksheet and the graph share the rest:
  - It holds Fit, Results, Peaks, Integrate, History, Statistics, the Overview, Help,
    Discussion and the processing tools. Batch and Python still float.
  - Its width is 360, 380 or 420 px by the screen. Its left edge drags, or takes the arrow
    keys.
  - A tab double-clicked takes the whole desk. A tab dragged out, or a title bar dragged,
    floats the window, and the window's dock button docks it again.
  - It becomes a drawer over the documents below 1100 px, or when a 480 px graph and a 300 px
    worksheet would not fit beside it. The drawer has a pin, to put the dock beside them, and an
    arrow that puts the windows away in the taskbar.
  - It is remembered per browser: layout version 3, with the dock order, width and pin.
- **Bars**: the toolbar is 40 px, the taskbar 30 and the status bar 24. The Project Explorer is
  220 px wide, and a drawer below 1600 px (it used to be docked down to 1000 px).
- **The worksheet's header** is the letters, Long Name and Units.
  - Comments, F(x)= and Sparklines are behind the ⋯ in the corner, per project.
  - F(x)= shows itself when a column has a formula.
  - Rows are 22 px.
  - A formula typed into a cell (`=LOG10(B1)`) moves to the column's F(x)= row, still being
    typed, with a message that a letter there is the whole column.
- **An import plots nothing and closes nothing.** The empty graph says *Nothing plotted yet*
  and offers *Plot setup…*. Fit, Peaks and Integrate plot the active column on it when it is
  empty.
- **History opens in the dock with a column's first processing step**, rather than with an
  import.
- **A new graph is never narrower than 480 px.**
  - Beside the worksheet, the worksheet keeps 300 px up to 44 %.
  - Otherwise the new graph goes beside or under the graph in front.
  - When neither fits, it takes that graph's place and the old one waits in the taskbar.
- **The graph's bar** drops its menus' arrows and some padding in a graph narrower than
  700 px, so *Original / Processed / Both* stays in view beside the dock.
- **Help**: *Windows and the desk* explains the dock; the Explorer and worksheet articles give
  the new widths and the ⋯.

**Findings it answers:**
- **Phase 3 measurements**:
  - no worksheet rows in view on a first visit at 1280 and 1366 px;
  - a 148 px worksheet header;
  - after a Plot, a 346 px graph at 1366 px, an eighth of it under the Fit window;
  - History hidden under other windows;
  - the Explorer taking 250 px at every width.
- **Phase 1 T5**: `=LOG10(B1)` typed into a cell was refused as "not a number". This slice
  hides F(x)= by default, which would have made T5 worse, so the cell now hands the formula
  to F(x)= instead.
- **Phase 1 summary, finding 7**: "Every size: windows cover the graph they are about". Tool
  dialogs, the Fit window and Results hid 50–75 % of the plot, and new graphs opened as
  280–510 px strips even at 1920 × 1080. In particular:
  - **T2**: the Fit window covered the graph's right third.
  - **T4 and T8**: the graph opened as a 345 px strip.
  - **T8**: after the fit, the Fit and Results windows covered three quarters of the graph.
- **T11 and T12**: History was read maximised, over the graph. It now takes the whole desk
  from a double-click on its tab, and goes back with another.

**Measured effect** (`tools/ux/measure.py --layout`: window rectangles, and the part of each
window not covered by another; `evidence/slices/s2-layout-before.json` and `-after.json`):

| | Before | After |
|---|---|---|
| Windows open on a first visit | 3 | 2 |
| Worksheet data rows in view, first visit: 1280 · 1366 · 1920 px | 0 · 0 · 6 | 19 · 21 · 35 |
| Worksheet header | 148 px | 66 px |
| Desk at 1366 × 768 | 1115 × 660 | 1366 × 663 |
| IR example, Fit open, 1366: graph window (width, share in view) | 346 px, 88 % | 552 px, 100 % |
| … its plot area | 330 px | 536 px |
| IR example, Fit open, 1280 · 1920: plot area | 303 · 501 px | 499 · 700 px |
| After an import and Plot, 1366: graph window | 346 px | 765 px |
| History, IR example | open, 0 % in view | closed until asked or a step is added |

Task re-runs (`tools/ux/tasks.py`, the same paths on the slice-4 file and on this one, at
1366 × 768). Logs are `evidence/logs/slices/s2-before-*` and `s2-after-*`.

| Task | Before: clicks · keys · hovers · wrong turns · KLM (+hovers) | After | |
|---|---|---|---|
| T1 type, plot, titles, PNG | 7 · 59 · 1 · 0 · 35.1 s (36.2) | 7 · 59 · 1 · 0 · 35.1 s (36.2) | same |
| T2 straight-line fit | 13 · 45 · 2 · 4 · 47.0 s (49.2) | 13 · 45 · 2 · 4 · 47.0 s (49.2) | same |
| T5 log10 column, plot | 6 · 44 · 2 · 1 · 28.2 s (30.4) | 5 · 33 · 2 · 0 · 22.5 s (24.7) | **better**: the formula typed into a cell is taken |
| T6 statistics and histograms | 19 · 2 · 1 · 1 · 50.9 s (52.0) | 19 · 2 · 1 · 1 · 50.9 s (52.0) | same |
| T8 Raman: spikes, baseline, peaks | 19 · 0 · 2 · 0 · 50.4 s (52.6) | 19 · 0 · 2 · 0 · 50.4 s (52.6) | same |
| T9 two-panel figure, SVG, PDF | 18 · 4 · 4 · 1 · 48.8 s (53.2) | 18 · 4 · 4 · 1 · 48.8 s (53.2) | same |
| T10 restyle, tick size, reverse X | 10 · 4 · 1 · 0 · 28.7 s (29.8) | 10 · 4 · 1 · 0 · 28.7 s (29.8) | same |
| T12 explain the project | 4 · 1 · 1 · 0 · 10.9 s (12.0) | 4 · 1 · 1 · 0 · 10.9 s (12.0) | same |

- **No touched task got worse.** Clicks and keys do not measure what this slice changed: how
  much of the graph and the worksheet a person sees while working. The layout table above
  measures that.
- **The paths run with their windows where they now open.** The rig aims at what is drawn, so
  a control under another window would have failed the run.
- **In dark mode** T1, T2, T5 and T8 count the same as in light.

**Tools, after the slice:**
- fit, pipe, parser and tex tests: all pass.
- contrast-test: 189 of 189.
- odd-test: 51 of 51.
- sheet-fuzz, seeds 1 and 2: clean.
- Duplicate-function check: none.
- A drive of every control the slice touched: 45 of 45 in light and in dark, no page errors.
  It covered:
  - the first screen's two windows and their shares;
  - the bars' heights;
  - the Explorer as a drawer, opened by Alt+1;
  - the worksheet's three header rows, 22 px rows, the ⋯ menu, and ↑ skipping hidden rows;
  - Fit docking and the documents sharing the rest;
  - a second tab, switching tabs, a tab's ×;
  - the edge widening the dock;
  - floating a window by its tab and by its title bar, and docking it again;
  - a tab maximised;
  - the drawer at 1024 px, its pin, putting it away;
  - an import leaving the empty graph with Plot setup…, which plots;
  - History docking with the first step;
  - two graphs of 765 px;
  - no dock on a phone;
  - the dock restored after a reload.
- Slice 4's drive still passes: 41 of 41.
- Two bugs the drive found and the slice fixed before measuring:
  - the dock's edge lay under the windows, so it could not be held;
  - an empty graph counted the active column's points, so it drew empty axes instead of
    offering Plot.

## Slice 3: terminology

**What changed** (UX_SPEC §3.6, the glossary): every label, tooltip, toast, History box,
report and CSV line, and Help article uses the glossary's words.

| Instead of | Now | Where it shows most |
|---|---|---|
| spectrum, spectra (outside spectroscopy) | column; curve for what is drawn | the worksheet, Data, Analysis, Batch, History, Help |
| the analysed spectrum, being analysed | the active column | menus, History, Fit, Batch |
| raw data, the Raw sheet | original data, the Original sheet | the worksheet's tabs, History, exports |
| final data, the Final sheet | processed data, the Processed sheet | the same |
| recorded data or values | original data or values | the worksheet's toasts, the lock |
| fingerprint | check code | the History, the original-data CSV, Help |
| panels (for windows) | tool windows | Help's desk article |
| formats | saved styles | log lines and toasts |
| Untitled analysis | Untitled project | new projects; older names still count as untitled |
| turned down | not counted as a peak | the peak finder |
| Data, not a spectrum | Other data (not plotted) | the import dialog, Fill, the column's use |

- **Renamed tools:**
  - *Remove a region…* is *Leave out an X range…*.
  - *Sort by X* is *Sort by X (as a step)*. Its History box keeps the short name *Sort by X*.
  - *Subtract or divide by another spectrum…* is *…another column…*.
  - *Average with other spectra…* is *…other columns…*.
  - `tools/ux/menucheck.py` no longer defers any rename.
- **Kept on purpose:**
  - **Spectroscopy's words** inside the Spectroscopy menu and its windows (Peaks, Peak fit,
    Integrate, Overview, the spectroscopy tools).
  - **The gamma-spectrum part** of the import article.
  - **The examples' names and descriptions.**
  - **Python's API names** (`spectra`, `peaks`).
  - **Code names** (`raw`, `final`, `p.raw`).
  - **Help's search words**, so a search for "fingerprint" or "spectrum" still finds its
    article.
- **A new tool, `tools/ux/terms.py`**, counts the words off the glossary in every prose literal
  of the file. Its contexts tell the spectroscopy windows from the rest. CLAUDE.md asks that
  it stay at 0.

**Findings it answers:**
- **The Phase 2 language audit** (FEATURE_INVENTORY §2): one thing under several names.
  - spectrum, column, data set and series;
  - raw, recorded and original;
  - final and processed;
  - fingerprint and hash;
  - panel for both a window and a figure's graph.
- **Phase 1 T1 and T6:** "I don't have a spectrum". Persona A met spectroscopy's words in the
  worksheet, the statistics and the Fit window, with a distance–time chart and a survey.

**Measured effect:**

| | Before | After |
|---|---|---|
| Words off the glossary in the file's prose (`tools/ux/terms.py`) | 696 | 0 |
| … of them "spectrum" or "spectra" outside spectroscopy | 421 | 0 |
| … "raw", "final", "recorded" | 201 | 0 |
| Old words on screen: text, tooltips and lists of 13 windows on the IR example, with a step, a peak fit and a peak set | 60 | 0 |
| Menu items under a name the spec replaces (`menucheck.py`'s deferred renames) | 4 | 0 |
| Help articles that render, and links that resolve | all | all |

Task re-runs (`tools/ux/tasks.py`, the same paths on the slice-2 file and on this one, at
1366 × 768). Logs are `evidence/logs/slices/s3-before-*` and `s3-after-*`.

| Task | Before: clicks · keys · hovers · wrong turns · KLM (+hovers) | After |
|---|---|---|
| T1 | 7 · 59 · 1 · 0 · 35.1 s (36.2) | the same |
| T2 | 13 · 45 · 2 · 4 · 47.0 s (49.2) | the same |
| T5 | 5 · 33 · 2 · 0 · 22.5 s (24.7) | the same |
| T6 | 19 · 2 · 1 · 1 · 50.9 s (52.0) | the same |
| T8 | 19 · 0 · 2 · 0 · 50.4 s (52.6) | the same |
| T9 | 18 · 4 · 4 · 1 · 48.8 s (53.2) | the same |
| T10 | 10 · 4 · 1 · 0 · 28.7 s (29.8) | the same |
| T12 | 4 · 1 · 1 · 0 · 10.9 s (12.0) | the same |

- **No task got worse, and none got faster.** The paths go to the same controls, and none of
  them was renamed.
- **What the words change is reading:** the guesses Phase 1 logged ("Raw?", "a spectrum?"). A
  scripted path cannot measure that. Phase 5's fresh walkthrough will.

**Tools, after the slice:**
- fit, pipe, parser and tex tests: all pass.
- contrast-test: 189 of 189.
- odd-test: 51 of 51.
- sheet-fuzz, seeds 1 and 2: clean.
- Duplicate-function check: none.
- `menucheck.py`: 0 missing, 0 extra.
- `terms.py`: 0.
- A drive of the slice: 10 of 10 in light and dark. It covered the new project's name, the
  older names, the worksheet's sheets, the History's boxes, the words on screen in 13 windows,
  the renamed tools, every Help article and link, and Help's search for the old word.
- Slices 2 and 4's drives still pass: 45 of 45 and 41 of 41.

## Slice 5: defaults that fit the data

**What changed** (UX_SPEC §3.7, from the defaults audit in FEATURE_INVENTORY §3). Each default
now follows the data; a choice made by hand, or kept in an older project, is left alone.

| Default | Before | Now |
|---|---|---|
| Plot type | Symbols for the active curve, lines for the others; a line only for an import of over 3000 points or one column | **Automatic**: a line for 500 points or more, or 40 or more in order and evenly spaced; symbols otherwise. One rule for typing, pasting, importing, dropping and plotting. *Automatic* is first in the curve's Plot type, with what it picked; a type chosen there is the curve's own |
| Residual panel | Under every fit | Under a peak fit, not a curve fit; the Fit window's switch turns it on or off for any fit |
| Curve fit's model | Gaussian | Suggested from the shape of the points: a straight line, an exponential, a sigmoid or a Gaussian, named under the list with a button to choose it again |
| Weighting | Said only by the Weight switch | Stated by the Fit button: *Weighted by column C (σ)* or *Unweighted: every point counts the same* (curve and peak fits) |
| Error bars | The curve's Error bars menu did not say where they came from | Its first line names the column (*From column C (σ)*), or *Carried through the processing* |
| The fit's range | The graph's zoom, without saying so | **All the data**. A typed range, or *Use the view*, sets it; zooming alone does not. What the fit leaves out is shaded while the Fit window is open. *Fit them…* from the Peaks window takes the set's range |
| A units row | A last header line of units became the names (Sample A, B, C lost) | Under a line of names it fills the Units row: *Sample A (OD600)* |
| No X-like column | The first column was X, whatever it held | X is the first column that rises or falls steadily, else the first named as an axis (time, wavelength, concentration…). With neither, every column is a Y against the row number. The same holds for a file, a drop, and a paste into an empty sheet, where the sheet's empty X column moves after the pasted ones |
| √N error bars | Offered for any column of whole numbers of zero or more | Only for whole numbers named as counts (*counts*, *cts*, *cps*, *events*) or read from a TKA file |
| The Overview, and *Label the peak at…* on a curve | After every import that plots one column; on any curve | Only for data that looks like a spectrum, by the Overview's own measures (50 points or more, in order, evenly spaced, with a band at least five times the noise). Spectroscopy › Overview still opens it for any data |
| Descriptive statistics | Points, min, max, X at max, mean, SD, median, noise σ, S/N, area, centroid | **n, mean, SD, SE, median, min, max**. *Noise, S/N and area* adds the spectral measures; it starts on for a spectrum and off otherwise. The copied table follows |
| Examples | Infrared first | The fluorescence decay first (File › Examples, the empty graph, Help). The Raman one-band example stays until slice 7 (R2) |
| The Y axis's automatic title | The active column's name and unit | The same for one curve. With several overlaid or offset: their name when they share it, else their shared unit, else *Value*. A title typed by hand stays |
| A figure's Share X | "Share X (automatic for one column)", unticked | Ticked and fixed while the panels will be in one column, a choice again with two or more |

- **The glossary counter** (`tools/ux/terms.py`) now also reads fragments joined to a number,
  such as `n + " spectra"` or `${n} spectra`. On the slice-3 file it finds 23 more words off the
  glossary, in toasts, log lines, dialog titles and menu notes. They are fixed, with three in
  this slice's own new text. A name in code type
  (`<code>spectra</code>`, Python's API) is skipped.
- **Removed:** `setViewX`. The Fit window no longer zooms the graph.

**Findings it answers:**
- **FEATURE_INVENTORY §3, the defaults audit:** each row above is one of its lines. The
  wrong-for-most-users defaults were the plot type, the residual panel, the Gaussian, the
  hidden fit range, the units row, the first column as X, √N for whole numbers, and the
  spectral statistics.
- **Phase 1 T2:** the model list had to be scrolled from Gaussian to Straight line.
- **Phase 1 T4:** the units row took the place of the names.
- **Phase 1 T6:** the first pasted group (Control) was made X and left out of the statistics.
- **Phase 1 T8, and slice 4's one regression:** the Raman spectrum was drawn as dots and had to
  be made a line by hand.

**Measured effect.** The same probes on the slice-3 file and on this one
(`measure5.py`, at 1366 × 768):

| Probe | Before | After |
|---|---|---|
| 400 evenly spaced points pasted | symbols | line |
| Six typed points | symbols | symbols |
| growth_eu.csv's names | h, OD600, OD600, OD600 | Time (h), Sample A (OD600), Sample B (OD600), Sample C (OD600) |
| Three groups side by side (Control, Placebo, Drug), imported or pasted | X, Y, Y | Y, Y, Y (against the row number) |
| … groups in the descriptive statistics | 2 of 3 | 3 of 3 |
| … the Y title | "Placebo" | "Value" |
| √N offered for a column of ages | yes | no |
| A decay's curve fit starts from | Gaussian | Exponential decay |
| Residual panel under that curve fit | on | off |
| Residual panel under a peak fit (IR example) | on | on |
| Points fitted after zooming to a third of the IR example | 76 of 201, and the fit said it was out of date | 201 of 201, up to date |
| The Overview opening by itself after a dropped file: 60 scattered points; a straight line; a band | yes; yes; yes | no; no; yes |

Task re-runs (`tools/ux/tasks.py`, the same paths on the slice-3 file and on this one, at
1366 × 768; dark counts the same as light). T2 and T6 take the step only while it is still
needed, as T5 and T8 already did. Logs are `evidence/logs/slices/s5-before-*` and `s5-after-*`.

| Task | Before: clicks · keys · hovers · wrong turns · KLM (+hovers) | After | |
|---|---|---|---|
| T1 | 7 · 59 · 1 · 0 · 35.1 s (36.2) | the same | |
| T2 | 13 · 45 · 2 · 4 · 47.0 s (49.2) | 12 · 41 · 2 · 4 · 43.3 s (45.5) | **better**: Straight line is suggested, no list to scroll |
| T5 | 5 · 33 · 2 · 0 · 22.5 s (24.7) | the same | |
| T6 | 19 · 2 · 1 · 1 · 50.9 s (52.0) | 16 · 2 · 0 · 1 · 43.0 s (43.0) | **better**: Control is a Y, no Use as › Y |
| T8 | 19 · 0 · 2 · 0 · 50.4 s (52.6) | 17 · 0 · 1 · 0 · 45.0 s (46.1) | **better**: the spectrum is a line from the start |
| T9 | 18 · 4 · 4 · 1 · 48.8 s (53.2) | the same | |
| T10 | 10 · 4 · 1 · 0 · 28.7 s (29.8) | the same | |
| T12 | 4 · 1 · 1 · 0 · 10.9 s (12.0) | the same | |

- **No task got worse.**
- **Slice 4's regression on T8 is gone.** Before slice 4, T8 took 18 clicks, 2 keys and 2
  hovers. Now it takes 17 clicks, no keys and 1 hover.
- **T6 still ends "partial".** survey.csv (participant, group, value in rows) is still refused
  and reshaped by hand. Reading a long table into groups is a feature, so it is outside the
  freeze.

**Tools, after the slice:**
- Unit tests:
  - fit, pipe and tex tests: all pass.
  - parser test: 148, of which 10 are new (units rows of four kinds, a second line of names that
    is not units, groups with no X, an unsorted column named as an axis, error columns).
- contrast-test: 189 of 189.
- odd-test: 51 of 51.
- sheet-fuzz, seeds 1 and 2: clean.
- Duplicate-function check: none.
- `menucheck.py`: 0 missing, 0 extra. Plot type's *Automatic* was added to `spec/menus-after.txt`.
- `terms.py`: 0, with the fragment rule.
- A drive of the slice: 48 of 48. It covered:
  - the plot type for typed, even and uneven data, and the Plot type menu;
  - the suggestion for four shapes, and its button;
  - the residual switch under both kinds of fit;
  - the weighting line;
  - the fit's range: all, zoom, Use the view, the shading, out of date, All;
  - the statistics' columns, switch and copy;
  - pasted groups;
  - the units row through the dialog;
  - the shared-unit title, and a typed title that stays;
  - √N by name;
  - the examples' order;
  - no Overview for five points;
  - Share X in one and two columns;
  - an older project's settings.
- Slices 2, 3 and 4's drives still pass: 45 of 45, 10 of 10, 41 of 41. Slice 4's residual check
  now asks `residOn`, since "auto" is not `false`.

## Round 6: the user's review after slice 5

**What changed**, request by request:

| The user asked | Now |
|---|---|
| Hide and Unhide for columns and rows | From the column's, the cell's and the row number's menus, and Data › Hide and show. A hidden column is a thin marked strip (double-click it to show it again); hidden rows leave a mark on the next row number (double-click it). The foot says how many are hidden, with *Show*. A view only: hidden values are still plotted, fitted and exported. Kept with the project, undone like any change |
| Suggestions for functions in the formula row, not only errors | A list under the formula as it is typed: the columns by letter and by name, x and i, every function with its arguments and what it does, the constants. ↑ ↓, Tab, Esc, Ctrl+Space, a click. Inside a function's brackets, its arguments with the one being typed in bold. In the F(x)= row, a cell that starts with =, the formula bar and a fit function's formula. A formula not finished yet is said quietly; only a mistake is red |
| Transitions refined and smooth, like Excel | Windows grow in, fade out, shrink into their taskbar button and grow back out, and glide when maximised, tiled, cascaded or moved by the dock or the Explorer; dock tabs cross-fade; the worksheet's cursor glides from cell to cell; menus, dialogs, pickers and messages come in from a few pixels away, and messages fade out. Nothing moves during a drag or a resize of the browser; Preferences › Animations and the system's reduced motion turn it off |
| "Raw and final" only when exporting | The Original / Processed sheets, the graph's Original / Processed / Both, Data › Show on the graph and the statistics' choice appear only once a column has a processing step; the exports keep both |
| A history switch in preferences, easy to find; off captures no history, only errors | Preferences (a gear in the title bar, File › and Edit › Preferences…, Ctrl+,). *Keep a history of changes* off: no log, no names or times on steps, no fit history, no record of the original data, History does not open by itself; errors are still logged (in the browser and the project's log) and listed in Preferences with Copy and Clear. *Clear this project's history…* |
| Only a worksheet at the start; a graph only when I choose to plot | A new project, and an import, show the worksheet alone across the desk; the status bar and the import's message say how to plot. A file dropped on the window is still plotted (the drop is the choice) |
| Remove the built-in Python | No Python window, menu item, button or worker. A project made with it keeps each Python step as a stored result that replays its output |

**Measured effect.** Task re-runs (`tools/ux/tasks.py`, 1366 × 768; logs
`evidence/logs/slices/round6-*`): T2, T5, T6, T8, T9, T10 and T12 take exactly what they took
after slice 5. **T1 takes 11 clicks instead of 7**: typed data no longer makes a graph, so the
path selects columns A and B and chooses Plot › Symbols. That is the cost of plotting being the
user's choice, as asked; the status bar names the step.

**Checks.** The unit tests (fit 243, pipe 125, parser 148, tex 25), contrast (189), odd-test
(51; its test helper now plots its column, since a new project has no graph), sheet-fuzz seeds 1
and 2 (117 steps each, no failures), menucheck (the spec gains Preferences… and Data › Hide and
show), terms (0), every Help article rendering with every link resolving, and the slices'
drives (44, 10, 43 and 48 checks) with their expectations brought up to this round: no graph on
a first visit or after an import, no Python, the Original / Processed switches only after a
step.

**Afterwards: the first graph can be deleted.** Its menu said "The first graph cannot be deleted"
(the graph's ⋯, the Project Explorer, a figure's panel menu, and no button in its History box).
Now *Delete this graph* works on it as on any other: its curves and its own labels go, the
other graphs' labels and the peak sets stay, it leaves a figure it was a panel of, and it is
left out of Window › Graphs, the taskbar, the Explorer, the History and the exports until the
next plot uses it again. Its columns stay; Undo brings it back; with no graph left the
worksheet takes the whole desk. Checked: deleting with one graph, with two (the other comes
forward, keeps its labels), as a figure's panel, undo and redo, plotting again; odd-test (51),
sheet-fuzz seed 1, menucheck and the drives (44, 43) pass.

**Then: nothing of a deleted first graph passes to the next.** The next plot reuses the deleted
first graph's place, and two things still named it: a comment on its History box sat on the
new graph's box, and the Explorer folder it was in took the new graph. The first graph now takes
a new generation when it is deleted; its History box is keyed by it, so the old comments read
"(since removed)" in the Discussion window and come back with Undo, and its folder, zoom and
History selection are cleared. odd-test deletes it with a comment and a folder, plots again and
checks that neither passed over and that Undo gives both back (55 checks; the new ones fail on
the previous commit).

## The curve fit, slice 1: fit control (2026-10-21)

From `ux/spec/FIT_SPEC.md`, the user's request to replicate Origin's fitting dialogs.

- **Fit control** in the Fit window: the method (Levenberg–Marquardt, or orthogonal distance
  regression with the X errors), *Iterations, at most* (400) and *Tolerance* (1e-12), back to
  the defaults in one click. Each fit keeps what it ran with; Results, the report's Method and
  the CSV say it; a fit stopped by its limit says so in Results, with how to carry on. Fits of
  every column run with the template's control.
- **1 iteration**: one step from the starting values, which it replaces; undone like any
  change; no fit saved.
- **Iterations**: the starting values and every step (reduced χ², λ, the parameters), steps
  taken one at a time following Fit's own path; a note on how the run ended.
- **Stop**: a long fit runs in slices of about 80 ms, listing its steps as it goes; Stop makes
  its last values the starting values and saves nothing.
- **The starting values on the graph**: dashed, "estimate" in the legend, while the Fit window
  is open, until they are the fit.
- *Remove fit* moved into the fit's summary, so the footer keeps to one row in the dock.

Checked: fit-test 252 (9 new: the limit, the tolerance, one step equal to a fit's first, steps
one at a time and slices ending exactly where one fit does, orthogonal distance's limit),
odd-test 58 (2 new), a drive of every new control (26, Stop and its undo included), the
slices' drives (44, 10, 43, 48), contrast 189, menucheck, terms 0, the help's 70 articles,
sheet-fuzz seed 4; screenshots at 1024, 1366 and 1440 (dark) and 390 px.

## Graphs as one list (2026-10-22)

From the user's bug reports, before the curve fit's slice 2.
- **No graph until something is plotted**: a new project, an import and a paste make none; the
  worksheet has the desk. Examples still open plotted.
- **The first graph is a graph like the others**: deleted from the project (not emptied and
  hidden), with an id of its own; there is no fixed graph window, and nothing reuses an id.
- **Annotations** are a list of their own, each tagged with its graph.
- **Older projects move over** when opened (document version 5): the first graph keeps what it
  showed but for the columns with graphs of their own, which it used to draw as well (two
  curves meant to be apart, drawn together); its labels, figure place, Explorer folder and the
  comments on its History box follow it.
- **Turning a curve off**: the analysed curve taken off a graph of two leaves that graph in front
  (it used to jump to another graph); a graph's last curve stays, with Delete the graph offered.
- **Closed graphs**: closing the graph in front brings an open one forward; a column shown with
  every graph closed gets a graph of its own, not a place on a closed graph.
- **"Not plotted"** over a column means on no graph.

Checked: odd-test 65 (a new block, Graphs come and go: 10 checks), a smoke drive (17), an upgrade
drive of four old projects (13: a first graph with no list, one deleted, one a panel, one beside
graphs of every column; an old form read twice), a drive of combining, figures, duplicating,
copying in and the History's boxes (15), the slices' drives (44, 10, 43, 48) and slice 1's (26),
contrast 189 (now measured with transitions off: one run in five caught a colour mid-change),
menucheck, terms 0, the help's articles, sheet-fuzz; screenshots at 1440, 1024 and 390 px in
both themes.

## Curve fit, slice 2: one parameter grid (2026-10-22)

`ux/spec/FIT_SPEC.md` slice 2.
- **One grid** in the Fit window: each parameter with its unit and what it means (also in
  Results), Start and Fix, Lowest and Highest, Fitted ± error, the 95% interval, Dependency and
  Digits. In the dock one view at a time (Starting values, Limits, Results), the fitted value
  beside the starts too; in a wider window every column.
- **Limits for every model**: typed, the function's own (its placeholder), or none; each
  "or equal" (≤) or strict (<, the fit stays just inside it). A parameter that reaches one is
  at its limit, with no standard error. Equal limits hold a parameter there; crossed ones are
  refused in words. A start outside its limits is marked and the fit begins at the nearest.
- **Kept with the fit**: Results' Limits row, the report's Method and the CSV state them; fits
  of every column, one by one or together, run within the template's.
- **Digits** per parameter: the grid, Results and the report show the value with them; the
  CSV and the copied table keep every digit.
- **A fix to the fitter**: a limit that binds used to leave the other parameters crawling
  along it (a decay held at τ ≥ 2 ran all 400 iterations, short of the minimum; orthogonal
  distance all 300). A parameter on its limit that a step would push past now sits that step
  out, and the fit settles in a few iterations where the same fit with it fixed there does.
  Fits without a binding limit take exactly the path they took before.

Checked: fit-test (17 on limits: typed over the model's own, strict, equal, crossed, fixed,
binding and not, a start outside, and a binding limit settling quickly in both fitters),
odd-test (4: a strict limit at the start, every parameter held, crossed limits and junk from
storage), a drive of the grid (31), screenshots in the dock, wide, dark and at 390 px, and
every suite from the round before (drive5b now scrolls to the Residuals switch, which the
taller grid moved below the fold; the Fit window's scroller stops what it brings into view
above its sticky footer).

## Curve fit, slice 4: the confidence level, ANOVA and residual analysis (2026-10-22)

`ux/spec/FIT_SPEC.md` slice 4.
- **A confidence level** for every fit (90, 95, 99, 99.9% or any typed), in both Fit windows: the
  parameters' intervals (the grid, Results, the copied table, the report, the CSV), the confidence
  and prediction bands and the outlier limit are at it; the fit on screen takes it at once; fits of
  every column take the template's. t for any level is exact now (it was an expansion good to 10⁻³).
- **Analysis of variance** in Results, as Origin's: the model, the residual, the totals about zero
  and about the mean; F and its probability (weighted fits weighted).
- **Correlation and covariance** of the free parameters, a correlation above 0.95 marked.
- **Residuals** regular, standardised, studentised (each point's leverage from the Jacobian) or
  studentised deleted: under the graph against X, and in Results against X, the fitted value, the
  order recorded, as a histogram with its normal curve, on probability paper with its line, or
  against the residual before.
- **Outliers**: past a Bonferroni t limit on the studentised deleted residual at the fit's level;
  ringed, listed with their leverage, named in the notes and the report, and masked in one step.
- **In the report, the copied table and the CSV**: the level, the ANOVA, the correlation, the
  residuals' chart (the report) and the outliers.
- A peak fit of thousands of points works its analysis out only when asked (a third of a second
  for 4000 points and eight Voigt peaks).

Checked: fit-test (19: t against the tables, F's closed form, a straight line's leverage, the
deleted residual against refitting without each point, a fixed parameter, weights, a curve's
leverages, a planted outlier found and clean data rarely flagged in 200 sets, the ANOVA's sums,
the correlation matrix), odd-test (7: a level or a kind of residual that is junk from storage, a
fit from before, every parameter fixed, two points), a drive (32: the level and its undo, Other…,
a refusal, Results' three parts, every kind in every view without NaN, the limit and the ring on
the graph and in the chart, the copied table, the CSV and the report, Mask it, undo, fitting
again), a timing of a large peak fit, screenshots, and every suite from the round before. The
worksheet fuzzer's seed 9 fails when three runs share the machine, on the version before this one
too (a value typed just after leaving a cell whose text was not a number, or a double click, is
lost), and is clean alone: a timing issue in the worksheet, not this slice's, left for its own round.

## Curve fit, slice 3: more models, found easily (2026-10-22)

`ux/spec/FIT_SPEC.md` slice 3.
- **25 models in six kinds**: lines and polynomials (a straight line; a polynomial of order 2 to
  9, its order chosen beside the model), growth and decay (exponential decay with one, two or
  three terms, growth, rise to a plateau), steps and saturation (Boltzmann, logistic,
  dose–response, Hill, Gompertz, Michaelis–Menten), peaks (Gaussian, Lorentzian, Voigt,
  pseudo-Voigt, Pearson VII, log-normal, extreme value), powers and logarithms (power law,
  logarithm, Arrhenius) and waves (sine, damped sine). Each parameter has its meaning and unit;
  each model guesses its starting values from the data (a straight line through the logarithms,
  the step's levels and width, a grid of decay times, the strongest period); many give derived
  values with errors (half-lives, FWHM and area, the dose halfway, an activation energy in
  kJ/mol and eV, a frequency).
- **The picker**: the model is a button with the model's sketch that opens a list by kind, each
  model with its sketch and formula; typing searches names, formulas, what the parameters mean
  and other names (Origin's included); the keys move and choose; your functions and the
  browser's library follow, and New function… is at the foot.
- **X a model cannot take** (a logarithm of x at 0) is refused in words before fitting, in a
  fit of every column too.
- **Stored fits keep working**: the ids shipped before are unchanged (`poly2` is the polynomial
  of order 2), and the models are a block of their own (`==MODELS==`), tested under node.

Checked: fit-test (18 on models: every model recovered from its own guess at 0.01% and 2% noise
within five standard errors, derived values against their definitions, a wave of 1.3 cycles, a
peak leaning left, the X checks, the ids shipped before), a drive of the picker (42: opening,
the kinds, search by name, Origin's name, purpose and parameter, the keys, undo, the order,
refusing X, Arrhenius and a sine fitted from the window, every guess finite, the help, a phone
screen), odd-test's Models block (8: a fit stored as `poly2` before, a model that is gone, every
guess on X through 0, X refused alone and in a fit of every column, a function that does not
compile, a search of brackets), screenshots in light, dark and at 390 px, and every suite from
the round before (drive4b now scrolls to the Residuals switch, which the straight line's longer
meanings moved under the Fit window's footer).

## Sheets (2026-10-22)

From the user's question, "why not several worksheets?".
- **Sheets, as a workbook has**: tabs under the grid (a click shows a sheet, a double click or
  F2 renames it, the right-click menu moves or deletes it, + adds one), Data › Sheets, and a row
  per sheet in the Project Explorer.
- **A sheet's own**: columns lettered from A, rows, X columns (a Y is plotted against the nearest
  X to its left on its sheet), formulas' letters, sort, hidden rows and selection.
- **The project's**: graphs (any sheet's columns), the processing, fits, and the original data's
  check code.
- **Moving columns to another sheet** (the column menu's Move › To another sheet, or a new
  sheet): with their error bars, each keeping the X it is plotted against; noted in the
  original-data record.
- **Bringing data in**: beside data, a file imported (the dialog's default, Add them on a new
  sheet), files dropped and columns copied from another project go on a sheet of their own,
  named after them; into the sheet shown when it is empty.
- **Words**: the worksheet's two views are the Original and Processed views.
- **A fix the random user found** (seed 9, on the version before too): a value being typed in a
  cell that was then scrolled far away was entered at once, so Esc afterwards kept it. The edit
  now waits while its cell is out of view, as a spreadsheet's does: Esc cancels it, Enter, Tab
  and the arrows enter it, typing brings the cell back, and leaving the grid enters it.

Checked: a drive of the sheets (19: tabs, paste, X per sheet, formulas, rename, move with the
X kept, undo, hidden rows, the Explorer, import on a new sheet, delete and undo, reload, plot),
odd-test's Sheets block (7: a project from before sheets, broken stored sheets, a sheet moved
first, hidden rows per sheet, the last sheet kept), and every suite from the round before.


## Two worksheet bugs the random user found (2026-10-23)

The worksheet fuzzer's seed 9 failed only when three runs shared the machine, and was put down
to load. It was not timing: running several at once changed what the random user had in view,
and so where it clicked.
- **A double click on a cell half out of view edited another place.** The first press scrolls a
  cell cut by the view's edges into view, as Excel's does; the second press, at the same spot on
  the screen, was then over a different part of the cell. With the cell cut by both the bottom
  and the right edge, that part was the fill handle: a double click meant to edit one value
  filled the column down over recorded values (233 cells in the test). The second press now
  acts on the cell the first pressed.
- **Typing after restoring the worksheet went nowhere.** Minimised, the worksheet lost the
  keyboard focus to the page, and restoring it from its taskbar button did not give it back. A
  window brought forward from its taskbar button or the Window menu now takes the keys: the
  worksheet's active cell takes what is typed next.
- The fill handle shows again as soon as Esc leaves a cell (it waited for the next redraw).
- **The fuzzer** aims as a person does: at a worksheet whose window, scroll and place on the
  page have held still for 150 ms. It had clicked cells measured while the window grew out of its
  taskbar button, or while a wheel's smooth scroll (of the grid, or of the page below 860 px) was
  still running, and landed up to 136 rows away. It restores the worksheet from its taskbar button half the
  time, and checks that a click on a cell gives the grid the keys and that a double click opens
  the cell aimed at. Backspace on a selected cell clears it, as Delete does, so Esc afterwards has
  nothing to give back. `SLOW=n` runs the page n times slower.

Checked: odd-test (5 new: a cell cut by both edges of the view double-clicked, which opens that
cell and fills nothing, where before it filled 233 cells; typing into it; typing at once after a
restore from the taskbar, which before went to the page), the fuzzer on seeds 1 to 24 three at a
time (and 1 to 8 three times slower), all clean, and every suite from the round before.

## The user's issues from before 19.10 (2026-10-23)

Eight points, asked to be fixed before the fit's slice 5. Each, what changed:

- **"Why is there no setting to choose if I want a shading on the fitted curve or not?"** The
  Fit window has an *On the graph* group: the residuals under the graph, the confidence band
  (shaded), the prediction band (dashed) and, for a peak fit, each fitted peak shaded. The
  Graph menu has the same switches.
- **Graph quick tools: a data point finder and X–Y lines.** The *Reader* rings the plotted point
  nearest the pointer and pins it on a click; a card on the graph gives its curve, row, X and Y,
  steps along the curve (←/→) and between curves (↑/↓), and finds the nearest point to a typed
  X or Y. The *X–Y lines* are a vertical and a horizontal line dragged across the graph; the
  card gives every curve's Y at the vertical line and where each curve crosses the horizontal
  one, with either line alone if chosen.
- **"A separate menu for the graph tools … not there when I am using the worksheet."** A Graph
  menu after Plot, and the toolbar's graph group, shown only while a graph is on the desk.
- **The edge-by-edge choices were far too wide.** They keep their own width now, beside a
  picture of the frame that keeps its size.
- **Text settings for every kind of text were confusing.** The Text and fonts page has the
  graph's font and size, then a folding line per kind of text saying how it looks now (font,
  size, bold, italic, *its own*); open one to change it, and it stays open across redraws.
- **"Don't use sliders everywhere."** 26 sliders (line sample, row spacing, widths, lengths,
  offsets, sizes, levels…) became fields with a list, as Excel's font size box: typed, picked,
  or stepped through with ↑/↓, and clamped. Opacity and fill stay sliders. The list opens on the
  value it holds.
- **"Either LaTeX or natural language … for natural language no renderer."** Every text field
  (titles, the legend, labels, line text, a peak's name, the second axes' units) types either
  way, switched by its *LaTeX* button or in Preferences, kept per browser. Formatted, the
  default: the field shows the text as Word does, raised and lowered characters (x², x₂,
  Ctrl+Shift+= and Ctrl+=) and symbols as themselves, and no preview. LaTeX: the source with its
  preview, as before. The symbols are about 240 in eleven kinds, searched by name. Both store the
  same text (LaTeX), so nothing migrates and exports are unchanged; a text a word processor
  cannot show (maths, fractions, roots) stays in LaTeX and says so.
- **"Some toggles don't have smooth transitions … boxes placed at weird locations."** A switch or
  a segmented choice keeps its slide or fade through the redraw it causes. Boxes were put in
  their rows: a text bar is a row labelled Font, a lone link became a link in its row, Add sits
  in its list's heading, and the fit's range, which showed "1(" for 1550 in the dock, wraps.

Checked: `tools/tex-test.mjs` (10 new: the conversion both ways draws the same, what stays LaTeX,
escapes, placeholders, a sub- then a superscript, lines, symbols), new drives of the Format
dialog (19), the transitions (4), formatted and LaTeX typing in the dialog, on the graph and in
the line dialog (29), the readers (18), and every suite from the rounds before.

## The user's review: one formula row, insert, Plot setup, large data (2026-10-23)

Four points. Each, what changed:

- **"You either have the function row visible from the start, or use the Excel per-cell version,
  not both."** The user chose the row: F(x)= is always under Long Name and Units (the corner's ⋯
  lists it ticked and fixed). A value typed into a cell starting with `=` still works; it moves
  to the F(x)= row, still being typed.
- **"Where is insert new row and column?"** Where Excel has them. A cell's right-click menu has
  *Insert* (Row above, Row below, Column to the left, Column to the right, A column at the end,
  A sheet) and *Delete* (Rows…, Columns…); a column's menu has *Insert a column to the left /
  right* and *Delete*; Edit has Insert and Delete; the bar's "+ Column" became **Insert**, with
  the same list; Ctrl+Shift+= inserts and Ctrl+− deletes (columns when whole columns are
  selected, else rows). As many as are selected, one undo step each, in the original-data
  record. Before, rows were only in the cell menu and columns only at the end.
- **"Why is the plot setup so primitive … the range, which axis is the error axis … look into it
  very thoroughly, then create a new plan."** Origin's Plot Setup (its Available Data, Plot
  Designations and Plot List panels, the Range dialog by index or by X with Rescale) and Layer
  Contents were compared with Kurve's, part by part, and the plan is
  [`spec/PLOT_SPEC.md`](spec/PLOT_SPEC.md): the gap table, six decisions (what a column is stays
  the column's; what a curve uses on one graph is the graph's, `curveUse`; a range is the graph's,
  not the data's; each curve on its axis; a modal dialog with the real graph as its preview;
  Kurve's words) and six slices. Nothing of it is built yet: it is the roadmap's second item.
- **"The app struggles with plotting more than 50k datapoints."** Measured, then fixed where the
  time went:

  | At 200 000 points | Before | After |
  |---|---|---|
  | Drawing the graph | 173 ms | 37 ms |
  | Longest path on screen | 2.7 MB | 0.18 MB |
  | Ten turns of the wheel | 9.3 s | 1.3 s |
  | Twenty steps of a pan | 14 s | 1.8 s |
  | Twenty pointer moves with the Reader | 154 ms | 17 ms |
  | Smoothing (a new step's checks) | 4.6 s | 0.27 s |
  | A redraw with a fit and its residuals | about 200 ms | about 115 ms |
  | The worksheet's redraw | 109 ms | 56 ms |
  | Opening the Peaks window (finding the peaks) | 14 s | 1.3 s |
  | Opening Statistics | 1.9 s | 0.6 s |

  The graph is drawn as the screen can show it (per column of pixels, the first, lowest,
  highest and last point of a line; one symbol per half-pixel spot; error bars merged where they
  overlap), compared pixel by pixel with the full drawing; exports draw every point. Where each
  point is on the screen, the mask, the fit's points and residuals are worked out once per
  drawing rather than per frame or per pointer move. Three quadratic steps became linear (the spike check, a model's suggestion, and the peak
  finder's duplicate candidates, compared pairwise), the Overview's background is worked out only
  when the Overview is read, and the
  Fit window is no longer re-guessed after a zoom while it is closed. Columns past about 120 000
  values had thrown "Maximum call stack size exceeded" in the Fit and Peaks windows and the
  statistics (an array spread into `Math.min`); nothing spreads a column now. Still a limit:
  this browser's storage holds a few megabytes, so three columns of 200 000 rows say Not saved.

Checked: every unit suite, a new large-data drive (16 checks: each plot type and both kinds of
error bars against the full drawing, a zoom, a fit with residuals, the export, the Reader and
the X–Y lines), six new checks in `tools/odd-test.mjs` (104 pass), and the random user over six
seeds, whose two failures this round were its own (a stillness clock left running from before a
wheel, and a correction's reason typed as a cell's value) and are fixed in the harness.

## The design system into the app, slice 1: the frame and the rules (2026-10-26)

The user pointed at the Kurve design system (a claude.ai Design System artifact made from this
repository, reviewed on 25 October) and chose to bring the app up to it. Every difference, the
decisions and ten slices are [`spec/DS_SPEC.md`](spec/DS_SPEC.md). Slice 1:

- **The taskbar** as the system draws it: the project switcher first, a white field with a
  folder and a chevron; the windows flat on the chrome; the front one a raised white key with an
  accent bar, open ones a short grey bar, minimised ones none; Tile and Cascade in a tray. 42 px.
- **The dock** a strip the docked window hangs from: *Tools*, the windows not shown as icons
  (named by their tooltip), the shown one a raised tab with its name and ×; the docked window's
  own title bar gives way, Help, Undock and Hide on the strip.
- **The project name** a field in the title bar; **windows** rounded to 12 px (9 in Graphite);
  **fields** as wide as what they hold (text 12em, numbers 7em, lists their choices').
- **Tooltips** name the thing and its shortcut (toolbar, title bar, window buttons, taskbar,
  dock): "Zoom", "Import (Ctrl+O)", "Help (F1)".
- **No internal identifiers**: the worksheet's foot says "81 rows · 3 columns" instead of
  "sha256 fb44fe9c436a"; the status bar says "Saved" instead of "Saved in this browser".
- **Real superscripts**: cm⁻¹, R², x₀ are set as `<sup>`/`<sub>` in every window, typeset as
  scripts on the graph, and written as HTML's in the report; fields, lists and code keep the
  characters as typed.

Checked by the new `tools/ds-test.mjs` (27 checks), and the unit, contrast, odd and fuzz tests.

## The design system into the app, slice 2: menus in the order of the work (2026-10-28)

The system's menu bar follows the stage of work; the app's had three menus by subject
(Analysis, Statistics, Spectroscopy) and a Graph menu that came and went with the graph.

- **The bar**: File, Edit, Data, Plot, Analyze, Figure, Publish, Window, Help. The graph
  window's own bar repeats Data, Plot, Analyze and Figure.
- **Data** prepares: the worksheet, Clean, a new **Baseline** submenu (*Subtract baseline…*,
  the old Subtract background, and *Linear detrend…*, the same step on a straight line) and
  **Transform** (scale, normalize, logarithm, X, another column, averaging).
- **Plot** makes graphs and looks at them: **View** holds Zoom, Pan, the Reader, the X–Y lines
  and Show all the data; *Show on the graph* moved here from Data.
- **Analyze** measures: Fit (with the switches for residuals, bands and peak shading), Peaks…
  (the old Find peaks…), Integrate…, Signal processing, Calculus, Statistics and
  **Spectroscopy** as submenus, Results, Batch results.
- **Figure** is the graph's look: Format, saved styles, axes (Log Y beside Reverse X), font,
  legend, annotations (the Graph menu's Label, Arrow, Shape and Comment). Greyed, not hidden,
  with no graph, so the bar keeps its shape.
- **Publish** is what leaves Kurve: every export, the report, Copy the graph as a picture and
  Copy the results table (out of File › Export and Edit).
- Help's menu paths follow; `ux/spec/menus-after.txt` is the new tree.

Every item kept a home: the crawl before and after compared leaf by leaf, `menucheck.py` with
nothing missing either way, the glossary count at 0. `tools/ds-test.mjs` has 18 new checks (45).

## The design system into the app, slice 3: Find a command (2026-10-28)

- **Ctrl+K** (or Help › Find a command…) opens the system's command palette over the desk: a
  search box and every command of the menu bar (about 250), found by its name, the menu it is in,
  or a word people use for it (*background*, *detrend* → Subtract baseline… and Linear detrend…;
  *fourier*, *power spectrum* → FFT filter…; *export* → the Publish menu; *cosmic ray* → Remove
  cosmic-ray spikes…), grouped by menu with each one's path, the words typed in bold and the word
  that matched named. ↑/↓ move, Enter runs, Escape or Ctrl+K closes.
- A command that cannot apply now is listed dimmed and passed over, not hidden. With nothing
  typed: the commands run last, else six places to start.
- A fix from slice 1: a superscript set into a flex label (the Fit window's "1/σ²") had become an
  item of its own with the label's gap around it.

`tools/ds-test.mjs` has 18 new checks (63); the glossary count skips the palette's list of words
people type (`CMDK_SYN`).

## The design system into the app, slice 4: what is selected has its menu in the graph's bar (2026-10-28)

- **A click selects** a curve, the fit's curve (it could not be clicked before), an axis by its
  numbers, a band, a shaded range, an annotation or the legend; a right-click selects what it is
  on. What is selected is outlined on the graph: a glow in the focus colour on a curve or the fit,
  a dashed box round an axis's numbers.
- **Its menu appears at the end of the graph's own bar** as the system's contextual button:
  *Curve*, *Fit*, *Axis*, *Region*, *Text*, *Legend*…, the same items as its right-click menu.
  A whole column selected in the worksheet does the same for its curve (*Column*). A click on
  nothing, or Esc, lets go; Shift+F10 opens the menu.
- **New commands where the menus lacked them**: the fit's curve has Show residuals, Results,
  Copy the results table, Fit window and Remove fit; a band and a shaded range have Zoom to it,
  Fit in this range and (for a shaded range) Integrate it; a band its baseline, Divide the others
  by it and Remove the band, from the graph.
- The button's words are ink on the accent fill with an accent bar: the system's accent words on
  that fill measured 5:1, and words here take 7:1 (`tools/contrast-test.mjs` checks it now).

`tools/ds-test.mjs` has 17 new checks (80).

## The design system into the app, slice 5: the Format pane (2026-10-28)

- **The Format dialog is now the Format pane**, a tool window in the dock beside the graph (the
  system's FormatPane), not a dialog over the desk: the graph can be clicked, zoomed and read
  while it is open.
- **Live, with no OK or Cancel.** Every change shows on the graph at once and is kept; a burst of
  changes is one undo step (Ctrl+Z takes it back), and a burst still running is saved before an
  undo, another graph, another project, the pane closed or the page left.
- **Selected**, at its top, chooses what it sets (each curve and the fit, each axis, each part of
  the graph); a click on the graph chooses it too: the pane turns to the curve, the fit, the axis,
  the annotation or the legend selected.
- Defaults, Saved styles (applied at once, with Undo) and Use on every graph at its foot.
- A number being typed stays in its field through a redraw from a save.

`tools/ds-test.mjs` has 14 new checks (95); the UX scripts that closed the dialog close the pane.

## The design system into the app, slice 6: the status bar answers questions (2026-10-28)

- **The status bar's readout gives the numbers of what is selected** while the pointer is off the
  graph, as Excel's does: cells selected in the worksheet (*B1:B9 · N 9 · Mean · SD · Min · Max*),
  a curve selected on the graph (the same, of its processed data), a band or a shaded range
  (*Area* with its error, *Peak at*, *FWHM*, *Span*). On the graph it still reads the pointer.
- **The same numbers as the windows that have them**: the Statistics window's for cells and
  curves (it now lists the cells selected as a row of its own and marks the selected curve), the
  Integrate window's for a band, each to the same digits.

`tools/ds-test.mjs` has 7 new checks (102).

## The design system into the app, slice 7: the Fit window and Results (2026-10-29)

- **The Fit window as the system's FitPanel**: the range is its fields, *From view*, *All* and a
  readout of its points (*81 points*); the suggestion is *Suggested:* and the model as a button,
  its reason the tooltip; the grid has *Fitted* and *Error* in columns of their own; the *On the
  graph* switches have short names (*Residuals*, *Confidence band*, *Prediction band*).
- **In the results**: switches chosen before the fit for what Results reports (confidence
  intervals, analysis of variance, correlation matrix, covariance matrix, residual analysis; a
  peak fit adds every parameter), kept per browser. The report, the copied table and the CSV
  carry all of it whatever is chosen.
- **Footers of buttons only**: the line saying how the fit is weighted went (the switch, *Weight
  by Y error*, names the column in its tooltip), and so did *Fit every column…* (Analyze › Fit
  and the Batch window have it); a peak fit's *Remove fit* joined the fit's summary.
- **Results as journals print it**: *Value* and *Standard error* in columns of their own, derived
  quantities under a *Derived* row, the residuals' scatter and the outlier limit in the
  statistics beside the table, the sections chosen open instead of folded, no paragraph at the
  foot. In a narrow Results a parameter's meaning goes under its name, so the error stays in view.
- **Notes of one line with their fix**: the number first, the fix a button at the end (*Mask*,
  *Fit again*, *Guess*, *Fit control*, *Limits*, *Show residuals*, *History*, *Go to its column*,
  *Fit window*), the whole text the tooltip and the report's. The Peaks window's and the
  History's out-of-date peaks offer *Search again* and *Peaks window*, the Fit window with no
  data *Import…*.

`tools/ds-test.mjs` has 18 new checks (120).

## The design system into the app, slice 8: dialogs and windows (2026-10-29)

- **Import**: the settings Kurve detected are tinted, with a *Detected* key, instead of
  "detected Semicolon" beside each; a setting chosen by hand offers *Auto*. *Put it in* offers
  New sheet, Add to Sheet 1, New project, the project's name beside it and both X ranges as a
  readout when they do not overlap. *Replace everything in this project* left the dialog for
  File › Replace the data…, which asks first. The rows are counted beside *Columns*; the footer
  is Cancel and Import.
- **Export figure**: the pixel size (and the tick numbers' size when they are as on the graph)
  in read-only fields, what each format is for in its tooltip, no paragraphs; Cancel and Export
  alone in the footer.
- **Preferences**: History, Appearance (Light, Dark, System; Bench, Graphite; Animations),
  Typing text, After an import, Errors; each switch's explanation its tooltip; Done alone.
- **Tool windows**: *Input* (Original data, After smooth…) where *Position* was.
- **Peaks**: Search, Range (All, + View, + Select on graph), Settings (Method, Keep if,
  Threshold, Noise, Log scale, Direction, Smoothing, Min width, Min spacing, Max peaks,
  Auto-update, Defaults), Find, Add peak, Rejected, Identify, Mark, Label; the footer Done,
  Fit…, Integrate, Labels… on one row in the dock. *Rejected* in the Fit window's finder too.
- **The empty desk**: *Import data*, one line, Import… and the examples, over an empty
  worksheet until the grid is pressed or typed in; the empty graph says the same.

`tools/ds-test.mjs` has 16 new checks (136).

## The design system into the app, slice 9: galleries drawn with the data (2026-10-29)

- **Plot setup**: each kind of plot is a card drawn with the columns ticked (line, symbols,
  columns, areas, steps, sticks, panels, offsets, two axes, a heat map's rows, boxes, violins, a
  histogram), and the sketch shows a card's kind while the pointer or the focus is on it.
- **Colour schemes** (the Format pane's Layout and colours page): a card per scheme drawn with
  the graph's own curves; the graph shows a scheme while its card is hovered or focused, and a
  click chooses it.
- **Saved styles** (the Format pane's button): a gallery of the graph drawn in each style, by
  group (Kurve's, the project's, this browser's); hovering one shows it on the graph, a click
  applies it, Escape puts the graph back, More… is the menu with save, rename and delete.

`tools/ds-test.mjs` has 9 new checks (145).

## The user's reports of 27.11, and a new way of working (2026-11-27)

**Reproduced first**, each through the interface as reported (the file picker, clicks, the menus), before any code was read; their
causes and what they have in common are in `spec/QUALITY_SPEC.md` §1 and §2.

**What changed:**
- A sheet made with + (or any sheet, graph, trend graph or matrix book) goes into the folder selected; an import no longer moves the
  sheet it adds to; a folder's menu has New sheet here and Import files here… (`xFileRule`, in `save`).
- The first import keeps sheets, folders and graphs made before it (`projBlank`, the one test of a blank project, in the four
  import paths), and the dialog offers its choices.
- One click in the Project Explorer opens a sheet, a graph, a matrix book or a trend graph.
- The menus act on the column selected in the worksheet (`wsHandCol`, `syncHandCol`, `menuHand`); a press on the menus or the
  toolbar no longer counts as leaving the worksheet.
- Two Y columns of one name are named apart: "Intensity (s2!B)" (`specName`, `specDup`).
- Combine graphs…, onto a new graph: every graph ticked.
- Preferences › Messages, off by default: what only reports an action goes to the status bar with its button (`toastKind`,
  `sbSay`, `#sbMsg`); warnings, refusals and errors pop up.

**Checked:** `tools/review-drive.mjs` 27.11, twenty checks through the interface (149 in the drive, every one passing); the suite.

**Not yet:** the sheets of different folders still share one worksheet window, as a project has one workbook (QUALITY_SPEC S.3,
workbooks); several files are still put on sheets by one rule for all of them (S.4); a hard limit of three graphs combined was not
reproduced (the dialog's unticked graph and the desk's two or three graph windows were found).

## Stabilisation S.2: the document's rules and the lived-in projects (2026-11-27)

**What changed:**
- **The document's rules, written once** (`projCheck`): column, sheet and graph ids unique, sheet names unique, every error column's
  owner, every derived column's source, the active column a Y column that is there, every graph's curves and panels there, every
  annotation's graph, every folder's parent and none inside itself, everything filed in a folder that is there and is in the
  project, no two Y columns shown under one name. Structure only, so it costs nothing on a million rows.
- **Checked after every save** wherever the page is served from 127.0.0.1 (every drive, the fuzzers, the lab day) or
  `kurve.check` is set: a rule broken is a console error, which every drive already counts as a page error.
- **The folder rule cleans up after itself**: a save that makes something drops the tree's entries of what has gone, so a sheet
  made afresh under an old id never finds an old folder.
- **Flows** (`tools/flows/`): a person's task through the interface alone, the state only read (`read()`, whose body may call only
  the functions that look, `lib.mjs`'s READ, checked by `lint.mjs`). The first, `week.mjs`, opens last week's project from a
  project file and carries on with it: a folder and its files imported into it, a sheet shown by one click, a background
  subtracted from the column selected among six of one name, every graph combined, a reload.
- **A lived-in project** (`tools/flows/fixtures/lived-in.kurve`, made by `make-fixtures.mjs`): four folders, one inside another,
  six files of one instrument whose columns share their names, graphs filed with their sheets, a figure, a step, an analysis.
- **The suite** runs the lint and every flow.

**Checked:** the whole suite with the rules checked after every save: no rule broken anywhere (the timing checks that fail only
when the drives run side by side pass alone).

## Plots, wave 7, slice 7.5: vectors and radar charts (2026-11-27)

`ux/spec/PLOT2_SPEC.md` slice 7.5. Plot › Plot the selected columns › Vectors: angle and length, Vectors to a point, and Radar; Plot
setup's cards of the same names.
- **Vectors**: a curve's points as arrows, by an angle (counterclockwise from X on the graph, degrees or radians) and a length from two
  more columns, every arrow of the graph at one scale with a key of a round length in the corner; or to a second point from two more
  columns. Heads filled, open or none, a scale typed, the key off, *Draw as a curve again*, from the curve's right-click; the status bar
  names the arrow under the pointer. Plot setup's roles Angle and Length, X₂ and Y₂, with a note until each curve has both.
- **Radar charts**: each row a spoke (named by its X, text best) and each curve a polygon, or the other way round; one range for every
  spoke (from 0, or typed) with its numbers up the first spoke, or each spoke its own, said under its name; polygons or circles for the
  grid, filled or not; a polygon with a value missing left open; the status bar says the spoke, the polygon and the value.

Checked: `tools/ref/plot2_vectors.py` (each arrow's end and head and each radar corner from the definitions in mpmath at 40 digits; 286
arrows with angles of many turns, lengths below 0 and missing values, 412 corners of three to forty spokes) through ref-test (ends
1.3e-13 px, heads 2.5e-13, corners 1.3e-13: the last bit of coordinates up to 1400 px); the fuzzer's `vecFlat` and `radarFlat` (1.2e-15 and
4.8e-16 of the largest coordinate); `tools/plot2-drive.mjs` 7.5 (31: every arrow at its place from its angle and length, a scale typed, open
heads, the key, the readout, an export, back to a curve and undone, arrows to a point, Plot setup's roles and note, every radar corner on
one range and on each spoke's own, the open polygon, the readout, spokes by curves, a range typed, the menus and Format pane, junk, a
reload, 390 px). Found on the way: radians reduced by a double 2π lost 5e-15 of an angle at twenty turns (now left to Math.cos, which
reduces exactly), and the radar's automatic range started a step below 0.

## Plots, wave 7, slice 7.4: ternary graphs (2026-11-27)

`ux/spec/PLOT2_SPEC.md` slice 7.4. Plot › Plot the selected columns › Ternary, or Plot setup's *Ternary* under *Coordinates*.
- **A ternary graph**: three columns as the parts of a whole, each row divided by its sum and drawn in a triangle, each corner a part;
  the first column a curve, the other two its B and C (read in the same rows). Six columns are two curves, nine three. A row with a
  part below 0, a part missing or no sum is left out, and the graph says how many.
- **Reading it**: grid lines parallel to the sides at tenths, each part's numbers along one side rising to its corner (anticlockwise
  or clockwise), the corners titled by the columns (typed over in place), as fractions or percentages; the status bar says the three
  parts under the pointer. Curves are symbols, or lines when chosen.
- **Plot setup** has the roles B and C: three columns chosen with Ternary are grouped at once; a curve's line shows its B and C to
  change, a column ticked as B or C joins the curve on its left, and Plot waits with a note until each curve has both. *What it
  plots…* changes them on a graph. B and C no longer say *not plotted* in the worksheet (nor a curve's colour or size column).
- **Polar graphs, faster**: 200 000 points drawn in 41 ms as a line (was 180), each point placed once and decimated on screen as the
  Cartesian graph is; an export still draws every point.
- **Budgets**: `tools/perf.mjs` measures a pie of 200 slices, a dot plot of 50 000 values in 20 categories, a polar graph of 200 000
  points and a ternary graph of 50 000 rows: 11, 35, 37 and 25 ms against 60 each.

Checked: `tools/ref/plot2_ternary.py` (each row's place from its exact sum in mpmath at 40 digits, checked against python-ternary's
projection as its source writes it; grid lines, ticks and the inverse from their definitions; 6 frames, 378 rows with parts from 1e-200
to 1e200 and those with no place, 180 inversions) through ref-test (the frame 1.1e-13 px, each place 2.3e-13 px, the grid and ticks
1.2e-13 px, the inverse's parts 3.3e-16); the fuzzer's `ternFlat` (4.9e-16 of the largest coordinate over ten seeds);
`tools/plot2-drive.mjs` 7.4 (33: two curves from six columns, every symbol and vertex at its row's place, the rows left out said, 27 grid
lines parallel to their sides, the numbers' sides either way round, percentages, the readout, the menus and Format pane, a corner
typed, an export to PDF, a B column deleted, junk settings, a reload, Plot setup's grouping, note and roles, What it plots…, 50 000
rows, 390 px). Found on the way: a corner's title typed was saved and not drawn (`plotCfg` copies the axes by name).

## Plots, wave 7, slice 7.3: polar graphs (2026-11-27)

`ux/spec/PLOT2_SPEC.md` slice 7.3. Plot › Plot the selected columns › Polar, Plot setup's *Coordinates* row, or the Format pane's
Layout page for a graph already drawn.
- **A polar graph**: each curve's X as the angle and its values as the radius (or the other way round), in degrees, radians (the rim
  then says π/6, π/3…) or gradians, the zero to the east, north, west or south, anticlockwise or clockwise; lines joined along the
  angle the short way round (350° to 10° crosses the zero), symbols, areas to the centre, error bars along the radius.
- **Its circle**: a hole in the middle, a radial range typed or automatic, a sector of the circle (points outside it not drawn, and
  counted); circles and spokes with their own switches; the radius's numbers along a spoke, thinned where they would crowd; the
  angles round the rim. All in the graph's right-click menu under *Polar* and in the Format pane.
- **Moving it**: the wheel changes the radius at the rim, the Pan tool turns the circle, a double-click shows it all; the status bar
  reads θ and r.
- **A matrix as a polar map**: its X the angle and its Y the radius, each pixel the cell it falls in, with its colour bar and the
  cell's value in the readout (the map's menu › *A polar map*, and back).

Checked: `tools/ref/plot2_polar.py` (the definition in mpmath at 40 digits with complex numbers: 34 frames of every unit, zero and
direction, holes, sectors across the zero, a turned zero, a box too small; 2 329 points, 2 779 inversions, 12 joins) through ref-test
(the frame 7.5e-14 px, each place 4.0e-13 px, the inverse 1.4e-15 of the radius, the joins 1.4e-16 of a turn); the fuzzer's `polarFlat`
(random frames up to a radius of 10⁵ px: 2.8e-15 of the largest coordinate over thirteen seeds); `tools/plot2-drive.mjs` 7.3 (33: every
point of two curves where the definition puts it for each zero and direction, read from the SVG, the seam, a hole, a sector from its
dialog, the readout, the wheel, the pan, undo, the menus and the Format pane, X as the radius, an export to PDF with ° and π, junk
settings, a reload, a matrix's polar map cell by cell and its readout, Plot setup's card, 390 px). Found on the way: an angle of several
turns, or the zero turned, lost digits in its cosine (3e-12 px), and a narrow sector's frame 5e-15 of its radius, both now reduced by a
whole turn with `%` (exact) first; the circles and spokes followed the toolbar's Grid, off by default, so a new polar graph had none;
a sector's or a radius's range passed to the next graph made from it.

## Plots, wave 7, slice 7.2: statistical charts (2026-11-27)

`ux/spec/PLOT2_SPEC.md` slice 7.2. Analyze › Statistics › Statistical charts; each chart is an analysis with a result sheet and a
report, followed when its data change, and its report's button draws it from the sheet's columns in one undo step.
- **Control charts**: X̄ and R, X̄ and S (subgroups of different sizes too, each with its own limits), individuals and moving range,
  p, np, c and u; subgroups by a column or a size; the centre and σ, or p̄, c̄ and ū, typed or from the data; d₂ and d₃ worked out
  from the range's distribution for any size up to 1000, not read from a table. The points that break Western Electric's four rules
  or Nelson's eight are ringed and labelled with the rules' numbers; two charts are a figure sharing X, the limits red and dashed,
  steps where they change. Nothing says a process is in or out of control.
- **Pareto charts**: a column of categories counted, or amounts summed by category, from the largest, with the running share on a
  right axis from 0 to 100 %.
- **Bland–Altman plots**: two methods' differences (or ratios, or percentages) against their means, the bias and the limits of
  agreement each with its interval, shaded.
- **Forest plots**: studies' estimates with standard errors or intervals, the fixed and DerSimonian–Laird effects, Q, I², τ²; the
  studies named down Y (names along Y, as along X), squares sized by weight, diamonds for the pooled estimates, a line of no effect;
  ratios combined as logarithms and drawn on a log axis.
- **Q–Q plots** against the normal, log-normal, exponential, Weibull or gamma fitted to the values, at R's, Blom's, Filliben's,
  Weibull's or Hazen's plotting positions, with the line and a band from the order statistics; a figure of one for each column.
- **A heat map with dendrograms**: hierarchical clustering's report draws the scaled data as a map in the dendrogram's order, the
  observations' dendrogram beside it and the variables' (joined the same way) above, each leaf in line with its row or column.
- The dialogs' lists of columns start from the columns ticked; a figure made of graphs just plotted takes their room together;
  a matrix's map takes names along its axes.

Checked: `tools/ref/plot2_stats.py` (the constants d₂ and d₃ at 24 digits, checked against n = 3's closed form; eleven charts from
Montgomery; Pareto by pandas; Bland–Altman with Student's t at 30 digits; statsmodels' meta-analysis with τ² truncated as DerSimonian
and Laird do; Q–Q quantiles at 30 digits from the smaller tail) through ref-test (the constants 1.6e-15, the charts' limits 3.7e-15 and
their rules exactly, Pareto exactly, Bland–Altman 1.0e-15, the meta-analysis 6.0e-15, the Q–Q quantiles 6.1e-15 and fits 1.2e-14);
`tools/plot2-drive.mjs` 7.2 (56: each dialog's defaults from the columns ticked, every chart's numbers against its pure function, each
drawn, undone, a value followed, junk settings, refusals, a reload; the heat map's cells against the scaled data and its order against
the variables' own linkage; every dialog at 390 px); `tools/stats-test.mjs` (each run rule's marks on 400 000 in-control points at its
exact rate, σ̂ unbiased, the Bland–Altman and fixed-effect intervals' coverage); the fuzzer's new generators (catSummary, pieSlices,
blandAltman, metaAnalysis, paretoOf, qqData: 1.4e-16 to 3.0e-15); ana-drive, mv-drive, plot-drive, ds-test and 7.1 unchanged. Found on
the way: Kurve's digamma 1e-11 off (a gamma Q–Q plot's quantiles 2e-11), d₃ by E[R²] − d₂² up to 9e-15 off (now from the range's
density, 4e-16), a Q–Q band's top 1.5e-13 off (now from the upper tail); and in the references, NumPy's double-precision quadrature
nodes biasing d₃ 1e-14, SciPy's t.isf 7e-15 off, statsmodels' table at 95 % whatever was asked.

## Plots, wave 7, slice 7.1: charts of categories (2026-11-26)

`ux/spec/PLOT2_SPEC.md` (wave 7, plots; its spec written this day) slice 7.1.
- **Pie and doughnut charts** (Plot › Plot the selected columns › Pie chart, Plot setup's *Categories* row): each point a slice of
  its share, named by its row's text X, the curve's labels column, its X or its row; labels of the name, value and percentage
  inside when they fit, else outside with leaders that do not overlap; the first slice's start and direction, largest first, a
  hole; several curves concentric rings, named under the chart, one colour a name in every ring; a slice pulled out by a
  double-click or its right-click; values of zero or below and masked points left out and counted; the status bar names the slice.
- **Dot plots, means with intervals, columns by category** (beside the box and violin): every value a dot (scattered, a beeswarm,
  or in rows); each category's mean, median, sum or count with ± SD, ± SE, a t interval, the quartiles or the median's interval,
  as a point or a column, the values beside it, the means joined; columns side by side or stacked. Each takes *Grouped by* a
  column of text, and the Y axis says what is drawn.
- **A panel for each value**: Plot setup's *Group by* has *Each value: A panel of a figure*, a trellis sharing X and Y.
- A text, arrow or box added on a chart of categories is pinned to the plot (on a box chart it was not drawn at all).

Checked: `tools/ref/plot2_fixtures.py` (the means, SDs, SEs and t intervals against exact rationals and SciPy, the order statistics,
the pies' shares and slice ends against exact sums) through ref-test (8.5e-16, 2.2e-16, 2.2e-16); a new drive,
`tools/plot2-drive.mjs` 7.1 (56: every slice's angles read back from the drawing, labels, the readout, pulling out and undo, the
right-click, legends, zeros, masks and thin slices with no label overlapping, rings and their colours, the Format pane, SVG and PDF
exports, junk from storage; each mean and interval at its place, the axis title, a categorical order, the statistic and interval
changed and undone, joined means, stacked columns' sums, a beeswarm with no dot overlapping, a reload; the trellis and its undo,
the gallery; a pie of 200 slices in 9 ms and a beeswarm of 50 000 values in 42 ms).

## Images, slice I.7: scale bar, channels, histogram (2026-11-25)

- **Scale bar** (Matrix › Scale bar…, Analyze › Image › Scale bar…): ImageJ's Scale Bar on the image and its PNG, its width
  opening on ImageJ's default at the magnification shown, its height and text in the image's pixels, ImageJ's colours, a box,
  a corner or the selection, a vertical bar too; kept with the matrix, one undo a change.
- **Channels** (the window's Channels button, Matrix › Channels): a book's matrices of one size shown together as ImageJ's
  composite, each in its own table and range, added (or the brightest, the darkest); *Colours: red, green, blue…*; a channel
  left out; the readout gives each channel's value; the PNG is the composite.
- **Histogram** (H on the image, Matrix › ImageJ › Histogram…, Analyze › Image › Histogram…): ImageJ's histogram of the selection
  or the whole, with its numbers as ImageJ writes them, Log, the list, and *Plot it*.

Checked: `tools/ref/ij_scalebar.py` (ScaleBar, IJ.d2s, updateComposite written again from ImageJ's source) on 1620 numbers,
680 bars and 12 composites, all equal; img-drive I.7 (18). IMAGE_SPEC's seven slices are done.

## The user's reports: columns, the worksheet's bar, steps on a graph, lining spectra up, several at once (2026-11-25)

- **Fixed: a column moved left froze the worksheet** when the project had several sheets: the move
  wrote one sheet's columns over every sheet's list and left holes in it. Only the sheet's own
  columns are reordered now.
- **Columns move right into the empty columns** past the last (the menu's Right, a letter dragged
  there): an empty column is left where each moved one was.
- **No Original / Processed switch on the worksheet's bar**: it had come back with the first step.
  A column's processed values are shown when asked for (its menu, *Show its processed values*, or
  Data › Processed values), read only, with a chip on the bar that says whose and goes back.
- **Preferences › Graphs: Link the X zoom of graphs**, off by default (the graph's ⋯ menu and
  Window › Graphs still switch it).
- **A step on a graph's curves**: the Tool window's *Apply to* is this column, this graph's curves
  or every column, remembered; with *Show it on: A new graph*, each curve gives a new column,
  together on one new graph.
- **Spectra lined up on every peak they share** (Data › Calibrate › *Line up with another
  column…*): the shift between the two first from their cross-correlation, then each one's peaks
  found, centred by a fitted Gaussian and paired, and a shift, a line or a parabola fitted to all
  the pairs by weighted least squares, with its error; the pairs and what is left over in a table.
  A reference peak at a known position is centred by a fit too (twice as precise as the top three
  points on noisy data) and is the top nearest the reference, not the highest in the window; a
  step made before keeps its three points, so its numbers do not change.
- **Several graphs and sheets at once** in the Project Explorer: Ctrl+click, Shift+click,
  Shift+arrows, Ctrl+A; their right-click opens, closes, shows side by side, combines, makes a
  figure, exports one picture, plots their columns together, processes them (*Apply to: the ones
  chosen*), moves and deletes them, each one undo step.

Checked: pipe-test (11 new, 164: the fitted centre against three points over 200 spectra, a
stronger band in the window not taken, the shift's error against its spread over 40 at three
shifts, a stretch, refusals); review-drive (40 new, 158); the menu crawl against
`menus-after.txt`; ds-test; a worksheet fuzzer seed.

## Images, slice I.6, second half: Analyze Particles (2026-11-21)

- **ImageJ's Analyze Particles** (the Threshold panel's *Particles…*, Matrix › Analyze particles…, Analyze › Image › Analyze particles…):
  each region of cells in the threshold's range a particle, ImageJ's size, circularity, edge and holes options, a row a particle under
  ImageJ's names (area, mean, centroid, perimeter, the fitted ellipse, circularity, Feret's diameters, solidity…) and a Summary.
- The outlines and numbers drawn on the image in cyan; a matrix of the particles or of their numbers; a histogram of the areas. It
  follows the scan and its threshold.

Checked: a NumPy transcription of ImageJ 1.54f's ParticleAnalyzer, Wand, PolygonFiller, FloodFiller, EllipseFitter, convex hull and Feret
on 244 particles: the same particles and cells, shapes within 4·10⁻¹⁶ (three new bench entries); `tools/img-drive.mjs` (8 new, 107).

## Images, slice I.6, first half: Threshold (2026-11-21)

- **ImageJ's Threshold** beside the image (the window's *Threshold* button, Matrix › Threshold, Analyze › Image › Threshold): the cells in a
  range drawn in red, the range by one of ImageJ's sixteen methods (Dark background or not) or typed, the count of cells and the level said.
- Each method's range is ImageJ's `setAutoThreshold` to the last digit; *Leave the empty cells out* (ImageJ counts empty cells in its lowest
  bin).
- The threshold is kept with the matrix and undone with it. **Mask** (Process › Binary › Convert to mask…, 255 and 0) and **NaN background**
  make new matrices that follow the scan.

Checked: a NumPy transcription of ImageJ 1.54f's AutoThresholder and setAutoThreshold, 672 cases equal (two new bench entries);
`tools/img-drive.mjs` (11 new, 99).

## Images, slice I.5: Process (2026-11-21)

- **ImageJ's Process menu** for a matrix, from the image's *Process* button, Matrix › Process or Analyze › Image › Process: Smooth,
  Sharpen, Find edges, Gaussian blur (sigma in cells or in the scan's unit), Unsharp mask, Subtract background (the rolling ball or the
  sliding paraboloid, a light background, smoothing first, the background itself), Filters (Mean, Median, Minimum, Maximum,
  Variance over ImageJ's circle), Math (Add, Subtract, Multiply, Divide, Min, Max, Gamma, Log, Exp, Square, Square root, Abs,
  Reciprocal, NaN background).
- Each makes a **new matrix** in its own window, with the source's lookup table, that **follows** the scan (a value typed, the settings
  changed) and can be processed again; the scan itself is never changed.
- Every value is **ImageJ's to the last bit** (its single-precision arithmetic, its kernels and edges); the method gives ImageJ's command.
- **Leave the empty cells out** (Gaussian, Unsharp mask, Mean, Variance): an unfinished scan's empty rows no longer spread through the
  image, as they do in ImageJ.
- An analysis's matrix says *Results of …* in its window's foot.

Checked: a NumPy transcription of ImageJ 1.54f's filter3x3, GaussianBlur, RankFilters, UnsharpMask, BackgroundSubtracter and ImageMath,
every cell equal on 122 operations over eight images (seven new bench entries); `tools/img-drive.mjs` (16 new, 88).

## Images, slice I.4: selections and the ROI Manager (2026-11-20)

- **ImageJ's selection tools** on the image's bar: Rectangle (chosen to begin with), Oval, Polygon, Straight line, Points, and the Hand;
  the selection drawn in yellow with handles to resize and a drag inside to move it, the arrows a cell; Esc, Ctrl+A.
- **ImageJ's keys**: M measures the selection, K plots a line's profile at once, T keeps it. Measure…, Profile… start from it.
- **The ROI Manager** (*Selections*): kept with the book; shown, renamed, updated, deleted; Show all numbers them on the image; Measure
  makes the book's *Results*, a row a selection, which follows the matrix.
- **Results on the image**: Find maxima's maxima, Spots' ellipses, a profile's line and Measure's region drawn over the image in cyan.

Checked: `tools/img-drive.mjs` (18 new, 72).

## Images, slice I.3: lookup tables and contrast (2026-11-20)

- **Lookup tables**: ImageJ's thirteen (Grays, Fire, Ice, Spectrum, 3-3-2 RGB, Red, Green, Blue, Cyan, Magenta, Yellow, Red/Green, HiLo)
  and Kurve's maps, each inverted on demand, from the image bar's table button (with a strip of each) or Matrix › Lookup table; the
  graph's colour maps list ImageJ's too.
- **Brightness and contrast** beside the image (the Contrast button or C): the histogram with the range shown over it, the table's
  strip with its ends, ImageJ's Minimum, Maximum, Brightness and Contrast sliders (the image follows as they move), Auto (ImageJ's,
  saturating more at each press), Reset, Set… (for every sheet of the book, if asked), Enhance contrast… (0.35 % saturated to begin with).
- The table and range are kept with the matrix and undone with it, never in its record; the matrix's graph uses them unless given a
  colour map of its own; the TIFF for ImageJ carries the range; **Matrix › Save the image as PNG** writes the image as shown with a
  calibration bar.

Checked: a Python port of ImageJ 1.54f's LutLoader, create8BitImage, FloatStatistics, ContrastAdjuster and ContrastEnhancer, exact on
every number (six new bench entries); `tools/img-drive.mjs` (17 new, 54).

## Images, slice I.2: the image view (2026-11-20)

- A matrix's window opens it as an **image**: each cell a block of the screen's pixels at the scan's true shape, X to the right and
  Y up, drawn as ImageJ draws a 32-bit image (grays over the values' range); *Image* and *Cells* on its bar switch.
- Resizing the window keeps the magnification and the cells' shape; it shows more of the image.
- ImageJ's magnifications (1/72 to 32): the wheel about the pointer, + and − (keys and buttons), the magnification's list, Fit, 0 or a
  double click for the whole image, 100 %; two fingers on a touch screen; a drag pans, the image kept in reach.
- ImageJ's line over the image (*8.13 × 8.13 µm (64 × 64)*) and the cell under the pointer: X, Y, value, row and column.
- A click selects a cell and Shift a rectangle, which Measure, Profile and the rest start from; the arrows move it, F2 types into it.
- The book's sheets are its channels: switching keeps the zoom and the place.

Checked: `tools/img-drive.mjs` (25 new, 37): those, the drawn pixels against ImageJ's 8-bit mapping, at phone width.

## Images, slice I.1: the map keeps its shape (2026-11-20)

The user's report: zoomed in, a scan could not easily be zoomed out, and resizing the window stretched its pixels. The plan for
working a matrix as ImageJ works an image is `ux/spec/IMAGE_SPEC.md` (ten decisions, seven slices).

- A matrix's map draws its cells square (in proportion to the steps when X and Y share a unit), the plot area the largest of
  that shape the window holds; a larger window shows more of the scan, a zoom fills the window at that scale.
- Zooming out as easily as in: the Zoom tool's Alt+click out a step and click in a step about the cell, + − and 0 on the keys
  for both axes, never past the whole scan.

Checked: `tools/img-drive.mjs` (new, 12): the cells square in a wide, a tall and a square window, a box zoom, Alt+click, a
click, the keys, a series' heat map unchanged.

## qudi's confocal scans, slice Q.8: the shift between two scans (2026-11-20)

- **Analyze › Image › Shift between scans…** (and the matrix window's Matrix menu): how far the second of two scans has moved against
  the first (drift, a back scan's lag), to a hundredth of a cell by an upsampled cross-correlation (or the phase correlation), in cells
  and in the scan's units, with a standard error from the scans' noise by data fission; the second moved onto the first, or the
  difference, as a matrix.

Checked: NumPy's registration written from Guizar-Sicairos, Thurman and Fienup (2008), the same grid point on six cases (ref-test);
known shifts to half a step; over 150 Poisson repeats the error the spread (pull SD 0.95 to 1.01), over 100 with Gaussian noise 1.07;
the cross-correlation spreading a seventh of the phase correlation with few counts (img-test, 14 new); a back scan's lag of 63 nm found
as 63.5 ± 1.5 nm (qudi-drive, 10 new). Found: a spot leaving the scan pulls the shift by about a hundredth of a cell, which Help says.

## qudi's confocal scans, slice Q.6: a profile across a width, fitted (2026-11-20)

- **Profile…**'s part *Beyond ImageJ*: a width (each sample the mean across the line), each sample's standard error (the cells' shot
  noise carried through the interpolation, or the spread across), and a fit: a Gaussian peak's FWHM or an error-function edge's 10–90 %
  width, each with its error, the centre's X and Y, the reduced χ². The report plots the samples with their error bars and the fit.

Checked: SciPy's curve_fit with the samples' covariance on six cases (the NV scan, an edge in counts, a noise-free spot), within 6e-8 of
the errors, the samples to 5e-14 (ref-test); over 300 Poisson repeats each parameter's pull SD 0.95 to 1.06 (img-test, 20 new); the
drive (12 new). Found: neighbouring samples read the same cells, so a fit that ignored it would make the FWHM's error 19 % too small;
and interpolation widens a narrow peak, which Help says.

## qudi's confocal scans, slice Q.7: intensities with their noise (2026-11-20)

- **Measure…**'s part *Beyond ImageJ*: the region's sum and mean with their standard errors (each cell's shot noise from the pixel
  time, or the ring's scatter), a background per cell from a ring of cells about the region, the sum less it with its error, the
  integrated intensity less it, and the signal to noise. The noise and pixel time start from the scan's header.

Checked: `kMeasure` against exact fractions on four cases of the NV scan (2e-16, ref-test); over 2000 Poisson repeats the sum less its
background and the background each off by their errors (pulls of SD 1.03 and 1.00), the ring's scatter likewise for additive noise
(img-test, 5 new); qudi-drive (6 new). Found: a ring that starts inside a spot's tails raises its background, which Help now says.

## qudi's confocal scans, slice Q.5: Spots, beyond ImageJ (2026-11-20)

The user's request: "Run tests on it, check that it works properly, I want analysis better than imagej". The suite ran (every part
passed but timings under load, a cut cell's double click and one fuzz case of clustering, each looked at alone); QUDI_SPEC grew
decisions 9 and 10 and slices Q.5 to Q.8.

- **Analyze › Image › Spots…**, and the matrix window's **Matrix › Spots…**: each spot a two-dimensional Gaussian (round, or
  elliptical and turned) on its background, fitted over the cells about it, spots closer than their windows fitted together. A row a
  spot: X and Y to a fraction of a cell, the FWHM (or both axes and the angle), the peak, the background, the volume, each with its
  standard error; the nearest spot, the group, the reduced χ², whether it settled. The summary: spots, the median FWHM and its spread
  (the resolution), the median background, the density.
- **Shot noise**: with qudi's pixel time (from the header's clock or pixel frequency) each cell is a count, and the fit is Poisson's
  maximum likelihood; the errors are what the counts allow. Without it, from the scatter.
- **Split spots that overlap**: two spots that make one maximum found by the likelihood ratio test, an elliptical spot not split.
- The report rings each spot at its FWHM on the matrix's map and plots the positions with both errors; the model or the residuals
  can be written as a matrix.

Checked: `tools/ref/spot_fixtures.py` writes a realistic NV scan in qudi's classic format (13 emitters, a pair 0.30 µm apart, Poisson
counts at 100 Hz) and fits six cases with SciPy's least_squares from the same definitions: the same seeds, groups and splits, every
value within 1e-7 of its error, every error within 2e-8 (ref-test, 4 new targets); `tools/img-test.mjs` (20: pulls of SD 0.96 to 1.01
over 300 repeats, no bias, splitting, the axes, the scan's emitters within 2.4 errors of the truth in half a second, refusals);
qudi-drive (12 new). Found on the way, and kept out: least squares weighted by the counts seen puts a background a standard error low;
a round start gives an elliptical fit no slope in its angle; an unweighted fit splits a bright spot into a spike.

## qudi's confocal scans, slice Q.4: ImageJ's Find Maxima and Plot Profile (2026-11-20)

- **Analyze › Image › Find maxima…**, and the matrix window's **Matrix › ImageJ › Find maxima…**: ImageJ's Process › Find Maxima
  on a matrix, with its prominence (a tenth of the values' range to begin with), Strict, Exclude edge maxima and Light background
  (the minima); the dialog counts them as it is set. A result sheet of a row a maximum in ImageJ's order: X, Y, the value and
  ImageJ's pixel; the method gives ImageJ's own command for the same. The report's **Show the maxima on its map** rings each one.
- **Analyze › Image › Profile…**, and **Matrix › ImageJ › Profile…**: ImageJ's Analyze › Plot Profile of a straight line given by
  its ends in X and Y (the cells selected, corner to corner, or the middle row, to begin with): the values a pixel apart, bilinear
  as ImageJ's, against the distance in the matrix's units; the dialog gives the samples and ImageJ's `makeLine`. The report's
  **Plot the profile** and **Show the line on its map**. Both follow their matrix.
- The matrix window's ImageJ items gathered in one submenu, **Matrix › ImageJ** (Measure…, Find maxima…, Profile…, Save as a
  TIFF (.tif)).
- Refused in words: a prominence below 0, a line's end not given, a line shorter than a pixel.

Checked: `tools/ref/ij_read.py` ports ImageJ 1.54f's MaximumFinder and ProfilePlot from its source, with ImageJ's float
arithmetic where it is float, over 7 images (spots with a flat top and an edge maximum, ties of whole numbers, empty cells, a range
under the prominence, one value, rows a third apart, pixels not square on descending axes) and 26 settings and 12 lines;
ref-test's `ijMaxima.list` and `ijProfile` exact; qudi-drive (20 new, one of them the submenu's items). Two differences, both meant: Kurve never lists an empty cell
as a maximum (ImageJ lists a NaN pixel), and a line's end within 10⁻⁹ of a pixel of a cell's centre is that centre (found by the
drive: a row at Y = 2.8333… µm read a hair off it).

## qudi's confocal scans, slice Q.3: ImageJ's Measure (2026-11-20)

- **Analyze › Image › Measure…**, and the matrix window's **Matrix › Measure (ImageJ)…** (since Q.4 **Matrix › ImageJ › Measure…**) (the cells selected as its rectangle to
  begin with): ImageJ's Analyze › Measure over the whole matrix, a rectangle, an oval or a polygon given in X and Y, into a result
  sheet: Area, Mean, StdDev, Mode, Min, Max, X, Y, XM, YM, BX, BY, Width, Height, IntDen, RawIntDen, Median, Skew, Kurt under ImageJ's
  names and in the matrix's units, and the region's histogram in ImageJ's 256 bins. The dialog counts the cells and gives the same
  selection in ImageJ's macro language; *Values as ImageJ holds them* rounds to single precision first.
- The report's **Show the region on its map** (the region drawn over the matrix's image) and **Plot the histogram**. The analysis
  follows its matrix. A matrix's map draws annotations now.
- Refused in words: a region that holds no cell, a polygon of fewer than three corners or outside the matrix, a corner that is not
  two numbers, every cell empty.

Checked: `tools/ref/ij_read.py` ports ImageJ 1.54f's Measure from its source and works the same definitions out exactly, over 9
images and 27 regions; ref-test's `ijMeasure.cells`, `.order`, `.geo` exact or to the last digit, `.stats` 7.8e-16 against exact (it
was 5e-11 on the skewness of values with a large offset until the mean's own rounding was taken out of the deviations); qudi-drive
(15 new), ana-drive, sheet-drive's matrices, ds-test (Analyze's kinds now with Image), the menu crawl. ImageJ's own raw sums are
1.8e-7 off on an SD and lose the kurtosis on a large offset: said in Help, not copied.

## qudi's confocal scans, slice Q.2: a matrix for ImageJ (2026-11-19)

- **Publish › Matrix for ImageJ (.tif)**, and the matrix window's **Matrix › Save for ImageJ (.tif)**: the matrix as a 32-bit
  TIFF with ImageJ's calibration. In ImageJ each pixel's centre is the cell's X and Y in the matrix's units, Y rises up the image
  as on Kurve's map, the values' unit is Z's, and a missing cell is NaN. The message gives the pixels and their size, says the
  values are single precision, and counts what single precision could not hold.
- **Refused in words**: an X or Y not evenly spaced (Resample… first), a pixel too small or large for a TIFF's resolution.

Checked: `tools/ref/ij_fixtures.mjs` writes 15 matrices' TIFFs and `tools/ref/ij_read.py` reads them with Pillow and with ImageJ
1.54f's reading written out from its source; ref-test (`matTiff.values` exact, `matTiff.pos` 2.7e-16 of each position's size),
qudi-drive (7 new: a qudi scan saved from both menus and read back to its positions, a refusal). ImageJ's own jar was not run:
the environment refused it.

## qudi's confocal scans, slice Q.1: read with their positions (2026-11-19)

`ux/spec/QUDI_SPEC.md`, from the user's request ("compatible with qudi Confocal data formats, it shouldn't lose the positional
information as well, I want to do some ImageJ statistics on the data as well").
- **qudi's files become matrices** when imported, dropped or chosen with others: the classic qudi's `…_confocal_xy_image_<channel>`
  and `…_confocal_depth_image_<channel>` (X and Y or Z from the header's ranges and the image's shape), its `…_data` files (the grid
  from their own x, y, z columns, a sheet a count-rate channel, and z where it varies over the image), and qudi-iqo-modules'
  `…_2D-scan_with_<axes>_axes_from_channel_<channel>` (the axes' min, max and resolution; a line of the file an X, turned into
  columns; a scan back marked; pixels not scanned empty).
- **Positions in µm** below a millimetre; every header line kept with the sheet (*Dimensions and labels…* lists them; the project
  file carries them); the channel names Z; one book a scan; one undo step; a record entry *read from the qudi file …*; a message
  with *Plot it* (dropped on a graph, plotted).
- **A 1D scan** opens the import dialog as a curve against its positions; a data file that is not a grid, as columns.
- **Refused in words**: a header without its ranges, data of the wrong shape, axes that do not make the data.

Checked against files written as qudi's own code writes them (`tools/ref/qudi_fixtures.py`: qudi-core 1.5.0's `TextDataStorage` and
the classic `save_logic`, reproduced; 13 files, `fixtures/qudi.json`): parser-test (38 new, 290: every position and value of nine
scans, xy and depth, square and not, forward and back, a stopped scan, volts, a custom tag, a POI line, a tilt, 1D; the refusals; files
that are not qudi's left alone), a new drive `tools/qudi-drive.mjs` (14: the Import button, four files at once, five dropped, a 1D scan,
Plot it, the Dimensions dialog, undo, a reload, a refusal), sheet-drive's matrices, file-drive, review-drive and ds-test.

## Closing the gap with Origin, wave 6's end (2026-11-19)

- **The suite** (every node test, the bench, every drive, a fuzzer seed, the menu crawl, the budgets): all passing but two. odd-test's
  redraw of 200 000 rows took 153 ms against 150 with ten drives sharing the processor, and passes alone; the fuzzer's PLS cases
  found SIMPLS 8e-8 off a 40-digit answer on unscaled columns, now as NIPALS (4e-14), and its judge now weighs a late NIPALS weight
  by its conditioning (scikit-learn's own was 1.8e-11 off).
- **The lab day** opens Analyze › Statistics › Multivariate's five dialogs; 40 minutes, 1 123 actions, no failures, every project
  the same after the reload, memory, page elements and listeners flat.
- **Screenshots** at 1440, 1024 and 390 px in both themes and styles: the measured-against-predicted curves were "Ratio, fitted"
  and "Ratio, cross-validated" (the toast read "Plotted Ratio, fitted, Ratio, cross-validated and y = x"), now "Fitted Ratio" and
  "Cross-validated Ratio". `tools/mv-drive.mjs` looks at every dialog of the wave at 1024 and 390 px.
- **Every sheet shown was drawn twice**: the worksheet assumed rows of 25 px after a sheet change, measured 22 and drew every row
  again behind a forced layout. It takes the sheet's own row height now; an analysis's result sheet appears 20 to 40 ms sooner.

## Closing the gap with Origin, wave 6, slice 6.5: PLS regression (2026-11-19)

- **Analyze › Statistics › Multivariate › PLS regression…**, and **Analyze › Fit › PLS regression…** beside Multiple
  regression: the same dialog. Columns: the columns ticked, one or more of them the Response (the last ticked to start
  with), a row with every variable and no response predicted. Curves: each curve a sample, its points the variables, its
  value of the series variable (typed, a number in the name, a field of the file) the response, the dialog saying how many
  have one; those without are predicted. NIPALS or SIMPLS, unit variance, Pareto or centred, the most components to try (15),
  leave one out, contiguous blocks or venetian blinds; the number of components typed, or the least RMSECV (several
  responses: the greatest mean Q²), the reason in the section's title.
- **The sheet and report**: RMSEC, RMSECV, R² of X and of each response and Q² for every number of components; the model's
  intercept, RMSEC, RMSECV, R² and Q²; the coefficients (with curves, the regression vector against X) and VIP; X weights and
  loadings; each sample's measured, fitted and cross-validated values, their residuals and scores; the predictions. From the
  report: *Measured against predicted* (fitted and cross-validated, with y = x), *RMSECV against components*, *Plot the
  coefficients*, *Plot VIP*, *Plot the scores*, each one undo step.
- **Checked**: against scikit-learn's PLSRegression for one response (weights, scores and loadings to 4e-14), NumPy's NIPALS
  at its limit for several (scikit-learn's power iteration stops 1e-8 short of it), 40-digit SIMPLS for the coefficients,
  intercept and fitted values (9e-14; scikit-learn's intercept carries 1e-12 of cancellation), cross-validated predictions by
  refitting each fold (7e-15; NumPy against cross_val_predict 2e-15). Fuzz generators against scikit-learn for the fit and for
  cross-validation (1e-12). `tools/mv-test.mjs`: NIPALS and SIMPLS the same for one response, every component the least
  squares fit, leave one out as refitting, the rows reordered and a variable in other units changing nothing, VIP's squares
  averaging to 1, both layouts with predictions, refusals; `tools/mv-drive.mjs` (19 checks: the dialog's two doors, Change
  settings, a row typed and predicted, each plot and its undo, the series changed and followed, a reload). 100 curves of
  1 000 points, ten components, left one out: 1.1 s.
- **Found on the way**: de Jong's update of SIMPLS's cross products lost 1e-8 of the coefficients where the later components
  were small: S is worked out afresh from X and Y deflated; and at the wave's end the fuzzer found SIMPLS's fitted values 8e-8 off
  a 40-digit answer on unscaled columns (NIPALS and scikit-learn 1e-14): its score was taken from the deflated X while the model
  predicts by X₀. The score is X₀r now, made orthogonal to the earlier scores with r following, and SIMPLS keeps the coefficients
  as NIPALS does (4e-14 over 150 random tables); a fold whose rest held two samples fell back to their mean
  where one component still fits (the fuzzer); copying each fold's rows with a function per value was a third of
  cross-validation's time (2.2 s down to 1.1 s).

## The user's reports: =9 on an empty sheet, a radius drawn as a line (2026-11-19)

- **=9 on an empty sheet**: a column formula that reads no column (a number, `i`, a column's mean) has 32 rows on a sheet with no
  values yet (`FX_ROWS0`, as a new Origin sheet), the sheet's rows once there are values, a column of names counted
  (`fxSheetRows`); the toast says why 32. It gave none.
- **A radius from 280 down to 50 drawn as a line**: the line joins the points in the order of X where X runs one way apart from
  noise, each part on its own across a jump back over half the data (an angle past 360°), as recorded otherwise (a loop); a curve's
  *Join the points* (right-click) and *Order* (Format pane) choose Automatic, as recorded or by X (`lineRuns`, `lineSeqs`,
  `LORD_KINDS`, the style key `lord`). The drawing alone; exports the same. The import takes a first column that runs one way
  apart from noise as X (`nearOneWay`), and *radius*, *radial*, *azimuth*, θ and φ as axis names; 2θ and φ never matched (`\b`
  after a Greek letter), the name list ends in a look-ahead for letters now.
- **Checked**: `tools/review-drive.mjs` 19.11 (typed as the user did, the rows following the sheet, a column of names, a reload;
  the jittered radius imported as X and drawn with no step back, the zigzags back as recorded, masked points, an SVG export, 9000
  points per pixel column, an angle past 360° in two runs, a hysteresis loop round as recorded, 2θ and φ), `tools/parser-test.mjs`
  (the import's rule, `nearOneWay` on a loop, groups and a short column). A million wavering points ordered in 0.6 s once, a million
  in random order left in 36 ms.

## Closing the gap with Origin, wave 6, slice 6.4: discriminant analysis (2026-11-19)

- **Analyze › Statistics › Multivariate › Discriminant analysis…**: the columns of numbers and a column of groups (text), priors
  from the group sizes or equal, the two functions plotted. The sheet and report: groups with sizes and priors; each variable alone
  (Wilks' Λ, F, p); the canonical functions (eigenvalue, share, canonical correlation, Wilks' Λ of it and those after with
  Bartlett's χ², df, p); unstandardised and standardised coefficients and the structure matrix; the functions at the group means;
  Fisher's classification functions; each row's probabilities, class, and class left one out; the classification tables. *Plot the
  scores*: a curve a group, the group means as crosses. It may read a PCA's scores and groups.
- **Checked**: against NumPy written from the definitions (the canonical functions from SciPy's eigh(B, W), Fisher's functions, leave
  one out by refitting), 40-digit determinants for Wilks' Λ (8e-15; statsmodels' MANOVA was 1.9e-11 off), and scikit-learn 1.9 with
  W divided by n as it does (posteriors 5e-13). A fuzz generator against scikit-learn; settled in 40 digits, its svd solver drops
  directions below an absolute 1e-4 and was 1.6e-5 off where Kurve was 1.8e-11. `tools/mv-test.mjs`: units and the rows' order change
  nothing, leave one out as refitting (7e-18), two groups' Λ = 1 − R², refusals. 10⁴ rows of 20 in 4 groups with leave one out in
  0.25 s (1.7 s before the updates were made on vectors).
- **Found on the way**: the probabilities lost digits (4.6e-9) on a variable far from 0 against its spread, Fisher's functions taken
  raw: they are worked out about the overall mean, the functions shown as they are.

## Closing the gap with Origin, wave 6, slice 6.3: clustering (2026-11-19)

- **Analyze › Statistics › Multivariate › k-means clustering…**: the layouts, scaling and groups of 6.2; the clusters, a seed,
  the starts (10), k compared from 2 to a number typed; Lloyd's algorithm from k-means++ starts with Hamerly's bounds. The sheet:
  each observation's cluster (text), distance to its centre and silhouette; each cluster's size, within sum of squares and mean
  silhouette; the centres in the data's units (with curves, a mean curve a cluster); the clusters against the groups.
- **Hierarchical clustering…**: Ward's, average, complete or single linkage, on Euclidean or 1 − r distances, cut into a number
  of clusters or at a height; the merges with their heights, each observation's cluster, the cophenetic correlation.
- **From the report**: Dendrogram (a curve that breaks at its empty rows, the observations named along X), Plot the clusters or
  Cluster means, Silhouette plot, Plot against k, Put the clusters in the data (a categorical column, a copy). A clustering may
  read a PCA's scores (with the PCA's sheet in front).
- **Checked**: against scikit-learn's KMeans from the same starts (the clusters exactly, centres to 5e-16) and silhouettes (3e-14),
  SciPy's linkage, cophenet, dendrogram leaves and fcluster (merges, leaves and cuts exactly, heights to 2e-15); fuzz generators for
  both; `tools/mv-test.mjs` (Ward's heights the rise in the within sum of squares, single linkage the minimum spanning tree, the
  same seed the same clusters, reordered rows, refusals); `tools/mv-drive.mjs` (18 checks). 10⁵ rows of 10 into 10 clusters with
  10 starts in 0.81 s; Ward's linkage of 3000 in 0.29 s.

## Closing the gap with Origin, wave 6, slice 6.2: principal components (2026-11-19)

- **Analyze › Statistics › Multivariate › Principal component analysis…**: columns as the variables, or each column a curve
  taken as an observation (its points the variables; curves on different X read on the first's over the stretch they share,
  said); centred, unit variance or Pareto; groups from a column of text or a field of the curves' files; the components kept
  (10 by default), the limits' level, the two components plotted. Every column of numbers is ticked to start with.
- **The result sheet**: every eigenvalue with its share and running total; the loadings (a row a variable, with its mean and
  what it was divided by; with curves, against X); the scores, Hotelling's T² and the Q residual of each observation; the scores
  of each group as a pair of columns; T² against Q with each limit as a line; the biplot's columns. The report: the eigenvalues,
  the loadings, the limits at the level and the observations past them, the method (layout, scaling, the SVD, the sign rule).
- **From the report**: Scree plot, Scores plot, Loadings plot, T² against Q (those past a limit named), Biplot (columns), Mask
  (columns: the observations past a limit masked in every column read, worked out again without them).
- **Checked**: against scikit-learn's PCA (14 fixtures; eigenvalues to 6e-15, loadings and scores to 6e-14), T² and Q with their
  limits against NumPy written from Tracy, Young and Mason and from Jackson and Mudholkar (5e-16 and 3e-15); a fuzz generator of
  random tables, scalings and components; `tools/mv-test.mjs` (the data given back by every component, the eigenvalues adding up
  to the total variance, T²'s mean k(n − 1)/n, unit variance blind to units, rows reordered, the curves layout as the transposed
  columns layout, refusals); `tools/mv-drive.mjs` (36 checks, the worker among them). A million rows of 10 columns in 1.06 s,
  300 curves of 2000 points in 0.56 s, both in the worker in the app.
- **Found on the way**: the sign rule decided by the last bit of rounding when two loadings are equal (±1/√2): now the first of
  equal ones to 10⁻¹² decides; a million small row arrays spending two seconds in garbage collection: the table is kept as a typed
  array per column, and `svd` takes columns and leaves out the factor a PCA does not use.

## Closing the gap with Origin, wave 6, slice 6.1: the SVD and the symmetric eigenproblem (2026-11-19)

- `svd` (QR with column pivoting, then one-sided Jacobi on Rᵀ) and `symEig` (tridiagonal QL) in NUMERICS, with nothing a user
  sees: the wave's engine. Against NumPy and 40-digit mpmath: singular values to 6e-15 of the largest (Hilbert matrices to
  12 × 12), a graded matrix's to 1.2e-15 of themselves, vectors to 2e-15, eigenvalues to 3e-15; a fuzz generator for each.

## Closing the gap with Origin, wave 5's end (2026-11-18)

- **The line endings.** The commit of slice 5.1 had written `kurve.html` with LF line endings, against the project's rule, so every
  diff after it claimed every line changed. CRLF is back on every line (against the last version with them, the wave's diff is
  1452 lines), and `tools/suite.sh` checks it before anything else (`crlf`).
- **The suite** green on the last slice (every node test, the bench's 299 checks, the fuzzer, every drive, the menus, the budgets).
- **LOWESS** froze the page for a minute and a half on a column of 10⁵ points: every point fitted, and the band check on an ideal
  band 30 widths long. The step now fits at points a hundredth of X's range apart at most, as R's lowess does (0.5 s), and checks a
  band with the band and the neighbours scaled down together (equal to four digits); that check had also said no LOWESS ever
  lowered a band, since its robust rounds give a noise-free band's top back, and it now measures without them. Each line is worked
  out in offsets from its own X: 2e-15 from 40-digit arithmetic where statsmodels, centring X on a weighted mean, was 4e-11 for X far
  from 0 against its span. A speed budget for it.
- **The fuzzer** gained generators for the wave's later functions: correlation, the six interpolants, LOWESS, Simpson's rule and a
  wavelet decomposition in every family and mode, each passing on two seeds. The suite's seed then found LOWESS 3.6e-10 from
  statsmodels on a window of six points with a robust round: against 40 digits statsmodels was 1.8e-9 off and Kurve 1.3e-12 (the
  rounds' median is ill-conditioned there), so a disagreement is settled by the same algorithm in 40 digits, at 1e-11.
- **A 40-minute lab day** with two new actions, Analyze › Signal processing's and Calculus' dialogs (lists and ticks changed at
  random, run or left) and their tools' steps (kept or cancelled): 1178 actions, no failures, the page never waiting more than
  15 ms, memory and listeners back down by the end, the reload losing nothing. Its longest task, 1.7 s, was an implicit fit by a
  formula (wave 4) run on the page up to 2000 points (1.2 s at 1000): past 300 points it goes to the worker now, which gives the
  same tables. *Area between two curves…*, greyed out with one column, says why in its tooltip.
- **Screenshots** of the wave's tools (the FFT's dialog, sheet and plot; the designed filter with its response; the CWT's dialog and
  map; the fitted curve's integral) at 1440, 1024 and 390 px, light and dark, Bench and Graphite, read by eye. An analysis's matrix
  was named "CWT11" and its X "X": it takes the analysis's name and the column's X now. Placeholders were cut in four dialogs (the
  monospaced face of a decimal field): placeholders take the interface's face, the ranges are wider, and `sig-drive.mjs` measures
  every placeholder of the wave's dialogs. The integral's method went into its readout's tooltip.
- **Origin's tutorials** for the wave could not be worked: originlab.com is refused by this environment's network, as before.

## Closing the gap with Origin, wave 5, slice 5.8: calculus, further (2026-11-18)

- **Analyze › Calculus › Integrate as an analysis…**: each column's area by the trapezoid and by Simpson's rule (SciPy's, uneven X
  and Cartwright's last interval included), each with its error from the Y errors, the area of |y| and the centroid, in a result
  sheet. **Area between two curves…**: the signed and the absolute area over the X two columns share, and where they cross.
- **Analyze › Fit › Integrate the fitted curve…**: the area under the fit from one X to another, by adaptive Gauss–Kronrod to
  1e-12, its error from the parameters' covariance, said as it is typed and put in the History.
- **Smooth** gains LOWESS (statsmodels' `lowess`, its robust rounds and `delta`) and LOESS (a parabola about each point).

Checked: 26 new reference cases (`fixtures/sig-calc.json`: SciPy's `simpson` and `trapezoid` to 3e-15, statsmodels' LOWESS and
LOESS written from Cleveland and Devlin to 1.5e-14); `sig-test.mjs` 15 more (Simpson exact for a cubic and, uneven, a parabola, the
error from the Y errors, a range read in, the area between a curve and itself, a crossing, LOWESS whatever the rows' order,
Gauss–Kronrod against √π); `sig-drive.mjs` 9 more (both analyses from the menu, LOWESS in Smooth, a fitted Gaussian's integral
against its closed form with an error, the dialog's readout as typed and its History line).

## Closing the gap with Origin, wave 5, slice 5.6: wavelets (2026-11-18)

- **Analyze › Signal processing › Wavelets**: *Decompose (DWT)…* (each level's coefficients, and each level alone on the column's X,
  adding up to the column), *Wavelet denoising…* (a step: universal, SURE or minimax thresholds, soft or hard, the noise read from
  the finest level and said), *Continuous (CWT)…* (a matrix of the analysis's own against X and scale or frequency). PyWavelets'
  filters (Haar, Daubechies 1–20, symlets 2–20, coiflets 1–5) and its nine rules for the ends.

Checked: 294 new reference cases against PyWavelets (`fixtures/sig-wav.json`: dwt in every mode to 9e-16, wavedec, waverec,
idwt, dwt_max_level, cwt with ten wavelets to 1.4e-14, denoising written from Donoho and Johnstone to 1.2e-15); `sig-test.mjs` 6
more (reconstruction for 45 wavelets in 9 modes, denoising halving the error, a sine's scale, refusals, the analysis's levels adding
up); `sig-drive.mjs` 6 more.

## Closing the gap with Origin, wave 5, slice 5.5: the spectrogram (2026-11-18)

- **Analyze › Signal processing › Spectrogram…**: the short-time Fourier transform of a column as scipy.signal.spectrogram makes
  it, into a matrix of the analysis's own (time from the column's X, frequency, power density, power or magnitude, dB if asked),
  drawn as a map from its tab's menu; worked out again with the column, in the worker when large.

Checked: 5 new reference cases (every cell of SciPy's spectrograms, to 7e-16); `sig-test.mjs` 4 more (a chirp's ridge, the matrix's
axes and units, a refusal, a million points); `sig-drive.mjs` 4 more.

## Closing the gap with Origin, wave 5, slice 5.4: envelopes (2026-11-18)

- **Analyze › Signal processing › Envelope…** (a step): the Hilbert envelope about the mean, the phase, the instantaneous frequency
  (in the reciprocal of X's unit) or the Hilbert transform; or the upper, lower or middle envelope through the extrema, joined by
  PCHIP, a spline or straight lines.

Checked: 81 new reference checks (`fixtures/sig-env.json`: scipy.signal.hilbert, the envelope, phase and frequency, argrelextrema,
the extrema joined as SciPy's interpolants), all at once; `sig-test.mjs` 6 more (A·cos + c reads A + c, a chirp's frequency, the
upper envelope through every maximum, the step's names and units); `sig-drive.mjs` 5 more; a budget in `perf.mjs`.

## Closing the gap with Origin, wave 5, slice 5.7: interpolation into columns (2026-11-18)

- **Analyze › Calculus › Interpolate…**: columns read at so many evenly spaced X, a step, or another column's X, by straight
  lines, cubic splines (not a knot, natural, clamped), Akima and modified Akima, PCHIP, or a smoothing spline (λ typed or by
  cross-validation), all as SciPy's; extrapolation only when asked; a column saying measured, interpolated or extrapolated.
- **Data › Matrix › From scattered X, Y, Z…**: three columns onto a grid by Delaunay's triangles, a thin-plate spline or Shepard's
  weights, as a matrix that belongs to the analysis: read only, worked out again with its columns, drawn as a map from its tab's
  menu, cut from it or deleted with it, undone.
- The dense solver behind the thin-plate spline is blocked as LAPACK blocks it: twice as fast.

Checked: 108 new reference checks against SciPy (`fixtures/sig-interp.json`: every interpolant in and past the data to 3e-15, the
smoothing spline and its GCV λ, griddata, RBFInterpolator, Shepard's weights; Kurve and SciPy measured against 40 digits where they
differed); `sig-test.mjs` 14 more (through every point, a line and a constant kept, a plane kept by the griddings, the analyses
whole, the speeds); `sig-drive.mjs` 16 more; two budgets in `perf.mjs`.

## Closing the gap with Origin, wave 5, slice 5.3: correlation and convolution (2026-11-18)

- **Analyze › Signal processing › Correlation…**: auto- or cross-correlation into a result sheet, lags in X's unit from where each
  column starts, four normalisations, the means off, lags up to a number; the report gives the largest value's lag and says which
  column follows which.
- **Coherence…**: two columns on the X they share, by Welch's segments: coherence, the cross-spectrum's magnitude and phase.
- **Convolution…** (a step): a Gaussian, Lorentzian, box, triangle or exponential kernel of a width in X's unit, or another column
  as the kernel; the area kept; the column mirrored past its ends or zero. **Deconvolution…** (a step): Wiener's, its noise-to-signal
  ratio typed or estimated, the noise's rise said.

Checked: 54 new reference checks (`fixtures/sig-corr.json`: numpy.correlate and convolve directly and by the FFT, the four
normalisations, scipy.signal.csd and coherence, the mirrored convolution through numpy.pad, Wiener's deconvolution written from its
definition), all past their targets at once; `sig-test.mjs` 13 more (a shifted copy at its lag, widths in quadrature, a blur undone,
coherence 1 with itself, the steps whole, 10⁵ points correlated in 104 ms); `sig-drive.mjs` 11 more.

## Closing the gap with Origin, wave 5, slice 5.2: filters designed (2026-11-18)

- **Analyze › Signal processing › Filter (designed)…**: a step that designs its filter as SciPy does (Butterworth, Chebyshev I and
  II, elliptic, Bessel, or FIR by a windowed sinc; low-pass, high-pass, band-pass, band-stop; order 1 to 20; edges in the reciprocal
  of X's unit) and runs it as second-order sections forwards and backwards (zero phase) or forwards only. The response is drawn
  under the settings, in dB on a log scale of frequency, the edges dashed, before OK.
- **Notch…**: a frequency (and its harmonics) taken out by SciPy's iirnotch, forwards and backwards.
- Each step warns of uneven or unsorted X, of ringing longer than a third of the data, of a low-pass lowering a clear band; an edge
  at or past Nyquist is refused naming the Nyquist frequency in its unit.
- The mean a detrend takes off (the FFT, Welch) is a compensated sum; Find a command knows low-pass, Butterworth, notch, hum, PSD.

Checked: 125 new reference checks against SciPy (`fixtures/sig-filt.json`: 140 designs section by section to 2.4e-12 and their
responses to 8e-12, sosfiltfilt to 1e-14, firwin, filtfilt, iirnotch, lfilter_zi, SciPy's refusals); `diff-fuzz.py` gains the FFT,
Welch and sosfiltfilt (random designs, judged on their conditioning; Kurve and SciPy measured against 40 digits where they
differed); `sig-test.mjs` 15 more (each design's magnitude at its edges, zero phase, the notch, the step whole, an order-20 filter on
10⁶ points in 84 ms); `sig-drive.mjs` 12 more; four speed budgets in `perf.mjs`.

## Closing the gap with Origin, wave 5, slice 5.1: the transform, with its output (2026-11-18)

- **Analyze › Signal processing › FFT…**: the discrete Fourier transform of each column ticked, at any length (Bluestein's
  chirp where it is not a power of two), into a result sheet: frequency (in the reciprocal of X's unit: Hz for seconds, cm for
  cm⁻¹) and the columns chosen, amplitude, power, power spectral density, phase (unwrapped, degrees), real and imaginary
  parts, power in dB. Ten windows (rectangle, Hann, Hamming, Blackman, Blackman–Harris, flat top, Kaiser β, Tukey α,
  Bartlett, Gaussian σ), a trend taken off, padding, one or two sides (shifted from −fs/2). A sine of amplitude A reads A, its
  power A²/2, and the density integrates to the mean square, with any window; the report says so, with the window's gains
  and the frequency of the largest amplitude.
- **Power spectrum (Welch)…**: SciPy's `welch` (segments, overlap, detrend, density or spectrum, mean or median).
- **Inverse FFT…**: a real and an imaginary column back to the signal, both sides or one (irfft); it can read an FFT's own
  result columns.
- X out of order is sorted, uneven X read on an even grid, each said; a refusal is in words. Past 400 000 points the worker.
- The tab's menu: *Plot the spectrum*. Help: *Signal processing*.

Checked: 138 new reference checks against NumPy and SciPy (`tools/ref/sig_fixtures.py`: the FFT at 56 lengths to 1.7e-15,
every window to 7e-16, the periodogram and Welch to 1e-15, SciPy's refusals refused); `tools/sig-test.mjs` (40: Parseval, a prime
length of 1 000 003 against a closed form, a sine's amplitude with four windows, Welch on white noise, the units, the inverse
round trip); `tools/sig-drive.mjs` (24: the menu path, every control of the three dialogs, Plot, recalculation and undo, the
worker at 500 000 points).

## Closing the gap with Origin, wave 4's end (2026-11-15)

- **The suite** green on the last slice: every node test, the bench (231 checks), the fuzzer, every drive, the menus and 47 speed
  budgets.
- **A 40-minute lab day** with a new action: Analyze › Fit's dialogs opened, their lists and ticks changed at random, then run or
  left. It found a fault from 06.11: every move of the pointer over a map of a series threw (its readout read the rows' order,
  which the cached grid no longer kept); fixed, and odd-test reads the value under the pointer. Memory, page elements and
  listeners came back down by the end, and the reload lost nothing. A second, on the fixed build: 1401 actions, no failures, the
  page never waiting more than 16 ms, the longest task 248 ms.
- **Screenshots** of the wave's tools (a robust fit with bootstrap intervals in Results, multiple regression's dialog and report,
  Compare models, a fitted surface as a map, an implicit fit's plot) at 1440, 1024 and 390 px, light and dark, Bench and
  Graphite: read by eye. Results' statistics box cut a long line (the robust fit's) at its edge; it wraps after a semicolon now.
- **Origin's tutorials** for the wave could not be worked: originlab.com is refused by this environment's network, as in waves 1
  to 3. Gander, Golub and Strebel's published circle and ellipse stand in for the implicit fit's (every printed digit).

## Closing the gap with Origin, wave 4, slice 4.5: implicit fits (2026-11-15)

- **Analyze › Fit › Implicit fit…**: a curve f(x, y) = 0 through points whose x and y are both measured, fitted by orthogonal
  distance (each point's distance to its nearest place on the curve): a circle (centre and radius, started from the algebraic
  circle), an ellipse (centre, the longer and shorter half axes, the turn in degrees, started from the algebraic ellipse) or your
  formula of x and y, with a start for each parameter; each parameter's start, fix and limits in the dialog.
- **The result sheet**: each parameter with its unit, standard error, t, p and interval, the statistics (the sum of squared
  distances, their scatter), each point's signed distance and its foot on the curve, and the curve's points; it follows its
  columns. *Plot it over the data* draws the points and the curve on a new graph.
- **An ellipse's distance**: Eberly's root by Newton's method, in s near the curve and in s + 1 near the long axis inside a thin
  ellipse, where each keeps its digits: right to 2 × 10⁻¹⁵ near that axis and to a few parts in 10¹⁶ of the axis near the curve,
  twice as fast as bisection.
- **Checked**: Gander, Golub and Strebel's circle and ellipse to every digit they print; those and four more against SciPy's
  least_squares on the parametric form polished on the exact distances (1.2e-7 of an error) and SciPy's odr in its implicit mode;
  490 distances to ellipses against 40-digit arithmetic; a fuzzer of random arcs and of distances; recovery, a shift and a turn,
  distances against a sampled curve, the radius's error against its spread over 300 repeats, refusals; in the browser, the
  dialog, an ellipse, a formula, the plot, a reload; two perf budgets.

## Closing the gap with Origin, wave 4, slice 4.4: surface fits (2026-11-15)

- **Analyze › Fit › Surface fit…**: z as a function of x and y, from three columns or a matrix; a plane and polynomial surfaces
  of order 2 to 5 solved directly (in x and y centred and scaled, the coefficients in powers of x and y with their units), a
  turned Gaussian or Lorentzian surface (its level, height, centre, FWHM along its axes and turn in degrees, started from the
  points above half its height), or your formula of x and y; each parameter's start, fix and limits in the dialog.
- **The result sheet**: each parameter with its unit, standard error, t, p and interval, the statistics, each point's fitted value
  and residual; it follows its columns or its matrix.
- **Under the report**: the fitted surface as a matrix (the matrix's own grid, or 101 × 101 over the data's extent), computed by
  its formula and drawn as a map, one undo step; the residuals as a matrix (from a matrix) or as a map of the points (from
  columns).
- **Checked**: five polynomial surfaces against the same least squares in exact rationals, six other surfaces against SciPy's
  least_squares; each model recovered within four errors, a polynomial's values whatever the origin, refusals; in the browser,
  both sources, the matrices and maps, a formula, a reload; two perf budgets.

## Closing the gap with Origin, wave 4, slice 4.7: peak fits, further (2026-11-15)

- **Two shapes**: the exponentially modified Gaussian (a tail towards higher x, by the scaled complementary error function so a
  long one does not overflow) and the Doniach–Šunjić line of a metal's core level (α above 0 tails to higher x, below to lower),
  each with its top, height and FWHM measured from the line; a Doniach–Šunjić's area is its Lorentzian limit's, and the fit
  says so.
- **Your function as a shape**: the function editor's *A peak shape too*, with its centre, area and width named (guessed from
  the names, one parameter in two roles refused), offers it among the peak fit's shapes as *(yours)*; the fit keeps a copy.
- **Shirley and Tougaard baselines fitted with the peaks**: Shirley's two ends fitted, the background between them Shirley's
  iteration on the data; Tougaard's level and B fitted with the universal or three-parameter cross-section, its C, D and the
  side the losses fall on in the baseline's card; the report's Method says how each was found and on how many points.
- **In the processing**: Shirley and Tougaard as methods of Subtract baseline (the number of rounds, B with its unit, the
  losses on the wrong side warned of); Fourier self-deconvolution in Data › Transform (width, narrowing, Bessel, triangle or
  Happ–Genzel apodisation; its width suggested from the bands; the noise's rise said, and warned of past 2 % of the bands).
- **Checked**: Shirley's iteration, Tougaard's integral and the self-deconvolution against NumPy written from the papers (38
  cases and the fuzzer's random ones, worst 7.5e-15, Shirley bit for bit; Kurve's FFT now works out each twiddle factor
  directly, which took the self-deconvolution from 1.2e-12 to that); each shape integrating to its area with its stated FWHM, a doublet of each recovered, your Gaussian as a
  shape giving the built-in's numbers to 1e-7, Shirley and Tougaard baselines on data made from them recovered to 1e-6; the
  steps' checks; in the browser, each shape picked, a Shirley baseline fitted with two peaks and kept across a reload, Tougaard's
  settings, your function as a shape, the steps in the History.

## Closing the gap with Origin, wave 4, slice 4.6: more models (2026-11-15)

- **From 25 models to 105**, in eight kinds (Physics and Distributions new): a line through the origin, two segments with
  their break, the reciprocal, a hyperbola, four rational functions; the stretched exponential, two-phase association, the
  monomolecular, von Bertalanffy, Chapman–Richards, Weibull, Richards and logistic growth, A → B → C and parent–daughter
  decay; the five-parameter logistic, two-site and biphasic dose–response, Hill with a start, the Langmuir, Freundlich, Sips
  and BET isotherms, error-function, tanh and arctangent steps; Pearson IV, the exponentially modified Gaussian, split
  Gaussian and Lorentzian, Gram–Charlier, Edgeworth, Doniach–Šunjić, Fano, the asymmetric double sigmoid, logistic, sech and
  Student's t peaks, a Gaussian on a line, two Gaussians, two Lorentzians; a power law and a logarithm with offsets, a power
  onset, Vogel–Fulcher–Tammann, Eyring, Nernst; Debye's and Einstein's heat capacities, Bloch–Grüneisen, Curie–Weiss,
  Planck's law in wavelength and frequency, Wien, Drude, two Arrhenius terms, Tauc's direct and indirect edges, the Urbach
  tail; a sine squared, two sines, a sine on a line, the sine of a square root, a smooth sawtooth, Fourier series of one to four
  terms; the normal, log-normal, gamma, Weibull, beta and Cauchy densities and three cumulative curves. Each with its
  parameters' meanings and units, a guess from the data, a sketch, derived values and Origin's names among its search words.
- **Checked**: each recovered from its own guess at 0.01 % and 2 % noise; each function against its formula in 30-digit
  mpmath (800 values, worst 4e-14); peaks integrating to their areas, Debye's limits, Planck's peak at Wien's; sixteen of
  Origin's names found by the search; Debye's heat capacity and a gamma distribution fitted in the browser.

## Closing the gap with Origin, wave 4, slice 4.8: honest intervals (2026-11-15)

- **Robust fits**: *Robust* in the Fit window's options (curve and peak fits), Huber's or the bisquare's weights, by iteratively
  reweighted least squares from the least-squares fit, the scale the residuals' median absolute deviation; the residuals under
  the graph drawn as large as their points count, Results' *Robust weights* section (the scale, the rounds, the points that
  count least), a note with the count, the statistics, the report and the CSV; the prediction band with the robust scale; a fit
  of every column and a fit that follows its data robust too.
- **Bootstrap intervals**: ticked in the Fit window's options, each fit's parameters resampled (cases or residuals, 200 to
  10 000 times, a seed) in the compute worker, with a progress line and *Stop*; Results' *Bootstrap* section sets each
  parameter's bootstrap error and percentile interval beside the curvature's, *Another seed* runs it again; the report, the
  copied table and the CSV carry it. The linear model's dialog takes a bootstrap of its coefficients too.
- **Checked**: statsmodels' RLM (HuberT, TukeyBiweight, the H1 covariance) on six fixtures to 2e-12 and on random polynomials
  with outliers by the fuzzer to 1.6e-11, the errors included (a polynomial's derivatives exact); a robust line not pulled by
  planted outliers, Huber's efficiency near 0.95, its H1 error against its spread; the bootstrap interval's coverage of a known
  slope over 400 data sets, the same seed giving the same numbers.

## Closing the gap with Origin, wave 4, slice 4.3: comparing fits (2026-11-14)

- **Analyze › Fit › Compare models…**: two to five fit settings (the fit on screen, saved settings, your functions, any built-in
  model) fitted to the same points of a column; each one's residual sum, R², AIC, AICc, BIC, ΔAICc and Akaike's weight, the F
  test for each nested pair, each model's parameters. An analysis with its result sheet, worked out again when the data change.
- **Analyze › Fit › Compare data sets…**: one setting on two or more columns, alone and with every parameter (or one) shared;
  the F test and the criteria of the two, each parameter's values side by side.
- **Checked**: SciPy's curve_fit for each setting's χ² (to 1e-14), statsmodels' compare_f_test for nested polynomials, the
  criteria in closed form, a comparison of data sets against curve_fit on the columns laid end to end; the F test's size over
  2 000 data sets, columns from one model told apart about 5 % of the time.

## Closing the gap with Origin, wave 4, slice 4.2: multiple regression (2026-11-14)

- **Analyze › Fit › Multiple regression…**, the linear model's second door, grows: *Weights* (a column among those ticked,
  each row's value as 1/σ²; weighted least squares, refined in double-double); each coefficient's **variance inflation
  factor** on the sheet and, with the scaled design's **condition number**, in the report's *Collinearity*.
- **Influence of each row** on the result sheet: the standardized, studentized and studentized deleted residuals, the
  leverage, Cook's distance and DFFITS, in each row's place. **Predictions**: the rows with every X and no Y predicted, and
  every row's confidence and prediction limits.
- **Partial residual plots** under the report: a graph each column of numbers (the residuals plus its terms, and their
  line), in a figure, one undo step.
- **Analyze › Fit › Best subsets…**: a response and up to 20 columns (some always in); every subset fitted (a sweep a
  step), the best of each size with R², adjusted R², Mallows' Cp, AIC and BIC, ordered by the one chosen; *Fit one of
  them…* opens the linear model on it.
- **Checked** against statsmodels (WLS, its R² for the VIFs, OLSInfluence on the whitened problem, get_prediction) and
  NumPy's condition number on 11 designs to 1e-12, every subset enumerated by lstsq, the fuzzer's random designs; the
  95 % prediction interval holding 95 % of new values over 2 000 data sets.

## Closing the gap with Origin, wave 4, slice 4.1: polynomials by QR (2026-11-14)

- **A straight line or a polynomial is solved, not iterated**: least squares through the linear model's QR in X centred
  and scaled to [−1, 1], refined in double-double; the Fit window says *Solved directly*, Results, the report and the CSV
  *Least squares (QR)*, with no iterations; the same for a fit of every column and a fit that follows its data.
- **Far from zero it keeps its digits**: the coefficients are reported in powers of x, but the curve, its bands, Find X/Y,
  the residual analysis and the worksheet's `fit(B)` are worked out from the centred ones. On three days of readings
  timed in seconds since 1970, a polynomial of order 5 written in powers of x is 10⁵ off its own curve; the centred one
  is exact to 10⁻¹⁵ (the bench's rationals).
- **A coefficient fixed** is honoured by the solve; a limit the solution breaks, a constraint or the X errors send the fit
  to Levenberg–Marquardt, started from the solution. A polynomial of order 10 joins the list.
- **The bench**: NIST's certified polynomials (Norris, Pontius, Filip of order 10, Wampler 1–5, NoInt1–2) to 13–15
  digits; the least-squares solution of the doubles in rationals on twelve cases far from zero, weighted and with
  coefficients fixed; NIST's 27 nonlinear sets through Levenberg–Marquardt from both starts (6–11 digits; four first
  starts end in another minimum, named); the fuzzer's random polynomials. NIST's files are in `tools/ref/nist/`.
- **A million points** at order 10 are streamed a row at a time (Givens rotations): 0.5 s and no copy of the design.

## Closing the gap with Origin, wave 3, slice 3.6: matrices (2026-11-14)

- **Matrices**, as Origin's: books of grids of Z with their X and Y. *Data › Matrix › New matrix…* (a size, X and Y from
  first to last, empty cells, a number or a formula of x, y, i and j), *From columns…* (the worksheet's block selected, X
  along its first row and Y down its first column when they read so), *From a picture…* (a PNG or JPEG, grey or one
  channel, 0 to 255).
- **A window for each book**: the grid (X along the top, Y down the side), a tab for each matrix, the cell's value
  above and the size, the state and the selection's numbers below; typed into, cleared, copied and pasted as the
  worksheet is. Values typed or read are original data, each change in the matrix's own record with its check code.
- **Set values…** (a formula reading x, y, i, j, constants and other matrices of its size; worked out again when they
  change), *Keep the values only*, *Dimensions and labels…*, *Transpose*, *Flip*, *Turn*, *Crop…*, *Resample…*
  (bilinear), *Arithmetic…* (a new computed matrix), *To columns* (X, Y and Z, or a block): each one undo step.
- **Plot › Plot a matrix**: a graph drawing it as an image, filled contours, contour lines or both, the colour bar
  titled by Z, the readout naming the cell; exported and reported as any graph.
- Kept in the project, its files and every tab: a million cells are saved, undone and reloaded with their values
  shared, not copied.

Checked: NumPy, SciPy and PIL on 106 cases (`fixtures/mat.json`: transforms, crops, arithmetic, from and to columns and
pictures exact, resampling within 2e-16 of the largest value) and a fuzzer for turns, arithmetic and resampling;
stats-test's properties (a transpose twice, four turns, two flips give the grid back, crops are slices, resampling to its
own size changes nothing); sheet-drive (29 checks); odd-test (junk and a matrix of 10⁷ cells from the store); budgets (a
million cells drawn as a map in 13 ms, transposed in 45 ms); screenshots at 1440, 1024 and 390 px in both themes.

## Closing the gap with Origin, wave 3, slice 3.2: two worksheet windows (2026-11-14)

- **A sheet in a window of its own** beside the worksheet window: a tab's right-click (or the Explorer's) *Open in a window
  of its own*, or Window › New worksheet window. The window in front is worked in; the other shows its sheet's cells, the
  wheel scrolls them, and a click on a cell brings it forward with that cell selected.
- **A column dragged by its letter onto the other window** (or its taskbar button) moves to that sheet with its error bars;
  one Undo.
- The worksheet window keeps its tabs; a sheet with a window of its own has its tab bring that window forward. Closing the
  window leaves the sheet; deleting the sheet closes the window; renaming it renames the window. Kept across a reload.

Checked: sheet-drive (17 new checks: both windows, typing in each, the keys, the tab, a column dragged and undone, renamed,
deleted and undone, a reload, closed, the menu, the last sheet kept, 1024 and 390 px), screenshots at 1440, 1024 and 390 px,
a lab day with sheets in their own windows among its actions.

## Closing the gap with Origin, wave 3, slice 3.7: Excel (2026-11-14)

- **An .xlsx or .xlsm file** (Import, Ctrl+O, a drop) is read from its cells: numbers with every digit, text as text (007 stays
  007), TRUE and FALSE as 1 and 0, errors as text, dates and times by the cell's number format in either date system, a
  formula's value as Excel last worked it out.
- **Several sheets** are listed first with their sizes (a hidden one said, *Every sheet*); one ticked goes through the import
  dialog, its sheet named after the Excel sheet; several come in at once, each on a sheet of its own, one undo step, one
  record entry, one log line. Dropped, the sheets Excel shows come in so.
- **Frozen rows of text are the header**: names, then units, then comments; a column that is one formula all the way down
  says so in its comment.
- **Publish › Data as Excel (.xlsx)**: every sheet with values as a workbook, names, units and comments frozen at the top,
  numbers, text and dates as Excel keeps them.
- **A table pasted from a web page** is read as its rows and cells, a cell spanning rows or columns filled into each.
- Refused in words: not a zip, cut short, protected by a password, a zip64 file, another compression, a damaged part, a Word
  document.

Checked: parser-test (51 new: every cell of six workbooks made by openpyxl, some with their XML written by hand, against
openpyxl's reading, `fixtures/xlsx.json`; seven refusals; the import's reading; Kurve's own workbooks read back; inflate against
zlib at every level), the fuzzer's `xlsxBytes` (random sheets written by Kurve, every cell read back by openpyxl and pandas),
sheet-drive (21 new checks), two budgets (200 000 rows × 3 written in 1.1 s, read and imported in 2.4 s).

## Closing the gap with Origin, wave 3, slice 3.5: reshaping (2026-11-14)

- **Data › Reshape**, ten kinds, each an analysis with a result sheet that follows its data: *Stack columns* (wide to long, with
  columns kept beside), *Unstack* (by order, or matched by an identifier), *Split by groups* (a block a level, or every n rows),
  *Pivot table* (two columns' levels, seven aggregates, totals), *Reduce rows* (every nth, merged every n, bins of X), *Duplicate
  rows* (first, last, averaged, or only the duplicates; a tolerance for numbers), *A sorted copy* (up to three columns), *Transpose*,
  *Join two sheets* (inner, this sheet's rows, both) and *Append sheets* (by name or position, each row's sheet named).
- They read the cells as the worksheet holds them, numbers and text, and write them back as such; their rows can be limited and a
  filtered sheet's rows taken; Cut from its data keeps the cells on an ordinary sheet.

Checked: `fixtures/reshape.json` (68 results against pandas: melt, pivot, groupby, drop_duplicates, merge, concat; 1.5e-16 at worst),
stats-test (the round trips and totals, refusals), sheet-drive (20 new checks), three budgets (a stack of 20 × 100 000 in 106 ms, a
pivot of a million rows in 310 ms, a join of 100 000 × 100 000 in 69 ms).

## Closing the gap with Origin, wave 3, slice 3.4: conditional formatting (2026-11-14)

- **Data › Conditional formatting and a column's menu**: a *colour scale* (two colours, light to strong, or three, through the
  sheet's own colour at the median; the ends and the middle can be typed) or *highlight cells* that meet a filter's condition,
  repeat or appear once, with one of eight fills; the dialog counts the cells.
- **Several rules a column**, the first that has something to say of a cell filling it and a new one first; *Manage the
  rules…* moves, changes and deletes them; *Clear the rules* of a column or the sheet. Each change one undo step.
- **Fills made from the panel's colour**, so words on every one read at 7:1 or more in both themes and both styles; a selected
  range shows the selection over them. A view kept with the project: values, graphs, exports and the check code untouched.
- A fix: the filter dialog of 3.3 left its listeners on the shared dialog body, so the next dialog ran them.

Checked: `tools/sheet-drive.mjs` (26 new checks), `tools/contrast-test.mjs` (the 22 fills in four looks, 88 new), a budget (2000
columns with a scale on each, 34 ms, as without), screenshots in both themes.

## Closing the gap with Origin, wave 3, slice 3.3: filters (2026-11-14)

- **Data › Filter and a column's menu**: keep the rows whose value is ticked (every value with its count, searched) or that
  meet one or two conditions (equals, less than, between, among the largest or smallest with ties kept, above the mean,
  contains, begins with, is empty…), joined by and or or; the dialog counts the rows it would show.
- **A view**: the funnel on a filtered column's letter, *21 of 40 rows shown, filtered by B* in the foot with Clear; rows keep
  their numbers; graphs, fits, formulas, processing, exports and the check code read every row.
- **A row being typed in does not vanish**: a value that would fail the filter stays in view until *Apply again*, the funnels
  and the foot saying the filter is older than the data. Paste, fill and inserting rows ask to clear the filter first.
- **Analyses keep their own rows**: one made on a filtered sheet takes the conditions (ticked in its dialog, said in its
  report) and works them out on its data each time, whatever the filter does afterwards.
- Fixes found by the worksheet fuzzer on its new path: a fill treated a text cell as empty (under the lock it overwrote a
  recorded text; unlocked it left the text behind the number, lost on reload), and a formula set on a column of names kept
  the names.

Checked: `fixtures/filt.json` (every condition on four sizes of numbers and of numbers, text and empty cells, and two columns,
against pandas: every row the same, 216 cases), `tools/sheet-drive.mjs` (31 new checks), the worksheet fuzzer with filters,
two budgets (a filter on a million rows, 198 ms; the sheet drawn with it, 19 ms), screenshots in both themes and at 390 px.

## Closing the gap with Origin, wave 3, slice 3.1: formulas, further (2026-11-14)

- **A column's formula reaches other rows**: `B[i-1]` the row above, `B[1]` the first, `x[i-1]` the X above; a row
  outside the column, or one that is not whole, is empty.
- **The whole column as one number**: `sum`, `mean`, `sd`, `var`, `se`, `median`, `count`, `min(B)`, `max(B)`,
  `percentile(B, 90)` of a column or any expression over every row, text and empty cells left out; `cumsum(B)` the
  running sum.
- **Conditions**: comparisons give 1 or 0, `if`, `and`, `or`, `not`, `missing`; `C == "control"` compares a text
  exactly. An empty cell gives an empty result through everything it enters, and `if` works out only the value it
  chooses.
- **Other sheets**: `Sheet2!B`, `'Raw data'!B`, kept by the column, so renaming the sheet or inserting columns there
  changes nothing it reads.
- **Data › Constants…**: the project's named numbers (`k_B`, `N_A`), each with a unit and a note, read by formulas by
  name, renamed and changed with the formulas following, deleted in use only after a second press; the report's
  Method lists them and the formulas.
- The suggestions offer the new functions, the constants with their values and the other sheets, and after `Sheet2!`
  that sheet's columns; a fit function keeps its own language (no `if`, `sum` or constants there).
- A fix found by the fuzzer once its packages were installed: the exact binomial test's power (2.11) for a small size
  and a lower or two-sided alternative was worked out from an empty rejection region (0 for four trials where it is
  0.452).

Checked: `fixtures/fx.json` (20 formulas on 7 sets against NumPy, exact sums and exact SDs: 3e-16 at worst, 140
cases), the fuzzer (random expressions written out and worked out in Python), `tools/sheet-drive.mjs` (new, 42 checks),
a budget (a formula over a million rows, 89 ms), the suite.

## Closing the gap with Origin, wave 2, slice 2.12: ROC curves (2026-11-13)

- **Analyze › Statistics › ROC curve…**: a column of groups (text, or numbers with two values), the positive one named, and
  one score column or more, a higher or a lower score positive: each score's area under the curve with DeLong's standard
  error and interval, Youden's cut-off with its sensitivity and specificity, two scores compared by DeLong's test on the rows
  both have, and the curve with the diagonal from the result.
- The area from midranks and DeLong's variance from deviations that are exact multiples of a half over n₁n₀: both agree with
  the definitions summed over every pair in rational arithmetic to the last digit.
- The noncentral F's and χ²'s targets are the central tails' (1e-13), not 1e-14: each term of the mixture carries the
  incomplete beta's error, and the fuzzer found 2.4e-14 on a tail of 5e-36 (the central F's own error there).
- A fix: the Q–Q plot's reference line (2.2) asked for its dash by a pattern the graph does not read, and was drawn solid;
  it and the ROC curve's diagonal are dashed now, and the drive looks at the drawing.

Checked: `fixtures/roc.json` (7 sets, SciPy's Mann–Whitney U agreeing), the fuzzer (one new generator), stats-test (7 new),
ana-drive (9 new, and the Q–Q plot's dash), the suite.

## Closing the gap with Origin, wave 2, slice 2.11: power and sample size (2026-11-13)

- **Analyze › Statistics › Power and sample size…**: the power of a one-sample, paired or two-sample t test, a one-way ANOVA,
  the exact binomial test, two proportions, one or two variances or a χ² test at the sizes typed, or the smallest size
  reaching each power typed; the noncentrality and the effect size beside it; a power curve from the result.
- The noncentral F and χ² (both tails, relative to about 1e-15), and the noncentral t's upper tail as a sum of positive
  terms (it was one less the lower: 1e-12 relative on a small tail, 5e-16 now).
- Fixes: the analyses' number formatter was outside the code the worker loads, so a linear model or ANOVA with numbers as
  factors, sent to the worker, would have thrown; a typed analysis said it read "the counts typed" whatever it read.

Checked: `fixtures/power.json` (80 cases in 60 digits, statsmodels' powers agreeing), the fuzzer (three new generators),
stats-test (12 new: one runs the kinds on the pure blocks alone), ana-drive (11 new), perf (one new line), the suite.

## Closing the gap with Origin, wave 2, slice 2.7: repeated measures (2026-11-13)

- **Analyze › Statistics › ANOVA › Repeated measures ANOVA…**: one or two factors within subjects and one between, from
  wide data (a column a condition) or long (a row a measurement, with a subject column); the tests with the uncorrected,
  Greenhouse–Geisser, Huynh–Feldt and lower-bound p, Mauchly's test, the between-subjects table, partial η², the cells'
  means, paired comparisons of each within factor's levels (Bonferroni or Holm), and a profile plot from the result.
- Sums of squares from integer contrasts in double-double: they agree with exact rational arithmetic to about 1e-16, and
  with statsmodels' AnovaRM.
- A fix: an analysis dialog's form listened on the shared dialog body, so its listeners ran in the next dialogs.

Checked: `fixtures/rm.json` (7 designs), the fuzzer (two new generators), stats-test (5 new), ana-drive (10 new), perf
(one new line).

## Closing the gap with Origin, wave 2, slice 2.6: two- and three-way ANOVA (2026-11-12)

- **Analyze › Statistics › ANOVA › Two- and three-way ANOVA…**: a response by two or three factors, balanced or not, with
  all their interactions or none; the analysis of variance by type I, II or III sums of squares with partial η², each
  factor's estimated means and the cells' with their errors and N, comparisons of each factor's means (Tukey–Kramer,
  Bonferroni, Holm, Šidák, Scheffé, Fisher's LSD), simple effects; an interaction plot and a main effects plot from the
  result, one undo step each.
- Every mean, difference and simple effect agrees with exact rational arithmetic to about 2e-16.

Checked: `fixtures/nway.json` (7 designs), the fuzzer (two new generators, through the analysis itself), stats-test (6
new), ana-drive (13 new), perf (one new line), the suite.

## Closing the gap with Origin, wave 2, slice 2.5: the linear model (2026-11-12)

- **Analyze › Statistics › ANOVA › Linear model…**: a response modelled by numbers and factors (text columns, or numbers
  switched to factors), with every pair or every combination of them and powers of the numbers, treatment or effect
  coding, with or without an intercept; the model (N, R², adjusted R², root MSE, F, p), the coefficients with their
  errors, p and intervals, the analysis of variance by type I, II or III sums of squares, contrasts typed by the
  coefficients' names, and the fitted values and residuals on the result sheet if asked.
- Every number agrees with exact rational arithmetic to the last digit or two, up to a condition of 1e12: NIST's Norris
  and Longley (against their certified values too), Wampler's polynomials, a polynomial of degree 10 as hard as Filip's,
  factorials with an empty cell. Least squares by Householder QR, refined in double-double.
- Quantiles (slice 2.1): the position between two values worked out in double-double (type 8's error at seed 6 of the
  fuzzer, 1.2e-13, is 3e-14).

Checked: `fixtures/lm.json` (18 designs; statsmodels' types II and III and NIST's certified Longley values asserted),
the fuzzer (four new generators, designs up to a condition of 1e11), stats-test (11 new), ana-drive (11 new), perf (two
new lines), the suite.

## Closing the gap with Origin, wave 2, slice 2.10: counts in tables (2026-11-12)

- **Analyze › Statistics › Hypothesis tests › Counts in tables…**: two columns of categories or a table of
  counts; the counts and expected counts, Pearson's χ² (Yates' for two by two), the likelihood ratio G,
  Fisher's exact test of any size (Freeman–Halton), McNemar's test, Cramér's V.

Checked: `fixtures/xtab.json`, the fuzzer (two new generators), stats-test (5 new), ana-drive (6 new), perf
(one new line), the suite.

## Plot setup refined, PLOT_SPEC slice 7 (2026-11-12)

- The kind a button opening the gallery; the columns a grid of the roles the kind takes (X, Y, Y
  error ±/+/−, X error, Labels; a map's X, Y, Z, Z error; Size or Colour); each curve one line of
  what it uses, each part a list, + for what it lacks; range, axis and group for the curve selected.
- Symbols seen and chosen from a grid, 19 of them (triangle down, pentagon, hexagon, star and
  asterisk new), with the size: in Plot setup, a curve's right-click (*Symbol…*) and the Format pane.
- A Z error column (zEr±): kept with the map's Z column; the readout gives a point's value with it.

Checked: plot-drive (16 new, 319), ds-test, the suite.

## Closing the gap with Origin, wave 2, slice 2.9: correlation (2026-11-12)

- **Analyze › Statistics › Correlation…** (it was the Statistics window's table): Pearson's r with p
  and its interval (Fisher's z), Spearman's ρ, Kendall's τ-b (exact p while small and untied),
  partial r given the other columns; a matrix of each; pairwise or listwise; *Scatter matrix*.
- 1 − r² worked out in double-double from the deviations, so t and p keep their digits however near
  ±1 r is (SciPy and R lose −log₁₀(1 − r) of them).
- Every analysis that uses a column's mean and SD: each value's deviation now carries its own
  rounding (a one-sample t of 0.011 was 4e-14 off).

Checked: `fixtures/corr.json`, the fuzzer (four new generators, r within 10⁻¹³ of ±1), stats-test
(8 new), ana-drive (9 new), the suite.

## Closing the gap with Origin, wave 2, slice 2.8: nonparametric tests (2026-11-12)

- **Analyze › Statistics › Nonparametric**: Mann–Whitney (U, the Hodges–Lehmann shift with its
  interval, rank-biserial r), Wilcoxon signed-rank (one sample or paired, Wilcoxon's or Pratt's
  zeros, the pseudo-median), the sign test, Kruskal–Wallis with Dunn's comparisons, Friedman with
  Kendall's W, Mood's median test, two-sample Kolmogorov–Smirnov.
- p exact while small and untied (as R), else the normal approximation, ties and continuity
  corrected; the dialog can force either.

Checked: `fixtures/np.json` (62), the fuzzer (four new generators), stats-test (8 new), ana-drive
(11 new, 104), perf (one new line), the suite.

## Closing the gap with Origin, wave 2, slice 2.4: one-way ANOVA (2026-11-12)

- **Analyze › Statistics › ANOVA › One-way ANOVA…**: groups as columns, or one column grouped by
  another. The table (between, within, total), η² and ω², Welch's F if asked, each group's mean with
  its interval, and comparisons: Tukey–Kramer, Bonferroni, Holm, Šidák, Scheffé, Fisher's LSD,
  Games–Howell, Dunnett against a control. *Means plot* under the report.
- The studentized range and Dunnett's many-to-one t, to about 1e-15 against 40-digit references
  (SciPy's studentized range is off by up to 5e-13; its Dunnett is randomised).
- NIST's ANOVA sets: 2e-16 from the exact answer for the doubles their decimals parse to.
- Report tables of one row are shown as names and values; headers wrap.

Checked: `fixtures/anova.json` (58), `range.json` (40 digits), the fuzzer, stats-test (13 new),
ana-drive (13 new, 92), perf (2 new lines), the suite.

## Numbers, not verdicts (2026-11-12)

The user's rule: the software reports, the user judges. Recorded once (STATS_SPEC decision 9,
UX_SPEC §3.8, DESIGN principle 8) for every slice after.

- Gone from Normality tests, Outliers, t tests, Comparing spreads, Proportions and Fisher's test:
  the opening sentence, the verdict columns (*not normal*, *may be normal*, *differs*, *unequal*,
  *Outlier*), the assumption checks and their *Use Welch's t* button, and notes of advice.
- A level is asked only where it changes a number: an interval (95 % by default) for the t tests,
  proportions, Fisher's test and the F ratio; α for the outlier tests' critical value. An analysis
  stored with α reads one minus it as its interval.
- Outliers' *Mask* and *Mark* take the values past the critical value. Method lines shortened;
  Help's article trimmed to what each number is.

ana-drive: 79 checks.

## Closing the gap with Origin, wave 2, slice 2.3: comparing means and spreads (2026-11-12)

- **Hypothesis tests** (Analyze › Statistics): **t tests** (one sample against a value; two
  samples, Welch's by default or Student's; paired), each with t, its degrees of freedom, p, the
  difference's interval, Cohen's d with its exact interval and Hedges' g; **Comparing spreads**
  (Levene about the medians or the means, Bartlett, F); **Proportions** (the exact binomial test
  with Clopper–Pearson's and Wilson's intervals; two proportions with Newcombe's) and **Fisher's
  exact test** (the conditional odds ratio and its exact interval), from counts typed.
- (A sentence, checks and a *Use Welch's t* button were removed the same day: see above.)
- The noncentral t distribution, for d's interval.

Checked: `fixtures/test23.json` (334 cases; the t tests in 40 digits), the fuzzer, stats-test (16
new, 98: each test's size under its null, the t and d intervals' coverage, the exact tests at or
below their level, Levene's about the means found 6 % at 5 % with small samples), ana-drive's 2.3
section (15, 80 in all), the menu crawl and the suite.

## Closing the gap with Origin, wave 2, slice 2.2: normality and outliers (2026-11-12)

- **Normality tests** (Analyze › Statistics › Descriptive): Shapiro–Wilk (Royston's, 3 to 5000
  values), Lilliefors (statsmodels' simulated table), Anderson–Darling, D'Agostino's K² and
  Kolmogorov–Smirnov, each column or group a row with each statistic, p and verdict, the first test's
  finding in a sentence; a **Q–Q plot** from the result (the sorted values against the normal
  quantiles, the line through their quartiles).
- **Outliers**: Grubbs (either side or one, once or repeated until none) or Dixon's Q (3 to 30
  values, its p and critical value worked out, not read from a table); **Mask the outliers** (one
  undo step, the analysis worked out again without them) and **Mark them on the graph**.
- **Kolmogorov's distribution, exact**: a histogram's distribution's Kolmogorov–Smirnov p was
  Kolmogorov's series, 3e-2 off at 20 values; it is now exact to 5e-15.

Checked: `fixtures/norm.json` (518 cases against 40-digit references; SciPy's Kolmogorov
distribution was found 5e-6 off past 140 values, statsmodels' A² and SciPy's K² 5e-7 off with values
near 10⁹; Kurve's are not), ref-test (20 new names, 55 in all), the fuzzer (six generators), stats-test
(13 new, 82: sizes at 5 % over 20 000 samples, Grubbs' published critical values, masking), ana-drive's
2.2 section (17, 65 in all), the menu crawl and the suite.

## Closing the gap with Origin, wave 2, slice 2.1: descriptive statistics, whole (2026-11-12)

- **Statistics on columns** (Analyze › Statistics › Descriptive) gives what Origin's does: N,
  missing, mean, SD, SE, the mean's interval at 90 to 99.9 %, variance, coefficient of variation,
  minimum, Q1, median, Q3, maximum, sum, range, IQR, MAD, robust SD, the mode and its count,
  skewness, kurtosis, geometric and harmonic means, and percentiles typed. The quartiles by any of
  R's nine types or Tukey's hinges (Kurve's own, type 7, unchanged), divided by n − 1 or n, over a
  range of rows, column by column or listwise; the report says the method and the divisor, and
  why a cell is empty.
- **Frequency counts**: numbers into bins (Freedman–Diaconis, Sturges, the square root, a number,
  a width from a start) or each value; text and categorical columns by their values, in the
  column's order; counts, running counts, percents.
- **Graphical summary**: a figure of the column's histogram with a normal curve over it and its
  box chart, one undo step.
- The Statistics window's item is *Quick statistics…*.
- Fixed on the way, each found against exact arithmetic: the mean's second pass made a cancelling
  mean worse (2.5e-14, now 2e-16); a MAD near 10¹³ was 2 % off (its distances measured from the
  rounded mean of the two middle values); values past 10³⁰⁰ took every statistic through a scaling
  that made a value near 10⁻³⁰⁰ subnormal (the quartiles lost their digits); two values near
  1.6e308 had an infinite median.

Checked: `tools/ref/fixtures/desc.json` (939 cases on fourteen sets against exact rationals; NumPy
agrees on all nine quantile types, SciPy was off on three sets where the exact answer was not),
ref-test's six new names, the fuzzer (`quantileType` and seven statistics, three seeds of 300–400
cases each), stats-test (12 new, 69: shift, scale, order, sign, every type within the values and
rising, one, two and equal values, the hinges), ana-drive's 2.1 section (15, 48 in all), the menu
crawl and the suite.

## The user's review: information hygiene, curves, a step on a new graph, calibration (2026-11-11)

- **Information hygiene** is a principle of the spec (`ux/UX_SPEC.md` §3.8, DESIGN.md principle 7):
  a working window shows what was asked for and what judges it; the rest is in the report, the
  History and the tooltips.
- **Results** in three columns (parameter, value, standard error): t and p, the interval and the
  dependency are switches under *In the results*, off until chosen, each a column. No second line
  of `t · Prob > |t| · 95% · dependency` under each parameter, peak or counted window; no red rows
  (the note says which parameter is tied to the others); no *Fitted by … at …*; beside the table
  only what judges the fit, and a setting only when it is not the usual one. The report, the copied
  table and the CSV keep everything. The counting table's verdict has a *Detected* column of its
  own, and a window wider than a line there a note in words.
- **The Project Explorer** lists the sheets, not the files and their columns (a file row counted 4
  and listed 3). Dragging a sheet onto a graph plots its Y columns.
- **The graph's Original / Processed / Both** and Plot › Show on the graph are gone: a graph shows
  the processed data, and a box selected in the History shows its stage with the chip's ✕ to go back.
- **Curves** on the graph's bar: each curve ticked while drawn, *Show only…*, *Show every curve*; a
  curve's right-click and its legend entry have *Hide this curve*, *Show only this curve*, *Show
  every curve*. Hiding the active curve makes a shown one active; the last one shown stays.
- **Show it on: This graph / A new graph** in every tool window: a new graph gets a new column made
  from this one with the step, the column itself untouched; one undo.
- **Data › Calibrate**: X on reference peaks (a parabola through three references or more, new),
  energy, scale X, Y by a reference's response.
- **Subtract another column** at a scale fitted so it cancels (with or without an offset, over a
  range or wherever both have values), the other column shifted along X, a data column allowed.
- Fixed: a dropped file threw (a name left from the Explorer's files).

Checked: pipe-test (11 new, 140: a fitted solvent scale, over a stretch, with an offset, shifted,
refusals; a parabola through three references, between them, a line's larger residuals, two asked
as a parabola), review-drive's 11.11 section (24: the Explorer's rows and count, no switch, the
stage chip, Curves, hide, undo, the active curve, the last one, show only and every, the curve's
menu, a step on a new graph and its undo, a data column subtracted with its fitted scale said,
Data › Calibrate, Results' three columns, no time, no packed lines), ds-test, odd-test, plot-drive,
fit-drive, text-drive, ana-drive, the menu crawl and the suite.

## Closing the gap with Origin, wave 0: the bench (2026-11-07)

The first wave of `ux/spec/PARITY_SPEC.md`, which ships nothing a user sees: what every later slice
is checked with.
- **Reference values** (`tools/ref/`): 850 cases made by 40-digit arithmetic (mpmath) for the special
  functions and the distributions' tails, and by SciPy, NumPy and statsmodels for the procedures
  (curve fits, orthogonal distance, distribution fits); NIST's certified data sets (Norris, and the
  ANOVA sets for wave 2). `tools/ref-test.mjs` (node alone) prints each function's worst error
  against its target; one short of it names the slice that brings it there and must not get worse.
- **A fuzzer** (`tools/ref/diff-fuzz.py`): thousands of random cases a second against the
  references, from a seed.
- **The compute worker**: the global fit's worker grown into one for every heavy job, which can
  also call any function of the pure blocks by its name, say how far it has got, and be stopped.
- **Speed budgets** (`tools/perf.mjs`) and **one command for the suite** (`tools/suite.sh`).

What the bench found at once, and what was fixed:
- `erf` lost every digit for a small argument (it was 1 − erfc: 7e-10 relative at 1e-8) and `erfc`
  lost five near 2.5; both are now Cody's rational approximations, to a few parts in 10¹⁶.
- The normal quantile (the probability scale) lost six digits near p = 1; it now works from the
  other tail, to 4e-16.
- SciPy itself was wrong where the bench first trusted it: its incomplete beta was 7e-3 off at
  a = 883 and gave 0 for values near 1e-290, and a quantile asked of it as (1 + level)/2 lost the
  tail's digits. The references for special functions are now 40-digit ones.

- **A change saved just before a reload could be lost** (found by the suite, reproduced with the
  processor slowed: a rename on a project of a million rows lost one time in four, two in four
  slowed): the page's last flush waited behind a write still reading, which then put the stored old
  name back. The flush now ends writes under way and keeps its books once it has completed: none
  lost in 24 tries at three speeds. odd-test's check repeats it eight times, slowed six times.

What it found, and left for the slice that owns it (each recorded in `tools/ref/targets.json`):
the incomplete beta behind every p value is good to 1e-9, not 1e-12 (slice 1.4), and t's quantile
at a million degrees of freedom to 1e-8; a straight line fitted by Levenberg–Marquardt meets NIST's
certified Norris values to 3e-8, not 1e-12 (slice 4.1, by QR); the Kolmogorov–Smirnov p beside a
histogram's distribution is an approximation off by up to 3 % (slice 2.2).

Checked: `tools/ref-test.mjs` (17 at their targets, 5 short with their slice named),
`tools/plot-drive.mjs` (6 new: the compute worker), `tools/odd-test.mjs` (the reload check made to
fail on the old code), `tools/perf.mjs` (10 within budget), the menu crawl (three items of earlier
rounds written into `ux/spec/menus-after.txt`).

## Closing the gap with Origin, wave 1, slices 1.3a to 1.3c: analyses and result sheets (2026-11-07)

`ux/spec/FOUNDATION_SPEC.md` 1.3a.
- **Statistics on columns** (Analyze › Statistics): the columns ticked, each a row of a sheet of its
  own (N, missing, mean, SD, SE of the mean, minimum, quartiles, median, maximum, sum), by group if a
  column of text or categories is chosen.
- **What it reads**: each column's processed values (its original ones when it has no steps), the
  steps named in the dialog with a switch to Original; masked points left out and counted; after a
  step that makes, averages or drops points, or makes neighbours depend on each other, the report
  says so.
- **The result sheet**: its tab has a lock, it is read only (typing says why, with Change
  settings…), its values are not original data. Worked out again by itself when what it reads
  changes, or only when asked (its tab then says it is out of date); its tab's menu has Report,
  Change settings…, Recalculate, Cut from its data and Delete the analysis….
- **Its report** (1.3b) in Results (a *Showing* list at its top: the fit or an analysis), with Copy,
  Show its sheet, Change settings… and Recalculate; a box in the History fed by its inputs, with its
  discussion; a section in the exported report.
- **Large ones beside the page** (1.3c): an analysis of 200 000 values or more is worked out by the
  compute worker, with Stop, the page going on meanwhile.

`tools/ana-drive.mjs` (32 checks) in the suite.

## Closing the gap with Origin, wave 1, slices 1.2a to 1.2d: text in the worksheet, kept by imports, categorical, read by graphs (2026-11-07)

`ux/spec/FOUNDATION_SPEC.md` 1.2a. A cell holds a number, text or nothing, in any column.
- **Typed**: what does not read as a number ("<LOD", "n/a", "1,2.3") is kept as text, said once a
  column with Undo; it used to be refused. In a column of numbers it is drawn left-aligned with a
  dotted underline and a tooltip.
- **Left out** of the graph, fits, processing, formulas and statistics, as an empty cell is; the
  status bar's numbers of selected cells say how many text cells they left out.
- **Cells hold** in the column menu: Numbers and text, Text only ("007" stays 007; numbers become
  their text), Numbers only (text refused; not while text is there, naming the rows).
- Sorting the view (numbers, then text in natural order, then empty), find, copy, clear, paste (a
  spreadsheet's block keeps its text cells), rows inserted and deleted, undo, two tabs, project
  files and reloads carry text. Text is part of the original data: hashed as a quoted field
  (RFC 4180), as the original-data CSV writes it; a project of numbers keeps its check code.
- Text from storage is cleaned: what is not text at a row that holds no number goes, a cell past
  10 000 characters is cut.

- **Imports keep text** (1.2b): a column of names or notes comes in as a text column, the words
  among numbers ("n/a", "<0.01") as text cells, a quoted name with a comma in it as one field; a
  line with a stray word inside a block of data no longer ends the block. The dialog's *Use* list
  has *Text (kept as written)*, for IDs like 007.
- **Categorical columns** (1.2c): the column menu's *Categorical…* lists a column's different values
  as its levels with their rows, in order as they first come, ascending, descending or by hand; the
  header says *cat*; the view sorts *By its categories*. More than 200 values are refused in words.
- **Graphs read text** (1.2d): labels from a column of names; box charts grouped by a text or
  categorical column, in its order; a categorical or text column as X, each point at its level's
  place and X named by them; Plot setup's *Group by*, a curve per value, named after it, the curves
  of one column a group stepping the colour (each a derived column with a *Category* step, which
  follows the column's cells).

`tools/text-drive.mjs` (60 checks) in the suite; the worksheet fuzzer types text too; parser-test
has six new cases (197).

## Closing the gap with Origin, wave 1, slice 1.4: the distributions (2026-11-07)

`ux/spec/FOUNDATION_SPEC.md` 1.4. Nothing new on screen; every p value, interval and test reads
its numbers from one new block, checked against 40-digit references.
- **ln Γ** from a series about 2 (ζ(k) − 1 as coefficients), the recurrence and Stirling's series:
  2e-16 (the old Numerical Recipes one was 4e-13). **ln B** keeps its digits for large arguments.
- **The incomplete beta** (behind t and F): 1.5e-13, where it was 1e-9; its leading factor in
  logarithms about the peak, and near x = 1 with a large first parameter Didonato and Morris's
  BGRAT, as TOMS 708 does. **The incomplete gamma** (χ², gamma, Poisson): 7e-14.
- **Nine distributions**, each with both tails (the upper computed as such) and quantiles: the
  normal, t, F, χ², gamma, beta, binomial, Poisson, hypergeometric. t's p value at 10⁷ degrees of
  freedom went from 3e-10 to 7e-14 off, its 97.5% from 1e-8 to 3e-15.
- `tools/stats-test.mjs` (57 checks) in the suite; fixtures `tools/ref/fixtures/stats.json`;
  eight new fuzzer generators. The noncentral, studentized-range, rank and normality distributions
  of the plan move to the wave-2 slices that use them.

## Closing the gap with Origin, wave 1, slice 1.1: project files (2026-11-07)

`ux/spec/FOUNDATION_SPEC.md` 1.1. A project can now leave the browser as one file.
- **File › Save to a file…** (Ctrl+S) writes the project as a `.kurve` file (compressed JSON, long
  numeric columns packed as binary): every column, step, peak set, band, fit, graph, annotation and
  style, the original data's record with its check code, the discussion. The first save asks
  where; for the rest of the session Ctrl+S writes the same file again. **Save a copy to a file…**
  (Ctrl+Shift+S) always asks. Without the browser's file picker each save is a download. The
  project's name in the title bar says which file it was last saved to.
- **File › Open a project file…**, a `.kurve` chosen in the import dialog or dropped on the window:
  checked first (not a project, cut short, damaged, made by a newer Kurve, a column whose values do
  not add up, more than 512 MB inflated: refused in words, nothing made), then opened as a new
  project under a name of its own with its comments and replies, nothing to undo, its check code
  worked out again and compared with the file's and the record's.
- **File › Back up every project…**: one file of every project; opened, it lists them to restore.
- Ctrl+S used to show only a message that every change is saved as it is made; it now saves to
  a file (the project still saves itself into the browser at every change).

Measured: a project of a million rows is 11.4 MB, saved in 570 ms and opened in 655 ms (budgets of
2 s each in `tools/perf.mjs`). `tools/file-drive.mjs` (39 checks, in `tools/suite.sh`): every
example saved and opened equal (columns, steps, peaks, bands, annotations, comments with a reply,
the check code), a million rows, the same file twice, a file of an older document version upgraded,
eleven kinds of bad file refused with nothing made (a gzip bomb among them), Ctrl+S twice writing
one file, a copy, a file that can no longer be written asking again, the menu, a drop, the import
picker, a backup made and two of its three projects restored.

## Working together, slice 3: proposed settings (2026-11-06)

- *Propose settings…* in a step's discussion: a copy of its settings, changed and posted with a reason
  as a thread on the step; the comment lists each change and where it stands, and *Apply* sets them
  (one undo step, a log line naming whose proposal). The report lists the proposals. Roadmap item 10
  is done, and with it the roadmap.

Checked: `tools/plot-drive.mjs` (9 new: the dialog and its waiting Post, ids not doubled, the thread
posted with only what changed, the comment's list and Apply, the log line, undo offering Apply again, a
colleague's proposal in their name, a step removed, the report).

## Working together, slice 2: mentions (2026-11-06)

- @ and the start of a name in any comment box lists the people the project knows; the comment keeps
  whom it names and marks their names; one naming you says *Mentions you*, a message says so when it
  arrives, and the Discussion window's *For you* lists those threads.

Checked: `tools/plot-drive.mjs` (8 new: the list, Enter, the comment posted with whom it names and the
name marked, a reply naming you with its message and mark, For you, Escape keeping the reply, an edit).

## Working together, slice 1: new comments (2026-11-06)

- A colleague's comment written since this browser last showed its thread says *New*; its History
  box's badge is ringed, and the Discussion's button and title count the new ones. Shown in the
  Discussion window or a box's inspector, a thread is read a moment later; *Mark all read* reads
  every one. Kept per browser and project.

Checked: `tools/plot-drive.mjs` (9 new: two comments by someone else new on the box and the button,
New in the window and read after it, a reply new again, one's own never new, Mark all read, a
reload, junk from storage).

## Under the hood, slice 3: thousands of columns (2026-11-06)

- A render asks about the columns once (by id, the Y columns' order, a sheet's columns, each
  column's X and error bars); a curve's points are kept per series; a heat map keeps its grid and
  picture and colours through a table; the check code keeps the last few states, so an undo is not
  hashed again.
- The History draws only the boxes about the view past 300, and a lane of a lower band is fed by a
  short line over its box; Statistics lists 200 columns with *Show them all*.
- 2000 files of 400 points: a save with their map 563 → 71 ms, a value typed 1266 → 400 ms, an undo
  2180 → 390 ms, the History opened 770 → 80 ms (a save with it open 1580 → 160), Statistics opened
  808 → 60 ms; 1000 columns overlaid on one graph: a save 1160 → 280 ms.

Checked: `tools/odd-test.mjs` (10 new: 2000 files imported and mapped, a save's time, the History's
boxes, forty presses of ↓ past them, a far box gone to, Statistics' rows and Show them all, a value
typed and undone).

## Under the hood, slice 2: the worksheet draws the columns in view (2026-11-06)

- Past 40 columns the worksheet draws only the columns about the view, with a spacer either side for
  the rest, and makes a column's sparkline only when the row of them is shown. A sheet of 600 columns
  and 2000 rows: drawn in about 50 ms (670 before), saved in about 80 ms (1080); scrolled across, each
  cell and letter is its own column.

Checked: `tools/odd-test.mjs` (15 new: the cells drawn, the time, five places across, End and a value
typed, a name typed while its column is scrolled away, a range across 300 columns, a column sized).

## Under the hood, slice 1: every example, end to end (2026-11-06)

- `tools/odd-test.mjs` runs each example as a newcomer would: the Raman band fitted (a Lorentzian at
  520.7) and its peaks found, the cosmic-ray spike not among them; the decay fitted; the infrared
  bands found (one a shoulder) and fitted; the raw polystyrene's Overview steps applied (spikes,
  background) and its bands found, the 1001 cm⁻¹ ring band among them; every report and CSV written;
  no page error.
- The finder's Automatic noise takes the error bars when every point has one (before √N): the Raman
  example's error bars are about 1.6 times √N, and √N had made a wiggle at 541.75 cm⁻¹ a peak.

Checked: `tools/odd-test.mjs` (15 new), `tools/count-drive.mjs` (45, all still passing).

## More files, slice 4: Princeton Instruments SPE (2026-11-06)

- WinSpec's and LightField's binary SPE files are read: each row and frame a column of counts (float,
  32- or 16-bit integers), X in nm from the file's wavelengths or its calibration polynomial, else by
  pixel; the exposure, date, detector temperature, laser line and comments as header fields. Maestro's
  text `.Spe` still reads as an analyser's counts. Roadmap item 8 is done.

Checked: `tools/parser-test.mjs` (8 new, files built byte by byte: version 2 with its polynomial and
fields, 16-bit rows by pixel, frames, version 3's XML wavelengths, through the import's table,
Maestro's text not taken for one, the refusals) and `tools/plot-drive.mjs` (2 new: a WinSpec file
chosen into the dialog, a Maestro file still an analyser's).

## More files, slice 3: OPUS (2026-11-06)

- Bruker OPUS files (`sample.0`, `sample.1`…) are read from their bytes: the absorbance block (else
  the single channel or interferogram) with its points, X range, scale and unit, and the sample's
  name, operator, instrument, resolution, scans, apodization, beamsplitter, source and detector as
  the column's header fields. A file so named that is not OPUS is read as text, as before.

Checked: `tools/parser-test.mjs` (6 new, files built byte by byte: the block chosen and scaled, the
fields, through the import's table, a single channel in micrometres, a text file, the refusals) and
`tools/plot-drive.mjs` (2 new: a file chosen into the dialog with its line, a text file named `.1`).

## More files, slice 2: SPC (2026-11-06)

- SPC files (`.spc`, Thermo Galactic's binary format) are read: floats or scaled 32- or 16-bit
  integers, X even or as written, several subfiles as columns (one X, or X, Y pairs), the X and Y
  types as names or the file's own labels, the memo, source, resolution, method, date and experiment
  as the columns' header fields. Choosing, dropping and importing several at once all read them; the
  old format (before 1996) and a file that ends early are refused in words.

Checked: `tools/parser-test.mjs` (11 new, files built byte by byte: floats, the header's fields,
32-bit and 16-bit integers with their exponents, several subfiles on one X and each with its own,
axis labels, big-endian, the refusals) and `tools/plot-drive.mjs` (4 new: a file chosen into the
dialog and the worksheet, two dropped, one refused, the old format).

## More files, slice 1: JCAMP-DX (2026-11-06)

- JCAMP-DX files (`.jdx`, `.dx`) are read: `##XYDATA` in plain numbers or compressed (ASDF), point
  pairs and peak tables, the factors and X range, the first block with data of a linked file; units
  become names (Wavenumber in cm⁻¹, Raman shift, Wavelength, Absorbance…), the other labels the
  column's header fields. The import dialog says it was JCAMP-DX and in which form; files in pages
  (`##NTUPLES`) are refused with the reason. Import, drop and several files at once all read them.

Checked: `tools/parser-test.mjs` (9 new: plain numbers with exponents, the units and labels, the
compressed forms with the check value, SQZ signs and an E, point pairs with a missing value and a
factor, a linked file, the refusals, a text that only mentions it) and `tools/plot-drive.mjs` (4 new:
the dialog and its line, the worksheet's columns and header fields, a dropped file, a refusal).

## Many spectra, slice 4: a trend graph as a graph like any other (2026-11-06)

- A trend graph's ⋯ menu has *As a graph like any other*: its numbers on a sheet of their own (the
  series as X, each quantity a column with its errors as error bars, each comment dated) plotted on
  an ordinary graph, a quantity on the right axis kept there; one undo step. The Format pane, saved
  styles, figures and every export then work on it. Roadmap item 7 is done.

Checked: `tools/plot-drive.mjs` (5 new: the menu, the sheet's columns and values against the
trend's, the graph and its right axis, the Format pane on it, undo).

## Many spectra, slice 3: global fits in a worker (2026-11-06)

- Fit every column… together solves in a worker made from the page's own numerics: the page stays
  live while it runs, and the progress line's Stop now works then too (each column keeps its own
  fit, and the message says so). Where no worker can be made, the fit runs on the page as before.

Checked: `tools/plot-drive.mjs` (4 new: the worker used and its result equal to the page's, the
page answering within 300 ms while 80 columns of 3000 points are fitted together, Stop heard, the
page's own fit where no worker can be made).

## Many spectra, slice 2: the files' header fields as rows (2026-11-06)

- The worksheet's ⋯ corner has *Header fields* when its columns came from files with a header: a row
  per field under Long Name, Units and F(x)=, the most common first (eight at most), each column's
  value as written, read only. A field's name gives its menu: *Use as the series* (one undo step;
  not offered for text, with the reason), *Copy the row*, *Hide the header fields*.

Checked: `tools/plot-drive.mjs` (9 new: the ⋯'s count, the rows in order with an empty value, the
field's menu, the series set from it in its unit and undone, a text field refused, a press on a
value leaving the selection, none in the Processed view, hidden).

## Many spectra, slice 1: a parameter that follows the series (2026-11-06)

- Fit every column…, Together: each parameter is its own, shared, a straight line in the series, or
  Arrhenius in it (a rate against temperature, the series in K, °C or °F). The line is two numbers
  fitted with everything else, so its slope or activation energy comes with its error from the
  whole fit; each column's value is read off it.
- The Batch window gives the line under its summary, Results marks the parameter *follows* and
  gives the line in its statistics, the report says it and the CSV gives its numbers, errors and
  covariance. Refusals in words: a column without a value of the series, one value for all, a
  series that is not a temperature, a start not above zero.

Checked: `tools/fit-test.mjs` (12 new: a centre linear in temperature recovered, each set on the
line, its error by the delta method, the degrees of freedom, the slope's error against 60 noisy
repeats, an activation energy recovered by Arrhenius, the refusals) and `tools/plot-drive.mjs` (9
new: the dialog's choices and count, the fit, the Batch window, Results, the CSV and the report,
the refusals, °C turned into kelvin, the order of the columns as the series).

## Getting around, slice 4: a peak's shape by its own handle (2026-11-06)

- The selected peak, when its shape has a parameter of its own, has a diamond on a short track over
  its number: a pseudo-Voigt's Lorentzian fraction (Gaussian at the left, Lorentzian at the right),
  a Pearson VII's m (on a log scale), a Fano's 1/q (zero marked and caught). Dragging it keeps the
  peak's height; `,` and `.` step it (`<` `>` ten steps). A fixed shape has none; its tooltip and
  the hover readout give the value.

Checked: `tools/plot-drive.mjs` (13 new: the diamond where its value is, its tooltip, a drag past
the end to 1 with the height and FWHM kept as one undo step, the keys and what they say, undo, a
Fano's zero marked and caught, none on a Gaussian or a fixed shape, Pearson's m on a log scale).

## Getting around, slice 3: annotations and peaks by the keys (2026-11-06)

- On the graph, Tab and Shift+Tab select each annotation in turn (in the order they are drawn), then
  each peak being set up; past the last the focus moves on. The arrows move what is selected a
  pixel (Shift: ten); a peak's arrows move its centre and height, and [ ] change its width ({ }:
  ten). A burst of presses is one undo step and one log line; Esc lets go.
- A press on a peak's dot lets go of a selected annotation, so the arrows move what was pressed.

Checked: `tools/plot-drive.mjs` (14 new: Tab's order and what it says, a text moved 13 right and 1
up as one undo step and one log line, undone, a line moved ten left, the first peak after the
annotations, its centre, height and width, one undo for the burst, Tab and Shift+Tab leaving, Esc,
a viewer's arrows).

## Getting around, slice 2: the History's zoom and wrapped lanes (2026-11-06)

- The History's bar has −, the zoom as a percentage (back to 100 %), + and Fit; Ctrl and the wheel
  zoom too; kept in this browser. *Wrap lanes* (on) puts lanes that do not fit across the view in
  bands below.
- Fixed: dragging a step's box to reorder it did nothing after anything had been saved, and a
  step's right-click menu said "Step 0" with Move earlier and later off.

Checked: `tools/plot-drive.mjs` (10 new: twelve lanes wrapping and not, zoom out, back, Fit,
Ctrl+wheel, a step dragged at 80 %, the step's menu after a save, a reload).

## Getting around, slice 1: the undo list (2026-11-06)

- Edit › Undo list…, and a right-click on the Undo or Redo button: every change that can be undone,
  the newest first with how long ago, and what can be redone; choosing one undoes it and every
  change after it (or redoes it and every change before it), with one message and *Redo them*.

Checked: `tools/plot-drive.mjs` (6 new: the list in order with its times, opened under the Undo
button, three changes undone in one choice, the redo part, two redone, the right-click).

## Figures, slice 3: the graph's own fonts in a PDF (2026-11-06)

- A PDF embeds the faces its text is drawn in (TrueType from Fontsource's copy of Google Fonts, as
  CIDFontType2 with widths and a ToUnicode map), so it looks as on screen and its text can be
  searched and copied; the message says which fonts went in, or which could not be fetched and had
  the standard fonts stand in. EPS keeps the standard fonts. The roadmap's item 5 is done.

Checked: `tools/plot-drive.mjs` (8 new, with this machine's TrueType fonts served in Fontsource's
place: the files asked for, embedded and said, `pdffonts` showing CID TrueType embedded, `pdftotext`
reading the text back, `pdfinfo` reading the file, a CFF face falling back, offline, EPS).

## Figures, slice 2: a break at a chosen place, each side its own scale (2026-11-06)

- A break can be given a place (*Gap at*, 5 to 95 % along the axis from its low end) in Break the
  axis… and on the axis page: the gap sits there and each side has a scale of its own. Empty, it is
  a break in proportion as before.

Checked: `tools/plot-drive.mjs` (12 new: the field and its refusal, the log, the gap's middle in
proportion and placed, the two scales, numbers both sides and an export, a reversed axis, the axis
page's field typed and emptied, crossing places, junk from storage).

## Figures, slice 1: polygons and curved arrows (2026-11-06)

- The Shape tool's *Polygon*: a click a corner; the first corner again, a double click or Enter
  finishes; Backspace takes a corner off, Escape stops. Corners drag one at a time, the body moves
  it; outline, fill, text, behind the data, pinned, and *Closed* (open, a line through its points);
  in the Format pane's Add menu.
- Arrows curve: *Curve* in the menu (left, right, straight), a diamond at the middle to drag, a
  number from −1 to 1 in the Format pane; the heads follow the curve; swapping the ends keeps it;
  PDF and EPS draw it.

Checked: `tools/plot-drive.mjs` (17 new: the tool's clicks and outline, finishing on the first
corner, the handles, a corner dragged and undone, open and closed, fill, pinned through a zoom, an
export, Enter, Backspace, Escape, two corners refused; the curve menu, the diamond, a drag bending it
the other way, swapping the ends, an export and a PDF).

## Plots, slice 5: a map from scattered X, Y, Z (2026-11-06)

- Plot setup's kind *Map from X, Y, Z* (and *Map from X, Y and its colour column* in a curve's Plot
  type): the points joined by Delaunay triangles, the value interpolated across each, drawn as an
  image in the colour map with its colour bar; the curve's *Map* menu adds contour lines or draws
  them alone, with the levels and colour map; the status bar reads the value under the pointer. Up
  to 20 000 points (6000 in about 35 ms). The roadmap's item 4 is done.

Checked: `tools/fit-test.mjs` (5 new: a grid's triangles, the empty-circle property and the hull
covered on 400 random points, contour lines lying on a plane, refusals, 5000 points within two
seconds), `tools/plot-drive.mjs` (9 new: the kind and its note, OK, the image, colour bar and legend,
the value under the pointer, contour lines with and without the image, an export, undo, the plot type
list, points on one line).

## Plots, slice 4: axes shared per column or per row in a figure (2026-11-06)

- A figure's Panels… dialog shares X with every panel or with the panels of each column, and Y with
  every panel or with the panels of each row: each column (row) then has a range and a zoom of its
  own, the panels in it still touching with numbers on the outer edge. Kept with the figure, one
  undo step, said in the log.

Checked: `tools/plot-drive.mjs` (10 new: the dialog's lists, the log, each column's X and each row's Y
range, the numbers on the outer edges, a zoom followed in its column only, every panel again, undo,
what storage gives back, a reload).

## Plots, slice 3: stacked columns and names along X (2026-11-06)

- A column curve's right-click has *Columns*: Side by side, Stacked, Stacked to 100 % (also on the
  Format pane's layout page). Stacked, each column curve stands on the ones before it at the same
  X, values below zero downward, the view taking in the stacks; to 100 %, each column is its share,
  Y is titled Share (%) and the legend goes below. The legend's corner keeps clear of the stacks.
- *Names along X…* (the X axis's right-click, and under *Columns*): a name for each X value of the
  graph's curves, written under it in place of the number, in every export; one undo step; more
  than 60 X values is refused in words.

Checked: `tools/plot-drive.mjs` (12 new: the menu, a stacked column from where the one before it
ends, the whole width, the view, to 100 % with its title and the legend below, undo, an export and
saved styles, the names typed in the dialog and drawn, undo, names from storage that do not read,
the refusal).

## Plots, slice 2: boxes grouped by another column, notched boxes (2026-11-06)

- A box or violin chart can be *Grouped by* a column of the sheet (its right-click's Box chart menu,
  the Format pane's layout page): each curve's values are split by that column's value in their row,
  a cluster per group along X with a box per curve in its colour, X numbered by the groups and titled
  by the column, a legend for several curves, the readout naming the group under the pointer. A
  column of more than 60 values is greyed with the reason. Deleting the column puts the chart back
  to a box per curve.
- *Notches* (boxes): narrowed round the median over ± 1.58 IQR/√n, the span in the tooltip; a format,
  so saved styles carry it.

Checked: `tools/fit-test.mjs` (4 new: the notch's formula, its coverage of the true median over 600
samples, groups split and refused), `tools/plot-drive.mjs` (12 new: the menu and its refusal, six
boxes in three groups with their ticks, title, legend and log, the medians of each group, the
readout, notches in the graph, the tooltip and an export, undo, violins, the Format pane, the column
deleted and undone, a new graph's look).

## Plots, slice 1: a distribution over a histogram (2026-11-06)

- A histogram's right-click has *Distribution over it*: None, Normal, Log-normal, Exponential. The
  distribution is fitted to the values by maximum likelihood and drawn over the columns as they are
  shown (counts, probability, percent, a density, cumulative); its parameters with their errors are
  in the legend, and Kolmogorov–Smirnov's D and p in the message and the curve's tooltip. A kind the
  values cannot have is greyed with the reason. One undo step; kept with the graph; in every export;
  fitted again when the bins or the data change.

Checked: `tools/fit-test.mjs` (5 new: each kind's parameters and errors, the K–S distance against
its own sample and a wrong one, the refusals), `tools/plot-drive.mjs` (15 new: the menu, the curve,
μ and σ, its height against the bins, the view, the export, undo and redo, density and cumulative,
log-normal, the refusals, a reload).

## Counting spectra, slice 5: region edges dragged on the graph (2026-11-05)

- The Peaks window's regions have edges that drag on the graph, as bands' do (Zoom, Pan or Label):
  the region follows with a tip, and letting go searches again with it, one undo step. A click on an
  edge selects its region. The roadmap's item 3, counting spectra, is done.

Checked: `tools/count-drive.mjs` (6 new: the edges there to hold, a drag followed with its tip, one
undo step and a new search with the new edge, undo, a press selecting the region).

## Counting spectra, slice 4: a nuclide named by the set of its lines (2026-11-05)

- **Nuclides** under the Peaks window's *Identify*: each nuclide whose lines name peaks is judged by
  all its lines in the spectrum's range at a tenth of its strongest or more: *Present* (its strongest
  and half of them found), *Possible*, or *Unlikely* (its strongest missing), with the lines found
  and missing listed.
- **Strengths**: with counted windows around the peaks, each line's net counts over efficiency ×
  intensity; from one nuclide they agree (χ² per degree of freedom, with the detector's efficiency
  curve; else their spread).
- **Interferences**: a peak another nuclide's line could also be is marked shared, and naming takes a
  present nuclide's line over an unlikely one's.

Checked: `tools/fit-test.mjs` (6 new: present, possible and unlikely sets, the order, a shared peak,
strengths that agree and a line three times too strong, a narrower range), `tools/count-drive.mjs`
(6 new: a background spectrum's ²¹⁴Bi and ¹³⁷Cs present and a lone ²⁰⁸Tl line unlikely, the table,
the strengths with and without the efficiency curve, the dock), a screenshot.

## Counting spectra, slice 3: the detector's efficiency and resolution (2026-11-05)

- **Analyze › Spectroscopy › Detector** has *Efficiency against energy…* and *Resolution against
  energy…*: a table of points beside a drawing of them and the curve, kept with the project.
- **Efficiency** points are typed, or come from a calibration source: windows around its lines with
  their emission typed, the source's activity typed, *From the counted windows*. The curve is ln ε, a
  polynomial in ln E of degree 1 to 4, weighted by the points' errors.
- **Activities without an efficiency typed**: the Counting part uses the curve's at each window's
  centre, shown greyed in its field, and carries the curve's error into the activity.
- **Resolution** points come from the windows' and the fitted peaks' FWHM; the curve is FWHM² = a +
  b·E. A counted window much wider than a line there is marked: two lines, perhaps.
- Help has an article on both; Copy and the report say where each efficiency came from.

Checked: `tools/fit-test.mjs` (8 new: a curve of degree 2 recovered, beyond its points, refusals, its
error against 400 curves from noisy points, unweighted, the resolution curve, the efficiency's error
carried into the activity), `tools/count-drive.mjs` (11 new: a source counted into efficiency points,
saved with a log line, the source's 1000 Bq back from the curve, the greyed field, the resolution and
a doublet's window marked, undo, too few points said, points typed, Cancel, the report), a
screenshot of the dialog.

## Counting spectra, slice 2: net counts, detection and activity (2026-11-05)

- **The Integrate window counts** a spectrum of counts (or counts per second with its live time):
  each window's net counts over a straight continuum through the channels at its edges, with the
  counting error; the rate; detected or not against Currie's critical level (95 %).
- **Activity**: type a window's emission probability and the detector's efficiency (%), and it
  gives the activity in becquerel with its counting error, or, not detected, the detection limit
  as an activity.
- **Only counts are counted**: after smoothing or a subtracted background the part says why it
  cannot; an energy calibration, a count rate or a crop keep the counts.
- Copy, the report and Help have the counting too; in the dock its secondary numbers go on a line
  under each window.

Checked: `tools/fit-test.mjs` (10 new: a line of 2000 counts on flat and sloping continua, σ
against its formula and against 1500 Poisson repeats, Currie's levels, about 5 % false detections on
a continuum alone, counts per second, refusals, the activity), `tools/count-drive.mjs` (12 new: the
net counts of an imported .Spe line within 4 σ, a window with nothing not detected, emission and
efficiency typed and undone, a percentage refused, Copy, the report, a count rate, a smoothed
spectrum refused in words, the table in the dock).

## Counting spectra, slice 1: an analyser's own files (2026-11-05)

The roadmap's item 3. Kurve read a multichannel analyser's counts from a .TKA file or a column of
numbers; the calibration, times and date an analyser writes in its own formats were lost.

- **Maestro's and the IAEA's .Spe files** and **ANSI N42.42** (2006 and 2011) are read: the counts,
  numbered from the file's first channel, the live and real time (and the dead time), the date
  (Maestro writes it month first; Kurve keeps it year first), the title, and the energy calibration
  with its unit. N42's zeros written as counts of zeros are unfolded, and of several spectra the
  longest is read.
- **The calibration is a step**, an Energy calibration on the counts with the file's
  coefficients, on by default (the dialog's *Will apply*, which turns it off), so the spectrum is
  against energy at once and the counts stay as recorded. A dropped file and several files at once
  are read the same way, each with its own date, which a series can then be plotted against.
- **The dialog shows the file as written**, its counts marked, and says what it read; the
  delimiter and line controls, meaningless for such a file, are not shown.
- The Import button's file list offers .tka, .spe, .n42 and .xml.

Checked: `tools/parser-test.mjs` (9 new: a Maestro file with $MCA_CAL over $ENER_FIT, an IAEA file
from channel 10 with several counts a line, a .spe that is not one, N42 2011 with CountedZeroes and
durations, N42 2006), a new drive `tools/count-drive.mjs` (10: the dialog's findings, the step and
the axis in keV, the metadata, the calibration left off, a drop, an N42 file, two files at once with
their dates), screenshots of the dialog and the plot.

## Known gaps closed: drags past the edge, undo beside another tab, Results in the dock (2026-11-05)

- **A drag past the grid's edge goes on**: the fill handle held below the grid kept filling only
  while the pointer moved, and a range dragged out of view stopped at the last row shown. Held past
  any edge, the grid scrolls, faster the further out, and the fill or the selection follows.
- **An undo beside another tab**: undoing an annotation took back the other tab's newer graph name
  (only the columns were merged with what came in). Every part of a step now goes back beside what
  came in since: graphs, annotations, sheets and the other lists thing by thing, the log and the
  record keeping what was added elsewhere, any other part another window changed keeping that change.
- **Results in the dock**: the parameter table ran 270 px off the dock's side. Narrow, t, p, the
  interval and the dependency go on a line under each parameter, and a peak's shape, height, FWHM
  and share under its centre and area.

Checked: `tools/review-drive.mjs` (5 new: the fill handle held still past the bottom, a range
dragged past it, an undo keeping the other tab's newer graph name, its newer annotation, its newer
change to the same graph; they failed before), Results measured in the dock after a curve and a
peak fit, and every suite.

## Known gaps closed: a million rows typed into, drawn and scrolled (2026-11-05)

- **A value typed into a million rows** took 1.5 s; it takes about 70 ms. The check code is the
  same (`sha256sum` of the exported lines still reproduces it) but is worked out in the background
  past 150 000 cells, a stretch of rows at a time; the History's record says *working it out…*
  until it is there, a second or so later, and every export works it out first. A record still
  waiting when the page went is worked out again when the project is opened.
- **The status bar** counted the points by making a million of them; it counts them. A copy of a
  column is noticed by comparing values instead of a key of every value, and a few values typed
  over change the series of before instead of building it again.
- **Column values are stored as one block of numbers** in IndexedDB, quicker to write; older
  projects read as before.
- **A graph of a million points** draws the whole curve in about 35 ms (118 before) and a zoom
  into part of it in a few: only the points in view are read when X runs one way, the per-pixel
  decimation is made as they are read, and the automatic view is worked out once.
- **A sheet of 1.6 million rows**: the browser lays out nothing taller than about 2²⁵ px, and the
  last 75 000 rows could not be scrolled to. Past 15 000 000 px the scroll bar stands for the rows
  in proportion; the bar, the wheel, Ctrl+End and the arrows reach every row.
- Measured: the worksheet draws a screen of rows in about 14 ms at 10 000 rows and at 1.6 million,
  so the gap that said it scrolled at 20 frames a second is closed too.

Checked: `tools/pipe-test.mjs` (4 new: the check code in one run and in paused stretches equal to
`sha256sum`, SHA-256 fed seven bytes at a time), `tools/odd-test.mjs` (6 new: a value typed into a
million rows at once, its check code worked out exactly, an export settling one still to come, one
still to come when the page went, the values back as numbers, a missing value kept missing), the
decimation made as points are read against `m4` on 40 random series, a 1.6-million-row sheet driven
to its end and back, and every suite.

## A day of lab work: heavy files, tabs, windows, rows (2026-11-05)

Kurve driven as a lab technician would, through the pointer and keys: typing a calibration table
by hand, sizing columns and rows, a million-row scan, a 200 000-row logger file with a preamble,
300 columns, 80 spectra at once, a European file dropped on the window, six projects in three
tabs, every tool window dragged, stacked, resized, maximised, minimised, docked and floated, the
graph in a window of its own, six screen sizes, and a 40-minute day of 1 300 random actions.

- **Heavy files were lost.** A project larger than localStorage's few megabytes said Not saved,
  said Saved once another project was opened, and was empty after a reload. Projects are now in
  IndexedDB (moved there from localStorage on the first load); a refused write says Not saved
  whenever that project is shown, and leaving the page asks first.
- **Large projects were slow**: every save copied every value. A save of a million-row project
  took 1 s; it takes 35 ms. Typing a value into it no longer builds an array per row for the
  check code.
- **Two tabs typing in two columns of one project** kept only one tab's column; both stay now.
  An undo in one tab took back what the other had changed since (a column, a cell); it takes back
  only its own change. A tab closed mid-edit stored its value but the other tab did not show it;
  it does.
- **Keys after a press on a graph's numbers or a title bar** went to the worksheet behind; the
  window pressed takes them.
- **A window's corner dragged past the browser's edge** selected every word on the page; nothing
  is selected now.
- **Rows can be sized**: the line under a row number sets the height of the sheet's data rows,
  kept with the project; a double click gives 22 px back.
- **A graph in a window of its own narrower than 860 px** filled half of it; it fills it.
- **The dock's edge dragged far left** turned the dock into a drawer over the whole desk, with no
  edge to drag back; it stops where the documents keep 780 px, and selects no text.
- **Small things**: "not plotted" ends in an ellipsis when its column is narrow, and fitting a
  column to its contents makes room for it; counts of ten thousand and more are grouped
  (1 000 000); error columns named in German, French, Italian or Spanish are error bars.

Measured and fine: memory, page elements and listeners flat over the 40-minute day; three tabs on
one set of projects, deleting a project another tab shows, closing a tab mid-edit (the value
kept); rapid switching between six projects.

Checked: `tools/review-drive.mjs` (a new section), `tools/odd-test.mjs` (storage, 117),
`tools/lab-day.mjs` (new: the 40-minute day), and every suite.

## The user's reports: sheets, linked zoom, the readers' card (2026-10-29)

- **Importing into a sheet made with +** (the dialog's Add to the sheet shown, a dropped file,
  several files at once, Copy from another project) put the file beside the sheet's empty X and
  Y, one of them between the file's columns. The empty columns now give way; one undo brings
  them back; a column someone named is kept.
- **Linked zoom is off** until ticked, in a graph's ⋯ menu (new) or Window › Graphs.
- **The Reader's and X–Y lines' card** goes anywhere on the screen, dragged by its head, and is
  resized by the grip at its corner; its place and size are kept per browser, always whole on the
  screen; a double-click on its head puts it back by the graph. Numbers in its table no longer
  break across lines.

Checked: a new drive, `tools/review-drive.mjs` (23), screenshots at 1440 dark and 390 light, and
every suite.

## Plot setup, slice 6: remembered setups (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 6, the last.
- Plot setup remembers, per sheet in this browser, the kind it last plotted and what each column
  was, and starts from them on that sheet (the columns selected still the curves).
- **Plot like the last time** (the worksheet's Plot list, Plot › Plot the selected columns) plots
  the selection that way at once; it opens Plot setup when the kind's column is missing.
- What it remembers never changes a column: an X or error bars come back only where the column
  still is one.

Checked: `tools/plot-drive.mjs` (9 new, 79), and every suite from the round before. Plot setup's six
slices are done.

## Plot setup, slice 5: kinds that need another column (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 5.
- Four kinds in a row of their own, drawn with the data: **Bubbles** (sized by a column marked
  Size), **Colour by value** (a column marked Colour, with its colour bar), **Labelled points** (a
  column marked Labels), **Error boxes** (a box round each point spanning its X and Y errors).
- Until each curve has what its kind needs, a note says what to mark (and which curves lack it),
  and Plot waits.
- Error boxes are also a way to draw any curve's error bars: *Boxes (X and Y)* in its Error bars
  menu and the Format pane.

Checked: `tools/plot-drive.mjs` (10 new, 70), ds-test's gallery (18 cards), screenshots, and every
suite from the round before.

## Plot setup, slice 4: groups (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 4.
- **Group** on a curve's right-click: not grouped, a group, a new group with another curve, every
  curve of the graph in one; and how the group steps: colour, symbol and line together, colour
  only, symbol only or line style only.
- A group's curves share their plot type (*Plot type* on one changes all) and step their look
  from the first curve's; a curve's own colour, symbol or line still wins.
- Plot setup has a Group column (and *New group*) and each group's steps under the list.
- A group of one is dropped, and so is what storage gives back that does not read.

Checked: `tools/plot-drive.mjs` (13 new, 60), screenshots, and every suite from the round before.

## Plot setup, slice 3: on a graph (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 3.
- **What it plots…** in a graph's ⋯ menu, a figure panel's menu, the graph's right-click and Plot ›
  What this graph plots…: Plot setup opened on that graph's curves, to add, replace, take off,
  reorder, re-range or move between axes; the preview is the graph itself, labels included.
- No kind is chosen until one is picked, so each curve keeps how it is drawn.
- OK is one undo step (none when nothing changed), said in the log and a toast; a curve taken off
  that was the active one hands that to the graph's first.

Checked: `tools/plot-drive.mjs` (10 new, 47), a screenshot, and every suite from the round before.

## Plot setup, slice 2: rebuilt, in three parts beside the graph (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 2.
- **Kind**: the gallery of cards, drawn with the curves.
- **Columns**: a sheet's or every sheet's, filtered, each with its rows, a sparkline and its
  *Use* (X, Y, Y error ±/+/−, X error ±/+/−, labels, colour, size), started from the worksheet's
  roles; tick several to mark them at once. A Y column is never made an X or error bars here.
- **Curves on the graph**: Add, Replace, Remove, Up, Down; each curve's X (any X of its sheet,
  or the row number), range (all, rows, X) and axis.
- **The preview is the graph itself**, drawn as it will be, into a new graph or one you have.
- **OK is one undo step**; what it changes of the columns (an X, error bars) is said in the toast
  and the log. The column menu's *Plot against* has *Its row number*.
- Below 860 px the three parts are tabs.

Checked: `tools/plot-drive.mjs` (26 new, 37), ds-test's gallery checks, screenshots at 1440 and
1024 (light and dark) and 390 px, and every suite from the round before.

## Plot setup, slice 1: what each curve of a graph uses (2026-10-29)

`ux/spec/PLOT_SPEC.md` slice 1, the user's question of 23.10 about ranges and axes.
- **Range…** on a curve's right-click: all of it, rows from and to, or X from and to; the axes
  fitted to it or not; this curve or every curve of the graph. The graph's alone: the data, the
  processing, the fit and the other graphs are untouched.
- **Right axis** for any overlaid curve but the active one, with its own range and title, the
  legend saying left and right, and the Format pane's Right Y axis page.
- **Labels from** a column: each point drawn labelled with that column's value in its row.
- Kept on the graph, undone with it, in every export; a new graph's look leaves them out; junk from
  storage is dropped.

Checked: a new drive, `tools/plot-drive.mjs` (11), a screenshot, and every suite from the round
before.

## Curve fit, slice 10: the function editor grown, and your functions (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 10, the last of the curve fit.
- **The function editor** has a category, each parameter's meaning, starts as formulas of the data,
  constraints (the Fit window starts with them when the function is chosen) and derived values (a
  name = a formula of the parameters, given in Results with its error). Each is checked as typed.
- **Your functions** (Analyze › Fit, and the model list's foot): every function of the project and
  of this browser by category, renamed and filed in place, edited, deleted, copied between the two.
  The model list files your functions under their categories.

Checked: fit-test (3 new: derived values, their refusals and errors), fit-drive (14 new), and
every suite from the round before.

## Curve fit, slice 9: saved fit settings, and fits that follow their data (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 9.
- **Saved settings**, in the Model heading and Analyze › Fit: a curve fit's settings by name (the
  model, starts or their formulas, Fix, limits, constraints, weights, the apparent fit, fit control,
  the level, the range), kept in the project or in this browser, renamed, deleted, copied between
  the two. Choosing them sets the Fit window up (one undo step) and offers Fit.
- **Fit again when the data change**: a fit made again, with its own settings, whenever its
  column's processing, data or mask change; a log line and no undo step of its own; a refit that
  fails keeps the fit and says why.

Checked: fit-drive (13 new, 79), screenshots, and every suite from the round before.

## Curve fit, slice 8: starting values and constraints as formulas (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 8.
- **A start can be a formula of the data** in the fit's range (`max(y) - min(y)`, `xat`, `fwhm/2.3548`,
  fifteen measures), typed in its own field, shown as typed in italics with its value as the
  tooltip, measured again by Guess and each fit, refused in words when it names nothing.
- **Constraints**, one a line under the parameters, read as they are typed: `b = 2*a + 1` makes b
  follow (not fitted on its own, its error carried, shown in the grid as its formula, said in
  Results); `t1 < t2` keeps two parameters in order at every iteration.
- Unknown names, two rules for one parameter, a circle and a fixed parameter kept above another are
  refused in words; the constraints and formula starts are kept with the fit, in Results, the
  report and the CSV, and used by fits of every column one by one.

Checked: fit-test (11 new, 347: the data's measures, start formulas and their refusals, every
refusal of a constraint, the order rules apply in, an equality against the one-parameter fit it
amounts to with the carried error, an inequality binding and not, two decays started the wrong way
round coming out in order), fit-drive (13 new, 66), screenshots, and every suite from the round
before.

## Curve fit, slice 7: the apparent fit (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 7, its second half.
- **Apparent fit** in the curve fit's options, while the graph has a logarithmic axis: the points
  fitted as they look there (log₁₀ y against x, say), so a straight line fits a straight line on
  the graph. Ticking it measures the starting values again.
- The curve is drawn and read (Find X/Y, the worksheet) in the data's terms; the parameters, R²,
  χ², residuals and bands are in the logarithms, and Results, the report and the CSV say so.
- Errors go with the logarithm; zeros on a logarithmic axis and the X errors are refused in words.
  Fits of every column carry it.

Checked: fit-test (6 new, 336: a power law as a line on log–log axes, the model in the data's
terms, the weights through ln and log₁₀, what a logarithm cannot take), fit-drive (10 new, 53),
a screenshot, and every suite from the round before.

## Curve fit, slice 7: how points count, the weights (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 7, its first half.
- **Weights** in both Fit windows is a list: None, Y error (1/σ²), Counting (1/y, for counts) and the
  sheet's columns by name (their values as the weights), each option's tooltip saying what it does.
- Y errors and counting are taken as they are; a column's weights only say how the points compare,
  so the errors are scaled by √(reduced χ²), as with none.
- A point that cannot be weighted (no error, a count of 0, no weight) is refused, with how many and
  what to do. The kind is said in Results, the report, the copied table and the CSV; the residual
  analysis and the prediction band use it; a column of weights deleted puts the fit out of date.
- Fits of every column, together or not, use the Y error or counting where every point allows it.

Checked: fit-test (9 new, 330: each kind's factors and refusals, the covariance scaled or not, a
column's weights relative, counting weights on Poisson counts against 300 repeats), fit-drive (8
new, 43), screenshots, and every suite from the round before.

## Curve fit, slice 6: the fit in the worksheet (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 6.
- **To worksheet** in Results (also Analyze › Fit › Put the fit in the worksheet, and the fit
  curve's right-click menu) puts the fitted values and the residuals beside the column fitted,
  in each point's row.
- They are **computed columns**, `fit(B)` and `resid(B)` in their F(x)= rows: out of the original
  data and its check code, never typed over; the formulas can be typed into any column too.
- **A new fit writes them again**; while the fit is out of date their *fx* mark says so; with the
  fit removed they are empty and say why. Asked again, the worksheet shows the pair it has.

Checked: `tools/fit-drive.mjs` (16 new, 34: the values against the model, the check code and the
record untouched, the selection and the toast, no second pair, a new fit written and stored, out
of date after a mask, `resid(B)` typed, `fit(B)*2` and `fit(A)` refused, the menu, the fit removed
and undone, a reload), screenshots, and every suite from the round before.

## Curve fit, slice 5: Find X/Y (2026-10-29)

`ux/spec/FIT_SPEC.md` slice 5, the first after the design system's ten.
- **Find X/Y** in Results, answered as it is typed: *Y at X*, the curve's value with its standard
  error and its interval at the fit's level (the confidence band's at that X), an X past the fit's
  points marked as outside the fitted range; *X at Y*, every X in the fit's range where the curve
  takes the value, each with its error and interval, a touch without a crossing said (with no
  error), a value never reached with the range the curve takes there.
- **Fill a column…**: a column of the sheet read either way (the lowest or highest X where there
  are several) into new data columns beside it, with their errors and intervals if asked; one undo
  step and an entry in the original-data record.
- *In the results* has a Find X/Y switch, on.

Checked: fit-test (16 new, 321: a straight line's Y error against its closed form, X's error over
the slope and against 6000 draws, a parabola's two crossings, its vertex as a touch, a value below
it, a fixed parameter's unknown covariance not read, a free one's giving no error, a decay that
never reaches a value and one it reaches once, a Gaussian's top, a sine's forty crossings), a new
drive `tools/fit-drive.mjs` (18: the readouts against the functions, a redraw while typing,
Escape, extrapolation, Fill a column… both ways with undo and the record, the switch, a peak fit),
ds-test's In the results list, screenshots in the dock, dark at 1024 and at 390 px, and every
suite from the round before.

## The design system into the app, slice 10: two displays (2026-10-29)

- **Move to new window** (a window's title-bar button, Window › Move to new window, Ctrl+Shift+D)
  puts a graph, or the Results, Statistics, Help, Overview or Discussion window, into a browser
  window of its own, for another display. Window › Open on display lists the screens where the
  browser can (it asks once).
- **The main window keeps the project.** A graph is drawn in its own window at that window's
  size and kept up to date; the wheel zooms it, a drag pans it, a double click shows it all, and
  the strip reads the pointer's X and Y. A tool window there is the same window: its buttons,
  lists and fields act on the window here, and its messages show there too.
- **The strip**: the window's name, the project, *Live* (or *Paused* when the main window is gone,
  with Reconnect and Close), the display list, *Return to desk*.
- **The taskbar** shows a window away with a dashed edge and the display's tag; the Window menu
  says where it is and has *Return all to desk*. Closing the window returns it; switching projects
  returns them all, and Preferences › Displays can offer to reopen them and send new graphs to
  another display.

`tools/ds-test.mjs` has 13 new checks (158). The design system's ten slices are done.

## Stabilisation S.3: workbooks (2026-11-28)

**What changed** (`spec/BOOK_SPEC.md`):
- **Workbooks.** A project holds workbooks; each is a window with the tabs of its own sheets and is filed in a folder as a whole
  (`p.books`, each sheet naming its book). Book 1 is the worksheet window; another workbook has a window of its own, beside it.
- **Made from** File › New workbook, Window › New workbook (which replaces New worksheet window), a folder's *New workbook here*;
  a folder's *New sheet here* and *Import files here…* go into that folder's workbook, or make one there.
- **The Explorer** lists each workbook in its folder with its sheets inside it; one click on a workbook brings its window forward,
  on a sheet shows it in its workbook's window; a sheet dragged onto another workbook moves there, onto a folder into its workbook.
- **Moving a sheet**: its tab dragged onto another workbook's window or taskbar button, or *Move to workbook ›* (another, or a new
  one filed where it was). Data › Sheets lists the sheets under their workbooks.
- **Where new sheets go**, one rule in the save: the workbook in front, or the folder selected in the Explorer when it was the last
  place pressed. A sheet still called *Sheet n* that held nothing takes the name of the file that fills it.
- **Imports**: a file dropped on a folder goes on a sheet of its own in that folder's workbook; an Excel workbook becomes a workbook
  named after its file; an analysis's result sheet goes into its first input's workbook. Publish › Data as Excel names each sheet
  *Book · Sheet* when there are several workbooks.
- **Older projects** (document version 6): the sheets of each folder become a workbook in that folder, the top level's Book 1.
- **The document's rules** grow: workbook ids and names once, every sheet's workbook there, every workbook a sheet.

**Checked:** `tools/flows/books.mjs`, the story through the interface only (two samples in two folders, a workbook each, files
imported into them, each window's tabs its own, a formula across workbooks, a tab dragged onto another workbook's taskbar button
and undone and redone, Move to workbook › A new workbook, a graph of two workbooks' columns, a reload, a project file, Excel's export;
last week's project opened with its sheets where they were): 25 checks. `tools/sheet-drive.mjs` 3.2 rewritten for workbooks (18),
review-drive's 27.11 and the week flow reading a sheet's place as its workbook's; the suite.


## Stabilisation S.4: many files at once (2026-11-28)

**What changed** (`spec/IMPORT_SPEC.md`, the user's question of 27.11: *how do I group several files into new or existing
sheets?*):
- **One dialog for several files**, in place of a list of names: a row per file with its points and X range, its column's name,
  and where it goes: **Sheet**, **Workbook** and **Folder**, each typed or picked from the names that exist. An existing name
  means that one, a new one is made, rows given one new name go together; a sheet that exists decides its workbook and folder, a
  workbook its folder. Beside the list, the project's tree as it will be after the import, what is new marked.
- **Arrangements in one click**: the files each on their own, all together, by their names (the part before the last number,
  in a Group column that can be typed), by a header field, or as their folders; each group on one sheet, a workbook with a sheet
  a file, or a folder with its workbook. By default each file on a sheet of its own in the workbook in front.
- **Rows ticked together are set together**; a field typed is marked and kept when the arrangement changes, *Back to the
  arrangement* clears it; *Read by itself…* takes a file out, to be read in the one-file dialog after.
- **Folders**: File › Import a folder… and a folder dropped on the window read every file of it and its subfolders, in the
  order of their paths, and the project gets the same folders, each a workbook, a sheet a file.
- **One step**: one undo, one entry in the original data's record, one log line saying where the files went ("added 5 files
  into 3 workbooks, making 1 folder"). A drop uses the arrangement the project used last, with no dialog.

**Checked:** `tools/flows/import.mjs`, the story through the interface only (six files into last week's project, the bad one
with its reason, each on its own by default, by their names a workbook each, a folder typed once for two rows ticked, the log's
line, undo and redo; a folder of subfolders as its folders; files onto a sheet that holds data sharing its X, Read by itself…;
files dropped on a folder of the Explorer; a reload): 31 checks. The other flows, the review, counting, qudi, file and Excel
drives, odd-test's 300 and 2000 files; the suite.

## Stabilisation S.5: one subject for every command (2026-11-28)

**What changed** (`spec/SUBJECT_SPEC.md`):
- **The subject.** The column every command acts on comes from the last place worked in: a curve clicked (or right-clicked) on
  the graph, a column selected in the worksheet once the selection rests, a graph opened in the Project Explorer, a sheet opened
  there with its selection; otherwise the active column. The menus and the tool windows read it.
- **The status bar names it** at its left: *Working on Intensity (B_01!B)*.
- **Choosing is no change**: making a column active (from a curve, the worksheet, a column's menu, a window's list, the History) is
  no undo step, no log line and no message.
- **No window moves by itself**: the graph in front stays in front when the column chosen is not on it (it draws no draft or
  estimate over other curves); the Fit, Peaks and Integrate windows bring a graph that shows the column when they open.
- **Found by the first bug bash** (S.6, begun): a sheet or a workbook renamed to a name already taken was refused without a word;
  the reason is now said under the field, and the log names the old and the new name.

**Checked:** `tools/flows/subject.mjs`, the story through the interface only (sample B's graphs combined from the Explorer, a curve
clicked and Subtract baseline… opening on it, a column of another sheet clicked with the graph in front staying, a graph opened,
the arrow keys, Ctrl+Z taking back the combining and not a choice, a reload): 14 checks; the other flows and the drives; the suite.

## Stabilisation S.6: the bug bash on workbooks, imports and the subject (2026-11-28)

**How:** six scripts doing what people do with S.3 to S.5 (files of every kind and size at once, a folder, workbooks renamed,
moved and deleted from the Explorer by the pointer and keys, the subject's odd cases, two tabs changing workbooks at the same
moment), a lab day of 40 minutes with the imports, the Explorer, workbooks and the subject twenty times as likely, three seeds of
the worksheet fuzzer, and the suite.

**Found and fixed:**
- **A step waiting in the Tool window stayed on the old column** when a curve or column was chosen elsewhere: the status bar and
  the window named two columns. It goes with the subject now (`toolFollow`), as the window's Column list moves it.
- **At 390 px the status bar squeezed *Working on …* to nothing.** Below 520 px the point count and fit state give way to it.
- **Folders made, renamed, deleted and moved left no line in the log**, though each is an undo step. Each says what it did.
- **With forty workbooks every save took 300 ms**: each redrew the pictures of 39 workbook windows nobody was looking at. A
  picture is drawn again only when its sheet changes: 60 ms. With 120 windows a save still took 244 ms: the taskbar hid its
  buttons one at a time, measuring after each, and each picture wrote its subtitle again, so the page was laid out once a window.
  Measured once, written when changed: 66 ms, an undo 152 ms (310).
- **Two tabs: a rename lost, an order lost.** Making the first workbook stamps every sheet with it, and the merge of two tabs'
  writes compared whole sheets, so the other tab's rename at the same moment was lost; a sheet moved after a new workbook's own
  sheet went back before it; an undo in the other tab could not take its rename back. Sheets and workbooks changed in both now
  meet field by field, and the tab that reordered leads the order, in the store and in undo.
- **After importing forty files as forty workbooks, the last file's workbook was in front with the grid while the first file's
  column was active**, so a command acted on a sheet nobody saw, and the next import went into the last file's folder. The first
  file's workbook comes forward now (`tools/flows/import.mjs` checks it, and that a folder imported next goes under its folder).
- (Already in S.5's commit: a sheet or workbook renamed to a taken name was refused without a word.)

**Checked:** each fix in a flow or a drive: `tools/flows/subject.mjs` (the waiting step following a graph opened in the Explorer,
the status bar at 390 px), `tools/flows/books.mjs` (a folder renamed by F2 and deleted by Delete, each with its log line, and
undone), `tools/odd-test.mjs`'s two tabs (a workbook made and a sheet moved in one while the other renames and undoes; it failed on
the commit before, `ONLY="two tabs"` runs it). The lab day gains a probe for a page holding too many elements.

**The exit criteria (QUALITY_SPEC S.6):** every flow passes (subject 16, import 32, books 29, week 13); the worksheet fuzzer's
seeds 21, 22 and 23 clean (130, 127 and 118 steps); two lab days of 40 minutes with seed 11 and the bias, no failures: 592 actions
on the code before the fixes (lag up to 1 273 ms, a task of 11.3 s, 1.16 million elements counted with the garbage of redrawn
pictures, up to 97 windows), 718 on the fixed code (lag up to 1 040 ms and a task of 4.7 s, both with 70 to 93 windows open, before
the taskbar's measuring was fixed; the probe for live elements never fired; every project the same after the reload). The suite on
the working tree: every test passes but odd-test's typed value in a million rows (624 ms of 600 under the suite's load; 11/0 alone)
and one budget of perf, which flaps on this machine for the commit before S.6 too (the thin-plate grid 5.7 to 6.7 s of 6.0, the
polar graph 45 to 70 ms of 60; the same draw measured alternately on both commits: best 45 to 47 ms each). Nothing found is left
open.

## Plots, wave 7, slice 7.6: more Y axes, and choosing a curve never moves it (2026-12-02)

`ux/spec/PLOT2_SPEC.md` slice 7.6, the first slice of a wave under QUALITY_SPEC §3 (a flow first).
- **Up to four Y axes.** Any overlaid curve on the left axis, the right one, or a third or a fourth of its own (the third on the
  right, the fourth on the left unless moved), each fitted to its curves and set off outward beyond the main axes, with its own
  range, scale, ticks, title and colour. From the curve's right-click (*Y axis*: Left, Right, Third, Fourth), What it plots…'s Axis
  list, and the Format pane's page for each axis (side, set off, logarithmic, a range typed); a further axis's numbers right-clicked
  have *Side* and *Logarithmic*, double-clicked open its page. The legend says which axis each curve is on.
- **Choosing a curve changes nothing drawn but its emphasis.** The flow found that S.5's choosing by a click and the plan's rule that
  the active curve stays on the left could not both hold: a right-click makes a curve the active one, so its own *Y axis* item was
  always greyed, and a click on a curve on the right axis pulled it onto the left. Any curve may be on any axis now, the active one
  too; its fit, estimate, handles, fitted labels, marks, bands, the Mask tool's rectangle and the right-click's search go through its
  axis. The legend, a waterfall's traces and a heat map's rows follow the graph's own order (they put the active curve first).
- **Found on the way:** a right-click near (not on) a curve on the right axis could not find it, as it was looked for on the left
  axis's scale; a label on another curve's peak was drawn on the left axis's scale.

Checked: `tools/flows/axes.mjs` (28: a logger's file imported, four columns plotted as lines, each put on its axis from its own
right-click, every point within 0.1 px of its line through its axis, the fourth moved and made logarithmic from its numbers and both
undone, a range typed in the Format pane and undone, What it plots…, a click on the pressure on the right axis moving nothing, the
Mask tool's rectangle masking its own points, a waterfall clicked keeping its order, Publish's SVG, a reload, 390 px); `tools/plot2-drive.mjs`
7.6 (18); the other flows, the plot, plot2, fit and review drives.

## Plots, wave 7, slice 7.7: graph templates (2026-12-02)

`ux/spec/PLOT2_SPEC.md` slice 7.7, a flow first (QUALITY_SPEC §3).
- **Save as a template…** (a graph's or a figure's ⋯ menu, Figure › Templates): the graph's look and what it plots, without its
  data: its settings (frame, axes and their scales, text, legend, layout, colours), and each curve by its place with its style, Y
  axis, group, and the columns it reads beside its Y by their names; a figure's grid and each panel's. Kept in the project or in
  this browser, and the default for its kind of graph if asked.
- **Plotting into one** (Plot › Templates, the worksheet's Plot › Into a template, Plot setup's Kind gallery, which has a row of the
  project's templates and one of the browser's, drawn with the columns selected): each curve takes the selected column of its name,
  else the next by place; the columns it reads are found by name on that column's sheet; what is missing is said before anything
  is made, with *Plot what there is*; one undo step. A figure's template makes its panels and the figure together.
- **Kept and managed**: renamed, made the default, copied between the project and the browser, deleted (with Undo); a new graph of a
  kind with a default template takes it, said in the message; templates from storage are cleaned on opening (what does not read
  left out, each id and name once, one default a kind).
- **Found on the way:** a new graph made by a kind's default template took its columns in the selection's order rather than the
  template's; a template's kind was read from its first curve's type rather than the graph's; a saved style or Use on every graph
  dropped the third and fourth Y axes' settings, and kept none of their style (`styleFrom` and `fmtOf` rebuilt the axes from the
  five they knew), and every axis alike (the axis menu's, the Format pane's quick styles) missed them: one list of axes now,
  `AX_ALL`.

Checked: `tools/flows/templates.mjs` (23: three files of three sensors imported, the first sample's graph formatted and saved as a
template from its ⋯ menu, the second plotted into it equal setting by setting with its curves by name, a template lacking a column
said and undone, the default for line graphs taking the third sample, renamed, copied to the browser, deleted and undone, a figure
of two panels saved and plotted into, Plot setup's gallery, a reload); `tools/plot2-drive.mjs` 7.7 (10: a template of four axes,
the second sample plotted into it, an export and its PDF, undo, this browser's and the project's templates from storage in every
broken form, a template of junk settings); the other flows, the plot, plot2 and review drives; the menu crawl.

## Plots, wave 7, slice 7.8a: 3D graphs, the box and a matrix's surface (2026-12-03)

`ux/spec/D3_SPEC.md` (written when 7.8 started), slice 7.8a, a flow first (QUALITY_SPEC §3).
- **A 3D surface** (a matrix window's Plot button, Plot › Plot a matrix, a map's right-click › Map): the matrix's values as heights
  over its X and Y in a box with three axes, its back walls and their grid, a colour bar; coloured, with a mesh, as a mesh with its
  hidden lines taken away, or see-through; the contour lines or the colour map on the floor, the floor then below the surface; in
  perspective or not; the box's proportions and each axis's range typed (*3D › Proportions and ranges…*).
- **Turned** by dragging (Shift to 15°), the arrow keys (5° a press, Shift 15°), *3D › View* and *Angles…*, the Format pane's Layout
  page; a double-click or 0 the first view; each turn one undo step. A large surface drawn coarser while it turns.
- **Read**: the status bar names the X, Y and value under the pointer, and the cell; F1 opens the article *3D graphs*.
- **Out**: an export writes the surface as polygons up to 40 000, an image past that (said); the numbers, titles and box as vectors.
- **Found on the way:** a matrix's graph could not be exported or copied as a picture in a project with no column (the exports
  asked the active column for points), now asked of the graph (`graphDrawable`); 3D's own first versions: a box sized by a sphere
  left two fifths of the area empty, level titles took a phone's width, the floor's contours hid under the surface, an azimuth came
  back from storage 1e-14 off by being wrapped when it needed no wrapping.
- **Figure › Templates** is greyed with no graph on the desk, as the rest of Figure is (7.7 left it on; `tools/ds-test.mjs` found it);
  Plot › Templates keeps every template's commands.

## Plots, wave 7, slice 7.8b: points and traces in 3D (2026-12-03)

`ux/spec/D3_SPEC.md` slice 7.8b, its flow first (QUALITY_SPEC §3). Wave 7's eight slices are done.
- **3D points**: Plot setup's *3D points*, *3D line* and *3D surface* (a new row, *3D*), a column marked as Z beside each curve; Plot ›
  Plot the selected columns › *3D points* (each two columns a curve and its height). Symbols in the curve's colour or coloured by Z
  (*3D › Colour by Z*, a colour bar), drop lines to the floor (*3D › Drop lines*), a line joining them in the order the curve's line
  would, or a surface of Delaunay's triangles through them coloured by height. The axes titled by the columns.
- **3D waterfall**: several curves, each a trace in its row along Y, named by their columns, or at the series variable at real
  spacing (*3D › Up the side*, with the same choice of series as the heat map), filled to the floor (*3D › Filled to the floor*);
  Plot setup's *3D waterfall*, Plot's *3D waterfall*.
- **Read**: over a point the status bar says its column, its X, Y and Z in their units and its row; over a trace its column, X and
  value; a right-click on a point opens its curve's menu. A legend names the curves when there are two or more.
- **Fast**: 20 000 points turned at 30 ms a frame (round symbols of one colour one path while turning, 116 ms before).
- **Found on the way:** Plot setup marked a column ticked as Z for a 3D kind as a colour (a Colour column appeared and the Z stayed
  empty): one rule now decides when a third column is a Z (`psuTm`). The flows' `page()` takes `ONLY="words"`.

Checked: `tools/flows/d3.mjs` grown (its second page, 17: a profilometer's points in 3D from Plot setup, the readout, colour by Z, drop
lines undone, Plot setup remembering the Z, a surface through the points exported, Plot's menu's *3D points*, five spectra as a waterfall at the series, filled,
the readout on a trace, a reload); `tools/plot2-drive.mjs` 7.8b (12: each symbol where `d3Fwd` puts it, one order never behind, drop
lines to the floor, a line of 299 segments, triMapOf's every triangle, exports and a PDF, a curve without Z left out, junk options,
20 000 points turned, the waterfall's traces at their rows and at the series, curtains exported); `perf.mjs` (*3D points: 20 000
turned*, 33 ms); the bench's places (`d3Flat`, scattered points in data units) as in 7.8a.

Checked: `tools/flows/d3.mjs` (23, through the interface: the NV scan imported into last week's project, plotted as a surface,
the readout, turned by a drag, undone, redone, the keys in one step, a double-click, its look from the right-click, Z's range, the
Format pane, SVG and PDF, F1, a reload, 390 px); `tools/plot2-drive.mjs` 7.8 (9: holes, corners where d3Fwd puts them, the order,
the export under and past the budget, turned coarser, a picture, junk from storage, a saved style and a template keeping the view);
the bench (`plot2-d3.json`: places within 2.3e-13 of a pixel of 40-digit mpmath, cells, folds, order) and the fuzzer (`d3Flat`,
1.05e-15); `perf.mjs` (84 ms drawn, 20 ms a turned frame).

## The user's reports of 07.12: the wheel while dragging, and colours of a combined graph (2026-12-07)

Two reports, each fixed as a class, the story first (`tools/flows/colours.mjs`, QUALITY_SPEC §3).
- **Panning and zooming out at once.** With the Pan tool (or the middle button) held, a wheel turn zoomed and the next move put
  the old view back: a pan worked out each move from the view its press began with. The same class: a zoom box kept its first
  corner in screen pixels while the data under it moved; a polygon's corners clicked before a zoom moved off their points; a text
  or a band dragged through a wheel turn jumped. Now one rule (`heldBefore`/`heldAfter`, around every zoom by the wheel and the
  keys): a pan carries on from the view the wheel made, the point under the pointer staying under it; a box, a shape or an arrow
  being drawn keeps its first corner on the data point pressed; a polygon's corners stay on theirs; an annotation or a band being
  moved carries on from where the zoom put it. The pointer's move over what is held is one function (`heldAt`), which the wheel
  runs too.
- **Twelve curves, the same colours twice over.** A curve's colour was its column's place in the table among eight hues, so a
  graph of twelve curves put together from four graphs drew four pairs alike (and colours copied from the graphs combined hid any
  scheme). Now a graph has a **colour profile** (Figure › Colours, the graph's Curves › Colour every curve): each column's own
  colour (the usual), Kurve's hues along this graph's curves then dashed, Okabe–Ito then dashed, a hue for each file (its curves
  told apart by line style), viridis along the curves, black and greys dashed. A ninth hue is never made up: past a scheme's
  colours the line style steps (DESIGN.md). Choosing one takes off colours and line styles of the curves' own, one undo step. The
  Format pane's Colours says how they are counted (`#pdCb`) and offers to take off colours of their own; combining says when
  curves end up drawn alike. A saved style and a template carry the profile (`colBy` in `FMT_KEYS`).
- **Found on the way:** the Format pane previewed a colour scheme when a card came under a pointer that had not moved (a saved
  style chosen from the popover over the pane, the pane drawn again one row taller): the graph showed a scheme nobody pointed at.
  The schemes' previews follow the pointer's own movement now.

Checked: `tools/flows/colours.mjs` (24: four runs plotted and combined, the message, the Curves button's profiles, twelve looks and
the legend's samples, Ctrl+Z, a hue for each run, the Format pane, a reload; the Pan tool held through two wheel turns, the point
under the pointer kept, the middle button, a zoom box, a polygon; 7 of them fail on the version before); `tools/review-drive.mjs`
07.12 (a text and a band dragged through a wheel turn, the Format pane's Counted and colours of their own, the dark set).

## The user's request of 08.12: a scan's axes, and the Reader and X–Y lines on it (IMAGE_SPEC I.8, 2026-12-08)

*"For the implementation of imagej into kurve for qudi confocal scans I want you add the option to see the axes for x, y or z,
depending on the file. I also want you to add the x-y lines and the reader to be able to easily locate objects on the scan."*
- **Axes, a colour bar and grid lines** on the matrix window's image (its *Axes* button, the image's right-click, the Matrix menu):
  the axes along the part of the image in view, numbered in the matrix's units and titled by its names as the file gives them (a
  qudi xy scan *x position* and *y position*, a depth scan *z position* up the side, qudi-iqo's *x* and *z*, in µm); the colour bar
  the lookup table over the range shown, titled by the values' name and unit (none for a composite of channels); grid lines at the
  numbers. The image is drawn in the room they leave (refitted when it was at its fit), zoom, pan and the tools work through it, and
  the image's description says what the axes show. Kept per browser for every matrix; not in the matrix, its TIFF or its PNG.
- **The Data reader and the X–Y lines** as tools of the image view beside the selection tools, a panel beside the image saying what
  they read. The Reader pins a cell (its row and column, X, Y and value, each channel's in a composite), the arrows step a cell on
  the screen (Shift ten), *Find* goes to the cell at an X and a Y typed, *To the top* climbs to the top of the object it is on (over
  the 3 × 3 mean, so a bright pixel of noise does not stop it), *Keep it* (T) puts it among the book's selections as a point, one undo
  step. The X–Y lines are dragged, clicked to (each on a cell's centre), moved a cell by the arrows or typed: the value where they
  cross, and the row and column they lie on as profiles, a click on one moving the other line there. Esc goes back to the Rectangle.
- **The same on a scan's graph:** the toolbar's Reader and X–Y lines, which did nothing on a map, read its cells in their card as the
  panel does (`scanRead…`, shared). **Found on the way:** with only a scan in the project the whole graph toolbar was off (it asked
  for a column's points); it asks `graphDrawable` now, as the exports do.

Checked: `tools/flows/scan.mjs` (31, through the interface: the NV scan's axes titled from its file over its 8 µm and half a cell, the
colour bar and grid, the X–Y lines typed onto an emitter from a spot list and moved by a click on the row's profile, the project's log
untouched, the Reader found near another emitter and climbed to within a cell of it, the arrows, Keep it undone and redone, Esc, a
reload; a depth scan's z; its graph read with the toolbar's Reader and X–Y lines, a point kept from it; 390 px); `tools/review-drive.mjs`
08.12 (7: qudi-iqo's xz scan, the image inside the axes' room, the axes following a zoom, a composite's two values, the colour bar not
offered there, the vertical line dragged onto a cell's centre); `tools/img-test.mjs` (`matClimb` from every cell, over single cells and
the 3 × 3 mean, a dim spot in shot noise reached 194 times in 200 against 62; `matCut`'s rows and columns either way).

## The user's report: a step done on a graph is that graph's (2026-12-08)

- Reported: a clean-up and a transform done on a graph, the graph deleted, and a new graph plotted from the sheet drew the
  processed data, though the sheet showed the values as recorded. Traced: *Show it on: This graph* put each step on the column,
  which every graph of it draws; deleting the graph left the steps on the column.
- **Put it on: This graph / A new graph / The column** in the Tool window. *This graph* makes the curve that graph's own
  processed copy of its column (named after the graph, *Intensity (Graph 1)*, in its colour and place); the column in the sheet
  keeps no step; further steps on the graph go on the copy; the copy goes with the graph (deleted, or the curve taken off it),
  said in the message and the log, and undo brings it back. *A new graph*'s column goes with its graph too. *The column* is the
  column itself, every graph of it. Set up on the graph, a tool chooses This graph; from the worksheet or the History, The column.
- A duplicated graph gets its own copies; *Curves on it* no longer offers another graph's copies; the worksheet counts a column
  a graph draws through its copy as plotted; the rule is one, in the save (`gownRule`), and the document's checks know it.

Checked: `tools/flows/graphsteps.mjs` (27: the report as made, the sheet's 200 values with the spike drawn again, the
message and the log, undo; two curves processed together keeping their colours, a duplicate's own copies, a step put on the
column from the worksheet on every graph's copy, a copy taken off its graph), review-drive (the Tool window's three choices),
the drives that use the Tool window, the flows, the suite.

## The user's report: a graph repeated another sample's plot (2026-12-08)

- Reported: "when running multiple projects, the app gets confused and repeats the same plot of a different processed graph, so
  it simply duplicates a different graph of a different dataset within the project". Traced: the graph in front drew the active
  column as its main curve whether or not it was one of its own. A column clicked in another sheet (since S.5 choosing brings no
  graph forward), or a file just imported, was drawn over the graph in front, on top of its own sample, in its exports too, and
  the project remembered it across a switch. The morning's change (a sheet's column on no graph once a graph processes its
  copy) made every click in a sheet do it.
- **A graph draws its own curves**, about the one last worked on there, whatever column is being worked on; the readout's units
  are the drawn curve's. **A press on a graph, or its own menus, work on the graph's curve**; a column chosen in the sheet keeps
  the zoom of a graph that does not draw it.

Checked: `tools/flows/datasets.mjs` (19; 8 fail on the version before: the second sample drawn over the first's graph after an
import and a click in its sheet, in the SVG exported, after a project switch, and the graph's own menu setting a tool on the
sheet's column), review-drive's section (8; 4 fail before), the flows, the suite.

## The user's report: the same work in two folders (2026-12-10)

- Reported: with subfolders in a project, the same workflow in two of them goes wrong, above all plotting and transforming a
  graph with other columns. Found by driving the session (Samples › Day 1 and Day 2, the same two files in each, a background
  subtracted on each day's graph, then work across the days): fourteen things, `ux/spec/FOLDER_BUGS.md`.
- **One list of the other columns** (`peerList`): this graph's curves, the column's folder, the other folders by name; never a
  placeholder, never another graph's copy, the column's own data last. The Tool window's *Column*, Subtract's, Line up's and
  Average's lists use it. Subtract starts from the one other column of the sheet, workbook or folder (it read an empty
  placeholder); Average ticks the graph's other curves, else none (it ticked every column of the project, its own original
  among them); Line up chooses the graph's other curve, else none (it chose the curve's own original).
- **Every column is the folder's**, named so (*Every column in Day 2 (2)*), never a graph's copy, adding its step beside one of
  the same kind (it replaced Graph 1's Day 1 background subtraction by Day 2's); the History's *Apply to* and *Give … these
  steps* the same.
- **A graph's copy is one graph's**: the save copies one drawn by two graphs (combined with *Stay*), and a step on a graph's
  curves goes on that graph's alone (it changed the other graph too). The document's checks know the rule.
- **Names**: *sample (Day 2)* by folder, else workbook, sheet or letter (*b!D* when another of the name is on another sheet: a letter alone may be another sheet's too, found by the suite's 27.11 check); an imported sheet whose name is taken elsewhere named
  after its workbook (*sample (Day 2)*, not *sample (2)*); the workbook window's subtitle the sheet shown (it named the first).
- **Replace keeps a graph's processing**: *What it plots…* says a graph's curve is processed there (*processed here:
  reference*); replaced by another folder's column, the new curve takes the steps, each column a step reads taken from its folder
  by name, said in the row (*takes its processing: reference*).
- A sheet opened from the Explorer is what is worked on (it kept the graph's curve); Plot setup from it starts from its columns
  against their own X (it paired another sheet's curve with this sheet's X); OK that changes nothing says so, with no log line
  or undo step; the first workbook made in a folder takes over the untouched Book 1; a folder's menu has *New folder here…*
  beside the other *here*s (it was *New folder inside…*, after a separator).
- Not done: making the second folder's graph still minimises the first (DESKTOP_SPEC D.5, tabs and splits); files dropped on a
  folder of a project whose Book 1 is untouched leave Book 1 (only the folder's menu, *New workbook here* and *New sheet here*
  take it over); graphs are not named after their folders.

Checked: `tools/flows/folders.mjs` (39: the session as made through the Explorer, the Tool window, Plot setup and Combine
graphs, a reload; and the processing given to the other folder's sample by Replace), review-drive's 10.12 (6: names by workbook,
sheet and letter, Subtract moving with its column, Every column from a folder, a shared copy from before split), `books.mjs` and
`week.mjs` (Book 1 kept by a note typed in it; a column named by its sheet), the flows, the suite.

## Plot setup: a new plot, and the curves as a list that reads (DESKTOP_SPEC D.11 and D.12, 2026-12-10)

- Reported, with a screenshot: Plot setup always started from the column highlighted, so an unrelated plot meant taking those
  curves off one by one; and the part under the columns did not follow the design system. Looked at: one curve said three times
  (the grid, the list, a second box under it), the grid and the list able to disagree until *Add* or *Replace* was pressed, the
  working ghost button (*Remove*) drawn with no edge while the disabled ones had a dashed edge, the selected curve a full-width
  bar, the actions a toolbar on the heading, no colour or line beside a curve, a gap as tall as three rows.
- **A new plot** (D.11): Plot › New plot… opens Plot setup with no curves and nothing ticked, into a new graph, the kind the one
  used last; *New plot* beside the kind empties it in one click whatever it was opened on; *What it plots…* has *Make a new
  graph instead* (the same setup on a new graph, the graph left as it is). What a sheet remembers still gives the kind and the
  columns' uses, and never a curve that was not chosen.
- **The grid decides** (D.12): a column's Y ticked is a curve at once, on the list and in the preview; unticked, or another box
  ticked, it goes (with the marks only it used). An X, error bars, labels, a size or a colour ticked go to the curves they belong
  to. *Add* and *Replace* went.
- **A curve is one row, as the legend reads it**: a grip to drag it (Alt+↑, Alt+↓), a sample of its line or symbol in its colour
  (it opens the symbols and, new, a row of colours: Automatic and the scheme's eight), its name (the column's, told apart only
  where two share it), *against Wavelength* and its parts as chips, each a menu, and a × (Delete). A click on its words selects it;
  its range, axis and group open inside its row. The heading says *Curves (2)*; with none, *Tick a column's Y to add a curve*.
- On a graph, a column ticked can take the graph's own processing of a curve (*Processing*, a chip on its row; one of the same
  file is offered by itself): what Replace did for the same work in two folders (FOLDER_BUGS 11).
- **No gap**: the grid as tall as its rows up to eight, the space the preview leaves under the list, not between the grid and it.
- **Ghost buttons**: a disabled ghost button keeps no edge, as when it works (`.btn.ghost:disabled`); `tools/contrast-test.mjs`
  checks it, and DESIGN.md's states rule says so.

Checked: `tools/flows/plotsetup.mjs` (22: Plot › New plot… with a column highlighted, two columns of other sheets ticked into a new
graph alone and undone; *Make a new graph instead* leaving Graph 1 as it was; *New plot* in the dialog; four columns imported, two
Ys ticked into the list and the preview at once, one unticked, a row dragged and moved by the keys, one taken off by its ×, a range
in its own row, *What it plots…* with the same rows); `tools/plot-drive.mjs`'s Plot setup sections rewritten for the list (ticks in
place of Add, × in place of Remove, Alt+↑ in place of Up, a column ticked and a curve's × in place of Replace); `folders.mjs` (the
processing given by the row's *Processing*); `plot2-drive.mjs`, `d3.mjs`; contrast-test.
