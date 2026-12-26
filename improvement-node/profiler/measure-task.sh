#!/usr/bin/env bash
# measure-task.sh - shell entry point for the GrokBot Improvement Node machine profiler.
# License: MIT (https://opensource.org/license/mit)
#
# Passes every argument to profiler/measure-task.js, which runs the command under the
# rusage-wait helper (kernel wait4 rusage plus sampled /proc/<pid>/io counters).
# GNU /usr/bin/time is used only as a fallback if Node.js is missing and /usr/bin/time exists.
#
# Examples:
#   profiler/measure-task.sh --task-id B1 --task-type tsv_validation -- node profiler/validate-tsv.js
#   profiler/measure-task.sh --task-id B2 --out index.html --append data/task-cost-log.tsv -- node build-viewer.js
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ ! -x "$HERE/rusage-wait" ] && [ -f "$HERE/rusage-wait.c" ]; then
  cc -O2 -o "$HERE/rusage-wait" "$HERE/rusage-wait.c"
fi

if command -v node >/dev/null 2>&1; then
  exec node "$HERE/measure-task.js" "$@"
fi

if [ -x /usr/bin/time ]; then
  # Fallback: GNU time. Prints its report to stderr; it does not write TSV rows.
  CMD=()
  SEEN=0
  for a in "$@"; do
    if [ "$SEEN" = 1 ]; then CMD+=("$a"); elif [ "$a" = "--" ]; then SEEN=1; fi
  done
  exec /usr/bin/time -v "${CMD[@]}"
fi

echo "measure-task.sh: needs Node.js, or GNU /usr/bin/time as a fallback." >&2
exit 2
