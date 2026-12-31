# ChatGPT (OpenAI) conversation archiver

A small Chrome extension that backs up **all** of your own ChatGPT conversations, with their uploaded files, images and generated files, to your own computer. It can stop and continue later, and it writes down every failure.

- Download: [https://richardcollins.org/ca/](https://richardcollins.org/ca/)
- Project home: [https://richardcollins.org/ai-conversations/](https://richardcollins.org/ai-conversations/)
- Source: [tools/chatgpt-archiver](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/tools/chatgpt-archiver)
- Version 0.1.0, Dec 31, 2026. Wording updated Dec 31, 2026; saving behavior unchanged. License: MIT (see LICENSE).

## Why

On Dec 31, 2026, a Chrome "Save as, complete HTML" of a long ChatGPT conversation kept only the last 4 of 302 turns and none of the 9 screenshots. A share link gave the text but not the files. A command pasted in the DevTools console saved one complete conversation as JSON, using the same record ChatGPT itself loads:

    GET https://chatgpt.com/backend-api/conversation/<id>

This tool does that for every conversation in the account, and then downloads the files each conversation refers to.

## Terms

Each saved conversation is a set of turns: the person wrote or attached something, ChatGPT (OpenAI) replied or created something, or ChatGPT used a tool and the tool returned a result. The archiver keeps the original ChatGPT (OpenAI) JSON unchanged, including its original field names.

## What it saves

Everything goes into one folder in Downloads, named `ChatGPT-archive-<date>`:

| Path | What it is |
|---|---|
| `index/chatgpt-index-<date-time>.tsv` | Step 1 list of all conversations: id, title, created and updated times (UTC), archived flag, Project id, which list it came from |
| `index/chatgpt-index-failures-<date-time>.tsv` | Only if a list could not be read completely |
| `conversations/<created date>_<conversation id>.json` | The conversation exactly as ChatGPT returned it, unchanged, including branches, hidden turns, tool steps and thinking notes |
| `files/<conversation id>/<file id>_<original name>` | Each uploaded file, image, screenshot or generated file the conversation refers to |
| `manifest-<date-time>.tsv` | One line per saved or failed item in that run, with bytes and sha256 |
| `failures-<date-time>.tsv` | Every failure in that run, with the reason |
| `run-summary-<date-time>.txt` | Counts for that run |
| `state/archive-state.tsv` and `.json` | What has been saved, used to continue later |
| `check-report-<date-time>.txt` | Written by the checker below |

Files are found from the conversation record in four places: `metadata.attachments`, file references in `metadata.content_references` (files ChatGPT generated and linked), image pointers such as `sediment://file_...` or `file-service://file-...` (including browser screenshots), and `sandbox:/mnt/data/...` links that have no file id. In the test conversation from Dec 30-31, 2026, this found 49 files: 16 attachments, 29 generated files and 5 browser screenshots.

## Steps for Richard

1. Paste these lines together in a terminal to download and unzip the extension:

```
cd ~/Downloads &&
wget https://richardcollins.org/ca/chatgpt-archiver.zip &&
unzip chatgpt-archiver.zip
```

2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the folder `chatgpt-archiver/extension`.
5. Click the puzzle-piece icon in the toolbar and choose **ChatGPT (OpenAI) Conversation Archiver**. Its page opens in a tab.
6. In another tab, open https://chatgpt.com and make sure you are signed in.
7. On the archiver page, click **1. Make index**. It shows the counts and the index file name when done.
8. Click **2. Save conversations**. If Chrome asks for permission to read other https sites, allow it, so files stored outside chatgpt.com can be saved.
9. Leave the archiver tab open. You can use the computer for other things. To pause, click **Stop after the current request**. To continue, click **2. Save conversations** again. Conversations already saved and not changed since are skipped. Changed ones are saved again.

For thousands of conversations, expect this to take many hours. At the default pace it saves about one conversation every 5 to 7 seconds, plus time for its files. It is fine to stop and continue on another day.

## Checking the result

The checker is offline and uses only standard Python. It checks every sha256 in the manifests, counts conversations, turns, branches and referenced files, lists anything missing or failed, and writes a dated report in the archive folder. It prints only the report file name.

```
cd ~/Downloads/chatgpt-archiver/checker &&
python3 check-chatgpt-archive.py ~/Downloads/ChatGPT-archive-2026-12-31
```

Use the folder name the archiver showed.

## Console fallback for Step 1

Only if the extension cannot be loaded: open https://chatgpt.com while signed in, press F12, open the Console, paste the contents of `console/chatgpt-index-console-fallback.js`, and press Enter. It saves `chatgpt-index-<date-time>.tsv` to Downloads. On the archiver page, choose that file under Step 2. Chrome may ask you to type `allow pasting` first.

## How it decides what to do

- **Lists.** It reads the normal list (`/backend-api/conversations?offset=N&limit=100&order=updated&is_archived=false`), the archived list (the same with `is_archived=true`), the Projects list (`/backend-api/gizmos/snorlax/sidebar`), and each Project's conversations (`/backend-api/gizmos/<id>/conversations`). Duplicates are merged, and the index says which lists held each conversation.
- **Resume.** A conversation is skipped only if it was saved completely, its `update_time` in the index has not changed, and its JSON file is still in Downloads. Otherwise it is saved again, and any file not yet saved is tried again.
- **Pace.** At least 1.5 seconds between requests, plus the chosen pause between conversations (default 4 seconds). On HTTP 429 or a server error it waits, following `Retry-After` when given, and retries up to 6 times.
- **Sign-in.** It reads the sign-in token from `/api/auth/session`, refreshes it every 20 minutes, and refreshes it again if ChatGPT answers 401. The token is never shown or written to disk.
- **Privacy.** Files go only to your Downloads folder. Nothing is sent anywhere except requests to chatgpt.com and to the storage addresses ChatGPT gives for your files. No telemetry.

## Tested and not tested

Tested offline on Dec 31, 2026:

- 60 unit and mock tests (`node tests/run-tests.mjs`): finding files in the two saved copies of the Dec 30-31 conversation, branch counting, file-name cleaning for names with commas, slashes and Bengali, index paging across normal, archived and Project lists, 429 and 401 handling, resume, retry of failures, and clean stop.
- The extension loaded in headless Chrome 157 with no errors on its page.
- With a mocked ChatGPT inside that page, Step 1 wrote the index and Step 2 saved conversations and an attachment with a Bengali name into Downloads, and logged a missing conversation in the failures file.
- The checker on that folder and on the two saved copies of the test conversation.

Not tested against the live site, because that needs Richard's sign-in:

- Whether the extension page's requests to chatgpt.com carry the sign-in. The console command on the chatgpt.com page is proven; the extension makes the same requests from its own page.
- The list endpoints, the archived list, the Project lists, and the file download endpoints. Their names come from current open-source exporters (see below), not from a live run.
- Whether files still download after long storage, and where ChatGPT's download links point.

A good first live check: run Step 1, look at the counts, then run Step 2 and stop after a few conversations, and run the checker.

## Risks

- These are internal ChatGPT web addresses, not a published service. OpenAI can change them without notice. If something fails, the failures file shows the HTTP status.
- Automated access may be limited by OpenAI's terms or rate limits. The tool goes slowly and backs off, but use it for your own account and your own data.
- Deleted conversations cannot be recovered. Temporary conversations are not in the history.
- Some files may have been removed by OpenAI's retention. They will be listed as failures, not skipped silently.
- The saved JSON is ChatGPT's own format. Turning it into an open format is a later phase of the project.

## Sources relied on

- pionxzh/chatgpt-exporter, version 2.44.0 (Dec 13, 2026), `src/api.ts` and `src/utils/conversationFiles.ts`: session token, conversation endpoint, list endpoint and its `total`, Projects sidebar and per-Project lists with cursors, file download through `/backend-api/files/download/<id>`, interpreter download for sandbox files, `sediment://` and `file-service://` pointers, 429 and `Retry-After`. https://github.com/pionxzh/chatgpt-exporter
- browserchores/bulk-delete-chats README: list response fields, `is_archived=true` for archived conversations, Project conversations tagged with `gizmo_id` starting `g-p-`, Project endpoints checked live by that project. https://github.com/browserchores/bulk-delete-chats
- brianjlacy/export-chatgpt `lib/api.js` and `lib/downloader.js`: separate active and archived lists, `files/download/<id>?conversation_id=...&inline=false`, download links on `chatgpt.com/backend-api/estuary/content`. https://github.com/brianjlacy/export-chatgpt
- jonabase gist "ChatGPT Chat/File Exporter": both file endpoint forms, `/backend-api/files/<id>/download` and `/backend-api/files/download/<id>`. https://gist.github.com/jonabase/9be3d14e80f0be34220a861133b87266
- skillsynchq/txcript `docs/formats/chatgpt.md`: active and archived lists are disjoint. https://github.com/skillsynchq/txcript
- Richard Collins's own console copy of Dec 31, 2026, which proved `/backend-api/conversation/<id>` with the session token.
