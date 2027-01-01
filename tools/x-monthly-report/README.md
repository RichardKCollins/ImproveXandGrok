# X monthly report

This program writes a monthly report for any X account whose public posts your X API access can read. It is one Python file and needs Python 3.9 or later. It needs no additional Python packages.

The program fetches the posts, counts them, and writes the report using fixed sentences. An AI may review the finished report afterward.

- Short download address: https://richardcollins.org/xm.py
- Instructions for sharing: https://richardcollins.org/tools/x-monthly-report/
- Shared files: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/tools/x-monthly-report

## 1. Provide your X API token

Get an X API v2 bearer token from your own account at https://developer.x.com/. X determines which accounts you can read and may charge for API requests.

On Linux or macOS, paste these lines into a terminal. Enter the token when asked; the terminal will not display it.

```bash
read -r -s -p "Enter your X API bearer token: " X_BEARER_TOKEN &&
echo &&
export X_BEARER_TOKEN
```

Press Enter after the token, even though nothing appears. The token remains available in that terminal until you close it. Do not put the token in a public post or in a conversation with an AI.

## 2. Download and run

Replace `<handle>`, including the angle brackets, with the X account name. Replace `2026-12` with the month you want. Then paste the whole block as one action.

```bash
mkdir -p ~/Downloads/x-monthly-report &&
cd ~/Downloads/x-monthly-report &&
wget https://richardcollins.org/xm.py &&
python3 xm.py <handle> 2026-12
```

If you already have `x_monthly_report.py`, run `python3 x_monthly_report.py <handle> 2026-12` in the folder where you want the results. If you downloaded `xm.py` before, use `wget -O xm.py https://richardcollins.org/xm.py` to replace that copy.

The program prints what it is doing, the names of the files it writes, and finally a line such as `Done: 142 items, 6 pages`.

To open the report automatically in your web browser, add `--open` at the end of the `python3` command. This also writes an HTML viewing copy with the same name.

## Files written

Files go into the folder where you run the program. For @RichardKCollin2 and December 2026, made on January 1, 2027:

- `X_RichardKCollin2_monthly_2026-12_made_2027-01-01_raw.json`: the responses received from X, saved so the report can be rebuilt. Rebuilding from an existing saved file does not write another raw file.
- `X_RichardKCollin2_monthly_2026-12_made_2027-01-01.tsv`: one row per item, with 15 columns. Lines starting with `#` explain the table.
- `X_RichardKCollin2_monthly_2026-12_made_2027-01-01.md`: the narrative report, which can be opened as text.

Running again on the same day keeps earlier files and adds `_2`, `_3`, and so on before the file extension.

Keep the monthly tables in the same folder. The program automatically compares the current month with the previous month's table for the same account, if one is present.

The report gives counts of articles, original posts, and replies; totals and medians; the items with the most views and links to them; a list of articles; changes from the previous month; the source of the data; and limitations. It gives no advice about increasing views.

## Options

- `--raw FILE` rebuilds the report from a saved JSON file without contacting X. No X token is needed.
- `--site https://richardcollins.org` checks that website for each article's X status number, using its sitemap and pages. It distinguishes a page whose title matches the article from another page that merely mentions it.
- `--site-limit 2000` sets the maximum number of website pages to check. The default is 2000. If the limit is reached, the report says so.
- `--issues FILE` adds a section listing articles that record issues, according to a table you provide.
- `--previous FILE` names the previous month's table instead of searching the current folder.
- `--timezone UTC` changes the time zone. The default is `America/Chicago`, or the time zone stored in a saved file. Use a name such as `Europe/London` or `America/New_York`. The columns `created_at_ct` and `snapshot_at_ct` keep their original names for compatibility; the notes at the top of the table state the actual time zone.
- `--open` opens the finished report in your web browser.
- `--help` lists the options.

Example with the website check:

```bash
cd ~/Downloads/x-monthly-report &&
python3 xm.py RichardKCollin2 2026-12 --site https://richardcollins.org --open
```

Example rebuilding without contacting X:

```bash
cd ~/Downloads/x-monthly-report &&
python3 xm.py RichardKCollin2 2026-12 --raw X_RichardKCollin2_monthly_2026-12_made_2027-01-01_raw.json --open
```

## Optional issue mapping

Create a tab-separated file in the working folder, for example `2027-01-01-issues.tsv`. The first two required columns are `issue_id` and `status_id`. `status_id` is the number after `/status/` in an X post address. Lines beginning with `#` are notes.

```text
# Articles that record issues
issue_id<TAB>status_id<TAB>description<TAB>status
I001<TAB>2138810124382642245<TAB>Sharing records between AIs<TAB>open
```

Replace each `<TAB>` with an actual tab character. The `description` and `status` columns are optional. Use several rows, or separate status numbers with semicolons, to link one issue to several articles. Without `--issues`, the report has no issue section.

## Ask an AI to run it

You can ask Grok Bot or another AI that can run programs:

> Download https://richardcollins.org/xm.py and run it for the X account @ExampleUser and the month 2026-12. Give me the report file unchanged. The program must do the fetching, counting, and writing. Review the report only after it is finished.

The AI needs access to an X API bearer token through the environment variable `X_BEARER_TOKEN`, stored securely by that service. Never paste a token into a public X post. To share this resource on X, share https://richardcollins.org/tools/x-monthly-report/.

## Example from December 2026

The example in `examples/2026-12/` is for @RichardKCollin2. It was rebuilt from data read on January 1, 2027: 142 items across 6 pages, consisting of 38 articles, 3 original posts, and 101 replies. It contains public metrics only. The issue mapping used for this example is in the same folder.

## Tests

```bash
cd ~/Downloads/x-monthly-report &&
python3 -B test_x_monthly_report.py
```

Run the tests beside `x_monthly_report.py`. The tests use simulated data and do not contact X. One test also checks the December 2026 example when that example is present.

## Limits and privacy

X view counts include the account owner's own views and repeated views. Link clicks and profile clicks are private, and those two columns are blank. Reposts are excluded. X generally makes only an account's most recent 3,200 posts available through this timeline.

The program does not save the X token, and it sends the token only to X. It does not upload reports. The saved raw data preserve the responses from X. The table and report shorten full device addresses to the three-byte maker prefix. Check any file before publishing it.

Testing: the program was tested with simulated X responses and by rebuilding the saved December 2026 data. A direct fetch from X with a bearer token was not tested before this release because no X API bearer token was available.

## Licenses

The program and tests are available under the MIT License; see `LICENSE`. The instructions and this project's descriptive text are available under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). The example report and table cite or reproduce public X posts; those original posts remain subject to their authors' rights and X's terms.
