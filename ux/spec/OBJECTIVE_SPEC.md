# Testing a confocal objective

The user's request of 17.12: *"I want a new analysis tool that allows the following to be done: I specify a shape, square,
circle or rectangle or polygon. I specify its dimensions based on the confocal scan, such as diameter 2 µm. Then I get to do
analysis on the cells within this square, where I can analyse the line scans and plot them on a side view, extract these plots
and do further analysis in Kurve. What else do you recommend? I want to analyse a new objective for a confocal setup. Don't
code, give me suggestions, plan well before implementing."*

A proposal of 17.12; its questions were answered the same day (§5). Begun 23.12 at the user's word, after FIJI_SPEC's F.1 to F.6: O.1 to O.4 for one emitter are done (§7). It sits beside FIJI_SPEC (images as Fiji works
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
fixed copy, as answer 4 says, not one that follows the scan. The rest waits for the user's word.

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

**Not done**: every emitter of a scan in one table with its mean and spread (O.4), asymmetry along the axis (O.5), projections, the radial profile
and encircled energy (O.2b), maps across the field, brightness against power (O.6), two objectives compared (O.7). The theory leaves out
polarisation, an underfilled lens, a bead's size and the index mismatch deep in diamond.
