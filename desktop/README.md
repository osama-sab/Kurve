# Kurve as a program

The page is `../kurve.html`, the same file as in a browser; this folder is the window round it (Electron). How it is built and why:
`../ux/spec/DESKTOP_SPEC.md`.

Once, in this folder (Node 22 or newer):

    npm ci
    npx install-electron

Then:

    npm start               the program, from the sources
    node dist.mjs win       dist/Kurve-<version>-setup.exe and Kurve-<version>-portable.zip (on Linux too)
    node dist.mjs linux     dist/Kurve-<version>-linux.AppImage

The builds are unsigned, for testing: Windows says so before it runs one (*More info*, *Run anyway*).

`node prepare.mjs` copies the page and the fonts into `app/`; the commands above do it, a test run by hand needs it after a change of
the page. Tests, from the folder above: `node tools/desktop/files.mjs`, `windows.mjs`, `outside.mjs`, `shutdown.mjs` (Windows
ends with several projects open), `loop.mjs` (a loop without a window), `many.mjs` (several projects at once, against budgets), `day.mjs [steps] [seed]` (a random user of projects and files), and on
what `dist.mjs` built `packed.mjs`; on Windows also `native.mjs` (Windows' own dialogs, clipboard, scaling, a shutdown) and
`installed.mjs`, which installs Kurve and removes it, and so does nothing where Kurve is installed.

GitHub runs all of them on a real Windows after every push that touches the page, the program or its tests
(`../.github/workflows/windows.yml`; the repository's *Actions* tab). Each run keeps the installer, the portable program and
pictures of the screen for 14 days.
