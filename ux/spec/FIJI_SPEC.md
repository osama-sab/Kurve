# Images as Fiji works them

The user's request of 17.12, after IMAGE_SPEC's eight slices: *"Let's focus on ImageJ, the UI is much different from Fiji
ImageJ and missing lots of analysis capabilities, I cannot find FFT. As for the confocal scans from qudi, I cannot see the x
and y axis as well as the contrast axis in Kurve, this is something we need to fix right now."*

The axes were fixed the same day (a scan opens with its axes and colour bar; CLAUDE.md's roadmap, 17.12). This plan is the
rest: a matrix window that a Fiji user finds their way round, and the commands Fiji has that Kurve lacks, FFT first.

## 1. What it is now <a id="1-now"></a>

A matrix window's bar holds Image and Cells, the zoom (−, the magnification, +, Fit), Axes, the lookup table, Contrast,
Threshold, Channels, eight tools, Selections, then Process, Matrix and Plot. At 1440 px it takes two rows, at 1024 px three.
ImageJ's commands are in four places: the bar's Process; Matrix (with its own ImageJ submenu: Measure, Find maxima, Profile,
Histogram, Save as a TIFF; and Analyze particles, Spots, Shift between scans, Lookup table, Threshold, Scale bar…); the bar's
buttons; and the main bar's Analyze › Image. A Fiji user looks for Process › FFT, Image › Adjust › Threshold, Analyze ›
Measure, and finds none of them where they are.

Fiji's own layout: one main window with **File, Edit, Image, Process, Analyze, Plugins, Window, Help** and the tools (Rectangle,
Oval, Polygon, Freehand, Straight line, Angle, Point, Wand, Text, Magnifying glass, Hand, Colour picker); each image a window
with a line under its title (*8.13x8.13 µm (64x64); 32-bit; 16K*) and the magnification in its title; the status bar the
pixel under the pointer (*x=…, y=…, value=…*).

## 2. Fiji's menus beside Kurve's <a id="2-gaps"></a>

ImageJ 1.54f's menus as `Menus.java` and `IJ_Props.txt` build them (Fiji adds its plugins to these). ✓ Kurve has it, as
ImageJ works it; ≈ Kurve has it another way; — missing.

**Edit › Selection**: Select All, Select None ✓ (Ctrl+A, Esc); Restore Selection —; Fit Spline, Fit Circle, Fit Ellipse, Fit
Rectangle, Interpolate, Convex Hull, Make Inverse, Create Selection, Create Mask —; Properties, Scale, Rotate, Translate,
Enlarge, Make Band, Specify, Straighten, To Bounding Box, Line to Area, Area to Line, Image to Selection —; Add to Manager ✓ (T).
Edit's Invert, Fill, Clear, Draw —.

**Image**: Type (8-bit, 16-bit, 32-bit, RGB…) — (a matrix is 32-bit to ImageJ); Adjust: Brightness/Contrast ✓, Window/Level ≈
(the same sliders), Threshold ✓ (sixteen methods), Size ≈ (Resample), Canvas Size —, Coordinates ≈ (Dimensions); Show Info ≈
(Dimensions' header fields), Properties ≈ (Dimensions); Color: Merge Channels and Make Composite ≈ (Channels), Split Channels ≈
(a book's sheets), Show LUT ≈ (the colour bar), Edit LUT —; **Stacks — entirely** (Z Project, Plot Z-axis Profile, Make
Montage, Reslice, Orthogonal Views, 3D Project, Images to Stack…); Hyperstacks —; Crop ✓, Duplicate —, Rename ✓, Scale ≈
(Resample); Transform: Flip ✓, Rotate 90 ✓, Rotate… —, Translate… —, Bin… —, Image to Results ≈ (To columns), Results to
Image ≈ (From columns); Zoom ✓ (In, Out, Original Scale ≈ Fit, View 100 %, To Selection —); Overlay ≈ (results drawn, not
edited); Lookup Tables ✓ (ImageJ's thirteen and Kurve's).

**Process**: Smooth, Sharpen, Find Edges ✓; Find Maxima ✓; Enhance Contrast ✓; **Noise —** (Add Noise, Add Specified Noise,
Salt and Pepper, Despeckle, Remove Outliers, Remove NaNs); **Shadows —**; **Binary**: Convert to Mask ✓, Make Binary, Erode,
Dilate, Open, Close, Median, Outline, Fill Holes, Skeletonize, Distance Map, Ultimate Points, Watershed, Voronoi, Options —;
Math ✓ (but AND, OR, XOR, Set —; Macro ≈ Set values); **FFT — entirely** (FFT, Inverse FFT, Redisplay Power Spectrum, FFT
Options, Bandpass Filter, Custom Filter, FD Math, Swap Quadrants, Make Circular Selection); Filters: Gaussian Blur, Median,
Mean, Minimum, Maximum, Unsharp Mask, Variance ✓, **Convolve —, Top Hat —**, the 3D filters — (no stacks), Show Circular
Masks —; Batch —; Image Calculator ≈ (Arithmetic: add, subtract, multiply, divide; not AND, OR, XOR, Min, Max, Average,
Difference, Copy, Transparent-zero); Subtract Background ✓.

**Analyze**: Measure ✓ (every measurement always); Analyze Particles ✓; Summarize —; Distribution —; Label —; Clear Results ≈;
Set Measurements — (all are taken); Set Scale ≈ (Dimensions), Calibrate —; Histogram ✓; Plot Profile ✓ (with a width);
Surface Plot ≈ (Kurve's 3D surface); Gels —; Tools: ROI Manager ✓, Scale Bar ✓, Calibration Bar ✓ (the colour bar),
Grid ≈ (grid lines), Save XY Coordinates —, Fractal Box Count —, Analyze Line Graph —, Curve Fitting ≈ (Kurve's), Synchronize
Windows —.

**Tools**: Rectangle, Oval, Polygon, Straight line, Point and Multi-point, Hand ✓; Freehand, Angle, Wand, Text, Magnifying
glass, Colour picker, segmented and freehand lines, arrows —; Kurve's Reader and X–Y lines beside.

**Fiji's plugins** (Bio-Formats, TrackMate, Coloc 2, Trainable Weka Segmentation, Auto Local Threshold, Directionality,
OrientationJ, Stitching, 3D Viewer, Skeleton analysis…) — none. Which matter, and in what order: decision 6.

**Kurve beyond ImageJ**, kept: Spots (2D Gaussians with errors), intensities with their shot noise, a profile's width fitted,
the shift between scans, Find maxima's numbers, every result following its matrix.

### Where it stands, counted (2.1.2027) <a id="2-count"></a>

The list above is as it was on 17.12. Counted again against ImageJ 1.54f's own menu files (`IJ_Props.txt`, `Menus.java`), a command Kurve has another way counted as there
(Scale is *Size…*, Split Channels a book's sheets): **214 of the 255 commands** under Edit › Selection, Image, Process and Analyze. (On 1.1., before F.11 to F.14, it was 191, its Image row one too low.)

| Menu | There | Missing |
|---|---|---|
| Edit › Selection | 24 of 25 | Image to Selection |
| Image | 84 of 116 | Type (9), Hyperstacks (5); of Stacks 3D Project, and of its Tools Insert, Magic Montage, Montage to Stack, Plot XY Profile, Remove Slice Labels; of Color Arrange Channels, Stack to RGB, Edit LUT, the picker; Color Balance, Color Threshold; of Overlay Add Image, List, Labels, Measure, Options; Apply LUT |
| Process | 79 of 86 | of Batch Convert and Virtual Stack; Show Circular Masks; of FFT Redisplay and Make Circular Selection; Shadows Demo, Repeat Command |
| Analyze | 27 of 28 | Re-plot Lanes (Plot lanes does it again) |

Outside the count: of Edit itself Clear, Clear Outside, Fill and Invert are there, Cut, Paste and Draw are not (the drawing tools put things on an image, not into its values); macros and their recorder; and Fiji's plugins but the four chosen.

**The plan had missed what comes first: opening an image** (done since, F.11). It compared three menus and never File › Open. Kurve saves a TIFF for ImageJ and cannot open one, its own among them (tried: Import says *a binary
instrument file*, From picture… *not a picture this browser can read*). Images come in as qudi's scans, PNG and JPEG, and columns or a block of numbers.

## 3. Decisions proposed <a id="3-decisions"></a>

1. **Fiji's menus on the image window.** The matrix window's bar becomes one row: **Edit, Image, Process, Analyze**, each with
   Fiji's submenus in Fiji's order and under Fiji's names (Image › Adjust › Brightness/Contrast…, Process › FFT › FFT,
   Analyze › Measure), then the tools, then Image and Cells. What Kurve adds goes in the same menus, under a heading *Kurve*
   (Spots…, Shift between scans…, Axes, colour bar and grid). The Matrix, Contrast, Threshold, lookup table and Axes buttons go
   into the menus; the magnification goes into the window's title, as Fiji's (*Confocal xy … (400 %)*). The main bar's
   Analyze › Image stays, for whoever looks there.
2. **Fiji's tools in Fiji's order**: Rectangle, Oval, Polygon, Freehand, Straight line, Angle, Point, Wand, Text, Magnifying
   glass, Hand; then Kurve's Reader and X–Y lines. Fiji's keys where Kurve has none (Ctrl+Shift+A Select None, Ctrl+Shift+E
   Restore Selection, Ctrl+Shift+D Duplicate, Ctrl+Shift+X Crop, Ctrl+Shift+C Brightness/Contrast, Ctrl+Shift+T Threshold,
   Ctrl+M Measure, Ctrl+K Plot Profile, Ctrl+H Histogram); Kurve's single letters kept (M, K, T, H, C).
3. **Every number as ImageJ gives it** (IMAGE_SPEC decision 10, unchanged): each command written out from ImageJ 1.54f's source,
   Java's single-precision arithmetic step by step, checked against a port of it cell by cell.
4. **A result is a new matrix** (IMAGE_SPEC decision 9, unchanged): Fiji changes an image in place and keeps one undo; Kurve
   keeps the original and makes the result a matrix that follows it, named as Fiji names its windows (*FFT of …*, *Inverse FFT
   of …*).
5. **A stack is a book's sheets of one size.** Image › Stacks acts on them (a slider under the image, Z Project, Plot Z-axis
   Profile, Make Montage, Reslice); Channels stays their composite. Whether a book's sheets are slices or channels is set per
   book (Fiji's hyperstacks), slices by default.
6. **Fiji's plugins** (chosen 25.12 for NV confocal scans, the user's word: *Fiji plugins, take example files for qudi scans that
   involve NV centers to compare them*). In this order, each with what it is for on such a scan:
   TrackMate's spot detector (emitters on an uneven glow), TrackMate's linking with StackReg and Correct 3D Drift (the same emitters
   from scan to scan, and the scans laid on each other), Auto Local Threshold (what is bright for its surroundings), Coloc 2 (two
   detectors, or two filters). Left until asked: Directionality and OrientationJ (fibres), Trainable Weka Segmentation, Stitching,
   3D Viewer (Kurve has its own), Bio-Formats (only for formats the user's instruments write); ThunderSTORM and GDSC SMLM fit
   single emitters, which Kurve's Spots and the objective test do already, with errors.
8. **Written from the methods, not from the plugins' code** (proposed 25.12). ImageJ is in the public domain, so F.1 to F.7 follow its
   source step by step. These plugins are GPL-3.0 (TrackMate, Auto Local Threshold, Coloc 2, ThunderSTORM, GDSC SMLM): a program
   that copies their code has to be given out under the GPL. Kurve has no licence chosen yet, so nothing of theirs is copied: each
   is written from its published method, checked against SciPy and by simulation. The numbers are then the method's, not promised to
   be the plugin's to the last digit, and each command says so.
9. **Real scans beside made ones** (proposed 25.12). Every slice is tried on a scan somebody took, not only on simulated ones: files
   with a licence that allows it are kept in `tools/ref/qudi/real/` with their source; the others stay out of GitHub, in
   `tools/ref/private/`.
7. **The frequency domain has its own axes** (beyond ImageJ): an FFT's matrix is numbered in cycles per unit (1/µm), zero at its
   middle, and its readout says the period and the direction (ImageJ's *r = 12.8 p/c (1.63 µm/c), θ = 45°*).

## 4. Slices <a id="4-slices"></a>

**F.1 Fiji's menus and tools on the image window** (done 19.12: [Done](#f1-done)). <a id="f1"></a> Decisions 1 and 2 for what Kurve has: every command it has
moved to Fiji's place and name, one row, the magnification in the title, Fiji's keys. **Checks**: every item of the window's
menus runs (a flow clicks each), the bar is one row at 1440 and 1024 px, the old places' commands are all reachable, the drives
and flows find each command where Fiji has it.

**F.2 Process › FFT** (done 17.12, Custom Filter apart: [Done](#f2-done)). <a id="f2"></a> FFT (the power spectrum as ImageJ shows it: padded with the mean to a power of two,
Fast Hartley Transform, log-scaled to 1–254, quadrants swapped; and FFT Options' raw power spectrum, Hartley transform, real
and imaginary parts), Inverse FFT (from an FFT's matrix, the selections drawn on it kept or taken away, as ImageJ's black and
white fills, symmetrised and smoothed three times), Bandpass Filter (large and small structures, stripes, tolerance; the image
mirrored to a power of two at least 1.5 times its size), Swap Quadrants, FD Math (correlate, convolve, deconvolve two
matrices, inverse or not), Custom Filter (another matrix as the filter). **Checks**: a port of `FHT`, `FFT`, `FFTFilter`,
`FFTMath`, `FFTCustomFilter` in float32 (`tools/ref/ij_fft.py`), every cell exact on images of 64², 128², 50 × 37, 100 × 100,
with empty cells, stripes, masks of each shape; the frequency axes against NumPy's `fftfreq`; a flow that finds Process ›
FFT, makes the spectrum of the NV scan, draws a circle on it, takes the inverse, and filters it.

**F.3 Process › Binary** (done 19.12: [Done](#f3-done)). <a id="f3"></a> Make Binary, Erode, Dilate, Open, Close, Median, Outline, Fill Holes, Skeletonize,
Distance Map, Ultimate Points, Watershed, Voronoi, and Options (iterations, count, black background), from `BinaryProcessor`,
`Binary` and `EDM`, exact.

**F.4 Image › Transform and the rest of Process** (done 22.12: the rest of Process [21.12](#f4a-done), Image › Transform, Canvas Size and Duplicate [22.12](#f4b-done)). <a id="f4"></a> Rotate (bilinear and bicubic, the canvas enlarged or not),
Translate, Bin (average, median, max, min, sum), Canvas Size, Duplicate, Image Calculator's every operation, Noise (with a seed
so it is the same each time: Kurve's own, said), Shadows, Convolve (a kernel typed, normalised), Top Hat, Remove Outliers,
Remove NaNs, Despeckle, Math's Set. Noise's seed turned out to be ImageJ's own (FloatProcessor.noise takes a macro's `random("seed", n)`), so
Kurve's noise is Java's random numbers from that seed, the same cells as ImageJ's; Salt and Pepper's generator is not seeded in ImageJ.

**F.5 Stacks** (done 22.12: the slider, the slices' positions, Images to Stack, Z Project and Plot Z-axis Profile [first half](#f5a-done); ImageJ's resize, Make Montage, Reslice and Images to Stack's scaling [second half](#f5b-done)). <a id="f5"></a> Decision 5: the slider, Z Project (average, max, min, sum, SD, median), Plot Z-axis Profile,
Make Montage, Reslice, Images to Stack.

**F.6 Tools and selections** (done 23.12: the tools, [first half](#f6a-done); Edit › Selection's commands, [second half](#f6b-done); the Text tool goes with F.7's labels). <a id="f6"></a> Freehand, Angle, Wand (legacy and 8-connected, a tolerance), Text, Magnifying
glass, segmented line; Edit › Selection's Fit Circle, Fit Ellipse, Fit Spline, Convex Hull, Make Inverse, Enlarge, Specify,
Rotate, Scale, To Bounding Box, Create Mask, Line to Area.

**F.7 Analyze's rest** (done 24.12: what is measured, the Results' commands, the scale and the calibration, [first half](#f7a-done);
the Text tool, Straighten, Tools and Gels, [second half](#f7b-done)). <a id="f7"></a> Set Measurements (the columns chosen), Summarize,
Distribution, Set Scale, Calibrate, Label, Clear Results, a rectangle's profile; Straighten, the Text tool (F.6 left it: words on the image are
a label, not a selection), Analyze › Tools' nine and Analyze › Gels.

**F.8 Fiji's plugins**, as decisions 6, 8 and 9 say. <a id="f8"></a> A **Plugins** menu on the image window after Analyze, as Fiji's, each
command where Fiji files it.

- **F.8a Spots of a size** (done 25.12: [Done](#f8a-done); Plugins › Tracking, where TrackMate is). <a id="f8a"></a> TrackMate's detector: the scan filtered by the
  Laplacian of a Gaussian tuned to the diameter asked for, a spot where the answer is highest among its neighbours, two within half
  a diameter counted once. It takes no notice of what lies under a spot as long as that is level or a slope. Kurve adds: the answer
  on the scale of the spot's height; the standard error of the height and of the position from the shot noise; a spot kept by how
  many of its errors high it is; the diameter to begin with read from the scan. No width: that is a fit's, and a fit needs a
  background it can describe (tried on the real scan below: the fit's flat background is wrong there, χ²/ν of 5 to 33).
- **F.8b The same spots from scan to scan** (Plugins › Tracking and Registration; worked out 26.12: [below](#f8b-plan); **done 26.12**: [what came of it](#f8b-done)). <a id="f8b"></a> Scans of one
  place: each emitter followed by the shortest moves (TrackMate's linking), the drift from all of them with its error, the scans moved onto the first.
- **F.8c Auto Local Threshold** (Image › Adjust; worked out 27.12: [below](#f8c-plan); **done 27.12**: [what came of it](#f8c-done)). <a id="f8c"></a> A cell against the cells within a radius of it: the published rules of
  Bernsen, Niblack, Sauvola, Phansalkar, and the mean, the median, the mid-grey and Otsu's within the circle; its mask for Analyze
  Particles.
- **F.8d Coloc 2** (Analyze; worked out 31.12: [below](#f8d-plan); **done 31.12**: [what came of it](#f8d-done)). <a id="f8d"></a> Two scans of the same cells (two detectors, two filters): how much of the light they share,
  with what chance gives beside it, and the numbers Coloc 2 prints.

<a id="f9"></a>**F.9 Drawings on images** (your request of 28.12: *I currently want to draw something on the image stack to compare both of them, I
also want to export these images separately with the drawings*). Tried first as a person would, on a stack of two scans: a shape could be kept and,
with *Show all*, seen on both, thin and cyan with a number; no arrow, no colour of its own; and the picture saved had none of it. One picture could
be saved at a time, without the axes seen on the screen, and with a scan in front the toolbar's Export was grey.

- *What Fiji does.* A selection is added to the overlay (Image › Overlay › Add Selection, B), which lies over the image without changing its values and,
  in a stack, over every slice; its arrow is one of the line tools; File › Save As › Image Sequence writes a file a slice.
- **F.9a Drawing.** B, *Draw on image* in the image's right-click and *Draw* in the Selections panel draw what is selected: a rectangle, an oval, a
  polygon, a shape by hand, a line, an angle, points. The line tools get an **Arrow**, which is drawn as soon as it is let go. A drawing is a kept
  selection with a look: colour, line width, a label, and the slices it is on, every one unless told otherwise. So there is one list, the Selections
  panel's: a square beside each name shows its colour, an empty one draws it. A drawing is pressed on its line to take it up, dragged, sized by its
  handles, deleted with Delete. It is kept in X and Y, so it marks the same place in both scans even where they do not start at the same corner.
  Image › Overlay has *Draw on image* (Fiji's Add Selection), *Show drawings* and *Remove drawings*. A text can be on every slice too.
- **F.9b Pictures.** *Save as PNG* is a dialog with the picture before it is saved: this image or every slice, its size, the axes and the colour bar
  (as the screen has them), one contrast for all. Every slice is a file of its own, in a folder where the browser lets a page write into one, else in a
  .zip. A selection not drawn yet is offered, so that nobody saves a picture without it by mistake. File › Save image as has *Image sequence…*, where
  Fiji has it, and the toolbar's Export has both with a scan in front.
- *With the stack.* Stack to images gives each image its drawings; Images to stack brings them along, each on its own slice, one that is the same on
  all of them on every slice. (Both lost the selections kept until now.) A slice deleted takes its own drawings with it.
- *Decided.* An arrow is not measured; every other drawing is, with the selections kept, when Measure is asked for. Slices that show
  their own contrast are saved as shown and the dialog says so: two images each stretched to its own range look equally bright.
- *Not in it.* Fiji's Flatten (Kurve has no colour matrix: the picture saved is it), fills, one picture with the slices side by side.
- *Checked by* the story `tools/flows/drawings.mjs`: two scans stacked, marked, compared, saved, each picture read back pixel by pixel.

**F.9, done 28.12** <a id="f9-done"></a> (its drawing part replaced the same day by [F.10](#f10); its pictures stayed). As planned, in 60 checks. The first pictures saved were wrong although the preview was right: the dialog's ticks were read again after it had closed, and
everything unticked. Preview and files are now made from one reading of the settings, and the story opens every file it saved. *Otherwise than ImageJ*: a drawing is kept
in X and Y, not in pixels; it is taken up by its line and what is moved is kept at once (ImageJ adds the moved one again); the arrow needs no B.
Not done: fills and dashed lines, drawings carried to a graph made by *Plot*, several drawings changed together.

<a id="f10"></a>**F.10 Drawing as in Word, Paint and Photoshop** (your words of 28.12: *I don't like the current implementation of the user-interface for the drawing on image
stacks, photoshop, paint, word and every other software has better implementation for drawing diagrams, fix it*). F.9 had taken Fiji's way: a drawing was a *selection* for
measuring, given a colour afterwards. That is what was wrong with it, not its details:

| in Word, Paint, Photoshop | in F.9 | from now on |
|---|---|---|
| choose a shape, drag, it is there | drag a yellow selection, press B | the same as they do |
| colour, line and fill in one bar over the page | colour and line in the Selections panel at the far side, among the measuring buttons; no fill | one bar |
| what was drawn stays chosen, with handles; a click on it later chooses it again | let go at once; taken up only by pressing exactly on its line with some of the tools | the same as they do |
| goes where the pointer is, is turned by a handle | jumps from cell to cell; cannot be turned | free, turned, and lined up with the others by guides |
| type in a shape | a one-line *Label* field in the panel | type in it |
| several at once: moved, copied, lined up, grouped, brought to the front | one at a time, nothing of the rest | the same as they do |
| one text tool among the shapes | a Text tool of another kind, its look in a dialog | one of the shapes |
| a drawing grows with the picture when one zooms in | lines of a fixed width, texts that grow | everything is part of the picture |

1. **Drawings are things of their own**, no longer selections. The Selections panel goes back to measuring. A selection can still be made a drawing (B, Fiji's *Add Selection*), and a
   drawing a selection (*Make selection*), to measure in it or to plot along a line drawn.
2. **Draw** in the toolbar (or B). While it is on, the toolbar is the drawing's: *Select, Pen, Highlighter, Line, Arrow, Rectangle, Ellipse, Text, Shapes ▾*, then *Outline, Fill, Line, Text*,
   *Arrange, Delete*, which slices, and *Done*. It takes the place of the measuring tools instead of a second row, so there are never two rectangles to choose from and the image does not move.
3. **Shapes**: line, arrow, double arrow, all three bent by their middle handle; rectangle, rounded rectangle, ellipse, triangle, diamond, hexagon, star, cross, block arrow, speech bubble whose tip
   is pulled to what it is about; polygon and open polygon by clicks; pen and highlighter by hand; text.
4. **The pointer and the keys** as in those programs: a click without a drag puts one of a usual size; Shift a square, a circle, a line at 45° or a move straight along; Alt from the middle, and Alt+drag
   a copy; eight handles and one to turn; a box pulled round several; Shift+click one more; arrows a step, Shift ten; Ctrl+C, X, V, D, A, G; Delete; double-click or simply typing writes in a shape; a
   tool pressed twice stays for several. A label at the pointer says how large, how long, how far turned.
5. **The look** is what was used last, for shapes, pen, highlighter and text apart, and is changed for everything chosen at once.
6. **Sizes** are points on a picture whose longer side is 720 of them (a slide's measure), so 20 is a text one can read on any scan, and what is saved looks like what is on the screen, large or small.
   Places stay in X and Y, so a mark is on the same place of two scans that start at different corners.
7. What was drawn or written before becomes such an object when the project is opened. A text of Fiji's kind too: there is one text now.
8. *Not in it*: rubber and brushes (these are shapes, not pixels), pictures put on the image, connectors that follow the shapes they join, the same bar over graphs (their arrows and boxes are tied to the axes; to be looked at if this one is liked).

*Checked by* the story `tools/flows/drawings.mjs`, written anew: a diagram drawn on two scans by the pointer and the keys alone, every picture saved looked at pixel by pixel; the older drawings opened; 1440, 1024 and 390 px.

<a id="f10b"></a>**The stack's player** (your words of 28.12: *I also do not like the placement of the play button on the image stack, if I start it with images of different sizes it springs back and forth and
becomes hard to pause again, make the play button and the scroll back and forth easy to use, especially with keyboard buttons*). Measured in the version before: the strip was written afresh at every slice, with the
slice's name before the button, so the button jumped by 135 px between two scans whose names or values differ in length, and a press that began on it was lost when the slice changed under it. The image jumped too, for two
reasons: the numbers beside it are wider on one scan than on the other, and scans of another shape were each fitted to the window on their own.

1. **Play stands first and never moves**: Play/Pause, back, on, the slider, the number, the name, the speed. The strip is made once and changed in place.
2. **The image never jumps.** All slices share the widest margins any of them needs, one magnification and one middle. A scan of another shape is still shown in its own true shape.
3. **The keys**: Space plays and pauses; ← and → go back and on, past the last to the first, so two images are compared with one key; Alt ten; Home and End; Page up and down; ImageJ's < > , . and \\ as before. While something
   is selected the arrows move that, as they did. Space *held* still moves the image.
4. **The mouse**: the wheel over the player, or with Shift over the image. The slider, the buttons and any step by hand pause it.
5. The speed is on the player (1 to 25 slices a second), instead of in *Animation options* alone.

*Checked by* `tools/flows/player.mjs`.

**F.10 and the player, done 28.12** <a id="f10-done"></a>. As planned. What the stories found that no look had shown: the size said in the window's foot lagged one step behind what was drawn; at 1024 px the bar's buttons lay on
each other, as an older rule for narrow windows was the stronger one; a wheel turned two notches at once went on by one slice; and scans of different shapes still jumped after the first repair, which had only kept the margins. In the player's
story one press of a tenth of a second paused it in 18 of 18 tries, 6 of them at 25 slices a second. Drawings and texts made with F.7 and F.9 open where they were (`tools/flows/fixtures/drawings-f9.kurve`, made with that version).
2 880 settings of drawings of a wrong kind, or with a piece of web page in them, are tried in `tools/safe-test.mjs`.

**What the first real scan showed** (25.12). `20230330-1113-04__confocal_xy_image_1.dat` from the test files of
[qudi-hira-analysis](https://github.com/dineshpinto/qudi-hira-analysis) (Apache-2.0): qudi's classic format, 100 × 100 cells over
10 µm, 10 ms a cell; a structure that glows at 10 to 30 thousand counts a second with brighter places on it, not single emitters on a
dark field. Kurve reads the file as it is. Its emitter table finds one emitter there, 5.9 × 3.2 µm: it reads the spots' size from how far
the highest place stands out over the scan's median, which the glow defeats. ImageJ's Find Maxima gives ten at a prominence of 8000.
The detector of F.8a gives the bright places one sees, (4.86, 4.81), (9.03, 5.26), (6.38, 3.42), (7.41, 5.71), (6.17, 6.21) µm, each to a few
nanometres to some tens. On the simulated scan of QUDI_SPEC it finds 12 of the 13 emitters, the pair 0.30 µm apart as one.

**And a scan of nanopillars that hold NV centres** (25.12), published with
[a paper on a resist for diamond](https://doi.org/10.5281/zenodo.14976451) (CC BY 4.0; not qudi's format): 625 × 625 cells over 50 µm, pillars on a
grid 2.1 to 2.6 µm apart with letters etched beside them. The size read from it is 0.44 µm. Of 195 places of the grid that could be followed 187
have a spot, 63 nm from a smooth grid at the median and 220 nm at most; the other eight pillars are hardly brighter than what lies about them. About ten faint
spots lie off the grid, 280 to 400 counts a second high; a height asked for takes them away: in the piece kept as a test every one of its
72 pillars is found once and nothing else. *Every emitter* works on the piece too, as its field
between the pillars is dark: 84 found, 64 counted, typically 0.39 × 0.36 µm wide. Its χ²/ν is 0.40 at the median, not 1: a rate counted for 50 ms comes in steps of
20 counts a second and these values do not, so the map was averaged or smoothed before it was published, and the errors from shot noise are too large there. The authors' own list of each pillar's brightest count rate was not made from this map (its largest is above
anything in it), so it could not be compared.

**Six qudi scans of NV centres** (26.12), from [a published project on NV magnetometry](https://github.com/LeaCasse/nv-center-magnetometry); it gives no licence, so its files are
read here and not kept. One structure, a few µm wide with glowing edges and one bright spot inside, scanned six times between 10:14 and 11:47 on 27.4.2022 through different fibres and
filters, 15 µm wide at 5 ms a cell. What they showed:

- *Kurve could not read them.* They come from another version of qudi, with another header ([QUDI_SPEC](QUDI_SPEC.md#q1-offset)). Put right the same day.
- The detector finds the spot inside in all six, among the four highest of 4 to 26 spots, on backgrounds of 600 to 49 000 counts a second, one of them with jumps between lines.
- The scans cover the same place and the structure moves through it: the spot's y goes 21.90, 21.85, 21.56, 21.17, 20.00, 20.13 µm in the order they were taken, as a drift would (or somebody moved it; the files do not
  say). That is what F.8b is for, and these are its first real test.
- *Every emitter* is no use there: in the four scans it finished within 80 s it counted no emitter and took them to be 1.6 to 6 µm wide. It should be able to take a spot's size as typed and start from this detector's places
  (to come with F.8b).

*Looked for and not had*: such files with a licence. Zenodo's datasets about NV centres and diamond (119 found by fifteen searches, their zips read by name) hold none in qudi's format.

### F.8b, worked out (26.12) <a id="f8b-plan"></a>

**The task.** Someone scans the same place again and again: overnight, through other filters, at other powers, after an adjustment. They want to know
which spot is which, how far the sample has moved and how fast, what each spot's brightness did, and to lay the scans on each other so that
they can be averaged.

**Tried first on the six real scans** (above). Followed by the shortest moves alone, as TrackMate does, the spots are lost: the sample
moved by 2 µm while the nearest other spot is 1.0 to 1.6 µm away. Matching the pattern of the spots (the objective test's `emitterMatch`) answers for nine of the
fifteen pairs of scans at one diameter and for one at another, and one of the nine is wrong by 11 µm. Laying the whole images on each other answers for all
fifteen, and the answers agree with one another to two cells (0.3 µm), *if* the images are first filtered for the size of the spots, as the detector
filters them; unfiltered, the glow pulls one of the six to a wrong place. So the scans are laid on each other as images first, and the
spots are followed after that.

1. **Two commands, where Fiji files them.** Plugins › Tracking › **Follow spots…** (TrackMate) and Plugins › Registration › **Align scans…** (StackReg,
   Correct 3D Drift), Registration before Tracking as Fiji lists them. Align scans works from the images alone, for scans with no spots in them.
2. **Any scans, not only a stack.** qudi's scans come in one by one, each a book of its own, and may cover different ranges with different cells. The
   dialog lists the scans of the project in the same unit, each with the time it was taken, ticked: the slices of the stack in front, or
   else the scans of the same channel that cover the same place. They are taken in the order of their times, or as listed when a time is missing.
3. **How two scans are laid on each other.** Each filtered by the Laplacian of a Gaussian at the spots' size (F.8a's filter), put on one grid; the
   correlation coefficient over what the two share, for every shift that leaves them a quarter in common (Padfield 2012), so that neither
   the edges nor empty cells pull; the highest one kept if chance would hardly give it, its spread worked out from how far each image
   resembles itself (Bartlett). Every scan against every other, or against the five next to it when there are many; the shifts then
   fitted together, the surest pairs first and a pair that contradicts them left out (Wang et al. 2014). A scan that fits nowhere is said, and left alone.
4. **How spots are followed.** The scans' shifts taken out, two spots are one when that makes the moves shortest in all, and none longer than
   the limit given: the assignment problem of Jaqaman et al. (2008), which TrackMate solves; then pieces of one track joined over scans in which the spot
   was not seen. No splitting or merging: an emitter does not divide.
5. **The drift.** Every spot seen in two scans or more says how far the scans moved. Fitted together: position = the spot's own place + the
   scan's shift, each position weighted by its error, with a scatter of the spots' own added when they disagree by more than their errors (Paule and
   Mandel 1982: a bright spot would otherwise decide alone), and a spot that went its own way left out and said. Each shift with its standard
   error, against the first scan. In Align scans the same from the images: each pair's shift between the cells, and its error by splitting each scan's
   counts in two halves of independent noise, as Scan shift does.
6. **What comes out.** A table of the scans (time, shift in X and Y with errors, spots used), one of the spots (seen in how many scans, place, height,
   how far it moved on its own), one of every position; each spot's height a column of its own against time. On the image the spots are ringed
   in cyan with their numbers, the same number in every scan. The report's buttons: *Plot the drift*, *Plot the heights*, *Open the
   aligned scans*. The aligned scans are a stack on the first one's cells, empty where a scan did not reach, its slices placed by their times, so
   Z project and Plot Z-axis profile take it as it is; between the cells bilinear, bicubic, or moved by whole cells only.
7. **Every emitter with a size typed** (the objective test): the field *Spots about* in its *Fit and search*, empty for the size read from
   the scan; typed, it starts from the places the detector finds at that size. For scans that glow, where its own search fails.
8. **Not in this slice**: a turn or a stretch between scans (StackReg's rigid body and affine), splitting and merging, TrackMate's other
   linkers (Kalman, overlap), drift within one scan.

**Checks**: the links against SciPy's `linear_sum_assignment`, the drift against NumPy's least squares, the correlation against its definition
worked out shift by shift, on made scans and at random; by simulation, the drift's error against its spread, the share of wrong links, a spot
that goes out and comes back, one that wanders off, scans of different ranges, scans of different places refused; the six real scans, here only; a
story on qudi files made for it, at three widths.

### F.8c, worked out (27.12) <a id="f8c-plan"></a>

*What it is for.* One level for a whole scan (Image › Adjust › Threshold) fails when the scan glows unevenly: set for the dark side it takes in the glow, set for the glow it
loses the dim emitters. A local threshold gives each cell a level of its own, from the cells about it.

*What the plugin does, and what is wrong with it for a scan.* Its nine rules work on an 8-bit picture and ask only "brighter than what is usual here?" On a dark
background with shot noise half of all cells are. Tried before planning, on simulated fields (18 emitters of 30 to 300 counts at least 1.6 FWHM apart, on a glow of 5 to 120
counts a cell; 12 fields each; areas of four cells or more):

| | emitters found alone | false areas a scan |
|---|---|---|
| one level, Otsu's or Default | 46 % | 2 |
| Mean, as published | 71 % | 42 |
| Niblack, as published | 94 % | 83 |
| Mean, and brighter by 3 times the shot noise | 95 % | 0.2 |
| Niblack, the same | 94 % | 0.3 |

*What it will be.*

1. **Image › Adjust › Local threshold…**, where Fiji has Auto Local Threshold; also a button in the Threshold panel, where one is when one level does not do.
2. **Eight rules**: Mean, Median, Mid-grey, Niblack, Bernsen, Sauvola, Phansalkar, Otsu, as published, on the values themselves and not on 256 greys. The plugin's ninth, Contrast (nearer to
   the greatest or the least value about it), is Mid-grey with nothing added. Sauvola's and Phansalkar's were made for dark print on a light page, so for bright
   objects the scan is turned over first.
3. **Brighter by**: how far past its level a cell must be, in times the shot noise at that level (Kurve knows the pixel time) or in the scan's unit (the plugin's parameter C). 3 times to begin
   with; 0 is the rule as published.
4. **The radius** in µm, one and a half times the size of the scan's spots to begin with (best in the simulation from 1 to 2), 15 cells where no size can be read.
   The cells whose centres lie within it; past the scan's edge nothing is made up; empty cells are left out.
5. **The rules side by side**: eight small pictures of the scan with what each marks in red, to choose from (Fiji's *Try all*); the one chosen is in red on the image itself while
   the dialog is open.
6. **The result is a mask that follows the scan** (decision 4), for Process › Binary (Watershed parts spots that touch) and Analyze particles, which then takes its **values from**
   the scan, not from the mask (ImageJ's *Redirect to*, now in the dialog).

*How it is checked.* Every rule against NumPy and SciPy written from the definitions with the same circle (min, max, median and mean by `scipy.ndimage` with that footprint; Otsu by
brute force), and at random; the simulation above kept as a test; a story on the NV scan and on the real scan that glows.

### F.8d, worked out (31.12) <a id="f8d-plan"></a>

*What it is for.* Two pictures of the same cells: two detectors behind one objective, or one place through two filters (NV⁻ and NV⁰, or the NV light and something else). How much of the light in the one
lies where the other is bright too, and is that more than two unrelated scans would give? One emitter followed from scan to scan is *Follow spots…*, which is there.

*What the plugin does, and what is wrong with it for a scan.* It correlates the two pictures as they are, takes its levels from a line through their scatter (Costes, 2004), and asks whether shuffled blocks of
the one picture would do as well. Tried before planning on simulated pairs (100 × 100 cells, 15 to 40 emitters of 30 to 300 counts, a dark field of 10 counts or glows of 5 to 60; 60 to 400 pairs each):

| | nothing shared, dark field | nothing shared, a glow in each | nothing shared, one glow in both |
|---|---|---|---|
| Costes' test calls it more than chance (5 % would be right) | 9 % | 45 % | 100 % |
| the light it says is shared, by Costes' levels (2 % is right) | 8 % | 56 % | 88 % |
| the test proposed here | 4 % | 4 % | 5 % |
| the light shared, as proposed here | 3 % | 3 % | 3 % |

And where the two show the same emitters exactly, the shot noise brings r down to 0.95, a glow in each to 0.54. The literature found the first row too: shuffled blocks are less smooth than a picture is
(Dunn, Kamocka and McDonald, 2011; Lavancier and others, 2020), and moving one picture against the other avoids it.

*What it will be.*

1. **Analyze › Colocalization…** in the scan's menus, one command where Fiji has a submenu. Two scans, A and B, of the same cells: B is the other channel of the book to begin with. Scans of one place taken one
   after the other go through *Align scans…* first, and the refusal says so.
2. **Three numbers first**: the correlation r, the share of A's light where B is bright, the share of B's light where A is bright (Manders' M1 and M2). Each with its standard error, and with what it is **by
   chance**: the same number with B moved by every shift there is (past two spots' size, round the edges), their mean and spread, and how many of them reach it.
3. **The glow and the noise taken out of r.** Each scan less the mean about each cell (a circle one and a half spots in radius), and the shot noise, which Kurve knows from the counts, taken out of the two
   variances. On the simulated pairs it is the r of the light itself to 0.003 to 0.007.
4. **What is bright**, three ways: *above its surroundings* by 3 times the noise, the same as Local threshold's first rule, to begin with; *Costes' line*, as Coloc 2; *levels typed*, filled in from the
   thresholds set on the images.
5. **The standard errors** by leaving out one piece of the sample at a time (6 × 6 pieces, as Align scans): what another piece of the sample would give. In the simulation they are the spread from sample to
   sample to a tenth.
6. **How far off B lies**: the shift at which r is highest, and r there. Two filters are rarely focused on quite the same place, and a shift of one spot takes r to nothing.
7. **The numbers Coloc 2 prints**, together under its name: Pearson's r (all cells, above and below the levels), Costes' levels and line, Manders' tM1 and tM2, Spearman's ρ, Kendall's τ, Li's ICQ, Costes' P.
   Written from the papers and not from the plugin's code (decision 8); the plugin was not run beside it.
8. **Seen while it is set**: the dialog beside the image, what is bright in A and in B outlined on it in two colours, a small graph of A against B in the same colours, and the three numbers. The result has the
   outlines on both scans, *Plot A against B* and *Plot r by shift* (van Steensel's curve: a peak at 0, or beside it).
9. **A region**: the whole scan, or what is selected on the image.

*What it will not say.* Light of one kind that leaks through the other's filter is shared light to every such number; only a sample with one kind alone shows how much. No words about whether something
"colocalizes": the numbers and what chance gives.

*How it is checked.* Every number against NumPy and SciPy written from the definitions, and at random; the simulation above kept as a test (the test's rate on unrelated scans, r of the light itself, the errors
against the spread); a story on two channels made as qudi writes them, and on scans with a glow.

### F.11, worked out and done (2.1.2027) <a id="f11-plan"></a>

**Done on 2.1.2027.** 80 files written by tifffile and Pillow in every way listed here are read value for value, 6 refused by name, 15 real microscope and test files likewise; 3 400 damaged ones open or are refused in words. A stack of 120 images of 512 × 512 opens in a second, costs about 300 MB of memory, steps in 11 ms and comes back equal from a project file. `tools/flows/images.mjs` the story.

**What a person does.** Chooses or drops a TIFF, or a folder of them, or a PNG from a camera, in the same place as every file (Import…, a drop, the start page). An image window opens, its axes in the file's own unit; a stack plays.

**What is read** (`tiffOpen`, `tiffSeries`, pure; written from the TIFF 6.0 and BigTIFF descriptions and ImageJ's `TiffDecoder`, which is in the public domain): both byte orders and BigTIFF; strips and tiles; whole numbers of 1 to 16 bits and of
32 and 64, signed or not, and decimals of 16, 32 and 64 bits; uncompressed, LZW, Deflate and PackBits, with both predictors; samples of a pixel together or apart; a palette's images as the numbers they hold. JPEG, JPEG 2000, Zstandard and
the like inside a TIFF are refused by name, with what to do (save it uncompressed). Small copies of an image that a file carries beside it are left out. PNG is read by Kurve itself, as a browser cuts one of 16 bits down to 8; JPEG, BMP, GIF and
WebP are the browser's.

**Which cell is where.** The pixel size and unit: ImageJ's own line in the file, an OME description, or the file's resolution when it is a size (pixels per cm; per inch only above 1200, below it is a print size and nobody's pixel). X and Y are the
pixels' middles, as ImageJ counts, its origin kept; Y grows upwards, as everywhere in Kurve, so the picture stands as in ImageJ and its numbers run the other way (said in Help). Without a size, X and Y are pixels, and the message says so. A file Kurve
saved for ImageJ comes back with the same numbers in the same places.

**How many.** One image: a matrix. Several of one size: a stack, its slices a step apart by the file's spacing, or by its time between images; all with one display range, so that it can be played. Channels: one book with a sheet each and ImageJ's colours over each other; channels
*and* slices: a stack for each channel. Colour: red, green and blue, each to measure, shown together. **Files numbered one after the other** (*img_001.tif*, *img_002.tif*…), three or more of one size chosen together, are one stack, as Fiji's Image Sequence; the message offers
*Keep them apart*.

**Size.** A matrix held 4 million cells, and a camera's 2048 × 2048 image has 4.2: it is 16.8 million now (4096 × 4096). One opening takes up to 32 million values (122 images of 512 × 512), as a project has to be able to be saved as a file with them; a larger stack asks which slices, and
whether to average cells two by two or four by four, and says what comes of it.

**Checked** against files written by tifffile and Pillow in every one of these ways (`tools/ref/tiff_fixtures.py`), each value; against a real one from elsewhere where a licence allows it; and by Kurve's own: saved, opened, equal.

**Found on the way:** a stack's 120 tabs under the image said nothing (one tab now, past eight slices, the player steps through the rest); a project file holds its values as one text of at most 512 million characters, which three such stacks would have passed: above 8 million values whole numbers and single-precision ones are now written as what they are (2 or 4 bytes, nothing rounded), and past the limit the message says so; three sections of `tools/img-test.mjs` had never been run by the suite, as they were missing from a list written by hand.

**A stack saved:** *File › Save image as › TIFF* writes every slice (or the channels shown together) into one file, with its spacing, range and names; tifffile and Pillow read each value back.

**Not in this slice:** a maker's own format, a pyramid's levels to choose from, several files that one OME description spans.

### F.12, worked out and done (2.1.2027) <a id="f12-plan"></a>

**What a person does with a stack**, and could not in Kurve: look at it from the side, measure the same place in every slice, know its numbers as a whole, filter it in depth, and cut it or put two together.

| Fiji | Here |
|---|---|
| **Orthogonal Views** | The X–Y lines already cross where one looks. With a stack their panel shows the two cuts through that point as pictures, *x–z* and *y–z*, at their true proportions when the slices' step has X's unit, the slice shown as a line in each. A press or a drag in a cut moves the line and the slice together; the arrows move the lines, Page up and down the slice. *Open* makes a cut a matrix of its own (Reslice). One place to look and no window to arrange: Fiji's three windows have to be kept beside each other. `Shift+H` |
| **Measure Stack** | The selection measured in every slice, a row each, with the columns ticked in Set measurements, against the slices' positions: ready to plot, following the stack |
| **Statistics** | The values of the selection through the whole stack: how many, mean, SD, least, most, mode, median, sum, and their histogram |
| **Gaussian Blur 3D, Median, Mean, Minimum, Maximum, Variance 3D** | A new stack that follows, by an ellipsoid of a radius in X, Y and slices (the Gaussian by a σ in each), cell by cell as ImageJ's `Filters3D` and `GaussianBlur3D`. Empty cells are left out of it |
| **Make Substack, Reduce** | `1-10, 15, 20-100-5` typed, with what it takes said as one types; taken out of the stack if wanted |
| **Reverse, Flip Z** | One command, *Reverse*: the slices in the other order at the same positions |
| **Concatenate** | Stacks with slices of one size, one after the other |
| **Combine** | Two stacks side by side, or one above the other, slice by slice, to play together |
| **Grouped Z Project** | In Z project's own dialog: *Groups of* so many slices, each group projected: a noisy series averaged by tens |
| **Label** | A text on every slice that says its number, position or name: a drawing like any other, moved and styled by hand, in the pictures saved too |

**Cutting and joining cost nothing:** a slice in two stacks is one array of values (values are replaced, never changed in place), so a substack of 100 images takes no memory and no time. They are original data of their own, as Duplicate's are; what changes values (the filters, the projections) follows its stack.

**Checked** as before: the filters and the statistics against a second port in Python of ImageJ's code, and against SciPy where it means the same; a story; 1024 and 390 px.

**Left out:** 3D Project, Montage to Stack, Insert, Stack Sorter, Magic Montage, hyperstacks.

**Done the same day.** As worked out, with these found on the way:

- *The story found two faults that looking had not.* A drag in a side view lost its place as soon as the slice changed, and *Open* beside a cut was refused (ImageJ refuses an output spacing wider than the selection, and a cut is one cell wide). Both put right.
- *Numbers and positions.* A label reads 18.75 µm where the slices are 3.75 apart, never 18.8. Joined stacks whose positions would run back are numbered; each slice's own position stays in its header.
- *Checked.* The six filters on 146 cases, every cell the same as a second port in Python of ImageJ's code, with empty cells and equal values among them, and on random stacks in the fuzzer; SciPy gives the same least, greatest and middle values, and means and variances to the seven digits
  a 32-bit value holds. Statistics to 10⁻¹⁴. On stacks somebody took (60 slices of cells, 16 of a kidney section) and on five depths of the NV scan, by hand and by `tools/flows/stacktools.mjs`. A median of radius 2 over 60 slices of 256 × 256 takes 2.6 s, in the worker.

### F.13, worked out and done (2.1.2027) <a id="f13-plan"></a>

**What a person wants:** they have found out on one image how to get their numbers (smooth it a little, a threshold, count the particles) and have forty more in a folder. In Fiji that is a macro to be recorded and edited. Here every command already is a step that knows its image and its settings, as the
matrices made by Process and the tables of Analyze follow their image. So nothing is recorded: **what was done to one image is done to the others.**

**Process › Batch…** (where Fiji has it), with the image in front as the example:

1. **The steps** that follow from it, in their order, each with its settings in words, ticked. One without the step it reads is unticked with it. Nothing done yet: *Measure*, as Fiji's Batch › Measure. Another image a step reads (a dark image subtracted) stays the same for all, and is named.
2. **The images:** files or a folder (TIFF, PNG and the rest, qudi's scans), and the images of the project, the other slices of a stack among them. A file is read, worked out and let go, so a folder may be larger than memory. When the steps read a whole stack or several channels, each stack or file is one.
3. **The results come by themselves**, as on the loop's page: a card an image with its picture and what was found drawn on it, and its numbers; a table beside the pictures; one large with ← and →. What could not be worked out keeps its place and says why. A tick leaves one out.
4. **Kept when they are right:** the numbers as a new workbook, *Summary* with a row an image and a sheet for every step that lists things (every particle, with its image's name); the images made as TIFF files, as pictures with the outlines, or into the project. One undo step.

*Decisions.* What is put in the project is a copy with its settings written beside it: files on a disk cannot be followed. Sizes typed in µm mean µm: a file without a pixel size takes the example's, which is said; one in another unit is left out, with the reason.
An automatic threshold is found anew for each image, one typed is the same for all, as in the example's settings. What was changed in the image itself (cropped, turned, cells typed over) is not a step, and the window says so when there is some.

**Under it:** each image is put in the example's place in a small project of its own that is never shown, and the same code works the steps out, in the worker. No second engine, and no list of kinds: what becomes a command later is in Batch at once.

**Checked:** the numbers of each image the same as the steps done by hand on it in the interface; a folder, files of several slices, two channels, qudi's scans, a damaged file among them; 200 images of 1024 × 1024 with the memory watched; the story; 1024 and 390 px.

**Done, and what came out otherwise:** the example is the first of the images, because its numbers belong in the table (left out again when its own file is among those chosen). What was found on the smoothed image is drawn over the original as well: that is where one wants to see it. 200 images of 1024 × 1024 smoothed and counted take 51 s and
at most 435 MB, 87 MB afterwards; every count was the number of discs put in. An automatic threshold on an image with nothing in it finds "particles" in the noise, as in ImageJ; the picture shows it at a glance, which is what it is there for. A heavy step (*Spots* on a scan that glows) can take a minute an image; *Stop* works.

### F.14, worked out and done (2.1.2027) <a id="f14-plan"></a>

**Edit › Clear, Clear outside, Fill…, Invert** (where Fiji has them, in its order). What a person does with them: a bright speck of dust is taken out of a scan before its statistics, everything round one structure is cleared before it is analysed, a transmission image is
turned over so that what is dark is bright. In Fiji the image itself changes; here each makes a new matrix that follows it (decision 4), so the scan stays as it was taken.

- *What a cleared cell holds.* Fiji puts its background colour there, which in a 32-bit image is the highest or the lowest value shown: a number nobody measured, which then counts in every mean. Here a cleared cell is **empty**, and is left out of everything worked out afterwards. *Fill…*
  asks for the value, the highest shown to begin with; with the field left empty it clears. Changed later in the result's settings as everything else.
- *Invert* as ImageJ inverts a 32-bit image: each value is the highest shown less its distance from the lowest shown. The two are in the settings, so that the result does not change when only the display does. Of the selection if there is one, else of the whole image.
- An area is needed for the first three (in Fiji, *Fill* with nothing selected fills the whole image, which is *Math › Set…*); a line is made an area first by *Selection › Line to area…*, and the menu says so.

**Process › FFT › Custom filter…**: another matrix as the filter, its middle the frequency 0, as the FFT shows it: the image mirrored to a square a half larger at least (as *Bandpass filter…*), transformed, multiplied by the filter, transformed back. A filter of another size is stretched to
it, as in ImageJ. So a mask drawn on the FFT (*Selection › Create mask*) is a filter as it is. Matrices hold numbers where Fiji tells 8-bit from 32-bit images: one of whole numbers 0 to 255 is taken as an 8-bit image, divided by 255, which can be switched off. An empty cell of the filter lets nothing through.

**Image › Zoom › To selection**: the whole image, then larger about the selection's middle by ImageJ's levels while it still fits.

*Checked:* each cell against a second port in Python (`tools/ref/ij_edit.py`), the same to the last bit on 32 cases and on 2 400 at random, and the filter against NumPy's own transform, 1·10⁻⁷ of the image's range apart (single precision); `tools/flows/edits.mjs` is the story on the NV scan; Batch takes them as steps.

**Done, and what came out otherwise:** *Custom filter…* looks for the filter by itself: a mask drawn on this scan's own FFT first, then a filter the Bandpass made, then any mask. *To selection* stands in *Image › Zoom* beside *To fit*. *Shift+I* is Fiji's key for Invert. *Draw* stays out: lines and shapes are drawings over the image (F.10), its values stay what was measured.

## 5. The order <a id="5-order"></a>

F.1 and F.2 first (where things are, and the command asked for), then F.3 to F.7, then F.8a to F.8d. All done.

**Proposed on 1.1.2027, in this order, each on the user's word:** <a id="f11"></a>

   (Taken 2.1.2027: *then go ahead with the Fiji part of the app*.)
1. **F.11 Opening images:** TIFF as ImageJ and microscopes write it (8, 16 and 32 bits, uncompressed, LZW, Deflate, PackBits), a stack as a stack, its pixel size, unit, slice distance and display range read; by Import, a drop and a
   folder. Checked against Pillow and tifffile, and by what Kurve itself saves read back equal. Colour images by their channels. Makers' own formats (.czi, .nd2, .lif) only where the user's instruments write one.
2. **F.12 The rest of Stacks:** Orthogonal Views, Measure Stack, Statistics, Substack, Reverse, Concatenate, Combine, Flip Z, the 3D filters.
3. **F.13 Many images at once:** the same commands on a folder of images, as a loop does for graphs (Process › Batch).
4. **F.14 Small ones, together:** Custom Filter, To Selection, Invert, Fill, Clear and Clear Outside (as new matrices).

All four done on 2.1.2027.

Left unless asked: image types and colour work (a matrix keeps full precision, and a scan has no colours of its own), hyperstacks, macros.

## 6. Done <a id="6-done"></a>

**F.8d, 31.12** <a id="f8d-done"></a>: **Colocalization…** (Analyze, after Tools), as worked out above. The dialog starts from the scan in front and the other channel of its book; what is bright in A
is outlined on the image in magenta, in B in blue dashes, in both filled, and a small graph shows A against B in the same colours, all as the settings are typed. Results lists the three numbers beside what
chance gives, where B fits best, the bright cells, and Coloc 2's own numbers under its name.

*What building it showed.* A scan laid on another by Align scans is read between its cells, which smooths its noise: with the noise of a scan as taken, r came out at 1.03 to 1.29, above what it can be. Align scans
now keeps each scan's pixel time and says how much of the noise's variance its reading left (*Noise variance kept* among the header's fields); r is right to 0.006 with it, for a scan moved by half a cell. Without a
pixel time the noise is told from the scatter, the bright spots left out, and r is then 1 to 3 % low, never high. A pixel time that is wrong shows: r past 1, or none at all, with the words to check it.

*Checked.* Every number against NumPy and SciPy written from the definitions, B moved one shift at a time and every level of Costes' line tried (`tools/ref/coloc_fixtures.py`): the same to 2·10⁻¹² on twelve pairs and to 10⁻¹¹ on 480 at random. By simulation
(`tools/img-test.mjs`): on 180 pairs with nothing shared, a glow in each or one in both, r and the two shares pass 95 % of the shifts in 4 to 6 % (Costes' P does in 43 % and 98 %); two detectors on the same emitters, a glow in each, give r 0.999 ± 0.005 where the values as they
are give 0.60; half the emitters shared, the errors are 0.9 to 0.96 of the spread. On scans somebody took, their photons parted by chance as a beam splitter does: 0.996 for the structure that glows, 1.000 for the nanopillars; the nanopillars against their mirror image 0.03. 600 × 600 cells take 2.6 s
in the worker. `tools/flows/coloc.mjs` is the story: two channels with half of the light in both, two that share nothing but a glow, a part of the scan, and a sample that moved between two scans.

*What it does not do.* Two scans at a time. Light that leaks through the other's filter counts as shared. No separate answer for each emitter (Follow spots… lists which are in both). The standard errors speak for the sample, so with a handful of emitters they are wide
and, as any error from few, a little too narrow. The plugin itself was not run beside it.

**F.8c, 27.12** <a id="f8c-done"></a>: **Local threshold…** (Image › Adjust, and *Local…* beside the one level's settings), as worked out above. The dialog stands beside the image and nothing is dimmed:
the rule chosen is in red on the scan at its full size, the eight rules as small pictures of the part of the scan about its brightest cell. The mask is a matrix of its own
that follows the scan.

*A smallest area, added while building.* At 3 times the noise one or two cells in a thousand are still marked, each alone: the NV scan's thirteen emitters came as 19 areas. Areas of fewer
cells than about a third of a spot are left out (2 cells there, 11 areas, the two emitters 0.3 µm apart sharing one and two touching another; 8 specks left out, and said).

*Values from.* Analyze particles on a mask gave every area the value 255, as ImageJ does unless *Redirect to* was set in another dialog first. It is in its own dialog now; for a local threshold's mask
it is the scan to begin with, and the areas are outlined and numbered on the scan too.

*Checked.* Every level against the published rule written again cell by cell (`tools/ref/local_fixtures.py`: long doubles, exact fractions for Otsu, `scipy.ndimage`): the mean, median, mid-grey, Bernsen and
Otsu to the last digit or two, the others within 4·10⁻¹⁵ of the scan's range, and no cell of any mask otherwise, 300 more at random. That found a spread lost to rounding where a circle hardly varies (it is
worked out from the cells there). By simulation (`tools/img-test.mjs`): 94 % of emitters each in an area of its own with 0.3 false areas a scan, the rule as published 76 % with 32, one level 44 % with 23. A thousand cells
square take 0.3 s with the mean, 17 s in the worker with Otsu's and a radius of 15. `tools/flows/localthr.mjs` is the story, on the NV scan and on the real one that glows.

*What it does not do.* No position or width: a mask is what is bright, not where an emitter is. Beside a very bright spot the level is raised and a faint one there can be lost. Edges that glow (the real scan's
structure) are bright for their surroundings too, and are marked. The plugin itself was not run beside it; it works on an 8-bit picture, so its cells will differ where 256 greys do.

**F.8b, 26.12** <a id="f8b-done"></a>: **Follow spots…** (Plugins › Tracking) and **Align scans…** (Plugins › Registration), as worked out above. The dialog
lists the scans of the place in front, each with its time, ticked. Follow spots finds the spots of a size in each, lays the scans on each other as images, joins the
spots so that their own moves are least in all, and opens Results: how fast the sample drifts, each scan's shift with its error, each spot's place, height and own move.
Every scan is ringed, a spot with the same number in each; one that moves by itself is dashed and left out of the drift. *Plot the drift*, *Plot the heights*, and an aligned
stack if asked for. Align scans is the first half alone, from the images, and opens the stack, its slices at their times.

*A scan of another place.* The first version laid one on the others in 9 of 120 trials: two or three bright spots coincide at some shift, and the correlation is then high. A
match now has to show more: either so many spots fall together that chance would hardly do it (each of the spots in what the two share, on one of the other's, with
the odds of that area, for every way of laying one on another: under 2 %), or it is spread over the picture (the shared part cut into squares of one and a
half diameters, their parts of the covariance as even as twelve equal ones). False ones rest on 3 to 11 such squares (up to 16 where
25 faint spots crowd a scan), the real scans' on 12 to 47. After it: 1 of 240 with a dozen spots in each scan, 4 of 160 with 25 faint ones crowded into 7 µm; no true scan more is
left out, and the six real scans agree as before. Scans with one spot each can be laid on each other always; the note says that nothing else tells it is the same.

*Every emitter with a size typed* (*Spots about*, in *Fit and search*). Starting the old fit from the detector's places was not enough: on a real glow the fits spread over the glow,
up to 3 µm wide. So with a size typed each spot is fitted by itself, on the cells within two of its FWHMs, over a background that may slope and curve there, its neighbours' light
counted from their own fits, round after round. On glows twice as bright as the emitters all are found, their widths within 1 %, their errors honest; the search without a size finds
none there. On the real glowing scan the bright emitter is 0.63 × 0.30 µm; on the published nanopillars 67 of 77 are counted, all 0.38 to 0.52 µm long.

*Tabs that can be told apart.* Six scans of one day were six tabs reading *Confocal xy 2026…*. A name that begins like its neighbour's keeps its end in sight, in the tree too.

*Checked.* The links against `scipy.optimize.linear_sum_assignment`, the drift against NumPy's least squares, the correlation shift by shift from its definition, the moved
scans, all by `tools/ref/follow_fixtures.py` and at random; the fit on a glow by `tools/ref/glow_fixtures.py` (SciPy: within 5·10⁻⁸ of an error where spots are apart, 2.5·10⁻⁴
where near). By simulation (`tools/img-test.mjs`): the drift's scatter is 0.92 to 1.08 of its error with spots that go dark, wander, move by themselves or lie on a glow; no
wrong link in 6 188; the images' shifts 0.9 to 1.1. `tools/flows/follow.mjs` is the story, on qudi files made for it.

*What it does not do.* What point 8 says. TrackMate and StackReg were not run beside it. The time is the file's: qudi writes when a scan was saved, not when each line was measured. Up to
twelve scans every pair is compared, more than that each with the next five. The heights' columns are the first 30 spots'. *Spots about* is this window's and is not kept with the
project; with it, a depth scan's spots that have a lobe beside them are counted as near each other.

**F.8a, 25.12** <a id="f8a-done"></a>: **Plugins** on the image window after Analyze, its *Tracking* holding **Spots of a size…** (also Analyze ›
Image and Data › Matrix). The diameter starts from the scan itself (the size at which its brightest spots answer strongest), the noise from the
header; a spot is kept by how many of its own errors high it is, and by a height if one is typed. A row a spot: X, Y and the height with
their errors, the nearest other spot, whether it lies at the edge; ringed on the image in cyan, on its map, and plotted.

*Between the cells.* The usual reading, a parabola through the answers about the highest cell, put a spot two or three cells wide up to 0.07 of a
cell off and its height up to 10 % low. Here the filter is worked out for a place anywhere and its answer climbed to the top by Newton's
method: exact from 2.5 cells across up. The filter's weights are put right so that a level and a slope answer exactly 0 on the cells there are.

*Checked* against the same definition in NumPy and SciPy (`tools/ref/detect_fixtures.py`) on six made scans, the real one and the simulated NV
scan: the same spots, places and heights within 1.4 millionths of their errors; 750 random scans within 7 millionths; the plain filter
against `scipy.ndimage.gaussian_laplace`. By simulation (`tools/img-test.mjs`): over 400 Poisson scans at each of three brightnesses the
scatter of X, Y and the height is 0.89 to 1.06 of the error stated; a level of fifty times the spot and a slope under it change nothing;
no spot in thirty empty scans. `tools/flows/sizespots.mjs` is the story, on the real scan.

*What it does not do.* TrackMate itself was not run beside it (its program is not run here); its DoG and other detectors, its median filter
and its thresholds on other features are not made. The height is a little high for the faintest spots (the highest of several places is
taken): 0.1 to 0.2 of its error at four times the noise. Texture finer than the size asked for still answers on a real glow: a height is
what tells it from the emitters.

**F.7, its second half, 24.12** <a id="f7b-done"></a>: the **Text** tool (after the Wand: a click types a text there, a drag moves it, a
double-click edits it; its size in the image's pixels, colour, background, alignment, angle); Edit › Selection › **Straighten…** (a band
about a straight, segmented or freehand line, of one matrix or every slice of a stack); **Analyze › Tools** in Fiji's order: Save XY
coordinates…, Fractal box count…, Analyze line graph…, Curve fitting…, ROI Manager, Scale bar…, Calibration bar…, Synchronize windows,
Grid…; **Analyze › Gels**: Select first lane (1), Select next lane (2), Plot lanes (3), Reset, Label peaks…, Gel analyzer options…. Each
also in Data › Matrix and Analyze › Image. Straighten, Fractal box count, Analyze line graph and Plot lanes are analyses that follow their
matrix (`ijstraight`, `ijfractal`, `ijlinegraph`, `ijgels`), their reports ImageJ's commands. Texts, the calibration bar and the grid are kept
with the matrix as the scale bar is (`s.texts`, `s.cbar`, `s.grid`), drawn on the image and in its PNG; a matrix an analysis makes again keeps
its own. Written from ImageJ 1.54f's Straightener, FractalBoxCounter, LineGraphAnalyzer, GelAnalyzer, CalibrationBar, Grid and XYWriter in
the MAT block (`ijStraighten`, `ijBoxCount`, `ijLineGraph`, `ijGelLanes`, `ijCalBar`, `ijGrid`), and again in Python from the same source
(`tools/ref/ij_analyze2.py`, fixtures `ij-analyze2.json`): every cell of a straightened band, every count and D, every curve's points, every
lane's profile and the places of the grids' lines and the bar's labels agree exactly, the optical densities to the last bit of the logarithm
(2.5e-16). The flow is `tools/flows/analyze2.mjs` (74 checks). It found a fault of every image window: the foot took a second line as soon
as a rectangle had numbers to show, so the image moved under the pointer in the middle of a drag and a selection ended rows short; the foot
is one line now whatever it says.
**Otherwise than ImageJ**: a line graph's points are at their cells' middles (ImageJ's at the corners, half a cell less); the XY file has the
matrix's own positions (ImageJ's count from the image's corner, Y down); a gel's bands are measured by Integrate, in the plot's units
(ImageJ's Wand traces them on a picture of the plot, in its pixels); a lane selected but not yet marked is taken when the lanes are plotted,
as ImageJ's; the calibration bar begins at a size that fits the image (ImageJ's, 148 pixels high, is larger than a 64 × 64 scan), and below a zoom of 1 the gap before its
labels shrinks with it (ImageJ's stays 5 pixels); Curve fitting
opens the Fit window; Synchronize windows follows positions in X and Y, of images in the same units (ImageJ's pixels or its option). Not
done: labels typed into the pixels (Image › Overlay › Flatten), Gels' own Label Peaks and Draw Lane Boundaries. (Arrows and other drawings: F.9.)

**F.7, its first half, 24.12** <a id="f7a-done"></a>: **Set measurements…** with ImageJ's list (perimeter, fitted ellipse, shape
descriptors, Feret's diameter, area fraction and stack position new to Measure), Limit to threshold and Redirect to, kept in this browser
as ImageJ's preferences and used by M, the ROI Manager and Analyze particles; **Summarize**, **Distribution…** (its automatic bins or a
number and range, plotted), **Label** (the numbers beside the measured selections), **Clear results** (asked first when a graph reads them);
**Set scale…** (from a line or a rectangle of known length, one matrix or the whole book; positions, selections and what reads them carried
along); **Calibrate…** (the measured means against known values, thirteen of ImageJ's fourteen functions, a new matrix that follows); a rectangle's
column average with K, its row average with Alt+K. Written from ImageJ 1.54f's Analyzer, ImageStatistics, Roi.getLength, EllipseFitter,
ResultsTable's summary, Distribution, Calibrator and ProfilePlot, and again in Python (`tools/ref/ij_analyze.py`, `ij-analyze.json`): the
values within 2e-16, perimeters and area fractions exactly, shapes to 1.4e-14, ellipses to 7e-15, Feret's to 9e-8 (ImageJ's own rotating of the
hull in single precision), rectangle profiles and distributions' bins exactly, calibrations within 1e-14 of the least squares. The port
found four mistakes in Kurve's first writing, put right: an oval's Feret's diameter is its axis, a fitted ellipse's is between its corners 0
and 36, a polygon along the cells' edges has the perimeter of a traced one, and an ellipse's corners are counted from its whole bounds. The
flow is `tools/flows/analyze.mjs` (68 checks).
**Otherwise than ImageJ**: the whole matrix's perimeter is in X's unit (ImageJ gives it in pixels); an empty cell is not counted as a cell
above zero in %Area; FeretX and FeretY are pixels for an oval too, as for the others; the summary is a sheet of its own beside the Results
(ImageJ adds four rows to them); Results measured again measure every selection kept on the matrix. Not in Set measurements: decimal places
and scientific notation (the worksheet's own), Invert Y (Y rises already), Display label (each row has its name), Add to overlay (Label).

**F.6, its second half, 23.12** <a id="f6b-done"></a>: Fiji's **Edit › Selection**, in Fiji's order (also the image's right-click): Fit
spline, Fit circle, Fit ellipse, Fit rectangle, Interpolate…, Convex hull, Make inverse, Create selection, Create mask, Properties… (Y),
Scale…, Rotate…, Translate…, Enlarge…, Make band…, Specify…, To bounding box, Line to area…, Area to line, and **Shift and Alt** with the
area tools and the Wand to add to the selection or cut from it. A selection may now have several outlines (*Composite*: a ring, separate
parts), kept, measured, moved, reloaded and used by the FFT's and the masks' commands like any other. `ijSelect` in the MAT block works
each command out on ImageJ's image of the matrix; the dialogs open beside the selection and show the result on the image as they are typed
(Cancel puts it back). Create mask is an analysis (`ijselmask`), so its matrix follows; it takes a threshold when nothing is selected, as
ImageJ's. Checked: `tools/ref/ij_select.py` writes ImageJ 1.54f's commands again in Python (its floats NumPy's float32) and takes the
ovals' outlines and the turned composites from the JDK's own java.awt.geom (`tools/ref/ij/AwtRef.java`): 503 commands on 25 selections
agree, every corner of a hull, a spline and a fitted rectangle or ellipse exactly, a turned one within 2·10⁻⁶ of a pixel, every boundary
found from cells edge by edge; 48 random masks' outlines hold exactly the mask's cells and are as many as SciPy counts. 680 000 random commands in random chains
(`tools/img-test.mjs` keeps 24 000 of them) found two mistakes, both put right: ImageJ's walk round a hull goes for ever where a corner is a
rounding off a line (Kurve then sorts instead), and an outline far past the image read as holding no cell. A picture found a third: a form's
count took a ring's two outlines for one polygon; a selection is now text with an empty line between its outlines, and reads back whole.
**Otherwise than ImageJ** (decision 10): a hull, a circle and a rectangle fitted to points or to a line, and a straight line's area, go
through the points themselves (ImageJ takes a line's whole number, a pixel's centre, for an area's, its corner, and is half a pixel off up
and left); a band is every cell within its width of every part (ImageJ's follows the first part alone and fills a pocket the band closes
off: 4 of the 36 bands compared); scaling about the centre keeps the parts of a pixel (ImageJ rounds every corner to a whole one), and
is on to begin with; cells that touch by a corner are always one outline (ImageJ joins them in some places); shrinking to nothing is refused (ImageJ
gives the selection back unchanged). Not done: Image to selection…, the selection brush, the elliptical and rotated
rectangle tools, a stroke width or colour of a selection's own. The flow is `tools/flows/selection.mjs`.

**F.6, its first half, 23.12** <a id="f6a-done"></a>: Fiji's **tools** on the image, in Fiji's order: Freehand after Polygon, one
button for the straight, segmented and freehand lines (as ImageJ's: a second press or a right-click lists them), Angle, Point, the
**Wand** and the Magnifying glass before the Hand. The Wand is ImageJ 1.54f's `Wand.autoOutline` (`ijWandTrace`, `ijWandSel` in the MAT
block): by a tolerance about the cell clicked or by the threshold shown, in its Legacy, 4-connected and 8-connected modes; its settings
(a second press, or Edit › Options › Wand tool…) redraw the outline as they change. A segmented or freehand line is profiled as
`ProfilePlot.getIrregularProfile` (`ijBentProfile`: steps of a hundredth of a cell, a sample a cell from the last), its length
`PolygonRoi.getLength`'s, a freehand one's smoothed; the Angle tool's degrees `getAngleAsString`'s with the calibration. All are measured
by M and the ROI Manager, profiled by K, kept with the book, and drawn as ImageJ draws them; Shift+drag adds a corner, Alt+click takes
one out; **Restore selection** (Shift+E). The foot says an area's numbers, a line's length and an angle while they are drawn. Beyond
ImageJ: a bent profile's distance along the line and its samples' shot-noise errors, and the Wand's one-cell outline explained. Checked
against a second port in Python (`tools/ref/ij_tools.py`): 804 outlines' corners, 45 lines' samples and lengths exactly, 48 angles to
8e-17 of 180°; outside ImageJ, the cells inside every 4- and 8-connected outline are SciPy's labelled area with its holes filled, and the
samples `map_coordinates`' to 1.2e-16. Not done: the elliptical and rotated rectangle selections, the selection brush, arrows, wide
bent lines (Straighten lays them out, 24.12). The flow is
`tools/flows/seltools.mjs`.

**F.5, its second half, 22.12** <a id="f5b-done"></a>: ImageJ's **resize** in Java's float arithmetic (FloatProcessor.resize of a
whole image, nearest, bilinear and bicubic, the quarter-pixel shift of its centre; resizeLinearly for one pixel wide or high; resize with
averaging by DownsizeTable when smaller), and with it Image › Stacks' **Make montage…** (MontageMaker: ImageJ's default columns, rows and
scale; first and last slice, increment; tiles scaled bilinear and averaged when narrower than 200; a border between; the spare tiles and the
border filled as ImageJ fills a 32-bit montage, black and white through the slice's display range in its table, which is 0 and the display's
highest with Grays, or left empty; the slices' names drawn over the image if asked, where ImageJ draws them into the pixels), **Reslice…**
(Slicer: from the top, left, bottom or right of a rectangle or the whole matrix, a new slice every output spacing; along a straight line drawn,
the line's ends whole pixels as ImageJ's Line.x1, with a slice count of lines side by side; flip, rotate, avoid interpolation; each new slice
a row a slice, stretched to the slices' spacing over a cell's width (ImageJ's zSpacing) when their positions are evenly spaced in X's unit,
else a row a slice, said; the new slices a stack of their own, placed where they were cut) and **Images to stack…**'s Scale (smallest) and
Scale (largest), bilinear or bicubic. Each but Images to Stack a new matrix, or matrices, that follow the stack, its report ImageJ's command.
Beyond ImageJ (decision 10): a montage's spare tiles and border can be left empty; a cut has X and Y in the matrix's units, its positions up
as every image of Kurve (ImageJ puts the first slice at the top); lines that would leave the matrix are refused (ImageJ reads 0 there, or
stops at its edge with an error). Checked: `tools/ref/ij_montage.py` writes the same classes again in Python (NumPy's float32 where Java's
is float) and every cell of 252 resizes, 20 montages and 66 reslices on six images agrees exactly (`ijResize.<interp>`,
`ijResizeAvg.<interp>`, `ijMontage.cells`, `.tiles`, `ijReslice.<start|line>`, `ijReslice.refused`). Found on the way: whether a cut runs along
whole pixels is decided for each slice in ImageJ (getSlice), and both ports had decided it once; a mutation of Java's precedence there
found it. `tools/flows/stacks.mjs`'s second page the story (28 checks). And `tools/ux/terms.py` lost its place at an old regex with a quote
inside a template's `${…}` (the font test), which the new code had shifted onto words it then counted: moved out of the template.

**F.5, its first half, 22.12** <a id="f5a-done"></a>: a **stack** is a book's matrices of one size, its slices in the book's order (decision 5: slices unless Image › Color's composite is on, when they are channels). Under the image, as Fiji's, a **slider** with ◀ and ▶, the slice and its position (*3/5 · Dev1Ctr0_2 · z = 2.5 µm*), the keys > or . and < or , (Alt ten, stopping at the ends as ImageJ's Animator), and **Animation** (\\ starts and stops it; Animation options: 7 a second as ImageJ's, back and forth); the size line begins *3/5;* as ImageJ's subtitle. The slices' **positions**: their numbers, evenly spaced (ImageJ's voxel depth: Image › Properties' new *Slices at*, a first position and a spacing, a name and unit), or a header field each slice has as a number, qudi's *XY Image at z position (m)* in µm taken by itself when every slice has one and they differ (beyond ImageJ). Image › **Stacks** in ImageJ's order: *Add slice* (an empty matrix after the one shown; ImageJ's is the background), *Delete slice…*, *Next slice*, *Previous slice*, *Set slice…*, **Images to stack…** (ImageJ's ImagesToStack: the matrices alone in their books ticked, Title contains; of one size they move into a new book as they are, keeping their record and what reads them, or with Keep source images are copied; of different sizes each copied onto the largest by ImageJ's Copy (center) or Copy (top-left), the new cells 0 or empty; a matrix an analysis made is copied), *Stack to images* (each slice into a book of its own), **Z project…** and **Plot Z-axis profile**, then Animation, and under *Kurve* Slice positions…. Also Data › Matrix › Stacks and Analyze › Image › Stacks. Brightness/Contrast's **All slices** gives every slice the shown one's table and range, as ImageJ shows a stack in one range; otherwise each slice keeps its own (a qudi book's two channels not disturbed). **Z Project** (ImageJ's ZProjector on a 32-bit stack: Average the double sum over the slices that hold a value, made float; Max and Min from ∓Float.MAX_VALUE; Sum the float running sum; Standard Deviation (n·Σv² − (Σv)²)/n from double sums, its root over n − 1 made float; Median Arrays.sort's order, NaN last, the two middle values' float sum halved), from a first slice to a last, a new matrix that follows the stack, a slice added included (the analysis reads the book's slices of that size as they are each time), named as ImageJ's (*MAX_Stack*), its report ImageJ's command. Where a slice is empty ImageJ's Sum is NaN, its SD 0 and its median takes the empty value as the largest: Kurve leaves those cells empty and says how many, and *Leave empty cells out* (beyond ImageJ) works them out over the slices that hold a value; where the SD's sums cancel past nine digits (values far from 0 against their spread) the report says ImageJ's formula leaves few of their digits. **Plot Z-axis profile** (ImageJ's ZAxisProfiler: each slice's mean over the selection, FloatStatistics' double sum over the count made float; a straight line's mean of its Plot Profile samples made float) runs at once on the window's selection (rectangle, oval, polygon, line, a point's cell, or the whole matrix) and plots the means against the slice numbers or the slices' positions (ImageJ, its z unit set and no spacing, would number them 0, 1, 2 in that unit); its dialog (Analyze › Image › Stacks) adds, beyond ImageJ, each mean's standard error from the cells' shot noise. Checked: `tools/ref/ij_stacks.py` writes ZProjector and ZAxisProfiler again in Python (the selections by ij_read's OvalRoi and PolygonFiller), and every cell of 61 projections on 7 stacks (a field with empty cells, falling axes, photon counts in z with ties, two slices near a million, values near 3e7 and 5e5 whose SD cancels, a column) and every mean of 17 profiles agree exactly (`ijZProject.<method>`, `.<method>Skip`, `ijZProfile.<region>`); the SD's formula order is caught (a mutation to Σv² − (Σv)²/n changes 22 cells near 5e5). `tools/flows/stacks.mjs` the story (51 checks: five qudi scans at z 1.5 to 3.5 µm gathered, stepped, played, projected, a cell cleared, profiled against z, spaced evenly, a slice added and deleted, All slices, taken apart and undone, a reload, the dialogs at 1024 and 390 px). Found on the way: a field of the positions' dialog had taken the values' name field's id (*mdZn*), so the name typed went to Z; and the toast after plotting from a report read *Plotted Mean in Graph 1. the Z-axis profile of …* (several reports passed a name where a sentence was expected): it now names what was plotted. Its second half: Make Montage and Reslice, and Images to Stack's Scale methods, with ImageJ's resize.

**F.4, its second half, 22.12** <a id="f4b-done"></a>: Image › Transform's **Rotate…** (any angle clockwise about the middle; None, Bilinear
or Bicubic; *Enlarge the matrix*: a canvas made first as ImageJ's Rotator does, the select-all rectangle turned as Edit › Selection ›
Rotate turns it, its corners rounded to float and its bounds rounded, then Canvas Size, Center, zero), **Translate…** (cells right and down,
whole or a part of one: ImageJ's getPixel with whole offsets or None, else getPixelInterpolated, whose bilinear gives 0 within a cell of
the right and bottom edges) and **Bin…** (Average, ImageJ's Median, Min, Max, Sum in single precision; and beside them *Median (the middle
value)*, Kurve's: ImageJ's Binner zeroes the largest half and one more and takes the largest left, which for an odd count is the value
just below the median, for an even one the value just below the lower middle one, and never a value of 0 or less while a larger is
left; the report says so); Image › Adjust › **Canvas size…** (the nine positions, Java's int division for the middle, larger or smaller);
and Image › **Duplicate…** (a copy as original data of its own, or of the selection's rectangle, its names, units, lookup table and header
kept). In the window's Image menu where Fiji has them and in Data › Matrix › Rotate, translate, bin, Duplicate… beside it. Each but
Duplicate a new matrix that follows its input, its report ImageJ's command (`run("Rotate... ", "angle=30 grid=1 interpolation=Bicubic
enlarge");` and the rest). Beyond ImageJ (decision 10): the new cells left empty if asked (ImageJ makes them 0); X and Y carried on at the
matrix's spacing past its ends, and a bin's cell placed at the middle of the cells it holds (ImageJ's calibration after Bin keeps its
origin in pixels, so its positions are not these). The sine and cosine are correctly rounded (double-double, against 40-digit mpmath on
29 201 angles in tenths of a degree, where the browser's Math.cos and Math.sin differ on 4 %); on the 65 operations checked no cell would
change with the browser's, since a position moved by 1e-15 of a cell seldom crosses a single-precision rounding. Checked:
`tools/ref/ij_transform.py` writes Rotator, RoiRotator, FloatProcessor.rotate with its bicubic, ImageProcessor.translate, Binner and
CanvasResizer again in Python (NumPy's float32 where Java's is float) and every cell, size and position of 65 operations on 6 images (a
field with empty cells, falling axes, photon counts with ties, 2 × 2, 3 × 5, one column) agrees exactly (`ijTrans.rotate`, `.translate`,
`.bin`, `.binMedian`, `.binMedian2`, `.canvas`); outside ImageJ, bilinear Rotate and Translate within 1.4e-7 (single precision) of SciPy's
ndimage.rotate and shift, and Bin's average of NumPy's block means, where the point taken from lies a cell inside the edges
(`ijTrans.scipy`). `tools/flows/transform.mjs` the story (55 checks). Found on the way: Duplicate's first name was Fiji's *name-1*, which a
matrix's name may not be (a formula reads it), so OK began disabled; it is *name_1*, and a name refused says why. And the Help article had
two paragraphs with one id (F.4a's and Q.7's), put right.

**F.4, its first half, 21.12** <a id="f4a-done"></a>: the rest of ImageJ's Process menu, in the window's Process menu, Data › Matrix ›
Process and Analyze › Image › Process, in Fiji's order: **Noise** (*Add noise* at once, standard deviation 25; *Add specified noise…*; each
from a seed kept with the result, Java's random number generator as FloatProcessor.noise uses it, so the cells are ImageJ's after
`random("seed", n)`, its logarithm fdlibm's as StrictMath's, which V8's Math.log is; *Salt and pepper* on an 8-bit image, its seed Kurve's;
*Despeckle*; *Remove outliers…*, bright or dark, with getMedian's guess carried along each line as Java's; *Remove NaNs…*), **Shadows** (the
eight directions), **Math**'s *Set…*, *AND…*, *OR…*, *XOR…* (on whole numbers 0 to 65535, as ImageJ's 8- and 16-bit images; refused on a
32-bit image, where ImageJ does nothing), **Filters**' *Convolve…* (a kernel typed, normalised or not; refused in words when even, ragged
or not numbers) and *Top hat…* (light background, Don't subtract), and ImageJ's **Image calculator…** (Add, Subtract, Multiply, Divide, AND,
OR, XOR, Min, Max, Average, Difference, Copy, Transparent-zero, as FloatBlitter on two 32-bit images; two sizes the top left of each; a
division by 0 left empty and said). Each a new matrix that follows its input, its report the ImageJ macro that does the same.
Checked: `tools/ref/ij_process2.py` writes the same classes again in Python (java.util.Random in Python's integers, fdlibm's log written
out), and every cell of 78 operations on 8 images and 28 calculations agrees exactly (`ijProcess.<op>`, `ijCalc.<op>`); outside ImageJ,
Convolve within 3.9e-8 of SciPy's correlate in double, Top hat and Despeckle cell for cell with SciPy's grey opening, closing and median.
`tools/flows/process.mjs` the story (61 checks). Image › Transform (Rotate, Translate, Bin), Canvas Size and Duplicate are its second half.

**F.3, 19.12** <a id="f3-done"></a>: Process › Binary on a mask (a matrix of 0 and 255), in the window's Process menu, Data ›
Matrix › Process and Analyze › Image › Process, in Fiji's order: **Make binary** (the threshold set on the matrix made a mask; with
none, Convert to mask's dialog), **Convert to mask…**, **Erode**, **Dilate**, **Open**, **Close** (ImageJ's Close-), **Median…** (its
radius asked, 3 to begin with), **Outline**, **Fill holes**, **Skeletonize**, **Distance map**, **Ultimate points**, **Watershed**,
**Voronoi** and **Options…** (iterations, count, black background, pad edges, the distance map's output, kept in this browser as
ImageJ's preferences, with its *Do* list). A mask's commands are disabled on another matrix, the tooltip saying why. Each result is a
new matrix that follows its mask, named as ImageJ names its windows' results (*…_erode*, *…_watershed*, *…_EDM*); an empty cell is
read as background and left empty. ImageJ 1.54f's `ByteProcessor` (ERODE, DILATE and their edges), `BinaryProcessor` (outline,
skeletonize with its two tables), `Binary` (fill, median), `EDM` and `MaximumFinder` (the distance map's maxima with the height
corrected for the ridge, the watershed with its fate table, Voronoi on the map turned over) written out in the MAT block (`ijBinary`)
and again in Python from the same source (`tools/ref/ij_binary.py`): the two agree on every cell of 242 results (thirteen masks:
discs touching and apart with a ring, a line and specks, the same with Black background off, two smoothed random fields, points,
a chain, empty cells, a row, a column, 2 × 2, full and empty). Outside ImageJ: Erode, Dilate (count 1, with and without pad edges),
Fill holes and Outline equal SciPy's binary morphology on every cell, and the distance map equals SciPy's exact distance transform
below 13 cells, as ImageJ's documentation claims. Outline is drawn inside the objects, as ImageJ's documentation says; its source,
read as written, would put it outside with Black background (Binary.outline inverts the image and BinaryProcessor then reads the undo
copy from before the inversion), which could not be checked by running ImageJ here. The flow is `tools/flows/binary.mjs`: the NV
scan thresholded and made binary, dilated three times so neighbouring emitters touch (12 objects become 8) and cut apart again by
Watershed (10), filled, outlined, thinned, its distance map, ultimate points and Voronoi, the options with Do, Median…, undo, a cell of
the scan typed over followed through the mask, a reload, and Black background off.

*(Since 26.12 these menus are the application's own menu bar while a scan is in front, and Kurve's commands have a menu of their own, Confocal: FRAME_SPEC U.1.)*

**F.1, 19.12** <a id="f1-done"></a>: the matrix window's bar is Fiji's menus, **File, Edit, Image, Process, Analyze**, then the
tools, the cell's address and value (in the Cells view), Plot, and Image and Cells. Each menu in Fiji's order and under Fiji's names:
File (New matrix…, Open a picture…, Save as › TIFF and PNG, Delete this matrix…); Edit (Undo, Copy, Selection › Select all, Select
none, Add to manager); Image (Adjust › Brightness/Contrast…, Threshold…, Size…; Properties…; Color; Crop…; Rename…; Transform ›
Flip horizontally and vertically, Rotate 90 degrees right and left, Image to results; Zoom › In, Out, View 100 %, To fit, Set;
Lookup tables); Process (Smooth, Sharpen, Find edges, Find maxima…, Enhance contrast…, Binary, Math with Macro…, FFT, Filters with
Gaussian blur and Unsharp mask among the rank filters, Image calculator…, Subtract background…); Analyze (Measure, Analyze
particles…, Set scale…, Histogram, Plot profile, Surface plot, Tools › ROI Manager and Scale bar…). What Kurve adds is under a
heading *Kurve* in the same menus (Transpose, a half turn and flips that keep the positions; Axes, colour bar and grid, Results on
the image; Measure a region…, Profile across a width…, Spots…, Shift between scans…). Decision 1's Edit menu came with File, which
Fiji's image window also reaches. The tools in Fiji's order (Rectangle, Oval, Polygon, Straight line, Point, Hand), then Kurve's
Reader and X–Y lines; the magnification in the title, *(400 %)*, as Fiji's. Fiji's keys with Shift, as Fiji takes them when its
control key is not required (the browser keeps Ctrl+Shift+T and Ctrl+Shift+C for itself): Shift+C Brightness/Contrast (C too),
Shift+T Threshold, Shift+X Crop, Shift+P Properties, Shift+A Select none (Escape too); M, K, T, H kept, Ctrl+A Select all. Measure
with nothing selected opens the region's dialog on the whole matrix; Plot profile without a line, the profile's dialog. One row at
1440 and 1024 px (it was two and three). Data › Matrix and the image's right-click keep Kurve's own list, so the old buttons'
commands are found there too. The flow is `tools/flows/fijimenus.mjs`: every item of the five menus clicked once (121), each
menu's order, the keys, the bar's rows at four widths.

**F.2, 17.12** <a id="f2-done"></a>: Process › FFT on a matrix, from the window's Process button, its Matrix menu and Analyze ›
Image › FFT: **FFT** (the power spectrum as ImageJ's FFT window shows it), **Inverse FFT** (from a spectrum, the regions drawn
on it, a rectangle, an oval or a polygon, or those kept in Selections, kept or taken away as ImageJ's white and black fills),
**FFT options…** (the raw power spectrum, the Hartley transform, the real and imaginary parts), **Bandpass filter…** (or the
filter itself), **FD Math…** (correlate, convolve, deconvolve; inverse or not) and **Swap quadrants**, each a new matrix that
follows its input. ImageJ 1.54f's `FHT`, `FFT`, `FFTFilter` and `FFTMath` written out in Java's float arithmetic (`ijFFT`,
`ijFdMathM` in the MAT block), and again in NumPy's float32 from the same source (`tools/ref/ij_fft.py`): the two agree on every
cell of 58 results (seven images: 64², 128², 50 × 37, 40 × 40 with empty cells, 16² of one value, 5 × 3, 5 × 5; 47 outputs and
11 of FD Math). Decision 7 as proposed: a transform is numbered in cycles per unit of the matrix (µm⁻¹ for a scan in µm),
zero at its middle and Y rising, NumPy's `fftfreq` to 2e-16; the power spectrum against NumPy's own |FFT|² to 3e-8; the readout
over a spectrum gives the period and direction, as ImageJ's FFT window does. A correlation's highest cell is the move that
brings the second matrix onto the first, said in its report. Not done: **Custom filter** (another matrix as the filter), and
Inverse FFT of FD Math's spectrum (ImageJ keeps the transform with the window; Kurve inverts an FFT's own source). The flow is
`tools/flows/fft.mjs`.

