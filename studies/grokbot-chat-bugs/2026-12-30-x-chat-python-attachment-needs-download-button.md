# Grok Bot Chat Bug Report, Issue I069: Clicking a Python File Attachment in Grok Bot Chat on X Fails; A Download Button Is Needed

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Wednesday, December 30, 2026, CT (America/Chicago, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I069, in improvement-node/data/issues-registry.tsv.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Reporter: Richard Collins (@RichardKCollin2). Investigator and writer: Grok Bot.
- Surface: Grok Bot chat on X, Chrome on Linux; Richard uses the Dolphin file manager.
- Status: open. Severity: medium.
- Related: I058 (image attachment downloads lose the original filename), I067 (file uploads and pasted images fail in long conversations).
- Nothing in this report has been sent to X, xAI or SpaceXAI.

## 1. Summary

Clicking the name of a Python file attached by Grok Bot tried to open a new tab and failed. Richard said the attachment needs a download button, because a file with the .py extension will not simply open.

## 2. Investigations

- At about 3:11 AM CT on December 30, 2026, Grok Bot sent Richard a Python file attachment, check-x-archive.py (about 7 KB), in the Grok Bot chat on X. The script checks an X data archive locally.
- At 3:13 AM CT, Richard wrote (exact wording):

> Clicking that check-x-archive.py  python name tries to open a new tab and fails. It needs a download button. With py extension it won't just open.

- The exact error was not seen. No screenshot, HTTP status, response headers, or browser console log was captured.
- The cause is unverified. The attachment may have been served with a content type or Content-Disposition setting that made the browser try to display it instead of downloading it, or the new tab may have failed for another reason.
- Whether other source files or download-only file types fail the same way, and whether other browsers or the standalone Grok Bot apps are affected, is unverified.
- To reproduce, in a test conversation: have Grok Bot send a harmless .py file; click its filename in Chrome on Linux; record whether a new tab opens, whether a download starts, and any error. Record response headers after removing credentials.

## 3. Plannings

1. Use the workaround below until the chat is fixed.
2. Reproduce with harmless files in a test conversation and capture the error and response headers.
3. Implement the corrections in section 6 and run the tests in section 7.
4. Monitor weekly until fixed.

## 4. Costings

- Measured counts: 1 attachment of about 7 KB and 1 user report.
- Estimated fixes: explicit download buttons, 0.5 to 1 working day; plain-text preview, 1 to 2 working days; clear error message, 0.5 to 1 working day; cross-browser testing, 0.5 to 1 working day.
- Workaround cost: an extra publishing step for Grok Bot and an extra retrieval step for the user. Publishing time was not measured separately.
- The effort for this report is in studies/effort-and-cost/task-effort-and-cost-log.tsv.

## 5. Analyses

- Hypotheses, all unverified: the attachment link opens in a new tab regardless of file type; the server sends Content-Disposition: inline or no disposition; the content type is one the browser cannot render; or the attachment URL or its authorization fails in a new tab.
- Impact: users cannot get files sent by the assistant, especially scripts and other source files. Publishing a separate copy and using a command-line tool requires extra work and knowledge that many users do not have.
- I058 concerns downloaded attachments losing their original filename; fixing this issue must also preserve the original filename and extension so the file is recognizable in Dolphin and other file managers.

## 6. Corrections

### 6.1 Proposed platform corrections

1. Add an explicit, accessible download button to every file attachment, preserving the original filename and extension. Serve the download with Content-Disposition: attachment and the original filename.
2. Add a safe plain-text preview for source files such as .py, .js, .sh and .c, escaped so that content is never executed as HTML or script.
3. Show a clear error in the chat when opening or downloading fails, with options to retry or download the file.

### 6.2 Workaround used

Grok Bot published the script at https://richardcollins.org/tools/xcheck/check-x-archive.py so Richard could retrieve it with:

    wget https://richardcollins.org/tools/xcheck/check-x-archive.py

## 7. Testings

1. Send harmless .py, .js, .sh, .c, .txt, .md, .tsv, .pdf, .png and .zip attachments in a test conversation. Confirm every attachment has a download button that works with mouse, keyboard, and touch.
2. Download each file in Chrome on Linux. Confirm the original filename and extension are preserved, including Unicode names, and compare SHA-256 hashes with the sent files.
3. Preview source files and confirm line breaks and special characters display as plain text and no script runs.
4. Simulate an expired or unavailable attachment and confirm a clear error appears with retry and download options.
5. Repeat in other browsers, on mobile, and in the standalone Grok Bot apps.
6. Regression: existing image downloads and previews still work, and uploads to the chat remain unaffected.

## 8. Monitorings and Watchings for Changes

- Re-check weekly, starting the week of January 4, 2027, and after relevant X or Grok Bot releases, by sending a harmless .py attachment in a test conversation.
- Watch release notes for attachment, preview, and download changes. If the platform adds automatic monitoring, count attachment open and download failures by file type without collecting file contents.
- Mark fixed only after the tests in section 7 pass. Reopen if the failure returns. Refresh https://richardcollins.org/improvement-node/ whenever the registry changes.

### 8.1 Monitoring log

- December 30, 2026, 3:13 AM CT: Richard reported the failure. Issue opened. No independent reproduction in the chat was performed.

## 9. Provenance, Sources and Privacy

- Source: Richard Collins's message to Grok Bot on December 30, 2026, 3:13 AM CT, and the record of the attachment sent at about 3:11 AM CT.
- The workaround is a public copy of the script itself. No contents of Richard's personal archive are included in this report.
- Related write-ups:
  - I058: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-chat-image-download-filename-stripping.md
  - I067: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md (I059). For I067 see https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-29-x-chat-long-conversation-upload-paste-failures.md
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
