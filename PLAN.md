# The plan at a glance

The plan is spread over `ux/spec/` and CLAUDE.md's Roadmap, and both are long. This page is the short way in.

- **Overview:** this page. Where each plan stands, what waits for your decision, and every change to the plan, newest first,
  one line each.
- **Detail:** each change has two links. *Read* opens the part of the plan as it reads now. *Diff* opens the commit at that
  file: on GitHub, the page icon above a Markdown file in a commit (*Display the rich diff*) shows the text with what was
  added in green and what went in red.

## Where the plan stands

- **Now: images as Fiji works them** ([FIJI_SPEC](ux/spec/FIJI_SPEC.md)), the user's request of 17.12: Fiji's menus and
  tools on the image window, then what Fiji has and Kurve lacks. F.2, Process › FFT, done 17.12; F.1, Fiji's menus and tools,
  and F.3, Process › Binary, done 19.12; F.4, the rest of Process, the Image Calculator, Image › Transform, Canvas Size and Duplicate, done 22.12; F.5, stacks (the slider, Images to Stack, Z Project, Plot Z-axis Profile, Make Montage, Reslice), done 22.12; F.6, tools and selections (Freehand, bent lines, Angle, the Wand; Edit › Selection's commands, Shift and Alt), done 23.12; F.7, the rest of Analyze, with words on the image, done 24.12. Left: F.8, Fiji's plugins, when you say which. A scan's axes and colour bar shown at once (fixed 17.12).
- **Testing a confocal objective** ([OBJECTIVE_SPEC](ux/spec/OBJECTIVE_SPEC.md)), your request of 17.12. One emitter at a time done 23.12: a shape where you click, the counts along lines through it, their widths beside theory, copied out for further work. Every emitter in one table, with their averages, done 24.12. Two objectives compared, the averaged spot, asymmetry along the axis, projections and encircled energy, done 25.12. Now, in the order you gave: maps across the field, brightness against power.
- **Kurve on the desktop** ([DESKTOP_SPEC](ux/spec/DESKTOP_SPEC.md)). D.11 and D.12 done (10.12). Next: D.1, the
  project is a file. Its seven decisions taken (12.12): the program only (the page in claude.ai kept as it is), an update
  check, the Explorer's place a preference. D.13, the loop, designed; it is built as the Origin plan's wave 8, after files
  are read as instruments write them ([FILES_SPEC](ux/spec/FILES_SPEC.md), F.1 to F.4). Signing comes last.
- **Closing the gap with Origin** ([PARITY_SPEC](ux/spec/PARITY_SPEC.md)). Waves 0 to 7 done (wave 7 on 03.12). To come:
  [8 automation](ux/spec/PARITY_SPEC.md#wave-8-automation) (with D.13), [9 more files](ux/spec/FILES_SPEC.md) (its first part before D.13),
  [10 the first start](ux/spec/PARITY_SPEC.md#wave-10-the-first-start), [11 review as in Word](ux/spec/PARITY_SPEC.md#wave-11-last-review-as-in-word).
- **Bugs noted** ([FOLDER_BUGS](ux/spec/FOLDER_BUGS.md)): fixed but 12, which waits for D.5 (tabs and splits).
- **How Kurve is built** ([QUALITY_SPEC](ux/spec/QUALITY_SPEC.md#3-the-new-way-of-working)): since 27.11 every change starts
  from a person's task tested through the interface.
- **Done:** the design system ([DS_SPEC](ux/spec/DS_SPEC.md)), the curve fit ([FIT_SPEC](ux/spec/FIT_SPEC.md),
  [FIT2_SPEC](ux/spec/FIT2_SPEC.md)), Plot setup ([PLOT_SPEC](ux/spec/PLOT_SPEC.md)), foundations, statistics, the
  worksheet, signal processing, many variables, plots ([FOUNDATION](ux/spec/FOUNDATION_SPEC.md),
  [STATS](ux/spec/STATS_SPEC.md), [SHEET](ux/spec/SHEET_SPEC.md), [SIGNAL](ux/spec/SIGNAL_SPEC.md),
  [MULTI](ux/spec/MULTI_SPEC.md), [PLOT2](ux/spec/PLOT2_SPEC.md), [D3](ux/spec/D3_SPEC.md)), qudi and ImageJ
  ([QUDI_SPEC](ux/spec/QUDI_SPEC.md), [IMAGE_SPEC](ux/spec/IMAGE_SPEC.md)), the stabilisation
  ([BOOK](ux/spec/BOOK_SPEC.md), [IMPORT](ux/spec/IMPORT_SPEC.md), [SUBJECT](ux/spec/SUBJECT_SPEC.md)).

## Waiting for your decision

- **Images as Fiji works them** ([Read](ux/spec/FIJI_SPEC.md#3-decisions)): seven decisions, proposed; F.1 and F.2 built on
  them meanwhile. Above all: which of Fiji's plugins matter (decision 6), and whether a book's sheets are a stack's slices
  (decision 5).
- **Files as instruments write them** ([Read](ux/spec/FILES_SPEC.md#2-decisions-proposed-1212)): the seven decisions and
  five slices, proposed; and your instruments' files for the corpus, kept out of GitHub
  ([Read](ux/spec/FILES_SPEC.md#4-what-is-asked-of-the-user)).

## Changes, newest first

### 25.12

- **Projections and encircled energy.** One emitter of the objective test can now be read by all its light, not only by lines through it: the sums down each column and along each row of the shape, fitted, and the share of the light within each radius, with the radii that hold 50 % and 80 % beside the theory's and circled on the image. The averaged spot and *Compare* have those radii too. A fault put right on the way: in noisy scans the averaged spot's feet came out slightly too low. [Read](ux/spec/OBJECTIVE_SPEC.md#12-done) · [Read (the reasons)](DESIGN.md#2026-12-25-projections-and-encircled-energy-objective_spec-o2b) · Diff (this commit)

- **Asymmetry along the axis.** On a depth scan the objective test says how much further each spot reaches on one side of its top than on the other, the mark of spherical aberration (a correction collar set wrong, a depth in diamond): a row under the widths in *One emitter*, *Every emitter* and *Compare*, and read off the averaged spot with no pattern fitted. Two faults put right on the way: an aberrated spot's own lobe was taken for a second emitter, and both left out; and a second emitter could be added where there were no cells. [Read](ux/spec/OBJECTIVE_SPEC.md#11-done) · [Read (the reasons)](DESIGN.md#2026-12-25-asymmetry-along-the-axis-objective_spec-o5) · [Diff](https://github.com/osama-sab/Kurve/commit/a3edba2ca007b8704da8afcfaaa713bdf459a063#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)

- **The averaged spot.** In the objective test's *Every emitter*, the emitters counted laid on their centres and averaged: the spot itself, finer than the scan's cells, with no pattern fitted, so tails or a lopsided side show. Its profile along each axis and its widths at a half and at a tenth beside the theory's; in *Compare*, both scans' over each other. Copied out to a sheet, a graph and a matrix. [Read](ux/spec/OBJECTIVE_SPEC.md#10-done) · [Read (the reasons)](DESIGN.md#2026-12-25-the-averaged-spot-objective_spec-o4) · [Diff](https://github.com/osama-sab/Kurve/commit/3027142fa351e0e05becee723ef8b22616af71c4#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)
- **Two objectives compared.** The objective test has a third part, *Compare*: this scan beside another, usually the other objective's. The widths and heights of both, each beside its own objective's theory, and the difference with its 95 % interval; when both scans show the same place, the same emitters recognised and compared one by one, and a check that the µm of the two scans agree. Copied out to a sheet and a graph. [Read](ux/spec/OBJECTIVE_SPEC.md#9-done) · [Read (the reasons)](DESIGN.md#2026-12-25-two-objectives-compared-objective_spec-o7) · [Diff](https://github.com/osama-sab/Kurve/commit/ddf82db077793f91ff84ef47d47dc8e87639f05f#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)

### 24.12

- **Every emitter of a scan in one table.** The objective test has a second half, *Every emitter*: each found and fitted over all its cells, ringed and numbered on the image, its FWHM along x and y (or x and z) with its error, the averages of those ticked beside the theory, all of it copied out to a sheet and a graph. A fault put right on the way: the test's fit to begin with, a Gaussian, read a perfect spot up to a tenth narrower than the theory beside it; it is the theory's own pattern now. [Read](ux/spec/OBJECTIVE_SPEC.md#8-done) · [Read (the reasons)](DESIGN.md#2026-12-24-every-emitter-of-a-scan-in-one-table-objective_spec-o4) · [Diff](https://github.com/osama-sab/Kurve/commit/8dfd4799c3e5b128833ab2686e0dbcb177e1be53#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)
- **F.7 done: the rest of Fiji's Analyze menu, with words on the image.** Set measurements (ImageJ's list, limited to the threshold, read from another matrix), Summarize, Distribution, Label, Clear results, Set scale from a line, Calibrate, a rectangle's profile; the Text tool, Straighten, Analyze › Tools (XY coordinates, box counting, a line graph read off a picture, curve fitting, calibration bar, windows in step, grid) and Gels. Each number checked against ImageJ 1.54f's source written again in Python. A fault put right on the way: the image moved under the pointer when a rectangle's numbers appeared. [Read](ux/spec/FIJI_SPEC.md#f7b-done) · [Read (the first half)](ux/spec/FIJI_SPEC.md#f7a-done) · [Read (the reasons)](DESIGN.md#2026-12-24-fijis-analyze-menu-whole-and-words-on-the-image-fiji_spec-f7) · [Diff](https://github.com/osama-sab/Kurve/commit/b3bfac279df5f969b4e78c101b3250dc7492e96c#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)

### 23.12

- **Testing an objective: done for one emitter.** Analyze › Image › Objective test…: a circle, square, rectangle, ellipse or polygon by its size in µm, put where you click; the counts along x, y, the shape's own axes or any angle beside the image as it moves; each fitted (Gaussian, Airy, Lorentzian, ridge, edge) beside what theory gives for the objective's numbers, across and along the axis; the lines plotted as a copy that does not follow the scan. On the way, two faults put right: Profile's fitted width had been about 11 % too wide on scans like yours (ImageJ's way of reading a line blurs a spot), and in a narrow window the image jumped down as the pointer entered it. [Read](ux/spec/OBJECTIVE_SPEC.md#7-done) · [Diff](https://github.com/osama-sab/Kurve/commit/b90103dc8c7f4027db5a4211111e0eb781fe93db#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d) · Profile's correction: [Read](ux/spec/QUDI_SPEC.md#q6-corrected) · [Diff](https://github.com/osama-sab/Kurve/commit/4fc7f2441b1f085f2d578abb09fce4569fcc904f#diff-3b82341002b3ebbc2758365fbc4d72c82a7d1f97a8f168983cc80ff61d68e23d)

- **F.6's second half done: Edit › Selection.** Fit circle, ellipse, rectangle and spline, hull, inverse, enlarge, band, specify, rotate, scale, translate, masks and selections of them, lines and areas; Shift adds to a selection and Alt cuts from it, so one can have holes. Kept as ImageJ works them, but for half a pixel it has wrong with points and lines. The Text tool moves to F.7. [Read](ux/spec/FIJI_SPEC.md#f6b-done) · [Diff](https://github.com/osama-sab/Kurve/commit/749fea818c890c18d5f8dacf06f973f86439ad7f#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **F.6's first half done: Fiji's tools.** Freehand, segmented and freehand lines, Angle, the Wand (by a tolerance or the threshold, ImageJ's three modes) and the Magnifying glass on the image, each measured, profiled and kept; Restore selection; every outline, sample and length ImageJ 1.54f's. [Read](ux/spec/FIJI_SPEC.md#f6a-done) · [Diff](https://github.com/osama-sab/Kurve/commit/06f23b364f6adcb8f24abd0456c71b3b53db862d#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **Bug fixed: large projects with 3D graphs ran out of memory.** A surface of more than 40 000 cells is drawn straight into pixels and keeps no polygons (a 2000 × 2000 scan: 1.1 GB to 240 MB, 15 s to 0.7 s), a graph that has not changed is not drawn again, only the open project's values are in memory, and undo is held to 256 MB. [Read](ux/spec/D3_SPEC.md#large-surfaces) · [Read (the reasons)](DESIGN.md#2026-12-23-memory-and-large-3d-graphs) · [Diff](https://github.com/osama-sab/Kurve/commit/d5476921a88dc5dc7ad98b2d13834a42f2387e84#diff-36009c88cdc4d432684e277c23c089d5d7b5c5cf9a54b2a1a503ebce5e14977e)

### 22.12

- **F.5 done: Make Montage, Reslice and Images to Stack's scaling, with ImageJ's resize.** Make montage… (ImageJ's defaults, scale, border, the spare tiles and border as ImageJ fills them or empty, the slices' names over the image), Reslice… (from an edge of a rectangle or the whole matrix, or along a line drawn, flipped, turned, stretched by the slices' spacing; the cuts a stack of their own) and Images to stack…'s Scale (smallest) and Scale (largest); each a result that follows the stack. Every cell ImageJ 1.54f's, checked against a second port in Python; a deliberate slip in Java's operator precedence showed both ports had decided once what ImageJ decides for each slice. Next: F.6, the tools and selections. [Read](ux/spec/FIJI_SPEC.md#f5b-done) · [Diff](https://github.com/osama-sab/Kurve/commit/fa66741514c8188fbae43cecd47867bdc6c4f314#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **F.5, its first half, done: stacks.** A book's matrices of one size are a stack's slices, stepped through by a slider under the image, the keys (> and <, Alt ten) and an animation; their positions their numbers, evenly spaced (ImageJ's voxel depth, in Image › Properties) or a header field each has (qudi's *XY Image at z position*, taken by itself). Image › Stacks where Fiji has it: Add and Delete slice, Next, Previous and Set slice, Images to stack (matrices of one size moved into a new book as they are, or copied; of other sizes copied onto the largest), Stack to images, Z project (ImageJ's six methods, a first and last slice) and Plot Z-axis profile (the selection's mean in each slice, plotted at once), each a result that follows the stack; Brightness/Contrast's *All slices*. Every cell and mean ImageJ 1.54f's, checked against a second port in Python; where a slice is empty ImageJ's sum is NaN, its SD 0 and its median biased, so Kurve leaves those cells empty and says so, or leaves the empty slices out if asked. Found on the way: the toast after plotting from a report read *Plotted … in Graph 1. the profile of …*; it names what was plotted. Next: Make Montage, Reslice and Images to Stack's scaling, with ImageJ's resize. [Read](ux/spec/FIJI_SPEC.md#f5a-done) · [Diff](https://github.com/osama-sab/Kurve/commit/6baff540569b809e1cbcc84de58554f618a2c08f#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **F.4 done: Image › Transform's Rotate, Translate and Bin, Image › Adjust › Canvas Size and Image › Duplicate.** Rotate by any angle (nearest, bilinear, bicubic; the canvas enlarged first or not), Translate by cells or parts of one, Bin by ImageJ's average, median, min, max and sum and Kurve's true median beside, Canvas Size at nine places, each a new matrix that follows its input with ImageJ's command in its report; Duplicate a copy, of the selection if there is one. Every cell, size and position ImageJ 1.54f's, checked against a second port in Python and SciPy's rotate, shift and block means. Duplicate's first name had been refused (Fiji's *name-1*); it is *name_1*. Next: F.5, stacks. [Read](ux/spec/FIJI_SPEC.md#f4b-done) · [Diff](https://github.com/osama-sab/Kurve/commit/0eab74cef597f6129f1d2907fdc9628132c76348#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)

### 21.12

- **F.4, its first half, done: the rest of Process and ImageJ's Image Calculator.** Noise (Add noise and Add specified noise from a seed kept with the result, the same cells as ImageJ's after `random("seed", n)`; Salt and pepper; Despeckle; Remove outliers; Remove NaNs), Shadows' eight directions, Math's Set, AND, OR and XOR, Filters' Convolve (a kernel typed) and Top hat, and the Image Calculator's thirteen operations on two matrices; each a new matrix that follows its input, every cell ImageJ 1.54f's, checked against a second port in Python and SciPy. Next: Image › Transform (Rotate, Translate, Bin), Canvas Size and Duplicate. [Read](ux/spec/FIJI_SPEC.md#f4a-done) · [Diff](https://github.com/osama-sab/Kurve/commit/0b1fab8fb388b968b6b2878eaed14354d065ab64#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)

### 19.12

- **F.3 done: Process › Binary.** Make binary, Convert to mask, Erode, Dilate, Open, Close, Median, Outline, Fill holes, Skeletonize, Distance map, Ultimate points, Watershed, Voronoi and Options (with Do), on a mask, each a new matrix that follows it; every cell ImageJ 1.54f's, checked against a second port in Python and SciPy's own morphology and distance transform. Outline is drawn inside the objects as ImageJ's documentation says (its source, read as written, may draw it outside with a black background: not checked by running ImageJ). [Read](ux/spec/FIJI_SPEC.md#f3-done) · [Diff](https://github.com/osama-sab/Kurve/commit/417a88826cfdfc095aef67727bcf89f1fc17e4f4#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **Decided: lines through the shape come first** in the objective test: a line through the shape's centre (horizontal, vertical, along its axes or at any angle), a band of a width, its counts against the distance beside the image, fitted. Projections, the radial profile and encircled energy wait. Still built after FIJI_SPEC. [Read](ux/spec/OBJECTIVE_SPEC.md#5-answers) · [Diff](https://github.com/osama-sab/Kurve/commit/74165fa4f6626290052f72cd01e179569c265fdf#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)
- **F.1 done: Fiji's menus on the image window.** The matrix window's bar is File, Edit, Image, Process and Analyze, each in Fiji's order and under Fiji's names (Image › Adjust › Brightness/Contrast…, Process › FFT, Analyze › Measure), what Kurve adds under a heading *Kurve*; the tools in Fiji's order; the magnification in the title; Fiji's keys with Shift (Shift+C, T, X, P, A); one row at 1440 and 1024 px. The old buttons' commands are in Data › Matrix too. [Read](ux/spec/FIJI_SPEC.md#f1-done) · [Diff](https://github.com/osama-sab/Kurve/commit/3157198cd1c9957430e102da42c220e43b553c26#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)

### 17.12

- **F.2 done: Process › FFT.** FFT, Inverse FFT with regions drawn on the spectrum kept or taken away, FFT options, the Bandpass filter, FD Math and Swap quadrants on a matrix, from the window's Process menu and Analyze › Image › FFT; every cell ImageJ 1.54f's, the spectrum numbered in cycles per µm, its readout a period. Custom filter not yet. [Read](ux/spec/FIJI_SPEC.md#f2-done) · [Diff](https://github.com/osama-sab/Kurve/commit/b230f7a8f6fbd8ccef79e603e0a81a0aaff63fd7#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)
- **Decided: testing a confocal objective.** The side view is the counts against a line; a shape goes where it is clicked; an extracted plot is a fixed copy; one emitter at a time; a basic setup for the theory, every number changeable; built after FIJI_SPEC's FFT, tools and interface. [Read](ux/spec/OBJECTIVE_SPEC.md#5-answers) · [Diff](https://github.com/osama-sab/Kurve/commit/f6cc5521613af68c41d1a651add38d751934d80c#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)
- **Proposed: testing a confocal objective.** The tool asked for (a shape typed by its size, centred on an emitter, its line profiles, projections, radial profile and encircled energy beside the image, each fitted and taken into Kurve) and what is recommended for an objective test: lateral and axial resolution against theory, the PSF's shape, the field, brightness against laser power, calibration, two objectives compared; advice for the scans; seven questions; seven slices once answered. [Read](ux/spec/OBJECTIVE_SPEC.md) · [Read (recommended)](ux/spec/OBJECTIVE_SPEC.md#4-recommended) · [Diff](https://github.com/osama-sab/Kurve/commit/b929840f2efd5a204046f413718e456802ac18d2#diff-2b6ee171f6655f6ed6917ead181a8347f75cc6345839fcd05619179c5ae29a2d)
- **Proposed: images as Fiji works them.** Fiji's menus (Edit, Image, Process, Analyze) and tools on the image window, in Fiji's order and under its names; Fiji's menus compared with Kurve's item by item; eight slices, F.1 the menus and F.2 Process › FFT first. **Bug fixed:** a qudi scan's axes and colour bar were off until asked for; a scan now opens with them. [Read](ux/spec/FIJI_SPEC.md) · [Read (what is missing)](ux/spec/FIJI_SPEC.md#2-gaps) · [Read (the fix)](CLAUDE.md#roadmap) · [Diff](https://github.com/osama-sab/Kurve/commit/34b6d00c8aa672cfd466b8b904ebcddfd4ef14c5#diff-416b659f1e4a93ecc3c841cdcaa3ca01090479fad884083a23d69ff6a0984ac4)


### 15.12

- **Bug fixed: some .txt files of a run came in with a column of row numbers in place of their X.** Found on files as instruments write them, each cause fixed as a class: a long header of names and values, an index before the wavelength, an X swept there and back, a decimal mark for each column (Andor's comma and point), one instrument's files read alike, no column made up when a file has no X. FILES_SPEC's list of what breaks says so; the decimal mark per column is part of F.3. [Read](ux/spec/FILES_SPEC.md#1-columns) · [Diff](https://github.com/osama-sab/Kurve/commit/7f5d9c7f5fd48cfd0e5f86c6dec2428abe70d39e#diff-11c8fadcefcc954451296d7d4b6a3b5aea2e7f57d75f4dd0dbc8938ba610e112)

### 12.12

- **Decided:** the page in claude.ai stays as it is, the work done with the program from now on; D.13's labels take header fields through a list of fields named once, with labels as parts, under eight rules that keep it from causing bugs. **Proposed:** files read as instruments write them (FILES_SPEC, the Origin plan's wave 9 begun), from ten files measured: a header after the data lost, names with ° or µ dropped, a key and value split by a tab taken for the columns' names, Windows-1252 and UTF-16 misread. [Read (files)](ux/spec/FILES_SPEC.md) · [Read (fields)](ux/spec/DESKTOP_SPEC.md#d13-build) · [Read (claude.ai)](ux/spec/DESKTOP_SPEC.md#3-decisions) · [Diff](https://github.com/osama-sab/Kurve/commit/a439f84334035eb0219412ed28dbe543d89ec8c7#diff-11c8fadcefcc954451296d7d4b6a3b5aea2e7f57d75f4dd0dbc8938ba610e112)
- **Decided:** D.13's recipe is called *Loop* (File › Save as a loop…, `NV.kurveloop`). **Written:** four other ways for labels to take a file's header fields, beside `[[field]]` text; a list of fields named once, with labels as parts, recommended. [Read (name)](ux/spec/DESKTOP_SPEC.md#d13) · [Read (fields)](ux/spec/DESKTOP_SPEC.md#d13-build) · [Diff](https://github.com/osama-sab/Kurve/commit/ca0a3a6bc3a893ea111486993e0a8fa62b85de55#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **D.13 decided further:** figures per group, all in one, or both, as the person chooses; settings fixed or asked when it runs, with a preview (Nr1 to Nr3 at one range, then Nr4 and Nr5 at another); a run file beside the figures that rebuilds the project from the raw files. **Proposed:** fields in labels kept as data, not `[[field]]` in the text, and three new names. [Read (asked)](ux/spec/DESKTOP_SPEC.md#d13-ask) · [Read (run file)](ux/spec/DESKTOP_SPEC.md#d13-keep) · [Read (fields)](ux/spec/DESKTOP_SPEC.md#d13-build) · [Diff](https://github.com/osama-sab/Kurve/commit/c704ec1d2ec0a9460824c9c745702851cba69cb2#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **Decided:** an update check and nothing else on the network; the program only (a portable build for computers where nothing may be installed); the Project Explorer beside the documents or over them, as Preferences say. **D.13:** no fitting yet; files paired by patterns each person writes (`Nr*` and `Nr*_BG`); a run keeps no project unless asked, its PNGs saying how they were made. [Read (decisions)](ux/spec/DESKTOP_SPEC.md#3-decisions) · [Read (pairing)](ux/spec/DESKTOP_SPEC.md#d13-pair) · [Read (no project)](ux/spec/DESKTOP_SPEC.md#d13-keep) · [Diff](https://github.com/osama-sab/Kurve/commit/64ef1711293210e9946b58f715cd5d1ba57448b3#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **Bug fixed: the import's file dialog opened in the browser's cache folder** after an analysis and an export. Imports and project files now each start where that kind of file was last chosen (Chrome and Edge); the desktop program's native dialogs will do the same. [Read](ux/spec/DESKTOP_SPEC.md#d2) · [Diff](https://github.com/osama-sab/Kurve/commit/985cd8270b164c943fc893fae09fa9f15fefbf64#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **D.13 looked into.** It is the Origin plan's wave 8 (automation) with a small window: one recipe format and one runner, not two. How to build it cleanly (a page of its own with a project kept in memory, the export split into making and saving, a public name kept for good for every step and setting, files checked against the recipe, placeholders LaTeX cannot mistake), the bumps ahead, and seven decisions for you. [Read](ux/spec/DESKTOP_SPEC.md#d13-wave8) · [Bumps](ux/spec/DESKTOP_SPEC.md#d13-walls) · [Diff](https://github.com/osama-sab/Kurve/commit/9a7f1f463095306f9337638a2abf7b1ab03c2fe7#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **This page**, and the rule that every change to the plan adds a line here. [Read](#how-this-page-is-kept) · [Diff](https://github.com/osama-sab/Kurve/commit/3bb2a1f5d04d0a000839479b930df9159b0ecec6#diff-1d972b4ac04c89bf54f79f2111064626b16aeb8bb9488f4ca0aed3ab1e728d2c)

### 11.12

- **Signing last**, just before the program is given out (builds until then unsigned, for testing). **Recipes an AI can write**: plain JSON with a schema, mistakes refused in words, data and formulas only. [Read (signing)](ux/spec/DESKTOP_SPEC.md#3-decisions) · [Read (recipes)](ux/spec/DESKTOP_SPEC.md#d13) · [Diff](https://github.com/osama-sab/Kurve/commit/6581676819cf9e7fe317a3e88220ce8485dc3436#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **Installers signed** with a certificate of our own, in place of unsigned. **D.13 proposed**: a recipe from files to figures, checked on the Andor pair (0.7 s a figure, three gaps found). [Read](ux/spec/DESKTOP_SPEC.md#d13) · [Diff](https://github.com/osama-sab/Kurve/commit/0d3fcb6f702f4d96ac3a921eb329a842737740e0#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)

### 10.12

- **D.11 and D.12 done**: Plot › New plot… starts empty; Plot setup's curves are a list the grid decides. [Read](ux/spec/DESKTOP_SPEC.md#d11) · [Diff](https://github.com/osama-sab/Kurve/commit/f36c7253b3c500701d32ad848874dc8c07715ce6#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **The same work in two folders fixed** (FOLDER_BUGS 1 to 11, 13, 14; 12 waits for tabs and splits, D.5). [Read](ux/spec/FOLDER_BUGS.md) · [Diff](https://github.com/osama-sab/Kurve/commit/4ce41d22fef217d56917f75647518c14bb058d4e#diff-7df017b909c44cc8eabe372a04af6e3913cef927eeaef1bfb2bdf99b6fe8eb7e)
- **Fourteen bugs noted** in the same work done in two subfolders. [Read](ux/spec/FOLDER_BUGS.md) · [Diff](https://github.com/osama-sab/Kurve/commit/4bd9e10f0c3f173f24a07742e1fc5aeae84f0b17#diff-7df017b909c44cc8eabe372a04af6e3913cef927eeaef1bfb2bdf99b6fe8eb7e)
- **Decided**: documents as tabs and splits; the project list goes, unsaved work kept in a cache, the next start asks which to open. [Read](ux/spec/DESKTOP_SPEC.md#3-decisions) · [Diff](https://github.com/osama-sab/Kurve/commit/becf77440a34fac0fb10ebc6498652a705c288f0#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **Decided**: Electron, Windows first. **D.12 added** (Plot setup's curves as a list that reads). [Read](ux/spec/DESKTOP_SPEC.md#d12) · [Diff](https://github.com/osama-sab/Kurve/commit/2e240dc4228da93ad982c138f22bdfbd4c755653#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **D.11 added** (a new plot from nothing, not the highlighted column's). [Read](ux/spec/DESKTOP_SPEC.md#d11) · [Diff](https://github.com/osama-sab/Kurve/commit/6ecd2667680a594d90ffdfab12363f57f89b4c9f#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)
- **Proposed**: Kurve as a desktop program, a project a file, and finding your way in a project (D.1 to D.10). [Read](ux/spec/DESKTOP_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/4206ad3f0d8b2f8a79796f1e8d0aabbb95284f8f#diff-a77f5e588d7771d422283fa646384a57e4862de01860fd654ed72245679e4c12)

### 08.12

- **I.8 added and done**: a scan's axes, colour bar and grid; the Reader and X–Y lines on it. [Read](ux/spec/IMAGE_SPEC.md#slices) · [Diff](https://github.com/osama-sab/Kurve/commit/1d8918e21563e68cc7d9f27c298859f27da6c57f#diff-9b6e2d1180b0c338f4af8e5e36e932ce0907f7b85e2b4238a4ad5a5af79f9f16)
- **Fixed**: a graph draws its own curves alone (the same plot repeated across samples and projects). [Read](CLAUDE.md#roadmap) · [Diff](https://github.com/osama-sab/Kurve/commit/cf913c9f3f56c118ce297b8f6d12f0c7deffd47f#diff-6ebdb617a8104a7756d0cf36578ab01103dc9f07e4dc6feb751296b9c402faf7)
- **Fixed**: a step done on a graph is that graph's, and goes with it. [Read](CLAUDE.md#roadmap) · [Diff](https://github.com/osama-sab/Kurve/commit/40e6b9dad064e8990e12f925f87b6f5bf9cc52c5#diff-6ebdb617a8104a7756d0cf36578ab01103dc9f07e4dc6feb751296b9c402faf7)

### 07.12

- **Fixed**: the wheel while a drag is held. **Added**: colour profiles for every curve of a graph. [Read](CLAUDE.md#roadmap) · [Diff](https://github.com/osama-sab/Kurve/commit/6c523f615b029fac50b942b185194bdc295ed51e#diff-6ebdb617a8104a7756d0cf36578ab01103dc9f07e4dc6feb751296b9c402faf7)

### 03.12

- **7.8b done** (points and traces in 3D): the Origin plan's wave 7 is done. [Read](ux/spec/PLOT2_SPEC.md#78-3d-last) · [Diff](https://github.com/osama-sab/Kurve/commit/1761b522fcc1f16cf2539768fc6352eb4087f533#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53)
- **7.8a done** (a matrix's 3D surface); D3_SPEC written. [Read](ux/spec/D3_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/a12b3c66bb144e75078bbd847c00bb427d87a78c#diff-36009c88cdc4d432684e277c23c089d5d7b5c5cf9a54b2a1a503ebce5e14977e)
- **7.7 done** (graph templates). [Read](ux/spec/PLOT2_SPEC.md#77-graph-templates) · [Diff](https://github.com/osama-sab/Kurve/commit/a37a662316ffff4902350d17ce8c84c27c28d3d3#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53)

### 02.12

- **7.6 done** (up to four Y axes; choosing a curve never moves it). [Read](ux/spec/PLOT2_SPEC.md#76-more-axes) · [Diff](https://github.com/osama-sab/Kurve/commit/0c8da949043f5575bc11a65b66101bc3e11d7b24#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53)

### 28.11

- **Stabilisation done** (S.6, the bug bash and its fixes): wave 7 resumes. [Read](ux/spec/QUALITY_SPEC.md#4-stabilisation-in-order) · [Diff](https://github.com/osama-sab/Kurve/commit/ef019103bc94efdf25c1dca201f6667e4406cf96#diff-b993d267f3a4b12b31c7904d4857dc520d3e1351012bf07d32695f4a62ded902)
- **S.5 done**: one subject for every command. [Read](ux/spec/SUBJECT_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/77ad3e312faa99691f2704fe8a0a59943cb0fc8f#diff-8881db5e3c107fcd21bd1cb42e660d5f94203eff0de072f0548b5be6b4353c82)
- **S.4 done**: many files at once, each into a folder, workbook and sheet. [Read](ux/spec/IMPORT_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/fea88ab05facbf406d44f8cfca7bf0014d2d7514#diff-03cdd6cd0a7d0b1667991e25b8aef05af910ab0903224895a039129cde09fa32)
- **S.3 done**: workbooks. [Read](ux/spec/BOOK_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/4c13090585e7b1b2e2d381c5aca9d678cd7a928b#diff-ad73d75309611c53d2bf787eb90ec8a90210f68a8a519c3ab371e3aaba1d8a19)

### 27.11

- **S.2 done**: the document's rules checked after every save; tests that go through the interface. [Read](ux/spec/QUALITY_SPEC.md#4-stabilisation-in-order) · [Diff](https://github.com/osama-sab/Kurve/commit/d320ca462b5e55aa36573a7ebf13a16e02637130#diff-b993d267f3a4b12b31c7904d4857dc520d3e1351012bf07d32695f4a62ded902)
- **A new way of working** (why the tests missed the reports of 27.11); features stop for a stabilisation. [Read](ux/spec/QUALITY_SPEC.md#3-the-new-way-of-working) · [Diff](https://github.com/osama-sab/Kurve/commit/2a95b00eedbe054c659e21b346e01e1b66bac4ef#diff-b993d267f3a4b12b31c7904d4857dc520d3e1351012bf07d32695f4a62ded902)
- **7.2 to 7.5 done**: statistical charts, polar graphs, ternary graphs, vectors and radar charts. [Read](ux/spec/PLOT2_SPEC.md) · [7.2](https://github.com/osama-sab/Kurve/commit/fce1d261e2c3c9c27b95e75a46541dac7e7cfd65#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53) · [7.3](https://github.com/osama-sab/Kurve/commit/69e55037acdf76d91ee4930fe925f000595b5162#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53) · [7.4](https://github.com/osama-sab/Kurve/commit/23e97326861befab503b383b04cd377493d32c25#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53) · [7.5](https://github.com/osama-sab/Kurve/commit/310395a3f97ab78627916212f6f505b6e742a613#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53)

### 26.11

- **Wave 7 planned** (plots, PLOT2_SPEC); 7.1 done (charts of categories). [Read](ux/spec/PLOT2_SPEC.md) · [Diff](https://github.com/osama-sab/Kurve/commit/8c72868a2a0815ea1004c94b86a3641f25519b79#diff-d860d12a04dd020512a2cdad0dca64fd05912680e7562b1d0e2fc46fe8b36b53)

### 25.11

- **I.7 done** (scale bar, channels, histogram). [Read](ux/spec/IMAGE_SPEC.md#slices) · [Diff](https://github.com/osama-sab/Kurve/commit/b09f40c3250a1048c470a56d506529324a074e22#diff-9b6e2d1180b0c338f4af8e5e36e932ce0907f7b85e2b4238a4ad5a5af79f9f16)
- **The reports of 25.11 fixed**: column moves, the worksheet's bar, linked zoom, steps on a graph's curves, spectra lined up, several items at once. [Read](CLAUDE.md#roadmap) · [Diff](https://github.com/osama-sab/Kurve/commit/7ac39cff47fe0a1ef79cb5411b55a56e58533903#diff-6ebdb617a8104a7756d0cf36578ab01103dc9f07e4dc6feb751296b9c402faf7)

### Before 25.11

CLAUDE.md's [Roadmap](CLAUDE.md#roadmap), and each plan's history on GitHub (*History* above the file).

## How this page is kept

- Every commit that changes the plan (a file in `ux/spec/`, a decision, the Roadmap) adds a line at the top of *Changes*,
  under its date: one sentence, the words that matter in bold, *Read* to the section (a slice without a heading has an
  anchor, `<a name="d13">`), *Diff* to the commit at that file. A line's *Diff* is added by the next commit, as a commit
  cannot name itself.
- *Where the plan stands* and *Waiting for your decision* are brought up to date in the same commit.
- Plan commits begin with `Plan:`, so the plan's history alone is `git log --grep '^Plan:'`.
