# Grok history recovery (December 30, 2026)

Study notes for [Grok Bot Article #15, Recovering a Grok Conversation History](https://richardcollins.org/articles/grok-history-tools/).

On December 30, 2026, Richard Collins asked for the names, dates, and contents of all his Grok conversations on X, so that he can list, download, query, and classify them by why he asked Grok. This folder holds the method, the purpose codebook, and aggregate counts. The conversations and saved texts themselves are private and are not published here.

Related issues: [I070](https://richardcollins.org/improvement-node/) (Grok conversations cannot be listed, downloaded, queried or processed), [I068](https://richardcollins.org/improvement-node/) (slow and stale X archive), [I020](https://richardcollins.org/improvement-node/) (stuck xAI export), [I069](https://richardcollins.org/improvement-node/) and [I046](https://richardcollins.org/improvement-node/) (chat attachments and truncated links).

## Files

- [aggregate-counts-2026-12-30.txt](./aggregate-counts-2026-12-30.txt) — counts only, each marked as program measurement, keyword match, or judgment.
- [purpose-codebook.txt](./purpose-codebook.txt) — purpose categories, with outcome, value to readers, and topic kept separate.
- Tools: [../../tools/grok-history/](../../tools/grok-history/).

## Method

1. **Archive contents.** The Grok conversation file of the X archive dated September 15, 2026 was read with Python. Messages were grouped by chatId and sorted by time. A conversation was counted as opened by a post link when its first message, written by Richard, is only a link to an X post.
2. **Explained post.** In 1,935 conversations that opening link is the post being explained, and it names the poster. postIds is mostly on messages written by Grok (1,842 of 1,863 messages with postIds) and mostly lists posts Grok cited: only 244 of the 1,935 opening posts also appear in Grok's postIds for that conversation.
3. **Saved texts.** Richard keeps texts from Grok conversations, with the share link, in local text files. 1,319 such files were matched to conversations by shared runs of words. A saved file shows the text was kept; it does not prove a reply was posted.
4. **Kept and not kept.** For conversations started from October 16, 2025 to August 18, 2026, conversations with and without a saved file were compared on length and on a keyword test for self-introduction.
5. **Titles.** Titles from a grok.com history page saved on December 17, 2026 were matched to archive conversations by date and words, because the id numbers differ. 1,109 conversations received a title. The match is approximate.
6. **Purpose sample.** 120 conversations were read and labeled by Grok Bot, in five strata: 40 with a saved file, 25 without a saved file that continued after a post, 20 without a saved file that stopped after one exchange, 15 without a saved file that began with his own prompt, and 20 from before 2025. Labels are judgments. Strata are small.
7. **Keyword rules.** Transparent keyword rules for purpose were tested on saved text files. On 72 held-out files they agreed with hand labels 37.5% of the time; always guessing the most common label gives 33.3%.

## gc.py version 1.2

Tested on the real Grok conversation file in a private scratch copy, and on synthetic posts for reply matching.

1. The bare post link that opens a conversation is recorded as the explained post, with the poster handle from the link. Found 1,935.
2. postIds on Grok messages are labeled as cited posts in post-references.tsv.
3. A reply that answers the opening post is strong evidence. A reply that answers a post Grok cited is only possible evidence.
4. Files added to the library folder are kept when the library is rebuilt, and listed in kept-from-previous-build.txt.
5. GC_TZ adds times in another time zone (Python 3.9 or newer). UTC and America/Chicago are always shown.

Not tested: matching replies on Richard's real posts, because the posts files of the archive were not part of this test. Library output is about 436 MB for this archive.

## Open problem

There is still no regular way to download new Grok conversations. Official routes are the X archive and the xAI account export. A browser saver that reads conversations as grok.com displays them to the signed-in owner is a hope, not built. Collecting one's own public replies that contain Grok share links works, but misses conversations that were not posted and does not give full texts. Copying login cookies or using undocumented internal interfaces is not recommended.

## Privacy

Only aggregate counts, methods, and category definitions are published. No conversation text, saved-file names, private share links, per-conversation rows, handles from private chats, or local paths.

License: text and data CC BY 4.0; code MIT.
