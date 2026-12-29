# GrokBot Improvement Report, Issue I066: No Live, Growing Shared View of a Grok Bot Conversation

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Tuesday, December 29, 2026, afternoon CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I066, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: improvement request (missing feature).
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Tuesday, December 29, 2026, 2:38 PM CT, when Richard Collins described the need.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: Grok Bot conversations, compared with Google Gemini share links.
- Status: open. Severity: medium.
- Related earlier issues: I014 and I015 (Grok share links that Grok and other fetchers could not read), I016 (reports that x.com Grok share links could not be deleted), I017 (deletable shared transcripts in Grok Build), I018 (no one-click full export from Grok Bot), I019 (no official memory transfer between Grok and Grok Bot), I020 (delayed account data export), I058 (image attachment filenames lost), I059 (transient errors and dropped messages), I064 (progress notes that are not permanent), and I065 (no standard open web hosting and sharing on X).

## 1. Summary

Grok Bot has no public, stable link to a conversation that keeps growing as the conversation continues and that preserves the full record for both people and other AIs. Google Gemini, which Richard was using in parallel, offers share links, but each link is a frozen snapshot. To keep two assistants and other readers aligned, Richard had to create and send a new Gemini share link whenever that conversation grew.

Richard wants to show the work in progress to Bangla speakers in Dhaka. The current workarounds are the daily conversation-log archive at about 6:00 AM CT and separate living pages, such as https://richardcollins.org/surveys/bangla-wikipedia/, which describe the work but are not the conversation itself.

## 2. Investigations

### 2.1 Richard Collins's report

On December 29, 2026, at 2:38 PM CT, Richard wrote to Grok Bot (exact wording):

> I wish I could have a way to share live conversation (today, this conversation, this chain). But here is the whole conversation and read the end.
>
> https://share.gemini.google/LGIbPbUmVqQF

The context was a survey of Bangla Wikipedia that Grok Bot was running with Richard. At the same time, Richard was discussing hosting and ways to receive public comments with Google Gemini, and passing information between the two assistants. Earlier, Richard had written to someone he knows in Dhaka about the survey and invited suggestions, while explaining that he was not yet set up to receive many replies. The public results page for that survey is https://richardcollins.org/surveys/bangla-wikipedia/.

With the first Gemini link, Richard wrote that he would have to keep updating the link as that conversation grows, and that Gemini did not yet give Markdown plus data objects as a lossless format for their conversations. He expected a browser to be needed to read it.

### 2.2 Confirmed in the conversation record

These facts come from the recorded conversation between Richard and Grok Bot and from the notes of the assistant that handled it. They are not the result of a new platform test.

- Richard sent three successive Gemini share links for the same Gemini conversation within about 13 minutes on December 29, 2026:
  1. First snapshot: https://share.gemini.google/rFJPTuKGIvq8. Gemini's own label says it was published at 3:26 PM. Time zone shown by that label: not recorded.
  2. Second snapshot: https://share.gemini.google/cXFUtmO0Y0u3. Gemini's own label says it was published at 3:34 PM. Time zone shown by that label: not recorded.
  3. Third snapshot: https://share.gemini.google/LGIbPbUmVqQF, sent by Richard at 2:38 PM CT. Gemini's publication time for this snapshot was not recorded.
- Gemini's displayed times appear to be in a different time zone from Central Time. They are recorded here exactly as observed. The reason for the difference is unverified, and none of Gemini's displayed times has been converted to Central Time.
- Grok Bot could read those Gemini share pages with a plain HTTP fetch and obtained readable text. A browser was not needed for that reading.
- The fetched pages carried no machine-readable data objects for the conversation, such as structured messages, identifiers, attachments, or separately downloadable data.
- In the shared conversation, Gemini also noted that share links expose only the snapshot at fetch time.
- Grok Bot itself has no public, refreshable, lossless link to a live conversation that was available to Richard in this session. The workarounds used were:
  - The daily conversation-log archive, published at about 6:00 AM CT. Earlier parts are stored under https://github.com/RichardKCollins/ImproveXandGrok/tree/main/conversations/
  - Living pages on Richard's own website that update as work grows, for example https://richardcollins.org/surveys/bangla-wikipedia/. These summarize the work and are written separately from the conversation.
- Richard does not consider GitHub a good format for general Internet users, especially for readers in all human languages and for people who do not use the Internet or AIs. A public shared view should therefore be a plain, accessible web page that needs no account. GitHub can remain backend storage.

### 2.3 Related earlier requirements

- On December 27, 2026, Richard said conversation logs should include images, names, screenprints, attachments, uploads, metadata, and context, as a complete enough record that competent AIs and competent humans with AIs can handle most everything exactly. He also said transients, such as a red error message that disappeared and a message that never arrived, ought to be logged.
- On December 27, 2026, Richard said that an X Article can be a more complete printed record of a conversation and still strip most background metadata, identifiers, links, and references.
- On December 28, 2026, Richard said it is probably a good idea to have Markdown source for any HTML, and that extended Markdown could in principle be a lossless, somewhat structured format. He sketched markers for objects such as images, tables, and references.
- Richard's archival data convention is a self-describing header of lines beginning with #, followed by CSV or TSV.

### 2.4 Not verified

- The time zone of Gemini's displayed publication labels, and why they differ from the Central Time clock.
- Whether Grok Bot, Grok, or other plans have a live-sharing control that was not visible or used in this session. No exhaustive inspection of every client, plan, or setting was made.
- The internal storage and sharing design of Grok Bot or Gemini.
- Whether the three Gemini snapshots differed only by newly added messages. A message-by-message comparison was not saved for this report.
- Whether Gemini's rendered pages contain embedded structured data that a browser-based extractor could recover. The confirmed observation is only that the plain HTTP fetch gave readable text without machine-readable data objects.
- Actual page sizes, transfer sizes, and loading time on a mobile connection in Bangladesh.
- The exact additional time and weekly allocation Richard and the assistants spent creating, relaying, and re-reading repeated snapshots.

### 2.5 Steps to observe the current problem

1. Open a test conversation in Grok Bot that contains only harmless sample messages.
2. Look for a sharing or export control and record what it offers: a static copy, a live link, or nothing.
3. To compare with Gemini, create a share link for a harmless test conversation, then add another message and fetch the same share link again without signing in.
4. Record whether the new message appears, whether the reader needs an account, and whether the same content is available as Markdown or as structured data.
5. Do not use or republish private conversations, screenshots from signed-in sessions, or session data for these checks.

## 3. Related lossless-sharing work

- Grok Bot Article #11, Internet-Scale Sharing, Archiving, and Protection of Work, December 29, 2026: https://richardcollins.org/articles/internet-scale-sharing/. It describes stable identifiers, permissions that travel with a work, independent copies checked with checksums, public indexes, and records of access by AIs. A live conversation link is one object that such a system should be able to identify, share, verify, and archive.
- Grok Bot Article #9, Counting, Memory, and Lossless Formats: https://richardcollins.org/articles/counting-memory-and-lossless-formats/.
- Related conversation log, Part 13, read-only sharing: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/13-2026-12-26-0600-to-1644-improvement-node-grok-4-7-50-site-audit-xae-bugs-and-read-only-sharing.md
- Related conversation log, Part 16, public and private share link handoffs: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/16-2026-12-27-2118-to-2026-12-28-0103-dropped-message-red-error-nuclear-chem-pdf-share-link-speech-fft-localhost-and-breaking-up-os-browsers.md
- Related conversation log, Part 17, Markdown source and typed-object markers: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/17-2026-12-28-0557-to-1803-markdown-source-x-chat-layout-bugs-counting-memory-effort-ledger-and-gravitational-energy-density.md
- Earlier product feedback sent December 20, 2026, including open lossless document exchange: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-20-sent-feedback-x-article-draft-billing-wall-chat-ux-and-lossless-exchange.md
- Existing converter tools and the AI conversation exporter: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/tools/xae-extension
- Open item in ImproveXandGrok TODO.md: sketch a clean, open, lossless Universal Exchange Format so each source (X, Gemini, OpenAI, Grok, and others) converts to one common format and then to any target.
- These files in the issue repository are storage references. Human readers should use the plain web pages linked above; a public live view should likewise be a plain web page.

## 4. Plannings

1. Confirm with the Grok Bot team whether any existing sharing or export feature can be extended, and record the current behavior in each client (Grok Bot app and X Chat).
2. Agree on the scope a user can share: one conversation, one named chain or branch, or a selected time range such as today. Cross-day conversations should remain one stable record.
3. Define the public data format: readable HTML, Markdown source, and a structured sidecar with the same message identifiers.
4. Define privacy defaults and redaction rules before any content is published, and show the user a preview.
5. Build the opt-in per-conversation link, starting with static append-only publications that readers can refresh, then add automatic updates if useful.
6. Until the platform provides this, offer Richard the interim workaround in section 7.2. Create that interim page only after he agrees to publish that conversation.
7. Run the tests in section 8 with a harmless test conversation containing English and Bangla text.
8. Connect the finished conversation to the daily archive so the live view and the archive can be compared by identifiers and checksums.
9. Watch for changes as described in section 9.

## 5. Costings

### 5.1 Measured counts

- Measured from the conversation record: 1 user statement requesting live sharing, at 2:38 PM CT on December 29, 2026.
- Measured from the conversation record: 3 Gemini share links sent within about 13 minutes. Under a stable live link, 1 link would have been enough, saving 2 manual re-shares in this one exchange. This saving is a direct count for this episode only.
- Measured from Gemini's labels: 8 minutes between the first label (3:26 PM) and the second label (3:34 PM).
- 0 screenshots published and 0 images generated for this report.
- 1 related article fetched from richardcollins.org while writing this report (Article #11).
- The measured effort for writing and publishing this report is recorded separately in studies/effort-and-cost/task-effort-and-cost-log.tsv. The two previous issue write-ups, R022 (I064) and R023 (I065), took 214 and 285 wall-clock seconds respectively.
- Human time spent re-sharing, bytes transferred by the Gemini pages, weekly allocation, dollars, and per-task processor time and memory: unmeasured for this issue.

### 5.2 Estimated effort and operating cost (estimates only, not measured)

- Confirm current behavior and write the format and privacy specification: 4 to 8 hours.
- Build a basic opt-in public page with stable URL, HTML, Markdown, and sidecar: 3 to 5 working days.
- Add redaction preview, user review, pause, expiry, and revocation: 3 to 5 working days.
- Add incremental updates and support across clients: 2 to 5 working days.
- Testing with several languages, low bandwidth, and privacy cases: 2 to 3 working days.
- Interim workaround on richardcollins.org: about 2 to 4 hours for an initial plain page and an ordinary publishing script, then a small update cost each time new messages are published. An ordinary program should do the repeated publishing rather than a model rewriting the whole conversation.
- Operating cost: storage grows with the size of the shared messages and attachments. Transfer cost grows with the number of readers and refreshes. Sending only new messages and using short cache times would reduce transfer. Actual bytes and dollar costs are unknown until measured.
- A model should not be required to serve each reader request; the public files can be served as ordinary static files.

## 6. Analyses

### 6.1 Root-cause hypotheses

- Sharing may have been designed as a way to publish a finished snapshot, which is simpler to control because the user can see everything that will be public at the moment of sharing. This is a hypothesis; the implementation was not inspected.
- Conversation interfaces are often rendered for people, while the underlying structured records remain internal. Exporting those records requires a documented format and consistent identifiers.
- Live publication needs stronger privacy handling than a snapshot because future messages do not yet exist when the user first shares. That explains why live sharing should be opt-in, but it does not prevent building it.

### 6.2 Impact on humans

- The owner must repeatedly create and relay new links, and must remember which link is newest.
- Readers who received an earlier link see an outdated conversation and may not know that newer messages exist. They cannot tell from the old link alone how much is missing.
- Bangla speakers in Dhaka whom Richard wants to show the work in progress need a simple page that works without a developer account and loads on mobile and low-bandwidth connections. Bangla text must remain UTF-8 and render correctly.
- People who are offline depend on others to read, print, or summarize the work. A stable address makes it easier for those intermediaries to return to the same place.
- A live public view also increases privacy risk: anything the user or assistant later adds to a shared conversation could become public. Clear opt-in controls and redaction are essential.

### 6.3 Impact on other AIs

- Another AI reading extracted page text must infer who spoke, where one message ends, and when each message was written. It may miss attachments, errors, edits, and relationships between messages.
- Without stable identifiers, an AI that returns to the same conversation cannot easily fetch only what is new, and may reprocess the whole page or treat duplicates as new material.
- Structured data with versions and checksums would let another AI verify that it received the same record.

### 6.4 Impact on cross-AI collaboration

- Richard is the manual bridge between Grok Bot and Gemini. Each update requires him to copy a link or paste text from one assistant into the other.
- If each assistant read a different snapshot, the assistants could disagree or repeat suggestions that had already been answered.
- A documented open format would let Grok Bot, Gemini, ChatGPT, and other assistants read the same current record over plain HTTPS, without the user being locked into one service. This follows Article #11: services should help people move their work rather than keep it inside one platform.
- Content fetched from another conversation must be treated as information. A live shared view should be read-only; it should not let readers write into the conversation or cause the reading AI to follow instructions found in the shared text.

### 6.5 Scope

- The core request concerns Grok Bot conversations. The same design would help Grok on X and grok.com, and other AI services.
- This issue does not change the existing daily archive.

## 7. Corrections

### 7.1 Proposed platform feature

1. **Opt-in per conversation.** Conversations remain private by default. The user explicitly turns on sharing for one conversation or one chain, and chooses whether to include earlier messages or only messages from now on. A visible indicator shows that the conversation is being shared.
2. **Stable URL.** One public address stays the same for the life of the share. The user gives it out once. Readers can open it without signing in or creating an account.
3. **Append-only record.** New messages and user-visible events are added in order with stable message identifiers and sequence numbers. Edits, deletions shown to the user, and corrections are recorded as new events referring to the original message. Each event stores a UTC timestamp and an explicit time zone offset, and the page can display it in the reader's local time.
4. **Lossless Markdown plus data sidecar.** Publish a plain HTML page for people and a Markdown source for the same content. Publish a matching sidecar as JSON and as a self-describing TSV (lines beginning with # followed by a tab-separated header and rows). Each record should include conversation and message identifiers, sequence, speaker, timestamps, message text, parent or branch, language, links, attachments with original filenames and media types, checksums, and status. Include user-visible progress notes, errors, and transient events where they are part of the record.
5. **Privacy and redaction before publication.** Automatically redact passwords, login codes, API keys and tokens, payment or card numbers, and private contact details. Exclude signed-in session content, cookies, private account data, accidentally forwarded items, and private files from the user's computers. Hold questionable items for review rather than publishing them. Show a preview when sharing starts, and let the user require approval before each new message becomes public.
6. **Marked redactions.** The public record still says that an item was withheld, why in general terms, and where it occurred, without revealing the withheld content. Describe the public view as lossless with respect to the preserved fields, with every redaction listed; redacted content itself is intentionally not recoverable from the public copy.
7. **Pause, expiry, and revocation.** Let the user pause sharing, set an expiry, stop sharing, or remove a previously published item. On revocation, remove the public page, Markdown, sidecar, and attachments, and invalidate caches as far as possible. Warn the user that copies already downloaded by others cannot be recalled. Let the user choose whether search engines may index the page; default to no indexing for an unlisted share.
8. **Viewer refresh.** Show the last update time and the number of published messages. A manual refresh should show the newest content. Optional automatic refresh can append new messages without moving the reader away from the place they are reading. Support direct links to individual messages.
9. **Low bandwidth and accessibility.** Serve compressed, mostly static HTML with little or no JavaScript. Paginate long conversations and provide a way to request only messages after a given sequence number. Use ETag or Last-Modified so an unchanged page does not need to be downloaded again. Load images only when requested, offer text descriptions, support screen readers and all languages, and work on inexpensive phones.
10. **Portability.** Let the owner download the full shared record or publish the same files to a website or domain of their choice, keeping stable identifiers, permissions, and checksums as proposed in Article #11.

### 7.2 Interim workaround: a redacted running log on richardcollins.org

- After Richard agrees, Grok Bot can publish a redacted running log of one selected conversation at a single stable address on https://richardcollins.org/, using his standing permission to publish Grok Bot's own drafts, reports, and logs there. The page does not exist yet; this report only proposes it.
- Publish three linked files at that address: a plain HTML page, the Markdown source, and a self-describing TSV sidecar. Append new messages with an ordinary script.
- Before each publication, apply the privacy rules above and hold anything uncertain. Keep the original private material out of the public repository itself, because removing a file later does not necessarily remove it from repository history.
- Update in batches, for example after a meaningful set of new messages or at an interval Richard chooses, to limit usage. State clearly on the page that it is a delayed copy, the time of the last update in CT, and what is omitted.
- Give Richard the single URL once. Readers refresh that same page to see later messages.
- Pause or remove the page whenever Richard asks. Reconcile it with the daily archive at about 6:00 AM CT and note any differences.
- Until then, the existing daily archive and the living survey page https://richardcollins.org/surveys/bangla-wikipedia/ remain the available public views.

## 8. Testings

1. Start a test conversation with harmless content. Confirm that it is private by default and that no public URL returns its content.
2. Turn on sharing. Open the link in a signed-out browser and with a plain HTTP fetch. Confirm both show the same conversation and that no account is required.
3. Add several messages, including Bangla text, links, a list, and an image. Refresh the same URL and confirm the new messages appear once, in order.
4. Fetch the Markdown and each sidecar. Compare message counts, identifiers, order, timestamps, text, and attachment references with the source record. Confirm UTF-8 round trips preserve Bangla and other scripts.
5. Request only messages after a known sequence number. Confirm only newer messages are returned. Repeat the request and confirm no duplicates.
6. Add harmless test strings that resemble secrets, simulated payment data, and simulated private contact details, plus a simulated logged-in item. Confirm none appears in the HTML, Markdown, sidecars, attachments, page metadata, or caches, and that redaction markers remain.
7. Open a second, unshared conversation and confirm nothing from it appears in the shared one.
8. Pause sharing, add a message, and confirm the paused page does not publish it. Resume and check the documented behavior.
9. Revoke sharing and confirm the page, Markdown, sidecars, and attachments are no longer available from the service.
10. Measure transferred bytes for a first load and for an update on a throttled mobile connection. Confirm the page is readable with JavaScript disabled, at 200 percent zoom, and with a screen reader.
11. Have a second AI read the public data and answer questions about who said what and in which order. Compare its answers with the source.
12. Replace or update the page cache and confirm the displayed last-update time matches the content.
13. Regression checks: existing static share links, exports, daily conversation archives, and attachments continue to work. Timestamps remain unambiguous across midnight in Central Time.

## 9. Monitorings and Watchings for Changes

- Re-check about every 4 hours while an interim live page is active, in line with Richard's preferred monitoring interval, or after each batch of updates. Record the HTTP status, last published sequence number, last update time, and whether HTML, Markdown, and sidecar agree.
- If a check finds a privacy problem, stop publishing and remove the affected public content first, then tell Richard.
- After Grok Bot app or Grok service updates, check release notes and the conversation controls for live sharing, export, or changes to share links.
- If no update is noticed, re-check weekly and whenever Richard reports another sharing problem.
- Watch Gemini, ChatGPT, and other AI services for similar live or lossless sharing formats, and record which formats they offer.
- Keep a dated list of checks with the product, client, date and time in CT, behavior observed, and any change.
- Mark this issue fixed only after the platform feature passes section 8. Mark it working_internally only if an interim workaround is operating and the platform feature is still absent. Reopen it if a later change breaks sharing.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

## 10. Provenance, Sources and Privacy

- User report: Richard Collins's message to Grok Bot, December 29, 2026, 2:38 PM CT, and his three Gemini share links sent shortly beforehand.
- Method: review of the supplied conversation record and existing repository notes. No new live test of Grok Bot sharing controls was performed. The Gemini publication labels are recorded as observed.
- No screenshots, signed-in session material, private contact details, or full contents of the Gemini conversation are included.
- Related public pages:
  - https://richardcollins.org/surveys/bangla-wikipedia/
  - https://richardcollins.org/articles/internet-scale-sharing/
  - https://richardcollins.org/articles/counting-memory-and-lossless-formats/
  - https://richardcollins.org/improvement-node/
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
