# XAE check-in bundle specification (version 1.0.0)

Documentation license: CC BY 4.0. Richard Collins, The Internet Foundation. Written Dec 22, 2026.

This is a plan and a working draft for the lossless check-in bundle written by the Chrome extension "XAE Lossless Capture & Converter" (tools/xae-extension in ImproveXandGrok). It records one capture of an AI conversation that is open in a browser tab, with provenance, digests and every exception.

Rules for every record: "#"-prefixed open header lines, then a tab-separated column row, then data rows. UTF-8, LF line endings. No JSON anywhere in the bundle. (Chrome's own manifest.json inside the extension is the only JSON file, because Chrome Manifest V3 requires it.)

## Bundle files

Each capture is saved in its own folder named xae-checkin-<timestamp>, for example xae-checkin-20261222T201500Z-123. The folder holds exactly these five files:

- checkin.tsv: the one canonical metadata and provenance record (one data row).
- exceptions.tsv: every problem, scrub action and mismatch found during the capture (zero or more data rows).
- raw_dom.html: the lossless archive copy: the page DOM after the scroll/expand pass, cloned and scrubbed of secrets and scripts.
- xae_paste.html: the X Article Editor form produced locally by the bundled xae-core.js and parsers.js (the same files as https://richardcollins.org/tools/xae/).
- xae_paste.txt: the plain-text form of xae_paste.html, used as the text/plain clipboard fallback.

The lossless archive (raw_dom.html) and the XAE paste (xae_paste.html) are kept separate on purpose: the archive keeps everything the page showed, and the paste is the lossy, XAE-safe form, with every lossy change listed by the converter's own exception log.

## checkin.tsv

Header lines:

- # format: xae-checkin-tsv
- # version: 1.0.0
- # spec: CHECKIN_SPEC.md (ImproveXandGrok tools/xae-extension)
- # bundle_files: the five file names, tab-separated
- # columns: the column names, tab-separated

Column row (13 columns, tab-separated):

    capture_id	actor	owner	source_url	captured_utc	selector_version	expected_turns	captured_turns	raw_dom_bytes	raw_dom_sha512	raw_dom_sha256	manifest_sha256	status

Columns:

- capture_id: unique id for this capture, xae-<UTC timestamp>-<milliseconds>, for example xae-20261222T201500Z-123.
- actor: the tool that made the capture, "XAE Lossless Capture & Converter 1.0.0 (Chrome extension)".
- owner: the owner of the conversation record, from the popup's Owner field (default "Richard Collins").
- source_url: the tab URL, with token-like query parameters replaced by [removed].
- captured_utc: capture time, ISO-8601 UTC, for example 2026-12-22T20:15:00Z.
- selector_version: the host selector contract used: gemini-v1, aimode-v1 or chatgpt-v1; empty if the host is unsupported.
- expected_turns: the number of turns expected. If the page exposes data-xae-expected-turns, that number; otherwise the number of turn elements found by the contract after the scroll/expand pass.
- captured_turns: the number of turn elements found by the contract.
- raw_dom_bytes: exact byte count of raw_dom.html (UTF-8).
- raw_dom_sha512: lowercase hex SHA-512 of raw_dom.html.
- raw_dom_sha256: lowercase hex SHA-256 of raw_dom.html.
- manifest_sha256: SHA-256 of the pinned manifest.tsv that the bundled engine was checked against (pinned_manifest.tsv, copied from https://richardcollins.org/tools/xae/manifest.tsv).
- status: one of ok, partial_mismatch, selector_failed, empty_capture (see below).

Both SHA-512 and SHA-256 are recorded so the format stays usable if one algorithm is retired later (crypto-agility).

## exceptions.tsv

Header lines:

- # format: xae-exceptions-tsv
- # version: 1.0.0
- # capture_id: the capture id
- # selector_version: the selector contract
- # entries: number of data rows
- # escaping: how detail_escaped is escaped
- # columns: the column names, tab-separated

Column row (5 columns, tab-separated):

    capture_id	turn_index	code	selector_version	detail_escaped

Columns:

- capture_id: same id as in checkin.tsv.
- turn_index: zero-based index of the turn the problem belongs to, or -1 for the whole capture.
- code: the exception code (see below).
- selector_version: the selector contract in use when the problem was found.
- detail_escaped: plain-English detail. Backslash is written as \\, tab as \t, newline as \n, carriage return as \r, so every row stays on one line with exactly 5 columns.

Exception codes:

- UNSUPPORTED_HOST: the tab is not gemini.google.com, Google Search AI Mode on www.google.com, chatgpt.com or chat.openai.com.
- SELECTOR_MISMATCH: the contract's container or turn selectors did not match the page. The capture stops; it never falls back to generic prose scraping.
- TURN_COUNT_MISMATCH: expected_turns and captured_turns disagree, or the converter found a different number of turns.
- COLLAPSED_NODE: a turn is still collapsed, hidden or empty after the scroll/expand pass.
- EMPTY_CAPTURE: the page or the captured DOM is empty.
- EXPAND_PASS_ERROR: the scroll/expand pass itself raised an error.
- SCRUBBED: a secret-scrubbing action (for example "1 <script> element(s) removed"). Informational, not a failure.

## Loud failure contract (status)

- ok: the contract matched, turns were found, no collapsed turns, and turn counts agree. raw_dom.html and xae_paste.html are both written.
- partial_mismatch: turns were found, but a turn is collapsed or empty, or turn counts disagree. The bundle is still written so the problem can be inspected, and the status says it is not complete.
- selector_failed: the host is unsupported or the selectors did not match. raw_dom.html is still saved (scrubbed) as evidence, and xae_paste.html and xae_paste.txt are written empty. No prose scraping is attempted.
- empty_capture: the page or capture is empty. Same handling as selector_failed.

The popup shows the status, the turn counts and the exception count after every capture, in red when the status is not ok.

## Secret-scrubbing rules

Before raw_dom.html is written or returned to the popup, the capture clones the page DOM and removes or replaces, in the clone only:

- every <script> and <noscript> element;
- every <input type="password"> element;
- every <meta> element whose attributes mention csrf, token or nonce;
- nonce attributes, and data-token, data-auth, data-csrf, data-api-key and data-session attributes;
- "Bearer <token>" strings, replaced by "Bearer [removed]";
- token-like URL parameters (access_token, auth, token, key, api_key, sig, signature), replaced by [removed], both in the DOM and in source_url;
- inline event handler attributes (onclick and similar).

The extension never reads document.cookie, never reads browser storage of the host site, and never sends the capture anywhere: files are only downloaded to the user's own Downloads folder, and the XAE copy stays on the local clipboard.

Each scrub action is recorded as a SCRUBBED row in exceptions.tsv, so the archive shows what was removed.

## Clipboard

"Capture & Copy for X Article Editor" writes text/html and text/plain with ClipboardItem inside the popup button's own user gesture, never from the background service worker. If rich clipboard writing is blocked, it falls back to copying the HTML source as plain text (navigator.clipboard.writeText, then execCommand) and says so in the popup.

## Engine parity

The extension bundles exact copies of xae-core.js and parsers.js from https://richardcollins.org/tools/xae/. scripts/build_extension.py checks them byte for byte (bytes, sha512, sha256) against pinned_manifest.tsv and stops with an error on any drift. The popup repeats the sha256 check when it opens.
