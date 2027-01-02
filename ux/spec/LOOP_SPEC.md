# The loop: from files to figures (PARITY_SPEC wave 8's first piece)

*Built 28.12, all seven slices (section 8 says what each became). Worked out the same day from [DESKTOP_SPEC D.13](DESKTOP_SPEC.md#d13), whose decisions hold (12.12): made by doing it once; files paired by patterns the person
writes; a figure per group, all in one, or both; settings fixed, or asked when it runs, with a preview; a run file beside the figures; labels as parts that
name fields from a list; no fitting yet; written also by people's own assistants. This page is what is built, against the code as it is now.*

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
