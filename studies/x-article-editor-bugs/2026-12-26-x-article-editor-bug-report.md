# X Article Editor Bug Report: "Success! Your Article has been published" over a completely blank article, and silent auto-linking that grew 67 links to 377

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Saturday, December 26, 2026, about 4:25 PM CT. Data license for the TSV: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

To: X Product Engineering, including Mridul Singhai (@singhai, Product Engineering Lead at X, who announced on December 24, 2026 that X Articles are open to all users and showed the redesigned editor) and Jonah Katz (@dinkin_flickaa, Mobile Engineering Lead at X, who built the redesigned native iOS article viewer and editor).

From: Richard Collins (@RichardKCollin2), The Internet Foundation, with Grok Bot.

Status: written up for the public ImproveXandGrok record. Nothing in this report has been sent to anyone. Any post or message to X goes out only after Richard Collins has seen the exact text and approved it.

## Summary

On Saturday, December 26, 2026, Richard Collins pasted a complete 4,730-word article into X Article Editor. The editor saved it cleanly as a draft: the saved draft page showed "Draft", "Last saved 1 minute ago" and "4,730 words", and the full text was there, from the opening heading "The Generic Problem: Why Raw "50 Websites" Lists Waste Everyone's Time" through the bold "Background" section at the bottom and the last line "End of article (Dec 26, 2026, 4:00 PM CT)."

When he published it, X showed the blue confirmation "Success! Your Article has been published", but the published article was completely blank. The public page showed the cover image, the title, and then nothing between the title and "3:38 PM · Dec 26, 2026 · 19 Views". No error or warning appeared.

The saved draft also shows why this may have happened. The copy he pasted carried 67 links. Inside the editor, the article body held 377 links, because X Article Editor had silently turned 305 bare domain names (such as ebird.org, waterdata.usgs.gov and aqicn.org), 3 mentions of @Jara2426, and 2 plain-text "http://websdr.org/" mentions into links. That is 310 links the author never made. We cannot see X's publishing code, so we cannot prove that the link count caused the blank publish. It is the strongest lead we have, and it is easy for X engineers to test.

Earlier the same afternoon, a first publish of the same article was cut off in the middle, right after the line "Image 2: Relationships across the 50 sites", again with no warning.

Richard had already written and arranged this article twice by hand before this happened. He should not have to guess what an editor silently dropped.

## The article and the pages involved

- Published X Article: https://x.com/RichardKCollin2/status/2136939854885708257
- X Article Editor draft id: 2136936836740345856 (the draft address is a signed-in editor page, so it is not linked here)
- Full source article on richardcollins.org, with the "Copy clean article for X Article Editor" button: https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/
- Source post that the article studies: https://x.com/Jara2426/status/2136648652777213984 by @Jara2426, "Our Earth Atmosphere — 50 websites that make you feel like you have access to the entire planet in real time."
- Study folder on GitHub: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/jara2426-50-earth-sites

## Evidence 1: the false "Success!" publish with a blank body

![Published X Article showing the cover image, the title, an empty body, and the blue banner "Success! Your Article has been published"](2026-12-26-xae-false-success-blank-publish.png)

Richard Collins's screenshot, taken at 4:09 PM CT on December 26, 2026, of the published X Article at x.com/RichardKCollin2/status/2136939854885708257. The cover image and title are shown, the body between the title and "3:38 PM · Dec 26, 2026 · 19 Views" is empty, and the blue banner at the bottom says "Success! Your Article has been published" with a "View" link.

File: [2026-12-26-xae-false-success-blank-publish.png](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-false-success-blank-publish.png)

## Evidence 2: the saved draft held all 4,730 words

Richard saved the X Article Editor draft page from Chrome as HTML shortly before publishing. That saved file is a signed-in X page, so it is not published in this repository, because signed-in X pages can hold session or account data. Only counts and public domain names were taken from it, and they are in the audit file:

- Draft DOM audit (self-describing "#"-header TSV): [2026-12-26-xae-draft-dom-audit.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv)
- Raw copy of the same TSV: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv

The counts below are from inside the editor body only (the editable article area), from its first block to the last line "End of article (Dec 26, 2026, 4:00 PM CT)."

Text and status in the saved draft:

- Editor status: "Draft", "Last saved 1 minute ago".
- Editor word count label: 4,730 words.
- Recount of the editor body text: 4,730 words, matching the label. The same text on richardcollins.org counts 4,731 words.
- First block: "The Generic Problem: Why Raw "50 Websites" Lists Waste Everyone's Time".
- Last blocks: the bold "Background" line, the source and GitHub links, and "End of article (Dec 26, 2026, 4:00 PM CT)."

Links in the saved draft:

- Total links (`<a href>`) in the editor body: 377.
- Links in the copied source from richardcollins.org: 67. The article body there has 69 links, and the copy button removes the 2 image download links.
- Editor links whose visible text is a full http:// or https:// URL: 69. These are the 67 copied links plus 2 plain-text "http://websdr.org/" mentions that were not links on the source page.
- Bare domain names turned into links: 305, in 51 distinct spellings. Examples: aqicn.org (10 times), energy-charts.info (9), aurora-service.eu (9), emsc-csem.org (9), seismicportal.eu (9), ebird.org (7), waterdata.usgs.gov (7), movebank.org (6), spaceweather.com (5) and SpaceWeather.com (1).
- Handles turned into links: 3, all "@Jara2426", each pointing to https://x.com/@Jara2426.
- Links added by X Article Editor: 310 (377 minus 67), made up of 305 bare domains, 3 handles and 2 plain full URLs.
- Bare domains and handles together: 308.

Headings, lists and formatting in the saved draft:

- Headings kept as headings: 5, all h2 (styled longform-header-two). These are the 5 h2 headings of the source page.
- h1, h3 and h4 headings in the editor body: 0.
- Source headings: 5 h2, 8 h3 and 7 h4. The copy button turns each h4 into an h3, so the pasted text carried 15 h3 headings. All 15 appear in the editor as plain paragraphs, for example "A Reusable 6-Axis Site-List Verification Standard", "Image 1: The generic process", "By Performance and Reliability" and "Weather and Climate (7 sites)".
- Bullet lists: 12, the same as the source.
- Numbered lists: 8, the same as the source.
- List items: 121 (65 bullet items and 56 numbered items), the same as the source.
- Bold: 1 bold span, the word "Background" at the bottom, kept bold.
- Inline images in the draft body: 0. The copy button does not copy images, so Richard adds them by hand.
- Tables: 0. This article has no tables.

## Failure modes observed in December 2026

Each failure mode is listed separately below.

### 1. False "Success!" publish with a completely blank body

- What happened: the 4,730-word draft was saved cleanly, then published as an empty body between the title and the timestamp.
- What the author saw: the blue banner "Success! Your Article has been published".
- Error message: none.
- Evidence: the screenshot above, and Richard's saved draft HTML, counted in the audit TSV.
- Date: December 26, 2026, afternoon (CT).

### 2. Silent auto-linking of bare domain names

- What happened: text that merely names a site, such as "ebird.org", "waterdata.usgs.gov", "aqicn.org", "SpaceWeather.com" or "movebank.org", was turned into a live link without the author asking.
- Scale in this draft: 67 pasted links became 377 links in the editor. X added 310 links: 305 bare domain names, 3 "@Jara2426" handles and 2 plain-text "http://websdr.org/" mentions.
- Why it matters: removing the author's own links would not help, because the bare domain names in the prose would still be linked. An article that discusses many websites can pass an undocumented link limit without the author doing anything.
- Related earlier finding: the X reply composer also counts bare domain names toward its URL limit. Richard had to put a space before each period by hand in his reply to @Jara2426 (registry issue I045): https://x.com/RichardKCollin2/status/2136935187372007627
- Cause of the blank publish: not proven. The link count is the leading suspect, and X engineers can confirm or rule it out.

### 3. Silent mid-article truncation on the earlier publish

- What happened: the first publish of this article, shown with the timestamp 3:38 PM CT, stopped right after the line "Image 2: Relationships across the 50 sites".
- What was missing: the inline Image 2 and everything after it, including the five dimension breakdowns, all 50 sites across the seven domains, and the limitations.
- Size: the article text returned for that published version was about 4,800 characters.
- Error message: none.
- Later: Richard moved the detailed sections under "Background" at the bottom, and the next publish came out blank instead.

### 4. Silent flattening of h3 and h4 headings, and lost numbered-list start values

- Headings: the editor kept the 5 h2 headings as headings. All 15 pasted h3 headings (8 original h3 and 7 original h4, which the copy button had turned into h3) became plain paragraphs. The draft body has no h1, h3 or h4 elements.
- Numbered lists: six continued numbered lists on the source page start at 4, 10, 5, 6, 9 and 46, so the 50 sites stay numbered 1 to 50 across the seven groups. In this case our own copy button removed the start values before pasting, because it strips every attribute except the link address. So this draft does not show whether X Article Editor itself would keep a start value. We list it here so it can be tested directly.
- Error message: none.

### 5. Editing a published X Article takes it offline until it is published again

- What happened: opening a published X Article to edit it takes the live article offline at once. On December 26, 2026, X returned Not Found for article 2136909488590582181 while Richard was editing it, until he published it again. No revision history of the earlier published version is kept.
- Richard's words: "I was editing the article. It stops showing the article as soon as you edit."
- Also seen on December 26, 2026: while this 50-site article was being edited or was blank, a lookup of the published article returned only its title, without the article text or the cover image.
- Registry issue: I048.

### 6. No Markdown pipe table support

- What happened: Markdown tables do not paste cleanly into X Article Editor. Our X Article Editor converters rewrite every table as labeled bullet lists so the text can be pasted: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/tools/xae-converters/XAE_RULES.md
- This article: it has no tables, so tables are not part of the December 26 blank publish.

### 7. Copy and paste mismatches into X Article Editor

- What happened: the GrokBot "Copy response" button puts raw Markdown on the clipboard, which X Article Editor does not parse, so asterisks, backticks, hyphen bullets and Markdown link brackets stayed visible as literal characters. Highlight, copy and paste carries formatted text instead, but the paste handler still dropped list numbers, collapsed blank lines between speakers, and merged a code block's filename and caption into one line.
- Registry issue: I051, from article 2136909488590582181.

### 8. Zero user-facing validation or diagnostics

- No warning when a link, block or length limit is exceeded.
- No explanation of what was dropped, flattened or cut off.
- A misleading "Success!" confirmation even when the published body is empty.
- The author is left to compare the draft and the published page by hand to find out what happened.

## Fixes requested from X Product Engineering

1. Never show "Success! Your Article has been published" when the published body is empty or shorter than the saved draft. Compare the published content with the draft before confirming, and tell the author if they differ.
2. Check the article before publishing and show a real error message that names the problem, for example "This article has 377 links; the limit is N", instead of dropping the body or cutting it off silently.
3. Stop turning bare domain names and handles in prose into links inside X Articles, or give authors a clear opt-out, and do not count such auto-made links against any limit.
4. Publish and document the exact limits for X Articles: number of links or entities, number of blocks, characters, words and images.
5. Support h3 headings, or warn on paste that h3 and h4 headings will become plain paragraphs.
6. Keep numbered-list start values on paste, or warn when they are dropped.
7. Support tables, or warn on paste that a table will not be kept.
8. Keep a published X Article visible to readers while the author edits it, and keep earlier published versions as a revision history.
9. After publishing, show the author a short summary of what was published: word count, link count, heading count and image count, so a blank or cut-off publish is obvious at once.

## Questions for X engineers

- Is there a maximum number of links or entities in an X Article, and does it count bare domain names that the editor linked on its own?
- When publishing fails or content is dropped, what does the publishing service record, and why is none of it shown to the author?
- Can the blank published version of article 2136939854885708257 be recovered from the saved draft 2136936836740345856?

## Related records

- Draft DOM audit TSV: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv
- Screenshot of the blank publish: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-false-success-blank-publish.png
- Improvement Node issues registry (issues I052, I053 and I054 are from this incident): https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv
- Improvement Node folder: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/improvement-node
- Full source article: https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/
- Published X Article using the workaround (5:02–5:29 PM CT): https://x.com/RichardKCollin2/status/2136962609404420369
- Conversation log for 4:44 PM to 5:29 PM CT (Part 14): https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/14-2026-12-26-1644-to-1729-xae-bisection-silent-paste-rejection-published-workaround-and-log-everything.md

## Privacy note

The signed-in draft HTML that Richard saved (about 1.3 MB) is not in this repository. Only the counts and public domain names above were taken from it. The screenshot shows only the public article page, the browser tabs and bookmarks bar, and X's public sidebar.

## 5:02–5:29 PM CT Update: Live Bisection, Silent Paste Rejection, Cursor/Selection Loss, and Published Workaround

Added Saturday, December 26, 2026, about 5:35 PM CT, from Richard Collins's own editing between 5:02 PM and 5:29 PM CT and from browser checks of the published article. The conversation is logged in Part 14: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/14-2026-12-26-1644-to-1729-xae-bisection-silent-paste-rejection-published-workaround-and-log-everything.md

### 9. Silent paste rejection of the URL-heavy 50-site directory section

- What Richard did: at 5:02 PM CT he started a fresh X Article Editor draft (draft 2136959014659661824; the draft address is a signed-in editor page, so it is not linked here) and copied and pasted the article section by section, checking the preview each time.
- What previewed cleanly: everything down through Image 2 and its caption. In Richard's screenshot of that preview, X Article Editor had auto-linked `@Jara2426`, `aqicn.org`, `waqi.info`, `emsc-csem.org` and `seismicportal.eu`, even inside the image caption.
- What failed: the moment he pasted the next section, the 50-site directory packed with URLs and domain names, X Article Editor silently rejected the paste. Richard's words: "IT DID NOT ACCEPT the paste with many urls but did not give an error message."
- Error message: none.
- Why it matters: this pins the failure to the URL-heavy section, which fits the earlier cut-off right after "Image 2" (failure mode 3) and the later blank publish (failure mode 1). It is still not proven that the link count is the cause.
- Registry issue: I055.

### 10. Disappearing cursor and flaky text selection while editing

- What happened: while Richard was editing the outline in X Article Editor, the editor repeatedly erased his cursor, and selecting text was flaky and unreliable, so he could not get select, copy and paste to work.
- Richard's words (5:16 PM CT): "but I could not get the select copy and paste to work because X article editor is erasing my cursor and selection is flakey"
- Registry issue: I056.

### 11. Plain-text list paste corruption

- What happened: at 5:17 PM CT Grok Bot gave Richard a URL-free outline of the missing sections, with plain hyphen bullets. After he pasted it, a browser check at 5:26 PM CT found these changes:
  - The closing `)` was dropped on the last bullet of four separate lists, leaving `(8 sites`, `(7 sites`, `(1 aurora forecast page down for maintenance` and `(5 sites`.
  - A stray `•` was left right after `Transport, Energy, Internet, and Radio (10 sites)`.
  - Under "By Performance and Reliability", the fourth item ("Blocked, challenged, broken, or unreachable…") was pushed out of its bullet list and shown as a plain paragraph below the first three bullets.
  - The six "Recommendations for This List and for Future Lists" items were shown as plain paragraphs instead of bullets.
  - The two "Backing" paragraphs ("Backing matters for two reasons…" and "We did not find published budgets…") appeared right after "Recommendations" instead of under "By Size of Backing and Funding".
- Error message: none.
- Registry issue: I057.

### Working published workaround

- What Richard did: he removed the 50-site URL directory from the X Article and put a short pointer in its place, linking to https://richardcollins.org/, where the full directory is published. He then added the URL-free outline of the missing sections.
- Result: the article published cleanly and is public at https://x.com/RichardKCollin2/status/2136962609404420369. A browser check at 5:26 PM CT found it showing a 10 min read, with the cover image, both inline charts and their captions, and the clickable `https://richardcollins.org` link intact, and all six outline sections present.
- Limit of the workaround: the full 50-site directory with its links is not in the X Article. Readers follow the link to richardcollins.org to see it. The small list glitches in failure mode 11 remain on the published page.
