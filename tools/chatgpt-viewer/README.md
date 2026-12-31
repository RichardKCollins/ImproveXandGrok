# ChatGPT (OpenAI) archive viewer, December 31, 2026

ChatGPT (OpenAI) conversations saved on this computer. Version 0.1.3.

Download: https://richardcollins.org/cv.py
Download page: https://richardcollins.org/cv/

Reads a folder saved by ChatGPT Conversation Archiver 0.1.0, or one saved ChatGPT (OpenAI) conversation JSON file. Only `chatgpt-viewer-2026-12-31.py` is needed. MIT license: https://richardcollins.org/cv/LICENSE

## Use

Paste these lines together as one action:

```
cd ~/Downloads &&
wget -O chatgpt-viewer-2026-12-31.py https://richardcollins.org/cv.py &&
python3 chatgpt-viewer-2026-12-31.py ~/Downloads/ChatGPT-archive-2026-12-31
```

Replace the archive folder with the folder the archiver saved, or with the path to one saved conversation JSON file.

The viewer opens your browser automatically. The terminal prints the name of a dated report and one line saying to keep the terminal open. The report is inside a new `ChatGPT-viewer-<date-time>` folder next to the archive or conversation file. The same folder contains an `open-viewer-<date-time>.html` file, in case you need to open the viewer again. Keep the program running while reading, and stop it with Ctrl+C.

## Terms

A turn is what one participant wrote, created, did, or returned. A conversation is a set of turns together with its screenshots, images, files, and other objects.

Each turn is labeled, for example: "Person wrote", "ChatGPT replied", "ChatGPT used tool web.run", "Tool web.run returned", "ChatGPT thinking notes", or "ChatGPT reasoning summary".

## Person's name

Use **Person's name setting** on any viewer page to save the name to display. The setting stays on this computer in a dated file in the viewer folder and is used when you open the same archive again. You can also add `--person-name "NAME"` before the archive path in the Python command.

Without a setting, the viewer uses an account or person's name if the saved JSON contains one, such as `owner.name` or the name on the person's turn. Otherwise it uses **Person**. Clear the setting to return to that default.

## Views and counts

- The default view shows the complete saved sequence: the person's turns, ChatGPT replies, tool calls and their saved arguments, search queries, tool and search results, thinking notes, reasoning summaries, citations, and files. Hidden turns are shown and labeled "hidden by ChatGPT". Stopped turns are marked, and other branches appear where they separate from the current branch.
- The optional compact view, named after the person and ChatGPT, for example **Person and ChatGPT only (compact)**, shows only the person's turns and ChatGPT's direct replies on one branch.
- Other options show one selected branch in full, or every saved record including empty nodes.
- Each turn shows its model id when the saved data records one.
- Attachments and file references show their name, id, size, and MIME type. Values missing from the saved data are marked as not recorded or identified as coming from the local copy.
- The conversation list, each conversation, and the dated report count the person's turns, ChatGPT replies, tool calls, tool results, thinking notes, reasoning summaries, and distinct files from each side, including all branches.

## Methods

- Python standard library, with SQLite as the reading index. No internet connection or extra packages are needed.
- The existing archive checker's attachment rules are reused, and the viewer also lists additional file references found in saved turn metadata.
- Each conversation page shows at most 15 turn parts, each at most 5,000 characters. The conversation list and search results show 30 items per page.
- Full-text substring search, local attachments, missing-file notices, conversation settings, and complete original records with metadata.
- The server listens only on this computer, requires a random address, checks the Host header, and does not execute content from conversations.
- Original files are read only. Nothing is uploaded.
- On each start, the viewer checks the saved conversations, manifests, archive index, and attachment names. If these are unchanged, it reuses the previous reading index and writes a new small report. The report names the index being used.
- If the archive or the viewer changed, the viewer builds a new index and leaves older indexes in place. Add `--rebuild` to force a new index.
- Older viewer folders can be removed after stopping all viewers. If the folder containing a reused index is removed, the next start rebuilds the index if needed. Removing the folder that holds the person's name setting also removes that saved setting. Viewer indexes contain copies of private conversations and should not be shared.

## Tests

Viewer 0.1.3 was tested on December 31, 2026, with two saved copies of one ESP32 conversation with ChatGPT (OpenAI) (622 and 884 nodes), plus clearly marked synthetic example data for attachments, account names, tool arguments, and long turns. All 103 checks passed: 25 checks of saved records, paging, search, attachments and security; 16 checks of index reuse and rebuilding; and 62 checks of the new labels, complete default view, person-name setting and automatic opening in a browser stand-in.

## Limits

- Not yet run on an archive produced by a live run of the Chrome extension.
- The viewer can show only what the saved file contains. If ChatGPT redacted or did not save a tool argument or result, the viewer says so.
- Turn text is displayed as saved. Markdown formatting is not rendered, and interactive widgets are not reproduced. Duplicate rendering data and technical bookkeeping fields are named on the turn when present and remain available through **Complete original record**.
- Opening a single JSON file shows its turns and file references, but the attached files themselves are available only when they were saved in an archive folder.
- When the archive changes, the whole index is rebuilt. Previous indexes remain until removed manually.
- Supports ChatGPT (OpenAI) only. Grok, Gemini and Grok Bot remain later work.
- Established viewers considered in the earlier survey include Lyra Exporter (https://github.com/camillanapoles/lyra-exporter). This prototype reads the specific folder layout of ChatGPT Conversation Archiver.
