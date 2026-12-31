# ChatGPT archive viewer, December 31, 2026

Version 0.1.1. Download: https://richardcollins.org/cv/

Reads a folder saved by ChatGPT Conversation Archiver 0.1.0, or one saved ChatGPT conversation JSON file. Only `chatgpt-viewer-2026-12-31.py` is needed. MIT license: https://richardcollins.org/cv/LICENSE

## Use

Run each command separately:

```
cd ~/Downloads
```

```
wget -O chatgpt-viewer-2026-12-31.py https://richardcollins.org/cv.py
```

```
python3 chatgpt-viewer-2026-12-31.py ~/Downloads/ChatGPT-archive-2026-12-31
```

Replace the archive folder with the folder the archiver saved, or with the path to one saved conversation JSON file.

The program prints only the name of a dated report. That report is inside a new `ChatGPT-viewer-<date-time>` folder next to the archive or conversation file. The same folder contains an `open-viewer-<date-time>.html` file. Open that HTML file in your browser. Keep the program running while reading, and stop it with Ctrl+C.

## Methods

- Python standard library, with SQLite as the reading index. No internet connection or extra packages are needed.
- The existing archive checker's attachment rules are reused.
- Each conversation page shows at most 15 message parts, each at most 5,000 characters. The conversation list and search results show 30 items per page.
- Views: messages between the user and ChatGPT; all messages on a branch, including tools, reasoning and hidden messages; every saved record, including other branches.
- Full-text substring search, local attachments, missing-file notices, and complete original records with metadata.
- The server listens only on this computer, requires a random address, checks the Host header, and does not execute content from conversations.
- Original files are read only. Nothing is uploaded.
- On each start, the viewer checks the saved conversations, manifests, archive index, and attachment names. If these are unchanged, it reuses the previous reading index and writes a new small report. The report names the index being used.
- If the archive changed, the viewer builds a new index and leaves older indexes in place. Add `--rebuild` to force a new index.
- Older viewer folders can be removed after stopping all viewers. If the folder containing a reused index is removed, the next start rebuilds the index if needed. Viewer indexes contain copies of private conversations and should not be shared.

## Tests

All 24 existing checks passed on December 31, 2026. Tests used two saved copies of one ESP32 conversation (622 and 884 nodes), plus clearly marked synthetic example data for attachments and long messages.

16 additional checks passed for reusing the index and rebuilding it after changes, using a deleted index, opening a single conversation file, and handling a missing source.

A separate test used 1,000 synthetic example conversations with 10 messages each. Its index occupied about 26 MB for about 12 MB of conversation files. Building the index and checking reuse took a few seconds on the testing computer: 2.15 seconds to build and 0.26 seconds to reuse. Real conversations can be much larger.

## Limits

- Not yet run on an archive produced by a live run of the Chrome extension.
- Message text is displayed as saved. Markdown formatting is not rendered, and interactive widgets are not reproduced.
- Opening a single JSON file shows its messages, but attachments are available only when they were saved in an archive folder.
- When the archive changes, the whole index is rebuilt. Previous indexes remain until removed manually.
- Supports ChatGPT only. Grok, Gemini and Grok Bot remain later work.
- Established viewers considered in the earlier survey include Lyra Exporter (https://github.com/camillanapoles/lyra-exporter). This prototype reads the specific folder layout of ChatGPT Conversation Archiver.
