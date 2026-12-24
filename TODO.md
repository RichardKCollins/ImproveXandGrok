# TODO: Checklist, Log, and Open Items

A checklist, log, and to-do list for Richard Collins's (@RichardKCollin2, The Internet Foundation) work with Grok Bot on `richardcollins.org`, X Articles, and improving Grok and X.

- **Owner:** Richard Collins (The Internet Foundation)
- **Repository:** `RichardKCollins/ImproveXandGrok`
- **Created:** Dec 20, 2026, 11:00 AM CST (America/Chicago), at Richard's request: "I hope you can keep a checklist, log and todo of the many things that are happening."
- **License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
- **Status of plans:** Everything listed as open below is a plan and a hope, not a promise or a commitment.

## 1. Recently Completed (Dec 18–20, 2026)

- [x] Published the 3 Dec 18 X articles, and the 1 Dec 19 X article ("Why Systemic Problems Persist and How to Fix Them as a Whole"), losslessly to https://richardcollins.org/.
- [x] Fixed the unattended 6:00 AM CT daily publisher by replacing Chrome's unreliable Save dialog with `scripts/lossless/capture_rendered_article.mjs` (saved change `71b4ff0` on `richardcollins.org`).
- [x] Converted Richard's 9-turn Gemini conversation "Galaxy Expansion Limits" (4 tables turned into lists, 116 math spans cleaned), stitched a typo-free 3200×1280 banner from Richard's two Gemini banners, and published it to https://richardcollins.org/articles/galaxy-expansion-limits/ (saved change `92daba5`; 292 articles total). The converter scripts are saved in `scripts/lossless/` (`gemini_to_x_article_draft.py` and `draft_payload_to_site_md.py`).
- [x] Richard tested pasting the article from `richardcollins.org` into the X Article Editor and published "Galaxy Expansion Limits, Universe Expansion Limits" on X, for the side-by-side check at 6:00 AM CT on Dec 21.
- [x] Sent the Dec 19 product feedback (X Articles, the screenshot upload "try again" bug, and support triage) after Richard approved the exact text, and saved a dated receipt (saved change `1078840`).
- [x] Archived Parts 1–8 of the Grok Bot conversation in `ImproveXandGrok/conversations/` (198 messages from Richard across Parts 1–8).
- [x] Sent the Dec 22, 2026 bug report (Grok Bot chat file and screenshot attachments fail with "Try Again", and the chat composer flattens pasted markup) at about 3:05 PM CST, after Richard approved the exact text and asked for a reply; dated receipt saved in [feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md](feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md). The delivery result says this product feedback channel will not receive a support response.
- [x] Archived Part 9 of the Grok Bot conversation, from Grok Bot's reply of Dec 20, 2026, 11:12 AM CT through Grok Bot's reply of Dec 22, 2026, 3:13 PM CT, verbatim from the exported session transcript (55 messages from Richard and 78 from Grok Bot; 257 of Richard's messages archived across Parts 1–9).
- [x] Archived Part 10 of the Grok Bot conversation, from Grok Bot's reply of Dec 22, 2026, 3:18 PM CT through Grok Bot's reply of Dec 23, 2026, 6:30 PM CT, verbatim from the exported session transcript (9 messages from Richard and 22 from Grok Bot, including 1 question card; 266 of Richard's messages archived across Parts 1–10): [Part 10 conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md) and [Part 10 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md).

## 2. Active Checklist and Open Items (Plans and Hopes)

- [x] Sent Dec 20 product feedback (X Article draft billing wall, missing stop/edit control on accidental Enter, open lossless document exchange) at 11:13 AM CST; dated receipt saved in `feedback/2026-12-20-sent-feedback-x-article-draft-billing-wall-chat-ux-and-lossless-exchange.md`.
- [ ] Check the Dec 21, 2026, 6:00 AM CST automated run, to compare "Galaxy Expansion Limits, Universe Expansion Limits" (from X) side by side with "Galaxy Expansion Limits" (from Gemini) on `richardcollins.org`.
- [ ] Sketch a clean, open, lossless **Universal Exchange Format** (without depending on CSS, Markdown, or HTML workarounds) so each source (`X`, `Gemini`, `OpenAI`, `Grok`, and others) converts to `UNIVERSAL` and then to any target, with monitoring and exception logs, as worked-out examples.
- [ ] Build `GPT2XAE` (and converters for other sources) once the universal exchange format is sketched.
- [ ] Optional small site fix: update the `richardcollins.org` article template so articles that did not come from X show their actual source (for example, "Originally on Gemini") instead of "Originally published on X".
- [ ] Waiting on a human follow-up from `support@spacexsi.com` about the stuck `accounts.x.ai` data export requested on Dec 17, 2026 (about 8:35 AM CST). Support ticket `T-N47883` was assigned by an automated reply from "Sam", "Grok Bot's AI Support Assistant", on Dec 18, 2026 at 1:13 PM CST, 4 minutes after Richard's 1:09 PM CST support email. Richard followed up on Dec 21, 2026 at 7:55 PM CST, asking how long he would have to wait and what the probability was that someone could get the data download working. As of Dec 22, 2026, 12:18 PM CST, more than 5 days after the request, there is still no human reply, no acknowledgement of the Dec 21 follow-up, and no export delivered. Full timeline, verbatim emails, and both screenshots: [feedback/2026-12-18-account-data-export-stuck-28-hours.md](feedback/2026-12-18-account-data-export-stuck-28-hours.md); screenshots: [Dec 18 auto-reply](feedback/2026-12-18-spacexsi-support-ticket-T-N47883-auto-reply.png) and [Dec 21 follow-up](feedback/2026-12-21-richard-followup-ticket-T-N47883.png).
- [ ] Lossless republishing of the older X articles (about 273 older articles on `richardcollins.org`); paused and queued until Richard wants to run it.
- [ ] Internet Surveys Tranco top-100 pilot; paused after #6 `fbcdn.net`, ready to resume at #7 `googleapis.com` only when Richard says to go ahead.
- [x] Dec 23, 2026: upgraded the Chrome extension in `tools/xae-extension/` to version 1.1.0 as a multi-AI conversation Markdown exporter (Google Search AI Mode, Gemini, ChatGPT, Grok, and a generic fallback), with Full Archive and XAE-Safe modes, an editable file name, a provenance header with SHA-256 and SHA-512, and capture notes; added the standalone F12 Console script `tools/xae-extension/console/export-ai-conversation.js`. Checked against saved test pages and against Richard's real 168 KB Google Search AI Mode export (kept out of this repository). Details: [tools/xae-extension/README.md](tools/xae-extension/README.md).
- [ ] Try the version 1.1.0 Markdown export and the F12 Console script on live tabs in Chrome (Google Search AI Mode, Gemini, ChatGPT, Grok) and compare the turn counts in the capture notes with the conversation on screen. Richard said he would test the Chrome extension later.
- [ ] For later discussion with Richard (raised Dec 23, 2026, 6:30 PM CST, to tackle later): a universal translator of HTML that handles all the various things people and groups have added. Richard wrote that `.md` then becomes a larger problem of writing things down clearly, whether for a web session, an AI task, a project, a corporation, or a country, and that ultimately everything has a place, including "not resolvable today, but here is all I know at the moment or some clues". Only recorded so far; nothing started.

## 3. Open Bugs and Interface Gaps Documented

- The X Article draft interface blocks paying X users with `client-forbidden` / `billing-scope-missing` (`developer.billing.write`) when Grok Bot tries to save a private X Article draft (Dec 20, 2026).
- Grok Bot chat inside X has no stop, edit, or cancel button when an accidental Enter sends a half-finished message (Dec 20, 2026).
- Pasting or uploading a screenshot in Grok Bot chat returned "try again" in red and blocked sending the message (Dec 19, 2026).
- Attaching a saved `.html` file in Grok Bot chat failed every time on click, and attaching a screenshot to show the error failed every time with "Try Again"; the chat composer also flattens pasted text and does not keep basic markup (Dec 22, 2026; reported, see the Dec 22 receipt above).
- The `accounts.x.ai/account#data` export stayed stuck for 28+ hours, with a disappearing notice, no job ID or receipt, and a shallow automated support reply (Dec 17–19, 2026). Ticket `T-N47883` (automated reply from Sam, Dec 18, 2026, 1:13 PM CST) remained unanswered after Richard's Dec 21, 2026, 7:55 PM CST follow-up, still with no human reply or export as of Dec 22, 2026, 12:18 PM CST (see [feedback/2026-12-18-account-data-export-stuck-28-hours.md](feedback/2026-12-18-account-data-export-stuck-28-hours.md), [Dec 18 auto-reply screenshot](feedback/2026-12-18-spacexsi-support-ticket-T-N47883-auto-reply.png), [Dec 21 follow-up screenshot](feedback/2026-12-21-richard-followup-ticket-T-N47883.png)).
- The X Articles page squeezes articles into a narrow feed panel, with no article count, no search across articles, no summaries or topic index, and no AI discussion tools.
- Chrome's Save dialog failed to open in the unattended 6:00 AM run (Dec 20, 2026); worked around with `capture_rendered_article.mjs`.

## 4. Quick Links

- Richard's website: https://richardcollins.org/
- Richard's articles listing: https://richardcollins.org/articles/
- "Galaxy Expansion Limits" on richardcollins.org: https://richardcollins.org/articles/galaxy-expansion-limits/
- This repository: https://github.com/RichardKCollins/ImproveXandGrok
- Conversation archive index: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv
- Part 8 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/08-2026-12-19-1126-to-2026-12-20-1100-feedback-6am-fix-gemini-article-and-universal-format.md
- Part 9 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/09-2026-12-20-1112-to-2026-12-22-1513-public-links-xae-tools-gemini-perspectives-and-attachment-bug.md
- Part 10 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md
- Dec 22 sent bug report receipt: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md
- Dated feedback records: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/feedback
- Dec 19 sent feedback receipt: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-19-sent-feedback-x-articles-screenshot-bug-and-support.md
- Lossless publishing scripts: https://github.com/RichardKCollins/richardcollins.org/tree/main/scripts/lossless
