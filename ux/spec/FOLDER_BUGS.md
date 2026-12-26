# The same work in two subfolders: bugs found and fixed (10.12)

The user's report of 10.12: with subfolders in a project, doing the same workflow in two of them goes wrong, above all when
plotting and when transforming a graph with other columns. Found by driving the app the way a person would, at 1600 × 950, in
Chromium; the session is now `tools/flows/folders.mjs`. Each entry gives the steps, what
happens, what should happen, and the cause in the code.

**Fixed the same day** (`tools/flows/folders.mjs`, review-drive's 10.12), but 12, fixed 26.12 by the documents'
tabs (FRAME_SPEC §6: the second folder's graph is a tab beside the first's, and a drag puts the two side by side):
- 1, 3, 4, 5 and the lists of 13: one list of the other columns (`peerList`): this graph's curves, the column's folder, the
  other folders under their names; never a placeholder or another graph's copy; the column's own data last. *Every column* is
  the folder's and says so, never reaches a graph's copy, and adds its step beside one of the same kind (`scopeCols`). Subtract
  starts from the one other column of the sheet, workbook or folder (`refGuess`); Average and Line up from the graph's other
  curves (`graphPeers`), else nothing.
- 2: a graph's copy drawn by two graphs is copied for the second by the rule in the save (`gownSplit`); a step on a graph goes
  on that graph's copies alone.
- 6, 7, 8, 10: a sheet opened in the Explorer is the subject (`sheetSubj`); Plot setup from it starts from its columns against
  their own X; OK that changes nothing says so and leaves no log line or undo step; the window holding the grid names its sheet.
- 9: two columns of one name are told apart by folder, else workbook, sheet or letter (with the sheet when another of its name is elsewhere: `specWhere`); an imported sheet whose
  name is taken in another workbook is named after its workbook. Sheet names stay the project's (formulas read them).
- 11: *What it plots…* says a graph's curve is processed there; Replace gives its processing to the new column, each column a
  step reads taken from its own folder by name (`stepsFor`). A separate *Do the same to…* command is not made. (Since D.12 the
  same 10.12, Replace is gone: a column ticked in *What it plots…* takes the processing by its row's *Processing* chip, one of the
  same file chosen by itself, and the old curve goes by its ×.)
- 13: the first workbook made in a folder takes over the untouched Book 1 (`blankFirstBook`); a drop on a folder does not yet.
- 14: the menu had it, as *New folder inside…* after a separator; it is now *New folder here…* beside the other *here*s.

**The session.**
- A new project. In the Explorer: *Samples*, and in it *Day 1* and *Day 2*.
- Each day's folder: right-click › *Import files here…* with the same two files, `sample.csv` and `background.csv`, each
  `Wavelength (nm), Intensity (counts)` with that day's data.
- In each folder: the sample's sheet opened from the Explorer, its two columns selected, Plot › Line. Then, on the graph,
  Data › Transform › *Subtract or divide by another column…* with that day's background, put on *This graph*.
- Then the cross-folder work: averaging, lining up, combining the two days' graphs, a step on every column, and a graph
  duplicated into the other folder.

**What works.** Each folder gets its own workbook named after it, each graph is filed in its folder, each graph's
background subtraction reads the right day's background, and a reload keeps it all. No page errors, and no rule of the
document is broken.

## Wrong results

1. **The background subtraction on the other day's graph is replaced (the worst).**
   - *Steps.* On Day 2's sample, in its sheet, choose Subtract with Day 2's background, then *Apply to: Every column (7)*.
   - *What happens.* The step goes on every Y column in the project:
     - Day 1's sample and Day 1's background;
     - the empty placeholder of *Book 1*;
     - the own copies of Graph 1 and Graph 2.

     Graph 1 had subtracted Day 1's background. Its step is replaced, so it now subtracts Day 2's background, and its curve
     drops to about −260. The message counts the steps replaced but does not say which they were.
   - *Expected.*
     - *Every column* means the columns of this folder, or this sheet.
     - A graph's own copy belongs to its graph, so a step put on the columns never reaches it.
     - A step of the same kind is added, or the person is asked; it is never replaced unseen.
   - *Cause.* `applyStepToAll` takes `yCols()`, which includes every column of the project, the graph copies (`gown`) and
     the placeholders. It also replaces a step of the same `op`.
2. **A step put "on this graph" changes another graph.**
   - *Steps.* Window › Graphs › *Combine graphs…*: put Graph 2 onto Graph 1, with *The graphs merged: Stay*. Graph 1 now
     draws Graph 2's own copy as well. On Graph 1, Normalize with *Apply to: this graph's 2 curves* and *Put it on: This
     graph*.
   - *What happens.* The log says "on Graph 1 only, to its copy of sample and sample", yet Graph 2's curve has the step too.
   - *Expected.* The step goes on this graph's curves only. A copy that another graph owns is copied for this graph first.
   - *Cause.* `applyToolGraph` adds the step to any curve that is a graph's copy (`if(y.gown)`), not only to this graph's
     own (`y.gown===gid`). Combining with *Stay* lets two graphs draw one copy.
3. ***Average with other columns* ticks every column in the project.**
   - *Steps.* On Day 1's graph, open Data › Transform › *Average with other columns…*.
   - *What happens.* *With* lists the empty placeholder, Day 1's own original sample, both backgrounds, Day 2's sample and
     Graph 2's curve. All are ticked except the placeholder. The preview says *Mean of 6 columns* and the curve is lifted
     by the backgrounds.
   - *Expected.* Nothing ticked, or the columns of the same folder that look like repeats. Never the column's own source,
     and never the columns already read by its steps.
   - *Cause.* `openTool` fills `p.cols` with every Y column of the project in the same X units. It leaves out the column
     itself and those made from it, but not its source (`y.src!==c.id` is checked; `y.id!==c.src` is not).
4. ***Line up with another column* lines a curve up with its own original.**
   - *Steps.* On Day 1's graph, open Data › Calibrate › *Line up with another column…*.
   - *What happens.* The reference chosen is *sample (sample!B)*: the original data of the very curve being lined up.
   - *Expected.* The column's own source and copies are never offered first. The same folder's other sample is.
   - *Cause.* `openTool` picks the graph's other curves first, else the first Y column in the same X units, excluding itself
     and its children but not its source.
5. **Subtract starts from an empty column nobody chose.**
   - *Steps.* On Day 1's graph, open *Subtract or divide by another column…*.
   - *What happens.* The list says *Choose…*, but the preview already warns *This step leaves fewer than two points* and
     *Only 0 of 300 points overlap the other column*. Pressing OK at that point subtracts the empty placeholder.
   - *Expected.* No column is chosen until the person chooses one, and there is no warning before that.
   - *Cause.* `openTool` sets `p.ref` to the first other Y column (`yCols().find(…)`). Here that is Book 1's empty
     placeholder, which the list leaves out (`hasVals`), so the list shows *Choose…* while the step reads the placeholder.

## The wrong column, or none

6. **A sheet opened from the Explorer is not what the commands act on.**
   - *Steps.* After making Day 2's graph, click *background (2)* in the Explorer.
   - *What happens.* The status bar still says *Working on sample (Graph 2)*, and Data › Transform › Normalize opens on
     Graph 2's curve. Clicking a cell of column B makes it right.
   - *Expected.* The sheet just opened is the subject, as SUBJECT_SPEC says.
   - *Cause.* `subjCol` reads the sheet's selection holding one Y column (`wsSelY`). A sheet just opened has A1 selected,
     which is an X column, so it falls back to the active column.
7. **Plot setup pairs another sheet's curve with this sheet's X.**
   - *Steps.* As in 6, then Plot › *Plot setup…*.
   - *What happens.* The curve is *sample (Graph 2) against background (2)!A Wavelength*: Graph 2's processed copy (from
     Day 2's sample sheet) against the X of the background sheet.
   - *Expected.* The columns of the sheet in front. Better still, as D.11 and D.12 propose: a curve is added by ticking, and
     a new plot starts empty.
   - *Cause.* `psuStart`: the selection holds only an X (A1), so there are no Ys. The active column becomes the Y, paired
     with the selected X (`xs[0]`) whichever sheet it is on.
8. **OK on Plot setup that changes nothing says it plotted.**
   - *Steps.* As in 7, with *Into: Graph 2*, which already draws that curve.
   - *What happens.* The message *Plotted sample (Graph 2) in Graph 2.* and the log line *plotted sample (Graph 2) in
     Graph 2* appear, and nothing is added.
   - *Expected.* The dialog says nothing would change, and there is no log line.

## Names that do not tell the folders apart

9. **The same file in two folders gets names that say nothing of the folder.**
   - Sheet names are unique in the whole project, so Day 2's sheets become *sample (2)* and *background (2)*.
   - A column of a file of one spectrum is named after the file, so every list shows *sample (sample!B)* and
     *sample (sample (2)!B)*, with brackets in brackets. *Day 1* and *Day 2* appear nowhere.
   - The same goes for:
     - the Tool window's *Column*, and its choosers (Subtract, Line up, Average);
     - Plot setup's sheet list (*sample (2) · sample.csv*) and *Into* (*Graph 1*, *Graph 2*);
     - Combine graphs;
     - the History's lanes;
     - the legend (*sample*, *sample (2)*);
     - the log (*to its copy of sample and sample*);
     - a copy kept after its graph is deleted (*sample (Graph 1, 2)*).
   - *Expected.*
     - A column is named by where the person put it: *sample (Day 2)*, or *Day 2 › sample*, only where two would otherwise
       look alike.
     - Sheet names are unique within a workbook, as in Excel, not within the project.
   - *Cause.* `specName` tells two columns apart by `colRef`, which is the sheet and the letter. Sheet names are the
     project's (BOOK_SPEC, a known gap), and `impUniq` adds "(2)".
10. **The workbook window's title names its first sheet, whatever it shows.**
    - *Steps.* In the Explorer, click *background (2)*.
    - *What happens.* The Day 2 window shows background (2)'s columns with its tab selected, but the title still says
      *Day 2 · sample (2)*. The same happens in Day 1.
    - *Expected.* The title names the sheet shown.

## Doing the same work again in the second folder

11. **A graph's processed curve looks like the column itself, and its processing cannot be reused.**
    - *Steps.* Duplicate Graph 1; its copy is duplicated with its steps. Move the duplicate to *Day 2*. Open Plot › *What
      this graph plots…*.
    - *What happens.*
      - The curve reads *sample against sample!A Wavelength*. Nothing says it is the graph's own processed copy with Day
        1's background subtracted.
      - Ticking Day 2's sample and pressing *Replace* makes a curve with no steps. The processing is gone, and the
        duplicate's own copy goes with it.
      - There is no way to give another column the processing a graph's curve has, so the second folder's work is done
        again by hand.
    - *Expected.*
      - The curve is shown as processed, for example *sample, background subtracted*.
      - *Replace* keeps the graph's steps on the new column, with each step that reads another column pointed at the same
        folder's column of that name (Day 2's background), or the person is asked.
      - A command such as *Do the same to…* gives a graph's processing to another column or sheet.
12. **Making the second folder's graph minimises the first's.**
    - *Steps.* Plot in Day 1, then in Day 2.
    - *What happens.* Graph 1 is minimised and left in the taskbar alone, so comparing the two days means restoring it.
      This is the rule of `splitInto`: the old graph gives its place and is minimised.
    - *Note.* DESKTOP_SPEC's tabs and splits (D.5) replace this: the new graph opens as a tab, and the two are put side by
      side by a drag.

## Leftovers that get in the way

13. **The blank project's workbook stays, and its placeholder shows everywhere.**
    - *Steps.* Import into folders, as above.
    - *What happens.* The new project's own *Book 1 › Sheet 1* stays at the top, empty. Its empty Y column appears:
      - first in the Tool window's *Column* list;
      - in *Average*'s list;
      - in *Every column*'s count (7);
      - as a lane of its own in the History (*column Sheet 1!B · Original · 0 points*).

      It is also what Subtract silently reads (5).
    - *Expected.* An import into a folder takes over the blank project's own workbook, or that workbook goes. A placeholder
      is never offered as a column.
14. **A folder's right-click menu cannot make a folder inside it.** It has *New workbook here*, *New sheet here* and
    *Import files here…*, but no *New folder*. A subfolder is made only by selecting the folder and pressing the
    Explorer's *New folder* button. The project's row has *New folder…*.

## How they relate

- **One cause behind four.** Three of the results above (1, 3 and 5) and the noise in 13 come from one habit: a list of "the
  other columns" taken from the whole project (`yCols()`). That list includes placeholders, other folders' columns, a
  column's own source and the graphs' own copies.
- **The fix for those, as a class.** One door, *the columns a step may read from here*:
  - the same folder first;
  - never the column's own source or copies;
  - never a placeholder;
  - never another graph's own copy unless asked.

  The defaults (`openTool`), the choosers (`paramControl`), *Every column* (`applyStepToAll`) and *This graph's curves*
  would all use it.
- **Names.** 9 and 10 are a naming rule: where a thing is, in the person's words.
- **Reuse.** 11 is a missing command: the same processing for another column.
- **The rest.** 2, 6, 7 and 8 are local mistakes.
