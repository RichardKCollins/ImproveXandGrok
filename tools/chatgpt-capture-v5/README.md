# ChatGPT conversation capture V5.2

Written by Grok Bot for Richard Collins, The Internet Foundation, Dec 31, 2026.
Builds on Capture_Con_SDR_WifiRadio_GPT_V4.js, written by ChatGPT (OpenAI GPT) with Richard Collins.
Code license: MIT (see LICENSE). Status: V5.2 tested offline. V5.1 was run live by Richard on December 31, 2026 and January 1, 2027.

## What it is

A script to paste into the Chrome DevTools Console while a ChatGPT conversation is open.
It saves the conversation as one ZIP archive and sends nothing anywhere else.
It reads only from chatgpt.com, using your signed-in session, the same way the page itself does.

## Files

# file	what it is
Capture_Con_SDR_WifiRadio_GPT_V5.js	the V5.1 script (the storage file name is unchanged)
tests/run-tests.mjs	offline tests (Node, standard library only; also uses unzip and Python 3 to verify ZIP archives)
tests/test-results-*.txt	results of the last test run
SHA256SUMS	SHA-256 of each file here
LICENSE	MIT license

Online copy for copying: https://richardcollins.org/c5.txt

## What V5 adds to V4

1. messages is unchanged: the visible user and assistant turns on the current branch, in V4's exact shape, so V4 and V5 outputs can be compared directly.
2. branches: every visible user and assistant turn on every branch, each with node_id, parent_id, children and on_current_branch; a list of branches (one per leaf node) with its branch point; and a node index of every node with its parent, children and classification.
3. research_provenance: tool calls and tool results, citations, content references, search result groups, safe URLs and reasoning recaps ("Worked for ...", "Stopped thinking"), each carried exactly as found and linked to the turn it belongs to (itself, the following turn, or the preceding turn).
4. attachments: every referenced file is downloaded: files in metadata.attachments, image asset pointers (sediment:// or file-service://) in the turns and in tool screenshots, files named in content references, and generated files linked as sandbox:/mnt/data/. Each record has the original name, id, size, type, SHA-256 and status (saved, or failed with the HTTP code and reason).
5. counts: nodes total, visible turns, excluded nodes by reason, branches, provenance items, and attachments referenced, saved and failed. Every node is counted once.
6. A private original: the server response exactly as received, byte for byte, saved as ChatGPT_<title>_Conversation_PRIVATE_original_<utc>_<id>.json. Keep it on your own computer and do not publish it; it may hold internal or private information. The public record holds only its file name, byte size and SHA-256.
7. A manifest, ChatGPT_<title>_Manifest_<utc>_<id>.tsv, listing every saved file with bytes, SHA-256, kind and status, plus any attachment that failed.
8. The Console prints one start line and one end line.

## What V5.2 changes from V5.1

1. File names no longer start with the fixed project name Con_SDR_WifiRadio_GPT. They start with ChatGPT_ and the conversation's own title, made safe for file names: letters and digits of any language are kept, spaces and hyphens become _, other punctuation and symbols (including emoji) are removed, repeated _ are collapsed, and the title part is at most 60 characters. If nothing is left, the title part is Untitled.
2. Examples: "Benefits of Closed Systems" gives ChatGPT_Benefits_of_Closed_Systems_Capture_<utc>_<id>.zip; "USB WiFi Adapter Details" gives ChatGPT_USB_WiFi_Adapter_Details_Capture_<utc>_<id>.zip. The files inside the ZIP use the same prefix.
3. To use a project name instead, set PREFIX_OVERRIDE near the top of the script, for example const PREFIX_OVERRIDE = "WifiRadio";. It is empty by default.
4. The public record's provenance records the prefix, whether it came from the title or from PREFIX_OVERRIDE, and the title.
5. Everything else is unchanged: one ZIP per run, the run-once guard, and the start and Done lines with counts.

## What V5.1 changes from V5

V5 started a separate download for every file. If Chrome is set to ask where to save each file, that can open one Save window after another.
1. Each run now downloads exactly one ZIP archive, after all files have been fetched. The archive stores files without compression and includes a CRC-32 checksum for each one.
2. Pasting the script again while a capture is running does not start another capture.
3. Each referenced file is fetched once. If the first address fails, the script tries the second fixed address. Each file has 60 seconds in total, including reading its contents. Failures are recorded in the manifest inside the ZIP.

## What is left out of the public record, and why

Each excluded node is counted under one reason in counts.excluded_by_reason, and all of them stay in the private original.

# reason	meaning
no_message	the root node, which holds no message
reasoning_thoughts	ChatGPT's internal thinking notes; model internals, not part of the public conversation
reasoning_recap	short "Worked for ..." or "Stopped thinking" notes; kept in research_provenance, not as turns
tool_call_or_result	tool messages; kept in research_provenance
sent_to_tool	assistant messages addressed to a tool; kept in research_provenance
hidden, visually_hidden, system_message, internal, redacted	messages ChatGPT marks as not shown to the reader
other_channel, other_role, other_content_type	anything else that V4's rule does not count as a visible turn

## How to run it

1. In Chrome, open the conversation, for example https://chatgpt.com/c/6b36dee6-cb5c-83e9-8466-89c1e2e5ef45 ("USB WiFi Adapter Details"). Reload the page if an earlier capture ran in that tab.
2. Open https://richardcollins.org/c5.txt in another tab, check that the first lines say version V5.2, select all (Ctrl+A), and copy (Ctrl+C).
3. Return to the conversation tab, press F12, and open the Console tab.
4. If Chrome asks, type allow pasting and press Enter.
5. Paste into the Console and press Enter. Paste only once.
6. The Console shows two lines:
   Capture started: 13 files to fetch
   Done: ChatGPT_<title>_Capture_<utc>_<id>.zip (16 files, <bytes> bytes)
   The numbers above are examples for a conversation with 13 files, all fetched successfully.
7. If Chrome asks where to save files, there is one Save window, for the one ZIP archive. Otherwise the ZIP goes to your download folder.
8. Right-click the ZIP in Dolphin and choose Extract, or open it with Archive Manager.

If you paste it again while it is running, the Console says: Already running; not started again.
For a project name instead of the title, set PREFIX_OVERRIDE near the top of the script before pasting.

## Files it saves

One download: ChatGPT_<title>_Capture_<utc>_<id>.zip (or PREFIX_OVERRIDE_<...> if PREFIX_OVERRIDE is set)
<utc> looks like 20270101T001704.727Z. <id> is the conversation id.

Inside the ZIP:

# file	kind
ChatGPT_<title>_Conversation_<utc>_<id>.json	the public record
PRIVATE_do_not_publish/ChatGPT_<title>_Conversation_PRIVATE_original_<utc>_<id>.json	private original, byte for byte; keep locally, do not publish
files/ChatGPT_<title>_File_<utc>_<id>_<file id>_<original name>	one for each referenced file that was fetched
ChatGPT_<title>_Manifest_<utc>_<id>.tsv	list of every saved file, with its path inside the ZIP and SHA-256, and any file that failed

Keep the whole ZIP private, because it contains the private original and attachments. Before giving anything to another AI or publishing it, extract only the public record and review it.

## Offline test results (ESP32 conversation 6b35672d-2d5c-83e8-8c7c-b0fe678ca6fb)

Source: the raw /backend-api/conversation response saved Dec 31, 2026 (622 nodes).

# measure	count
nodes total	622
visible turns on the current branch (same as V4)	262 (116 Richard wrote, 146 ChatGPT replied)
visible turns on all branches	262
visible turns off the current branch	0
leaf nodes (branches)	3
branch points	2
side branches off the current branch	2 (each ends in a "Stopped thinking" recap)
excluded: reasoning_thoughts	280
excluded: reasoning_recap	73
excluded: tool_call_or_result	6
excluded: no_message	1
excluded total	360 (262 + 360 = 622)
research provenance items	892
provenance: search_result_group	648 (648 entries, 631 with a URL)
provenance: content_reference	136
provenance: reasoning_recap	73
provenance: safe_urls	29
provenance: tool_result	6
provenance: citations	0 (none in this data)
attachments referenced	49 (16 in metadata.attachments, 14 asset pointers, 29 file references, overlapping)

The task description said "2 branches". The data has 2 branch points and 2 side branches, and 3 leaf nodes: the current branch plus the 2 side branches.

The share-page data for the same conversation (884 nodes) was also processed: messages match V4 (262 turns), and 262 + 622 excluded = 884. It holds tool calls to web.run, which the signed-in response does not.

## V5.1 ZIP tests

Offline tests used mocked file downloads and checked each ZIP with unzip -t and Python zipfile.
- ESP32: 52 entries = 1 public record + 1 private original + 49 files + 1 manifest.
- WiFi conversation "USB WiFi Adapter Details": 129 nodes, 55 visible turns. 16 entries = 1 public record + 1 private original + 13 files + 1 manifest. The private raw data used for this test is not included here.

Run the tests with: node tests/run-tests.mjs <data folder> <path to a private WiFi raw response>
The private WiFi response can also be given in the environment variable CHATGPT_WIFI_RAW.

The final saved test results list the number of checks and failures.

## Known risks

1. The results of the file download addresses in the first live run were not reviewed here. They come from the earlier archiver and from open-source exporters: /backend-api/files/download/<id>?conversation_id=...&inline=false, then /backend-api/files/<id>/download, then the download_url in the reply. If a download_url is on another host that does not allow browser requests from chatgpt.com, that file fails and is listed as failed in the manifest.
2. Generated files known only by a sandbox link use /backend-api/conversation/<id>/interpreter/download, also untested live. None of the 49 ESP32 files needs it.
3. Large files (two ESP32 zip files are about 22 MB each) are held in memory while being saved.
4. "Done" means the single ZIP download was started. Check that the ZIP is saved where you chose.
5. The ZIP format used here supports up to 4 GiB and fewer than 65,535 files. If that limit is exceeded, the script reports an error.
6. ChatGPT may change its response format. If so, the counts and the private original show what arrived.
