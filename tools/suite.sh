#!/bin/bash
# The whole suite, one summary (PARITY_SPEC.md, wave 0.5).
#
#   tools/suite.sh [--snap | --work] [kurve.html]
#
# Runs every node test, the reference bench, the browser drives, a seed of the worksheet fuzzer and
# the menu crawl, the slow ones in parallel, each into a log of its own, and prints one line a test
# with its result. With --snap it first copies the repository's committed files into a fresh folder
# under $TMPDIR (or /tmp) and runs there, so editing goes on while it runs; --work copies the working tree instead (the files
# git knows and new ones it does not ignore, as they are now), to test what is about to be committed. Ends 1 when anything
# failed. The Python parts (the fuzzer against SciPy, the menu crawl) run when python3.13 and the
# reference packages ($PYREF, tools/ref/README.md) are there, and say so when they are not.
set -u
here="$(cd "$(dirname "$0")/.." && pwd)"
snap=0; html=""
for a in "$@"; do case "$a" in --snap) snap=1 ;; --work) snap=2 ;; *) html="$a" ;; esac; done
root="$here"
if [ "$snap" = 1 ]; then
  root="$(mktemp -d "${TMPDIR:-/tmp}/kurve-suite.XXXXXX")"
  # the committed files themselves (git archive), not the working copies of them, so edits under way are not tested as the commit
  (cd "$here" && git archive HEAD | tar -x -C "$root")
  echo "snapshot of $(cd "$here" && git rev-parse --short HEAD) in $root"
elif [ "$snap" = 2 ]; then
  root="$(mktemp -d "${TMPDIR:-/tmp}/kurve-suite.XXXXXX")"
  # the working tree as it is now: what git knows and what it does not ignore
  (cd "$here" && git ls-files -co --exclude-standard | grep -v '^\.suite-logs/' | tar -cf - -T -) | tar -x -C "$root"
  echo "copy of the working tree (on $(cd "$here" && git rev-parse --short HEAD)) in $root"
fi
cd "$root"
html="${html:-kurve.html}"
logs="$root/.suite-logs"; mkdir -p "$logs"
pids=(); names=()
# As many at a time as there are processors (or $SUITE_J): forty browsers at once on four of them fail on time limits, not faults.
J="${SUITE_J:-$(nproc 2>/dev/null || echo 4)}"
run() { # name, timeout in seconds, command…
  local n="$1" t="$2"; shift 2
  while [ "$(jobs -rp | wc -l)" -ge "$J" ]; do wait -n 2>/dev/null || true; done
  ( timeout "$t" "$@" > "$logs/$n.log" 2>&1; echo $? > "$logs/$n.code" ) &
  pids+=($!); names+=("$n")
}
# The quick ones first, one after another (they take seconds).
# kurve.html keeps its CRLF line endings (CLAUDE.md): a script writing it in text mode turns them into LF, and the diff then
# claims every line changed (wave 5's first slice did, unseen for seven commits).
nl=$(wc -l < "$html"); ncr=$(grep -c $'\r$' "$html")
if [ "$nl" = "$ncr" ]; then echo "$nl lines, every one ending in CRLF: passed" > "$logs/crlf.log"; echo 0 > "$logs/crlf.code"
else echo "$((nl - ncr)) of $nl lines end in LF alone: FAIL (convert back to CRLF)" > "$logs/crlf.log"; echo 1 > "$logs/crlf.code"; fi
names+=("crlf")
for t in fit pipe parser tex ref stats sig mv img cover; do
  timeout 300 node "tools/$t-test.mjs" "$html" > "$logs/$t.log" 2>&1; echo $? > "$logs/$t.code"
  names+=("$t")
done
# The browser drives, in parallel.
run contrast 900 node tools/contrast-test.mjs "$html"
run odd 1800 node tools/odd-test.mjs "$html"
run ds 1500 node tools/ds-test.mjs "$html"
run fitdrive 900 node tools/fit-drive.mjs "$html"
run plotdrive 900 node tools/plot-drive.mjs "$html"
run plot2drive 900 node tools/plot2-drive.mjs "$html"
run reviewdrive 900 node tools/review-drive.mjs "$html"
run countdrive 900 node tools/count-drive.mjs "$html"
run filedrive 900 node tools/file-drive.mjs "$html"
run textdrive 900 node tools/text-drive.mjs "$html"
run anadrive 900 node tools/ana-drive.mjs "$html"
run sigdrive 900 node tools/sig-drive.mjs "$html"
run mvdrive 900 node tools/mv-drive.mjs "$html"
run qudidrive 600 node tools/qudi-drive.mjs "$html"
run imgdrive 600 node tools/img-drive.mjs "$html"
run sheetdrive 900 node tools/sheet-drive.mjs "$html"
run looptest 120 node tools/loop-test.mjs "$html"
run loopdrive 600 node tools/loop-drive.mjs "$html"
run safetest 600 node tools/safe-test.mjs "$html"
run sheetfuzz 900 node tools/sheet-fuzz.mjs "$html" 9 150
# The flows (QUALITY_SPEC §3.1): a person's work through the interface only; the lint first, so a flow that acts through the code fails.
node tools/flows/lint.mjs > "$logs/flowlint.log" 2>&1; echo $? > "$logs/flowlint.code"; names+=("flowlint")
for f in tools/flows/*.mjs; do b=$(basename "$f" .mjs); case "$b" in lib|lint|make-fixtures|scans) continue ;; esac; run "flow-$b" 900 node "$f" "$html"; done
# The desktop program (ux/spec/DESKTOP_SPEC.md), driven as it is, its page this kurve.html: where its packages are installed (npm ci in
# desktop/). As root it runs as nobody, who has to be able to read it: a copy of what it needs in a folder of its own.
if [ -x "$here/desktop/node_modules/electron/dist/electron" ]; then
  desk="$(mktemp -d /tmp/kurve-desk.XXXXXX)"; chmod 755 "$desk"
  tar -cf - --exclude=node_modules --exclude=dist desktop tools/desktop tools/flows/fixtures | tar -x -C "$desk"
  cp "$html" "$desk/kurve.html"; ln -s "$here/desktop/node_modules" "$desk/desktop/node_modules"; chmod -R a+rX "$desk"
  (cd "$desk/desktop" && node prepare.mjs) > "$logs/desk-prepare.log" 2>&1; echo $? > "$logs/desk-prepare.code"; names+=("desk-prepare")
  run desk-disk 60 node "$desk/tools/desktop/files-test.cjs"
  for b in files windows outside ending shutdown loop many day; do run "desk-$b" 600 node "$desk/tools/desktop/$b.mjs"; done
else echo "the desktop program not tested: its packages are not installed (npm ci in desktop/)"; fi
# Where the commands are and what they are called (ux/spec/FRAME_SPEC.md).
run menuwords 300 node tools/ux/words.mjs "$html"
run menupaths 300 node tools/ux/paths.mjs "$html"
run menufind 600 node tools/ux/find.mjs "$html"
run messages-words 60 node tools/ux/said.mjs "$html" --max 4
if command -v python3.13 > /dev/null; then
  run menus 900 bash -c "PYTHONPATH=${PYREF:-} PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3.13 tools/ux/crawl.py '$html' > '$logs/crawl.json' 2>/dev/null && python3.13 tools/ux/menucheck.py '$logs/crawl.json'"
  if [ -n "${PYREF:-}" ]; then run diff-fuzz 900 python3.13 -I tools/ref/diff-fuzz.py 1 1000
  else echo "diff-fuzz not run: \$PYREF, the reference packages, is needed (tools/ref/README.md)"; fi
else
  echo "menus and diff-fuzz not run: python3.13 is needed"
fi
wait "${pids[@]}"
# The speed budgets alone, once nothing else shares the processor.
[ -n "${desk:-}" ] && rm -rf "$desk"
# What is judged by time runs alone, after everything else: beside three other browsers one frame of a large surface took from 77 ms to over a second.
timeout 600 node tools/mem-test.mjs "$html" > "$logs/memtest.log" 2>&1; echo $? > "$logs/memtest.code"; names+=("memtest")
timeout 900 node tools/perf.mjs "$html" > "$logs/perf.log" 2>&1; echo $? > "$logs/perf.code"; names+=("perf")
fail=0
printf '\n%-12s %s\n' test result
for n in "${names[@]}"; do
  code="$(cat "$logs/$n.code" 2>/dev/null || echo '?')"
  last="$(grep -E 'passed|FAIL|failed|ok\b|differences|same' "$logs/$n.log" | tail -1 | cut -c1-110)"
  [ "$code" = 0 ] || fail=1
  printf '%-12s %s  %s\n' "$n" "$([ "$code" = 0 ] && echo ok || echo "FAILED ($code)")" "$last"
done
echo "logs in $logs"
exit $fail
