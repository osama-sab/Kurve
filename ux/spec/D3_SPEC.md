# 3D graphs (PLOT2_SPEC 7.8)

The last slice of wave 7 (`PLOT2_SPEC.md`), written when it started (03.12), under the rules of `QUALITY_SPEC.md` §3: a
flow first, the document's rules after every save, one rule in one place. What Origin's 3D graphs draw that Kurve does not:
a matrix as a surface, points in three dimensions, the waterfall of a series in depth; each turned by dragging, and written
out as a figure. PLOT2_SPEC's decision 8 stands ("3D is drawn by Kurve"); this spec says how.

Origin's documentation is refused here as for the rest of the wave; what follows rests on its help as remembered, with the
points to check in Origin marked *(to confirm)*: [3D graphs](https://www.originlab.com/doc/Origin-Help/3D-Graphs),
[3D surface](https://www.originlab.com/doc/Origin-Help/3D-Surface), [3D scatter](https://www.originlab.com/doc/Origin-Help/3D-Scatter),
[3D waterfall](https://www.originlab.com/doc/Origin-Help/3D-Waterfall).

## How Origin does it

- **Surfaces** of a matrix (or of X, Y, Z columns, gridded first): coloured by Z through a colour map, with a mesh, as a
  mesh alone, or flat; the contour map or its lines projected on the floor or the walls; holes where a value is missing;
  lighting and transparency *(the lighting left out)*.
- **3D scatter** from three columns, symbols coloured by Z or a fourth column, drop lines to a plane, error bars in Z.
- **3D waterfall**: each column a trace at its place along Y, filled down to the floor or not.
- **The frame**: a box with three axes, its back walls and their grid; the axes' numbers on the edges nearest the viewer;
  turned by dragging with the rotate tool or by the angles typed; orthographic or perspective; the box's proportions set.
- **Exports**: vectors where the graph can be, an image where it is too large *(to confirm)*.

## Decisions

1. **3D is a layout.** `g.plot.layout` `"3d"`, as pie, polar and ternary are: one box with three axes. What is drawn in it
   comes from what the graph has: a matrix's graph draws its matrix as a surface; a curve with a third column (`zcol`, the
   Z of Plot setup's roles, as the map from X, Y, Z reads it) draws its points in three dimensions, as symbols, a line or,
   for a `tmap` curve, the surface through them (Delaunay's triangles, as the map already makes); a curve without one is a
   trace of the series' waterfall, at its place along Y (`mapRows`: its order, or the series variable at real spacing, as the
   heat map's side). No new kind of graph object: a 3D graph is a graph like any other (templates, figures' panels, saved
   styles, the Explorer and undo know it already).
2. **The view is two angles.** Azimuth (about the vertical axis, from +X towards +Y) and elevation (above the floor), in
   degrees, matplotlib's convention and its default view (−60°, 30°); orthographic, or with perspective (a viewer three
   times the box's half diagonal from its centre). Elevation from −90° to 90°; no roll. The box keeps its size while it is
   turned about the vertical: across, the circle about its floor fills the plot area; up, that circle's tilt and the box's
   height (as built: a sphere about the box, planned first, left two fifths of the area empty at the first view). While it is
   dragged the fit of the drag's start is kept, so nothing breathes under the pointer. Its proportions (`asp`, X : Y : Z, 1 :
   1 : 0.75 by default) are the box's, not the data's.
3. **The painter's algorithm, stated.** Every primitive (a surface cell as a quadrilateral, split along a diagonal into two
   triangles when its projection folds; a segment of a line; a symbol; a trace's curtain) is drawn back to front by the depth
   of its centre, ties kept in their order. It is exact for a surface seen from one side and for parallel traces, and close
   for crossing ones (as matplotlib's and, as remembered, Origin's). A cell is coloured by the mean of its corners.
4. **Drawn on screen to a canvas, out as vectors to a budget.** On screen the primitives go into a canvas inside the graph's
   SVG (a `foreignObject`), so turning redraws no element but one. An export writes them as SVG polygons and paths up to
   40 000 (PARITY decision 7, PLOT2 decision 8), past that the surface as an image inside the vector file (SVG, PDF, EPS),
   said in the export's message; lines, symbols, the box and every text are vectors always.
5. **Turned by the pointer and the keys.** A drag on a 3D graph turns it (in the Zoom and Pan tools: a 3D graph has no box
   zoom or pan), Shift holding it to steps of 15°; the arrow keys turn it by 5° (Shift 15°), 0 or a double click goes back
   to the default view; the angles are typed in the Format pane and the graph's 3D menu. A turn is one undo step, saved when
   the pointer is let go; while it is held only the drawing changes. Past 160 000 cells (20 000 until 23.12, *Large surfaces*) a
   surface is drawn from every k-th row and column while it is turned (k the least that keeps it about there), whole when let go,
   said in the status bar.
6. **The axes are read where they are seen.** Numbers on the floor's two edges nearest the viewer (X and Y) and on the
   vertical edge furthest left on the screen (Z), each a round step (`niceTicks`) of its range, as many as the edge has room
   for on the screen, its title beyond them set along the edge, upright (as built: titles first set level took the width a
   phone has); the box and the labels fitted together so every number and title is on the graph (`d3Fit`), the box moved
   from the middle only when they need it; the three back walls (those facing away) filled with the plot's background and their grid at those steps; the
   front edges of the box drawn over everything, or only the back ones, or none (`box` `full`, `back`, `none`). The ranges are
   the data's, or typed (`ax.x`, `ax.y`, `ax.z` `min`, `max`); what lies outside a typed range is left out (a cell with a
   corner outside, a point, a segment), not clipped.
7. **A surface's look.** Coloured by Z through the graph's colour map at the map's colour range (`matRng`, else the sheet's
   display, else its values'), with a mesh over it, or a mesh alone with the hidden lines taken away (its cells filled with the
   plot's background), or see-through lines; the floor below it carries the contour lines (at the map's levels, coloured) or
   the colour map itself, drawn under everything when the floor is seen from above and left out from below. A colour bar
   beside the box as for a map.
8. **Points in depth.** A 3D scatter's symbols in the curve's colour or coloured by Z through the colour map (`zcolor`),
   with drop lines to the floor (`drop`); a curve drawn as a line joins its points in 3D, in the order its line would join
   them in 2D. A waterfall's traces drawn as lines, filled down to the floor in their colour lightened (`fill`).
9. **The readout everywhere** (PLOT2 decision 9): under the pointer, the frontmost thing: a surface's cell (its X, Y and Z,
   bilinear from the corners at the point found by inverting the cell's projection), a point (its X, Y, Z and row), a trace's
   point (the column's name, X and value). The status bar's statistics of a selected curve are unchanged.
10. **What is left out**: lighting and shading, transparency, 3D bars and pies, walls' projections (only the floor), log or
    other scales on a 3D axis (linear only, said if the graph had them), error bars in 3D, a range zoomed by the pointer (the
    ranges are typed), several 3D panels sharing a view.

## The data model

- `g.plot.layout` `"3d"` (in `LAYOUTS` and `KIND_LAYOUTS`; a matrix's graph keeps it, as polar).
- `g.plot.d3 = {az, el, persp, box, surf, proj, drop, zcolor, fill, asp}`: `az`, `el` degrees (−60, 30); `persp` boolean;
  `box` `full` | `back` | `none`; `surf` `map` | `mapmesh` | `mesh` | `lines`; `proj` `none` | `lines` | `map`; `drop`, `zcolor`,
  `fill` booleans; `asp` `[ax, ay, az]` each 0.2 to 3. Read through `d3Opts(cfg)`, junk read as the defaults. In `FMT_KEYS` (a
  saved style and a template carry the view and the look).
- `ax.z` the Z axis (`title`, `min`, `max`, the style keys of `FMT_AX`), in `AX_ALL`; `TPL_AXDROP` drops its title and range as
  for every axis.
- A curve's third column is `series[id].zcol` (as now); Plot setup's kinds `surf3`, `scatter3`, `line3` and `wfall3` (each
  `layout: "3d"`; `scatter3` and `line3` need a Z, `MORE_KINDS`), the matrix's menu *A 3D surface*.

## The pure part

`==D3:START/END==`, a block of its own after MV (loaded by `tools/ref/run.mjs`, the compute worker not needing it):
`d3Basis(az, el)` (the screen's right `r`, up `u` and towards the viewer `e`, unit vectors in the box's coordinates),
`d3Frame(o, L, T, pw, ph)` (`o` the options with the data's ranges; the box's half sizes from `asp` scaled so its half
diagonal is 1, the scale `k` that fits the unit sphere into the plot area, the centre; `{k, cx, cy, B, hs, rg, persp, D}`),
`d3Norm(F, x, y, z)` (a data point to the box's coordinates, −hs … hs), `d3Proj(F, u, v, w)` (`[sx, sy, depth]`, perspective
when asked: s = D/(D − depth)), `d3Fwd(F, x, y, z)` both, `d3Edges(F)` (which edges carry the numbers, which walls are at the
back, which box edges are in front), `d3Cells(F, X, Y, Z, nx, ny, step)` (the cells as quadrilaterals or folded pairs of
triangles with their depth, colour value and corner indices), `d3Order(prims)` (the painter's order: by depth, ties by
index), `d3Flat` (the bench's: places and depths flat). Pure, so the bench reads it against NumPy.

## Slices

**7.8a The box and surfaces.** The layout, the frame (projection, the box, its walls and grid, the three axes' numbers and
titles), a matrix's surface in its four looks with the floor's projection and a colour bar, turned by dragging and the keys,
perspective, the readout on a cell, the graph's 3D menu and the Format pane's Layout page, *A 3D surface* from a matrix's
menu and Plot › Plot a matrix, exports by the budget. **Checks**: the flow `tools/flows/d3.mjs` (a scan imported, drawn as a
surface from the matrix window, turned by dragging and keys, made a mesh with the contours under it, a range typed, perspective,
exported to SVG and PDF, undone, a reload, 390 px); `tools/plot2-drive.mjs` 7.8 (each corner's place on the screen against the
formulas, the order against a depth sort, a folded cell split, a missing cell a hole, the budget, junk from storage); the bench
against NumPy (rotation matrices composed, 1e-12 of a pixel).

**Done 03.12**, as above, with these changes of plan: the box's size by the circle about its floor (decision 2) and fitted with
its labels; titles along their edges (decision 6); with a projection on the floor, the floor half the values' height below them
unless Z's range is typed (a surface over the whole floor hid its own contours); while turned, the cells drawn without the strokes
that hide their seams. Measured: places within 2.3e-13 of a pixel and depths within 3.3e-16 of 40-digit mpmath on 20 views (the
fuzzer 1.05e-15 of the largest coordinate), every cell's corners within 1.3e-13 of a pixel, which cells fold as the reference says, the
order never behind; a surface of 201 × 201 drawn in 84 ms, turned at 20 ms a frame. Its flow found a matrix's graph that could not be
exported (or copied as a picture) in a project with no column: the exports asked the active column for points (`graphDrawable`).

**7.8b Points and traces in depth.** 3D scatter from X, Y, Z columns (symbols, coloured by Z, drop lines, a line in 3D), a
`tmap` curve's surface through its points, the waterfall of a series (traces at their order or the series variable, filled or
not), Plot setup's kinds, the readout on a point. **Checks**: the flow grown (three columns of a sample plotted as a 3D scatter
from Plot setup, coloured by Z, drop lines, a series of spectra as a waterfall at the series variable, a reload); the drive's
section grown; the bench's projection of points.

**Done 03.12**, as above, with these additions: a curve without a Z column on a graph of points left out and said (decision 8's
one rule: points or traces, not both); the waterfall's Y named by its columns in their order; Plot › Plot the selected columns'
*3D points* and *3D waterfall*; the readout and the right-click on a point or a trace; while turned, round symbols of one colour one
path (20 000 points 30 ms a frame, 116 before). The bench's places already put scattered points in data units through `d3Fwd`
(`d3Flat`, within 2.3e-13 of a pixel), and the drive checks every symbol, drop line and trace against `d3Fwd` to 1e-9 of a pixel. Its
flow found Plot setup marking a column ticked as Z for a 3D kind as a colour: which kinds read a third column as Z is one rule now
(`psuTm`).

## References

| What | Outside reference | Tolerance |
|---|---|---|
| projection | the rotation `R = Rx(el − 90°)·Rz(−az − 90°)` composed by NumPy, applied to the box's corners and to random points, then the plot area's scale; perspective by its own formula | 1e-12 of a pixel |
| painter's order | a depth sort of the primitives' centres by NumPy (`argsort`, stable) | exact |
| surfaces | a matrix of a known function (a Gaussian, a saddle, a plane) drawn: each cell's corners at f(x, y), its colour value the corners' mean | 1e-12 |

`tools/ref/plot2_d3.py` → `fixtures/plot2-d3.json`; ref-test's `d3Proj`, `d3Order`, `d3Cells`; the fuzzer's `d3Flat`.

## Budgets

A surface of 200 × 200 cells drawn on screen in under 120 ms; turned at 30 frames a second (under 33 ms a frame, coarser while
turned past 20 000 cells); a 3D scatter of 20 000 points turned at 30 frames a second. `perf.mjs` gains each (7.8a: 84 ms drawn, a
frame turned 20 ms).

## Large surfaces

Added 23.12, from the user's report of memory running out. Past 40 000 cells (decision 4's budget; 20 000 while turned) no polygon is
made or kept:

- **`d3Pixels`** fills the cells straight into 32-bit pixels, two rows of vertices at a time. A pixel keeps the nearest depth, so the
  order of drawing no longer matters to what is seen, and a surface that folds in front of itself is right where the painter's order
  (decision 3) was only close. A cell is coloured by the mean of its corners, as before.
- **Narrow cells** (under four pixels wide) are filled a column of pixels at a time from the lowest to the highest place there, one pixel
  at least, so a peak one cell wide is not lost between the pixels' centres.
- **From the nearest to the farthest**, each column of pixels remembers the stretch already covered and skips what falls behind it. A
  noisy 2000 × 2000 scan took 7 s without this and 0.7 s with it. In perspective the order holds only with the eye outside the grid on
  both axes; elsewhere the depth alone decides.
- **On screen** it is worked out twice as fine and brought down (`d3Down`), so edges are smooth; in an export in bands of 4 million
  pixels, so a large figure needs no more memory than a small one.
- **The readout** reads which cell is in front at the pixel (`sc.hit`) and places its four corners again, where it searched every cell.
- **The mesh** is every k-th row and column, 5 px apart or more, each line hidden where the surface is nearer by more than a hundredth
  of the box, with an outline on the mesh that has no colours.

Many points (past 20 000): those hidden under others are left out (`d3Seen`), the rest kept as arrays, not objects, and laid into
pixels from masks of their shape (`d3Lay`). A line or a waterfall's trace keeps per half pixel what shows (`d3Thin`).

Checked: against the same surface drawn by polygons, from four sides, in `tools/mem-test.mjs` (inside its outline under 1 % of the
pixels off by more than a quarter of the scale; the readout's cell the same or beside it at 95 % of places). Measured, before and after:

| | memory beyond the data | drawn | a frame turned |
|---|---|---|---|
| 2000 × 2000 cells | 770 → 1 MB | 15 400 → 700 ms | 21 → 70 ms (eight times the cells) |
| twelve graphs of 512 × 512 | 108 → 2 MB | 860 → 60 ms each | 20 → 12 ms |
| 300 000 points | 66 → 28 MB | 1020 → 330 ms | 790 → 100 ms |
