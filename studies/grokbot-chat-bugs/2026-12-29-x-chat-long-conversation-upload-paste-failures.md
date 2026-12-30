# GrokBot Chat Bug Report, Issue I067: File Uploads and Pasted Images Fail in Long X Chat Conversations Until the Page Is Refreshed

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Tuesday, December 29, 2026, afternoon CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I067, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: bug report.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Tuesday, December 29, 2026, 3:25 PM CT, when Richard Collins reported the problem.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: the Grok Bot conversation in the X Chat panel (x.com/i/chat/bots/...), using Chrome on Linux.
- Status: open. Severity: medium. Workaround: refresh the page.
- Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Related earlier issues: I058 (image attachment filenames lost when downloading from the Grok Bot chat panel on X), I059 (a red error message that vanished, and a user message that never arrived), I060 (narrow X Chat layout), I061 (forced URL auto-conversion in the X Chat composer), I064 (progress notes that are not permanent), and I066 (no live shared view of a Grok Bot conversation).

## 1. Summary

In long Grok Bot conversations in the X Chat panel, file uploads and pasted images fail. Refreshing the page clears the problem. Richard Collins reported this at 3:25 PM CT on December 29, 2026. His screenshot shows a PDF attachment in the message composer with the red text "Click to try again". After refreshing, he successfully sent that PDF and the screenshot together in one message.

The root cause is unknown. Refreshing resets many things at once: it reloads the page's program, frees memory held by the old page, reconnects the chat, and can obtain fresh credentials. One report therefore cannot show which of those resets fixed the uploads.

## 2. Investigations

### 2.1 Richard Collins's report

On December 29, 2026, at 3:25 PM CT, Richard wrote (exact wording):

> In long conversations, GrokBot uploads and paste images fail. Refreshing the page cleared it.

Earlier the same afternoon, Richard had said that he was getting tired and had woken up tired. He was working between Grok Bot and Google Gemini on hosting, public comments, and sharing conversations, alongside a survey of Bangla Wikipedia.

### 2.2 Confirmed in the record

- Timeline, December 29, 2026, CT:
  1. 3:22:32 PM CT: creation time recorded in the metadata of the PDF that Richard later uploaded. The PDF is a 14-page document.
  2. Some time after that, the uploads and pasted images failed. The exact time of each failed attempt and the number of failed attempts were not recorded.
  3. Richard refreshed the page, attached the files again, and at 3:25 PM CT sent the report above together with 2 attachments.
- Screenshot description: the screenshot is a PNG of 1,145,454 bytes (about 1.1 MB), 3424 by 1846 pixels. It comes from a signed-in session and is kept private. It shows Chrome on a Linux desktop, with the x.com chat page and the Grok Bot conversation open. In the composer there is a PDF attachment chip whose truncated name reads "Gemini and GrokBot -....pdf". Below the name, in red text, is "Click to try again". The chip also has an X control for removing the attachment. The conversation messages above the composer are displayed normally.
- The visible error does not give a reason, an error code, or a suggested remedy other than trying again.
- Environment: the PDF's creator metadata is a Chrome user-agent string for X11 Linux x86_64, Chrome/159.0.0.0, and its producer is Skia/PDF m159. These metadata identify the browser that created the PDF; the screenshot itself is consistent with Chrome.
- Successful upload after refresh: 2 attachments in one message. The PDF is 274,189 bytes and 14 pages. The PNG screenshot is 1,145,454 bytes. Both reached Grok Bot. Together they are 1,419,643 bytes.
- The same PDF failed before the refresh and succeeded after it, as judged from the matching filename shown in the screenshot and the later received file. This makes a permanent problem with that file's format, or a fixed limit on its size, unlikely, though it does not rule out every file-specific or service-side condition.
- The conversation is very long: hundreds of turns over several days. The user's message identifier for this report was t464. That identifier is a sequence marker, not necessarily an exact count of delivered messages.
- The failure occurred in the user's browser. Grok Bot received the problem only because Richard described it afterward; no separate upload-error record reached Grok Bot.
- Earlier related transient notes: on December 27, 2026, Richard wrote, "There are a LOT of transients in these sessions that ought to be logged." He was referring to transient problems such as a red error message that disappeared and a message that never arrived (I059). That earlier incident is related because the user and the assistant can see different parts of a failure. It is not known whether the two incidents share a cause.

### 2.3 Not verified

- Whether the failure depends on the number of messages in the conversation, as Richard's description of long conversations suggests.
- Whether it depends on memory growth, on the expiry of a login or session credential, on the time to live of a separate upload credential, or on how long the browser tab has been open.
- How long the tab had been open, and whether the computer or the tab had been asleep or the tab had been in the background.
- Whether text-only messages were also affected. Richard reported only file uploads and pasted images.
- Whether clicking "Click to try again" before refreshing would have succeeded. It was not recorded.
- Whether the separate error for pasted images looked the same as the PDF error. The screenshot shows only the PDF chip.
- Whether Grok Bot on grok.com, the standalone Grok Bot app, X mobile apps, or other browsers show the same failure.
- Whether refreshing lost any unsent text in the composer. Not recorded.
- The HTTP status, console errors, network requests, browser memory use, and server logs at the time of failure. None were captured.
- How many other users are affected.

### 2.4 Steps to reproduce

Use a test account and harmless sample files with no private information.

1. Open the Grok Bot conversation in X Chat at x.com/i/chat/bots/... in Chrome on Linux.
2. Choose a long conversation with hundreds of messages, or build one in the test account. Record the message count and the time the page was loaded.
3. Immediately after loading, attach a small PDF and paste an image from the clipboard. Confirm both succeed, to establish a baseline.
4. Leave the tab open for N hours, or continue adding messages. Repeat both attachment actions at regular intervals.
5. If an upload fails, record the time, the visible wording, the HTTP status and console error with credentials removed, the number of loaded messages, and the browser's memory use.
6. Refresh the page and try the same PDF and the same pasted image again. Compare the results.

### 2.5 Recurrence, December 30, 2026

At 9:10 AM CT on December 30, 2026, Richard wrote: "I want to show you a screen print but that is failing for the same reason this session uploads fail when it sits a while." Screenshots had uploaded successfully at 8:23 AM and 9:00 AM CT that morning. This failure came about 10 minutes after a successful upload, during an active session that began around 8:01 AM CT. No error text or screenshot was received. Whether a refresh cleared it is unknown. The short gap suggests that idle time alone may not explain the failure; the cause remains unverified.

## 3. Plannings

1. Keep this issue open and use the refresh workaround until the platform is fixed. Before refreshing, copy any unsent composer text to a safe place.
2. Reproduce the failure in a test account, separating conversation length from the age of the tab and the age of credentials (section 8).
3. Ask the X and Grok Bot engineers, only if Richard approves sending a report, to match the failure time against server-side upload logs and to check which credentials the upload path uses.
4. Fix the confirmed cause, and add the user-protection measures in section 7 regardless of cause, because they limit damage from any upload failure.
5. Run the tests in section 8 before and after the fix.
6. Re-check weekly as described in section 9, and record new occurrences here with dates and times in CT.

## 4. Costings

### 4.1 Measured counts

- Measured from the conversation record: 1 user report, at 3:25 PM CT on December 29, 2026.
- Measured from the screenshot: 1 failed PDF attachment chip visible. The total number of failed attempts is unknown.
- Measured after refresh: 1 message carrying 2 successful attachments, a 274,189-byte, 14-page PDF and a 1,145,454-byte PNG, totaling 1,419,643 bytes.
- Measured from the PDF metadata: the PDF was created at 3:22:32 PM CT, about 2 to 3 minutes before the 3:25 PM CT report. This interval is not a measurement of how long the failure lasted.
- 0 screenshots or user attachments published, and 0 images generated for this report.
- The measured effort for writing and publishing this report is recorded separately in studies/effort-and-cost/task-effort-and-cost-log.tsv. Previous issue write-ups took a few minutes of wall-clock time; for example, R026 for I066 took 208 seconds.
- User time spent retrying, browser memory, network bytes of the failed requests, weekly allocation, and dollars: unmeasured for this issue.

### 4.2 Estimated effort (estimates only, not measured)

- Outside reproduction test with a long conversation left open over several checkpoints: about 2 to 4 hours of active work spread across 8 to 24 hours of waiting, much of which can run automatically.
- Engineering diagnosis with access to client and server logs: about 4 to 8 hours.
- Automatic credential renewal and bounded retry: about 1 to 2 working days.
- Clearer error messages, blocking of incomplete sends, and persistent error records: about 1 to 2 working days.
- Preserving composer drafts and attachments across refresh: about 1 to 3 working days.
- Virtualizing or paginating a long chat, if not already done: about 3 to 7 working days.
- Testing across clients: about 1 to 2 working days.
- Weekly monitoring: about 5 to 15 minutes per check.
- User cost of the workaround: roughly 1 to 3 minutes per incident for saving text, refreshing, and reattaching files. If unsent work is lost, the cost is the time needed to write it again.
- Operating cost of automatic credential renewal: a few small additional requests per long session. Virtualization would reduce browser memory and rendering work. Neither has been measured.

## 5. Analyses

### 5.1 Root-cause hypotheses

All of the following are hypotheses. The platform's internal code, network traffic, and server logs were not inspected.

1. **Stale upload authorization credential after a long session.** The client may obtain a credential for uploading files when the conversation opens or when the first upload occurs. After some time it expires, and later uploads fail. A refresh obtains a new credential. If this is the cause, failures should follow elapsed time even in a short conversation, and the failed request would likely return an authorization error such as HTTP 401 or 403.
2. **Client memory growth in a long conversation DOM.** A long conversation may keep hundreds of messages, images, and previews in the page. Growing memory or retained objects could prevent the page from reading, previewing, encoding, or sending attachments. If this is the cause, failure should correlate more strongly with the number of rendered messages and memory use than with time alone. Refreshing usually loads a smaller recent portion and releases the old page's memory.
3. **WebSocket or other connection reconnects without refreshing upload credentials.** The chat may recover its message connection after a network interruption, sleep, or background-tab suspension, while the separate upload state remains expired or invalid. In that case, reading and possibly sending text could still work while uploads fail. Sleep, wake, and reconnect tests would distinguish this possibility.
4. **Other possibilities.** A temporary upload-service error, a rate limit, a new version of the web program deployed while the tab remained open, or a browser-specific fault could also clear after a refresh. These remain possible because only one incident has been documented here.

The failure of a file that succeeded after the refresh argues against a fixed file-size or file-type restriction. It is also possible that more than one cause contributes.

### 5.2 Impact on humans

- Lost work: the user must refresh and select or paste files again. If the refresh discards unsent text or a clipboard image that has since been replaced, the user may have to rewrite or re-create the material.
- Retyping and repetition: users may retype their explanation when sending again.
- Unnoticed failed attachments: a user who misses the small red error may send a message without the intended files, or may not realize that the assistant never received them.
- The error "Click to try again" does not explain the cause or say that refreshing helps. A user who has not discovered the workaround may retry repeatedly.
- People who are tired, older, or using screen readers or small screens are more likely to miss a small red notice, especially if color is the main signal.
- Long conversations are exactly where users accumulate context over several days, so this problem affects heavy and continuing use.

### 5.3 Impact on records and AI work

- On December 27, 2026, Richard said conversation logs should include images, attachments, metadata, and context so that the record is complete. Failed uploads leave gaps in that record unless someone notices and logs them.
- If an attachment is missing, the assistant may answer from the text alone or ask the user to resend it.
- Grok Bot learned of this failure only from the user. Automated systems cannot count or repair failures that are never reported to them.

## 6. Corrections

### 6.1 Proposed platform corrections

1. **Automatically renew upload credentials.** Obtain upload authorization when an upload starts, or renew it before it expires. Also renew it after the chat connection reconnects, after the computer wakes, and when a long-idle tab becomes active again.
2. **Retry automatically with a fresh credential.** If an upload fails with an expired or invalid credential, request a new one and retry a limited number of times with backoff, without asking the user to reload. Use an idempotency key so that a retry cannot create duplicate attachments.
3. **Show a clear error with a reason.** Replace or supplement "Click to try again" with plain wording such as "Upload failed because the upload session expired. Retrying." Offer a retry action, and when a reload is required say so directly. Include a short diagnostic code that contains no private data. Make the message readable by screen readers and do not rely on red color alone.
4. **Prevent unnoticed missing attachments.** Block or warn before sending while any attachment is still uploading or has failed. Let the user choose to retry, remove the failed file, or send without it.
5. **Preserve composer content on refresh.** Save unsent text locally for each conversation and restore it after a reload. Keep pending attachments where the browser allows, for example in local browser storage, and otherwise tell the user by name which files need to be attached again. Do not retain private drafts longer than needed, and clear them on sign-out.
6. **Virtualize long chat DOM.** Render only the visible portion of a long conversation, load older messages in pages, and release unused image previews and object URLs. Bound memory use while preserving search, scrolling, and accessibility.
7. **Keep a persistent record of transient errors.** Store the time, attachment type, size, failure reason, and outcome of each failed upload in a private diagnostic history that the user can view, and let the assistant know that an attachment failed. This addresses Richard's December 27 request that transient errors be logged.

### 6.2 Workarounds until the platform changes

1. Copy any unsent text from the composer.
2. Keep the original files, and save a pasted image to disk if it exists only on the clipboard.
3. Refresh the page, restore the text, and attach or paste the files again.
4. Before sending, check that every attachment shows as ready and that none shows "Click to try again".
5. A new or separate conversation is not required for this workaround, and starting one could lose the context of the existing conversation.

## 7. Testings

1. Prepare 2 harmless test conversations in a test account: a short conversation with a few messages, and a long conversation with several hundred messages.
2. Load each conversation and immediately test a PDF upload and a pasted PNG image as a baseline.
3. Leave the tabs open and repeat the PDF attachment and image paste at intervals, for example at 0, 15, 30, and 60 minutes, and then hourly up to 8 hours, with a further check at 24 hours if practical. Measure the time from page load to the first failure. Record the last successful check and the first failed check, since the actual failure time lies between them.
4. Compare a long conversation and a short conversation with tabs of the same age, to separate message count from elapsed time. Also open a fresh long conversation with many messages loaded at once.
5. Record DOM node count and browser memory at each checkpoint, and record response status and console errors after removing credentials, cookies, and private content.
6. Test disconnecting and restoring the network, putting the computer to sleep and waking it, and leaving the tab in the background.
7. Send text-only messages at the same checkpoints to see whether they are also affected.
8. If a failure occurs, test "Click to try again" once, then refresh and repeat with the identical files. Compare success, time taken, and whether the received bytes match the originals.
9. After a proposed fix, simulate an expired upload credential in a staging environment and confirm that the client renews it and completes the upload without a reload.
10. Confirm that a permanent upload error shows a specific reason, remains visible, is announced to screen readers, and blocks or warns about an incomplete send.
11. Refresh with unsent text and attachments present, including Bangla and other Unicode text. Confirm that the text is restored and that attachments are restored or clearly listed as needing reattachment.
12. Confirm that repeated retries do not send duplicate files or split one message from its attachments.
13. Repeat the baseline and a long-session test on Grok Bot on grok.com, the Grok Bot app, X mobile, and other browsers.
14. Regression checks: text-only messages, multiple attachments, removing an attachment, drag and drop, image paste, original filenames, scrolling through old messages, and downloading attachments continue to work.

## 8. Monitorings and Watchings for Changes

- Re-check weekly, starting the week of January 4, 2027, and after any new report from Richard, by attaching a harmless PDF and pasting an image in a long test conversation that has been open for several hours.
- Watch X and Grok release notes and announcements for mentions of upload, attachment, paste, long-conversation, or chat-session fixes. Record the note and its date even if a fix is only implied, then verify with a test.
- When Richard reports another occurrence, record the time in CT, the surface, browser, approximate conversation length, how long the tab had been open if known, the file type and size, the exact error text, and whether refreshing helped.
- For automated monitoring, count upload attempts and failures by input method (file picker, paste, drag and drop), conversation length, and time since page load, without collecting file contents or credentials.
- Keep dated monitoring notes below.
- Mark this issue fixed only after the platform passes the relevant tests in section 7. Keep it open while refreshing is still required. Reopen it if the failure returns.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

### 8.1 Monitoring log

- December 29, 2026, 3:25 PM CT: Richard reported the failure and the refresh workaround. Issue opened. No independent reproduction test was performed.

- December 30, 2026, 9:10 AM CT: Richard reported another upload failure, about 10 minutes after a successful screenshot upload at 9:00 AM CT (section 2.5). Issue remains open.

## 9. Provenance, Sources and Privacy

- User report: Richard Collins's message to Grok Bot, December 29, 2026, 3:25 PM CT, with 2 attachments.
- Method: review of the conversation record, visual reading of the private screenshot, and reading of the received files' sizes and metadata. No new live reproduction test was performed.
- Neither the screenshot nor the PDF is copied into or published with this report. Both came from private work. The screenshot also showed private chat-list information, which is omitted entirely.
- Related write-ups, stored in the issue repository:
  - I059: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md
  - I058: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-chat-image-download-filename-stripping.md
- Human readers can browse all issues at https://richardcollins.org/improvement-node/
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
