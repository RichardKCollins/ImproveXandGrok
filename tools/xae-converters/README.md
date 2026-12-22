# XAE converter toolkit: Gemini, Google Search AI Mode and OpenAI GPT to X Article Editor

Code license: MIT (see LICENSE). Documentation and text license: CC BY 4.0 (see LICENSE-DOCS). Richard Collins, The Internet Foundation. Dec 22, 2026.

These are ordinary, deterministic Python 3 programs that use only the Python standard library. There is nothing to install with pip. Anyone, or any AI that can run Python, can run them directly.

A browser version of the same rules, with nothing to install, is at https://richardcollins.org/tools/xae/. On Dec 22, 2026 its output was compared with these Python programs on the same four test inputs: the XAE HTML was byte-identical, and the exception log and intermediate record were identical except for the #tool line, which names the tool.

## Files

- `xae_core.py`: the shared core. It holds the intermediate document model (header, turns, blocks, exception entries), the Markdown and HTML readers, the math conversion, and the writers for every output.
- `gemini_to_xae.py`: Google Gemini conversations.
- `aimode_to_xae.py`: Google Search AI Mode answers and conversations.
- `gpt_to_xae.py`: OpenAI ChatGPT / GPT conversations.
- `XAE_RULES.md`: the plain-English rules for what X Article Editor keeps or drops, and how the shared intermediate record works.
- `LICENSE`: MIT license for the code.
- `LICENSE-DOCS`: CC BY 4.0 notice for the documentation.

## Quick start

Run these from this folder. `SOURCE` can be a saved `.txt`, `.md` or `.html` file, or `-` for standard input.

Gemini:

    python3 gemini_to_xae.py SOURCE.txt --title "My title" --out out/gemini

Google Search AI Mode:

    python3 aimode_to_xae.py SOURCE.html --title "My title" --out out/aimode

OpenAI GPT:

    python3 gpt_to_xae.py SOURCE.md --title "My title" --out out/gpt

Options for all three:

- `--out BASE` or `-o BASE`: output base path. Default `./xae-output`.
- `--title TEXT`: optional title, written as the first `<h2>`.
- `--user-label TEXT`: label for Richard's turns. Default "Richard wrote:".
- `--ai-label TEXT`: label for the AI's turns. Defaults: "Gemini produced:", "AI Mode produced:", "GPT produced:".
- `--no-labels`: do not write speaker label paragraphs.
- `--url URL`: optional source URL, recorded in the intermediate header.

Each run writes five files:

- `BASE.xae.html`: the X Article Editor rich HTML fragment.
- `BASE.preview.html`: a standalone preview page with a one-click "Copy Rich HTML for X Article Editor" button. The button puts real `text/html` plus `text/plain` on the clipboard, with a fallback for older browsers, so pasting into X Article Editor keeps the formatting.
- `BASE.exceptions.tsv`: the `#`-header TSV exception log (kind, location, detail, action_taken).
- `BASE.intermediate.txt`: the `#`-header line-tagged universal intermediate preview (no JSON).
- `BASE.txt`: a plain-text version.

The programs can also be imported as modules, for example `import gemini_to_xae; doc = gemini_to_xae.convert(text)`, and then `xae_core.render_xae_html(doc)`.

Exit code 0 means the conversion finished and the files were written. Read the exception log to see what was changed or left for a human.

## Using the result

1. Open `BASE.preview.html` in a browser and click "Copy Rich HTML for X Article Editor".
2. Paste into the X Article Editor.
3. Check the exception log for images to upload by hand, complex math to check, and code blocks.

## Inputs each converter understands

- Gemini: a text fetch of a Gemini share page (turn lines starting "##### You said"), as used for "Galaxy Expansion Limits"; copied text or Markdown with speaker lines such as "Richard wrote:", "You said", "You", "Gemini"; saved share-page HTML with `<user-query>` and `<model-response>` elements.
- Google Search AI Mode: saved AI Mode HTML (scripts, styles, navigation and side panels removed and logged); copied AI Mode text or Markdown; HTML that already labels turns, such as "Richard wrote to AI Mode:" and "AI Mode produced:".
- OpenAI GPT: copied text or Markdown with speaker lines such as "You said:", "You", "Richard wrote:", "ChatGPT said:", "ChatGPT", "Assistant"; saved share-page HTML with `data-message-author-role` elements or labelled `<article>` turns; Markdown or HTML without labels (treated as one GPT reply).

## What has been verified, and what has not

Verified on Dec 22, 2026 against real local data:

- Gemini: run on the saved text fetch of the Gemini conversation "Galaxy Expansion Limits" (`source.txt`, Dec 20, 2026). Exit code 0. 9 exchanges (18 turns: 9 from Richard, 9 from Gemini). 116 doubled math spans cleaned, 4 tables turned into labeled bullet lists, 2 images noted for manual upload, matching the counts of the earlier Dec 20 conversion. Flattened table math such as "1 0 20 m" repaired to "10²⁰ m".
- Google Search AI Mode: run on the Dec 20, 2026 article "AI Mode to Universal Conversation, Very Many Rocky Paths" from richardcollins.org, which holds AI Mode answers copied with turn labels in HTML form. Exit code 0. 28 labeled turns found, citation links, lists and bold kept, 2 images noted.
- Determinism: running each converter twice on the same input gave byte-identical outputs.

Not yet verified against real samples:

- A raw saved Google Search AI Mode page (the AI Mode test used copied article HTML, not a saved google.com page). The removal of google.com navigation and side panels is written defensively and logged, but needs a real saved page to confirm.
- Saved Gemini share-page HTML (`<user-query>` / `<model-response>`).
- OpenAI GPT: tested only on a realistic synthetic sample with headings, a Markdown table, LaTeX math (`\(...\)`, `\[...\]`, `$$...$$`, `$...$`), lists, nested lists, a link, a quotation and a code block. Exit code 0. A raw GPT share or copy sample from Richard would help tighten edge cases, such as how GPT labels turns in copied text and how its math and tables appear when copied or saved.
- How X Article Editor handles pasted code blocks and nested lists is not yet verified; the converters use cautious defaults and log each case.

## Plans and hopes

The hope is that these converters, and the browser tool, give Gemini, Google Search AI Mode, GPT and other AIs one shared, open link to working software. If the shared intermediate record later grows into a Universal lossless format, only the shared core would need to change, not every source-to-target pair. These are plans and hopes, not promises.
