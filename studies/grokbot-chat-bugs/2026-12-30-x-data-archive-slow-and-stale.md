# X Data Archive Issue Report, Issue I068: "Download an Archive of Your Data" Takes More Than a Week, So Every Copy Is Out of Date, and Prolific Users Bear the Most Cost

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Wednesday, December 30, 2026, early morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I068, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: product issue and improvement request (data export delay, staleness, and completeness).
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Wednesday, December 30, 2026, 2:52 AM CT, when Richard Collins raised the problem.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: X account settings, "Download an archive of your data" (https://x.com/settings/download_your_data).
- Status: open. Severity: medium. Interim workaround: use one archive as a base and append newer public posts afterward (section 6.2).
- Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Follow-up, December 30, 2026, 2:54 AM CT: Richard asked whether Grok Bot can request and monitor his data download on a regular schedule (section 2.8).
- Related earlier issues: I015 (public Grok share links return HTTP 403 to fetchers), I018 (no one-click full export of Grok Bot), I020 (Richard's accounts.x.ai data export requested Dec 17, 2026 was still undelivered as of Dec 22, 2026), and I039 (support replies that are automated only). Related feedback: feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md.

## 1. Summary

X lets a user download an archive of the user's own data. Richard Collins says that archive takes more than a week to arrive, so every copy is already out of date by a week or more by the time he can use it. He asked whether prolific users, who produce the most posts and conversations and who are often the people trying to help X, are penalized by this.

X's own help page says only: "It may take a few days for us to prepare the download of your X archive." Richard's experience, reported twice (December 17 and December 30, 2026), is longer than a few days.

The penalty is recorded here as an effect, not as intent. A fixed wait costs a prolific user more than a light user, because more new material piles up during the wait and because the delivered files are harder to use when there are thousands of items. Nothing found here shows whether X intends that difference.

## 2. Investigations

### 2.1 Richard Collins's report, December 30, 2026

On December 30, 2026, at 2:52 AM CT, Richard wrote (exact wording):

> I have requested my data from X, but it takes more than a week. So it is always out of date by a week any time I request it. Prolific people trying to help X are penalized ?

The context: shortly before, Richard had proposed copying summaries and links of his YouTube videos, ResearchGate papers, Hackaday.io projects, his X posts, and his conversations with Grok on X to richardcollins.org. Grok Bot had suggested that X's own data download was the best source for his 5,293 X posts and his Grok conversations, and had said it "can take a few days". Richard then replied with the words above.

It is ambiguous whether "I have requested my data from X" describes a fresh request made on or about December 30, 2026, or his past experience with earlier requests. It is recorded here as stated, without deciding which reading is correct. If it is a fresh request, the request time and the delivery time should be recorded when the archive arrives (section 8).

### 2.2 Earlier report, December 17, 2026

On December 17, 2026, at 8:04 AM CT, Richard wrote (exact wording, from conversations/04-2026-12-16-to-2026-12-17-history-ui-inventory-feedback.md, around line 541):

> The last time I asked for "X Download Your Data" it took a week or more. And it was INCOMPLETE. Fairly certain it did not have any conversations, none of my articles, and a terrible format when there are thousands of posts, hundreds of articles, and thousands of conversations.
>
> We still have not completed a list of my conversations in X Grok or with GrokBot.
>
> Do not screw up. That is my work every day for several years.

Two separate complaints are in that message: the delay (a week or more) and the completeness and format (no conversations, no articles, and a poor format for large volumes). The date of that earlier request was not recorded.

### 2.3 Grok Bot did not recall the December 17 report

On December 30, 2026, Grok Bot again suggested the X data download as the best source and said it "can take a few days", without recalling that Richard had already reported on December 17 that it took a week or more and was incomplete. That is a gap in Grok Bot's own use of its records. The December 17 statement was in the archived conversation log and could have been found by searching it. Future suggestions about exports should check the issue registry and earlier conversation logs first.

### 2.4 Scale of Richard's account

- X profile @RichardKCollin2 showed 5,293 posts on December 30, 2026. The account was created May 7, 2021.
- inventory/x-grok-history-2026-12-17-partial.csv lists 1,860 X Grok conversations from September 27, 2025 to December 16, 2026. The file itself says it is partial: Richard notes about three years of conversations exist, and conversations before September 27, 2025 are not in it.
- Richard said on December 17, 2026 that he has "hundreds of articles". The exact article count was not measured for this report.

Computed averages (arithmetic from the counts above, not measured rates):

1. Posts: May 7, 2021 to December 30, 2026 is 2,063 days, or about 294.7 weeks. 5,293 posts divided by 294.7 weeks is about 18.0 posts per week, averaged over the life of the account. Deleted posts are not counted, and the rate in recent periods may differ.
2. X Grok conversations: September 27, 2025 to December 16, 2026 is 445 days, or about 63.6 weeks. 1,860 conversations divided by 63.6 weeks is about 29.3 conversations per week, averaged over that partial span.
3. During a wait of more than 7 days, these averages imply on the order of 18 or more new posts and 29 or more new X Grok conversations. These are computed estimates of what accumulates, not counts of what was missing from any delivered archive.

### 2.5 X's official stated wait time

- X help page "How to download your X archive", https://help.x.com/en/managing-your-account/how-to-download-your-x-archive. The live page returned HTTP 403 to automated fetches from Grok Bot's computer on December 30, 2026, so it was read from Wayback Machine copies captured November 21, 2026 and December 19, 2026: https://web.archive.org/web/2026/https://help.x.com/en/managing-your-account/how-to-download-your-x-archive
- The page says: "It may take a few days for us to prepare the download of your X archive." It also says the download includes a machine-readable archive in HTML and JSON files.
- The related help page "Accessing your X data", https://help.x.com/en/managing-your-account/accessing-your-x-data (Wayback copy captured December 6, 2026), says the user receives an email and an in-app notification when the archive is ready. It gives no time.
- Neither page gives a maximum time, a job identifier, progress information, or a statement of the date up to which the archive is current.
- A third-party guide, Howply, "Download Your Data From 11 Social Apps" (published and checked October 7, 2026), https://howply.com/blog/download-your-data-social-apps-how-long-it-takes/, quotes the same X sentence, "It may take a few days for us to prepare the download".

### 2.6 Are grok-chat-item.js and article.js real archive files?

- A public copy of the README that ships inside X archives, seramo/twitter-archive-docs on GitHub (https://github.com/seramo/twitter-archive-docs, created November 26, 2025), begins "This archive was generated at the request of the following user" and documents the files in the data folder.
- It lists grok-chat-item.js with fields accountId, createdAt, chatId, message, sender, postIds, grokMode, and attachments, plus a grok_chat_media folder of images and PDFs shared in Grok conversations.
- It lists article-metadata.js (author, creation, update, visibility, tweet ID, first publication, draft or published state) and article.js (article ID, title, content split by sections, cover media, media).
- Third-party guides, such as MarkdownMe, "How to Download Your X (Twitter) Archive and What's Inside" (checked September 2026), https://markdownme.com/tools/x-archive-to-markdown/download-your-x-archive, also list articles (article.js) and Grok chats (grok-chat-item.js) among the archive contents.
- Conclusion: the claims that the X archive contains Grok chats in grok-chat-item.js and articles in article.js are supported by the archive's own README documentation and by third-party guides. Whether Richard's own archive contains these files, and whether they are complete, is unverified. His December 17 statement that his last archive had no conversations and none of his articles may reflect an older archive format, an incomplete archive, or files he did not find. The date of that earlier archive is unknown. See section 2.10 for a later file listing of his September 15, 2026 archive.

### 2.8 Can Grok Bot request and monitor the download on a schedule?

On December 30, 2026, at 2:54 AM CT, Richard asked whether Grok Bot can request and monitor his data download on a regular schedule.

Checked:

1. The X tools connected to Grok Bot have no function to request, check the status of, or fetch an account data archive or a Grok conversation history.
2. Grok Bot does not sign in to x.com in a browser, so it cannot use the settings page "Download an archive of your data" on Richard's behalf.
3. The unofficial tools found for this purpose rely on copied session cookies or on X's internal APIs. They were not used, because copying session credentials and calling internal interfaces is not an acceptable way to act on a user's account.

So today there is no sanctioned way for an assistant to request, monitor, or collect the archive on a schedule. The request, the waiting, and the download all fall on the user.

Related public request: on December 29, 2026, at 7:36 AM CT, @MinWatchOrg posted a feature request, "Clean conversation export for research workflows", saying that "the current Account Data export is too heavy and hard to search" and asking for a simple in-chat "Export conversation" option to PDF, Markdown, or Google Docs that keeps text and tables intact. https://x.com/MinWatchOrg/status/2137905587652333903

### 2.9 Not verified

- Whether "I have requested my data from X" on December 30, 2026 is a fresh request or a statement of past experience.
- The exact request and delivery times of any of Richard's archive requests. None were recorded with times.
- Whether the archive's contents are cut off at the time of the request or at the time the archive is generated. The README sentence "at the time the archive was generated" suggests generation time, but this is not confirmed.
- Why the archive is slow for Richard: account size, media volume, queue load, or something else.
- Whether any penalty on prolific users is intended. This report treats the penalty as an effect only.
- Whether Richard's delivered archives actually lacked grok-chat-item.js and article.js. For the September 15, 2026 archive, grok-chat-item.js is present and article.js is absent; measured contents are in section 2.12.
- How many other users experience waits longer than a few days.
- How long a ready archive remains downloadable.

### 2.10 Follow-up: file listing of Richard's X archive dated September 15, 2026

At 3:06 AM CT on December 30, 2026, Richard made a file listing of his X archive dated September 15, 2026. The archive is 300.7 MiB zipped and 389,704,004 bytes unzipped. Selected entries, with unzipped sizes in bytes:

- data/grok-chat-item.js: 69,046,393
- data/grok_chat_media: 46,290,340
- data/tweets.js: 7,458,495
- data/note-tweet.js: 5,577,932
- data/tweets_media: 229,504,538
- data/article-metadata.js: 186,182
- data/article.js: **absent**, although the archive README documents it as holding article titles and content.

The absence of article.js is consistent with part of Richard's December 17 report that his download had none of his articles. A Grok chat file is present in this September 15 archive; it is not known whether this is the same archive he described on December 17, when he said he was fairly certain there were no conversations. The contents had not yet been inspected at the time of this listing; see section 2.12 for later measurements. It is unknown whether article text exists elsewhere in the archive. Why article.js is missing is unknown.

At 3:10 AM CT on December 30, 2026, Richard wrote (exact wording):

> The download had NO OPTIONS so I cannot just say "download my articles keeping the images in a separate folder" or "download a list of all mh chats and dates and topics".

The 300.7 MiB zip exceeds the 25 MB chat upload limit, so he cannot upload the whole archive to a chat. Even the unzipped grok-chat-item.js alone is larger than that limit. Only selected entries relevant to this issue are published here.

### 2.11 Follow-up: long archive folder name and request for a root-level index

At 3:17 AM CT on December 30, 2026, Richard wrote (exact wording):

> That huge long name of the zip folder makes the created unzipped folder name grossly unwieldy. That hex code can be a file in the root of the downloaded archive, where an index would make large active people on X's archives more accessible.

Observed in his file manager: the extracted folder name is twitter-2026-09-15- followed by a long hex string of about 64 characters. Neither that identifier nor his local path is published here.

The archive contains data/manifest.js and data/README.txt, but both are inside data/. Their contents were not inspected for this follow-up. Why X includes the hex string in the archive name is unverified. This is related to I058, where downloaded image attachments also received long hexadecimal names.

### 2.12 Follow-up: measured contents of the X archive dated September 15, 2026

On December 30, 2026, Richard ran a local checking script (https://richardcollins.org/tools/xcheck/check-x-archive.py) on the same archive. Only dates and counts are recorded here, not the content of his posts or conversations.

- **End of coverage:** the latest post is from August 18, 2026, 08:50:58 UTC (3:50:58 AM CT), and the latest Grok message is from August 18, 2026, 08:51:29 UTC (3:51:29 AM CT). That is 28 days before the September 15, 2026 date in the archive's name. X search shows that Richard posted actively during those weeks, for example https://x.com/RichardKCollin2/status/2099540357293687167 on September 14, 2026. His December 17 partial grok.com history lists 204 conversations in August 2026, compared with 85 in the archive. The request date for this archive is unknown. One possible explanation is that the archive stops at the request time; this is unverified.
- **Articles:** article-metadata.js has 304 records, created from April 30, 2024 to August 17, 2026. Of these, 283 have firstPublishedAtMs and 282 have tweetId. Its fields contain only identifiers, times, state, and visibility, with no titles or text. article.js, which the archive README documents as holding article titles and content, is absent.
- **Posts:** tweets.js has 4,413 records from January 6, 2023 to August 18, 2026, including 3,307 replies and 93 edits. The longest text in that file is 390 characters, and 2,552 records end in an ellipsis. note-tweet.js has 2,596 full texts, the longest 24,973 characters, but has no field linking each full text to its post ID.
- **Grok chats:** grok-chat-item.js has 20,328 messages in 2,537 conversations, from December 16, 2023 to August 18, 2026. It has no conversation titles or topics. 1,863 messages reference posts.
- **Comparison for October 2025 through July 2026:** the archive and the December 17 partial list both total 1,239 conversations. Matching totals do not by themselves prove that the two lists contain exactly the same conversations.

## 3. Plannings

1. Keep this issue open. Record the request time and delivery time of Richard's current or next X archive request, in CT, when he shares them.
2. When the archive arrives, list every file in it and count posts, articles, and Grok conversations, then compare those counts with the profile post count, the article count, and the partial conversation inventory.
3. Build the interim copy described in section 6.2 from whatever base is available, and label its coverage dates.
4. Propose the platform corrections in section 6.1 for Richard's review. Send nothing to X without his approval of the exact text.
5. Re-check as described in section 8.
6. Until an official, user-authorized export interface exists, keep archive requests and downloads with Richard, and record request and delivery times when he shares them.

## 4. Costings

### 4.1 Measured counts

- 2 reports by Richard of a wait of a week or more: December 17, 2026, 8:04 AM CT, and December 30, 2026, 2:52 AM CT.
- 5,293 posts on the profile on December 30, 2026; 1,860 conversations in the partial inventory.
- Computed averages: about 18.0 posts per week and about 29.3 X Grok conversations per week (section 2.4).
- The measured effort for writing and publishing this report is recorded separately in studies/effort-and-cost/task-effort-and-cost-log.tsv.
- Richard's own waiting time, the archive size in bytes, and the time needed to process it: unmeasured.

### 4.2 Estimated effort (estimates only, not measured)

- User time to request an archive: a few minutes, plus checking email and notifications over the following days.
- User time lost to staleness: depends on how the copy is used; for a weekly-changing body of work, a week-old copy needs a catch-up pass.
- Platform work for an incremental export since a date, and for per-type text-only exports: not estimated reliably without knowledge of X's systems.
- Interim workaround on Grok Bot's side: ordinary programs can append new public posts to a base archive in seconds to minutes of computer time, once the base archive exists.

## 5. Analyses

### 5.1 Why the delay matters

- Staleness: if the archive is prepared over a week, and if its contents stop at the request time, the delivered copy is at least a week old on arrival. If contents run to generation time, the copy is current when generated but still ages while the user waits to be told it is ready and then processes it. Which cutoff applies is unverified.
- Repeated requests do not remove the lag: each new request starts a new wait, so a user who wants a current copy is always behind.
- Completeness: a late archive that also lacks conversations or articles cannot serve as the base record Richard wants for his posts, articles, and Grok conversations.

### 5.2 Why prolific users bear more cost (effect, not intent)

- More accumulation: a user averaging about 18 posts and about 29 X Grok conversations a week adds more new material during a week-long wait than a user who posts rarely.
- More processing: thousands of posts, hundreds of articles, and thousands of conversations are harder to read and check in a bundle of JSON files and an HTML viewer than a small archive is.
- More dependence: people who document, research, or help improve a platform, as Richard does, need complete and current copies of their own work more often.
- These are effects of a slow, all-or-nothing export on heavy users. Whether X intends any of them is unknown and is not claimed here.

### 5.3 Impact on records and AI work

- Plans to copy Richard's X posts and Grok conversations to richardcollins.org depend on a complete source. A week-old, possibly incomplete archive forces extra collection from public pages, which is slower and can miss deleted or private items.
- Assistants that suggest the export without checking earlier reports can send the user back into the same wait.

## 6. Corrections

### 6.1 Proposed platform corrections

1. Immediate, incremental export since a date: let the user download everything new or changed since a chosen date, or since the last export, without waiting for a full rebuild.
2. Per-type, text-only export: let the user request only posts, only articles, or only Grok conversations, without media, so text records arrive quickly.
3. Job ID and progress: give each request an identifier, show its status and expected time, and report delays.
4. Documented open format: publish the file list and field definitions, and offer a simple delimited text format with a self-describing header alongside JSON, as Richard requested on December 17, 2026.
5. Completeness counts: include a manifest with the count of each item type and the start and end dates covered, so the user can check completeness against profile counts.
6. State the cutoff: say whether the archive is current to the request time or the generation time.
7. An official, user-authorized way for an assistant to request, check the status of, and fetch scheduled or incremental exports, with access the user grants and can revoke, limited to the data types the user chooses, and without copied session cookies or internal APIs. This answers Richard's 2:54 AM CT question of December 30, 2026.
8. A simple in-chat export of a single conversation that keeps text and tables intact, as @MinWatchOrg requested on December 29, 2026.
9. Selectable export by type: let the user choose posts, articles, Grok conversations, or other types before downloading (Richard's 3:10 AM CT report, December 30, 2026).
10. Media separate or excluded: let the user download text and receive images and other media as a separate download or in a separate folder, or leave media out. Offer files small enough to share, including under the 25 MB chat upload limit.
11. Chat index: offer a downloadable list of all chats with date, title, and topic.
12. Completeness manifest: list every documented file and flag missing parts, such as article.js, with the reason or a warning that the export is incomplete.
13. Short archive and folder name: use a name such as x-archive-2026-09-15, and store the archive identifier in a file at the root of the downloaded archive.
14. Root-level index: place an index at the archive root listing each file's size, record count, date range, and purpose, together with a chat index of each conversation's date, title, and topic. This combines with and extends the completeness manifest above, and would make large archives easier to navigate.
15. Link each long post in note-tweet.js to its post ID, include full article titles and text for every article, and include chat titles and topics (section 2.12). Deliver an archive current to a clearly stated time, or offer a final incremental download.

### 6.2 Interim workaround

1. Use one archive as a base, even if it is old or incomplete, and record its coverage dates.
2. Append newer public posts afterward from public sources, such as the profile timeline or public post reads, keeping each item's ID, date, and source.
3. Keep articles and Grok conversations as separate lists, and mark which items came from the archive and which were added later.
4. When a newer archive arrives, compare it with the appended copy and fill gaps in both directions.
5. Keep private messages out of any public copy.

## 7. Testings

1. Record the request time of an archive request and the time the ready notification arrives, both in CT, and compute the wait.
2. After download, list all files and check for tweets.js, note-tweet.js, article.js, article-metadata.js, and grok-chat-item.js.
3. Count posts, articles, and Grok conversations in the archive and compare with the profile post count, the article count, and the conversation inventory.
4. Find the newest dated item of each type and compare it with the request time and the generation time stated in the archive, to learn the cutoff.
5. After any platform change, repeat the timing and completeness checks, and check that incremental and per-type exports, if added, contain the same items as the full archive for the same period.

6. After a fix, request an articles-only export and confirm that both article metadata and article content are present. Request exports with media separate and with media excluded, download a chat index, and simulate a missing article.js to confirm that the manifest flags it.

7. Download and unzip a test archive. Confirm that both the zip and the extracted folder use a short dated name, that the identifier is stored in a root-level file, and that the root index and chat index match the extracted files.

8. After a fix, download an archive for a test account with recent posts, long posts, articles, and Grok conversations. Confirm that the stated cutoff matches the data, that articles have titles and text, that each long post links to its post ID, and that each chat has a title and topic.

## 8. Monitorings and Watchings for Changes

- When Richard reports that the archive arrived, record the delivery time in CT, the wait, the file list, and the counts.
- Watch X help pages and announcements for changes to archive timing, format, or contents.
- Before suggesting the X data download again, check this issue and Richard's December 17, 2026 report.
- Mark this issue fixed only when a current, complete copy of posts, articles, and Grok conversations can be obtained without a wait of many days. Reopen it if long waits return.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

### 8.1 Monitoring log

- December 17, 2026, 8:04 AM CT: Richard reported that his last X data download took a week or more and was incomplete.
- December 30, 2026, 2:52 AM CT: Richard reported that the X data download takes more than a week and is always out of date by a week, and asked whether prolific users are penalized. Issue opened.
- December 30, 2026, 2:54 AM CT: Richard asked whether Grok Bot can request and monitor his data download on a regular schedule. Checked: no connected X tool can request, check, or fetch the archive or Grok history, and Grok Bot does not sign in to x.com in a browser (section 2.8).

- December 30, 2026, 3:06 AM CT: Richard listed the files in his archive dated September 15, 2026; grok-chat-item.js was present and article.js absent. At 3:10 AM CT he reported that the download had no options (section 2.10).

- December 30, 2026, 3:17 AM CT: Richard reported that the long archive name makes the extracted folder unwieldy and proposed storing the hex identifier and an index at the archive root (section 2.11).

- December 30, 2026, morning CT: measured contents of the September 15, 2026 archive were added (section 2.12). Records end August 18, 2026.

## 9. Provenance, Sources and Privacy

- User reports: Richard Collins's messages to Grok Bot, December 30, 2026, 2:52 AM CT and 2:54 AM CT, and December 17, 2026, 8:04 AM CT.
- Public request by @MinWatchOrg, December 29, 2026: https://x.com/MinWatchOrg/status/2137905587652333903
- Conversation record: conversations/04-2026-12-16-to-2026-12-17-history-ui-inventory-feedback.md, around line 541.
- Inventory: inventory/x-grok-history-2026-12-17-partial.csv.
- Feedback: feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md.
- X help pages, read through Wayback Machine copies because the live pages returned HTTP 403 to automated fetches:
  - https://help.x.com/en/managing-your-account/how-to-download-your-x-archive
  - https://help.x.com/en/managing-your-account/accessing-your-x-data
- Archive README copy: https://github.com/seramo/twitter-archive-docs
- Third-party guides: https://howply.com/blog/download-your-data-social-apps-how-long-it-takes/ and https://markdownme.com/tools/x-archive-to-markdown/download-your-x-archive
- No private messages, email notices, or account data were read or published for this report.
- Human readers can browse all issues at https://richardcollins.org/improvement-node/
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
