# One frame, and every command where it is looked for (26.12)

The user's words of 26.12, on the question how the interface should be reworked: yes to one frame for graphs, sheets and scans, *but that is
one part, namely the layout*; *the ability to find a functionality in the most efficient way is really important, which means everything has
to be placed logically and written in a professional concise manner*, and *the bar, banners and other UI elements serve this purpose*.

So the rework has two halves that are built together: the **frame** (where things are shown) and the **finding** (where a command is, what
it is called, and what each bar and message is for). The drawing of the frame beside today's screens:
[Kurve interface proposal](https://claude.ai/artifact/1Vy2paiZUNNoBQdN8AT6zF).

<a name="measured"></a>
## 1. What was measured

On Kurve as it was on 26.12 (1440 × 900 unless said), by `tools/ux/words.mjs`, `tools/ux/find.mjs` and screenshots.

| | Measured | The rule it breaks |
|---|---|---|
| Commands | 891 in 131 lists (671 in the menu bar, 220 in a scan's window) | |
| Said again | 104 names in three places or more, 326 entries; *Find maxima…* in five | UX_SPEC 3.1 rule 6: two routes at most |
| Distance | 3.43 clicks to a command on average; 358 of them four clicks or more away | |
| Long lists | 26 lists of more than 12; Data 19, Data › Matrix 34, *Plot the selected columns* 25, Analyze › Fit 20 | |
| Long names | 39 names over 28 characters | |
| Found by other programs' words (Ctrl+K) | the right command first in 47 of 73 searches with a graph in front (15 do not list it at all) and in 37 of 49 with a scan in front (5 not at all); in a second list kept aside, 21 of 30 and 8 of 20; the same command listed again 35 times | |
| Two menu bars at once | File, Edit and Analyze twice while a scan is in front; Data, Plot, Analyze and Figure twice while a graph is | |
| Panels | the curve fit's form 2.1 screens long at 1366 × 768, the peak fit's 2.9 | UX_SPEC 3.1 rule 5: it never scrolls |
| Data area | a scan opens on 15 % of the screen; after a fit the workbook lay over the fitted curve | rule 7: never cover the data |
| Messages | 581 of them written out, half longer than 43 characters, 64 of two sentences or more | |
| Status bar | says *Working on Sample A* while a scan is in front; one message stays through the next actions | |

<a name="rules"></a>
## 2. The rules

**Where a command is.**
1. **The menus are those of the document in front**, and there are two sets of nine: Kurve's for a graph or a sheet (File, Edit, Data, Plot,
   Analyze, Figure, Export, Window, Help) and Fiji's for a scan (File, Edit, Image, Process, Analyze, Plugins, Confocal, Window, Help). File,
   Edit, Window and Help are the same menus in both, with the document's own save and selection in them. No window has a menu row of its own.
2. **One home for each command**, the menu a person would name if asked, and the right-click of the thing it acts on. A second menu only
   where people of two programs look in two places, and then said in `menus-after.txt`.
3. **By what it acts on, in the order of the work.** A page of settings sits beside the quick choices for the same thing (the X axis's page in
   *Axes*, the legend's in *Legend*), not in a list of pages.
4. **What is used most is highest**: the curve fit, the peak fit, *Subtract baseline…* and *Find peaks…* are one click below their menu.
5. **At most 14 entries in a list, in groups of two to six, and three clicks to any command** but a choice from a list of values.
6. **Never hidden, only greyed**, in the menus and in the search: a command that cannot run now says why in its tooltip.
7. **Fiji's menus keep Fiji's names, order and keys** (FIJI_SPEC decision 2); what Kurve adds to a scan is in *Confocal*, not under Fiji's lists.

**What it is called.**
1. **Two or three words, 28 characters at most.** No article, no *this*, no explanation in brackets, no sentence. What it does in full is its
   tooltip and its Help article.
2. **A thing for what opens** (*Curve fit…*, *Column statistics…*), **a verb and its object for what acts at once** (*Fit all columns…*, *Copy graph*).
   The same verb for the same act everywhere: add, copy, delete, rename, hide, show, save, export, import, remove (a step, a fit, a label).
3. **The field's own word** (Origin's, Prism's, Fiji's or the textbook's), not a description of it: *Contingency tables…*, not *Counts in tables…*;
   *Identify peaks…*, not *Name the peaks from known lines…*.
4. **The menu, the window's title, the step in the History and the Help article say the same name.**
5. An ellipsis means a dialog or a window follows. Sentence case. A file format in brackets is part of the name (*PDF*, *All sheets (.xlsx)*).
6. **People's other words are kept in the search**, never in the label.

**What each part of the screen is for.** Each answers one question and holds nothing else.

| Part | Its question | What it holds | What it does not |
|---|---|---|---|
| Menu bar | What can I do with this? | the two sets above | anything that changes with a setting |
| Search box (Ctrl+K, and a button in the title bar) | Where is…? | commands, by any word for them, each once, greyed when they cannot run; the project's documents and columns, and the other projects, by name (§7) | |
| Tool row | What does the pointer do? | Import, Export, Undo, Redo, then the pointer tools and view switches of what is in front | commands that open a window |
| Side panel (the dock) | How is this task set, and what did it give? | one task at a time: Fit, Results, Format, Brightness and contrast, Threshold, Selections, Objective test… | explanations |
| Status bar | What am I working on, and what does it read? | four places, always the same: the subject; the tool's hint, or the last message for a few seconds; the reading; saved or not | the same fact twice |
| Message (toast) | What just happened that I may want to take back or carry on? | one line of at most 60 characters and one button; only for what cannot be seen on the screen or was refused | *Done* messages of what is in plain sight (they go to the status bar) |
| Note (in a panel) | What changes how I read this number? | the fact, the number first, and its fix as a button | advice, verdicts (DESIGN principle 8) |
| Empty state | How do I begin? | one line and the one or two buttons that begin | |

**What a message says.** What happened, with its name and number: *Smoothed Sample A*, *Fitted: R² 0.99346*, *Exported two.svg*. Not what did not
change, not what is recorded where, not what to do next when a button does it. A refusal says what is in the way and, if there is one, the way
round, in 100 characters: *Original data is locked. Unlock it, or mask points instead.*

**How it is held.** `tools/ux/find.mjs` (the words people use against the search: the right command first in nine of ten, never missing; a second
list, `--held`, written before the search was taught any word and run only when a slice is done, says what it finds untaught),
`tools/ux/words.mjs` (length of names and lists, names said more than twice), `tools/ux/paths.mjs` (every *Menu › Item* named in Help, a
message or a tooltip is a real one), `tools/ux/terms.py` (the glossary) and `tools/ux/menucheck.py` (the menus are `menus-after.txt`'s), all in the
suite.

<a name="slices"></a>
## 3. Slices, in order

- <a name="u1"></a>**U.1 The menus.** One bar, two sets; scan commands out of *Data* and *Analyze*; the tree and names of §4; the search over both sets, each
  command once, with people's words; the menu rows of the graph's and the scan's window go. Help, messages and tests follow the names.
- <a name="u2"></a>**U.2 One tool row, one side panel.** The pointer tools of the graph, the sheet or the scan in front in the one row; the scan's
  Brightness and contrast, Threshold, Selections, Reader and Objective test in the dock, following the scan in front; the status bar's subject
  names the scan.
- <a name="u3"></a>**U.3 Messages, notes, empty states, status bar** by §2, with their check.
- <a name="u4"></a>**U.4 Panels that do not scroll**: Fit, Peak fit, Peaks, Format, Objective test: the few settings most uses need, the rest folded with
  its present value on the fold; the fitted values beside the starts. Done 26.12 (§5, U.4): the Format pane, then Fit, Peak fit, Peaks
  and Objective test.
- <a name="u5"></a>**U.5 Tabs, splits and the tree beside them**: DESKTOP_SPEC D.5 and D.6 as decided there; the plan is [§6](#tabs). Done 26.12.
- <a name="u6"></a>**U.6 One box to go anywhere**: DESKTOP_SPEC D.7, the documents in the same box as the commands, as described in [§7](#goto). Done 26.12.

<a name="menus"></a>
## 4. The menus

`menus-after.txt` holds every item. What moved, and why, in short:

- **File** lost *Examples* (to Help, where a beginner looks) and has the scan's *Save image* while a scan is in front.
- **Edit** gained *Fill* (Excel's Edit › Fill) and, for a scan, Fiji's *Selection*; *Preferences…* is File's and the gear's.
- **Data** went from 19 entries to 14: *Subtract baseline…* directly in it; *Columns* and *Sheets* hold what is done to a whole column or sheet;
  *Matrix* only makes one, since a matrix in front has menus of its own.
- **Plot**: *Plot selected* in groups (lines and symbols, then *Statistical*, *Special*, *3D*); *Templates* here alone; *Several curves* is
  *Layout*, the Format pane's word; *What this graph plots…* is *Graph contents…*; combining graphs and figures of panels under *New graph*.
- **Analyze**: *Curve fit…*, *Peak fit…*, *Find peaks…* and *Integrate…* directly in it; *Fit tools* for what is done with a fit, *Regression* for
  the other fits; *Image* gone, its commands the scan's.
- **Figure**: each page of the Format pane beside the quick choices for the same thing; *Format a part* and *Templates* gone.
- **Export** is *Publish* renamed: it is the toolbar button's word, and Origin's, Prism's and Excel's. (The design system says Publish; this is
  a departure from it, for finding.)
- **Window**: *Appearance* holds the theme and the style.
- **A scan's set** is Fiji's, with *Confocal* for what Kurve adds: Objective test…, Fit spots…, Detect spots…, Measure with errors…, Profile
  with errors…, Scan shift…; *Image › Plot as graph* for its map, contours and 3D surface.

**Names changed** (the old ones stay in the search):

| Was | Is |
|---|---|
| Statistics on columns… | Column statistics… |
| Comparing spreads… · Proportions… · Counts in tables… | Variance tests… · Proportion tests… · Contingency tables… |
| Integrate as an analysis… · Area between two curves… | Definite integral… · Area between curves… |
| Power spectrum (Welch)… · Correlation… (of signals) · Filter (designed)… · Notch… | Power spectrum… · Cross-correlation… · Digital filter… · Notch filter… |
| Remove cosmic-ray spikes… · Name the peaks from known lines… · Overview of the spectrum… | Remove spikes… · Identify peaks… · Spectrum overview… |
| Subtract or divide by another column… · Average with other columns… | Column arithmetic… · Average columns… |
| Calibrate X on reference peaks… · Line up with another column… | Calibrate X… · Align to a column… |
| Leave out an X range… · Resample to even spacing… · Sort by X (as a step) | Exclude range… · Resample… · Sort by X |
| Fit every column… · Put the fit in the worksheet · Integrate the fitted curve… | Fit all columns… · Fit to worksheet · Integrate fit… |
| What this graph plots… · Plot the selected columns · Several curves · Lines and symbols… | Graph contents… · Plot selected · Layout · Curve style… |
| Graph for a paper or slides… · Graph as SVG, PDF, EPS, PNG | Export figure… · SVG, PDF, EPS, PNG |
| Processed data and fit as CSV · Every column's processed data as CSV · Original data as CSV · Data as Excel (.xlsx) | Data and fit (.csv) · All processed columns (.csv) · Original data (.csv) · All sheets (.xlsx) |
| Save to a file… · Save a copy to a file… · Copy from another project… · Back up every project… | Save project… · Save a copy… · Import from project… · Back up all projects… |
| Spots… · Spots of a size… · Shift between scans… | Fit spots… · Detect spots… · Scan shift… |
| Measure a region… · Profile across a width… | Measure with errors… · Profile with errors… |

<a name="done"></a>
## 5. Done

**U.1, 26 December 2026.** <a name="u1-done"></a> One menu bar for the document in front, the tree and the names of §4, the search over both sets.

| Measured (`tools/ux/words.mjs`, `find.mjs`) | before | now |
| --- | --- | --- |
| commands listed, in how many lists | 891 in 131 | 614 in 93 |
| clicks to one, on average | 3.4 | 3.0 |
| four clicks away or more | 358 | 105 |
| names longer than 28 characters | 39 | 7 |
| names said in three places or more | 104 | 3 |
| 73 words for a graph's command: answered first | 47 | 72 |
| 49 words in Fiji's for a scan's: answered first | 37 | 49 |
| 50 words kept aside and looked at once: answered first | 29 | 48 |

The first two lists of words were used while the search's own words were written, so their numbers now say little more than that nothing was
forgotten; the third was not. All three were written by the same author, who also wrote the names: a person who has not seen Kurve is the
real test. The seven long names are two examples, Undo with what it takes back, and four that are called so (*Two-sample Kolmogorov–Smirnov…*,
*Principal component analysis…*).

What changed beyond names: a step set up from *Data* or *Analyze* goes on the document in front, so on the graph when a graph is in front (before, on the column
unless the graph's own bar had been used); *What it plots…* is *Graph contents…*; *Examples* are in Help; *Preferences* in File alone; the matrix's
commands are in the scan's menus alone, *Data › Matrix* makes and opens one. `tools/ux/paths.mjs` looks up every *Menu › Item* that Help, a message or a
tooltip names (655). `tools/flows/menus.mjs` is the story.

Not kept from §2: 16 lists are longer than 14 or so entries (Fiji's Selection, Math and Zoom levels, the lookup tables and the fonts among them, which are
lists of values or Fiji's own).

**U.2, 26 December 2026.** <a name="u2-done"></a> One tool row and one side panel. The toolbar has the pointer tools of the document in front: a graph's, or a
scan's thirteen with *Fit to window*, then four switches (Contrast, Threshold, Selections, Objective) and Plot. Their panels, and the Reader's, are tabs of the
dock, each scan with its own: another scan in front shows its own or none, a graph in front leaves them on the scan they were on. A scan's window
holds the image, its line of numbers and its sheets, nothing else. The status bar names the scan and says what the tool does.

| Measured at 1440 × 900 | before | now |
| --- | --- | --- |
| above a scan's image | 190 px | 159 px |
| the image's share of the screen, axes included | 40 % | 42 % |
| … with the objective test open | 27 % | 31 % |
| rows of buttons for a scan | 4 (menu bar, toolbar, Fiji's menus, tools) | 2 |

Where the dock would lie over the image (1100 px and narrower), the panels are in the scan's window as before, beside the image or under it. A panel that
opens of itself (a shape kept: the selections) goes behind the one being worked in. On a phone choosing a tool brings the image into view.
`tools/flows/sidepanel.mjs` is the story.

**U.3, 26 December 2026.** <a name="u3-done"></a> Messages, notes, empty states, the status bar.

| Measured (`tools/ux/said.mjs`, one rule for both) | before | now |
| --- | --- | --- |
| messages past the rule (60 characters, a refusal 100) | 116 of 629 | 4 of 632 |
| longer than 90 characters | 60 | 14 |
| half of them longer than | 48 characters | 42 |

What was done in plain sight, with its Undo, is said in the status bar; a message over the desk is for what was refused or cannot be seen, and stands clear of
the taskbar it used to cover. The status bar has four places: the subject; the tool's hint or the last message; the reading (the pointer's
place, else what is selected, else the points and the fit); saved. *No fit yet* is not said. An empty panel says one line. A graph window too narrow for
all its buttons keeps its name and drops Help (F1) and *Move to new window* (Ctrl+Shift+D). The check is in the suite; `tools/flows/messages.mjs` is the story.

<a name="u4-format"></a>
### U.4, its first part: the Format pane (done 26.12)

The user's report: *the format graph -> selected is a confusing menu, since it includes the data, axes and graphs, when I am working with
multiple datasets, it becomes confusing to use, I also find it hard to change the color of the plot in that menu, I don't know what to click,
this is an example of illogical placement of menus, you need to separate them cleverly.*

One list held three kinds of thing, and never said which graph it was about. Now, from the top of the pane:

- **The graph.** Its name; with several open, a list, and one chosen there comes to the front.
- **Three parts: Curves, Axes, Graph.** Each shows only its own things.
  - *Curves*: a row for each curve of this graph and none of another, as the legend reads: a square in its colour, its name (with where it is
    from, when names repeat), an eye. The square opens the colours; the name opens the curve's settings under the list, Colour first.
    *All n curves*, first in the list, sets them together: the scheme (moved here from Layout), plot type, line style, width. The fit is the last row.
  - *Axes*: X axis, Y axis and any other, side by side; *+ Axis* adds a second X or Y. The range is the first thing on an axis's page.
  - *Graph*: Frame, Text, Legend, Layout, Labels, and the fitted peaks' labels when there are any.
- **What is used less is folded**, its present value on the fold (*Fill and opacity: None*, *Breaks: None*, *Position: Bottom*).
- **What is chosen in the pane is outlined on the graph**, as a click on the graph turns the pane to what was clicked.
- A graph of a matrix has no curves: that part is greyed, and says why.

The height of each page over the room it has (1.0 or less: nothing to scroll), measured on the lived-in project:

| Page | 1440 × 900 before | after | 1366 × 768 before | after |
|---|---|---|---|---|
| A curve | 1.19 | 1.0 | 1.50 | 1.40 |
| X axis | 2.26 | 1.0 | 2.86 | 1.21 |
| Y axis | 2.22 | 1.0 | 2.81 | 1.15 |
| Frame | 2.14 | 1.02 | 2.70 | 1.34 |
| Legend | 1.49 | 1.0 | 1.88 | 1.29 |

On a laptop's 1366 × 768 a curve's page still scrolls by two fifths of its height, below the colour and the line.

The same class elsewhere: the other lists with headings (Compare models' two, the scans to compare, the calibration lines) each hold one kind
of thing. **The legend** numbered curves of one name (*Intensity (2)*, *(3)*); it says where each is from now (*Intensity (A_02)*), as every list
does. The story is `tools/flows/format.mjs`.

<a name="u4-done"></a>
### U.4, its second part: Fit, Peak fit, Peaks and Objective test (done 26.12)

The user: *Rework those panels*, as the Format pane had been. One pattern for the four, from the top down:

1. **What it works on**, a row each: the column, the range.
2. **The task with what it gave**: the settings most uses need and the numbers beside them. Nothing that cannot be used yet: with no peaks, the
   peak fit is the finding of peaks, not a fit's settings greyed.
3. **Folds**, one list, a row each, its present value at the right (*Weights: Counting, 1/y, Huber*); one left open stays open.
4. **The foot**: what acts, always in sight.

What moved, and why:

- **Fit.** *In the results*, eight switches, left it: what Results lists is chosen in Results (*Show*). The points fitted stand beside the kind of
  fit; range, one row; *Saved* at the top. Fitted values stay beside the starts. Folds: Weights (with robust, X errors, apparent), Constraints,
  Intervals (level, bootstrap), On the graph, Fit control (with *Fit again when the data change*), Iterations.
- **Peak fit.** A row for each peak (centre, FWHM, area; the fitted values after a fit) in place of a card each; the one chosen is open under its
  row, by a click there or on its dot on the graph. The baseline is the last row. One *Shape* for every peak, *Several* when they differ (it was
  *New peaks* and a button *Apply to all*). Finding again is a fold.
- **Peaks.** The rule a peak must pass is in sight with its value; the table next; folds: Search settings, Rejected, Identify, In every column,
  On the graph.
- **Objective test.** The fit and the search join Errors and Theory as folds; the list of emitters is as tall as the screen leaves it.
- **Everywhere**: *Column* for what these panels called *Spectrum*.

Height of the content over the room it has (1.00: nothing to scroll):

| Panel | 1440 × 900 before | now | 1366 × 768 before | now |
|---|---|---|---|---|
| Curve fit, before a fit | 1.62 | 1.00 | 1.99 | 1.00 |
| Curve fit, fitted | 1.84 | 1.00 | 2.26 | 1.03 |
| Peak fit, finding | 2.47 | 1.00 | 3.02 | 1.00 |
| Peak fit, four peaks set up | 2.27 | 1.00 | 2.79 | 1.00 |
| Peak fit, four peaks fitted | 2.50 | 1.00 | 3.06 | 1.02 |
| Peaks, four found | 1.21 | 1.00 | 1.48 | 1.00 |
| Objective test, one emitter | 1.04 | 1.00 | 1.19 | 1.01 |
| Objective test, thirteen emitters | 1.15 | 1.00 | 1.41 | 1.06 |

The fitted curve there is a decay of three parameters; a peak of four with a note is 1.15 at 768 px, its last folds just past the edge. A
model of five parameters or more, a dozen peaks, or two folds open still scroll; the foot does not. On a screen under 800 px high a
parameter's meaning is its name's tooltip.

Found by its story (`tools/flows/panels.mjs`), all three there before, and put right:

- the range's first number typed and Tab pressed, the panel was drawn again and the keys were on nothing, so the second number went nowhere: the
  panel keeps the field the keys are in, and what is typed there;
- *gaussian* and Enter in the list of models took a step whose other words hold it: Enter takes the best match by its name, marked in the list;
- a range typed after the model kept starting values measured on the old one, and the fit ran off: values nobody typed are measured again.

<a name="tabs"></a>
## 6. Tabs and splits (U.5)

Done 26.12, as described here.

**Asked**: *"how would you rework the UI"*, the plan's *documents as tabs with splits* (DESKTOP_SPEC decision 6, 10.12), then *"start tabs and
splits"* (26.12). In three parts: tabs and splits together (a split is only a second row of tabs), every visible graph alive, the tree beside them.

**What is wrong with the desk.** Its windows lie over each other: with a workbook, three graphs and a scan open, what is wanted is behind
something, and finding it is a search along the taskbar. Each window has a title bar (32 px) and the taskbar 42 px more. Making two things stand side by
side is dragging edges. And where a window was is forgotten with the browser.

### 6.1 How it works

1. **The document area is filled.** Every open document (workbook, graph, figure, trend graph, matrix book) is a tab. The area holds one *pane* or
   several beside and above each other, each with its row of tabs and one document in sight. Nothing lies over a document but what a person floats
   there on purpose (a tool window taken out of the dock).
2. **One row, 36 px, in place of the title bar and the taskbar.** From the left: the tabs (the kind's icon, the name, a ×), `+`, and at the right the
   buttons the document's title bar had (a graph's options, move to a window of its own, help, the whole area); a pane under 560 px keeps only those
   that are in no menu.
3. **Which tab is in sight** is the one used last in its pane; the pane worked in has its tab marked with the accent. Closing a tab shows the one
   used before it.
4. **Where a new document opens**: beside its own kind. Graphs open where graphs are, tables where tables are, scans where scans are. The first graph
   of a project opens beside the worksheet when there is room for both (780 px), as before. So a second graph is a tab over the first, not a
   third column; side by side is one drag, or *Window › Layout › Side by side* (each graph and each scan a pane, the tables together in one). A
   scan that a command makes gets its tab behind the others, so the one worked on stays in sight.
5. **A tab is dragged**: along its row or into another (a line shows where), onto the middle of another pane (it joins its tabs), onto an edge of
   a pane (the half it would take is shown; it makes a new pane there), or out of the browser's window (a window of its own). Within its own pane
   anywhere below the row is the nearest edge, as there is nothing there to join. Esc lets go of it.
6. **The line between panes** is dragged, or moved by the arrow keys; a double click makes the two even.
7. **A tab's menu** (right-click, Shift+F10): Close, Close others, Close to the right · Split right, Split down · Move to new window · Rename…, Show in
   Project Explorer.
8. **Closing is not deleting, and not a change of the project.** The document stays in the Project Explorer, and `+` lists what is closed. The
   message has *Undo*, and *Window › Layout › Undo layout* takes back the last closing, move, split or resize, one after another.
9. **Too many tabs**: they narrow to 96 px, then the least recently used go into *n more*, a list. An import that makes more than six
   workbooks opens the first; the others are in the tree.
10. **Kept**: the open tabs, the panes, their sizes and which was in front, per project in this browser, and in the project's file when it is saved, so
    a project opened on another computer looks as it did.
11. **The floating desk stays a choice**: *Window › Layout › Tabs* or *Floating windows*. Changing over keeps every document about where it was.
12. **A phone** keeps its one column and the row at the bottom.
13. **The dock folded** (its Hide button) is a strip of icons at the right edge, one per tool window: the taskbar held them before.

### 6.2 Every graph in sight is alive

Today the graph in front is live and the others are pictures. The one worked on still is what the commands act on; but the pointer over any graph
in sight reads its values in the status bar, the wheel zooms it, and a press works on it at once: the drag that begins on it is not lost.

<a name="tree"></a>
### 6.3 The tree beside them (U.5's third part): done 26.12

What DESKTOP_SPEC D.6 and its decision 7 ask for, worked out for the tabs. The user's *Yes* of 26.12 to it, folding by itself included; 6 to 8 come after U.6.

1. **Beside the documents from 1100 px** (only from 1600 before; below that it lay over them and went at the first press). 220 px wide, its edge dragged
   as far as leaves the documents their room. *Preferences › Layout* has *Beside* or *Over*. The toolbar's switch for it is gone where the tree or its
   strip stands: its own button and the strip do it.
2. **It gives way by itself.** At 1440 px the tree, the dock and two documents do not fit: 835 px would be left for a sheet and a graph. So while a tool
   window stands in the dock and the documents would have less than 780 px, or two side by side less than 480 each, the tree is folded to a strip, and it
   comes back when there is room. (Proposed as 780 for both; at 1440, the commonest laptop, that would have kept the tree and left the graph 470.) At
   1600 px and more all of it fits. A tree folded by hand stays folded. Used while its room goes, it lies over the documents until the next press
   beside it.
3. **The strip** (38 px, as the dock's at the other side): the tree's own icon, which opens it over the documents until something is opened or pressed beside
   it; then one for workbooks, one for graphs, one for scans and matrices, those the project has, each opening a list of its documents under their folders, the ones in
   sight ticked. So any document is two presses away with the tree folded.
4. **What is open is seen in the tree**: a document in sight in bold, one with a tab in the ordinary colour, a closed one in the secondary colour. The crossed-out eye
   and the word *hidden* are the floating desk's.
5. **A picture on hover**, after half a second, or by the arrow keys: a graph as it is drawn, a figure, a sheet's names and first rows, a scan, with its
   name and what it holds. None for what is in sight.
6. **A colour label** for a document or a folder (right-click › *Label*), a small square on its row and on its tab, kept with the project.
7. **One folder at a time**: a folder's *Show only these* makes its documents the tabs, with a chip over the tree that says so and takes it back. A tab
   that is pinned (its menu's *Pin*) stays when the folder changes.
8. **The search within a folder**: with a folder selected, the field searches it, and says so.

**Found while building it**, and put right: what is made goes into the folder of what is selected in the tree. In view all day, the selection grew old: a graph
of sample A opened from the tree, sample B's sheet gone to by its tab, and its plot was filed under A. A document selected in the tree now follows the
one worked on; a folder selected stays, since it was chosen as the place.

#### 6 to 8 worked out (26.12, the user's *Project tree*); done the same day, as described here

**6. Colour label.**
- **What**: one of seven colours (red, orange, yellow, green, blue, purple, grey) on a folder, a workbook, a sheet, a graph, a figure or one of its graphs, a trend
  graph, a scan. The colour means what the person means by it; Kurve gives it none.
- **Its name** is *Colour label*, not *Label*: the *Label* tool, a peak's label and labels from a column are other things.
- **Where it is given**: *Colour label ›* in the right-click menu of the row, of the tab and of the sheet's tab, with several rows selected on all of them at once; and
  *Window › Colour label ›* for the document in front, so the search finds it. *None*, last, takes it off.
- **Where it is seen**: a small square at the right end of the row, so the eye runs down one line; on the corner of a tab's icon (beside it, five labelled tabs had lost the ends of their names); before the name of a sheet's tab; in the strip's lists
  and the search. Its colour is said in the tooltip and to a screen reader. A dark edge round it, 3:1 against every surface, so that yellow is seen on white.
- **How it helps to find**: the tree's filter takes a colour's name too (*red*).
- **Kept** in the project (`p.labels`, by the tree's keys), one undo step, a log line; two windows' labels are put together one by one; what is deleted takes its
  label with it, and Undo brings both back.

**7. One folder at a time.**
- **What**: *Show only this folder* in a folder's right-click menu, or *Window › Layout › Show folder ›* with every folder and *All documents*. The folder's documents, those of the
  folders in it too, are the tabs. The others are put away, not closed.
- **It says so and is taken back** by a chip over the tree, *Only Sample A*: pressed, it lists the folders, so one goes from sample to sample in two presses; its ×
  shows all documents again. Folded, the strip has an icon for it in the accent colour, with the same list.
- **Each folder keeps its own arrangement**, as left; the first time, its documents are laid out as a project's are the first time, ten at most, those that had tabs
  first, its own in sight before a pinned one. **A graph closed by hand stays closed**: showing a folder changes nothing in the project.
- **All documents, as they were**: the tabs and panes from before. What was closed meanwhile stays closed, what was opened or made meanwhile is among them, and what
  only showing the folder had opened goes again.
- **A document of another folder opened meanwhile** (from the tree, the search, *Back*) gets its tab and stays until the folder changes: a person who asks for it wants to
  see it, and two samples can be compared.
- **What is made goes into the folder shown**, unless something else is selected in the tree.
- **Pin**, in a tab's menu and *Window › Layout*: a pinned tab stays when the folder changes and when others are closed, and goes last into *n more*. A pin stands in place of
  its ×; pressed, it is unpinned. *Close other tabs* stands beside *Pin tab* in *Layout* now, as *Window* had grown to 16 entries.
- *Undo layout* takes a change of folder back. The folder shown, the arrangements and the pins are kept with the layout, in the browser and in the `.kurve` file. With floating
  windows it is not offered; the folder deleted, all documents are shown.

**8. The filter in a folder.**
- With a folder selected, the empty field says *Filter in Sample A*. Typed into, it searches that folder and what is in it, and a line under it says *In Sample A*, with *Whole
  project (5)*, the number found there, to widen it.
- What it searches is settled when typing begins, so a folder pressed among what was found does not change the list under the pointer.

### 6.4 Built on what is there

- The windows stay what they are; in tabs a window takes its pane's rectangle, and its title bar is the right end of the pane's row. The windows' own
  code (the live graph, the live grid, the pictures behind) does not change.
- One new thing is kept: the tree of panes. Which tab is in sight follows from what was used last, so it cannot disagree with it.
- Everything that opens a document goes on doing so; one place gives an open document without a pane its pane.

### 6.5 Checked by

`tools/flows/tabs.mjs`, a person's story: last week's project with its workbooks to the left and graphs to the right; a tab closed and had back, a reload;
tabs dragged to an edge, into a row and a pane, let go with Esc; the line between panes; a graph beside read, zoomed and dragged; plotted beside the
worksheet, a second graph a tab, a scan, eight workbooks; the project saved to a file and opened again as it was; floating and back; the dock put away;
1440, 1024 and 390 px. `tools/flows/tree.mjs`: the tree in view, what is open seen in it, its edge, folded for a tool window and back, the strip's lists, over the
documents, folded by hand, the pictures, what is made next filed beside what is worked on, *Over*, 1920 to 390 px, the floating desk. `tools/flows/samples.mjs`: two samples kept apart by
labels, by showing one folder at a time and by the filter, in a file, at 1024 and 390 px, on the floating desk. Then every flow and drive, on the tabs; the drives' sections on windows run on the floating desk.

<a name="goto"></a>
## 7. One box to go anywhere (U.6)

Done 26.12, as described here.

**Asked**: *"the ability to find a functionality in the most efficient way, is really important"* and yes to this plan (26.12); then *"Go ahead"* after the
tree. DESKTOP_SPEC D.7 had two boxes, one for commands and one for documents; here they are one.

**Before.** Ctrl+K found commands only, and nothing on the screen said it existed. A document was found by its tab, or by scrolling the tree and opening
folders; a column only by opening workbooks one after another. There was no way back to the document one was in before.

### 7.1 The box

1. **In sight.** A *Search* button in the title bar beside the project's name, with its key on it (Ctrl+K). An icon alone below 1280 px. *Help › Search…* opens it
   too.
2. **What it finds**, by any part of a name: the commands, as now; the project's **documents** (workbooks, sheets, graphs, figures and their panels, trend graphs,
   scans and matrices); its **columns**; and the other **projects**. Each result has its kind's icon, its name, and where it is: *Samples › Day 2 › Book 3*.
   Enter opens it: a closed document gets its tab back, a sheet is shown in its workbook, a column is selected in its sheet, a project is opened.
3. **One list, in groups**: *This project*, then a group for each menu as now, *Projects* last among equals. The group with the best answer is first. A name typed
   whole wins; else a command comes before a document of the same start, since documents are also in the tree. A menu's commands that answer worse than the
   best document stand after the documents (*graph* had put thirty commands of Plot before *Graph 1*). At most twelve documents, with their number when there
   are more. A document is listed once: the menus' own lists of documents (*Window*, *Sheets*, *Graphs*) are left out, and a command done to one says so,
   *Add to graph: Graph 3*.
4. **Nothing typed**: *Recent documents*, at most five, the one before this one first, so Ctrl+K and Enter go back and forth between two; then *Recent
   commands*, or *Start here* before any was used.
5. **A picture** of the document marked, beside the box, as the tree's (6.3, 5).
6. **The rest of a search**: at the foot of what was found, *Search Help for "…"*, and there alone when nothing is.

### 7.2 Back and forward

1. **← and →** left of the project's name, as in a browser, and Alt+← and Alt+→, and the mouse's own back and forward buttons. Their tooltips name where
   they lead: *Back to Graph 3 (Alt+←)*. *Window › Back*, *Forward*.
2. They go through the documents worked on in this session, a workbook's sheets and a matrix book's each counted; at most fifty, a project's own.
   A document closed since opens again; one deleted is passed over. Going back changes nothing in the project.
3. Below 860 px they are the menu's and the keys' alone.

### 7.3 Not built, and why

- **Ctrl+P for documents** (D.7): one box needs one key, and Ctrl+P is the browser's print.
- **Ctrl+Tab** (D.7): a browser keeps it for its own tabs. Ctrl+K, Enter does the same.
- **A breadcrumb over each document** (D.7): *Project › Folder › Workbook › Sheet* would cost every pane a row of 24 px to say what the tree beside it shows, and the
  tab's tooltip says.

### 7.4 Checked by

`tools/flows/goto.mjs`, a person's story in a lived-in project; `tools/ux/find.mjs`, whose words must still lead to their commands with documents in the same list;
the drives of the search.

<a name="related"></a>
## 8. What belongs together: *Related* (DESKTOP_SPEC D.8)

Done 1.1.2027, as described here.

**Asked**: *"Go ahead"* (1.1.2027), to DESKTOP_SPEC D.8's *Related*, *as Prism's family*.

**Before.** A graph does not say which sheet it was plotted from, nor a sheet what was made of it. In a project of six files and a dozen graphs called *Graph 5* the
way back is memory, or clicking through the tree. A sheet copied out of a scan (a line, the emitters, an averaged spot) names the scan only in its
columns' comments. Renaming a sheet leaves its graph with the old name.

### 8.1 What it lists

For the document in front, in this order, a group left out when it is empty:

1. **Made from**: what it was made of, and what that was made of, the nearest first.
   - A graph: the sheets of its curves, a background another sheet lends to a step included, or its scan.
   - A figure: its graphs, then their sheets. A trend graph: the sheets its points are measured on.
   - A result sheet, or a scan made by *Process*: the sheets or scans its analysis reads. A computed column or matrix: the sheets or scans its formula reads.
   - A sheet copied out of a scan: the scan. (Copies made from now on; an older one does not know.)
2. **Fits** made on its columns: *Intensity: Gaussian*. A press shows it in *Results*. More than six from *Fit all columns…* are one row, which opens *Batch*.
3. **Used in**: what was made of it, and of that: result sheets, graphs, figures, trend graphs, scans, copies.
4. **Same data**, for a graph, a figure or a result: the other documents that read one of the same columns, or the same scan. So a graph finds its statistics, and the
   statistics their graph.

Flat lists, not a tree: a sheet under one of two graphs would say that the other has none. Peaks, bands, selections and comments are not documents and are not listed.

### 8.2 Where it is

1. **Under the project's tree**, a part of its own with its heading, *Related* and the document's name. Its height is set by dragging the line over it and is then the
   same for every document, so nothing moves from one to the next; the heading folds it away. Both are kept in the browser.
2. **With the tree folded**: an icon in the strip, whose list is the same.
3. **In the right-click menu** of a tab, of a row of the tree and of a sheet's tab, *Related ›*, for that document, greyed when there is nothing.
4. ***Window › Related*** and Alt+2 go to it: the tree shown, the list open, the keys in it; Esc gives them back to the document. The search finds it by *source data* or *where does this graph come from*.

### 8.3 What a row does

- **It is a row of the tree**: the kind's icon, the name, its colour label; bold in sight, grey when closed; a picture on hover; the right-click menu it has there.
- **A press opens it**, and *Back* returns. **From a graph to its sheet, the columns it draws are selected** (their error columns with them; the first alone when other columns stand between), and their letters stand on the
  row (*A_02  B, C*): the values behind a curve are one press away.
- **Its tooltip says the link**: *Draws Intensity and Reference*, *One-way ANOVA of Yield*, *Copied from it, does not follow it*, *Through Statistics 1*.
- **The keys**: Tab or Alt+2 into the list, ↑ ↓ Home End, Enter, the menu key, Esc.

### 8.4 Renamed together

Renaming a sheet, a workbook or a scan asks, in the same dialog, about what is made of it **and named after it**: *Rename with it* **Graph “A_02 lines”**, ticked, with the new name beside it. Named after
it means its whole name, or its name and then something that is no letter or digit (*Run 1 lines*, not *Run 10*). One undo step. A result sheet renamed renames its analysis, which had kept
the old name in *Results*.

### 8.5 Built on what is there

- **The links are read, not kept**: from the graphs' curves, the steps, the formulas, the analyses' inputs and the figures. So they cannot be out of date, and a project from before has them.
  The one thing kept is a copy's source, on the sheet or the matrix that was made (`of`).
- **Read once for each change of the project** and only while it is shown or asked for: 3 ms with 2 000 columns and 400 graphs, 2 ms more to list a sheet's.

### 8.6 Checked by

`tools/flows/related.mjs`, a person's story in the lived-in project: from a graph to the columns it draws and back, a result to its data, a figure, a scan and what was copied out of it, a background on
another sheet, fits, renaming together and undone, at 1440, 1024 and 390 px, folded, on the floating desk. That every analysis and every graph names its source is a rule of the document (`projCheck`),
looked at after every save in every test; what is copied out of a scan knows the scan in the stories of each panel that copies. The time with 2 000 columns: `tools/perf.mjs`.

### 8.7 Not built, and why

- **The related rows marked in the tree** (Prism writes them bold): bold there says *in sight*. The list stands right under it.
- **Copies from before**: a sheet taken out of a scan earlier has the scan's name in its columns' comments, and a name can be shared or changed. It is not guessed.
- **Columns as rows of their own**: a graph of twelve curves would fill the list. Their letters are on the sheet's row, their names in its tooltip.
