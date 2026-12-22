# XAE Lossless Capture & Converter (Chrome extension, version 1.0.0)

Richard Collins, The Internet Foundation. Dec 22, 2026.

A small Chrome Manifest V3 extension that captures a Gemini, Google Search AI Mode or ChatGPT conversation straight from the open browser tab, copies it in X Article Editor form, and exports a lossless check-in bundle. It reads the page itself, so it spends no AI tokens and does not rewrite anything. This is a first working version (a hope for further testing on real conversations), not a finished product.

## Files

- CHECKIN_SPEC.md: the #-header check-in bundle specification (checkin.tsv, exceptions.tsv, statuses, scrubbing rules).
- pinned_manifest.tsv: exact copy of https://richardcollins.org/tools/xae/manifest.tsv that the bundled engine is checked against.
- src/: the extension itself, loaded unpacked in Chrome.
- src/manifest.json: Chrome's extension manifest (the only JSON file; Chrome requires it).
- src/vendor/xae-core.js and src/vendor/parsers.js: exact copies of the standalone converter modules on richardcollins.org/tools/xae/.
- src/selectors.js: versioned host selector contracts gemini-v1, aimode-v1 and chatgpt-v1, with loud failure codes.
- src/checkin.js: formats checkin.tsv and exceptions.tsv, scrubs secrets, computes sha512 and sha256.
- src/content.js: runs in the tab: scroll/expand pass, contract checks, clone and scrub.
- src/popup.html and src/popup.js: the popup with the two buttons.
- src/background.js: minimal service worker.
- src/pinned_manifest_meta.js: generated constants (pinned manifest and engine digests).
- scripts/build_extension.py: parity gate and deterministic packaging into release/.
- scripts/test_extension.js: tests, run with node.
- release/xae-extension-v1.0.0.zip: packaged extension.

## Load it unpacked in Chrome on Ubuntu or Debian

1. Open Chrome and type chrome://extensions in the address bar.
2. Turn on "Developer mode" (switch at the top right).
3. Click "Load unpacked".
4. Choose the folder ImproveXandGrok/tools/xae-extension/src (the folder that contains manifest.json).
5. The extension "XAE Lossless Capture & Converter" appears in the list. Pin it from the puzzle-piece Extensions menu if you want it on the toolbar.

## Use it

1. Open a Gemini conversation (gemini.google.com), a Google Search AI Mode thread (www.google.com with udm=50), or a ChatGPT conversation (chatgpt.com).
2. Click the extension icon. The popup shows the detected host and selector contract, the pinned manifest.tsv sha256, the bundled engine parity check, and the Owner field (default "Richard Collins").
3. "Capture & Copy for X Article Editor": captures the conversation, converts it locally, and puts the X Article Editor form on the clipboard (text/html plus text/plain). Paste into the X Article Editor.
4. "Export Lossless Check-In Bundle": downloads checkin.tsv, exceptions.tsv, raw_dom.html, xae_paste.html and xae_paste.txt into Downloads/xae-checkin-<timestamp>/.
5. The popup shows the status (ok, partial_mismatch, selector_failed or empty_capture), the expected and captured turn counts, and every exception. If the page markup has changed, the capture fails loudly instead of guessing.

## Build and test

From the ImproveXandGrok repository root:

    python3 tools/xae-extension/scripts/build_extension.py
    node tools/xae-extension/scripts/test_extension.js

build_extension.py checks src/vendor/xae-core.js and src/vendor/parsers.js against pinned_manifest.tsv (bytes, sha512, sha256) and exits with an error on any drift. It writes src/pinned_manifest_meta.js and packages release/xae-extension-v1.0.0.zip deterministically.

test_extension.js needs node and, for the page-capture tests, Google Chrome (google-chrome) in headless mode. It checks selector matching and loud failure, the scrubber, the TSV formats, end-to-end conversion with the bundled engine, and the build parity gate (including that a changed xae-core.js makes the build fail).

## Known limits (not yet verified on live sites)

- The selector contracts are based on the markup these sites used when the converters were written. If a site changes its markup, the capture reports SELECTOR_MISMATCH; the contract then needs a new version (for example gemini-v2).
- Google Search AI Mode markup is the least certain of the three. It may need adjustment after the first real capture.
- Very long threads that unload off-screen turns completely (virtualized lists) may show a turn-count mismatch; that is reported, not hidden.
