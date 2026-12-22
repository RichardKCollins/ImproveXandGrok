# X Article Editor (XAE) rules and the shared intermediate record

Documentation license: CC BY 4.0. Richard Collins, The Internet Foundation. Written Dec 22, 2026.

This is the plain-English rule sheet used by the converter toolkit in this folder (`xae_core.py`, `gemini_to_xae.py`, `aimode_to_xae.py`, `gpt_to_xae.py`) and by the browser tool at https://richardcollins.org/tools/xae/.

## Where these rules come from

- The Galaxy Expansion Limits conversion of Dec 20, 2026 (a 9-turn Gemini conversation; 4 tables turned into labeled lists; 116 doubled math spans cleaned), using `scripts/lossless/gemini_to_x_article_draft.py` in the richardcollins.org repository.
- Richard's paste test of that article from richardcollins.org into the X Article Editor, published on X as "Galaxy Expansion Limits, Universe Expansion Limits", and the side-by-side check on Dec 21, 2026.
- The Dec 19-21, 2026 work on copying rendered X Articles to richardcollins.org.

Anything below marked "not yet verified" is a cautious default, not a tested fact. Each such case is written to the exception log so it can be checked after pasting.

## What X Article Editor keeps cleanly when rich HTML is pasted

- Paragraphs: `<p>`.
- Headings: `<h2>`. Note: XAE stores a pasted `<h2>` as `<h3>` when the article is read back. The heading still shows as a heading.
- Subheadings: `<h3>` (X Articles support two body heading levels).
- Bulleted lists: `<ul><li>`.
- Numbered lists: `<ol><li>`.
- Quotations: `<blockquote>`.
- Bold: `<strong>`. Italic: `<em>`.
- Links: `<a href="https://...">`.
- Plain Unicode math, for example H₀, Λ, ∇ · g, 10⁻¹⁸ s⁻¹, ρ, Re = (ρ v L)/μ.

## What X Article Editor drops or corrupts, and what the converters do

- Markdown tables and HTML `<table>`: not kept. The converters write one bullet per data row, with each cell labeled in bold by its column header. Example: "**Regime:** Low; **Reynolds number:** Re < 2300; **Flow type:** Laminar". Logged as `table_converted`.
- Native LaTeX / MathJax / KaTeX math: not kept. The converters turn LaTeX into plain Unicode. Logged as `math_latex_converted`, or `math_complex` when a LaTeX command is not known and the result needs a human check.
- Doubled math from Gemini: a Gemini text fetch writes the LaTeX and then a rendered copy, for example "$H_0$ H 0". The converters keep one Unicode copy (H₀) only after checking that the rendered copy matches the LaTeX. In saved HTML, KaTeX/MathJax write a visual copy plus a MathML copy; the converters keep one copy. Logged as `math_doubled_cleaned`.
- Flattened math in Gemini tables, such as "1 0− 27" or "H 0": repaired to 10⁻²⁷ and H₀ where the flattened marks are present. Logged as `flat_math_repaired`.
- Deeply nested sub-lists: paste behavior is not reliable. Nested items are written as top-level items, each starting with one en dash "– " per nesting level. Logged as `nested_list_flattened`.
- Images: inline images do not travel with a clipboard paste. The converters leave a note such as "[Image: caption. Not included; upload by hand.]" and log `image_omitted`, so the image can be uploaded in X Article Editor by hand.
- Heading levels 4-6: written as `<h3>`. Logged as `heading_level_reduced`.
- Code blocks: written as `<blockquote><pre>`. Paste support is not yet verified. Logged as `code_block`.
- Horizontal rules: dropped and logged as `horizontal_rule_removed`.
- Page interface text (share-page chrome, citation badges, suggested follow-up questions, buttons): removed and logged as `chrome_removed`, `citation_badge_removed`, `suggestion_chips_removed`.
- Underscore italics (`_like this_`) are deliberately not converted, because underscores in AI conversations are usually math subscripts (u_μ).

## Speaker labels

Each turn starts with a bold label paragraph, by default "Richard wrote:" for Richard's turns and "Gemini produced:", "AI Mode produced:" or "GPT produced:" for the AI's turns. The labels can be changed with `--user-label` and `--ai-label`, and left out with `--no-labels`.

## The shared intermediate record

Every converter follows the same path:

1. A source adapter reads one source (Gemini, Google Search AI Mode, or OpenAI GPT; text, Markdown, or HTML).
2. The adapter builds the shared intermediate document: a `#`-prefixed header, then turns, each with blocks.
3. The shared core (`xae_core.py`) writes all outputs from that one document.

The intermediate preview is plain text, not JSON. It starts with `#key: value` header lines and then has one line per block, starting with a tag and separated by tabs:

- `TURN <n> <role> <label>` starts a turn. Role is `user`, `ai` or `document`.
- `H2 <text>` and `H3 <text>` are headings.
- `P <text>` is a paragraph.
- `LI <depth> <text>` is a bullet item.
- `OL <n> <text>` is a numbered item.
- `QUOTE <text>` is a quotation.
- `CODE <text>` is a code block (new lines written as \n).
- `NOTE <text>` is a converter note, such as an omitted image.
- `LINK <url> <text>` repeats each link in the block above it, so links can be read without parsing.
- `END` ends the record.

Inside the text, bold is `**bold**`, italic is `*italic*`, code is in backticks, and links are `[text](url)`.

## Why this gives a path to a Universal lossless format

- Today there would be one converter for every pair of formats (Gemini to XAE, GPT to XAE, AI Mode to XAE, and later each of them to every other target). With N sources and M targets that is N × M converters.
- With one shared intermediate record, each source needs only one reader (source to intermediate) and each target needs only one writer (intermediate to target). That is N + M pieces.
- A Universal lossless format can then become the intermediate record itself, extended with attachments, timestamps, exact source bytes, and transaction records, without rewriting every source-to-target pair.
- The exception log is part of that path: every place where something was changed, dropped or left for a human is listed, so a lossless format can later keep the original alongside the converted form.
- This is a plan and a hope for how the toolkit can grow, not a finished Universal format.

## The exception log

The exception log is a `#`-header TSV file with four columns:

- `kind`: what happened, for example `table_converted`.
- `location`: where it happened, for example "turn 2 Gemini line 16".
- `detail`: the source text or a short description.
- `action_taken`: what the converter did.

The header lines name the format, version, tool, source, input file, column names and number of entries.
