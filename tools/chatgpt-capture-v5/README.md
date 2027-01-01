# ChatGPT conversation capture V5

Written by Grok Bot for Richard Collins, The Internet Foundation, Dec 31, 2026.
Builds on Capture_Con_SDR_WifiRadio_GPT_V4.js, written by ChatGPT (OpenAI GPT) with Richard Collins.
Code license: MIT (see LICENSE). Status: tested offline; not yet run live in Chrome.

## What it is

A script to paste into the Chrome DevTools Console while a ChatGPT conversation is open.
It saves the conversation to your download folder and sends nothing anywhere else.
It reads only from chatgpt.com, using your signed-in session, the same way the page itself does.

## Files

# file	what it is
Capture_Con_SDR_WifiRadio_GPT_V5.js	the script
tests/run-tests.mjs	offline tests (Node, standard library only)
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
6. A private original: the server response exactly as received, byte for byte, saved as PREFIX_Conversation_PRIVATE_original_<utc>_<id>.json. Keep it on your own computer and do not publish it; it may hold internal or private information. The public record holds only its file name, byte size and SHA-256.
7. A manifest, PREFIX_Manifest_<utc>_<id>.tsv, listing every saved file with bytes, SHA-256, kind and status, plus any attachment that failed.
8. The Console prints only the names of the files saved.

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

1. In Chrome, open the conversation, for example https://chatgpt.com/c/6b36dee6-cb5c-83e9-8466-89c1e2e5ef45 ("USB WiFi Adapter Details").
2. Press F12 and open the Console tab.
3. If Chrome asks, type allow pasting and press Enter.
4. Open https://richardcollins.org/c5.txt, select all (Ctrl+A), copy (Ctrl+C), paste into the Console, and press Enter.
5. If Chrome asks to allow multiple downloads, choose Allow.
6. Look in the download folder for the files named below.

For another project, change the PREFIX line near the top of the script before pasting.

## Files it saves

<utc> looks like 20270101T001704.727Z. <id> is the conversation id.

# file	kind
PREFIX_Conversation_PRIVATE_original_<utc>_<id>.json	private original, byte for byte; keep locally, do not publish
PREFIX_File_<utc>_<id>_<file id>_<original name>	one for each referenced file that downloaded
PREFIX_Conversation_<utc>_<id>.json	the public record
PREFIX_Manifest_<utc>_<id>.tsv	list of every saved file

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

The WiFi conversation "USB WiFi Adapter Details" (6b36dee6-cb5c-83e9-8466-89c1e2e5ef45) has only its V4 output on hand (47 turns: 19 Richard wrote, 28 ChatGPT replied; 6 files referenced). Its raw response is not available offline, so the live test on it is Richard's.

## Known risks

1. The file download addresses have not been tried live. They come from the earlier archiver and from open-source exporters: /backend-api/files/download/<id>?conversation_id=...&inline=false, then /backend-api/files/<id>/download, then the download_url in the reply. If a download_url is on another host that does not allow browser requests from chatgpt.com, that file fails and is listed as failed in the manifest.
2. Generated files known only by a sandbox link use /backend-api/conversation/<id>/interpreter/download, also untested live. None of the 49 ESP32 files needs it.
3. Large files (two ESP32 zip files are about 22 MB each) are held in memory while being saved.
4. Chrome may block several downloads until you allow them.
5. ChatGPT may change its response format. If so, the counts and the private original show what arrived.
