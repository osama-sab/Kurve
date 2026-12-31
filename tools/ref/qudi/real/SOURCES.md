# Real confocal scans

Files somebody measured, kept as they were published, to try Kurve on what instruments write (FIJI_SPEC decision 9). Each keeps its
licence; files without one that allows it are not kept here.

- `20230330-1113-04__confocal_xy_image_1.dat`: qudi's classic confocal image, 100 × 100 cells over 10 µm at 10 ms a cell, from the test
  files of [qudi-hira-analysis](https://github.com/dineshpinto/qudi-hira-analysis) (`tests/data/Confocal/`, commit
  `41f82061d7565001ea0f1c125d450f561ea09136`) by Dinesh Pinto and contributors, Apache License 2.0
  (`LICENSE-qudi-hira-analysis.txt`). Unchanged. What the sample is, its publishers do not say: a structure that glows, with brighter
  places on it.
- `nanopillars-250x250.txt`: nanopillars etched in diamond, some with single nitrogen-vacancy centres, a confocal map, 80 nm and
  50 ms a cell; its values are counts a cell (they scatter as counts do: a variance of 1.05 to 1.29 times the mean). From *Dataset for: Medusa 84 SiH - A novel high Selectivity Electron Beam Resist for Diamond Quantum Technologies* by
  Oliver Roman Opaluch, Sebastian Westrich and Elke Neu ([doi:10.5281/zenodo.14976451](https://doi.org/10.5281/zenodo.14976451), 2025),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: cut from `XY-Scan/ConfocalMicroscopy_XY_Scan.txt` (625 × 625 cells) to its rows 71 to 320 and
  columns 46 to 295, and written as whole numbers, which its values are. Not a qudi file: a table of numbers.
