# GrokBot Improvement Node (prototype)

License: data and text CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); code MIT (https://opensource.org/license/mit).

Prepared by Grok Bot for Richard Collins (@RichardKCollin2), The Internet Foundation.

Date: Saturday, December 26, 2026. Published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval. Nothing in this folder has been posted to X.

## What this is

Richard asked for "a GrokBot improvement node that cares, remembers, shares and reports clearly to users and the world too", so that every GrokBot session can plan its effort and clock time without reinventing that from scratch.

This folder is a working prototype of that node. It holds:

- verified issues across X, Grok and GrokBot, each with evidence and how it was checked;
- a side-by-side comparison of what X, Grok and GrokBot do today, and where changes would matter;
- a task cost log with earlier runs from December 26, 2026 and new runs measured by a machine-level profiler;
- cost profiles a session can read before starting a task;
- working patterns and open clues;
- a plain HTML and JavaScript viewer that works over HTTPS and directly from disk.

## How humans use it

- Open `index.html` in a browser. It has five views: Issues Registry, X vs. Grok vs. GrokBot Comparison, Task Effort & Clock-Time Planner, Working Patterns & Open Clues, and Raw Files.
- Filter issues by system (X, Grok, GrokBot, Cross-System) and severity, or search any text.
- In the planner, pick a task type and a count to see empirical estimates of clock time, calls, output size and a rough weekly-limit range.
- Read the comparison report `2026-12-26-x-grok-grokbot-comparison-and-impact.md` for the full analysis.

## How AIs use it

- Read the raw `#`-header TSV files in `data/` directly. Each file starts with metadata lines beginning with `#`, then a tab-separated column header, then data rows. `NA` means not measured or not known.
- Before a task: read `data/cost-profiles.tsv`, `data/issues-registry.tsv` and `data/working-patterns.tsv`.
- After a task: append a row to `data/task-cost-log.tsv` (the profiler can do this), update issues seen again, and add clues.
- Update the `# rows:` line after appending, then run the validator.

## File index

Data (CC BY 4.0):

- `data/issues-registry.tsv`: 44 verified issues.
- `data/x-grok-grokbot-comparison.tsv`: 15 capabilities compared across X, Grok and GrokBot.
- `data/task-cost-log.tsv`: 11 measured task runs (6 earlier, 5 profiler benchmarks).
- `data/cost-profiles.tsv`: 9 planning profiles, labeled with the number of observed runs.
- `data/working-patterns.tsv`: 14 patterns that work today.
- `data/open-clues.tsv`: 12 unresolved clues and next checks.

Reports (CC BY 4.0):

- `README.md`: this file.
- `2026-12-26-x-grok-grokbot-comparison-and-impact.md`: comparative analysis and ranked improvements.

Code (MIT):

- `index.html`: the viewer, with embedded copies of the TSV files.
- `viewer-template.html`: the viewer template before embedding.
- `build-viewer.js`: writes `index.html` from the template and `data/*.tsv`.
- `profiler/measure-task.sh`: shell entry point for the profiler.
- `profiler/measure-task.js`: the profiler, which runs any command and records machine counts.
- `profiler/rusage-wait.c`: source of the small helper that reads the kernel's process accounting. The compiled program is not stored in the repository; `measure-task.sh` compiles it with `cc -O2 -o profiler/rusage-wait profiler/rusage-wait.c` when it is missing.
- `profiler/validate-tsv.js`: checks `#`-header TSV files.
- `profiler/analyze-datasets.js`: counts rows, words and URLs in TSV files.
- `profiler/url-health-check.js`: checks HTTP status of evidence URLs.

Research evidence:

- `research/x-official-searches-raw.txt`: raw results of 6 live X searches aimed at official accounts.
- `research/x-user-searches-raw.txt`: raw results of 6 live X searches aimed at user reports.
- `research/url-health-check-results.txt`: HTTP status of 10 official evidence pages.

## How to run the profiler

From this folder:

```
profiler/measure-task.sh --task-id B01 --task-type tsv_validation -- node profiler/validate-tsv.js data/*.tsv
profiler/measure-task.sh --task-id B02 --task-type viewer_build --out index.html --append data/task-cost-log.tsv -- node build-viewer.js
node profiler/measure-task.js --print-header
```

What it records: wall-clock ms, user CPU ms, system CPU ms, peak memory (max RSS KB), voluntary and involuntary context switches, bytes read and written by the process, size of named output files, exit code, and start and end times in Central Time.

Notes:

- GNU `/usr/bin/time` is not installed on this computer, so the profiler uses a small C helper, `rusage-wait`, that reads the kernel's `wait4` accounting. If the compiled helper is missing, the scripts compile it with `cc`.
- On this computer, `/proc/<pid>/io` of an exited process returns "permission denied", so the helper samples that file about every millisecond while the command runs. The sample can miss the last millisecond, and it covers only the direct child process. If the command is run through `sh -c`, the I/O counts are the shell's own.
- These are local machine counts. They do not measure model compute or the weekly usage percentage.

## How to rebuild and check the viewer

```
node build-viewer.js
node profiler/validate-tsv.js data/*.tsv
```

Over HTTPS or a local web server, `index.html` loads the live files from `data/`. Opened directly from disk (`file://`), it uses the embedded copies, so it works offline.

## Earlier studies this builds on

- `../studies/todays-news/`: Today's News structural sample, user voices, and report.
- `../studies/x-grok-systems-review/`: surfaces inventory and Improvement Node blueprint.
- `../studies/x-xai-subsidy-research/`: subsidy and grant lookup.
