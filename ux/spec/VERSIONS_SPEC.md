# AutoSave and versions, kept on this computer (proposed and taken 1.1.2027)

The user's request of 1.1.2027: *Is it possible to create an auto-update functionality like that of microsoft office and use the same
functionality as git to keep track of the changes made, we have built the foundation in history, make sure it is a preference. The save
is only local. Review this idea, see how we could implement it and what should we look out for to avoid any inconveniences and errors that
might occur down the line.* This is the review and the plan. Taken the same day (*I like this implementation of using versions and autosave*), with §4's defaults; nothing is built yet.

*Auto-update* is read here as Office's **AutoSave**, since the sentence goes on about saving. Kurve putting a new version of itself in place is another
matter: DESKTOP_SPEC decision 4, which needs a signed program first.

## 1. The answer in short

Yes, and most of what it needs is there. It is two things, and they are better built and switched apart:

- **Versions:** Kurve remembers earlier states of a project, says what changed from one to the next, and brings back all of it or one thing.
- **AutoSave:** the project's file is written without Ctrl+S.

**Versions come first.** Alone they can only help: they write into Kurve's own folder and never into a person's file. AutoSave alone is dangerous: a
change made by mistake is in the file a minute later. With versions under it, that is undone by two clicks.

**Office does not do this for local files.** Its AutoSave and version history work only for files in OneDrive or SharePoint; a file on the computer's own disk gets
AutoRecover, a copy after a crash. The nearest model is macOS, whose documents save themselves and keep their versions on the same disk.

## 2. What is there, and what the History is not

| There today | What it does | What is missing for this |
|---|---|---|
| The cache | Each change is written within a second, and survives a crash, a shutdown and a power cut | One state only, the newest |
| *Previous save…* | The file as it was before the last save | One state only. With AutoSave it would be **a minute old** (tried: after two automatic saves, Friday's file was gone from it) |
| Undo | 40 steps, each exact | Gone when the project is closed |
| The History's Log | What was done, in words | **The last 80 lines**, and words only: nothing can be brought back from it, and after 120 changes the first 40 are gone |
| The History's flow chart | Each column's steps with their settings | The steps as they are now |
| The original data's record | A check code for each state of the data | The codes prove a state, they do not hold it |
| Undo's merging by thing | Compares a graph, a sheet, a step with its earlier self by its id | Used by undo only. It is the start of *what changed* |

So the History gives the **words** and the **ids**. What is new is the store of states, and reading two states against each other.

## 3. Measured (1.1.2027)

Three projects, changed at random through Kurve's own commands (colours, titles, texts, steps, fits, values typed, new graphs), a state taken after
each change. *Whole files* keeps a `.kurve` for each. *Pieces* keeps each column's and each image's values once, and for each state only the small rest.

| Project | One file | States | Whole files | Git on the files | Pieces |
|---|---|---|---|---|---|
| 6 spectra, 6 graphs | 21 kB | 60 | 1.2 MB | 0.9 MB | **0.4 MB** |
| 20 confocal scans of 200 × 200 | 1.1 MB | 24 | 27 MB | 25 MB | **1.0 MB** |
| Three signals of a million rows | 12.4 MB | 9 | 109 MB | not tried | **12 MB** |

- **Git itself is the wrong tool for these files.** A `.kurve` is compressed, so git finds nothing in common between two of them and keeps each whole.
  Given the same projects as plain text it does as well as the pieces (1.3 MB for the scans), once it has packed them; before that they take 35 MB.
  But people's files are not plain text, git would have to come with Kurve, and it can say which line of a file changed, not that Graph 2 got another title.
- **Git's idea is the right one:** each piece of content is kept once, under the check code of what is in it, and a version is a list of pieces.
  Kurve already keeps columns as pieces of their own and already has the check code (SHA-256).
- **What a save holds up:** writing the whole file stops the page for 1 ms, 60 ms and 280 ms in these three projects. Saving a version by pieces
  needs only what changed.
- The million-row project grew by 2 MB for one typed value, as its whole column is a new piece. Long columns are kept in blocks, so that one value costs one block.

<a name="4"></a>

## 4. Decisions (taken 1.1.2027)

The numbers in them (5 minutes, 7 days, 3 months, 2 GB) are settings in one place, so another wish changes a line until it is built and a preference after.

1. **Two switches** in Preferences › *Saving*: *Keep versions*, on to begin with, and *AutoSave*, **off** to begin with.
   - AutoSave changes the user's own design of 10.12 (*the cache never writes to a file by itself*), so it is a choice a person makes. Office's users
     complain about finding it switched on.
   - It can be switched off for one project, for a reference file that must stay as it is: a click on *Saved* in the status bar.
   - With *Keep a history of changes* off, no versions are kept either: that switch promises that nothing is recorded but errors.
2. **When a version is made:** when you save; when a project is closed; while you work, once changes have rested, at most one every 5 minutes; and
   always just before something replaces the project (going back, *Revert to saved…*, a file that somebody else changed). The state a project was **opened** in is always one.
   Nothing is kept when nothing changed but the view.
3. **How long:** every version of the last 7 days, then the last of each day for 3 months, then the last of each week. One you gave a **name** stays until you delete it.
4. **How much space:** 2 GB for all projects together, to be changed in Preferences, which says how much is used. When it is full, the oldest unnamed versions go first;
   a project's newest never goes.
5. **Where:** in Kurve's own folder, beside the cache but apart from it, so that damage to one leaves the other. **Never inside the `.kurve` file:** a file sent to somebody must not carry what was deleted
   from it. *Save a copy with its versions…* makes one on purpose, to move to another computer.
6. **No git words.** People see *versions*, *what changed*, *go back*, *bring back*, *name*. No commit, branch, merge or staging.

| Git | In Kurve |
|---|---|
| commit | a version, made by itself, its message the changes in words |
| log | the list of versions by day |
| diff | *What changed*, by thing: a graph, a column, a step |
| checkout | *Open to look*, in a window that cannot be changed |
| revert, reset | *Go back to this*: the state now is made a version first, so going back can itself be taken back |
| restore one file | *Bring back* one graph, sheet, column or image |
| tag | a name |
| branch | *Save as file…* from a version: another project |
| merge | not here; combining two people's files is review (PARITY_SPEC wave 11) |

## 5. What a person does

- **I spoiled a graph an hour ago.** File › *Versions…* (or the History's tab of that name). The days, and under each the versions: *14:05, Graph 2: title and 3 curves; Intensity: a
  step*. Press one: a picture of it and what changed since, each in words with the value before and after. *Bring back* beside Graph 2 puts that graph back, and nothing else. One undo step.
- **I deleted a sheet last week.** Typing its name in the list finds the versions that had it. *Bring back* returns it with the columns its graphs need.
- **Which version went into the paper?** *Name…* when it is sent; it stays.
- **What did I do on Tuesday?** Two versions chosen: *What changed between them*.
- **AutoSave is on.** The status bar says *Saved 14:05*. Closing asks nothing. A project that was never saved still asks where.

## 6. What could go wrong, and what is done about it

**With AutoSave**

| What happens | Why | What is done |
|---|---|---|
| **A half-typed value is entered.** Tried: an automatic save while *1234* is typed leaves **12** in the cell | Saving today first enters what is being typed, which is right for Ctrl+S | AutoSave never enters anything. It waits while a value is typed, something is dragged, a dialog is open, a step is previewed or a fit runs |
| An old project opened to try something is changed for good | There is no *don't save* any more | AutoSave off by default; the state at opening is always a version, and *Revert to saved…* goes back to it |
| The save before is a minute old | One copy is kept, replaced at each save | Versions take its place |
| A colleague's file is overwritten | Both have it open from a network drive | The check that exists (size, time, contents) is made before each automatic save. Changed by somebody else: AutoSave **stops** for that project and says so in the status bar; it never replaces, and never opens a dialog by itself |
| OneDrive or Dropbox uploads the file all day, or makes a *conflicted copy* | The whole file is new at each save | Not every few seconds, as Office does: the cache already holds each change, so the file only has to be current for others. After 30 seconds of rest, at most once a minute; rarer for large files and slow drives (at most a twentieth of the time spent writing); always on leaving the window and on closing |
| The file cannot be written: read only, the drive is away, the disk full | As today, but nobody pressed Save | Said once, quietly; tried again at growing intervals. The cache has the work, and closing asks as it does today |
| A colleague's older Kurve cannot open the file any more | A newer Kurve wrote it in a newer form | A project made by an older Kurve is not written by itself until it was saved once by hand |
| The page stutters | Large projects take up to 0.3 s to write | Written in pieces, between what the person does |

**With versions**

| What happens | Why | What is done |
|---|---|---|
| The disk fills | Every state of everything | Pieces, thinning, a limit. When the disk is nearly full no version is made, and saving goes first |
| **A version cannot be opened when it is needed** | Damage nobody noticed, or a newer Kurve that reads the old form wrongly | Each piece is checked against its code when read; a damaged one costs only the versions that use it, and the list says which. Versions of every earlier form are opened in the tests for good |
| A piece is deleted that a version still needs | Clearing up while a version is being written: git's own classic trap, for which it waits two weeks | One part of the program alone writes and clears. Pieces are written first, the version's line last, so a power cut leaves a spare piece and never a broken version. Spare pieces go only after a day |
| Two projects' versions are mixed | A file copied in Windows is the same project twice | The file carries an id. The same id at another path while the first file is still there is a copy, with a list of its own that names where it came from. The first gone: it was moved, and its versions go with it |
| A deleted patient's or sample's data are still there | Versions remember | *Delete versions…* for a project or for all, which says what goes; never in a file that is sent |
| **It is taken for a backup** | It is on the same disk | Said where versions are switched on and in Help: a broken disk takes both |
| Going back loses something newer | One press replaces everything | The state now is made a version first; comments stay as they are now; the message has *Undo* |
| A thing brought back reads columns that have gone | A graph without its sheet | What it needs is named and comes with it |
| The list cannot be read: 300 lines of *changed* | One line a state | Grouped by day; what changed said by thing, at most three, the rest counted; searched by name |

## 7. How it is built

- **The store** (`desktop/versions.js`, by itself and tested without a window, as `files.js` is): a folder a project, with `pieces/` (each compressed, named by its SHA-256) and a list,
  one line a version (number, time, why it was made, name, what changed, its pieces). The number orders them, not the clock, which can be set back.
- **A version's contents** are what the file holds (`pfDoc`: the project, its comments, its tabs), the long columns and images by their pieces. So opening one goes the way opening a file goes: checked, brought
  up to date, refused in words.
- **What changed** is read from two states, not from the Log: things by their id, values by their pieces' names (equal names, equal values, nothing read). It is the first half of wave 11's *Compare* and is built so that
  wave 11 takes it over, with its id for a project's file (11.6, 11.7).
- **AutoSave** is `hostSave` in two halves: making the bytes without touching what the person is doing, and writing them with the check that is there.
- **The program only.** The page in a browser keeps what it has. Loops keep no versions.

**Its place:** after [COVERAGE_SPEC](COVERAGE_SPEC.md)'s first and second priority (the user, 2.1.2027), as D.14, and still before *The project at a glance* (D.9), signing and the first release: who gets Kurve then gets it with versions under it from the first day, and its
*What changed* is the first half of wave 11.

**Slices**, each a story driven in the real program first, and each useful by itself:

1. **V.1 The store:** pieces, the list, thinning, the limit, damage.
2. **V.2 Versions made:** when, the project's id through renaming, moving and copying, what changed in words.
3. **V.3 Seeing them and going back:** the History's *Versions* tab, *What changed*, *Open to look*, *Go back to this*, names.
4. **V.4 Bringing back one thing:** a graph, a sheet, a column, an image, with what it needs.
5. **V.5 AutoSave,** with its switch in Preferences and the one for a project.
6. **V.6 The round on Windows:** the random user of projects and files (`day.mjs`) with both on.

**Tests that decide whether it may go out.** Every version made in a random day is opened again and equal to the project as it was; the program is ended at each of some hundred moments while a version
is written, and the list still reads; a full disk; a clock set back; a damaged piece; a file copied, moved, renamed and changed by somebody else; typing without a pause while AutoSave runs; 2 000 versions listed in
a tenth of a second.

## 8. Left out

- Versions in the cloud or shared between computers: local only, as asked. In a folder that syncs, only the file syncs.
- Merging two lines of work (wave 11).
- Proof for an auditor: the codes show damage, not who changed what.

## Sources (1.1.2027)

Read as search engines show them; the pages themselves could not be opened from here.
- Microsoft: [What is AutoSave?](https://support.microsoft.com/office/collab-files/what-is-autosave),
  [What you should know about AutoSave](https://support.microsoft.com/en-us/office/what-you-should-know-about-autosave-88e0f80f-e5ea-441b-9c5a-259f08490ae7);
  its users on [finding it switched on](https://techcommunity.microsoft.com/discussions/microsoft-365/autosave-feature-causing-frustration/133757)
- Apple: [View and restore past versions of documents on Mac](https://support.apple.com/guide/mac-help/mh40710)
- OriginLab: [Is there an auto save feature for projects?](https://docs.originlab.com/quick-help/autosave-project/) (one backup a project, unsaved ones kept 7 days, no list of versions)
- Visual Studio Code: [Local history, version 1.66](https://code.visualstudio.com/updates/v1_66) (an entry at each save, 50 a file)
- Git: [git gc](https://git-scm.com/docs/git-gc) (unused objects kept two weeks),
  [Packfiles](https://git-scm.com/book/en/v2/Git-Internals-Packfiles.html)
