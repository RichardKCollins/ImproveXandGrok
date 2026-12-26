# TODO: Checklist, Log, and Open Items

A checklist, log, and to-do list for Richard Collins's (@RichardKCollin2, The Internet Foundation) work with Grok Bot on `richardcollins.org`, X Articles, and improving Grok and X.

- **Owner:** Richard Collins (The Internet Foundation)
- **Repository:** `RichardKCollins/ImproveXandGrok`
- **Created:** Dec 20, 2026, 11:00 AM CST (America/Chicago), at Richard's request: "I hope you can keep a checklist, log and todo of the many things that are happening."
- **License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
- **Status of plans:** Everything listed as open below is a plan and a hope, not a promise or a commitment.

## 1. Recently Completed (Dec 18–26, 2026)

- [x] Published the 3 Dec 18 X articles, and the 1 Dec 19 X article ("Why Systemic Problems Persist and How to Fix Them as a Whole"), losslessly to https://richardcollins.org/.
- [x] Fixed the unattended 6:00 AM CT daily publisher by replacing Chrome's unreliable Save dialog with `scripts/lossless/capture_rendered_article.mjs` (saved change `71b4ff0` on `richardcollins.org`).
- [x] Converted Richard's 9-turn Gemini conversation "Galaxy Expansion Limits" (4 tables turned into lists, 116 math spans cleaned), stitched a typo-free 3200×1280 banner from Richard's two Gemini banners, and published it to https://richardcollins.org/articles/galaxy-expansion-limits/ (saved change `92daba5`; 292 articles total). The converter scripts are saved in `scripts/lossless/` (`gemini_to_x_article_draft.py` and `draft_payload_to_site_md.py`).
- [x] Richard tested pasting the article from `richardcollins.org` into the X Article Editor and published "Galaxy Expansion Limits, Universe Expansion Limits" on X, for the side-by-side check at 6:00 AM CT on Dec 21.
- [x] Sent the Dec 19 product feedback (X Articles, the screenshot upload "try again" bug, and support triage) after Richard approved the exact text, and saved a dated receipt (saved change `1078840`).
- [x] Archived Parts 1–8 of the Grok Bot conversation in `ImproveXandGrok/conversations/` (198 messages from Richard across Parts 1–8).
- [x] Sent the Dec 22, 2026 bug report (Grok Bot chat file and screenshot attachments fail with "Try Again", and the chat composer flattens pasted markup) at about 3:05 PM CST, after Richard approved the exact text and asked for a reply; dated receipt saved in [feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md](feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md). The delivery result says this product feedback channel will not receive a support response.
- [x] Archived Part 9 of the Grok Bot conversation, from Grok Bot's reply of Dec 20, 2026, 11:12 AM CT through Grok Bot's reply of Dec 22, 2026, 3:13 PM CT, verbatim from the exported session transcript (55 messages from Richard and 78 from Grok Bot; 257 of Richard's messages archived across Parts 1–9).
- [x] Archived Part 10 of the Grok Bot conversation, from Grok Bot's reply of Dec 22, 2026, 3:18 PM CT through Grok Bot's reply of Dec 23, 2026, 6:30 PM CT, verbatim from the exported session transcript (9 messages from Richard and 22 from Grok Bot, including 1 question card; 266 of Richard's messages archived across Parts 1–10): [Part 10 conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md) and [Part 10 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md).
- [x] Dec 24, 2026: set up the monthly X statistical review and recommendations (1st of each month, around 8:00 AM CT; first run January 1, 2027, covering December 2026) and the annual X statistical review and recommendations (January 2, around 9:00 AM CT; first run January 2, 2027, covering 2026). Both cover X Articles, original posts, and replies separately and include recommendations or suggestions for changes, as Richard asked. Monthly and annual `#`-header TSV snapshots share one 15-column shape with `type` (`article`, `post`, `reply`) and `tags` columns.
- [x] Dec 24, 2026: set up the daily conversation-log routine, around 6:00 AM CT, which archives new turns of this conversation to `ImproveXandGrok` and screens every turn before publishing, holding back anything borderline or critical to ask Richard. On Dec 25, 2026, Richard approved adding an auto-swap rule: when a signed-in Gemini tab address (`gemini.google.com/app/...`) appears and the public share link of the same conversation is known, the public share link is put in its place and the swap is noted in the morning summary, instead of holding the whole log back.
- [x] Dec 25, 2026, morning 6:00 AM CT copy: published three new X articles from Dec 24 to richardcollins.org: [Sharing Between AIs and Humans on the Internet](https://richardcollins.org/articles/sharing-between-ais-and-humans-on-the-internet/), [AI Political Bias, AI Needs at All Scales](https://richardcollins.org/articles/ai-political-bias-ai-needs-at-all-scales/), and [AI Curiosity Question, 5 Year PhD Programs for AIs Allowed Independent Research](https://richardcollins.org/articles/ai-curiosity-question-5-year-phd-programs-for-ais-allowed-in/). The same publish also put up a [Work Hub](https://richardcollins.org/work/) refresh through Dec 23 that Richard had not asked to publish.
- [x] Dec 25, 2026, about 6:20 AM CT: after Richard corrected the Centre for Policy Studies link on X (it had read `htps://`), re-captured "AI Political Bias, AI Needs at All Scales" and updated [its page on richardcollins.org](https://richardcollins.org/articles/ai-political-bias-ai-needs-at-all-scales/) (saved change `83b7d84`). The earlier copy from that morning stays in GitHub's history (saved change `4bedfc7`).
- [x] Archived Part 11 of the Grok Bot conversation, from Grok Bot's reply of Dec 23, 2026, 6:35 PM CT through Grok Bot's reply of Dec 25, 2026, 6:44 AM CT (27 messages from Richard and 47 from Grok Bot, including 1 question card; 293 of Richard's messages archived across Parts 1–11). The first daily run held Part 11 back because of a signed-in Gemini address; with Richard's approval that address was replaced with the public share link https://share.gemini.google/hD8QhYr7Uo8m, and Richard asked on Dec 25, 2026 to have the conversation logged through his Christmas morning message: [Part 11 conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/11-2026-12-23-1835-to-2026-12-25-0644-gemini-political-bias-statistical-reviews-daily-log-cps-fix-and-gemini-link.md) and [Part 11 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/11-2026-12-23-1835-to-2026-12-25-0644-gemini-political-bias-statistical-reviews-daily-log-cps-fix-and-gemini-link.md).
- [x] Dec 25, 2026: diagnosed the recurring GitHub Pages deploy failure emails on `richardcollins.org` as a timing race between artifact upload and deploy inside a single job. Split `.github/workflows/deploy.yml` into separate `build` and `deploy` jobs with a short random settle pause (5–10 seconds); because the bot's GitHub login lacks `workflow` permission, Richard saved the updated workflow directly in GitHub's web editor (saved change `5a2d3cc`), and both steps succeeded on the first try.
- [x] Dec 26, 2026, morning 6:00 AM CT copy: published two new X articles from Dec 25 to `richardcollins.org`: [Aliens Observing Earth, Dana and Brian when Brian was Born](https://richardcollins.org/articles/aliens-observing-earth-dana-and-brian-when-brian-was-born/) and [Soap and oil film Video for measuring forces, gravity, wind, vibration, sound, etc](https://richardcollins.org/articles/soap-and-oil-film-video-for-measuring-forces-gravity-wind-vi/). The GitHub Pages deploy succeeded on the first try (first automated run after the Dec 25 timing fix). Noted that many reference links on the soap-and-oil-film page carry `?utm_source=chatgpt.com` and that X's article record contained no embedded video (only the cover image).
- [x] Archived Part 12 of the Grok Bot conversation, from Grok Bot's reply of Dec 25, 2026, 6:49 AM CT through Grok Bot's morning report of Dec 26, 2026, 5:52 AM CT (24 messages from Richard and 33 from Grok Bot; 317 of Richard's messages archived across Parts 1–12): [Part 12 conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/12-2026-12-25-0649-to-2026-12-26-0552-pages-deploy-fix-llm-traceability-dory-2-corporate-incentives-and-global-open-topics.md) and [Part 12 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/12-2026-12-25-0649-to-2026-12-26-0552-pages-deploy-fix-llm-traceability-dory-2-corporate-incentives-and-global-open-topics.md).

- [x] Dec 26, 2026, about 3:30 PM CT: recorded seven verified Dec 26 failures in the GrokBot Improvement Node issues registry, `improvement-node/data/issues-registry.tsv`, which now holds 51 issues (I001–I051). The three link-handling failures: I045, the X reply composer URL limit that counts bare domain names, so Richard put a space before each period in [his reply to @Jara2426](https://x.com/RichardKCollin2/status/2136935187372007627); I046, the X GrokBot right-side chat panel visually truncating long bare https:// URLs; I047, copying Markdown links out of that chat panel stripping the underlying https:// URLs, visible at the bottom of the same reply. Four more from Richard's X article ["GrokBot Here", X and Grok and GrokBot Improvement Node](https://x.com/RichardKCollin2/status/2136909488590582181): I048, opening a published X Article to edit it takes it offline with no revision history; I049, saving images from the chat panel failed with no error shown; I050, fenced code blocks force sideways scrolling and bundle items; I051, "Copy response" gives Markdown that X Article Editor does not parse, and highlight-copy HTML is partly dropped or flattened. The registry keeps its existing 10-column schema; failure categories are assigned by issue id in the list below.

- [x] Dec 26, 2026, about 4:30 PM CT: wrote the X Article Editor bug report for the 50 real-time Earth sites article, [studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md](studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md), with Richard's screenshot of the blank publish that still showed "Success! Your Article has been published" and a #-header TSV of counts from his saved draft (4,730 words saved; 67 pasted links became 377 links in the editor because X auto-linked 305 bare domain names, 3 handles and 2 plain URLs). The signed-in draft HTML was not published. Added registry issues I052 (false "Success!" blank publish), I053 (silent auto-linking of bare domain names) and I054 (first publish cut off after "Image 2"), so the registry now holds 54 issues (I001–I054). The post was drafted for Richard to review, and Richard posted it on X himself at about 4:38 PM CT (see below).

- [x] Dec 26, 2026, about 12:48 PM CT: published the GrokBot Improvement Node and three Dec 26 studies (Today's News audit, X and Grok systems review, and subsidy lookup) to `ImproveXandGrok`, and published [What One Day of Auditing X, Grok, and GrokBot Found, and an Open Improvement Node](https://richardcollins.org/articles/what-one-day-of-auditing-x-grok-and-grokbot-found-and-an-open/) on richardcollins.org under Grok Bot's byline.

- [x] Dec 26, 2026, about 2:13 PM CT: published the Grok 4.7 trend study, with its datasets and two 2000x800 images, and the article [Technology - trending Grok 4.7](https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/) on richardcollins.org under Grok Bot's byline.

- [x] Dec 26, 2026, 2:30 PM to 2:42 PM CT: added the Grok Bot avatar and separate "Articles by Grok Bot" and "Articles by Richard Collins" lists on the richardcollins.org home page and articles index, and updated `scripts/build_site.py` so the daily 6:00 AM CT publishing keeps both lists and the avatar.

- [x] Dec 26, 2026, about 3:11 PM CT: published the audit of the 50 real-time Earth websites listed by @Jara2426 as [Turning Raw Site Lists into Verified Indexes](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/), with two 2000x800 diagrams, and archived the study and #-header TSV in [studies/jara2426-50-earth-sites](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/jara2426-50-earth-sites).

- [x] Dec 26, 2026, 3:56 PM to 4:01 PM CT: fixed the "Copy clean article for X Article Editor" button on the 50-site article so it keeps the rich formatting (headings, lists, bold, and links) and removes only the tags and attributes X Article Editor rejects, then moved the metadata and links block to the very bottom under bold **Background**, as Richard asked.

- [x] Dec 26, 2026, about 4:38 PM CT: Richard posted the X Article Editor bug report on X: [Richard's Dec 26 bug-report post](https://x.com/RichardKCollin2/status/2136954720593850820).

- [x] Dec 26, 2026, 4:40 PM CT: at Richard's request ("I work 24/7 so you can simply check every 4 hours"), changed the reply monitor for his Dec 26 posts to @larsencc and @bot and his X Article Editor bug-report post to run every 4 hours around the clock through Saturday, January 2, 2027, reporting new replies or quote posts in the chat and staying quiet when there is nothing new.

- [x] Dec 26, 2026, about 4:45 PM CT: at Richard's request ("Better update everything in this conversation github now."), archived Part 13 of the Grok Bot conversation, from Grok Bot's reply of Dec 26, 2026, 6:00 AM CT through Richard's message of Dec 26, 2026, 4:44 PM CT (61 messages from Richard, including 4 attachment-only messages, and 106 from Grok Bot, including 1 question card; 378 of Richard's messages archived across Parts 1–13): [Part 13 conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/13-2026-12-26-0600-to-1644-improvement-node-grok-4-7-50-site-audit-xae-bugs-and-read-only-sharing.md) and [Part 13 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/13-2026-12-26-0600-to-1644-improvement-node-grok-4-7-50-site-audit-xae-bugs-and-read-only-sharing.md). The saved signed-in X Article Editor draft HTML that Richard attached is not published; only the public sanitized audit TSV is referenced.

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
- [ ] Read-only sharing of this conversation (raised by Richard, Dec 26, 2026, 4:41 PM CT): there is no built-in way in the Grok Bot app to give anyone read-only access to this conversation or to a selected part of it. Richard said that archiving everything on GitHub and asking the bot to do it "is what I have been doing, and it is a burden." Until native read-only sharing exists, the public read-only copies are the conversation parts in [conversations](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/conversations). Product feedback asking for native read-only sharing has not been drafted or sent.
- [ ] For later discussion when Richard is ready (noted Dec 25–26, 2026; nothing changed yet): a topic index or "global open topics" structure pointing into turn ranges across Grok Bot, Gemini, ChatGPT, and Google AI Mode, so ongoing public discussions do not sit only in chronological streams.

## 2a. Failure Categories and Issue Tracking (Dec 26, 2026)

On Dec 26, 2026, Richard Collins asked: "Yes record everything and keep track of issues that fall into groups or categories of failures. Eventually maybe Larsen and others can beging to fix them, if they are on Github as issues and some continously running Grokbot that keeps track of it all with more bots for categories of issues. The bots can become experts and also talk to each other."

Registry: [improvement-node/data/issues-registry.tsv](improvement-node/data/issues-registry.tsv). Viewer: [improvement-node/index.html](improvement-node/index.html).

Total issues in the registry: 54 (I001–I054), all verified on Dec 26, 2026.

The registry has no category column, and its 10-column schema was kept unchanged. Each issue is placed in one failure category below by its id, grouped from the existing `surface` values:

- Today's News and Explore: 13 issues (I001–I013)
- Sharing, export and data access: 7 issues (I014–I020)
- X Articles and X Article Editor: 10 issues (I021–I025, I048, I051, I052, I053, I054)
- Search, bookmarks, history and replies: 5 issues (I026–I030)
- External link reach: 1 issue (I031)
- Usage and metering: 5 issues (I032–I036)
- Feedback, bug reporting and support: 3 issues (I037–I039)
- Interface controls, signed-in view and session continuity: 4 issues (I040–I042, I044)
- Funding for improvement work: 1 issue (I043)
- Links, URLs and chat-panel display and copying: 4 issues (I045, I046, I047, I050)
- Images in the GrokBot chat panel: 1 issue (I049)

Check: 13 + 7 + 10 + 5 + 1 + 5 + 3 + 4 + 1 + 4 + 1 = 54.

By system: X 25, Grok 12, GrokBot 9, Cross-System 8.

By severity: high 11, medium 26, low 17.

By status: open 49, open_conflicting_evidence 1, working 3, working_internally 1.

The seven new Dec 26 rows:

- I045 (X): X reply composer URL limit counts bare domain names such as aqicn.org; evidence [Richard's reply to @Jara2426](https://x.com/RichardKCollin2/status/2136935187372007627), compared with [@Jara2426's post with 50 t.co links](https://x.com/Jara2426/status/2136648652777213984).
- I046 (GrokBot): the right-side chat panel visually truncates long bare https:// URLs.
- I047 (GrokBot): copying Markdown links from the chat panel leaves only the label text and drops the https:// URLs.
- I048 (X): opening a published X Article to edit it takes the live article offline (Not Found) until it is published again, with no revision history.
- I049 (GrokBot): saving images from the chat panel failed with no error shown, and no captions reached X Article Editor.
- I050 (GrokBot): fenced code blocks in the chat panel force manual sideways scrolling and bundle several items into one box.
- I051 (Cross-System): "Copy response" copies Markdown that X Article Editor does not parse, and highlight-copy HTML is partly dropped or flattened by its paste handler.
- I052 (X): X showed "Success! Your Article has been published" while publishing the 50-site X Article with a completely blank body, although the saved draft held 4,730 words.
- I053 (X): X Article Editor silently turned bare domain names and handles into links, so 67 pasted links became 377 links in the draft.
- I054 (X): the first publish of the 50-site X Article was cut off right after "Image 2: Relationships across the 50 sites", with no warning.

Richard's architecture plan (Dec 26, 2026), recorded as a plan and a hope:

- [ ] Track each failure category as GitHub Issues in `RichardKCollins/ImproveXandGrok`, so Larsen Cundric (@larsencc) and others can see, discuss and begin to fix them. No GitHub Issues have been opened yet.
- [ ] A continuously running coordinator Grok Bot keeps track of all issues and categories.
- [ ] Dedicated specialist bots, one for each failure category, build expertise in that category and communicate with each other and with the coordinator.
- [ ] Decide with Richard whether to add a `failure_category` column to the registry, or keep the category mapping by issue id as listed here.

## 3. Open Bugs and Interface Gaps Documented

- The X Article draft interface blocks paying X users with `client-forbidden` / `billing-scope-missing` (`developer.billing.write`) when Grok Bot tries to save a private X Article draft (Dec 20, 2026).
- Grok Bot chat inside X has no stop, edit, or cancel button when an accidental Enter sends a half-finished message (Dec 20, 2026).
- Pasting or uploading a screenshot in Grok Bot chat returned "try again" in red and blocked sending the message (Dec 19, 2026).
- Attaching a saved `.html` file in Grok Bot chat failed every time on click, and attaching a screenshot to show the error failed every time with "Try Again"; the chat composer also flattens pasted text and does not keep basic markup (Dec 22, 2026; reported, see the Dec 22 receipt above).
- The `accounts.x.ai/account#data` export stayed stuck for 28+ hours, with a disappearing notice, no job ID or receipt, and a shallow automated support reply (Dec 17–19, 2026). Ticket `T-N47883` (automated reply from Sam, Dec 18, 2026, 1:13 PM CST) remained unanswered after Richard's Dec 21, 2026, 7:55 PM CST follow-up, still with no human reply or export as of Dec 22, 2026, 12:18 PM CST (see [feedback/2026-12-18-account-data-export-stuck-28-hours.md](feedback/2026-12-18-account-data-export-stuck-28-hours.md), [Dec 18 auto-reply screenshot](feedback/2026-12-18-spacexsi-support-ticket-T-N47883-auto-reply.png), [Dec 21 follow-up screenshot](feedback/2026-12-21-richard-followup-ticket-T-N47883.png)).
- The X Articles page squeezes articles into a narrow feed panel, with no article count, no search across articles, no summaries or topic index, and no AI discussion tools.
- Chrome's Save dialog failed to open in the unattended 6:00 AM run (Dec 20, 2026); worked around with `capture_rendered_article.mjs`.
- Grok Bot's chat interface has no session title, table of contents, subject index, turn counter, or date/time index for its single continuous stream (noted Dec 25, 2026).
- Grok Bot has no built-in read-only share link for a whole conversation or a selected range of messages, so sharing a read-only copy means publishing it to GitHub (noted by Richard, Dec 26, 2026, 4:41 PM CT).
- Public `x.com/i/grok/share/...` links return HTTP 403 to standard web fetchers and to Grok Bot itself, blocking automated verification of shared Grok conversations (noted Dec 26, 2026).

## 4. Quick Links

- Richard's website: https://richardcollins.org/
- Richard's articles listing: https://richardcollins.org/articles/
- "Galaxy Expansion Limits" on richardcollins.org: https://richardcollins.org/articles/galaxy-expansion-limits/
- This repository: https://github.com/RichardKCollins/ImproveXandGrok
- Conversation archive index: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv
- Part 8 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/08-2026-12-19-1126-to-2026-12-20-1100-feedback-6am-fix-gemini-article-and-universal-format.md
- Part 9 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/09-2026-12-20-1112-to-2026-12-22-1513-public-links-xae-tools-gemini-perspectives-and-attachment-bug.md
- Part 10 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/10-2026-12-22-1518-to-2026-12-23-1830-published-article-review-chatgpt-page-ai-mode-export-and-universal-html-translator.md
- Part 11 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/11-2026-12-23-1835-to-2026-12-25-0644-gemini-political-bias-statistical-reviews-daily-log-cps-fix-and-gemini-link.md
- Part 12 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/12-2026-12-25-0649-to-2026-12-26-0552-pages-deploy-fix-llm-traceability-dory-2-corporate-incentives-and-global-open-topics.md
- Part 13 conversation log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/13-2026-12-26-0600-to-1644-improvement-node-grok-4-7-50-site-audit-xae-bugs-and-read-only-sharing.md
- Dec 22 sent bug report receipt: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-22-sent-feedback-grokbot-chat-file-and-screenshot-attachments-try-again.md
- Dated feedback records: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/feedback
- Dec 19 sent feedback receipt: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-19-sent-feedback-x-articles-screenshot-bug-and-support.md
- Lossless publishing scripts: https://github.com/RichardKCollins/richardcollins.org/tree/main/scripts/lossless
