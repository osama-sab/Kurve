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

## 2. Decisions (proposed 12.12)

1. **A header is every line that is not data**, before the data and after it, each line a field when it reads as `name: value`,
   `name = value`, `name⇥value` or `##NAME=value`. A line just before the data is the columns' names only when it has as many
   parts as the data has columns and none of them is a name followed by `:` or `=` with a value, or when the data's columns
   then have no names at all and the parts read as names (*Wavelength⇥Intensity*).
2. **A name is any text**, in any script, up to 200 characters; a value up to 2000. A section (`[Laser]`, `#[Detector]`,
   `<Section name="Laser">`) is kept: the field is *Laser › Temperature*. The same name twice in one section: the second is
   *Temperature (2)*. No silent limit: past 2000 fields the rest are dropped and the import's findings say how many.
3. **A value is kept as written and read once, one way, for everyone** (`fieldValue(text, dec)`): a number when the whole value
   reads as one by the file's own decimal mark (`toNumber`), with a unit after it kept apart (*1,09 s*: 1.09 and *s*); a date
   and time in the forms instruments write (ISO; *Tue Dec 8 10:37:21.408 2026*; *08.12.2026 10:37*, dots meaning day first;
   *12/08/2026*, slashes, only when the day is past 12 or the file says its order, else left as text and said); else text. The
   series variable (`metaParse`), the worksheet's header rows (`wsMetaVal`), Plot setup's Group by a field and the loop's
   fields all read it, so a value never means one thing in one place and another elsewhere.
4. **The text's encoding is found, not assumed**: a byte-order mark; UTF-16 without one (a NUL in every second byte of the
   first lines); UTF-8 when the bytes are valid UTF-8; else Windows-1252. Said in the dialog when it is not UTF-8 (*Read as
   Windows-1252*), and chosen there by hand.
5. **A reading kept**, as Origin's import filters: the dialog's settings (delimiter, decimal mark, the first data line or how to
   find it, each column's use, names and units, the encoding, the X), saved by name in the project or the browser, and used
   again by the dialog, a drop and a loop. A file that does not read the same way is refused by name and reason (*Nr4.asc has
   3 columns; the reading expects 2*), never read another way in silence.
6. **Instruments' own files, as people ask for them, each with the maker's own export beside it**: a native file is read only
   when the same acquisition exported as text by the maker's software gives the same numbers and fields. Andor's `.sif` first
   (the user's camera).
7. **A corpus of real files read on every change.** `tools/ref/files/`: files that may be published (written from the makers'
   documentation, or given for it), each with what it must read as (rows, columns, names, units, every field and its value).
   `tools/ref/private/`, never committed (`.gitignore`): people's own files, read by the same test when they are there, their
   expected readings kept beside them. `parser-test.mjs` reads both.

## 3. Slices, in order

- **F.1 Headers read whole** (decisions 1 and 2): after the data too, any letters, sections, the line before the data, no silent
  limit. The probe's ten cases become `parser-test.mjs`'s, with the user's Andor file in `private/`.
- **F.2 Encodings** (decision 4): `readAny0` reads text files as bytes and decodes them (`decodeText(u)`: `{text, enc}`); the
  dialog's findings say the encoding, and a list changes it.
- **F.3 Values understood** (decision 3): `fieldValue`, and every reader of a field through it; a date's order said where it is
  not sure. A decimal mark for each column of the data, done 15.12 ([the columns](#1-columns)); the header's values to follow.
- **F.4 A reading kept** (decision 5): *Save this reading…* in the dialog, the readings in File › Import's submenu, a drop on a
  folder using the folder's, refusals in words. D.13's loop holds one.
- **F.5 Andor SIF** (decision 6), with pairs of `.sif` and `.asc` from the user's camera; then others asked for (Renishaw WDF,
  WITec, Horiba's own, Ocean's `.ProcSpec`, Avantes `.raw8`), each when its files arrive.
- **9.1 to 9.5**, as PARITY_SPEC lists them: MATLAB, NetCDF classic, HDF5 (a subset), JSON and HTML tables, the digitiser.

F.1 to F.3 are fixes every user gets; F.4 is what the loop needs; F.5 waits for files. Each slice is checked by the corpus
(decision 7) and by a flow through the dialog (QUALITY_SPEC §3).

## 4. What is asked of the user

- **Files from each instrument** that Kurve is to read, from you and your colleagues: as its software exports them, with the
  export's settings varied where it has them (header first or last, decimal comma or point), and for a native format the same
  acquisition saved both ways. They go to `tools/ref/private/` and nowhere else unless you say a file may be published.
