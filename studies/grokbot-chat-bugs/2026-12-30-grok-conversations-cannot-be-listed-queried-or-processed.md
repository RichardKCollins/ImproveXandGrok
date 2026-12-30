# Grok Conversations on X and grok.com Cannot Be Listed, Downloaded, Queried or Processed by the User, Issue I070

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Wednesday, December 30, 2026, morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I070, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: product issue and improvement request (access to a user's own Grok conversation history).
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Wednesday, December 30, 2026, 3:26 AM CT, when Richard Collins described the problem; added scope at 3:33 AM CT about his "Explain this post" workflow.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surfaces: Grok on X (conversation history), grok.com (conversation history), and the X account archive file data/grok-chat-item.js.
- Status: open. Severity: high. Interim workaround: a local, offline program that turns grok-chat-item.js into a private searchable library (section 6.2).
- Related issues: I019 (no official import of Grok chat memories into Grok Bot), I020 (Richard's accounts.x.ai data export requested Dec 17, 2026 was still undelivered as of Dec 22, 2026), I068 (the X data archive takes more than a week and is out of date on arrival), I014, I015 and I016 (Grok share links: Grok cannot open them, fetchers get HTTP 403, and links may not be deletable), I018 (no one-click full export of Grok Bot).
- Related feedback: feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md (Dec 17, 2026, 9:10 AM CT), which asked for an immediate incremental CSV/TSV export in the conversation history and an online sortable, queryable history grid.
- Nothing in this report has been sent to X or xAI. No private conversation text is quoted here.

## 1. Summary

Richard Collins has thousands of conversations with Grok on X, and they now also appear on grok.com. He cannot get a list of them with their names, dates and contents, cannot download them when he wants, cannot query them with code, and cannot process them with his own programs. The only copy he can work with is the Grok chat file inside the X account archive, which arrives more than a week late (I068), has no conversation titles, and is not offered in a form meant for listing or querying.

## 2. Investigations

### 2.1 Richard Collins's report

On December 30, 2026, at 3:26 AM CT, Richard wrote (exact wording):

> I am looking for the names, dates and contents of all my grok conversations on X and now they are showing at grok.com too. But so far I cannot list them, download them, query them with code, or process them with programs.

The context: he was checking his X archive dated September 15, 2026, and had just been told that the daily copy of his X Articles to richardcollins.org already exists. He was asking specifically about his Grok conversations.

### 2.2 Earlier request, December 17, 2026

On December 17, 2026, at 9:10 AM CT, Richard sent product feedback asking for:

1. A "Download to rich CSV / TSV" in the conversation history: an immediate, incremental export, not a week-delayed batch archive, with a self-describing open header.
2. Replacement of the cramped History pull-down with an online sortable, queryable grid, with full dates including the year, jump-to-end, and search or filter.
3. User categories or work-purpose filters, for example conversations starting from X posts.

The December 30 report shows that these requests were still unmet for him.

### 2.3 What the X archive gives

Measured on December 30, 2026, from Richard's own check of his archive dated September 15, 2026 (see I068, section 2.12):

- data/grok-chat-item.js holds 20,328 messages in 2,537 conversations, from December 16, 2023 to August 18, 2026, about 69 MB.
- It has no conversation titles or topics.
- 1,863 messages reference X posts through postIds.
- The archive README documents postIds as "Unique identifiers of the Posts in the Grok response." It does not describe a field for the post that a conversation was started from or explains.
- The archive has no field for Grok share links.
- chatId in the archive is a number. Conversations on grok.com are identified by UUIDs, so the archive and grok.com cannot be matched by id alone.
- note-tweet.js, which holds the full text of long posts, has no post id, so long posts must be matched to tweets.js by time and opening text.

### 2.4 Richard's "Explain this post" workflow (added 3:33 AM CT)

At 3:33 AM CT on December 30, 2026, Richard described his usual workflow: most of his Grok chats on X start from "Explain this post". He discusses the post with Grok (links to papers, who the poster is, why the post matters), saves the text together with the Grok "copy share link" in a local text file, and posts that as a reply. Some replies contain his own comment plus the share link; many are only "@handle" and the share link. Share links look like https://x.com/i/grok/share/ followed by 32 hexadecimal characters. In his December 17 grok.com history list, many titles begin "The @handle post announces the ...", which suggests that grok.com names such conversations from Grok's answer rather than from the words "Explain this post".

What the archive does not record for this workflow:

- which post a conversation explains, as a distinct field (postIds is documented as the posts in the Grok response);
- the text of that post;
- the share link that Richard created and posted;
- the title of the conversation.

So the link between a conversation, the post it explains, and the public reply that shares it has to be rebuilt afterwards from postIds, reply relationships, text overlap, handles and times, and such rebuilt links are inferences, not records.

### 2.5 A third-party archive search tool

The open-source archive search tool xf (https://github.com/automationkit/xf, copy dated February 15, 2026) reads grok-chat-item.js in src/parser.rs, function parse_grok_messages (around line 599). It reads sender with as_str(), but in Richard's archive sender is an object with name, originalName and value, so every sender would be read as "unknown". It reads grok_mode the same way, and it does not read postIds or attachments. This was checked by reading the source, not by running the tool on Richard's archive.

### 2.6 Not verified

- Whether grok.com or Grok on X offers any export, list download or API for conversation history to Richard's account today. Not tested in this write-up.
- Whether the grok.com copies of his X conversations carry the same titles and dates.
- Whether the December 17 accounts.x.ai export (I020) ever arrived.

## 3. Plannings

1. Give Richard a local way to list, search and query the Grok conversations already in his archive, without uploading them anywhere.
2. Ask, through channels Richard approves, for the December 17 requests: immediate incremental export and a sortable, queryable history.
3. Ask that exports include conversation titles, the post a conversation started from or explains, and share links.
4. When a newer archive arrives, rebuild the local library and compare counts.

## 4. Costings

### 4.1 Measured counts

- 20,328 messages, 2,537 conversations, about 56.9 million characters of message text in the September 15, 2026 archive.
- The local library program builds the full-size library in about 7 to 9 seconds on the test computer (synthetic data of the same size).

### 4.2 Estimated effort (estimates only, not measured)

- Platform work for an incremental export and a history grid is not estimated here.

## 5. Analyses

- Root cause hypothesis: conversation history is designed as a screen for reopening recent chats, not as a data set the user can list, export or query. Bulk export exists only as the slow account archive.
- Impact: a prolific user cannot review, cite, index or publish his own conversations without first rebuilding structure that the platform already has, such as titles and the post being discussed.
- Because titles are missing, any name shown for an archived conversation is derived, and should be labeled as derived.

## 6. Corrections

### 6.1 Proposed platform corrections

1. A list or grid of all Grok conversations with title, start and end dates, message count, the post the conversation started from, and share links, sortable and filterable.
2. Immediate, incremental export of that list and of conversation contents as CSV/TSV or JSON Lines.
3. An API or documented query access for the user's own history.
4. The same conversation ids, or a mapping, across X and grok.com.

### 6.2 Interim workaround

A single-file Python 3 program, https://richardcollins.org/gc.py (MIT license), runs inside the unzipped X archive folder on Richard's own computer. It uses no network and does not change archive files. It builds a folder grok-library-through-YYYY-MM-DD with a list of conversations, one readable file and page per conversation, lossless JSON Lines, a SQLite database with full-text search, a local index.html for browsing and searching, and tables of his posts that contain Grok share links, outside links and post references. It also writes a counts-only summary with no message text, handles, ids or links.

Commands, run in the archive folder:

- wget -N richardcollins.org/gc.py
- python3 gc.py
- python3 gc.py gravity waves

The terminal shows only the name of the folder or result file created.

## 7. Testings

- The program was tested with synthetic data in the archive's schema, including Unicode, HTML characters, empty messages, "Explain this post" openings, conversations starting with Grok, long posts in note-tweet.js, share links, and ambiguous matches. It was also tested at full size (20,328 messages) and with Python 3.8.
- Totals of messages, conversations, characters, post references and attachments are checked against the source and written in the library README.
- It has not yet been run on Richard's real archive.
- Platform fix test: Richard can list, sort, filter and export his Grok conversations with titles and dates, and the export is available immediately.

## 8. Monitorings and Watchings for Changes

- Watch for a history export, grid or API on X or grok.com.
- When the next X archive arrives, record its date, coverage end, and whether titles, explained posts or share links are included.
- Record whether the December 17 accounts.x.ai export (I020) arrives.

### 8.1 Monitoring log

- December 30, 2026, 3:26 AM CT: Richard reported that he cannot list, download, query or process his Grok conversations. Issue I070 opened.
- December 30, 2026, 3:33 AM CT: Richard described the "Explain this post" workflow and share links.

## 9. Provenance, Sources and Privacy

- Richard Collins's messages in Grok Bot chat on X, December 30, 2026, 3:26 AM and 3:33 AM CT.
- feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md.
- studies/grokbot-chat-bugs/2026-12-30-x-data-archive-slow-and-stale.md (I068), measured archive contents.
- Archive README description of grok-chat-item.js and postIds (https://github.com/seramo/twitter-archive-docs).
- xf source: https://github.com/automationkit/xf, src/parser.rs.
- No private conversation text, handles from private chats, or local file paths are included.

## 10. Follow-up, December 30, 2026, 3:38 AM CT

Richard added (exact wording):

> The file name I usually select from the conversation or make up. The words are my prompts to Grok about the post, and the link is to the conversation, which ought to keep track of the post and context but is hard to impossible.

So the words he saves with a share link are his own prompts to Grok about the post, and the share link points to the conversation. In his view the conversation itself ought to keep track of the post and its context, but getting back to that post and context from the link is hard to impossible. The local file name is chosen by him, from the conversation or made up.

Public example: his reply https://x.com/RichardKCollin2/status/2137812408018022628 replies to https://x.com/IntCyberDigest/status/2137462053095059498. The link preview X shows for the share link carries the title "ESP32-C3 Wi-Fi Timer for Precise Distance Measurement". This is consistent with share links carrying a title taken from the conversation, while the archive carries none.

Newer share links can look like https://x.com/i/grok/share/ followed by a prefix, an underscore and a UUID. The local program's share-link pattern accepts letters, digits, underscores and hyphens, so it covers this form.

Program change: before comparing the words of his reply with the text of a conversation, the program now removes leading @handles and links (including t.co links), unescapes HTML entities, normalizes whitespace and ignores case, on both sides. Tested with synthetic data.

## 11. Correction and follow-up, December 30, 2026, later morning

Section 2.4 said that the archive does not record which post a conversation explains. That is true of separate fields, but not of the message text. Measured with gc.py version 1.2 on the Grok conversation file of the September 15, 2026 archive:

- In 1,935 of the 2,537 conversations, the first message, written by Richard, is only a link to an X post. That is the post the conversation explains, and the link names the poster.
- In 1,731 of those 1,935, Richard wrote at least one later message.
- postIds appears on 1,863 messages: 1,842 written by Grok and 21 written by Richard. Only 244 of the 1,935 opening posts also appear among the posts Grok cited in that conversation.

So the explained post and its poster can be read directly for those 1,935 conversations. The text of that post, the share link, and the title are still not in the archive.

gc.py version 1.2 records the opening post link as the explained post, labels postIds on Grok messages as cited posts, treats cited posts only as possible evidence when matching replies that contain a Grok share link, keeps files added to the library folder when rebuilding, and accepts GC_TZ for another time zone. It was run on the real conversation file in a private scratch copy, and all verification checks passed. See studies/grok-history-recovery/ and Grok Bot Article #15, https://richardcollins.org/articles/grok-history-tools/.

The ongoing problem remains: there is no regular way to download new Grok conversations.
