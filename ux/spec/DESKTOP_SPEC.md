# Kurve on the desktop, and finding your way in a project (proposed 10.12)

The user's request of 10.12: Kurve should run locally, for security, and it is not friendly when several projects are in use,
or when one project holds several workbooks of several sheets, many graphs and so on. This is the plan. It is a proposal: the
decisions in §3 are the user's, and nothing is built before they are taken.

## 1. What is wrong today

**Between projects.**
- A project is not a file. Every project lives in the browser's own storage (IndexedDB) under the page's address. A project is
  a name in the title bar's list, and a `.kurve` file is only an export and an import.
- Several projects share one window. Switching puts one project's windows away and brings the next one's back, so two
  projects can never be seen side by side. Copying between them goes through *Copy from another project…*.
- Nothing on the computer shows which projects exist or where they are. The operating system cannot open one: there is no
  double-click, no *Open with*, no recent files, no Alt+Tab to a project. The browser can also clear its site data, and every
  project goes with it.
- **A security hole, measured on 10.12** in Chromium 157: two unrelated HTML files opened from disk share one storage. A second
  page read Kurve's `localStorage` and listed its IndexedDB database. Any HTML file opened from disk in that browser, a downloaded
  attachment for instance, can read every Kurve project.
- The page also fetches fonts from Google Fonts and jsDelivr. These are the only requests it makes to the outside.

**Inside a project.**
- **The desk.** Graphs, workbooks, matrix books, trend graphs, figures and tool windows overlap on a desk inside the browser
  window, as in Origin, with a taskbar along the bottom. Past four graphs, the taskbar groups them under one button, and what
  does not fit goes under "n more".
- **Only one graph is live.** The graph in front is the only one drawn live; the others are pictures.
- **The Project Explorer is out of sight.** It is a drawer, closed until asked for, on any screen narrower than 1600 px
  (`xplDrawer`). A laptop is 1280 to 1536 CSS px wide, so most people never see the project's tree.
- **No name search.** You cannot type a sheet's or a graph's name and go there. Ctrl+K finds commands, not things.
- **No way back, no relations.** There is no *Back* to the graph you were just looking at, and nothing shows what belongs
  together: which graphs a sheet feeds, which sheets a graph reads, which analyses were made of what.
- **The layout is per browser.** Where the windows are is kept in this browser, not with the project, so a project opened
  elsewhere, or from a file, starts in another arrangement.

## 2. What successful programs do

From the vendors' own help pages (found 10.12; sources at the end).

- **Origin**
  - Between projects: one project per instance; to have two projects open, run Origin a second time. A project is one file
    (`.opju`), with autosave and backup.
  - Inside: the Project Explorer is a folder tree over a list of the selected folder's windows.
    - *View Windows in Active Folder* shows only that folder's windows on the desk.
    - A window shows a preview when you hover over it.
    - *Pin* keeps a window on the desk when you change folder (2023b).
    - A window can have shortcuts in other folders (*Seesaw*).
    - *Browse Folder* with Forward and Backward (2024b).
    - Search over the whole project or one folder.
    - The *Project Browser* (2025b).
- **GraphPad Prism**
  - Between projects: one project per window, one file each.
  - Inside:
    - The Navigator has fixed sections: data tables, info sheets, results, graphs, layouts.
    - A *family* of linked sheets (data, analyses, graphs, layouts) shows in a panel under the Navigator, and related sheets
      show in bold.
    - A *ping-pong* button jumps between the last two sheets.
    - Search, a thumbnail on hover, and a *Gallery* of every sheet's thumbnail.
    - Seven highlight colours for sheets.
    - Renaming a data table renames its analyses and graphs.
- **JMP**
  - Between projects: a *Home Window* with *Recent Files* (filtered by typing) and a *Window List*.
  - Inside: a *Project* holds data tables and reports as tabs in one window.
    - A tab dragged to an edge docks beside the others.
    - *Undo Layout*, *Redo Layout* and *Reset Layout*.
    - *Workspace*, *Contents* and *Recent Files* panes.
- **Excel**
  - Between projects: since 2013, one window per workbook, chosen "so you can drag each workbook to a different monitor". It
    replaced the old windows inside one window, as Word and PowerPoint had already done.
  - Inside:
    - Sheet tabs.
    - The *Navigation* pane lists every sheet's tables, charts and pictures, with a search.
    - *AutoRecover* keeps a copy every 10 minutes, and the *Document Recovery* pane offers it after a crash. Microsoft says it
      is "not a substitute for saving".
- **Tableau**
  - Inside: tabs while the sheets are few. As they grow, a *filmstrip* of thumbnails, then the *sheet sorter*, every sheet as
    a thumbnail in one pane.
- **VS Code and JupyterLab**
  - Between projects: one workspace per window.
  - Inside:
    - Documents as tabs in groups, split by dragging a tab to an edge.
    - *Quick Open* by name, Ctrl+Tab to the last used, *Go Back* and *Go Forward*, breadcrumbs.
    - The layout is kept with the workspace.
- **macOS document apps**
  - Between projects: a new document is "Untitled" until saved, and the title says "Edited" until it is saved.
  - An untitled document is autosaved to a hidden place, and *Revert* goes back to the last save.

**What they share:**

1. **A project is a file, one per window,** and the operating system switches between projects. All of them work this way;
   Kurve is the only one with projects in a hidden store behind a list.
2. **Windows inside a window have given way to tabs and splits.** Excel left them in 2013, and OpenOffice gave them up after its
   users' complaints. JMP's projects, JupyterLab and VS Code use tabs and splits. Origin kept them, and has spent several releases
   adding folder scoping, pins, previews and Back and Forward to cope with them.
3. **Four ways of getting around, each for its own job:** a tree for structure, a name search for going somewhere, a history for
   coming back, and thumbnails for recognising.
4. **What belongs together is shown:** Prism's families.
5. **Saving is the person's act, and recovery is automatic and separate:** Office's AutoRecover, Origin's backup.

## 3. Decisions

Decisions 1, 2, 3 and 6 were taken by the user on 10.12; decision 3 is the user's own design. Signing with a certificate of
our own replaced *unsigned for now* on 11.12, and is done last, just before the program is given out (11.12). Decisions 4, 5
and 7 were taken on 12.12, each changed from what was proposed: an update check, the program only, and the Explorer's place a
preference.

1. **Kurve as a desktop program, by Electron** (taken 10.12).
   - **What the program is:** `kurve.html` inside a small program of its own (a `desktop/` folder with a main process, a preload
     script and an installer's settings).
   - **What it does:** Windows first, then macOS and Linux (taken 10.12); `.kurve` registered for double-click and *Open with*; a real window per
     project; native Open and Save dialogs; recent files in the operating system's lists.
   - **Why Electron:** it brings its own Chromium, the engine every test of Kurve runs in today (13 drives, 11 flows and the browser tests beside them), so the
     program behaves as tested on every system, and Playwright drives it (`_electron`).
   - **The alternative, Tauri:** about a tenth of the size, but it uses the system's web view, which is Safari's engine on macOS
     and WebKitGTK on Linux. Kurve would be untested there, and some functions it uses (this computer's fonts, the list of
     displays) do not exist there.
   - **The cost:** an installer of about 100 MB, and a build for the installer (the page itself keeps no build step).
   - **Signed with a certificate of our own** (taken 11.12, in place of *unsigned for now*). Unsigned, Windows warns at every
     install and an institute's IT may refuse the program outright; signed, IT can allow it with one rule for its publisher.
     - **The certificate:** a standard (OV) code-signing certificate from a certificate authority, about €100–400 a year,
       issued to a person or an organisation after it checks who they are. Cheaper ways: Certum's Open Source certificate
       (about €69 a year) or SignPath Foundation (free), both only for software under an open-source licence, which Kurve
       does not have yet; Microsoft's own signing service (Azure Artifact Signing) only if an institute applies as an
       organisation, since individuals in the EU cannot yet.
     - **The key** is kept on a hardware token or in the authority's cloud signing service (required of every code-signing
       certificate since 2023). With the cloud service, GitHub Actions signs each build; with a token, the build is signed on
       a Windows computer the token is plugged into.
     - **What is signed:** the program, its installer and its uninstaller, each with a timestamp, so the signatures stay
       valid after the certificate expires.
     - **What it does not do:** SmartScreen still warns for the first downloads, until the publisher's reputation builds; an
       EV certificate gives no shortcut since 2024. The publisher every install shows is the certificate's name: a person's,
       if it is issued to a person.
     - **When:** last, just before the program is given out (the user's choice of 11.12). Until then every build is unsigned
       and for testing only; the certificate is bought, and the build signed, once the program is ready for other people.
     - **Later:** macOS needs Apple's Developer ID (99 dollars a year) and notarisation; Linux needs nothing.
2. **A project is a `.kurve` file, one per window.**
   - *Save* writes back to the file it came from; *Save As* writes a copy; *Revert* goes back to the last save.
   - The title says the file's name and marks unsaved changes. A new project is *Untitled* until it is first saved.
   - Opening a second project opens a second window, and the operating system switches between them. The title bar's list
     of projects goes.
3. **Unsaved work kept in Kurve's cache, and the person chooses what to reopen** (the user's design, taken 10.12).
   - **What is cached.** A project whose changes are not yet in its file, or a new project never saved, is kept in Kurve's own
     cache as it changes. The cache is the program's own folder, not a browser profile.
   - **Closing warns.** Closing a project's window, or Kurve, with unsaved changes lists each such project and offers three
     choices:
     - *Save* (each, or all), which writes the file, through *Save As* for one never saved;
     - *Close and keep in the cache*: nothing is written to the file, and the changes wait in the cache;
     - *Cancel*.
   - **The next start asks.** It does not open every cached project. It lists them, and the person picks which to open; the rest
     stay in the cache. Each entry shows:
     - the project's name;
     - its file, or *never saved*;
     - the date and time of its last session;
     - what it holds, and a picture of its first graph.
   - **Discarding.** An entry can be opened, saved without opening, or discarded: its cached changes are thrown away, and the
     file is left as it was.
   - **The file moved on.** If a cached project's file changed on disk since that session, for instance a colleague's copy
     saved over it, the list says so. On opening, it asks which to keep: the cached changes, as a copy, or the file.
   - **A crash** leaves the same entries, journalled up to the last change, so the next start offers them the same way.
   - **Saving stays the person's act.** The cache never writes to a file by itself.
   - **The previous save.** Each save keeps the state before it in the cache, one only, so a save made by mistake can be taken
     back (*File › Go back to the previous save*; taken 10.12).
   - **Taken on 1.1.2027** ([VERSIONS_SPEC](VERSIONS_SPEC.md), D.14): versions in place of the one previous save, and AutoSave as
     a switch, off to begin with. Until they are built the two points above hold; with AutoSave off the first holds after, too.
4. **The network: an update check, and nothing else** (taken 12.12, in place of *no network at all*).
   - The fonts are bundled. Their licences, the SIL Open Font License, allow it.
   - **The check:** the program's main process (never the page) asks GitHub's public list of Kurve's releases whether a newer
     version exists, at its start and at most once a day. The repository is public, so this needs no server of our own and no
     key. It sends what any request sends (the computer's address) and nothing of the projects. Preferences › Updates turns it
     off, and then nothing leaves the computer.
   - **A new version** is said in the status bar with what changed. It is downloaded and installed only when the person says
     so, and the installer's signature is checked for Kurve's before it runs (decision 1). An unsigned test build only says
     that a new version exists.
   - **Everything else is refused:** a content policy and Electron's request filter allow that one address and nothing more,
     so "nothing else leaves the computer" is enforced, not promised. No telemetry.
   - **Consequences:** a computer whose network blocks GitHub never hears of an update, and works as before; a person who turns
     the check off installs new versions by hand, as first proposed.
5. **The program only** (taken 12.12, in place of *the page in Chrome as a second way in*).
   - People get Kurve as the installed program. The page opened from disk in a browser is not offered to them.
   - **The page in claude.ai stays** (decided 12.12, later): it keeps working as it is, with its shared projects. From now on
     the work is done with the program and for it: what the program adds (its file dialogs, a project opened by a double
     click, a loop run from a shortcut) need not reach the page in claude.ai, and a change is judged in the program.
   - `kurve.html` stays the program's inside, so development, the drives and the flows go on running it in Chromium as today.
     The parts only a browser needs are not built further: saving back through the browser's file access, and a warning
     that pages opened from disk share their storage. The file dialogs fixed on 12.12 serve until the program is out.
   - **For a computer where nothing may be installed:** a portable build, a folder (or one `.exe`) that runs without an
     installer or administrator rights. Whether an institute's rules let it run is its IT's decision.
   - **Consequences:** macOS and Linux users wait for their builds (Windows first, decision 1); D.1 is built for the program
     (its files written through the preload, D.2), the browser's way kept for the tests alone.
6. **Documents as tabs with splits** (taken 10.12).
   - Every workbook, graph, figure, matrix book, trend graph and report opens as a tab in the document area.
   - A tab dragged to an edge splits the area, so two or three documents can be side by side. A tab dragged out becomes a window
     of its own, as a graph can today.
   - The tool windows keep the dock on the right.
   - The free-floating desk stays as a setting, *Window › Layout › Floating windows* (taken 10.12).
   - The layout (the open tabs, the splits, which is in front) is saved in the project file.
7. **The Project Explorer beside the documents or over them, as the person chooses** (taken 12.12). Preferences › Layout:
   *Beside the documents* (the default: docked from 1100 px, folded to a strip of icons) or *Over the documents* (a drawer, as
   today below 1600 px). On a phone it is a drawer either way.

## 4. Slices, in order

D.1 to D.4 are made precise [further down](#built) and done on 1.1.2027, on a real Windows too; [what is left](#left) is macOS and signing; where the two
differ, that is how it is built.

Each slice ends as QUALITY_SPEC asks: a flow in `tools/flows/` from a lived-in project, `projCheck`, the docs and DESIGN.md,
committed and pushed. The sizes (S, M, L) are rough: about a day, a few days, a week.

**Between projects**

- <a name="d1"></a>**D.1 The project is a file (M), in the page** (done 1.1.2027, in the program; the page in a browser keeps its list)**.**
  - *Open*, *Save*, *Save As*, *Revert* and *Close*. The title shows the name and an unsaved mark, and a new project is
    *Untitled* until it is first saved.
  - The current store becomes the cache of decision 3: closing warns, with *Save*, *Close and keep in the cache* and *Cancel*.
  - A start page (VS Code's Welcome, JMP's Home Window, Office's start):
    - New and Open;
    - **Unsaved work**, the cached projects, none of them opened until chosen, each with its file or *never saved*, the date and
      time of its last session, what it holds and a picture; Open, Save and Discard on each;
    - recent files with the first graph's picture, what each project holds and where it is, pinned at the top.
  - The title bar's list of projects goes. The start page, *File › Open recent*, and Windows' own lists take its place.
  - The file side is behind one small interface (open, save, save as, the recent list), so the desktop program and the browser
    each provide it.
  - Flow, in two parts.
    - Last week's project opened from its file and changed. Closed, the warning lists it: *Close and keep in the cache*.
    - A new project made and closed the same way. The next start opens nothing by itself and lists both with their last
      session's date. Only last week's is opened: its changes are there, and the file is untouched.
    - It is saved, then reverted.
    - The file is changed on disk and the cached copy opened: the conflict is said, and both are kept.
    - The page killed mid-change: the next start lists it.
    - The new project discarded from the list.
- <a name="d2"></a>**D.2 The desktop program (M)** (done 1.1.2027 but for macOS and signing)**.**
  - Electron with the safe settings (§5); `.kurve` registered with the system (*Open with* for `.asc`, `.spc`, `.jdx`, `.tka`
    and the other formats Kurve reads, without taking them over); one window per project; native dialogs; the system's recent
    documents; fonts bundled; an update check and nothing else on the network (decision 4); a portable build beside the
    installer (decision 5).
  - Native dialogs keep the page's two places (12.12, the user's report of the import opening in the browser's cache): data
    files start where data was last imported, project files where a project was last opened or saved, each given to the dialog
    as its `defaultPath` and kept with the program's settings, so neither an export nor a project saved elsewhere moves them.
  - Flow (through Playwright's `_electron`):
    - a `.kurve` file opened as the system would hand it over, and a second one in a second window;
    - a graph copied from one to the other;
    - a request to the outside refused;
    - the window closed with unsaved changes.
  - Windows first (decision 2): an installer built and tested on Windows (on the user's computer, or by a hosted build on a
    Windows machine, GitHub Actions, if the user wants one), its flows run there through `_electron`. Then macOS and Linux;
    the Linux build can be made here.
  - Signed (decision 1), at the end, before the program is given out: the program, the installer and the uninstaller,
    timestamped, checked by `signtool verify` in the build. Until then builds are unsigned and for testing; a build given out
    is signed.
- <a name="d3"></a>**D.3 Moving in (S)** (done 1.1.2027, by a backup made in the browser page)**.**
  - The projects stored by today's Kurve become the start page's unsaved work, each with the date of its last session. Nothing
    is opened until chosen, and nothing is lost.
  - *Save every cached project as a file…*: a folder chosen, every project written as `name.kurve` with its comments, and each
    one checked by opening it again and comparing check codes.
  - Then the browser's store is emptied, if the person says so.
- <a name="d4"></a>**D.4 Between windows (S)** (done 1.1.2027)**.**
  - *Window* lists every open project's window.
  - A sheet, a graph or a column dragged from one project's window into another's is copied, as *Copy from another project…*
    does today.

**Inside a project**

- <a name="d5"></a>**D.5 Tabs and splits (L).**
  - The document area as in §3.6: tabs with the document's kind as an icon and its name, a close button, unsaved work marked,
    overflow into a list.
  - A tab dragged to an edge splits the area. Splits can be resized, and are remembered in the file.
  - Every graph that is visible is drawn live. Today only the one in front is, and the others are pictures; with a few graphs
    side by side, all should respond.
  - *Undo layout* and *Reset layout*, as JMP's.
  - The floating desk is kept as a choice. The taskbar goes with the tabs, and stays with the floating desk.
- <a name="d6"></a>**D.6 The Explorer that stays (M).** Done 26.12: [FRAME_SPEC 6.3](FRAME_SPEC.md#tree).
  - Docked from 1100 px, with a strip of icons when folded, or a drawer over the documents when Preferences say so
    (decision 7).
  - A thumbnail on hover over a graph, and a sheet's first rows on hover over a sheet.
  - Colour labels, as Prism's highlights, shown on the tabs too.
  - *Show this folder's documents only*, as Origin's *View Windows in Active Folder*: opening a folder makes its documents the
    tabs. A pinned tab stays when the folder changes.
  - A search over the project or one folder.
- <a name="d7"></a>**D.7 Going and coming back (M).** Worked out again as one box for commands and documents, and done so 26.12: [FRAME_SPEC §7](FRAME_SPEC.md#goto).
  - *Go to* (Ctrl+P): type any part of a workbook's, sheet's, graph's, figure's, matrix's, column's or analysis's name. Each
    result shows its kind, where it is (*Samples › Book 2 › Sheet 3*) and a small picture; Enter opens it. Ctrl+K keeps the
    commands.
  - *Back* and *Forward* (Alt+← and Alt+→) through the documents visited.
  - Ctrl+Tab to the last used, with pictures. These cover Prism's ping-pong and Origin's seesaw.
  - A breadcrumb over each document: *Project › Folder › Workbook › Sheet*. Each part opens a list of its siblings.
- <a name="d8"></a>**D.8 What belongs together (M).** Done 1.1.2027, as worked out in [FRAME_SPEC §8](FRAME_SPEC.md#related).
  - Every document gets *Related*, as Prism's family:
    - a sheet's graphs, analyses and result sheets;
    - a graph's sheets and columns, its analyses and fits, and the figures it is a panel of;
    - a matrix's graphs and the analyses made from it.
  - It is shown under the Explorer for the document in front, and on each tab's menu.
  - Renaming a sheet offers to rename the graphs named after it.
- <a name="d9"></a>**D.9 The project at a glance (M).**
  - A document of its own, *Overview of the project*, as Tableau's sheet sorter and Prism's gallery: every graph, figure,
    sheet and matrix as a picture with its name, grouped by folder, by workbook or by the data it comes from, with a filter.
  - Several can be selected and acted on (open side by side, put in a figure, move, export, delete), and items dragged onto a
    folder are moved.
- <a name="d10"></a>**D.10 A bug bash on many (M).**
  - Five projects open; one of 50 graphs, 20 workbooks of several sheets and 10 figures.
  - Tasks timed as a person does them: find sample B's fitted graph, compare two projects' graphs side by side, go back to the
    sheet a graph came from, put three graphs in a figure, recover after a crash.
  - Two lab days of 40 minutes.
- <a name="d14"></a>**D.14 Versions, then AutoSave (L).** Taken 1.1.2027; after [COVERAGE_SPEC](COVERAGE_SPEC.md) since 2.1.2027: [VERSIONS_SPEC](VERSIONS_SPEC.md), its slices V.1 to V.6.

- <a name="d13"></a>**D.13 A recipe: from files to figures (L, proposed 11.12; looked into 12.12; done 28.12 as the *Loop*, [LOOP_SPEC](LOOP_SPEC.md), but for a double-click on its file, which waits for D.2).** The user's request: a saved recipe opens a small window, the
  files are dropped in and sorted (a signal and its background, for each of several colour centres), and Kurve writes a PNG
  for each with the background subtracted, the exact X range and labels taken from the raw files. **Its name, decided 12.12:
  *Loop*** (File › Save as a loop…, the file `NV.kurveloop`); this section says *recipe* for the idea. The glossary
  (UX_SPEC §3.6) takes the word when it is built, and Help's search will find a loop of a curve (a line joined round) beside it.
  - **Made by doing it once.** The work is done by hand on one pair in a project (the import, the steps, the graph, the range,
    the labels, the export's size), and *File › Save as a loop…* takes it from the graph and its column, as a template takes
    a graph's look (PLOT2_SPEC 7.7). There is no settings form to learn. A recipe holds:
    - how files are sorted: patterns the person writes for the signal and the background, `*` standing for the group (the
      user's `Nr*` and `Nr*_BG`; decided 12.12, <a href="#d13-pair">below</a>), or a header field;
    - the steps of the signal, with the background subtracted, scaled by the headers' exposure × accumulations when the two
      differ;
    - the graph (a template), its X range in its units, and Y fitted to what is in that range or typed;
    - labels with fields filled from the files: the group, the file, any header field (*Exposure Time (secs)*; point 8);
    - the export (size, tick numbers in points, dpi), and file names by a pattern of the same fields (the group, then `_bg.png`).
  - **The window.** Double-clicking a recipe file, a shortcut to it, or files dropped on the shortcut opens a small window
    (the same `kurve.html`, with only this window shown): the recipe's name, Import and a drop area, a table of the files
    sorted into groups and roles (set by the rules, changed by a list or by dragging; a file without a partner said, never
    guessed), the settings the recipe leaves to be asked (<a href="#d13-ask">below</a>) with a preview of each figure as they
    change, what is made (a figure per group, all the groups in one figure, or both: the person's choice, fixed in the recipe
    or asked; decided 12.12), the folder they go to, and *Make the figures*. The window stays open for the next files. Beside
    the figures: a run file (<a href="#d13-keep">below</a>) and, if asked, a CSV of what is drawn. The PNG's text records the
    recipe and the raw files' check codes.
  - **Without a window:** `kurve --loop NV.kurveloop files… --out folder`, for a script or a measurement program (done 1.1.2027, <a href="#home">as built</a>).
  - **Viability, measured 11.12** on the user's Andor pair (Nr1, Nr1_BG): Kurve's own functions, chained by a script, take the
    two files to a PNG of 85 × 60 mm at 600 dpi in about 0.7 s after a page start of 0.4 s, with the background subtracted,
    630 to 800 nm shown and the header's exposure, grating, temperature and date in a label. Nothing new was needed in the
    reading, the subtraction, the drawing or the export. It found three gaps, each a fix for everyone too:
    1. Y left automatic with X's limits typed is fitted to all the data, here ±1.5×10⁶ from the laser line, not to the range
       shown; a range shown needs *Y fitted to it*.
    2. A long title is cut off at the figure's edge; a label made from headers can be long, so it wraps or shrinks.
    3. An export is named after the project; a recipe names each figure after its group.
  - **Limits it should state:** sorting by name relies on how files are named, so the table is always shown before a run
    unless the person turns that off; a background on another wavelength grid is interpolated onto the signal's (the
    subtraction already does it) and refused where the two do not overlap.
  - **Written by a person's AI too** (the user's question of 11.12: can people have their own AI assistant write recipes?).
    Yes, if the file is made for it, and that makes it easier for people to read too:
    - **One plain format:** a recipe is JSON, `{"kind": "kurve-recipe", "version": 1, …}`, described by a schema that comes
      with Kurve (in its Help, and as a JSON Schema file). Every field is named in words: a step and each of its settings by a
      public name that is readable and kept for good (`subtract-column`, `scaled-by`; point 4 below), the menu's label accepted
      too, never the code's (`ref`, `k`); units written out (`"nm"`); files and columns by their role or name, never an internal
      id. Today's *Processing steps as JSON* uses the code's names, and is where this starts.
    - **Kurve writes the same form.** A recipe saved from the work done once is already a file an assistant can read and change
      (*the same, but 600 to 750 nm and the temperature in the title*).
    - **A description for the assistant:** Help › Recipes has *Copy a description for an AI*: the schema, what each field
      means, two worked examples and the rules below, as text to paste into whatever assistant a person uses. Kurve sends
      nothing anywhere itself (decision 4: an update check is the only request it makes).
    - **Checked before anything runs, in words:** a recipe that does not read is refused with every mistake on its line and what
      was expected (an unknown step, *did you mean Subtract baseline?*; a field missing; a range backwards), as text that can be
      pasted back to the assistant. A recipe that reads is shown on its first group, figure and all, before any file is written.
    - **Data, never code:** a recipe holds settings, names and formulas, and its formulas go through Kurve's own formula reader
      (`compileExpr`), which runs arithmetic and nothing else. A recipe cannot run a program, reach the network, or write
      anywhere but the folder chosen for its figures (§5), so one written by an assistant or a colleague is as safe to open as a
      `.kurve` file.
    - **The graph's look:** a recipe names a saved style or template, or carries the few settings a person sets (size, range,
      titles, labels, fonts); a graph's other settings, in the code's own keys, travel as one block marked for an assistant to
      leave alone.
    - **Versions:** an older recipe is read and upgraded; a newer one is refused in words (*made by a newer Kurve*).
  - <a name="d13-wave8"></a>**One thing with the Origin plan's wave 8.** PARITY_SPEC's wave 8, *automation*, already plans
    recipes read back onto columns (8.1), a project saved as a template of its structure and mapped onto new data (8.2), and
    many files through a template with a summary and a report (8.3). D.13 is those three with a small window, files sorted into
    pairs, and figures as the output. Built apart they would be two formats and two runners for one job; so D.13 is wave 8's
    first piece: one recipe format (8.1 and 8.2's), one runner (8.3's), and D.13 adds the window, the sorting and the figures.
  - <a name="d13-build"></a>**How it is built, cleanly** (looked into 12.12, the user's question: what is missing for a clean
    implementation, and how it touches the code underneath):
    1. **One engine, not two.** A run calls what a person's clicks call: the import of many files (S.4's `impAuto` and
       `impPlan`, which already group by the name's stem or a header field), the steps (`addPipeStep`), the graph (`plotCols`
       with a template), the export (`expBuild`), all through `save()`, so its rules (filing, workbooks, a graph's own copy,
       `projCheck`) hold for a recipe as for a person. Nothing in a recipe writes the document by a path of its own: a second
       engine would drift from the first at its first change.
    2. **Its own page, and a project kept in memory.** Kurve is one project a page (`S`, `P()` and the undo stack are the
       page's). A run opens a page of its own (a browser tab; in the desktop program a window, D.4), which boots with a fourth
       store, `MemStore`: the store's interface (`watchProjects`, `create`, `save`…) held in memory and never written to the
       browser's storage. The person's projects are untouched, and a run leaves nothing behind unless asked. `boot()` picks the
       store once, by the page's mode. *Keep the project* writes it as a `.kurve` file through `pfDoc`, which reads the page's
       own project and so works as it is. `MemStore` serves the tests and previews too.
    3. **The export split into making and saving.** `doExportFigure` makes the picture, saves it and says so in one function.
       Split: `figureFile(o)` gives `{blob, name, w, h, notes}` (SVG, PDF, PNG or TIFF, the dpi, the provenance), and the
       dialog's export is `figureFile`, `saveFile` and its message. A run hands each group's file to a sink: a folder the
       person picks (Chrome and Edge, `showDirectoryPicker`), else one zip (`zipWrite`), and in the desktop program the
       preload's write into the folder chosen (§5). Every export goes through the split, so it is done once and checked by the
       drives that export today.
    4. **A public name for every step and setting.** A recipe is an interface: a file written by Kurve or by someone's
       assistant must read the same in every later Kurve. The menus' labels change (*Subtract background* became *Subtract
       baseline* on 28.10) and the code's keys are cryptic (`ref`, `k`, `fit`). So each of the 35 steps and its 132 settings
       gets a public name, readable and frozen (`subtract-column`, `scaled-by`, `fitted-from`), the label of the day accepted
       too and written beside it for a reader. The JSON Schema and *Copy a description for an AI* are made from those names,
       and a test compares them with a committed list, so none changes or vanishes by accident. This is the largest piece of
       D.13 and the one that cannot be redone: a name shipped is kept for good.
    5. **Every setting written, and what is measured said.** A recipe writes every setting of every step, not only the ones
       changed, so a later Kurve whose default moves still draws the same figure (Kurve's rule already: a step from before
       keeps its numbers). Fourteen steps measure their starting settings from the data (`init`: a smoothing window from the
       narrowest band, a baseline's stiffness); for each such setting the recipe says which it is, the number, or `"measured"`
       on each file. Saved from work done by hand it keeps the number used, unless the person ticks *Measure it on each file*.
    6. **Columns by role.** A setting that names a column (the column subtracted, the columns averaged: the setting types
       `refcol`, `col`, `cols`, `catcol`) holds a role in a recipe (`background`), turned into the column's id when the files
       are read; a group missing that role is refused in words.
    7. **The files checked against the recipe.** A recipe keeps what its first files were like: the X's name and unit, its
       range, the columns read, the header fields its labels use, and the import's settings (delimiter, decimal mark, the line
       the data start on). A file that reads otherwise (another unit, no overlap with the range, a field missing) is listed with
       the reason and left out, never drawn wrong, and a recipe can carry the import's settings, so a file the automatic
       reading gets wrong is read as the person read it once.
    8. **Fields in labels kept as data, not as text to search** (proposed 12.12, after the user asked whether `[[field]]`
       holds up down the line). The prototype's `{Exposure Time (secs)}` collides with Kurve's text (a LaTeX group, a label's
       `{x}`, the fitted peaks' `{n}`, `{name}`, `{xc}`: `NAT_PH`). A marker of its own, `[[field]]`, is how mail merge and
       Mustache templates work, and it would do at first, but its costs grow:
       - a literal `[[` needs an escape rule, and LaTeX writes `[[a, b]]` for a commutator;
       - a header field whose name holds a bracket or the format's bar (`Range [nm]`) cannot be written plainly;
       - each new need (a number format, a default, a unit) extends a small language every recipe and every assistant must
         know, and every reader of the file must parse.
       So the recipe file holds a label as parts, text and fields: `["Exposure ", {"field": "Exposure Time (secs)", "format":
       "0.0"}, " s"]`. Nothing to escape, any field name, and a new option is a new key that an older Kurve refuses by name. In
       the label's box a field is a chip, put in from *Insert a field* (the files' header fields) or by typing `[[`, which opens
       that list, so a person never writes the parts by hand. Fields are filled when a group is made, so the project holds the
       finished text, and each value is escaped for LaTeX (`natEsc`), as a header can hold `_`, `$` or `\`: a value is never
       pasted into what reads it, as a database query takes its values as parameters. A sum or product of fields is a formula
       (`compileExpr`). A field a file lacks is refused by name before anything runs; one renamed by a newer version of the
       instrument's software stops the run in words, and the window offers to point the recipe at the new name.
       **Other ways** (written 12.12, the user's question):
       - *A list of fields, named once.* The recipe lists the fields it reads, each under a short name of its own choosing
         (`exposure`), with where it comes from (a header field, or the first of several names, so a field renamed by the
         instrument's software or called otherwise by a second instrument is one more name), its number format and its unit.
         Labels name the short name. A rename is one line, not every label; and as short names are plain words, whatever
         marks them in a label is never ambiguous.
       - *The worksheet's header rows*, as Origin's legends read a column's label rows (`%(1, @LL)`, its parameter rows): the
         import already puts each file's header fields in rows of the worksheet (`wsMetaAll`), and a label is set to read one
         (a legend entry *from the header field Exposure Time*). No template, the values seen and corrected in the sheet before a
         figure is made, and it serves any project, not only a recipe; but a label of several fields and words needs a template
         after all.
       - *A LaTeX command*, `\field{exposure}`: every text in Kurve is stored as LaTeX already, so there is no new syntax and
         no new escape rule, and an older Kurve shows the command as typed. But in the JSON file each backslash is doubled
         (`\\field`), awkward for whoever writes a recipe by hand or by an assistant.
       **Decided 12.12** (the user: *if the approach does not cause bugs down the line*): the list of fields named once (where
       the messy header names, formats, units and fallbacks live) with labels as parts naming its short names; the run
       window's table shows each file's values, so they are checked before a figure is made. What keeps it from causing bugs,
       each a rule with its test:
       - a label names only fields of the list: checked on every save and opening of a loop, as `projCheck` checks a project;
         a field in use is deleted by a second press that says who reads it, as a constant is (`constDlg`);
       - a short name is a plain word, never `group`, `file` or another built-in, never twice (`constNameWhy`'s rules);
       - a value goes into a label escaped (`natEsc`): a fuzzer of header values holding `_`, `$`, `\`, `{`, `}`, `^`, `%`,
         `~` and any script typesets each and compares the text drawn with the value;
       - a value is read once, one way (FILES_SPEC decision 3): a format applies to a number only, and the table shows each
         value as it will be printed;
       - header names are compared trimmed, with spaces run together and capitals ignored; two that match one name are
         refused by name, never one chosen;
       - a field is read from the group's first file (the signal), said in the table's heading;
       - a loop file carries its version, and each change to the format is an upgrade tested to give every older loop's
         labels the same text;
       - a loop written by hand or by an assistant is checked part by part, refused with where and why
         (*title, part 2: no field "exposur"; the fields are exposure, temp*).
    9. **What a recipe keeps of the graph.** A template (PLOT2_SPEC 7.7) leaves out titles, annotations, typed ranges and
       breaks (`TPL_DROP`), all of which a recipe needs. A recipe is a template and those, with their placeholders; `tplOfGraph`
       stays as it is.
    10. **The three gaps first, for everyone.** Y fitted to what is in the X range shown (a setting of the Y axis, on the
        linked zoom's `resolveYAuto`); a title that wraps or shrinks to the figure's width; an export named by a pattern. Each
        is a change every user gets, made and tested before the recipe.
    11. **Provenance.** The PNG's text (an `iTXt` chunk, beside the `pHYs` that `pngWithDpi` adds): the recipe's name and
        check code, Kurve's version, each raw file's name and SHA-256. A run also writes a short report beside the figures (a
        CSV: each group, its files, what was done, what was left out and why).
    12. **Recipes from elsewhere kept safe.** JSON read with a size limit; no regular expressions in the sorting rules (a
        pattern written badly can freeze a page), only patterns with `*` (matched in one pass), the name's stem
        (`impNameKey`) and header fields; formulas through `compileExpr`; file names from patterns through `safeName`, so a
        header cannot write `../`; output only into the folder chosen.
  - <a name="d13-walls"></a>**Bumps and walls ahead** (12.12):
    - **Fonts.** Offline, a PNG uses the fonts on that computer, so one recipe can give two figures on two computers, and the
      Google fonts the browser fetches are not there. D.2's fonts bundled with the program make figures the same everywhere;
      until then a recipe names its fonts and a run says when one was replaced.
    - **The command line needs a browser.** The drawing measures text with a canvas and the export rasterises with one, so
      nothing runs in plain Node: `kurve --recipe` is Electron with a hidden window (D.2), and a Linux machine with no screen
      needs a virtual display (Xvfb) or Electron's offscreen mode.
    - **Many files from the browser.** Only Chrome and Edge let a page write into a folder; elsewhere the figures come as one zip.
    - **Later versions of Kurve.** A step whose method improves (calibration's centre by a fit over its top three points) must
      not change an old recipe's figures: a step's behaviour is chosen by a setting the recipe writes, never by a changed
      default. A recipe names the Kurve that made it; a later one says when it cannot promise the same numbers.
    - **Real sorting is messier than one pair.** Not every sample has a background of its own: one dark for many, the background
      nearest in time (the header's date), or several averaged. Decided 12.12: the person sets it (<a href="#d13-pair">below</a>),
      and the table says which file went with which.
    - **Several colour centres, several ranges.** NV (637 nm) and SiV (737 nm) want different X ranges and labels. Decided
      12.12: settings the recipe asks for when it runs (<a href="#d13-ask">below</a>), so Nr1 to Nr3 are made at one range and
      then Nr4 and Nr5 at another, in the same window.
    - **Memory.** A run holds every group's columns until it ends. One project for the run (a record of all of it) unless it
      passes a size, then a project per group, dropped after its figure.
    - **A schema is kept.** The public names (point 4) and the file's form (point 8) are what recipes in people's folders are
      written in. A recipe carries its version, and a later Kurve upgrades an older recipe as it upgrades an older project
      (`migrate`), so a change stays possible, but each one is an upgrade written and tested for good: decided before the first
      recipe leaves the building, and held by point 4's test.
  - <a name="d13-pair"></a>**Pairing by the person's own patterns** (decided 12.12, the user's answer: each person names files
    their own way). A recipe holds the pattern of a signal and of its background, `*` standing for the group's name:
    - the user's `Nr*` and `Nr*_BG` pair `Nr3.asc` with `Nr3_BG.asc` as group *3*; others write `*_sig` and `*_dark`, or
      `sample *` and `bg *`. The extension is left out, capitals are ignored (as Windows does), and a name both patterns match
      (`Nr3_BG` matches `Nr*` too) is the more specific one's, the pattern with more fixed letters;
    - instead of a background pattern: *one file for every group*, or *the nearest in time* by a header field;
    - saved from work done by hand, the patterns are guessed from the two files' names and shown to be changed;
    - before a run the table shows every pair; a signal with no background, or two backgrounds for one group, is said by name,
      never guessed.
  - <a name="d13-ask"></a>**Settings fixed, or asked when it runs** (decided 12.12, the user's design). Each setting of a
    recipe is fixed, or left open with a value to start from and asked in the run window: a tick beside it when the recipe is
    saved, *Ask when it runs* (none by default). Dropping Nr1 to Nr3, the person sets the asked X range, watches each figure's
    preview change, and makes them; then drops Nr4 and Nr5, sets another range, and makes those. The figures of one run share
    the values asked, and its run file records them. A recipe with nothing asked runs straight from a drop.
  - <a name="d13-keep"></a>**A run file instead of a project** (decided 12.12, the user's design). Beside the figures each run
    writes one small file, `<name>.kurverun` (JSON, a few kilobytes):
    - the recipe as it was run (a copy, so a recipe edited later changes nothing), the values asked and given, the files read
      (each one's name, its path relative to the run file, its size and SHA-256), the groups and what each made, what was left
      out and why, Kurve's version and the date;
    - opened in Kurve, it reads the files again and rebuilds the run's project as it was when the figures were made, to look
      at, change, or save as `.kurve`; *Make again* writes the figures anew. Nothing is lost while the raw files are kept.
    - **Consequences:** the run file needs the raw files. Moved with them (the folder copied elsewhere), it finds them by their
      relative paths; else it asks for the folder, and a file whose check code differs is named and refused, never used. A
      later Kurve rebuilds it the same way (a recipe writes every setting, point 5) and says when it cannot promise the same
      numbers (its version is in the file).
    - **Beside it:** each PNG's text says the same in short (point 11), so a figure found alone still says what made it;
      while the run window is open, *Open in Kurve* on a group; *A CSV beside each figure* and *Keep the projects* for whoever
      wants the numbers or the `.kurve` files themselves.
  - **Effect on the code:** additive in the main. New: `MemStore`, the recipe page's boot and its one window, the recipe format
    (read, checked with line numbers, written), the public names, the runner, the sinks. Changed: the export (split), the Y
    axis (fitted to the range shown) and the title (fitted to the width), `boot()` (the store by the page's mode). Untouched:
    the pipeline, the drawing, the store's interface, `save()`'s rules. Checked by a flow (a recipe saved from a graph, run on
    three pairs, one pair broken), a drive of the schema and its refusals (a recipe with an assistant's mistakes in it), point
    4's test of the names, and the command line among D.2's flows.
  - **Order:** (a) the three gaps; (b) the export split and `MemStore`; (c) the public names and the schema, the decision that
    cannot be undone; (d) a recipe saved from a graph and run in its own tab, the figures into a folder or a zip; (e) the
    description for an AI and the refusals; (f) in the desktop program, the double-click, the shortcut and the command line
    (D.2). (a) and (b) are worth doing whatever is decided.
  - **Decided 12.12:** no fitting in a recipe yet (later, once the program is stable; planned on 2.1.2027, [LOOP_SPEC 9](LOOP_SPEC.md#9-fits)); files paired by the person's own
    patterns (<a href="#d13-pair">above</a>); a figure per group, all in one, or both, as the person chooses; settings fixed
    or asked when it runs (<a href="#d13-ask">above</a>); a run file beside the figures instead of a project
    (<a href="#d13-keep">above</a>).
  - **Decided 12.12, later:** the name, *Loop*: a curve that comes back to its start, as a run is made again (after *Kurs*,
    *Bahn*, *Route*, *Plotline* and *Stencil*); labels take the files' header fields through a list of fields named once,
    with labels as parts, and the rules of point 8 that keep it from causing bugs.
  - **Needs first:** files read as instruments write them, whole and the same way every time, and a reading kept by name
    (FILES_SPEC F.1 to F.4, the user's remark of 12.12: *we have to improve the import wizard engine, since files come in
    different formats*).

**Also on the list (the user's request of 10.12)**

- <a name="d11"></a>**D.11 A new plot in Plot setup (S).** *Done 10.12* (`tools/flows/plotsetup.mjs`). Before, Plot setup always starts from the column that is highlighted: the worksheet's
  selection, else the active column, with what its sheet remembers from the last time (`psuStart`, `psuRecall`). To make an
  unrelated plot, the person removes or replaces those curves one by one and checks where it goes. What changes:
  - **Plot › New plot…** opens Plot setup empty: no curves, nothing marked, *Into: A new graph*. The kind is the last one used,
    and the columns grid shows the sheet in front, or every sheet.
  - **New plot** on Plot setup's top bar, beside the kind, empties the dialog in the same way in one click, whatever it was
    opened on.
  - **What it plots…** opened on a graph gets *Make a new graph instead*. The same setup then goes to a new graph, and the graph
    it was opened on is left as it is.
  - **Remembering stays.** What a sheet remembers still gives the kind and each column's use, but it never adds a curve that was
    not chosen.
  - **Flow:** last week's project with a column highlighted. Plot › New plot… shows no curves; two columns of another sheet are
    ticked; OK makes a new graph with those two only, the graph in front unchanged. From a graph's *What it plots…*, *Make a new
    graph instead* leaves that graph as it was. Undo takes back the new graph alone.
- <a name="d12"></a>**D.12 The curves on the graph, as a list that reads (M).** *Done 10.12* (`tools/flows/plotsetup.mjs`; plot-drive's
  sections rewritten). The user's report of 10.12, with a screenshot: the part of Plot
  setup under the columns does not follow the design system and is not intuitive. Looked at on 10.12 (1440 px, dark):
  - **One curve is said three times.** The grid marks B as Y and A as X; the list says *B Nr2 against A Wavelength*; a second
    box under it says *B Nr2* again, with Range, Axis and Group. The second box looks like a second curve.
  - **The two halves can disagree.** A column ticked in the grid is not on the graph, nor in the preview, until *Add* or
    *Replace* is pressed. This is Origin's way; the user found it unintuitive, and here it is the cause of D.11's extra steps.
  - **The enabled button looks less like a button than the disabled ones.** *Remove* is a ghost button: it has no edge while it
    works. *Add*, *Replace*, ↑ and ↓ are drawn with the disabled look, a dashed edge, so they look more like buttons. The cause
    is a class, not this dialog: every ghost button, 53 in the page, gains an edge when disabled (`.btn:disabled`).
  - **The selected curve is a full-width filled bar.** Its *against A Wavelength* is a menu, but nothing shows it but a chevron
    after the words, so the bar reads as one large list box.
  - **Its actions are a toolbar on the heading.** Elsewhere in Kurve a list's actions are on its rows: the constants, the
    conditional formatting rules, the peaks, the bands.
  - **No curve shows how it will be drawn.** There is no colour, line or symbol beside its name, so the list does not connect
    with the preview or the legend.
  - **A gap.** An empty space as tall as three rows sits between the grid and the heading.

  What changes:
  - **The grid decides.** Ticking a column's Y puts a curve on the list and in the preview at once, and unticking takes it off.
    X, errors and labels ticked change the curves they belong to. *Add* and *Replace* go.
  - **A curve is one row, as the legend reads it.** Each row has, in order:
    - a grip to drag it (Alt+↑ and Alt+↓ by the keys);
    - a sample of its line or symbol in its colour, which opens the symbol and colour grid;
    - its name: the column's long name, with the letter or the sheet only where two columns share a name (`specName`'s
      rule);
    - *against Wavelength*, and its parts (± *Y error C*, *labels D*) as small chips, each a menu with its chevron;
    - a × at the end (Delete by the keys).
  - **The selected row opens in place.** Its Range, Axis and Group show inside that row, under its line, and the name is not
    repeated. The row is marked as the app's lists mark a selection.
  - **No toolbar.** The heading says *Curves (2)*. With none, the list says *Tick a column's Y to add a curve*.
  - **No gap.** The grid is as tall as its rows, up to eight, and then scrolls.
  - **Ghost buttons fixed everywhere.** A disabled ghost button keeps no edge; its words turn `--ink-off` and it takes the
    not-allowed pointer. DESIGN.md's states rule says so, and contrast-test checks it.
  - **The same on a graph** (*What it plots…*) and in D.11's empty setup.
  - **Checks.** Flow: a sheet of four columns. Tick two Ys and both are in the preview; untick one; drag the other above a third;
    remove it with ×; give the last one a range in its own row; open *What it plots…* on the graph made and find the same rows.
    `tools/plot-drive.mjs`'s Plot setup sections are rewritten for the new list.

<a name="built"></a>
### D.1 to D.4 worked out against the code (1.1.2027)

The user's word of 1.1: *Desktop program*. Before this was written, Kurve was run inside Electron 45 as it is (its store, the
compute worker and the graphs work, with no error) and a Windows build was made here. What that and a reading of the code settled:

- **What the page asks of the computer today,** every place of it: three font hosts (Google Fonts twice, jsDelivr for a PDF's
  fonts), the browser's file and folder pickers, downloads, `window.open` (a document moved out, a loop's page), the clipboard.
  Each gets the program's answer below; nothing else of the page reaches outside.
- **Electron itself talks to Google:** on its first start it asked `redirector.gvt1.com` for a spelling dictionary. So "no network"
  is enforced in the program and tested by a recorded proxy, not assumed.

**How it is built.**
- `desktop/`: `main.js` (windows, dialogs, files, the recent list), `files.js` (reading and writing, by itself so that it can be
  tested without a window), `fonts.js`, `updates.js`, `preload.cjs` (`window.kurveHost`), `prepare.mjs` (puts `kurve.html` and the
  fonts in place), the installer's settings. `kurve.html` is the page it shows, the same file as everywhere.
- **The page's address is `kurve://app/kurve.html`,** the program's own, so its storage is in the program's folder and no other
  page can read it. Its scripts carry a nonce made at each start: markup smuggled into the page cannot run.
- **Every request the page makes is answered by the program itself.** The font addresses are answered from the fonts that come
  with it (21 families from Fontsource, upright, italic, regular and bold; Latin, Latin extended, Greek and Cyrillic); any other
  address is refused and noted. The page's code for fonts stays as it is.
- **The cache is the store Kurve has** (IndexedDB): it writes each change as it is made, and the tests already hold it to
  reloads mid-change, two windows at once and a write refused. A project in the store is an entry of the cache; `file` (its path, size and time when
  last read or written) and `unsaved` (since when it has changes its file has not) are kept with it, and never written into the
  file. A project closed with nothing unsaved leaves the cache: its file is the project.

**What a person meets.**
- **The title bar is Kurve's own,** with the system's three buttons at its right: one bar, not two. Its middle says the project's
  name, which is its file's; a dot stands beside it while something is unsaved. Typing another name renames the file.
- **The start page** (D.1) is what a window without a project shows: *New project*, *Open project…*, *Unsaved work*, *Recent files*, the
  examples. A project opened from it takes that window. *File › Close project* comes back to it; the window's × closes the window.
  <a name="startpage"></a>**Reworked on 2.1.2027** (the user's word, with the loop's windows: [LOOP_SPEC](LOOP_SPEC.md#5-windows)). It was three small buttons on a dark grey field, pictures the size of a stamp and three lines of text beside each; that one
  can begin with data files stood nowhere once there were projects, and loops could be reached only from inside a project. Now:
  - **How to begin, as four large tiles:** *New project*, *Import data…* (a new project from files), *Open project…*, *Examples*. Each with one line that says what comes of it. Files dropped anywhere still do what they did.
  - **Unsaved work** first under them while there is any, on a ground of its own, with *Save* and *Discard…*.
  - **Recent projects as a gallery**, known by their pictures: the picture large, the name under it, when and in which folder on one line (the whole path in the tooltip). Pin and ⋯ on the picture, shown under the pointer and with the keys; a pinned one shows its pin. A
    field finds one by name or folder once there are more than eight.
  - **Loops**, each with the figure it was made from and the files it takes: pressed, its window opens.
  - On a light ground: nothing lies on a desk here.
- **File menu in the program:** New project (Ctrl+N), Open project… (Ctrl+O), Open recent ›, the workbook and the imports
  (Import… is Ctrl+I there), Save (Ctrl+S), Save as… (Ctrl+Shift+S), Revert to file, Previous save, Show in folder, Close project,
  Preferences…, Exit. *Back up all projects…*, *Delete project…* and the list beside the name go; a file is deleted where files are.
- **Keys a browser keeps to itself** work in the program: Ctrl+N, Ctrl+W (closes the tab in front), Ctrl+Tab (the document before
  this one), F11.
- **Closing** asks as decision 3 says. Exit with several projects unsaved lists them, each to be saved or kept.
- **Saving:** written beside the file and then put in its place, so a power cut leaves the old or the new, never half. A file
  changed by someone else since it was read is said before it is replaced. The save before is kept in the program's folder;
  *Previous save* puts it on the desk as an unsaved change, so the file changes only when the person saves.
- **A change of layout alone** (which tabs are open) is not an unsaved change; it goes into the file with the next save.

**Decided on the way** (each can be changed): the browser page and claude.ai's keep their list of projects and their keys; a
portable build keeps its cache beside itself, in *Kurve data*, where it may write there; the column alone cannot be dragged
between windows (a sheet or a graph can, from the Explorer), *Import from project…* takes columns from an open project or any file;
moving in (D.3) goes by the browser page's *Back up all projects…*, since a program cannot read a browser's storage: the backup
opened in the program is written out as one file a project, each read again and compared.

**Tests.** The stories run in the real program (Playwright's `_electron`), its system dialogs answered by the test. They are
beside the browser's (`tools/desktop/`), which stay as they are.

<a name="left"></a>
#### Done on 1.1.2027, and what is left

**What there is.** `node desktop/dist.mjs win` makes an installer (128 MB; for the person who runs it, no administrator rights, a
choice of folder) and a portable folder in a .zip (159 MB); `node desktop/dist.mjs linux` an AppImage (139 MB). Version 0.1.0,
unsigned. Both Windows files are made on Linux too, in 40 s, without a Windows and without wine.

**How it was tested.** On Linux, in the real program with its sandbox on: 103 checks (reading and writing by itself 18; a project as a
file, closing, the next start, a crash, a file changed by someone else 40; several windows 23; imports, exports, *Open with*, loops,
moving in, the network refused 22), and 8 on the packed program as people get it, the portable build among them. The Windows installer
was first run under wine, then on a real Windows, where you have used it and where GitHub tests it (below).

**On a real Windows, after every push** (your yes of 1.1.2027; `.github/workflows/windows.yml`, *Kurve on Windows* in the repository's
*Actions* tab). When the page, the program or its tests have changed, GitHub starts two machines with Windows Server 2025 and a
screen of 1920 × 1080. One runs the program's tests; the other builds the installer and the portable program, drives the portable one, and
tries the installer as a person would (`tools/desktop/installed.mjs`): installed into a folder with a space in its name; a project
double-clicked, and a second one into the same program; Maximise, Minimise and Close pressed with the real mouse; installed again over
itself; removed, with the unsaved work still there. It takes about seven minutes and costs nothing, as the repository is public; anyone
signed in to GitHub can download the builds of a run, for 14 days. A check that fails is written beside the commit.

**What the tests and the looking found, and changed.**
- Looking around marked a project as changed: a menu opened, a tab closed. Choosing a column and closing a tab are no change now.
- The −1 of cm⁻¹ lay over the m until the fonts had arrived, in the browser too.
- A window narrower than 860 px showed the start page without its menus.
- Read again as if it were someone else's: a file whose time alone had moved on (a network drive rounds it, a sync program touches it)
  would have been said to be changed by somebody at every save; what is in it is compared now. And where Windows refuses to put the new
  file in the old one's place, it is written into it, until now by a call that may stop before the end of a large one.
- The packaging tool writes a double-click's command without quotes round the program's path, which fails or worse for a user whose
  folder has a space in its name. The installer writes it again with quotes.
- On the way to a real Windows: a file double-clicked while Kurve was just closing could open nothing. Kurve runs once for a person, and
  the second start handed its file to a program that took nothing any more. It waits to be told now, and tries again until it is the one
  that runs (`ending.mjs` sweeps that moment; on Linux the old program lost the file at one moment of 22).
- The first run on a real Windows: once removed, Kurve left `.kurve`, `.kurveloop` and `.kurverun` pointing at a program that was gone. I had written that the
  uninstaller takes everything away; under wine I had not looked there. The packaging tool leaves them, our part of the installer takes them now.
- Words: the page says *this browser* in 208 places; the program's copy says *this computer*, and its Help has its own pages on
  projects, files and the cache.

**Left.**
- Not tested by a machine: two displays of different sizes (GitHub's Windows has one).
- macOS waits: there is no Mac to try it on (the user, 1.1.2027). Then signing, before the program is given out.
- A release on GitHub, which the update check looks for and from which anyone can download without signing in: the user's to decide.
- A single column is not dragged between windows (a sheet, a graph, a workbook or a scan is): it is copied and pasted, or taken by
  *Import from project…*. The browser's store is not emptied after moving in: the browser page deletes projects itself.

<a name="home"></a>
#### At home on Windows (1.1.2027, the second round)

The user's word: *I don't have a Mac to test it on, for now let's keep going with the Windows build.* The round was chosen by reading the
program as a person meets it on Windows, and by trying each thing on a real one (GitHub's). Two things are imitated there: the shutdown, by the messages
Windows sends to every program, and Excel, by cells put on the clipboard in the forms Excel puts them.

| What a person does there | What was found | Now |
|---|---|---|
| Shuts Windows down with Kurve open | When another program stopped the shutdown, Kurve went on as if it were ending: the next window closed without asking | Asked by Windows, Kurve only writes what was just typed; it ends, without a question, when Windows says so. A value typed right before is there at the next start |
| Shuts Windows down with several projects open and a value just typed in each | The windows share one cache, and Kurve ended before the last of them had written: **one value in twenty was gone** at the next start | Asked by Windows, Kurve has every window write, and answers a second later (Windows waits for five): once answered, a program is ended at once. 99 values in a row, none lost |
| Saves a file that is read only | Said in words. But the mark was copied onto the save kept from before, and then **no save of that project worked any more** | Fixed; and a save that fails no longer takes the place of the one kept |
| Renames a project whose file somebody else has changed meanwhile | The next save went over their change **without asking**: the new name had made Kurve take the file's new size and time as its own. Found by the random user below | It asks, as without the renaming |
| Types a value into a new project and double-clicks a project file before pressing Enter | The file opened in that window, which was still thought empty, and **the new project was gone** with the value. Found by the random user too, on GitHub's Windows | What is typed is entered first, and the file gets a window of its own |
| Saves, and types a new name before the save is written (a slow disk, a large project) | The file came back under its **old name**, and the window with it; the other way round there were two files. Found 2.1.2027 by the random user on a slow Windows. | A save, a renaming and a going back wait for one another. |
| Double-clicks a project file with Kurve's start page open behind another window | A new window opened, and the start page stayed | It takes the window that holds nothing, as Help says: the start page first, then a new project nobody has touched |
| Keeps changes to one file unsaved on two days, then opens the file | One of the two was offered, not always the newer | The newest, and the message says that older ones are on the start page |
| Opens those older changes while the file is open in another window | They opened under the same file, and saving them was refused, so closing with *Save* did nothing but say so | The start page says that the file is open, and they open as a copy of their own, or that window is shown |
| Types a value and chooses *Revert to saved…* or *Previous save…* at once | The value was not counted yet: nothing was said to be unsaved | What is typed is entered first, then Kurve asks |
| Closes a project and presses something on the start page at once | For a moment it still showed what it had listed before | It is emptied when it is put away, and drawn anew |
| Presses Alt, or Alt and a letter | Nothing | The menu bar, its letters underlined; F10 the same; Alt once more goes back. AltGr, Alt+1 and Alt held for the mouse are not taken for it |
| Opens, saves and imports in Windows' own dialogs | Right: each starts in its own place, a name without an ending becomes a `.kurve`, a file that is there is asked about | Tested with the real dialogs and real keys |
| Has a file open in another program, on the network, on a stick pulled out, under 390 characters, under a name Windows forbids | Right, each said in words or named so that Windows takes it | Tested |
| Copies a graph for another program, pastes cells from Excel | Right: a picture of 2050 × 1350 points; the cells' names, numbers and decimal commas | Tested with Windows' clipboard |
| Works at 125, 150 and 175 % | Right, also when it is changed while Kurve runs: nothing under Windows' three buttons, one row of tools | Tested |
| Goes through the installer's pages, installs a newer Kurve over one that runs, looks at the taskbar's recent list | Right | Tested; the right-click on the taskbar button has *New project* too |
| Types into a large project (300 columns) | Each value held the page for about 250 ms: the check code was worked out 2048 rows at a time, whatever their width | By cells: no pause longer than 50 ms |
| Reports that something is wrong | Nobody could say which Kurve it was, and an error of the program itself was Electron's bare message | About and the start page name version, day and commit; the program's errors are kept (`errors.log`) and listed with the page's in Preferences, whose *Copy* says which Kurve, which Windows and which screen |

**A loop without a window** (promised in <a href="#d13">D.13</a>). For a script or a measurement program that wants its figures as soon as the files are there:

    Kurve.exe --loop "NV.kurveloop" --out "Figures" "Nr*.asc"

- **Files:** named, a folder of them, or with `*`, which Windows leaves to the program. A run file in place of the loop uses its answers again.
- **Said:** one line for each figure made and each sample left out, with why. Exit code 0: all made; 3: some left out; 1: nothing made.
- **Nothing asked:** a figure that is there is an error unless `--replace` is given. A mistake in the line is said with the line as it should be.
- **Apart from the Kurve that is open:** a process of its own, its folder a temporary one, so several can run at once. Two figures take about 2.5 s here.
- **Found from the loop:** *Copy command* in the ⋯ beside its name gives the line with this computer's path.

**Several projects at once** (from D.10). Four open, one with 60 graphs and figures, 60 sheets, 300 columns and a scan of a million cells: on GitHub's Windows each small one opens in under a second and takes about
125 MB, the large one opens in 0.7 s and takes 470 MB (Kurve by itself 200 MB), and closing gives it back; a graph is found by its name in a second. `tools/desktop/many.mjs` holds these to budgets.

**Days at random** (`tools/desktop/day.mjs`). A random user makes projects, types, saves, saves over other files, renames, reverts, goes back to the save before, closes in each of the three ways, exits with several open, opens from the lists, from files and out of the cache,
discards, leaves values half typed, kills the program, shuts Windows down, and changes or deletes files behind its back. After each step every window, every file and the start page's list are compared with what they should hold.

**Checked by GitHub on a real Windows after every push:** all of this, in `tools/desktop/native.mjs`, `installed.mjs`, `loop.mjs`, `many.mjs` and `day.mjs`, beside the tests from before.

**The order.** D.11 and D.12 first: they are one piece of work on Plot setup, need none of the open decisions, and come from
daily use. Then D.1 to D.4, Windows first: the file and the window are what everything after them rests on (the layout saved
in the file, recent files, one window per project). Then D.5 to D.7, which are most of the daily friction inside a project. D.8
and D.9 come last (D.14, versions and AutoSave, before D.9 since 1.1.2027, and after COVERAGE_SPEC since 2.1.2027). D.13, if the user takes it, after D.2: its window and its recipes can be built in the page before. Signing comes last, just
before the program is given out.

## 5. The desktop program's safety

- **The page cannot reach the computer.** It runs with Node switched off, in Chromium's sandbox, with context isolation, so it
  has no access to the computer beyond what the preload script lends it.
- **The preload lends a handful of calls:** open a file chosen in the system's dialog, save to a file the person opened or
  chose, the recent list, show a file in its folder, open a new window, and mark the window as edited; for a recipe (D.13),
  write new files into the folder the person chose for its figures, and nowhere else.
- **The main process opens only files the person chose,** in a dialog or through the system (a double-click, *Open with*, a
  drop). Every path is checked, and a `.kurve` file goes through the same checks as today (`pfCheck`'s refusals in words, the
  size limit).
- **No navigation away from the page.** New windows are only Kurve's own: a document dragged out, the detached windows.
- **No network but the update check:** a content policy allowing only the program's own files, and a request filter that
  refuses everything but the main process's one request to GitHub's list of releases, which Preferences can turn off (§3.4).
- **Recovery and preferences stay with Kurve,** in the program's own folder under the user's profile, which no web page can
  read.
- **Updates are installed only when the person says,** from an installer whose signature is checked first; the page never
  fetches code.

## 6. What does not change

- `kurve.html` stays one file with no dependencies, and runs by itself in Chrome. The program feature-detects the desktop's
  calls (`window.kurveHost`) and uses the browser's file access otherwise.
- Every test that drives `kurve.html` in Chromium keeps doing so. The program's flows are added beside them.
- The `.kurve` format stays as it is (FOUNDATION_SPEC 1.1). The layout and the recent list are additions it already makes room
  for (`extra`).

## 7. Open questions for the user

1. ~~Electron or Tauri?~~ Electron (10.12).
2. ~~Which systems?~~ All three, Windows first (10.12). ~~Signed?~~ With a certificate of our own (11.12, in place of
   unsigned for now), bought and used last, before the program is given out (11.12).
3. ~~Tabs or the floating desk?~~ Tabs and splits, the floating desk kept as a setting (10.12).
4. ~~The project list?~~ It goes. Unsaved work is kept in the cache, closing warns with *Close and keep in the cache*, and the
   next start asks which to open, with the date of each one's last session (10.12, decision 3).
5. ~~How many earlier saves?~~ The previous save only (10.12).
6. ~~No network?~~ An update check, and nothing else; it can be turned off (12.12, decision 4).
7. ~~The page in Chrome as a second way in?~~ The program only (12.12, decision 5); the page in claude.ai stays as it is.
8. ~~The Explorer always beside the documents?~~ Beside or over them, as Preferences say (12.12, decision 7).
9. ~~D.13: its name, figures, settings per group, labels' fields?~~ *Loop*; a figure per group, all in one, or both; settings
   fixed or asked when it runs; a list of fields named once, with labels as parts (12.12).

## Sources (10.12)

- [Origin, Project Explorer](https://docs.originlab.com/origin-help/project-explorer/);
  [Pin windows (FAQ-1170)](https://docs.originlab.com/quick-help/pin-windows/);
  [Combining projects, a second instance (FAQ-427)](https://docs.originlab.com/quick-help/import-data-from-origin-opj/);
  [Origin 2024b](https://www.originlab.com/2024b); [Origin 2025b](https://www.originlab.com/2025b);
  [The Project Explorer Tool (1999)](https://www.originlab.com/pdfs/dec99_1.pdf)
- [Prism Navigator](https://graphpad.com/guides/prism/latest/user-guide/using_prism_navigator.htm);
  [Families of sheets](https://graphpad.com/guides/prism/latest/user-guide/families_of_sheets.htm);
  [Navigating large projects](https://graphpad.com/guides/prism/latest/user-guide/using_tips_for_navigating_large_proj.htm)
- [JMP, Rearrange files in projects](https://www.jmp.com/support/help/en/17.0/jmp/rearrange-files-in-projects.shtml);
  [Manage files and open windows](https://www.jmp.com/support/help/en/19.0/jmp/manage-files-and-open-windows.shtml)
- [Excel, the single document interface](https://learn.microsoft.com/en-us/office/vba/excel/Concepts/programming-for-the-single-document-interface-in-excel);
  [Navigation pane](https://support.microsoft.com/office/use-the-navigation-pane-in-excel-ddd037e7-22e3-41f0-8bbd-07f5479e92bf);
  [Recover your files](https://support.microsoft.com/topic/dc901de2-acae-47f2-9175-fb5a91e9b3c8)
- [Tableau, Navigate and organise sheets](https://help.tableau.com/current/pro/desktop/en-us/environ_workbooksandsheets_sheets_organize.htm)
- [VS Code, User interface](https://code.visualstudio.com/docs/getstarted/userinterface);
  [JupyterLab interface](https://jupyterlab.readthedocs.io/en/stable/user/interface.html)
- [Apple, File management](https://developer.apple.com/design/human-interface-guidelines/file-management);
  [Core app behaviours (archived)](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/DocBasedAppProgrammingGuideForOSX/StandardBehaviors/StandardBehaviors.html)
- [Multiple-document interface](https://en.wikipedia.org/wiki/Multiple-document_interface)
- [Electron, Security](https://electronjs.org/docs/latest/tutorial/security);
  [Automated testing](https://electronjs.org/docs/latest/tutorial/automated-testing);
  [Playwright, Electron](https://playwright.dev/docs/api/class-electron)
- [Tauri, configuration](https://v2.tauri.app/reference/config/)

## Sources on signing (11.12)

- [Code signing options for Windows app developers](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options);
  [SmartScreen reputation](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation)
- [Artifact Signing outside the US and Canada](https://github.com/Azure/artifact-signing-action/issues/81)
- [EV certificates no longer give immediate reputation](https://www.todesktop.com/blog/posts/windows-apps-psa-ev-certs-do-not-grant-immediate-reputation-anymore)
- [Certum, code signing](https://shop.certum.eu/code-signing.html); [SignPath Foundation](https://signpath.org/)
- [GÉANT TCS](https://security.geant.org/services/tcs/); [the end of the Sectigo contract](https://uni-jena.de/en/286869/2024-11-20-sectigo-end-of-contract)
