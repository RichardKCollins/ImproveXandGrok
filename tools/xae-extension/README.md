# XAE Lossless Capture & Converter (Chrome extension, version 1.1.0)

Richard Collins, The Internet Foundation. Version 1.0.0 Dec 22, 2026; version 1.1.0 Dec 23, 2026.

A small Chrome Manifest V3 extension that captures a conversation with an AI straight from the open browser tab. It can copy the conversation in X Article Editor form, export a lossless check-in bundle, and (new in version 1.1.0) download a fuller Markdown file of the conversation with cleanup, a provenance header and capture notes. It reads the page itself, so it spends no AI tokens and does not rewrite anything. A matching standalone script, `console/export-ai-conversation.js`, does the same Markdown export from the browser's F12 Console with nothing to install. These are working versions and hopes for further testing on real conversations, not finished products.

## What is new in version 1.1.0

- Markdown export for Google Search AI Mode, Gemini, ChatGPT, Grok (grok.com and x.com/i/grok), and a generic fallback for any other page.
- Two export modes, chosen in the popup:
  - Full Archive Markdown: tables are kept as Markdown tables. For your local archive, GitHub, or uploading to another AI such as Gemini.
  - XAE-Safe Markdown: every table is rewritten as lists, and no Markdown pipe tables remain, so it pastes into the X Article Editor.
- A file name box you can edit. It is filled in with a clean name made from the conversation title and the date, for example `ai-mode-sounds-of-all-languages-2026-12-23.md`.
- Every exported file has three parts:
  - Provenance header: lines starting with `#` giving the source URL, detected platform, conversation title, capture time in UTC and in local time with its time zone and offset (for example America/Chicago, UTC-06:00), exporter and selector version, user and assistant turn counts, raw DOM and Markdown body byte and character counts, and SHA-256 and SHA-512 digests of the conversation body.
  - Cleaned conversation body, between the lines `<!-- BEGIN CONVERSATION BODY -->` and `<!-- END CONVERSATION BODY -->`. The digests cover exactly this text.
  - Capture notes and audit trail at the end: counts of turns, headings, code blocks, tables, links, fixed empty-label links, images, and detected SVG, iframe, canvas and shadow-DOM content, plus warnings for anything dropped, inferred or possibly missing.
- The earlier features (Capture & Copy for X Article Editor, Export Lossless Check-In Bundle, the pinned manifest check) are unchanged.

## Cleanup done by the Markdown export

These come from checking a real 168 KB export of a 47-reply Google Search AI Mode conversation that Richard made on Dec 23, 2026 with the earlier console script.

- Page chrome is left out: `Skip to ...` links, `Notebooks`, `Recent`, `Settings`, `# Shared`, `0 files`, `Copied to clipboard.`, and the composer and account menus that Google put in the middle and at the bottom of that export.
- The line `Use code with caution.` after each code block is removed.
- A code language shown on its own line above a code block (`bash`, `python`, ...) is moved into the opening fence, so the fence line reads `bash` right after the three backticks.
- Links with no visible text (citation badges, video cards) get a label from the link's `aria-label`, `title` or image alt text, or else from the site name, for example `[youtube.com](https://www.youtube.com/watch?v=...)`.
- In Google Search AI Mode, later turns in a long thread can lose the `## You said:` heading. When a `### AI Mode reply for ...` heading has no user heading before it, the user heading is rebuilt from the prompt text above the reply, or from the reply heading if that text is not found. Each rebuilt heading is listed in the capture notes.
- `[Highlight start]` and `[Highlight end]` markers left by Google's text highlighting are removed.
- Images are kept as `![alt](src)`. Inline `data:` images are kept in full and noted; `blob:` images are noted because they stop working when the tab closes.
- SVG icons without a label are skipped and counted. SVG drawings with a label, iframes, canvases, video and audio are recorded as a short note and listed in the capture notes.

## Files

- CHECKIN_SPEC.md: the #-header check-in bundle specification (checkin.tsv, exceptions.tsv, statuses, scrubbing rules).
- pinned_manifest.tsv: exact copy of https://richardcollins.org/tools/xae/manifest.tsv that the bundled engine is checked against.
- src/: the extension itself, loaded unpacked in Chrome.
- src/manifest.json: Chrome's extension manifest (the only JSON file; Chrome requires it).
- src/vendor/xae-core.js and src/vendor/parsers.js: exact copies of the standalone converter modules on richardcollins.org/tools/xae/.
- src/selectors.js: versioned host selector contracts gemini-v1, aimode-v1 and chatgpt-v1, with loud failure codes, used by the check-in capture.
- src/checkin.js: formats checkin.tsv and exceptions.tsv, scrubs secrets, computes sha512 and sha256.
- src/content.js: runs in the tab: scroll/expand pass, contract checks, clone and scrub.
- src/md-export.js: the Markdown exporter (platform detection, DOM to Markdown, cleanup, provenance header, capture notes). Plain JavaScript.
- src/popup.html and src/popup.js: the popup with its buttons, export mode choice and file name box.
- src/background.js: minimal service worker.
- src/pinned_manifest_meta.js: generated constants (pinned manifest and engine digests).
- console/export-ai-conversation.js: the standalone F12 Console script. It contains an exact copy of src/md-export.js, and the tests check that the copy is exact.
- scripts/build_extension.py: parity gate and deterministic packaging into release/.
- scripts/test_extension.js: tests, run with node.
- scripts/fixtures/: saved test pages for Gemini, ChatGPT, Grok, Google Search AI Mode and a generic page, plus a small sample of an earlier Markdown export.
- release/xae-extension-v1.1.0.zip: packaged extension, version 1.1.0. release/xae-extension-v1.0.0.zip is the earlier version, kept unchanged.

## Load it unpacked in Chrome on Ubuntu or Debian

1. Open Chrome and type chrome://extensions in the address bar.
2. Turn on "Developer mode" (switch at the top right).
3. Click "Load unpacked".
4. Choose the folder ImproveXandGrok/tools/xae-extension/src (the folder that contains manifest.json). If an earlier version is already loaded, click its reload arrow after updating the files.
5. The extension "XAE Lossless Capture & Converter" appears in the list. Pin it from the puzzle-piece Extensions menu if you want it on the toolbar.

## Use the extension

1. Open the conversation: Gemini (gemini.google.com), Google Search AI Mode (www.google.com with udm=50), ChatGPT (chatgpt.com), or Grok (grok.com or x.com/i/grok). For a long thread, scroll to the top first so older turns are loaded.
2. Click the extension icon. The popup shows the detected host and selector contract, the pinned manifest.tsv sha256, the bundled engine parity check, and the Owner field (default "Richard Collins").
3. "Capture & Copy for X Article Editor": captures the conversation, converts it locally, and puts the X Article Editor form on the clipboard (text/html plus text/plain). Paste into the X Article Editor. This uses the strict selector contracts for Gemini, Google Search AI Mode and ChatGPT and fails loudly if the markup changed.
4. "Export Lossless Check-In Bundle": downloads checkin.tsv, exceptions.tsv, raw_dom.html, xae_paste.html and xae_paste.txt into Downloads/xae-checkin-<timestamp>/.
5. "Download Markdown": choose "Full Archive Markdown" or "XAE-Safe Markdown", check or edit the file name, and click the button. The .md file is saved in Downloads. "Copy Markdown" puts the same text on the clipboard instead. The popup then shows the platform, title, turn counts, content counts, the body SHA-256, and any warnings. On a page that is not a known AI chat, the generic fallback exports the main content as one block and says so in the notes.
6. For the check-in capture, the popup shows the status (ok, partial_mismatch, selector_failed or empty_capture), the expected and captured turn counts, and every exception. If the page markup has changed, that capture fails loudly instead of guessing.

## Use the standalone F12 Console script (nothing to install)

1. Open the conversation in Chrome and scroll to the top first if the thread is long.
2. Press F12 (or Ctrl+Shift+J) and choose the Console tab.
3. Open `console/export-ai-conversation.js` in a text editor, select all, copy, paste it into the Console, and press Enter. If Chrome warns about pasting, type `allow pasting`, press Enter, and paste again.
4. A box asks for the export mode: type 1 for Full Archive Markdown or 2 for XAE-Safe Markdown, then press Enter.
5. A second box, "Save as (.md):", is filled in with a clean name made from the conversation title and the date. Edit it if you like, then press Enter. The .md file is downloaded to your Downloads folder. Pressing Cancel downloads nothing.
6. The Console prints the file name, platform, turn counts and the body SHA-256. The end of the file holds the capture notes.

The earlier 43-line console script that Google Search AI Mode wrote saved only `ai_mode_conversation.md` with a fixed name and dropped images and empty link labels. This script replaces it.

## Checking a downloaded file

The SHA-256 and SHA-512 in the header are of the conversation body only. To check a file, copy the text between the BEGIN and END CONVERSATION BODY lines (not including those lines) into a file and run `sha256sum` and `sha512sum` on it. The tests do this check with Node's crypto.

## Build and test

From the ImproveXandGrok repository root:

    python3 tools/xae-extension/scripts/build_extension.py
    node tools/xae-extension/scripts/test_extension.js
    XAE_REAL_AIMODE_MD=/path/to/earlier-export.md node tools/xae-extension/scripts/test_extension.js

build_extension.py checks src/vendor/xae-core.js and src/vendor/parsers.js against pinned_manifest.tsv (bytes, sha512, sha256) and exits with an error on any drift. It writes src/pinned_manifest_meta.js and packages release/xae-extension-v1.1.0.zip deterministically.

test_extension.js needs node and, for the page tests, Google Chrome (google-chrome) in headless mode. It checks selector matching and loud failure, the scrubber, the TSV formats, end-to-end conversion with the bundled engine, the build parity gate (including that a changed xae-core.js makes the build fail), and the Markdown export on saved pages for each platform and both modes, the console script, and cleanup of an earlier Markdown export. If XAE_REAL_AIMODE_MD names an earlier export file, it checks that file too and prints the before and after counts; without it, a small built-in sample is used. Richard's own conversation file is not stored in this repository.

## Known limits (not yet verified on live sites)

- The Markdown export selectors for Gemini, ChatGPT and Google Search AI Mode follow the markup seen in saved pages and in Richard's real Google Search AI Mode export. Grok's selectors are the least certain. All of them still need a real click-through on live tabs in Chrome.
- The check-in capture selector contracts are based on the markup these sites used when the converters were written. If a site changes its markup, the capture reports SELECTOR_MISMATCH; the contract then needs a new version (for example gemini-v2). The Markdown export instead falls back to the generic export and says so in the capture notes.
- Long threads that unload off-screen turns (virtualized lists) can leave turns out. The export cannot see turns the page has removed; compare the turn counts in the notes with the conversation on screen.
- Images behind a login are saved only as their address; the file does not download them.
- Interactive inserts, canvas drawings and iframe contents cannot be written as Markdown; they are recorded as notes and counted.
- The cleanup of an earlier Markdown export cannot recover images or embeds that the earlier export already dropped.
