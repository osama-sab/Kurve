# Testing a confocal objective

The user's request of 17.12: *"I want a new analysis tool that allows the following to be done: I specify a shape, square,
circle or rectangle or polygon. I specify its dimensions based on the confocal scan, such as diameter 2 µm. Then I get to do
analysis on the cells within this square, where I can analyse the line scans and plot them on a side view, extract these plots
and do further analysis in Kurve. What else do you recommend? I want to analyse a new objective for a confocal setup. Don't
code, give me suggestions, plan well before implementing."*

A proposal of 17.12; its questions were answered the same day (§5). Begun 23.12 at the user's word, after FIJI_SPEC's F.1 to F.6: O.1 to O.4 for one emitter are done (§7), O.4's table of every emitter on 24.12 (§8), two objectives compared, O.7, and the averaged spot on 25.12 (§9, §10). The rest begun 25.12 at the user's word ("Do them in that order"): asymmetry along the axis (§11), then projections and encircled energy, maps across the field, brightness against power. It sits beside FIJI_SPEC (images as Fiji works
them), which it uses: shapes typed by their size are Fiji's Edit › Selection › Specify (F.6), a z-stack's side view is Fiji's
Orthogonal Views (F.5), and Fiji's own tool for this job is MetroloJ_QC (F.8, decision 6).

## 1. What Kurve has for it <a id="1-has"></a>

- **Selections** drawn by hand on a scan: rectangle, oval, polygon, straight line, points; kept in the ROI Manager.
- **Spots** (QUDI_SPEC Q.5): every emitter fitted as a 2D Gaussian by Poisson's likelihood, its position, FWHM (round, or
  long and short with the angle), peak, background and volume each with an error; tested on 13 NVs against their truth.
- **Profile** (Q.6): a line across a band of a width, the samples' errors from shot noise, a Gaussian's FWHM or an edge's
  10–90 % width fitted with the samples' correlation.
- **Measure** (Q.7): the sum in a region less a background ring, with its error and the signal to noise.
- **The shift between two scans** (Q.8), qudi's depth scans (xz) read with their positions, the axes and the Reader (I.8).

## 2. What it lacks for an objective test <a id="2-lacks"></a>

A shape placed by its size and centred on an emitter; the profiles inside it shown beside the image; a radial profile and
encircled energy; the same measurement over every emitter at once with a summary; the axial PSF from depth scans as a
measurement; the theory to compare with; brightness against laser power; how the PSF changes across the field; and two
objectives compared.

## 3. The tool asked for: a region by its size <a id="3-tool"></a>

**Placing it.** A shape chosen (square, rectangle, circle, ellipse, polygon, line) and its size typed in the scan's units
(a circle 2 µm across, a rectangle 3 × 1.5 µm turned by 30°, a polygon's corners). It is placed by a click, by a centre typed
in µm, or snapped to the emitter under the click: the brightest cell, the centroid, or Spots' fitted centre (the best for a
PSF, as it is to a fraction of a cell). It can be dragged, turned and resized by its handles, and kept in the ROI Manager with
its size, so the same region can be put on the next scan or the next objective's.

**Inside it.** Each to be shown beside the image, live as the shape moves:

- *Line profiles through its centre*: horizontal, vertical, along its long and short axes, or at any angle; each a band of
  a width averaged across (Q.6's samples and errors).
- *Projections*: the sum or mean of the cells down each column and along each row, drawn under the image and to its right on
  the image's own scale: the "side view" as marginal plots.
- *A radial profile*: the mean of the cells in rings about the centre, against the radius.
- *Encircled energy*: the share of the light within each radius, and the radius that holds 50 % and 80 % of it.
- *Its numbers*: sum, mean, peak, background from a ring, net, signal to noise (Q.7).

**Fitted.** Each profile fitted with a Gaussian (FWHM), a Lorentzian, an Airy pattern (the diffraction limit's own shape),
or an edge, each width with its error; the 2D Gaussian (Spots) for the region as a whole.

**Taken further.** Each profile put in a result sheet (position in µm, counts, error) that follows the scan, and plotted on
a graph in one click, where every tool of Kurve applies: a fit, Compare models, statistics, a figure.

## 4. Recommended for an objective test <a id="4-recommended"></a>

In order of what most decides whether an objective is good:

1. **Lateral resolution.** Every isolated emitter's FWHM (x and y, long and short, the angle) in one table, their mean and
   spread, a histogram. Compared with theory from the objective's numbers: about 0.51 λ_ex/NA with a pinhole of 1 Airy unit
   or more, about 0.37 λ/NA with a small one (λ from the excitation and emission). A table, not a verdict.
2. **Axial resolution** from qudi's depth scans: each emitter's axial FWHM and its asymmetry above and below the focus (a
   sign of spherical aberration), compared with about 0.88 λ_ex/(n − √(n² − NA²)). In diamond (n = 2.42) the refractive index
   mismatch makes the PSF longer and lopsided, and the apparent depth differs from the real one; worth measuring at a few
   depths.
3. **The PSF's shape.** Ellipticity and its direction (astigmatism), tails on one side (coma), rings (encircled energy and the
   radial profile against the Airy pattern's), and an averaged PSF: the emitters lined up on their fitted centres and averaged,
   finer than one scan's cells.
4. **Across the field.** FWHM and brightness against the position in the field, drawn as maps; the illumination's uniformity
   and where its centre is (MetroloJ_QC's field illumination); field curvature from depth scans at several places.
5. **Brightness, the objective's collection.** The same emitter's count rate against the laser power, fitted with the
   saturation curve I(P) = I∞·P/(P + Psat) + b·P: I∞ compares the objectives' collection, Psat the focus; the background and
   the signal to background beside.
6. **Calibration.** The scan's pixel size checked against a known pitch or a stage move, the scan's linearity, and drift over
   time (the shift between repeated scans, Q.8).
7. **Two objectives compared.** The same measurements on each, side by side, and their difference tested (Kurve's t and
   Mann–Whitney tests on the FWHMs).

**Advice for the scans themselves.** For a FWHM to be measured well a cell should be about a third of it or less: the NV scan
in tools/ref has cells of 0.127 µm against a FWHM near 0.3 µm, which is borderline; a small scan of 2 × 2 µm at 20–30 nm a
cell over a few emitters gives far better numbers. Isolated emitters (no neighbour within about 1 µm), the same laser power
and pinhole for both objectives, and several emitters (10 or more) at each place give a spread worth comparing.

## 5. Questions for the user <a id="5-questions"></a>

1. **The side view**: profiles beside the image (projections under and to the right), an xz section (from a depth scan, or
   from xy scans at several z stacked: FIJI_SPEC F.5), or both?
2. **Placing a shape**: snapped to the emitter by default (its fitted centre), or where clicked?
3. **Which profiles first**: lines through the centre, the radial profile and encircled energy, the projections?
4. **Extracted plots**: a result sheet that follows the scan (worked out again when the scan changes), or a copy that does not?
5. **One emitter at a time, or every emitter of a scan at once** (a table, the averages, a map against the position)?
6. **The objective's numbers**: λ of excitation and emission, NA, immersion, the pinhole in Airy units, the sample (NVs at what
   depth in diamond?), so the theory is the right one.
7. **Which of §4 matter**, and in what order; whether MetroloJ_QC's reports (PSF profiler, field illumination, co-alignment)
   should be the model, as the Fiji tool for this job.

### The answers, 17.12 <a id="5-answers"></a>

1. **The side view is the counts against the line**: a line drawn through the shape (or across the scan), its profile, counts
   against the distance along it, drawn beside the image as the line is moved.
2. **A shape is placed where it is clicked**, not snapped (snapping can be asked for later).
3. **Which profiles first: lines through the shape** (19.12, after the four kinds were explained: lines through the shape,
   projections, the radial profile and encircled energy). A line through the shape's centre, horizontal, vertical, along its
   long or short axis or at any angle, a band of a width averaged across, its samples' errors from shot noise, fitted. The
   projections, the radial profile and encircled energy wait for the user's word.
4. **An extracted plot is a fixed copy**: it does not change when the scan does (a snapshot, said in its comment).
5. **One emitter at a time**, for now.
6. **The objective's numbers cannot be given**: a basic setup for the theory, every number of it changeable (λ of excitation
   532 nm, of emission 700 nm, NA 0.95 in air, n 1.0, a pinhole of 1 Airy unit), said as an assumption wherever it is used.
7. **FFT, the other tools and the interface Fiji has come first** (FIJI_SPEC), then this.

## 6. Slices proposed, once answered <a id="6-slices"></a>

- **O.1 A region by its size**: shapes typed in µm, centred where clicked or at a centre typed (snapping to the emitter
  later, answer 2); turned; kept in the ROI Manager with their size. (FIJI_SPEC F.6's Specify, built first.)
- **O.2 Lines through the region** (answer 3, first): a line through the shape's centre (horizontal, vertical, along its long
  or short axis, at any angle), a band of a width averaged across, its counts against the distance along it beside the image
  as the shape or the line moves, fitted (Gaussian, Lorentzian, Airy, edge) with its errors.
- **O.2b Inside the region, the rest**, when asked: projections, the radial profile, encircled energy.
- **O.3 Taken further**: each profile into a result sheet that follows the scan, plotted in one click.
- **O.4 Lateral resolution of a scan**: every isolated emitter, the table, the averages, the histogram, theory beside, the
  averaged PSF.
- **O.5 Axial resolution** from depth scans, with the asymmetry and theory beside.
- **O.6 Across the field and brightness**: the maps, illumination uniformity, the saturation curve from a series of
  measurements.
- **O.7 Two objectives compared**: one report of both, the differences tested.

Where they stand: O.1, O.2 and O.3 done 23.12, with O.4's theory for one emitter and O.5's width along z beside its theory (§7). O.3's sheet is a
fixed copy, as answer 4 says, not one that follows the scan. O.4's table of every emitter, with their averages and the theory, done 24.12 (§8); its
averaged PSF 25.12 (§10). O.7 done 25.12 (§9). O.5's asymmetry done 25.12 (§11). O.2b done 25.12 (§12). O.6's maps across the field done 25.12 (§13), its brightness against the laser's power the same day (§14). With that every slice here is done.

**Checks**, as every slice since QUALITY_SPEC: a flow that does the user's task through the interface (an NV scan, a circle
2 µm across snapped to an emitter, its profiles beside the image, one put on a graph and fitted); every number against an
outside reference (a known Gaussian and Airy pattern sampled and fitted, NumPy and SciPy's fits, the encircled energy of an
Airy pattern in closed form); FWHMs against their spread over Poisson repeats, as Q.5 and Q.6.

## 7. Done 23.12: one emitter, measured <a id="7-done"></a>

**Analyze › Image › Objective test…**, and in the matrix window's Analyze menu: a panel beside the image.

- **The shape** (O.1): a circle, square, rectangle, ellipse or polygon (corners typed, or one drawn on the image) by its size in the scan's
  units, 2 µm across to begin with, turned by a number or its handle. It goes exactly where it is clicked, between the cells if need be; it is
  dragged, moved by the arrows (a cell, ten, a tenth), typed, or centred on the spot when asked. The next scan gets the same one. *Keep the shape*
  puts it among the book's selections, to be measured.
- **The lines** (O.2): along the scan's axes, along the shape's own, at any angle; inside the shape or across the whole scan; averaged over a
  width; each point's error from the shot noise. The counts against the distance from the centre are drawn as the shape moves.
- **How a line is read.** ImageJ's way (bilinear between four cells) blurs a spot. Noise-free, a Gaussian of 2.4 cells to its FWHM (the NV scan's)
  fitted 11 % too wide on average, up to 33 %. Here a line along a row or a column is the cells themselves, and a turned one a cubic spline through
  every cell; the model is worked out at every cell and read the same way. The FWHM is then the spot's own at any angle (to 10⁻⁷ through its
  centre; within 1 % on average on a line half a cell off it). Profile's fit had the same fault and now reads the same way.
- **The fits**: a Gaussian, an Airy pattern or a Lorentzian spot, a ridge, an edge; by Poisson's likelihood where the counts' noise is known.
  A fit counts when its centre and width lie in the shape, its height is three times its error and it is a cell wide at least: on empty places
  that sees a spot in under 1 % of tries, where the height alone saw one in 45 %.
- **The theory** (O.4 for one emitter, O.5's width): not the two rules of thumb of §4 but what they come from, the excitation's pattern times what
  the pinhole passes of the emission's, so any pinhole has a number: for the setup assumed (532 and 700 nm, NA 0.95, n 1, 1 Airy unit) 0.286 µm
  across and 0.596 µm along the axis; with the pinhole open 0.51 λ/NA and 0.89 λ/(n − √(n² − NA²)). Typed numbers are kept with the scan. On a depth
  scan the line along z has the axial one.
- **Taken further** (O.3, answer 4): *Plot it* copies the lines, their errors, the fitted curves and the widths to a sheet and a graph of their
  own, which do not follow the scan and say so.

**Checked**: the reading and the fits against SciPy (map_coordinates, least_squares) to 5e-7 of an error; the theory against its integrals by SciPy's
quad to 4e-14; every value over 300 Poisson repeats against the truth of the scan; `tools/flows/objective.mjs` does the task through the screen, on the
NV scan and on a depth scan made with known widths.

**Corrected 24.12**: the fit to begin with was a Gaussian, which reads the theory's own spot 2 to 8 % narrower than its FWHM along a line, so a perfect
objective looked better than the theory beside it. It is the *Confocal spot* now, the theory's own pattern (§8).

**Not done** then: asymmetry along the axis (O.5, since done, §11), projections, the radial profile
and encircled energy (O.2b), maps across the field, brightness against power (O.6), two objectives compared (O.7). The theory leaves out
polarisation, an underfilled lens, a bead's size and the index mismatch deep in diamond.

## 8. Done 24.12: every emitter in one table <a id="8-done"></a>

The user's word of 24.12 ("A table of …", every emitter of a scan, each one's widths beside what theory gives). In the same panel, *One emitter* |
***Every emitter***.

- **Found by themselves.** The counts are made to scatter alike (Anscombe), smoothed by half the spots' own size, and a place five times the noise
  above what is around it is an emitter to fit. The size comes from the scan, never from the theory: typing another NA changes nothing measured (it did
  at first, in the third digit; the story found it).
- **Each fitted in two dimensions**, over the cells within 1.5 FWHM of it, those close together in one fit with one background, by Poisson's
  likelihood. The FWHM along X and along Y through the centre are the fit's own parameters, with the lean between them, so a round spot loses none
  and each has an honest error; the long and the short axis and their angle follow from them. An emitter is measured with all its light, so its
  error is a half to two thirds of a line's in *One emitter*.
- **One or two?** A spot is split where a second one stands out beside it, or along its length when it is long, at p below 10⁻⁴; and one longer than
  the scan's usual shape is taken as a close pair when two spots of the usual shape describe it better, since point emitters share one shape.
- **The averages** of those ticked: the mean with its standard error, the SD between emitters, the theory. Left out to begin with, and said why: *near*
  (another at least a tenth as bright within 2 FWHM), *a pair*, *at edge*, *faint* (under five errors high), *a cell*, *no fit*. Two that overlap are both *near*, though each one's error is large for sharing its light with the other
  (the first version called one faint and counted the other; the practice scan's pair 0.30 µm apart showed it). A tick puts any with a width back, or takes one out.
- **On the image** a ring at each FWHM, numbered from the brightest; a click in it, or the arrows, chooses one; *Show its lines* puts the shape on it.
- **On a depth scan** the widths across and along z, each beside its own theory.
- ***Plot it*** is a fixed copy (answer 4): everything measured on a sheet, the averages, and a graph of the widths with the theory's line. The columns
  plotted hold only the emitters counted, so a histogram or a test of them has the same ones as the averages.

**The confocal spot.** The theory's FWHM is that of a pattern which is not a Gaussian. Fitted without noise to that very pattern, a Gaussian over an
emitter's cells reads 0.89 to 0.98 of its FWHM (the darker the background, the worse), an Airy pattern 1.00 at a pinhole of 1 Airy unit or more and up
to 1.07 at 0.3. So the pattern itself is a fit of its own, on the scale of its own FWHM, where its shape depends only on the pinhole and the ratio
of the wavelengths: a perfect objective reads 1.000. Along z it has its own pattern; a depth scan's emitter is the one times the other, right to 1 %
across and 2 % along z against the whole three-dimensional pattern. A spot that is truly Gaussian it reads 7 to 12 % too wide, and χ²/ν says so: it is
shown under the fit. The NV scan in `tools/ref` is made of Gaussians.

**Checked**: values and errors against SciPy's fits of the same definitions to 2e-7 of an error (1e-4 with the theory's pattern, whose table is good to
5e-7), and 500 random cases to 5e-4; scans with no noise give back what they were made of to 1.5e-5; over 60 to 400 Poisson repeats at each of four settings the errors are the spread
(pulls 0.90 to 1.06) and the mean is off by under a quarter of one; 60 empty scans, no emitter counted; 2 880 lone emitters, none taken for two; pairs 1 FWHM
apart left out 39 times of 40 at 400 counts and cells of 0.127 µm. A hundred emitters on 200 × 200 cells take 0.6 s, two thousand on 1000 × 1000 thirteen,
in the worker. `tools/flows/emitters.mjs` does the task through the screen.

**Known limits**: a pair closer than about 0.8 FWHM, or a faint one on coarse cells, still reads as one long emitter and is to be unticked; the emitters'
background is flat over each fit; the ticks last as long as the page (the copy keeps them).

**Not done of O.4**: a histogram in the panel (the copy's
columns make one).

## 9. Done 25.12: two objectives compared <a id="9-done"></a>

The user's word of 25.12 (*Start with the test, then the averaged spot*). In the same panel, *One emitter* | *Every emitter* | ***Compare***.

- **This scan, A, beside another of the project, B**, of the same plane (xy with xy, a depth scan with depth scans), chosen in a list; the first other scan is
  there already when it is the only one. Both scans' emitters are found and fitted by the same settings; each keeps its own noise, its own ticks and
  its own objective's numbers. A scan's numbers never change because another's were typed, not even the assumed ones.
- **The table**: the FWHM along x and y (or z), the height and the height over the background; for each the mean of A and of B with its standard error, the SD,
  the theory of its own objective, and then A − B (a width) or A ÷ B (a height) with its 95 % interval. Read as this scan against the other. The tests' p in
  the tooltip: numbers, not a verdict.
- **The same emitters.** When both scans show the same place, the emitters are recognised by the pattern they make, though the stage has moved, and even
  when one scan's µm are wrong (a scale from ½ to 2, a turn under 5°). *The same in both* then compares each emitter with itself, so how one emitter differs
  from the next no longer blurs the difference: on the practice scans the interval of the width is half as wide and that of the height a tenth.
  *Distances between them, A ÷ B* is 1 when both scans' µm are right; anything else is by how much one scan's widths are wrong too.
- **A match is taken only when chance would hardly give it**: the binomial chance of as many hits for places thrown at random, times the shifts tried, under
  1 in 100. Otherwise the scans are compared as two groups, and it says so.
- **Few emitters**: with one in each scan the interval is from the two fits' own errors; with one against several, their scatter is taken for both.
- *B's emitters* opens the other scan on its own table, to tick there; the comparison follows. ***Plot it*** copies the comparison to a sheet (the widths compared in
  columns of their own, the means, the theory, each difference with its interval and p, which emitter of A is which of B) and draws the widths. A fixed copy.

**Checked**: the t tests, the rank tests and every interval against SciPy to 3e-14, the ends of a ratio's interval by SciPy's own p there, 1 500 random cases to
3e-13; the shift, scale and turn against NumPy's least squares to 6e-15. In simulations: 510 pairs of scans with no emitter in common, none matched; scans of nine to
sixteen emitters moved, a tenth of them lost and two strangers added, found 236 times of 240 and one wrong; over 80 pairs of whole scans the truth lies in the 95 % intervals 73 to 80 times.
`tools/flows/compare.mjs` does the task through the screen.

**Two faults found on the way and put right**: closing the test while a scan was being fitted could leave another job of the background worker waiting for ever; and
the emitter finder's limit of 3 000 maxima was never applied.

**Not done of O.7**: a printed report of both. The averaged spots of both came the same day (§10).

## 10. Done 25.12: the averaged spot <a id="10-done"></a>

The second half of the user's word of 25.12 (*Start with the test, then the averaged spot*), and the averaged PSF O.4 left.

- In *Every emitter*, over the drawing: *Widths* | ***Averaged spot***. The emitters counted are laid on their fitted centres, each less the level about it and the light of
  its neighbours, its height made 1, and averaged. The spot is drawn small (a ring at half its height, the theory's dashed), then its profile along each axis with its error as
  a band, the theory's dashed; under it the full widths at a half and at a tenth of its top, each beside the theory's.
- **No pattern is fitted to it.** The average is a smooth surface (a spline of pieces a quarter of an FWHM apart) through all the emitters' cells, each cell counted by its
  noise. So it shows tails, a ring or one side longer than the other, and its width does not depend on the pattern chosen in *Fit*, which is used for the centres, the heights and the neighbours' light alone.
- **As smooth as does no harm**: it may change the width by half a per cent, or by a third of what the noise does, not more. The theory beside it is the theory's own, not smoothed, so its widths are the ones the table above gives.
- **Errors by leaving out an emitter at a time**, which holds all there is: the noise, the centres' errors and how one emitter differs from the next. Under four emitters the band is the noise alone and the widths have no error, and it says so.
- ***Plot it*** takes out what is shown: the profiles, their errors, the theory and the widths on a sheet and a graph, the spot itself as a matrix (61 × 61), to be drawn in 3D or measured. A fixed copy, one undo step. *Copy* the same as text.
- In *Compare*, *Widths* | ***Averaged spots***: the two scans' profiles over each other along each axis, each with its own theory, and both widths in a table. *The same in both* averages those emitters alone.
- A depth scan the same, across and along z.

**Checked**: the surface, the profiles, the widths and the errors against the same definitions worked out with SciPy's splines and NumPy, to 2e-14 of the top (the errors to 1e-12); random scans of 1 to 9 emitters the same.
Without noise, spots of three shapes in cells of 2.3 and 6 to an FWHM, with a pattern that suits and one that does not: the width at a half within 0.8 %, at a tenth within 0.3 %, where the fits themselves are up to 12 % off with the wrong pattern. Over 110 noisy scans of nine emitters
the width is right to 0.3 % on average; its error is 7 % too small, as an error told from so few is. 400 emitters take 0.4 s. `tools/flows/emitters.mjs` and `compare.mjs` do the task through the screen.

**What it does not do**: it averages emitters of different sizes into one of their middle size (the table shows how much they differ); the level taken as zero is the mean 2.25 to 4 FWHMs out, so light spread further than that is not seen; a turned profile
is not read off it (the matrix it copies out can be measured). Its encircled energy came the same day (§12).

## 11. Done 25.12: asymmetry along the axis <a id="11-done"></a>

The user's word of 25.12 ("Do them in that order"), the first of the four parts left; O.5's asymmetry.

- **What it says.** On a depth scan, how much further a spot reaches on one side of its top than on the other: (larger − smaller) ÷ their sum, 0 for the theory's spot, above 0
  towards larger z. It is what spherical aberration makes: a correction collar set wrong, a wrong cover glass, a depth in diamond.
- ***Every emitter***: each emitter's in the list, and their mean with its error and SD beside the theory's 0. The same fit once more with a length of its own on either side of
  each spot's top. The widths stay the ordinary fit's (at an asymmetry of 0.2 they are 0.4 % too long, at 0.35 1.3 %), and so do the places: the top of a lopsided spot is told three
  times worse than its middle.
- ***One emitter***: the line along z has it under its FWHM, and the curve drawn has the two sides.
- ***Averaged spot***: with no pattern fitted, along both axes: how far its middle at a tenth of its height lies from its middle at a half, over half its width there. Not from the top,
  which is flat: the average's smoothing moved it enough to read 0.18 for 0.30.
- **Two numbers, on purpose.** Real spherical aberration of 0.6 radians leaves the two sides at half the height alike (0.01) and shows at a tenth (0.11); the fit, which sees the whole
  spot, says 0.17. One of them alone would hide something.
- ***Compare*** has it as a quantity of its own, A − B with its interval; *Plot it* and *Copy* take it out everywhere. A scan of the plane has none in its table (along x and y it is in the
  averaged spot, where it shows coma).

**Two faults put right on the way.** An aberrated spot has a lobe beside it, and the emitter finder took it for a second emitter and left both out: of 30 emitters with 0.7 radians of
aberration it counted none. When more than one spot in four of a depth scan has such a companion, it is the spots' own, and none is split; the line above the table says so. And where the
spots are not quite of the pattern fitted, a second emitter could be added off the cells it was fitted on, at any height, and be counted; an added emitter has to lie on them now.

**Checked**: against SciPy's fits of the same two-sided patterns to 3.5e-5 of an error, 120 random cases to 8e-5; the averaged spot's to 2e-14; a scan with no noise to 1e-5. Over 190 emitters in
noisy scans the error is the spread (pulls 1.11) with no bias. With spots worked out from the theory with −0.6 to 0.8 radians of spherical aberration, every emitter is counted once, the asymmetry
grows with the aberration and turns with its sign, and the averaged spot's is the spot's own to 0.003. `tools/flows/asymmetry.mjs` does the task through the screen.

**Known limits**: on a scan with one or two emitters a lobe cannot be told from a second emitter, so nothing is split; at 1 radian the spot itself has two tops and its numbers mean little (χ²/ν says
so); the theory beside it is the perfect objective's, not the one looking 5 µm deep into diamond, which is lopsided by itself.

## 12. Done 25.12: projections and encircled energy <a id="12-done"></a>

The second of the four parts left (*Do them in that order*): O.2b, what lies inside the shape taken together. A line sees a few cells through the middle; these see all the light.

- In *One emitter*, over the drawing: *Lines* | ***Projections*** | ***Encircled energy***. The window opens on *Lines*, as before.
- ***Projections***: the sum of the cells down each column and along each row of the shape, less the background, against the distance from its centre, with their errors. The FWHM beside
  the theory's is the spot's, not the sum's: the pattern is added up over the very same cells before it is compared. On the NV scan its error is three quarters of the line's.
- ***Encircled energy***: the counts by the radius, and under them the share of the light within it, the theory's dashed. In numbers the radii that hold 50 % and 80 %, with their errors, drawn on the image as circles. No pattern is fitted.
  Read in the largest circle the shape holds; the light in it is 100 %, for the theory too.
- **What the light is counted from** is said under the table: the mean of the cells between the shape's outline and one half as large again, those more than four standard deviations off (a neighbour) left out, its error carried into
  every number. Another can be typed.
- A **depth scan** has projections along x and z; the button for encircled energy is off there and its tooltip says why.
- The **averaged spot** has the same two radii under its widths, beside the theory's, and *Compare* those of both scans.
- *Plot it* takes out what is shown: the sums, how many cells are in each and their fits on a sheet and a graph; the two curves, their errors, the theory and the radii on a sheet and a figure of two graphs. Fixed copies, one undo step each. *Copy* the same as text.

**A fault put right on the way.** The averaged spot's feet were a little too low in noisy scans: each cell was weighed by its own count, so one that happened to be low counted for more. At the widths it
hardly showed, but the radius that holds 80 % of the light came out 2.5 % too small (2.5 of its errors). Each cell is now weighed by the count expected there; over 90 noisy scans the radii are right to 0.1 % on average.

**Checked**: the level, the sums and their errors against NumPy to 3e-15; the fits against SciPy's to 1e-4 of an error; the mean about each circle against SciPy's spline to 6e-10, the light and radii to 5e-8;
an Airy pattern's light within a radius against its closed form, 1 − J₀² − J₁², to 4e-5; 1 200 random cases the same. In simulations: five shapes, turned, on a known spot give the same widths and radii; a
brighter neighbour beside the shape leaves the level alone; over 180 noisy confocal spots every error is the spread (0.95 to 1.12) with no bias. `tools/flows/encircled.mjs` does the task through the screen.

**Known limits**: centre the shape on the spot first, since every radius grows away from it; another emitter inside the shape is counted as the spot's light; light spread evenly past the shape is taken for background, so
two objectives are compared with one size of shape; a spot in cells of half its FWHM reads its radii 0.7 % off.

## 13. Done 25.12: across the field <a id="13-done"></a>

The third of the four parts left: O.6's maps. How sharp, how bright and how even an objective is from the middle of its field to the edge.

- In *Every emitter*, over the drawing: *Widths* | *Averaged spot* | ***Field***. Each emitter counted on a map of the scan, in the colour of its value, over the trend fitted to them. *Shown* chooses the
  value: the FWHM of both axes together or of either, long ÷ short axis, the height, the background, height ÷ background.
- **The trend** is a slope along each axis and a bowl about the middle of the field, which is how sharpness and light change about an optical axis. A table gives the change along x, along y and from the
  middle to the edge, each with its error, as a share of the mean, and its p. When the bowl is three of its errors deep a cross marks its lowest or highest place, and the line under the table says where it is and what the value is there.
- **Several scans on one map** (*With other scans*): a fine scan covers little of the field, so other scans of the same plane can be ticked; their emitters are found by the same settings and laid at the places the scanner gave them.
- **A depth scan** has the line across it for its field: the values against x with their errors, the trend a line. *Place along z* of beads on a glass gives the field's curvature and the glass's tilt.
- A click on the map chooses the emitter in the list and on the image; one unticked leaves the trend.
- *Plot it*: every emitter's place, value, the trend there and what is left, the changes and the place found on a sheet, and a graph of the places in the colours of the values. A fixed copy, one undo step. *Copy* the same as text.

**Decisions.** Every emitter counts alike in the trend: they differ from one another by more than their fits' errors, above all in brightness, so the errors come from how they scatter about the trend. Slopes need five emitters
and a bowl seven (four and five on a depth scan). The trend is drawn only as far as the emitters reach.

**Checked**: the changes, their errors, p, the bowl's place and its errors against statsmodels' least squares to 1e-13, 900 random cases to 3e-11 (which found a wrong sign in the error of the bowl's place, too small a mistake for the
simulations to show). In simulations of 14 emitters the 95 % intervals hold the truth 95 to 96 % of the time; with nothing across the field a trend at p below 0.05 comes 5.3 % of the time. From 12 whole scans of 25 spots that widen and dim
towards the edge the middle of the field is found within its errors every time. `tools/flows/field.mjs` does the task through the screen.

**Known limits**: a scan that moves the sample and not the beam has no field to map (Help says so); an emitter in two scans counts twice; one bowl, round, the same along x and y; the light alone, from an evenly fluorescent slide, is a surface fit of the scan (*Analyze › Fit › Surface fit*), not part of this.

## 14. Done 25.12: brightness against the laser's power <a id="14-done"></a>

The last of the four parts: O.6's saturation curve. An emitter gives I∞·P ÷ (P + Psat) counts at the laser power P: I∞ says how much light the objective collects, Psat how well it brings the laser in.

- A fourth part of the panel, ***Power***. It lists the scans of the same plane, each with a field for its laser power, kept with the scan. A power in the file's name (*0.5mW*) or header is read by itself; *500 µW* can be typed whatever unit is shown.
- **The emitters counted in the scan shown are followed through the others**, recognised by the pattern they make though the stage moved. One too faint to be found at low power is read where it must be, so none is lost for being faint. A scan of
  another place is recognised, left out, and said.
- **The numbers**: I∞, Psat, the counts per mW at low power, height ÷ background at Psat and the spot's width without saturation, each as a mean over the emitters with its error and SD; the background per mW. Under them each emitter's own I∞ and Psat.
- **When the powers are too low to tell Psat** the list says what it is above (at 95 %), and the counts per mW are still given.
- *Plot it*: the powers, every emitter's counts with errors, its curve and numbers, the means and the scans on a sheet and a graph. A fixed copy, one undo step. *Copy* the same as text.
- **For a curve measured with the laser parked on one emitter** (two columns, power and counts) the Fit window has a new model, *Saturation on a rising background*: I∞, Psat, the background per mW and the dark counts in one fit.

**How the heights are read, and why.** A saturated spot is flatter and wider than the objective makes it, as the laser's dim edge saturates last. Worked out from the theory, a pattern fitted plainly reads the height 18 % too high at Psat and 50 % at ten times that,
and Psat comes out 47 % too large. So the pattern is given its saturation, g·(1 + s) ÷ (1 + s·e) with s = P ÷ Psat and e the excitation's own spot, and fitted over the core of the spot; s comes from the curve fitted to the heights, in turn until it stays.

**Checked**: the curve against SciPy's least squares to 1e-8 of an error; the whole reading against the same steps written again with NumPy and SciPy to 5e-5 of an error, random series to 1e-4. Without noise, spots worked out from the theory give I∞ and Psat back within
0.1 %, also when a fifth wider; spots that are Gaussian instead, 2 % and 7 %. Over 198 emitters through five noisy scans the errors are the spread, with no bias, and Psat's 95 % interval holds the truth 94 % of the time. 196 emitters through four scans take 1.2 s.
The new model is in the 40-digit check of every model. `tools/flows/power.mjs` does the task through the screen.

**Known limits**: plane scans only; three powers at least, five or more to trust; the excitation is taken as the theory's spot in the measured width; an emitter that blinks or bleaches, or a power typed wrong, shows as a large χ²/ν, not by name; two objectives' series are read one
after the other, each in its own scan's window.

*Put right 26.12.* At powers over about ten times Psat about one emitter in ninety was given up (*no curve*): its spot, flat on top by then, was listed as two in that scan, and the second half
was taken off as a neighbour's light, so its height came out half as high. Such a half now counts as the emitter's own. Of 429 emitters at 0.2 to 16 units of power with Psat 0.4 to 1.6 one is
given up now, all its powers being over 6 times Psat, and it is said why: the heights no longer rise with the power, so scans at lower powers would tell.

*Put right 31.12.* <a id="14-size"></a> Two things, found by the random check against the reference. At powers far above Psat the fit of one scan's spot could fail once, and its size, 2.08 times
the pattern's in the case found, was then kept for good: Psat came out 6 to 20 times too low. It is rare: 1 emitter in 1433 simulated with the scan at the highest power in front (Psat 0.083 where 0.540 was put in; 0.535 now), none in 986 with one at a middle power.
Another of the 1433 had no curve (0.34 now, 0.41 put in).
After a fit that fails, the same scan is now fitted again at once from where the emitter was found. And two emitters in three never settled: a cell on the edge of the core was counted at one
round and not at the next, until the 60th. The results were right all the same (off the truth by 0.96 of their errors, before and after), and it took twice the time. From the 20th round the cells stay.
