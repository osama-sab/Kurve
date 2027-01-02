# The loop: from files to figures (PARITY_SPEC wave 8's first piece)

*Built 28.12, all seven slices (section 8 says what each became). Worked out the same day from [DESKTOP_SPEC D.13](DESKTOP_SPEC.md#d13), whose decisions hold (12.12): made by doing it once; files paired by patterns the person
writes; a figure per group, all in one, or both; settings fixed, or asked when it runs, with a preview; a run file beside the figures; labels as parts that
name fields from a list; no fitting yet; written also by people's own assistants. This page is what is built, against the code as it is now. **Fits in loops are planned in [section 9](#9-fits)** (2.1.2027).*

## 1. What a person does

1. **By hand, once.** Import `Nr1.asc` and `Nr1_BG.asc`, subtract the background, plot, type 630 to 800 nm and a title. Nothing here is new.
2. **File › Loops › Save as loop…** on that graph. The dialog has read off everything: the files and the patterns their names suggest (`Nr*`, `Nr*_BG`), the steps, the
   range, the labels, the export's size. The person checks the patterns, puts fields into the labels (*Insert field*: the group, the exposure from the header),
   ticks what is to be asked at each run, and saves. The loop is kept in this browser and, by *Save file…*, as `NV.kurveloop` to send.
3. **File › Loops › NV** opens the loop's window. Files are dropped in; a table shows which file went with which; each group's figure is drawn. The asked settings
   stand above; a change redraws the figures. *Make 3 figures* writes them into a folder (Chrome, Edge) or as one `.zip`, with `NV.kurverun` beside them.
4. A run file opened later draws the same figures again from the same files, or opens a group as an ordinary project.

## 2. What is in a loop

A loop is JSON in plain words. Saved from the work above:

```json
{
  "kind": "kurve-loop", "version": 1, "name": "NV",
  "files": [
    {"as": "signal", "named": "Nr*", "read": {"delimiter": "tab", "columns": [{"use": "x", "name": "Wavelength", "unit": "nm"}, {"use": "y", "name": "Counts"}]}},
    {"as": "background", "named": "Nr*_BG", "read": "signal"}
  ],
  "fields": {"exposure": {"header": ["Exposure Time (secs)"], "decimals": 2, "unit": "s"}},
  "columns": [
    {"name": "signal", "file": "signal", "column": "Counts",
     "steps": [{"step": "column-arithmetic", "settings": {"operation": "subtract", "column": "background", "scaled-by": 1}}]},
    {"name": "background", "file": "background", "column": "Counts"}
  ],
  "figure": {
    "curves": ["signal"],
    "title": ["NV ", {"field": "group"}, ", ", {"field": "exposure"}],
    "x": {"title": ["Wavelength (nm)"], "range": {"ask": [630, 800]}},
    "y": {"title": ["Counts"], "range": "fit"},
    "look": {}
  },
  "make": "each",
  "export": {"format": "png", "width": 85, "height": 60, "unit": "mm", "dpi": 600, "text": 8, "named": [{"field": "group"}, "_bg"]}
}
```

- **`files`**: the roles, one or more. `named` is a pattern: `*` stands for the group's name; the extension is left out, capitals are ignored; of two patterns that match one
  name the one with more letters of its own wins (`Nr3_BG` is `Nr*_BG`'s). A pattern without `*` is one file for every group (`dark`). `"choose": "nearest-in-time"` with
  `"time"` (a header field) takes, of the files the pattern matches, the one measured nearest the group's first file. `read` is import settings ([FILES_SPEC
  F.4](FILES_SPEC.md#3-slices-in-order)), another role's name for *read as that one*, or left out: found automatically.
- **`columns`**: the data, each a file's column by its name (or letter) or made `from` another of these, its `steps` in order. A step that reads another column names it. This is
  a tree, so a despiked background, or a derivative beside its curve, is written as it was made.
- **`fields`**: each header field once, under a short name of the loop's own: where it comes from (several names: the first the file has), decimals, unit. `group` and `file` are
  there without being listed. Labels and file names name them.
- **`figure`**: the curves, the labels (`title-together` the title of the figure of all groups; without it, the title when it says nothing of one group, else the loop's name), the ranges, and `look`: every other setting of the graph as Kurve keeps it, to be left alone by whoever writes a loop by hand. Columns are
  named in it `@signal`.
- **`{"ask": value}`** in place of a value: asked at each run, starting from it. For the ranges, `make`, and any setting of a step that is a number, a choice or a switch.
- **`"measured"`** in place of a step's setting: measured on each file, as a new step's settings are.

**Labels are parts**, text and fields, never text that is searched for a mark. A field's value goes in escaped, so a sample called `a_b$` is printed as that.

## 3. How it runs

- **In a page of its own**: `kurve.html#loop=<id>`, the same file, with `MemStore` in place of the browser's storage. The person's projects are never touched.
- **One project for the run**: a sheet per group with its files' columns, the loop's steps on them, a graph per group (and one of all). It is made with the same functions
  an import uses (`impBuild`), checked by `projCheck`, and drawn by the same `expBuild`. What a loop draws and what the person draws by hand cannot differ.
- **A group is left out, with the reason, never drawn wrong**: a file missing or twice; one that does not fit the import settings; a column or a field that is not there; X that does
  not reach the range shown, or in another unit; a step that fails. The other groups are made.
- **Every setting is written**, not only those changed, so a later default does not move an old loop's figure. Settings worked out for the first file (a smoothing window) are
  written as numbers; *Measure on each file* turns them into `"measured"`.
- **Not carried**, and said when saving: points masked by hand and values corrected by hand (they are rows of one file), a fit, peaks and bands, comments, a matrix's graph.

## 4. Names kept for good

Every step and setting has a public name (`LP_STEPS`), written in loops and never changed: `column-arithmetic`, `scaled-by`. The app's own word of the day is accepted too
(*Subtract column*). A committed list (`tools/ref/loop-names.json`) is compared at every change: a name that vanishes or changes fails the tests; a step without one does too.
A loop carries its version; an older one is upgraded when read, a newer one refused (*made by a newer Kurve*).

## 5. The two windows <a id="5-windows"></a>

*Reworked on 1.1.2027, the user's words: **it is not easy to use visually, be smart about the UI and user-friendliness … not only loop itself, the start menu of the app and the create loop menu in the app itself**.*

**What was wrong**, seen in pictures of every step:

| | What one met | Why it is hard |
|---|---|---|
| The loop's page | a table with a list in every cell, the figures small under it, half the page empty | one came for figures and got a form; a file that was missing was a yellow row, its sample had no place among the figures |
| …empty | *Drop files here · signal **Nr\*** · background **Nr\*_BG*** | a pattern says nothing to who has not written it |
| Save as loop… | patterns, fields, groups and a table of fields at once; *The same every time* seven times | the words are the program's, and what changes from sample to sample is nowhere to be seen |
| | a small picture beside the form, the labels typed far from it | the figure is what one knows |
| The way there | in File, between *Import settings…* and *Import from project…* | nobody with a graph before them looks there |

**One idea carries both windows: what changes from sample to sample is marked, always in the same way**, in the files' names, in the labels, in what the loop expects. A person never needs to read a `*`
or a field's name. And the word is **sample** (a file's own word stays `group`).

**Save as loop…**, the figure large on the left, three questions on the right, all of it on a laptop's screen:

- *Name*, filled in from the files and selected, so that Enter saves.
- *Files*: the real names, the part that is the sample marked: Nr**1**.asc, Nr**1**_BG.asc. Dragging over other letters marks those (in the other names too, where they are found). Under them what that means: *Another sample would be
  Nr2 with Nr2_BG.* After the first, each file says *Each sample has its own*, *One for every sample* or *The nearest in time*. A pencil shows the pattern, for who wants to type it.
- *Labels*: a box each, a value out of the file shown as its value, marked (NV **1**, **1.25 s**), so that the box reads as the title will. Under the box one is in, what can be put in, one press each: the sample's name, the exposure, …, *More…*. A marked value
  pressed opens its decimals and unit under it, and can be taken out.
- *Settings* and *Figures* are folds, each saying what it holds. A setting is a row with its value and one switch, *Ask each time*; the word stands once, over the switches.
- *Save and open* (what one does next), or *Save*.

**The loop's page**, three steps down its left side, the figures in the rest:

- **1 Files**: each kind with its name as it is expected and how many there are; *Add files…*; the files that fit nowhere, each with a list to put it somewhere. Dropping works anywhere on the page.
- **2 Settings**: what is asked. Only when something is.
- **3 Save**: what is written (*PNG, 85 × 60 mm, 600 dpi*), where (*A .zip file*, or a folder), *Save 4 figures*. It stays in sight at the foot.
- **The figures as a gallery**: a card a sample, ticked when it is made, with its name and its values under it. A sample with something missing is a card too, in its place, that says what and has the list to put it right. One not ticked stays, pale.
- **A figure pressed is shown large**, with its files, values, notes and *Open in Kurve* beside it; ← → go to the next, Esc back.
- *List* shows the samples as a table, for a hundred of them; *To fix* only those with something missing.
- **Empty**, it shows what it does as a picture: the names it expects + … → the figure it was made from (kept with the loop, in this browser).
- Nothing flickers: a figure stays until the new one is drawn.

**Done on 2.1.2027.** All of it, and seen on the way: a label's fields that no label names any more were kept in the loop, and a header without them left a sample out; they go now. The pattern is still there for who wants it, and the format has not changed: a loop saved before opens as it was.

**The way there.** *Save as loop…* is in the graph's ⋯ menu as well; *File › Loops* has the loops first after it, then the file and the description; the program's start page lists the loops with their figures
([DESKTOP_SPEC](DESKTOP_SPEC.md#startpage)).

## 6. The three gaps first, for everyone

1. **Y fitted to the X range.** Typing an X range fits Y to what is in it, unless Y has a range of its own; a switch on the Y axis's page says so and turns it off. Graphs from before keep their Y.
2. **A long title** is set on two or three lines, then smaller, never cut off; an axis title longer than its axis is set smaller.
3. **An export's file name** can be typed in its dialog.

## 7. Safe to open

A loop holds settings and names, no code: formulas go through `compileExpr`, patterns through a matcher without regular expressions of the writer's own, file names through `safeName`. At
most 2 MB is read. Files go only into the folder chosen. What does not read is refused with every mistake, where it is and what could stand there, as text to paste back to whoever, or
whatever, wrote it.

**Nothing in a loop, or in a project file, can run** (28.12). A graph's settings are written into the drawing, and a colour in a file could close its attribute and bring markup of its own:
in the page as it stood, that ran a script. Settings are cleaned where every project passes (`drawClean` in `normalize`: no `<`, `>` or `"` outside the texts, which are escaped where they are drawn).
`tools/safe-test.mjs` gives every setting and every text of a file such values and looks at every window.

## 8. Slices

*Done 28.12.* What came out otherwise than planned:

- **The figure is the one that was made, to the last character.** `tools/loop-drive.mjs` makes 23 kinds of graph as a person does, saves each as a loop, runs it on the files it came
  from and compares the drawings. This is the test the plan's sentence *what a loop draws and what the person draws by hand cannot differ* asked for, and it found several differences on its
  first runs: colours and dashes that went by the column's place in the table (written down now), names that depend on what else is in the project, titles of other kinds of graph.
- **Titles nobody typed are written into the loop as they are drawn**, so the dialog shows them: a Y axis called after its file says `file`, and is there to be changed to *Counts*.
- **Settings that do not apply are left out** (the window of a method not chosen). Running each step with and without them found one that was used though hidden: a histogram's first bin,
  typed under another rule. It is shown now.
- **Columns the graph reads beside its curves** (colours, sizes, labels, a ternary's parts) come with it; values typed over since the import are noticed by a sum kept with each column (`fs`) and said.
- **A run opened again** puts by-hand choices back by each file's check code, wherever it lies now, and says which files are missing or have changed. The figures are the same to the byte.
- **A hundred samples**: read and worked out in 0.3 s, drawn in 4.5 s, 101 figures at 600 dpi written in 5 s.
- **Three things D.13 had decided and this page had left out**, found by reading the decisions again once it was built: a tick on each group (Nr1 to Nr3 at one range, then Nr4 and Nr5 at
  another, in the same window; the run file says who was not ticked); *Change…*, the loop in the dialog it was saved by, its steps' settings as fields and its first group's figure beside it; and a
  field whose header has another name, chosen in the table from that file's own header and kept in the loop.
- *Copy a description for an AI* is *Copy AI description* (two or three words, FRAME_SPEC): 18 000 characters with every step, setting, choice, limit and default, made from the program itself.

- **L.1** the three gaps (section 6).
- **L.2** the export split into making and saving (`figureFile`), figures into a folder or a zip, the PNG's text saying what made it; `MemStore` and the page's mode.
- **L.3** the public names and their test.
- **L.4** the format read, checked, written, and run: `loopCheck`, `loopOf`, `loopGroups`, `loopProject`; mistakes of every kind thrown at it.
- **L.5** *Save as loop…*, labels with fields.
- **L.6** the loop's window; the story: a loop saved from a graph, run on four groups, one broken, its range asked.
- **L.7** the run file, *Copy a description for an AI*, Help.

In the desktop program later (D.2): a double-click on the file, a shortcut to drop files on, the command line.

## 9. Fits in loops (planned and built 2.1.2027) <a id="9-fits"></a>

*The user's words: **add fits into loops in the spec, plan out the implementation, look ahead for any problem or errors that might occur, be strategic**. This lifts the decision of 12.12 (*no fitting yet*).
What is said below to have been tried was tried on simulated samples before this was written. Built the same day, slice by slice ([9.7](#fits-slices)).*

### 9.1 What a person does <a id="fits-person"></a>

1. **By hand, once:** open `Nr1`, fit it as always (a model, or peaks on a baseline), set the figure up, put *FWHM 2.16 ± 0.02 nm* in its title.
2. ***Save as loop…***: the fit is in it. Among what can be put into a label stand the fit's values beside the header's: *+ FWHM*, *+ Centre*. The fold *Fit* says what is fitted (*Lorentzian on signal, 630 to
   645 nm*), and the range and each fixed value can be asked at every run.
3. **The loop's page**: each sample's figure with its own fit and its own values. A sample whose fit needs a look says why, on its card. ***Values*** shows all samples in one table, and any value against any
   other: the width against the temperature in the header.
4. ***Save***: the figures, **`NV values.xlsx`** with a row a sample, the graph of the values if asked, and the run file.

That is what the loop was missing: one comes for the width of forty samples as often as for forty figures.

### 9.2 What was tried first: where a fit starts <a id="fits-start"></a>

A fit goes downhill from its starting values. By hand one sees where it starts and where it ends; forty samples are seen by nobody. So the question that decides everything was tried first: the fit of one sample,
given to others whose light, place, widths and background differ.

| Samples found right | the example's numbers | the example laid on as a whole | each line placed in turn | the lowest χ² of the three |
|---|---|---|---|---|
| Three lines, moved together by up to 30 nm | 10 of 40 | 40 | 40 | **40** |
| Three lines, each moved by itself by up to 8 nm | 40 of 40 | 39 | 40 | **40** |
| ODMR: two dips, the splitting 8 to 80 MHz | 78 of 110 | 60 | 108 | **108** |
| XPS: three overlapping lines, charged by up to 3 eV, shares changing | 41 of 110 | 102 | 87 | **102** |

- **Starting from the example's numbers, as *Fit every column* does, is right only while the samples hardly differ. And the wrong ones do not say so:** nearly all of them had settled, with errors and an R². This is the one
  danger of fits in loops; everything else is work.
- A curve model's own guess (each of the 114 has one) does better than the example's numbers where a line moves (60 of 60 dips against 34), and worse for two dips (22 against 30). So neither alone.
- The peak finder cannot give the start: it found another number of lines in a third of the samples, and *peak 2* must be the same line in every sample.
- **Of the last ten wrong ones, five were right with two lines' names exchanged**, and five were real misses with a χ² 8 to 46 times too large: these can be told from the fit itself.

### 9.3 Four rules <a id="fits-rules"></a>

1. **A sample's numbers come from its own files and the loop, from nothing else.** Not from the sample before, not from the order, not from which ones are ticked. So no start handed from neighbour to neighbour, and no
   parameter shared by all samples. The same sample gives the same numbers in every run, alone or among a hundred, and samples can be worked out side by side.
2. **The loop keeps what was fitted, not where the fit began.** The example's values are the shape that is looked for; where it lies in a sample is found there, by the three starts above, the lowest χ² kept. Lines of one
   shape are put in the example's order afterwards. A starting value typed as a formula (`max(y) - min(y)`) stays one. Whoever wants the numbers as written says `"start": "as-written"`.
3. **A fit that is not right is never silent.** What is wrong stands on the card, in the table and in the run file, in the same words (9.5).
4. **One engine.** A loop fits by the function *Fit every column* uses (`fitOne`), so a better start, a new model or a bug put right is there for both, and a fit in a loop cannot differ from one by hand.

### 9.4 The format <a id="fits-format"></a>

A column may have a `fit`; a field may come from a fit; a column may be made from a fit's curve. As built:

```json
{
 "columns": [
  {
   "name": "signal",
   "file": "signal",
   "column": "Counts",
   "fit": {
    "model": "peaks",
    "baseline": "straight-line",
    "range": {"ask": [600, 750]},
    "weights": "counting",
    "peaks": [
     {"name": "ZPL", "shape": "lorentzian", "centre": 637.3, "area": 20009, "fwhm": 1.94},
     {"name": "sideband", "shape": "gaussian", "centre": 690.5, "area": 64239, "fwhm": 57.9}
    ]
   }
  },
  {"name": "residuals", "from": "signal", "part": "residuals"}
 ],
 "fields": {
  "width": {"fit": "signal", "peak": "ZPL", "value": "fwhm", "error": true, "unit": "nm"}
 }
}
```

- **A peak's value** is a number, `{"fixed": 2}`, `{"fixed": {"ask": 2}}`, or `{"follows": "ZPL", "times": 0.5, "plus": 0}`. Only `centre` has to be written; the rest is found in the data (the least that can be written is
  `{"peaks": [{"centre": 637}]}`). *Changed from the plan:* a peak's value has no limits of its own, as the app's peak fits have none.
- **A curve of the list:** `{"model": "exponential-decay", "parameters": {"y0": 5, "A": "max(y) - min(y)", "t": {"start": 5, "above": 0, "digits": 3}}}`: a number, a formula of the data, or `start` with `lowest`/`above`,
  `highest`/`below`, `digits`, or `{"fixed": …}`; `constraints` and `apparent` as in the Fit window. Your own function travels as its formula, `"model": {"formula": "y = …", "parameters": {…}}`, and as a peak's shape,
  `"shape": {"formula": …, "centre": "xc", "area": "A", "fwhm": "w"}`; read by `compileExpr`: text, never code.
- **Names for good**, as the steps' (section 4): 114 models, nine peak shapes with their values, seven backgrounds, the weights, and the values a field can name; frozen in `tools/ref/loop-fit-names.json`. A curve's parameters go by the
  letters typed in *Constraints*.
- **`"range": "all"`** when the fit was over all the data. A fit keeps the ends of its points either way; copied, they would have cut every longer file at the first one's ends.
- **Version 2, only for a loop with a fit.** An older Kurve then says *made by a newer Kurve* in place of a list of mistakes, and loops without a fit still open there.
- **Carried:** model or peaks, baseline (Shirley's and Tougaard's worked out from each sample), ties, fixed values, limits, constraints, weights, robust weights, the apparent fit, the confidence level, the peaks'
  names and labels (moved ones too), the residuals and bands drawn, which curve is the one worked on. **Not carried, and said:** points masked by hand (with a fit this changes its numbers, so it stands first), weights out of a column,
  bootstrap intervals (a thousand fits a sample), a fit of every column together.

**Bands and graphs of values** stand beside the columns:

```json
{
 "bands": [
  {"name": "D", "from": 1280, "to": 1420},
  {"name": "G", "from": 1500, "to": 1660, "baseline": "zero"}
 ],
 "fields": {"D area": {"band": "D", "of": "signal", "value": "area", "error": true}, "temperature": {"header": "Temperature (K)", "unit": "K"}},
 "value-graphs": [{"x": {"field": "temperature"}, "y": {"band": "D", "value": "area"}}]
}
```

- A band's `baseline` is `straight-line` (the default), `zero` or `lowest-point`; its values are `area`, `height`, `position`, `fwhm`, `share` and `ratio` (to the reference band); `of` may be left out while there is one column. With a reference, `bands` is `{"windows": […], "reference": "G"}`.
- A graph's `x` and `y` are each a field, a value of a fit or a value of a band. It belongs to the loop: added on the page (*Graph of values*), it is there at the next run.

### 9.5 What is said, and what happens then <a id="fits-said"></a>

| | When | The sample |
|---|---|---|
| **Left out** | no numbers at all: too few points in the range, an X the model cannot take, no error bars or counts where the weights need them, a fit that ran away | as a missing background today: a card that says so |
| **Not ticked** | it has not settled, or a value in one of its labels has none (a line that is not there, a value at its limit has no error) | the figure is drawn, pale, with the reason; one press ticks it |
| **To look at** | a value at its limit; a line not told from zero; the residuals run in long stretches; two starts ended at different answers that fit about equally well, the other one's values beside it | ticked, marked, counted beside *Save*: *Save 40 figures · 3 to look at* |

*To look at* is a filter beside *To fix*, and the table can be sorted by any column: a wrong fit stands out in a list of forty widths, and more so in their graph.

**Putting one right** is pressed on the sample, large: its starting values and its range, for this sample alone, *Fit again*. The run file keeps them, so the run opened again has them.

### 9.6 Problems seen ahead <a id="fits-problems"></a>

| Problem | Why it would happen | What is done |
|---|---|---|
| **A wrong fit that looks right** | 9.2 | three starts; the notes; the values as a graph; and the check below |
| **The loop finds another answer on the very sample it was made from** | it begins elsewhere than the person did | *Save as loop…* fits the example once the loop's way and compares. The same: nothing is said. Another: both are shown with their χ², and one is chosen |
| A label is written before its value is known | labels are made with the project today, before the steps have run | the order becomes files, steps, fits, values, labels, graphs; the second pass is there already, for samples left out |
| A column made from a fit is asked for before the fit | *less its baseline*, drawn or subtracted | worked through in the order the columns need each other; a circle is refused, as today |
| Forty fits made again for a changed title | every change makes the run anew | a fit is kept by its data and its settings, and made again when one of them changes |
| **Minutes of waiting** | a line or three takes up to 0.1 s a start; five Voigts 50 ms a *round*, so 1 to 3 s a sample | fitted in the background, several samples at once, cards filling as they come, *Stop*. **No time limit on a fit**: a result must not depend on how fast the computer is |
| The same run, other last digits | another browser, or a later Kurve, rounds `exp` otherwise | the run file keeps every value. Opened again, a value that moved by more than a hundredth of its error is named, with both numbers |
| The test *to the last character* fails | seen: one fit begun at two places differs in the ninth digit | figures with fits are compared to a thousandth of a pixel, all others as they are |
| Weights quietly left out | *Fit every column* does so when a column has no errors | never in a loop: the sample is left out, and says why |
| Another unit of X | nm in one file, eV in another | refused, as today |
| `1.25` becomes a date | a CSV opened in a German Excel | the table is an `.xlsx`, where a number is a number |
| A sample is missing from the table | it was left out | every sample has its row; the reason stands where its values would |
| An assistant writes a model that does not exist | it writes from memory | every mistake at once, *did you mean*, and the models with their parameters in the description |
| A formula that never ends | 4 000 parts, 100 000 points | fitted beside the page, so *Stop* works; the number of rounds is limited |
| Nobody is there to look | a loop run without a window (`--loop`) | a line a sample with its values or its reason; not settled counts as left out (the code for *some left out*) |

### 9.7 Slices <a id="fits-slices"></a>

Each is driven as a person's story first, and each is useful by itself.

- **FL.1 The start.** The three starts, the lowest χ², the lines in the example's order, *two answers*; in *Fit every column* too, as its usual way. The four cases of 9.2 stay as a test: at least 98 of 100 right, and every other
  one marked. This alone makes *Fit every column* better.
  **Done 2.1.2027.** A fourth start was needed: each line placed in turn *in any order*, as the strongest may sit down in its neighbour's place and leave that one none. Names are
  put right by centre and width together, for curves made of like parts too (two dips, two decays). All of 1 540 simulated samples in ten cases right (920 of them before), ties, held widths, five lines and narrow gamma
  lines among them. A line of the example that is not there is said in all but 2 of 1 200: its area within four errors of zero, a width three times off, or no line at all. The fitter itself now adds a model up part by part, to
  the same last bit, four times sooner, so that four starts cost less than one did. `tools/cover-test.mjs` FL.1; `tools/flows/fitmany.mjs` the story.
- **FL.2 The fit in the format.** Read off a graph, written, read, every mistake thrown at it; names frozen; the description for an assistant; the check on the example.
  **Done 2.1.2027** ([9.4](#fits-format)). 2 700 random fits of every model and shape come back the same; 5 000 loops with junk in one place are read or refused in words. Figures with a fit made by hand and by their loop are alike to a
  thousandth of a pixel in eight kinds (`tools/loop-drive.mjs`).
- **FL.3 The run.** The new order, fits beside the page, cards filling, *To look at*, columns made from a fit.
  **Done 2.1.2027.** Up to four samples are fitted at once; a fit is kept by its data and its settings, so a changed title fits nothing again; *Stop*, and *Fit the rest*. Said too: a sample whose data cover only part of the range.
- **FL.4 Values.** In labels and file names; `values.xlsx`; kept in the run file and compared; the lines of `--loop`.
  **Done 2.1.2027.** C.8's table of a fit on the graph is each sample's own. *Values* beside *Pictures* and *List*: every value of every fit, sorted by a press on a heading. `tools/flows/loopfit.mjs` the story, `tools/desktop/loop.mjs` a fit without a window
  (*Measured: 1 (w 3.954 ± 0.014)*, *To look at:*, *Not made:*; code 3 when one is not made).
- **FL.5 Bands.** The Integrate window's bands go through the same door: a window in X with its area, height, position and width. No start, nothing to settle, so it is the surest value of all.
  **Done 2.1.2027.**
- **FL.6 Values as a graph.** Any value against a header's field, the number in the sample's name or another value, with error bars; saved as a figure; *Open in Kurve* gives its sheet and graph.
  **Done 2.1.2027**, as *Graph of values* above the table.
- **FL.7 One put right**, for one sample alone.
  **Done 2.1.2027**, beside the sample's figure shown large: its range and starting values, *Fit again*, *As the others*. Kept in the run file.
- **FL.8** The story on real spectra, Help, the whole suite, Windows.
  The story on real spectra: the silicon line of silicon nanoparticles at eight temperatures (a published set, CC BY 4.0, `tools/ref/files/si-raman/`), every centre, width, area and error SciPy's to a five-hundredth of the error
  (`tools/ref/loopfit_fixtures.py`). It changed two things ([9.9](#fits-found)).

**What it meets in other plans.** A table on the graph ([COVERAGE C.8](COVERAGE_SPEC.md#c8)) is a label of many fields: built after FL.4, it is in loops from its first day. *Statistics over the samples* and parameters shared by all of them
(a global fit) break rule 1 by design; they can come later as a step *after* the samples, and the format has room for that beside `make`.

### 9.8 Decisions taken (2.1.2027, *Go ahead with that suggestion*) <a id="fits-decisions"></a>

1. **The start is found on each sample** (rule 2), and no sample's numbers depend on another's (rule 1).
2. **A fit that has not settled is not ticked**: drawn, with its reason, and saved only if you tick it.
3. **The table is an `.xlsx`**, always saved when a loop has a fit or bands.
4. **Bands come along** (FL.5).
5. **Its place:** after the two small Fiji slices and before COVERAGE's first priority, because C.8 rests on it. The other way round was taken on 2.1.2027: COVERAGE's first priority comes first, and C.8 is built so that loops can take it up.

### 9.9 Found on the way, and put right <a id="fits-found"></a>

- A **peak fit weighted by a column**, set to be fitted again when its data change, gave errors far too small the second time (0.034 in place of 0.62 in the trial): the weights were taken as known errors.
- ***Fit every column*** fitted a longer column only over the first one's points, though the first had been fitted over all its data.
- **A remark true of every sample is noise on every card.** All eight real spectra had residuals in long stretches, rightly (the line is no pseudo-Voigt). Said eight times it hides the one sample that is odd; what is true of four in five
  samples or more is said once, above the figures.
- **Two numbers in a name.** *Raman_Data_T25_D0.50*: the loop, made from one file, took the last number for the sample, and half of it at that (*50*, behind the point). Seven of eight files then fitted nowhere. A decimal number is one number
  now, and the page sees that the files it cannot place are named like the one it was made from with another number changing, shows which, and takes it at a press (*Take as sample*).
