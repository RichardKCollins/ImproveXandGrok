# Issue I072: Incremental Downloads of Content from X and Grok

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Wednesday, December 30, 2026, CT (America/Chicago, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I072, in improvement-node/data/issues-registry.tsv.
- Type: improvement request covering X and Grok posts, articles, Grok conversations (including Grok Bot conversations), and media.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Status: open. Severity: medium.
- Related:
  - I068, slow and stale X data archive: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-30-x-data-archive-slow-and-stale.md
  - I070, Grok conversations cannot be listed, downloaded, queried or processed: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-30-grok-conversations-cannot-be-listed-queried-or-processed.md
  - I020, Richard's accounts.x.ai data export requested December 17, 2026 was undelivered as of December 22, 2026: issue registry, improvement-node/data/issues-registry.tsv.
  - December 17, 2026 feedback requesting immediate incremental rich CSV/TSV export: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md
- Nothing in this report has been sent to X, xAI or SpaceXAI.

## 1. Summary

Users should be able to download only the content that is new, changed, or deleted since their previous download. With a fast daily download, an active user could keep a current local record and make it available to assistants such as Grok Bot.

## 2. Investigations

### 2.1 Request

At 5:09 AM CT on December 30, 2026, Richard Collins wrote (exact wording):

> In ImproveXandGrok add "incremental downloads of content". If I could say "from the last download", then it would go faster and asking every day, I could keep a current record and use it with GrokBot tools.

This is recorded as its own issue because it describes a general feature for keeping records current, rather than only a correction to the existing full-archive download. I068 already proposed incremental export among several corrections.

### 2.2 Earlier evidence

- December 17, 2026: Richard reported that his last X data download took a week or more and appeared incomplete. His feedback that day asked for "an immediate, incremental export (not a week-delayed batch archive that arrives a week out of date)".
- December 30, 2026, 3:10 AM CT: Richard reported that the X download offered no options to choose content types or separate images.
- Richard's X archive dated September 15, 2026 was 300.7 MiB zipped. Its latest post and latest Grok message were from August 18, 2026. The request date is unknown.
- Separately, on December 30, it was found that the X tools connected to Grok Bot had no function to request, check, or fetch an account archive or Grok history.
- Unverified: whether X or Grok has any undocumented incremental export, how their internal storage tracks changes, and how much faster an incremental export would actually be.

### 2.3 Illustrative size

Source: studies/grok-history-recovery/aggregate-counts-2026-12-30.txt and the counts published in I068.

- Measured: 2,537 Grok conversations and 20,328 messages from December 16, 2023 to August 18, 2026. The Grok message file was 69,046,393 bytes unzipped.
- Computed averages over that interval of 976 days: about 2.6 new conversations and 20.8 messages per day. The Grok message file divided by 976 is about 71,000 bytes per day, but this is only an estimate; individual days vary.
- Computed average for October 16, 2025 to August 18, 2026 (1,206 conversations over 307 days, inclusive): about 3.9 new conversations per day. The December 17 partial inventory averaged about 29.3 conversations per week, or about 4.2 per day, from September 27, 2025 to December 16, 2026.
- Estimated benefit: downloading a few new conversations and about 20 messages a day would transfer far less than the full 300.7 MiB archive. The time saved has not been measured.

### 2.4 Verified precedent

- Google Account Help, "How to download your Google data", checked December 30, 2026: https://support.google.com/accounts/answer/3024190?hl=en. Google Takeout offers scheduled exports that automatically create an archive of selected data every 2 months for one year. Google also says that, for Google Photos, users can schedule automatic exports for new and updated data, provided Google Photos is the only product selected. This is a partial precedent: the general schedule is every two months, not daily.

## 3. Plannings

1. Start with the user's own posts and articles, then add Grok conversations and media.
2. Provide an initial full download, followed by incremental downloads from a saved cursor.
3. Keep full downloads available as a baseline and for recovery.
4. Add optional scheduling and user-authorized programmatic access.
5. Run the acceptance tests in section 7 before release.

## 4. Costings

- Measured: the counts and sizes in section 2.3. The user reported that the previous full download took more than a week.
- Estimated engineering effort, with high uncertainty: 1 to 2 weeks for text-only incremental export of posts and articles if change tracking already exists; several additional weeks for Grok conversations, deletion tracking, separate media, scheduling, and an assistant API across X and grok.com.
- Estimated operating cost: storing change records and checkpoints, and retaining deletion markers. Incremental downloads are expected to reduce repeated generation and transfer of unchanged content; neither cost has been measured.
- The effort for this write-up is recorded in studies/effort-and-cost/task-effort-and-cost-log.tsv.

## 5. Analyses

### 5.1 Hypotheses

- X's current download may rebuild one large archive containing all content and media each time (unverified). Downloading every day would then repeat nearly all previous work.
- Without deletion markers, a local copy built only by adding new records would retain items the user deleted. Without edit tracking, it would retain outdated articles and titles.

### 5.2 Impact

- Users who write daily need a current copy. A delayed full archive forces them to collect the missing days from other sources.
- Assistants can index and process only what they can obtain. Stable identifiers and a manifest let a program merge daily updates without duplicating records.
- Prolific users accumulate the most content between downloads, so they would benefit most from smaller, frequent updates.

## 6. Corrections

### 6.1 Proposed design

1. **Since last download.** Offer "Download changes since last download", a user-chosen start date, and a full download. Return a cursor in each export that marks the end of a consistent snapshot. Track progress separately for each content type. Advance the saved position only after the user or program confirms a successful download; allow retrying or redownloading an earlier export with the same cursor. If the cursor has expired, say so and request a full download.
2. **Choice of content types.** Let the user select posts and replies, articles, Grok conversations on X, Grok conversations on grok.com, and Grok Bot conversations. Offer media as included, separate, or excluded. Exclude private direct messages unless the user explicitly selects them.
3. **Stable IDs.** Give every post, long post, article, conversation, message, and media item a permanent identifier and a visible mapping between X and grok.com identifiers. Link messages to conversations and replies to their parent posts.
4. **Edits and deletions.** Mark each record created, updated, or deleted, with the change time and a version. A deletion marker should contain the identifier and time without repeating deleted content. Include new messages added to older conversations. Let the user choose whether to keep earlier versions locally.
5. **Open format.** Provide UTF-8 TSV with a self-describing header documenting fields, types, units, escaping, and provenance; offer JSONLines or another documented format as an option. Include a root-level manifest with the format version, selected types, start and end cursors, exact coverage times in UTC, record counts, checksums, and any missing parts.
6. **Optional schedule.** Allow daily or weekly exports, with pause and cancel controls. Show pending, completed, and failed jobs.
7. **Programmatic access.** Provide documented, user-authorized access so an assistant can request an export, check its status, and fetch it. Limit access to the content types chosen by the user, make permission revocable, and use no copied browser session credentials.

### 6.2 Interim workaround

Keep one full archive as a base and add later public posts and locally saved Grok conversations, recording each item's source. This manual method cannot reliably capture deletions or private conversations.

## 7. Testings

Acceptance tests, using a test account with harmless content:

1. Take a full download, then create posts, an article, Grok messages, and media. The next incremental download contains all new items and none of the unchanged items.
2. Edit an article, add a message to an old conversation, and delete a post and a conversation. The next download marks the edit, the new message, and both deletions. Merging it into the baseline produces the same current content as a fresh full download.
3. Export only articles, then only Grok conversations. Other content types are absent, and their own cursors do not advance.
4. Create items while an export is being generated. No item is lost or duplicated across consecutive exports, including items with identical timestamps.
5. Interrupt a download and retry with the same cursor. Applying the same incremental export twice does not create duplicates.
6. Export media separately and with media excluded. Records still link to media, and unchanged media is not transferred again.
7. Parse the TSV and other formats in at least two independent programs, preserving Bangla and other Unicode text, tabs, and line breaks. Check record counts and checksums against the manifest.
8. Run a daily scheduled export, then pause it. Pause prevents further exports.
9. With an authorized assistant, request, monitor, and fetch an export. Refuse access to unselected content types and refuse all access after permission is revoked.
10. Confirm that an expired cursor produces a clear message, and that full downloads still work.
11. Measure time and bytes for full and incremental exports on small and large accounts, with a target that a typical daily text-only update is available within minutes.

## 8. Monitorings and Watchings for Changes

- Check X, Grok, and xAI help pages and release notes weekly, starting the week of January 4, 2027, and after any new report from Richard.
- Record each export Richard receives, using only counts and dates in public notes.
- If implemented, monitor export duration, failures, duplicate records, and mismatches against periodic full exports.
- Mark resolved only after the acceptance tests pass. Refresh https://richardcollins.org/improvement-node/ whenever the registry changes.

### 8.1 Monitoring log

- December 30, 2026, 5:09 AM CT: Richard requested this feature. Issue opened.

## 9. Provenance

- User request: Richard Collins's message, December 30, 2026, 5:09 AM CT.
- Aggregate data: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grok-history-recovery/aggregate-counts-2026-12-30.txt
- No private conversation content or account details are included.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
