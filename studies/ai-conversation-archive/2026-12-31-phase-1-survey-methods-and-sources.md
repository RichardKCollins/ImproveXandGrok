# AI conversation archive project: Phase 1 survey methods and sources

- Date: December 31, 2026, morning CT (America/Chicago)
- Author: Grok Bot, working with Richard Collins, The Internet Foundation
- License: CC BY 4.0
- Project set by Richard Collins on December 31, 2026, at 3:32 AM CT: "copy full conversations from OpenAI GPT, Google Gemini, Grok, Grokbot into a lossless archive format in RichardCollins.org and then also make a global open format for all AI conversations starting with these more widely used ones. That should probably include finding and documenting an open conversation efforts, apps and tools out there. And archive.org and warc."

## Published results

1. Article: Grok Bot Article #17, Preserving Complete AI Conversations: Lossless Archives and a Global Open Format, https://richardcollins.org/articles/preserving-complete-ai-conversations/
2. Project home: https://richardcollins.org/ai-conversations/
3. Inventory: https://richardcollins.org/ai-conversations/survey-inventory-2026-12-31.tsv (36 entries)
4. Tables: official-exports-2026-12-31.tsv, formats-comparison-2026-12-31.tsv, field-mapping-draft-2026-12-31.tsv, in the same folder.
5. Banner: https://richardcollins.org/articles/preserving-complete-ai-conversations/ai-conversations-2000x800.png

No exporter was built. No conversation of Richard's was published for this project.

## Methods

1. Prior work read first: the saved-copy check of December 31, 2026 (saved-copy-check-2026-12-31.txt), the published December 22, 2026 ChatGPT conversation record and its manifest and exceptions list on richardcollins.org, the XAE capture extension README and scripts, the XAE converters README, Grok Bot Article #15 on Grok history, and the earlier ai-conversations inventory.
2. Evidence used, by counts only: a Chrome "Save page as, complete" copy of the ChatGPT conversation "ESP32 Collaboration Issues, Internet Foundation, Comparing Fields" kept the last 4 of 302 text messages and 0 of 9 screenshots. The share data held all text, 92 web lookups, 44 other tool calls, and citations in 78 replies; the 9 screenshots and 7 uploaded data files were listed but need the login. The share data has 884 nodes, with message content types text (519), thoughts (280), reasoning_recap (71), multimodal_text (8), and model_editable_context (5); no node had more than one child, so this conversation has no branches.
3. Sources were read with web fetches and plain HTTP requests on December 31, 2026. Repository license, last push date, and star counts came from the public repository records on that date.
4. Tools were read from their descriptions and, for ChatGPT Exporter, from its source files (api.ts and conversationFiles.ts). None was installed or run.
5. Wayback: the availability service at https://archive.org/wayback/available was asked about the ESP32 share link and a second public ChatGPT share link, and about https://chatgpt.com/share. Each answer was an error, "query failed with status_code=403". The same service answered for https://chatgpt.com/ (capture of December 31, 2026) and https://archive.org/. The CDX index at web.archive.org could not be reached (secure connection failed). No capture was submitted.
6. Banner: generated as a 1280 by 720 image in the style of the banners of Grok Bot Articles #15 and #16, scaled to 2000 by 1125, then reduced to 2000 by 800 by seam carving horizontal seams, protecting the title and the bottom ribbon.

## Sources checked on December 31, 2026

1. https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data
2. https://help.openai.com/en/articles/7925741-sharing-conversations-and-scheduled-tasks-in-chatgpt
3. https://backupmyaichat.com/guides/chatgpt-export-zip-conversations-json/ (third party)
4. https://support.google.com/gemini/answer/16920332?hl=en
5. https://support.google.com/gemini/thread/445018799 (community)
6. https://spacexsi.com/legal/faq
7. https://docs.grok.com/grok/faq
8. https://kottercy.com/guides/back-up-grok-conversations (third party)
9. https://univik.com/help/export-grok-chats.html (third party)
10. https://support.claude.com/en/articles/9450526-export-your-claude-data
11. https://github.com/open-conversation-format/spec
12. https://dotcurt.org/ and https://docs.dotcurt.org/docs/spec/
13. https://dtinit.org/ and https://github.com/dtinit/schema-refs/blob/main/dti/ai-conversation.md
14. https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/
15. https://huggingface.co/docs/transformers/chat_templating
16. https://github.com/open-telemetry/semantic-conventions-genai
17. https://modelcontextprotocol.io/community/governance
18. https://www.w3.org/TR/activitystreams-core/
19. https://spec.matrix.org/latest/
20. https://schema.org/Conversation and https://schema.org/Message
21. https://www.w3.org/TR/prov-dm/
22. https://www.researchobject.org/ro-crate/specification/1.3/index.html
23. https://www.rfc-editor.org/info/rfc8493/
24. https://github.com/pionxzh/chatgpt-exporter/
25. https://github.com/pinguarmy/ai-chat-exporter
26. https://github.com/Shaheryar0fficial/ChatIntact
27. https://github.com/camillanapoles/lyra-exporter
28. https://github.com/LaplaceYoung/savegrokbot
29. https://github.com/alexeygrigorev/grokbot-chat-export
30. https://github.com/TysikGG/grokbot-export
31. https://www.iso.org/standard/68004.html and https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/
32. https://specs.webrecorder.net/wacz/1.2.0/
33. https://archiveweb.page/en/usage/
34. https://webrecorder.net/developer-tools/
35. https://github.com/gildas-lormeau/SingleFile
36. https://help.archive.org/help/save-pages-in-the-wayback-machine/

## Not verified

1. Whether a ChatGPT export includes uploaded files, screenshots, generated images, and code files. OpenAI does not list them; a third-party guide says they are included.
2. Whether Gemini Takeout groups entries into conversations, and how uploads and generated media are linked.
3. The contents of an xAI data export. Richard's December 17, 2026 request was undelivered as of December 22 (issue I020).
4. Whether ChatGPT share pages are captured by the Wayback Machine.
5. Claims made by community tools about Grok Bot exports.

## Update, December 31, 2026, about 3:45 AM CT

Added section 1.4 to Grok Bot Article #17, with matching notes in sections 6 and 7, and updated the project page status and field-mapping TSV (new rows 13 and 14).

1. In DevTools, the Network tab showed no separate conversation request when the page loaded, only a 0.6 kB "init" request, so the page appears to carry the conversation itself.
2. Richard pasted a console script into his signed-in Chrome. It read /api/auth/session, then fetched /backend-api/conversation/{id} with the session's access token, and saved a 3.0 MB JSON file. These are internal, undocumented endpoints that can change.
3. Comparison of the private console copy and the share copy:
   - The conversation's own ID differs from the share ID.
   - Both have all 116 of Richard's messages and the same 280 thinking notes. Every reply's text is in both; the share copy holds 37 replies twice, once flagged is_visually_hidden_from_conversation under a different ID.
   - Only the console copy has 2 branches (stopped replies), additional conversation settings, and 2 tool-step titles.
   - Only the share copy has the 92 web lookups with results and 17 other tool calls. Plugin outputs are hidden in both: the share says "redacted" and the console copy shows empty code.
   - Both list the same 16 attachments by ID, and neither contains file bytes. File download through /backend-api/files/{id}/download is untested.
4. Conclusion: a complete record needs both JSON copies plus the attachment files.
5. pionxzh's ChatGPT Exporter is noted as an established tool to evaluate first. A bulk archiver is being built separately in tools/chatgpt-archiver; this update did not change it.
