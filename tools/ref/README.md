# The reference bench

Kurve's numbers checked against numbers Kurve did not compute (`ux/spec/PARITY_SPEC.md`, wave 0).

| What | Where |
|---|---|
| NIST's Statistical Reference Datasets, with their certified values | `nist/` (Norris, and the ANOVA sets SiRstv, SmLs01–09, AtmWtAg; copied from SciPy's tests, which ship NIST's own files) |
| Reference values made by SciPy, NumPy and statsmodels | `fixtures/*.json`, made by `make-fixtures.py` |
| The pure blocks of `kurve.html` under node | `run.mjs` (a module, and a program reading cases on stdin) |
| Kurve against the fixtures and NIST | `../ref-test.mjs` (node alone; part of the suite) |
| Random cases against SciPy | `diff-fuzz.py` (needs the Python packages) |
| Exact references shared by both | `refs.py` (rationals and 40-digit mpmath), `xps_ref.py` (Shirley's and Tougaard's backgrounds and the self-deconvolution in NumPy, written from the papers), `impl_ref.py` (implicit fits by orthogonal distance: each point's foot on a circle, an ellipse or a parabola found globally, the parameters polished with the distances' exact Jacobian) |

`node tools/ref-test.mjs` needs nothing but node: the fixtures are committed. It prints each
function's worst error against its target. A function short of its target fails unless
`TARGET` in `ref-test.mjs` names the slice of the plan that brings it there; it must then not get
worse than the error it was measured at (`now`), so an accuracy once reached is kept.

## Making the fixtures again

The Python packages are not in the repository. In a fresh cloud container (whose `pip` installs
for Python 3.13; the default `python3` is 3.11):

```sh
PYREF=/tmp/pyref                      # anywhere outside the repository
pip install --quiet --target "$PYREF" numpy scipy statsmodels shapely matplotlib
PYREF=$PYREF python3.13 -I tools/ref/make-fixtures.py --check   # compare with the committed files
PYREF=$PYREF python3.13 -I tools/ref/make-fixtures.py --slow    # also range.json: 40-digit studentized range and Dunnett (about half an hour, four cores)
PYREF=$PYREF python3.13 -I tools/ref/make-fixtures.py           # write them again
```

`--check` makes every case again and compares it with the committed file to 1e-13 relative; a
newer SciPy that answers differently is seen there, before any test is changed. The fixtures were
first made with Python 3.13.17, NumPy 2.5.4, SciPy 1.18.1 and statsmodels 0.15.0 (each file says
what made it). `scipy.odr` is deprecated from SciPy 1.17 and goes in 1.19; its successor is the
`odrpack` package, the same Fortran.

NIST's site (`www.itl.nist.gov`) holds the certified values SciPy and statsmodels do not ship.
It answered on 14.11 (wave 4), and its files are committed in `nist/`: the linear sets (Norris,
Pontius, Filip, Longley, Wampler 1–5, NoInt1–2), the univariate ones (Lew, Lottery, Mavro, Michelso,
NumAcc1–4, PiDigits), the ANOVA ones (SiRstv, SmLs01–09, AtmWtAg) and the 27 nonlinear ones (Misra1a
to Bennett5), each read by the tests as NIST wrote it.

## Wave 5's references

`tools/ref/sig_fixtures.py` makes `fixtures/sig-*.json` (signal processing and mathematics, `ux/spec/SIGNAL_SPEC.md`) from
NumPy, SciPy, statsmodels and PyWavelets, apart from `make-fixtures.py` so a slice's references are made in seconds; `--check` and
`--only` as there. It needs PyWavelets beside the others (`pip install --target "$PYREF" PyWavelets`). First made with Python
3.13.18, NumPy 2.5.5, SciPy 1.18.1 and PyWavelets 1.8.0. `ref-test.mjs` judges each array by its worst error over the
reference's largest |value| (a `scale` given where the answer is rounding, as a detrended residual), a complex one over its
largest modulus, a refusal of SciPy's as one of Kurve's.

## Wave 6's references

`tools/ref/loopfit_fixtures.py` makes `fixtures/si-raman.json`: eight published spectra (`files/si-raman/`) fitted by SciPy's `curve_fit`, which a loop has to meet
(`tools/flows/loopfit.mjs`); `--check` compares.

`tools/ref/mv_fixtures.py` makes `fixtures/mv-*.json` (many variables, `ux/spec/MULTI_SPEC.md`) from NumPy, SciPy, scikit-learn and
statsmodels, and from mpmath at 40 digits for Hilbert matrices and graded ones; `--check` and `--only` as there. It needs
scikit-learn beside the others (`pip install --target "$PYREF" scikit-learn`; 1.9.1 on 19.11). A factorisation is judged by its
values over the largest, its vectors by their angle to the reference's times their gap (a group of equal values by the part of
Kurve's vectors outside the reference group's span; on a matrix's longer side the gap is to 0 too, Wedin's bound, as no method
knows those vectors better), and its reconstruction and orthogonality from Kurve's own answer.

The suite's menu crawl (`tools/ux/crawl.py`) needs Python's `playwright` package of the same version as node's (1.63.0 on
18.11: `pip install --target "$PYREF" playwright==1.63.0`; the browser already installed is used, nothing is downloaded).
`tools/suite.sh` puts `$PYREF` on its path.

## ImageJ's references (QUDI_SPEC)

`node tools/ref/ij_fixtures.mjs` writes a TIFF of each test matrix with Kurve's `matTiff`, reads them with `tools/ref/ij_read.py`
(`python3.13 -I`, Pillow on the path: Pillow's pixels and tags, and ImageJ 1.54f's reading of them written out from its source)
and writes `fixtures/imagej.json` with each file's SHA-256, which ref-test checks matTiff still writes. `tools/ref/ij/IJRef.java`
is the same readout from ImageJ itself, for where its jar may be run (not run in this repository's checks: the environment that
built them refused it). The same script measures (QUDI_SPEC Q.3): `jobs.json` beside the TIFFs names regions, and each is measured by
ImageJ's Measure written out from its source (its FloatStatistics' raw sums, OvalRoi's mask, PolygonFiller with float corners) and by
the same definitions in exact rationals, which ref-test judges Kurve's `ijMeasure` against. And it finds maxima and profiles
(QUDI_SPEC Q.4): `jobs.json` names each image's Find Maxima settings and lines, run through MaximumFinder and ProfilePlot written
out from ImageJ's source with its float arithmetic where it is float; ref-test judges `ijMaxima` and `ijProfile` against them,
exactly. `tools/ref/spot_fixtures.py` (QUDI_SPEC Q.5) writes a realistic NV scan in qudi's classic format into `tools/ref/qudi/nv/`
and `fixtures/spots.json`: six cases of Kurve's spot model worked out again from its definitions (seeds from ImageJ's port, windows,
groups, Poisson's maximum likelihood, splitting) with SciPy's least_squares; ref-test's `spotFit.*` judge `spotFit` against them.
`tools/ref/profile_fixtures.py` (QUDI_SPEC Q.6, corrected 23.12; OBJECTIVE_SPEC) reads a line across a scan again (the cells along a row or a
column, SciPy's map_coordinates of order 3 for a turned line, the mean across a width, each sample's error through the same weights), fits it
with SciPy's least_squares through those weights and the samples' covariance, on the NV scan, an edge in counts and noise-free spots between
the cells, and works out a confocal objective's widths from the scalar theory by quad: `fixtures/profile.json`, judged by ref-test's
`lineScan.*`, `besselJ1` (mpmath) and `confFwhm.*`.
`tools/ref/detect_fixtures.py` (FIJI_SPEC F.8a) is the detector of spots of a size written again in NumPy and SciPy, on made scans, on a real qudi
scan (`tools/ref/qudi/real/`, its source and licence in `SOURCES.md` there) and on the simulated one.
`tools/ref/shift_fixtures.py` (QUDI_SPEC Q.8) is the registration of two scans in NumPy, written from Guizar-Sicairos, Thurman and
Fienup (2008), on synthetic scans and a back scan of the NV scan: `fixtures/shift.json`, judged by ref-test's `regShift.*`.
`tools/ref/ij_display.py` (IMAGE_SPEC I.3) is ImageJ 1.54f's display of a 32-bit image written again in Python from its source (read as
text): LutLoader's tables (fire and ice from their 32 entries by its interpolate, spectrum by java.awt.Color.HSBtoRGB in float32), HiLo,
FloatProcessor.create8BitImage, FloatStatistics' 256 bins, ContrastAdjuster's Auto over twelve presses and its four sliders,
ContrastEnhancer's saturation, on eight matrices (the NV scan, empty cells, one value, a range of millions, thirds single precision
rounds, small counts, none); `fixtures/ij-display.json`. ref-test's `ijLut.tables`, `ijHist.bins`, `ij8.index`, `ijAuto.range`,
`ijEnhance.range` and `ijBC.sliders` must be exact.
`tools/ref/ij_process.py` (IMAGE_SPEC I.5) is ImageJ 1.54f's Process menu on a 32-bit image written again in Python from its source,
float32 where Java computes in float and Python's float where it computes in double: FloatProcessor.filter3x3 (Smooth, Sharpen, Find
Edges), GaussianBlur (makeGaussianKernel, convolveLine, and past σ 8.5 its down- and upscaling), RankFilters (makeLineRadii, the padded
cache, Mean and Variance from its double sums kept as it keeps them, Minimum, Maximum, the NaN-aware Median), UnsharpMask,
BackgroundSubtracter (the rolling ball, shrunk and enlarged, and the sliding paraboloid with its corners), Math, and Kurve's own empty
cells left out, on eight images and 122 operations; `fixtures/ij-process.json`. ref-test's `ijProcess.*` (filter3x3, gauss, unsharp,
rank, bg, math, skip) count the cells that differ and must be 0.
`tools/ref/ij_threshold.py` (IMAGE_SPEC I.6) is ImageJ 1.54f's AutoThresholder (its sixteen methods and bilevel; Java's int arithmetic
where it has it, numpy's float64 for its doubles so a log of 0 is −∞) and setAutoThreshold of a 32-bit image (resetMinAndMax,
create8BitImage, the byte histogram, scaleAndSetThreshold), written again from the source, on 32 histograms and four images;
`fixtures/ij-threshold.json`. ref-test's `ijThreshold.methods` and `.levels` count the cases that differ and must be 0.
`tools/ref/ij_particles.py` (IMAGE_SPEC I.6) is ImageJ 1.54f's Analyze Particles written again from its source: ParticleAnalyzer's scan
and fill, Wand.autoOutline (threshold and legacy mode), PolygonFiller, FloodFiller.particleAnalyzerFill, getTracedPerimeter,
EllipseFitter, FloatPolygon.getConvexHull, Roi.getFeretValues and Analyzer's circularity, AR, Round and Solidity, on four images
(shapes with a hole and a particle inside it, a diagonal line, a pixel, one on the edge; Poisson spots; a smoothed random field; cells
2 by 0.5 with empty cells) and 18 settings (holes, edges, sizes, circularity, ranges from below and between): 244 particles;
`fixtures/ij-particles.json`. ref-test's `ijParticles.cells` (count and cells, exact), `.shape` (1e-14) and `.stats` (1e-14).

`tools/ref/ij_scalebar.py` (IMAGE_SPEC I.7) is ImageJ 1.54f's Scale Bar, its numbers and its composite written again from its source:
ScaleBar's computeDefaultBarWidth, Utils.round and getDigits and the positions of the bars, the text and the boxes; IJ.d2s as
DecimalFormat with half-even rounding (Python's Decimal of the double); CompositeImage's COMPOSITE mode through
ImageProcessor.updateComposite with Java's int arithmetic, the tables from `fixtures/ij-display.json`. It writes
`fixtures/ij-scalebar.json`; ref-test's `ijScaleBar.numbers`, `ijScaleBar.bars` and `ijComposite.colours` (exact).
Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_scalebar.py`.

`tools/ref/ij_edit.py` (FIJI_SPEC F.14) is ImageJ's Custom Filter and Edit's Invert, Fill, Clear and Clear Outside, on the ports of ij_fft.py, ij_montage.py and ij_read.py, into
`fixtures/ij-edit.json`; ref-test's `ijEdit.<operation>` and `ijCustomFilter.cells` (every cell, exact), and outside ImageJ `ijCustomFilter.numpy`.

`tools/ref/ij_fft.py` (FIJI_SPEC F.2) is ImageJ 1.54f's Process › FFT written again from its source in NumPy's float32: FHT (its tables,
dfht3, the 2D transform by rows and columns with Bracewell's step, the power spectrum scaled 1–254), FFT's padding with the mean, its
masks drawn on the spectrum and smoothed, the inverse; FFTFilter's bandpass with stripes; FFTMath's correlate, convolve and deconvolve.
`fixtures/ij-fft.json`; ref-test's `ijFFT.<output>` and `ijFdMath.<operation>` (every cell, exact), and outside ImageJ `ijFFT.numpy` (the
raw power spectrum against NumPy's fft2) and `ijFFT.axes` (against fftfreq).
`tools/ref/ij_binary.py` (FIJI_SPEC F.3) is ImageJ 1.54f's Process › Binary written again from its source: ByteProcessor's ERODE and
DILATE with their edges, BinaryProcessor's outline and skeletonize (its two tables), Binary's fill and median, EDM's makeFloatEDM, and
MaximumFinder on the distance map (trueEdmHeight, the analysis of the maxima, make8bit, cleanupMaxima, the watershed with its fate
table, cleanupExtraLines) for Ultimate Points, Watershed and Voronoi, on thirteen masks (discs touching and apart, a ring, a line,
smoothed random fields, points, a chain, empty cells, a row, a column, 2 × 2, full and empty) and 24 settings. `fixtures/ij-binary.json`;
ref-test's `ijBinary.<operation>` (every cell, exact), and outside ImageJ `ijBinary.scipy` (Erode, Dilate, Fill holes and Outline against
SciPy's binary morphology) and `ijBinary.edt` (the distance map against distance_transform_edt below 13 cells, where ImageJ's is exact).
Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_binary.py`.

`tools/ref/ij_process2.py` (FIJI_SPEC F.4) is the rest of ImageJ 1.54f's Process menu and its Image Calculator written again from its
source: java.util.Random in Python's integers (setSeed, next, nextDouble, nextGaussian with fdlibm's `__ieee754_log`, which StrictMath.log
is, written out; V8's Math.log gives the same on 202 000 values, glibc's differs on 7 % of them), FloatProcessor.noise, SaltAndPepper,
filter3x3's CONVOLVE with Shadows' eight kernels, Convolver.convolveFloat, RankFilters' TOP_HAT, OUTLIERS (getMedian's guess carried along
the line), REMOVE_NAN and DESPECKLE, FloatProcessor's SET, ByteProcessor's and ShortProcessor's AND, OR, XOR, and FloatBlitter's thirteen
modes over the top left min(W) × min(H); on eight images (a field with gaps, its axes falling, photon counts with hot and dead pixels, an
8-bit picture, a 16-bit image, a row, a column, an image almost empty) and 28 pairs of matrices. `fixtures/ij-process2.json`; ref-test's
`ijProcess.<operation>` and `ijCalc.<operation>` (every cell, exact), and outside ImageJ `ijProcess.scipyConv` (Convolve against SciPy's
correlate in double, ImageJ's convolution turning no kernel round), `ijProcess.scipyMorph` (Top Hat against grey_opening and grey_closing
over ImageJ's circle) and `ijProcess.scipyMedian` (Despeckle against the 3 × 3 median_filter).
Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_process2.py`.

`tools/ref/ij_transform.py` (FIJI_SPEC F.4) is ImageJ 1.54f's Image › Transform › Rotate, Translate and Bin and Image › Adjust › Canvas
Size written again from its source: FloatProcessor.rotate (NONE, BILINEAR with the private getInterpolatedPixel and its NaN rule, BICUBIC
with FloatProcessor's own getBicubicInterpolatedPixel and the bilinear edge), cos and sin correctly rounded by mpmath at 40 digits, the
enlarged canvas by Rotator.enlargeCanvas and RoiRotator (the rectangle's corners turned about its middle and rounded to float, the
bounds rounded), CanvasResizer's nine positions in Java's int division, ImageProcessor.translate (whole offsets or NONE by getPixel, else
getPixelInterpolated: BILINEAR 0 within a cell of the right and bottom edges, BICUBIC), Binner's AVERAGE, MEDIAN (its own), MIN, MAX and SUM
in float, and Kurve's true median beside; every result with its X and Y as Kurve's kind places them. 6 images (a field with empty cells,
falling axes, photon counts, 2 × 2, 3 × 5, one column), 65 operations, written to `fixtures/ij-transform.json`; outside ImageJ, a smooth
field rotated and moved by SciPy's ndimage.rotate and shift (order 1) and binned by NumPy's block means, compared where the point taken
from lies a cell inside the edges. Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_transform.py` (needs mpmath beside NumPy and SciPy).

`tools/ref/ij_stacks.py` (FIJI_SPEC F.5) is ImageJ 1.54f's Image › Stacks › Z Project (ZProjector's six methods on 32-bit slices, from a
first slice to a last) and Plot Z-axis Profile (ZAxisProfiler: FloatStatistics' mean over the selection, or a straight line's samples'
mean), written again from its source in Python, NumPy's float32 where Java's is float, the selections by `ij_read.py`'s OvalRoi and
PolygonFiller on a calibration made from the case's axes (steps that are powers of two, so the TIFF's rational is exact). Kurve's rule
is applied as Kurve applies it: where a slice is empty, Sum, SD and Median leave the cell empty, and with skip are worked out over the
slices with a value. Seven stacks (a field with empty cells, falling axes, photon counts in z, two slices near a million, values near 3e7
and 5e5 whose SD's sums cancel, a column), 61 projections and 17 profiles, into `fixtures/ij-stacks.json`; ref-test compares every cell
and mean exactly. Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_stacks.py` (needs NumPy and Pillow, for ij_read).

`tools/ref/ij_montage.py` (FIJI_SPEC F.5) is ImageJ 1.54f's FloatProcessor.resize (nearest, bilinear, bicubic, resizeLinearly), resize with
averaging (downsize, downsize1D, DownsizeTable), MontageMaker.makeMontage2 and Slicer's resliceRectOrLine with getSlice, written again from
its source in Python (NumPy's float32 where Java's is float; the bilinear and bicubic interpolation `ij_transform.py`'s, checked in F.4).
Six images (a field with empty cells, spots, 3 × 5, a column, a row, 2 × 2): 252 resizes, 20 montages and 66 reslices, a reslice of no slice
kept as one Kurve must refuse, into `fixtures/ij-montage.json`; ref-test compares every cell exactly. Usage: `PYREF=$SC/pyref python3.13 -I
tools/ref/ij_montage.py` (needs NumPy and mpmath, for ij_transform).

`tools/ref/ij_tools.py` (FIJI_SPEC F.6) is ImageJ 1.54f's Wand (its three modes, a tolerance or a threshold), Plot Profile's samples along a
segmented or freehand line, PolygonRoi's lengths and the Angle tool's degrees, on four images (noise with empty cells, few levels, a ring
with an island and a line a cell wide, 3 × 2), into `fixtures/ij-tools.json`; SciPy's label, binary_fill_holes and map_coordinates beside.
Usage: `PYREF=$SC/pyref python3.13 -I tools/ref/ij_tools.py`.

`tools/ref/ij_select.py` (FIJI_SPEC F.6, its second half) is ImageJ 1.54f's Edit › Selection written again from its source, on 25 selections
of a 34 × 28 image (rectangles, ovals, polygons, areas drawn by hand and traced, composites, lines, points), 503 commands, and 48 random masks
for Create Selection, into `fixtures/ij-select.json`. The ovals' outlines and the composites turned or scaled are the JDK's own java.awt.geom's,
by `tools/ref/ij/AwtRef.java` (Kurve's, no ImageJ class in it), so it needs `java`; SciPy's label counts a mask's outlines. Usage: `PYREF=$SC/pyref
python3.13 -I tools/ref/ij_select.py`.

`tools/ref/plot2_fixtures.py` (PLOT2_SPEC 7.1) is the charts of categories' numbers: each category's mean against exact rationals, its
SD and SE, the t interval by SciPy, the median and quartiles (NumPy's linear) and the median's interval from the order statistics as
the sign test gives it; the pies' shares and slices' ends from exact sums. `fixtures/plot2-cats.json`; ref-test's `catSummary.values`,
`.order` and `pieSlices`.
`tools/ref/plot2_stats.py` (PLOT2_SPEC 7.2) is the statistical charts': the control charts' constants d₂ and d₃ from the range's
distribution in mpmath at 24 digits (d₂ one integral, E[R²] = ∫ 2w P(R > w) dw by Gauss–Legendre panels at two orders agreeing to
1e-17; Φ at each node worked out once for every n), c₄ by the gamma function, checked against Montgomery's table; eleven charts written again from Montgomery (2019) with the
rules in plain Python; Pareto by pandas; Bland and Altman (1999) in NumPy; statsmodels' `combine_effects` (τ² truncated at 0 where
statsmodels leaves it below, as DerSimonian and Laird do, and its table asked for the level); Q–Q plots with the Weibull and gamma
fitted at 30 digits (SciPy's fits, a few parts in 10⁵ short, a check), the quantiles and the band by SciPy. `fixtures/plot2-stats.json`
(the constants kept as they come in `fixtures/.ctrl-const2.json`, so a run cut short starts where it stopped); ref-test's `ctrlConst`,
`ctrlChart.limits`, `.rules`, `paretoOf`, `blandAltman`, `metaAnalysis`, `qqData.quantiles` and `.fit`.

`tools/ref/plot2_polar.py` (PLOT2_SPEC 7.3) is the polar graphs': a point (θ, r) as ρ·e^{iφ} from the definition in mpmath at 40 digits
(not Kurve's sines and cosines), every unit (degrees, radians, gradians), zero and direction, holes, sectors (across the zero too), a
turned zero and a box too small; the region fitted into the box from its arcs' extremes; the inverse by arg and |z|; the joins the
short way round in pieces of 3°. `fixtures/plot2-polar.json`; ref-test's `polarFrame`, `polarFwd` (pixels), `polarInv` (the arc off
in units of the radius, r along R(1 − hole) less its last bit), `polarJoin`; the fuzzer's `polarFlat` imports its functions.

`tools/ref/plot2_ternary.py` (PLOT2_SPEC 7.4) is the ternary graphs': each row's parts over their exact sum, its place the corners
weighted by them in mpmath at 40 digits, checked there against python-ternary's projection as its source writes it (written out, not
run); the grid lines and ticks from their definitions, the inverse by areas; fractions, percentages, counts of any size, parts from
1e-200 to 1e200 and the rows with no place. `fixtures/plot2-ternary.json`; ref-test's `ternFrame`, `ternFwd`, `ternGrid`, `ternInv`; the
fuzzer's `ternFlat` imports its functions.

`tools/ref/plot2_vectors.py` (PLOT2_SPEC 7.5) is the arrows' and radar charts': an arrow's end from its point, angle (degrees or radians,
of many turns) and length at a scale, its head's corners, in mpmath at 40 digits; a radar chart's frame and each value's corner along
its spoke, none outside the range. `fixtures/plot2-vectors.json`; ref-test's `vecEnd`, `vecHead`, `radarPlace`; the fuzzer's `vecFlat` and
`radarFlat` import its functions.

ImageJ's own readout, where its jar may be run:

```sh
javac -cp ij.jar -d /tmp/ijref tools/ref/ij/IJRef.java
echo "open /path/to/file.tif" | java -Djava.awt.headless=true -cp ij.jar:/tmp/ijref IJRef
```

## The fuzzer

```sh
PYREF=$PYREF python3.13 -I tools/ref/diff-fuzz.py [seed] [cases per function]
```

Makes random inputs from a seed (values spread over many orders of magnitude, edges, ties), runs
each through Kurve's function (one `node tools/ref/run.mjs` for all of them) and through SciPy,
and reports every case past its tolerance with the seed that makes it again. It ends 1 when
something failed.

`tools/ref/graph_fixtures.py` (COVERAGE_SPEC C.9) draws 13 graphs with matplotlib into `tools/ref/graphs/` (three sizes, turned, skewed, logarithmic, with a grid, dashed in a
JPEG, symbols) and writes where every tick and every curve lies in them, by matplotlib's own transforms: what Kurve reads back is judged in pixels.

`tools/ref/row_fixtures.py` (COVERAGE_SPEC C.10) works each row's statistics and t tests out in exact fractions and 50 digits, p adjusted by statsmodels (`fixtures/rows.json`).

`tools/ref/life_fixtures.py` (COVERAGE_SPEC C.12) works survival curves out in exact fractions and Weibull fits in 40 digits, statsmodels and SciPy's `CensoredData` beside them (`fixtures/life.json`); the fuzzer imports it.

`tools/ref/decimate_fixtures.py` (COVERAGE_SPEC C.13) decimates with SciPy's filter functions, the filter of odd order (`fixtures/decimate.json`).

`tools/ref/dist2_fixtures.py` (COVERAGE_SPEC C.11) counts with `numpy.histogram2d` and sums the kernels in 80 bits, with SciPy's `gaussian_kde` beside them to 1e-11 (`fixtures/dist2.json`).

## Adding a function

1. Its cases in `make-fixtures.py` (from a fixed seed), and the file made again.
2. Its target in `TARGET` in `ref-test.mjs`, and its check there.
3. Its generator in `diff-fuzz.py`.
4. A new function of Kurve is called through `run.mjs` by its name: nothing needs listing.
