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

## 2. Active Checklist and Open Items (Plans and Hopes)

- [x] Sent Dec 20 product feedback (X Article draft billing wall, missing stop/edit control on accidental Enter, open lossless document exchange) at 11:13 AM CST; dated receipt saved in `feedback/2026-12-20-sent-feedback-x-article-draft-billing-wall-chat-ux-and-lossless-exchange.md`.
- [ ] Check the Dec 21, 2026, 6:00 AM CST automated run, to compare "Galaxy Expansion Limits, Universe Expansion Limits" (from X) side by side with "Galaxy Expansion Limits" (from Gemini) on `richardcollins.org`.
- [ ] Sketch a clean, open, lossless **Universal Exchange Format** (without depending on CSS, Markdown, or HTML workarounds) so each source (`X`, `Gemini`, `OpenAI`, `Grok`, and others) converts to `UNIVERSAL` and then to any target, with monitoring and exception logs, as worked-out examples.
- [ ] Build `GPT2XAE` (and converters for other sources) once the universal exchange format is sketched.
- [ ] Optional small site fix: update the `richardcollins.org` article template so articles that did not come from X show their actual source (for example, "Originally on Gemini") instead of "Originally published on X".
- [ ] Waiting on a human follow-up from `support@spacexsi.com` about the stuck `accounts.x.ai` data export requested on Dec 17, 2026 (about 8:35 AM CST).
- [ ] Lossless republishing of the older X articles (about 273 older articles on `richardcollins.org`); paused and queued until Richard wants to run it.
- [ ] Internet Surveys Tranco top-100 pilot; paused after #6 `fbcdn.net`, ready to resume at #7 `googleapis.com` only when Richard says to go ahead.

## 3. Open Bugs and Interface Gaps Documented

- The X Article draft interface blocks paying X users with `client-forbidden` / `billing-scope-missing` (`developer.billing.write`) when Grok Bot tries to save a private X Article draft (Dec 20, 2026).
- Grok Bot chat inside X has no stop, edit, or cancel button when an accidental Enter sends a half-finished message (Dec 20, 2026).
- Pasting or uploading a screenshot in Grok Bot chat returned "try again" in red and blocked sending the message (Dec 19, 2026).
- The `accounts.x.ai/account#data` export stayed stuck for 28+ hours, with a disappearing notice, no job ID or receipt, and a shallow automated support reply (Dec 17–19, 2026).
- The X Articles page squeezes articles into a narrow feed panel, with no article count, no search across articles, no summaries or topic index, and no AI discussion tools.
- Chrome's Save dialog failed to open in the unattended 6:00 AM run (Dec 20, 2026); worked around with `capture_rendered_article.mjs`.

## 4. Quick Links

- Richard's website: https://richardcollins.org/
- Richard's articles listing: https://richardcollins.org/articles/
- "Galaxy Expansion Limits" on richardcollins.org: https://richardcollins.org/articles/galaxy-expansion-limits/
- This repository: https://github.com/RichardKCollins/ImproveXandGrok
- Conversation archive index: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv
- Part 8 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/08-2026-12-19-1126-to-2026-12-20-1100-feedback-6am-fix-gemini-article-and-universal-format.md
- Dated feedback records: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/feedback
- Dec 19 sent feedback receipt: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-19-sent-feedback-x-articles-screenshot-bug-and-support.md
- Lossless publishing scripts: https://github.com/RichardKCollins/richardcollins.org/tree/main/scripts/lossless
