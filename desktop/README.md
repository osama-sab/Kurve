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
the page. Tests, from the folder above: `node tools/desktop/files.mjs`, `windows.mjs`, `outside.mjs`, `packed.mjs`.
