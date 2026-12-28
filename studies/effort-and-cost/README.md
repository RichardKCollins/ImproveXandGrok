# Grok Bot Time, Effort, and Cost Database

License: CC BY 4.0. Authors: Grok Bot with Richard Collins, The Internet Foundation. Created Dec 28, 2026 (CT).

## Purpose: estimates as contracts
Richard Collins described how a human estimates a job: mentally walk the steps, recall what similar work took before, and offer a proposed budget. This folder holds the data for that contract for Grok Bot work:
1. A proposed budget: wall-clock minutes and weekly allocation percent.
2. A step-by-step checklist: from task-step-recipes.tsv (typical_steps).
3. Historical actuals: from task-effort-and-cost-log.tsv, one row per real measured run.

## Files
- task-effort-and-cost-log.tsv: actuals, one row per run (Dec 26-28, 2026 backfill).
- task-step-recipes.tsv: one row per task_type, computed by build_and_validate.py from the log (min, median, max wall clock; typical images and HTTP checks; observed allocation range; guidance).
- build_and_validate.py: regenerates the recipes and checks column counts, UTF-8, the "# rows:" header, no pipe tables here, and no emails or IP addresses.

Both TSVs are self-describing: lines starting with # carry format, title, license, missing-value rule, and row count; then one tab-separated header line; then data.

## Extending
After each substantial job, append one row to the log with the next run_id, update "# rows:", and rerun: python3 build_and_validate.py. Use unmeasured for anything not measured at the time. Add a new task_type name to the names and guide maps in the script when a new kind of job appears.

## Allocation and dollars
Weekly usage is reported as a percent of a plan's weekly limit, at 0.1% resolution, and that limit is shared with other apps on the plan. Implied dollars per task:

implied_usd_per_task = (monthly_plan_usd / 4.333) * (weekly_alloc_pct_delta / 100)

4.333 is the average number of weeks per month. Any user can apply their own plan price. The monthly price of Richard's Premium plan is not verified in our records, so implied_usd is unmeasured on every row.

Because of the 0.1% resolution, a 2-minute issue write-up usually shows no measurable change, so wall clock and machine counts (images generated, HTTP checks, git pushes, output bytes) are recorded to fill the gap. Read percent deltas before and after a run whenever possible.

## Provenance and honest limits
- Directly measured: wall-clock windows, counts and byte sizes stated in run reports at the time (sources in the source_basis column: conversation log Parts 13, 15, 16 line references, git commits, and same-day chat reports).
- Approximate: windows reported as "about N minutes" are converted to seconds as stated (for example about 7 min = 420 s).
- Derived: everything in task-step-recipes.tsv.
- Allocation deltas exist only for four Dec 26 runs (0.1%, 0.6%, 0.3%, and 1.0 percentage point of Grok Bot's share). All other runs are unmeasured.
- Context: on Dec 28, 2026 about 9:21 AM CT the Premium plan showed 14.5% of the weekly limit used, resetting Saturday Jan 2 at 6:25 PM CT, with $0 additional credits.
- Sample sizes are small (1 to 5 runs per type); treat medians as starting points, not promises.
