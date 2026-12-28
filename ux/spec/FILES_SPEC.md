# Files as instruments write them (PARITY_SPEC wave 9)

The user's remark of 12.12, after D.13's loop was designed: *"This also means we have to improve the import wizard engine,
since files come in different formats."* A loop reads every file it is given with no one watching, and puts the files' header
fields in its figures' labels (DESKTOP_SPEC D.13, point 8). So every file must be read the same way every time, its header
whole, and a file that does not read as the loop expects must be refused in words, never read wrongly.

Wave 9's spec was to be this file, with readers of scientific formats (MATLAB, NetCDF, HDF5). Those stay (slices 9.1 to 9.5,
below), after the instruments' own files, which come first because the loop needs them and every user meets them.

## 1. What breaks today (measured 12.12)

Spectrometers' text exports, written by hand in their makers' forms, through `analyzeFile` (the probe's cases become
`parser-test.mjs`'s in F.1; the user's own Andor file read too, and read well):

| File | Read | Lost |
|---|---|---|
| Andor Solis, header first (the user's Nr1.asc) | 2048 rows, 23 fields | nothing (two fields with no value) |
| Andor Solis, header after the data (another export setting) | 200 rows | **every field**: only the lines before the data are read |
| Ocean Optics, OceanView | 200 rows, 11 fields | nothing |
| Horiba LabSpec (`#Laser (nm)=⇥532.17`) | 200 rows, 5 of 8 | *Temperature (°C)* and *Range (cm-¹)* (a name with °, µ, ¹ or ä is not a name: `\w` is ASCII), and the last line, *Date*, **taken for the columns' names** (a key and a value split by a tab look like two names; a field since 15.12: a line whose first cell ends in = or : is not the names) |
| German software (`Belichtungszeit (s): 0,5`) | 3 of 5 | *Temperatur (°C)*, *Länge des Spalts (µm)* |
| Sections (`[Detector] Temperature`, `[Laser] Temperature`) | 3 fields | the second *Temperature*; the section names |
| Fifty fields | 40 | the last ten, silently (`parseMeta` stops at 40) |
| A name longer than 48 characters | 0 | it, silently |
| A file in Windows-1252 (`Temperature (°C)` as written by older Windows software) | | ° becomes � (read as UTF-8) |
| UTF-16 without a byte-order mark | | every second character a NUL: unreadable |

And a field's value is kept as written: *Tue Dec 8 10:37:21.408 2026* is not a date to Kurve (`timeOf` reads year-first dates
only), nor *1,09* a number unless the reader of the moment (`metaParse`, the series variable's) tries it.

<a id="1-columns"></a>**The columns, measured 15.12** (the user's report: several `.txt` files imported into workbooks, some came in with a
column of 1, 2, 3… in place of their X). The data block and the X were guessed wrong, each fixed the same day as a class (CLAUDE.md,
the roadmap's 15.12): a header of names and values longer than a short scan taken for the data, or run into it and its first column
made text; its last line taken for the names; an index (Pixel, LightField's Column) taken for X; an X swept there and back taken for
a curve; a point in one column of a decimal-comma file (Andor's counts, *229.053*) read as thousands, and a wavelength to three
decimals with a comma the same; one instrument's files read differently in one run; a file with no X given a column of row numbers.
Each column now takes its own decimal mark (`cdec`), which is part of F.3; the files of one layout in a run are read alike, which F.4's
reading kept by name will do for files read on different days. Still open: a header of more than 300 lines, a header of numbers and
numbers longer than the data, an X in no order at all.

<a id="1-real"></a>**Real files, measured 28.12.** The cases above were written by hand. Some 90 files published with papers under open licences (Zenodo:
Raman, photoluminescence, UV-Vis, infrared, X-ray diffraction, electrochemistry, circuit simulation) were then read as Kurve reads
them. Most tables without a header came in right. Of those with one, almost none kept it:

| File | Read | Lost or wrong |
|---|---|---|
| B&W Tek Raman (`intigration times(ms);10000`, 88 lines) | 2048 rows | **every field** (a name and a value split by the file's own delimiter); wavenumber and Raman shift taken for curves |
| Cary UV-Vis and fluorescence (a method log for each sample after the data, 840 lines) | the rows | **every field**; **the samples' names**, one row above *Wavelength (nm), Abs*: eleven curves all called *Abs* |
| Rigaku `.ras` (370 header lines) | **40 rows of the header** | the data (6 000 points): only the first 300 lines were looked at |
| Rigaku `.asc` (`*DATE⇥⇥=  19-Jul-24`) | four columns of counts | every field; X, which the header gives by its start and step |
| Gamry `.DTA`, BioLogic `.mpt` | the rows | the names (*Pt, T, Vf* over *#, s, V vs. Ref.*; one name fewer than the data's cells) |
| WITec (`Integration Time [s]:` under two headings) | | the headings, the second time, the units (Windows-1252) |
| A LabRAM file with its sample described in sentences (`#sample under flux of He + 1350 Pa D2O`) | the rows | the sentences |
| A particle sizer (`Temperature of the Holder,25.0,°C`) | the longest of its three tables | every field; the other two tables, without a word |

## 2. Decisions (proposed 12.12, 1 and 2 made precise 28.12)

1. **A header is every line that is not data**, before the data and after it, each line a field when it reads as `name: value`,
   `name = value`, `name⇥value` or `##NAME=value`. A line just before the data is the columns' names only when it has as many
   parts as the data has columns and none of them is a name followed by `:` or `=` with a value, or when the data's columns
   then have no names at all and the parts read as names (*Wavelength⇥Intensity*).
   Made precise by the real files (28.12): a field is `name: value` or `name = value` (a colon between two digits, *10:37*, is no
   separator, nor one in *C:\* or *http://*); a name and its value in the file's own cells (`Exposure;10`, `Holder,25.0,°C`: the
   unit joins the number); a name and a value set apart by three spaces or more; several on one line, tab or semicolon between them.
   A line that is none of these but says something in words is kept too, under *Notes*. **A row of the table's own shape above the
   data belongs to the columns**: the names; the units under them; the samples' names over names that repeat (*Fe2 No Tamp* over
   *Abs*: the curve is *Fe2 No Tamp*, in Abs); a labelled row (*Concentration, 0.1, 0.2, 0.5*), a field of each column with its own
   value. A part of the header headed by a column's name (Cary's log of each sample) is that column's; what every column's part
   says alike is the file's. What is not read (another table after the data) is counted and said.
2. **A name is any text**, in any script, up to 200 characters; a value up to 2000. A section (`[Laser]`, `#[Detector]`,
   `<Section name="Laser">`, a heading with a colon after an empty line) is kept: the field is *Laser › Temperature*; one that only says that
   this is the header (*Header*, *General*) is not. The same name twice in one section: the second is
   *Temperature (2)*, unless it says the same. No silent limit: past 2000 fields the rest are dropped and the import's findings say how many.
3. **A value is kept as written and read once, one way, for everyone** (`fieldValue(text, dec)`): a number when the whole value
   reads as one by the file's own decimal mark (`toNumber`), with a unit after it kept apart (*1,09 s*: 1.09 and *s*); a date
   and time in the forms instruments write (ISO; *Tue Dec 8 10:37:21.408 2026*; *08.12.2026 10:37*, dots meaning day first;
   *12/08/2026*, slashes, by the part that goes past 12 anywhere in the file or its siblings, else with AM or PM the month first, else the day first, and
   said, changed by one press: made precise 28.12, as text would have left a logger's column unplottable); else text. The
   series variable (`metaParse`), the worksheet's header rows (`wsMetaVal`), Plot setup's Group by a field and the loop's
   fields all read it, so a value never means one thing in one place and another elsewhere.
4. **The text's encoding is found, not assumed**: a byte-order mark; UTF-16 without one (a NUL in every second byte of the
   first lines); UTF-8 when the bytes are valid UTF-8; else Windows-1252. Said in the dialog when it is not UTF-8 (*Read as
   Windows-1252*), and chosen there by hand.
5. **A reading kept**, as Origin's import filters: the dialog's settings (delimiter, decimal mark, the first data line or how to
   find it, each column's use, names and units, the encoding, the X), saved by name in the project or the browser, and used
   again by the dialog, a drop and a loop. A file that does not read the same way is refused by name and reason (*Nr4.asc has
   3 columns; the reading expects 2*), never read another way in silence.
   Made precise 28.12: called *import settings* in the app; kept with the names of the files they are for (`*.asc`), so that the next ones are read so with
   nothing pressed, in place of a folder's own; a file that does not fit is then read as it is found, and that is said (its row, the dialog, the message of a
   drop), and left out by name and reason when the settings were chosen for them all; columns found by their names when the file has them, wherever they
   stand; a name and a unit given to columns the file leaves without; written in plain words (`"delimiter": "tab"`), so that a loop, a person or an assistant
   can write them, and what is wrong is said with what it can be.
6. **Instruments' own files, as people ask for them, each with the maker's own export beside it**: a native file is read only
   when the same acquisition exported as text by the maker's software gives the same numbers and fields. Andor's `.sif` first
   (the user's camera).
7. **A corpus of real files read on every change.** `tools/ref/files/`: files that may be published (published already under an open
   licence, each with its source and licence in `SOURCES.md`, long tables cut to a few rows; or written from the makers' documentation), each with what it must read as (rows, columns, names, units, every field and its value).
   `tools/ref/private/`, never committed (`.gitignore`): people's own files, read by the same test when they are there, their
   expected readings kept beside them. `parser-test.mjs` reads both.

## 3. Slices, in order

- **F.1 Headers read whole**, *done 28.12* (decisions 1 and 2): after the data too, any letters, sections, the line before the data, no silent
  limit. The probe's ten cases become `parser-test.mjs`'s, with the user's Andor file in `private/`.
- **F.2 Encodings**, *done 28.12* (decision 4; Shift-JIS, GB 18030 and Cyrillic told apart too, on some 250 real files): `readAny0` reads text files as bytes and decodes them (`decodeText(u)`: `{text, enc}`); the
  dialog's findings say the encoding, and a list changes it.
- **F.3 Values understood**, *done 28.12* (decision 3; 260 dates in 34 written forms against Python's own): `fieldValue`, and every reader of a field through it; a date's order said where it is
  not sure. A decimal mark for each column of the data, done 15.12 ([the columns](#1-columns)); the header's values to follow.
- **F.4 A reading kept**, *done 28.12* (decision 5): *Read as* and *Save…* in the dialog, *Read as* for many files at once, *File › Import settings…*,
  used by themselves for files of the names they are kept for, refusals in words. D.13's loop holds one.
- **F.5 Files whose counts are written in a run**, X from a start and a step in the header (Rigaku `.asc`, Bruker `.uxd`), as the
  same measurement's `.ras` or `.xy` checks them; until then they come in as columns of counts.
- **F.6 Andor SIF** (decision 6), with pairs of `.sif` and `.asc` from the user's camera; then others asked for (Renishaw WDF,
  WITec, Horiba's own, Ocean's `.ProcSpec`, Avantes `.raw8`), each when its files arrive.
- **9.1 to 9.5**, as PARITY_SPEC lists them: MATLAB, NetCDF classic, HDF5 (a subset), JSON and HTML tables, the digitiser.

F.1 to F.3 are fixes every user gets; F.4 is what the loop needs; F.6 waits for files. Each slice is checked by the corpus
(decision 7) and by a flow through the dialog (QUALITY_SPEC §3).

## 4. What is asked of the user

- **Files from each instrument** that Kurve is to read, from you and your colleagues: as its software exports them, with the
  export's settings varied where it has them (header first or last, decimal comma or point), and for a native format the same
  acquisition saved both ways. They go to `tools/ref/private/` and nowhere else unless you say a file may be published.
