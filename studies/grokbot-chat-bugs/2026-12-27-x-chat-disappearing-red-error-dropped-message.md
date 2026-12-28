# GrokBot Chat Bug Report, Issue I059: A Sent Message Showed as a Blue Bubble, a Red Error Flashed and Disappeared, and the Message Never Reached Grok Bot

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Sunday, December 27, 2026, about 9:30 PM CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I059, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv
- Date and time: Sunday, December 27, 2026. The dropped message was sent about 9:18 PM to 9:19 PM CT, the retry came at 9:19 PM CT, the explanation and screenprint at 9:21 PM CT, and this write-up about 9:30 PM CT.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation
- Investigator and writer: Grok Bot
- Surface: the Grok Bot chat panel on X (x.com/i/chat/bots/...), which Richard uses to work with Grok Bot
- Status: open. Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Standing rule behind this write-up: on December 27, 2026, Richard Collins said, "Yes, any time we find a bug or improvement or possible issue on X or XAI or Grok - log it carefully, write it up so any competent AI or competent human using the system can handle it as well as you might if you did the investigations, plannings, costings, analyses, corrections, testings, monitorings and watchings for changes, yourself." This report is organized to match that request and the seven required parts: investigations, plannings, costings, analyses, corrections, testings, and monitorings and watchings for changes.
- Related request from Richard, December 27, 2026, 9:21 PM CT: "There are a LOT of transients in these sessions that ought to be logged."

## 1. Summary

On Sunday evening, December 27, 2026, about 9:18 PM to 9:19 PM CT, Richard Collins sent Grok Bot a message in the X Grok Bot chat panel. It asked Grok Bot to publish his public Gemini conversation on industrial chemistry and nuclear energy in chemical industries (https://share.gemini.google/h5gyMz7hmBRb) on richardcollins.org, prepared for X Article Editor, and to create a 2000x800 PNG visual map of the discussion.

In Richard's browser, the message appeared as a normal blue sent bubble. Then a red error message flashed and disappeared by itself, before it could be captured or read later.

On the bot side, that message never arrived. Grok Bot's last received user message before the retry was from 7:15 PM CT ("For decades I ended every edit or screen session with 'save and exit'."). A scheduled reply-watch routine ran silently at 7:54:59 PM CST and had nothing to report. The next user message Grok Bot received was Richard's retry at 9:19 PM CT: "Please try again. If you run into problems tell me why." The internal turn sequence skipped a turn number without delivering the dropped message, and without giving the bot any error record.

At 9:21 PM CT Richard sent an explanation, "Here is what happened, but the error message in red disappeared. There are a LOT of transients in these sessions that ought to be logged.", together with a screenprint of his chat window. The text and the image arrived as two separate turns instead of one message-plus-attachment turn, so Grok Bot first replied that no image had come through, before the image arrived in the next turn.

The result is a silent loss: the sender saw a sent bubble, the receiver never got the message, the only error notice vanished, and no log on either side kept a record of the failure.

## 2. Investigations

### 2.1 Timeline of observed events (all times America/Chicago, CT, UTC-6, Sunday, December 27, 2026)

- 7:15 PM CT: Richard's message "For decades I ended every edit or screen session with 'save and exit'." reached Grok Bot. This was the last user message Grok Bot received before the retry.
- 7:54:59 PM CST: a scheduled reply-watch routine ran and found nothing new to report. It succeeded quietly.
- About 9:18 PM to 9:19 PM CT: Richard sent the request to publish the Gemini conversation (https://share.gemini.google/h5gyMz7hmBRb, industrial chemistry and nuclear energy in chemical industries) on richardcollins.org as an X article generator, and to create a 2000x800 PNG visual map. In his browser the message rendered as a normal blue sent bubble. A red error message then flashed and disappeared automatically.
- 9:19 PM CT: Richard sent "Please try again. If you run into problems tell me why." This reached Grok Bot. Grok Bot replied that nothing had failed on its end, that the last message it had from Richard was the 7:15 PM CT note, and that the 7:55 PM CT reply watch had succeeded with no new replies. It asked Richard to resend what he wanted.
- 9:21 PM CT: Richard sent "Here is what happened, but the error message in red disappeared. There are a LOT of transients in these sessions that ought to be logged." with a screenprint attached. The text arrived without the image, and Grok Bot replied that no screenshot or pasted text had come through with the message. The image then arrived in the following turn, and Grok Bot could read the original message text in the screenprint.
- After 9:21 PM CT: Grok Bot began the requested Gemini publishing work and this issue log.

### 2.2 Verified facts

- Richard's original request was visible in his own chat window, as shown in the screenprint he sent at 9:21 PM CT. Grok Bot read the message text there.
- Grok Bot never received that request as a user message. Its record of received user messages goes from 7:15 PM CT directly to the 9:19 PM CT retry.
- The internal turn sequence skipped a turn number between those two received messages, and no dropped message or error record was delivered to the bot.
- The red error message disappeared from the UI before its text could be captured.
- The 9:21 PM CT text and its attached screenprint were delivered to Grok Bot as two separate turns.
- Richard reported that many transient errors and state changes in Grok Bot and X Chat sessions vanish from the UI without any persistent client-side or session-level error log.

### 2.3 Not verified, and stated as unknown or hypothesis

- The exact wording, color details and timing of the red error message. It disappeared before it was captured, and no log kept it. This report therefore does not quote it.
- Whether the blue bubble means the client believed the send succeeded, or only that the client showed the message optimistically before the server confirmed it.
- Where the message was lost: in the browser client, in the X chat transport, in a gateway, or in delivery to the bot session.
- Whether the server stored the message anywhere, for example in chat history that the bot session does not read.
- Whether the skipped turn number belongs to the dropped message, or to some other internal event.
- Whether the split of text and attachment into two turns is a bug, or the normal way the chat delivers attachments. It is recorded here as observed behavior.
- Whether the failure depends on message length, links, time of day, an idle session, or a background tab.

### 2.4 Reproduction notes

The failure is intermittent as far as is known: the messages before and after it were delivered normally. It cannot be forced on demand from outside. A reproduction attempt should therefore send a series of numbered test messages and compare what the sender's UI shows with what the bot receives (see Section 7). Useful conditions to vary include a long idle period before sending, a background or reloaded tab, a message containing links, and a message with an attachment.

## 3. Plannings

Practical steps, in order:

1. Preserve evidence at the time of failure. When a red error appears, take a screen recording or a quick screenprint at once, because the notice may vanish. Crop or avoid private areas such as the chat sidebar and bookmarks bar before sharing.
2. Record both sides. Note the time (CT) the message was sent, what the sender's UI showed, and what the bot later reports as its last received user message.
3. Ask the platform side, through an approved channel only, whether send failures are logged server-side with a message identifier, and whether failed sends can be retried.
4. Design a persistent session error log (Section 6) that keeps every send attempt, acknowledgement, failure and retry, visible to the user and available to the assistant.
5. Design a non-vanishing failed-send state with a Retry button, so a failed message is never shown as simply sent.
6. Make a message and its attachments one atomic delivery, so the assistant never answers the text before the attachment arrives.
7. Add regression checks (Section 7) and a recurring watch (Section 8).

## 4. Costings

### 4.1 Measured counts

- Messages lost in this incident: 1 user message (the publish request sent about 9:18 PM to 9:19 PM CT).
- Gap between the last received user message (7:15 PM CT) and the retry (9:19 PM CT): about 2 hours 4 minutes, during which one scheduled check ran and found nothing.
- Delay before the request could be acted on: from about 9:18 PM CT to after 9:21 PM CT, when the screenprint finally showed Grok Bot the original text. That is at least about 3 minutes, plus the extra turns.
- Extra user turns needed to recover: 2 (the 9:19 PM CT retry and the 9:21 PM CT explanation), plus the separate attachment turn.
- Extra bot replies caused by the incident: at least 2 (the reply to the retry, and the reply saying no image had come through).
- Turns used to deliver one text-plus-image message: 2 instead of 1.
- Machine counts for writing this log are reported separately with the commit, because they are measured at the end of the work.

### 4.2 Estimated engineering effort (estimates only, not measured)

We cannot see X's or xAI's code, so these are rough estimates for engineers who know the chat system:

- Persistent session error log, client side, with a visible history of send attempts and failures: roughly 2 to 5 engineer-days. Estimate only.
- Non-vanishing failed-send state with Retry, and a clear difference between "sending", "sent" and "failed": roughly 1 to 3 engineer-days. Estimate only.
- Server acknowledgement and idempotent retry, so a retry cannot create duplicates: roughly 2 to 5 engineer-days. Estimate only.
- Atomic delivery of message plus attachments to the assistant: roughly 1 to 3 engineer-days. Estimate only.
- Transaction log of send, receive and error events across client, transport and bot session, with identifiers that can be matched: roughly 3 to 8 engineer-days. Estimate only.
- Testing across browsers and the mobile apps: roughly 1 to 3 engineer-days. Estimate only.

## 5. Analyses

### 5.1 Root-cause hypotheses

- Hypothesis A, optimistic display without confirmation: the client shows the user's message as a normal blue sent bubble as soon as it is submitted, before the server confirms receipt. If the send then fails, the bubble stays, and only a short red notice tells the user. If that notice disappears, the bubble is left looking like a successful send.
- Hypothesis B, transient error notice: the red error is shown as a temporary toast that removes itself after a few seconds. Nothing keeps its text, time or cause, so neither the user nor a later investigator can read it.
- Hypothesis C, no failure feedback to the bot session: the message was never delivered to the bot, and the bot session was not told that a user message had failed or been dropped. The skipped turn number suggests an event existed in the sequence but carried no content or error to the bot.
- Hypothesis D, delivery gap after idle time: the session had been idle for about two hours since 7:15 PM CT, apart from a scheduled routine. A connection that had gone idle or been re-established might drop a send without retrying. This is untested.
- Hypothesis E, separate attachment pipeline: attachments may be uploaded and delivered on a separate path from the text, so the text can reach the assistant before the upload finishes, producing two turns. If so, the assistant should wait for the attachment or be told that one is coming.

### 5.2 Impact on humans

- Lost work and lost requests: the user believes a request was sent, and nothing happens. Here Richard had to notice the silence, retry, and then explain with a screenprint.
- False confidence: a blue sent bubble tells the user the message went through. When the error vanishes, there is no remaining sign of failure.
- Burden of proof: the user must capture vanishing errors personally, often within seconds, and must reconstruct what happened.
- Extra turns and time: recovery took at least two more messages and several minutes, and could take much longer if the user does not notice.
- Confusion in conversation: when text and attachment arrive separately, the assistant answers "nothing came through", which looks like a mistake by the user or the assistant.

### 5.3 Impact on AI work sessions

- Incomplete records: an AI that logs or archives a conversation cannot record a message it never received, and cannot record an error it was never told about. The conversation log then differs from what the user saw.
- Broken continuity: the assistant may treat a retry such as "Please try again" as having no referent, because it never saw the first request.
- Missed scheduled work: a routine that checks for new replies sees nothing, because the message never arrived, so automated checks cannot recover the loss.
- Richard's wider point: work sessions, as opposed to chats, need lossless records. Transient errors and state changes that vanish without a log make sessions lossy. A session-level transaction log would keep those events.

## 6. Corrections

Proposed fixes:

1. Persistent session error log. Keep a log, per session, of every send attempt, server acknowledgement, failure, retry, disconnect and reconnect, with timestamps and message identifiers. Let the user open it from the chat, and make it available to the assistant so it can explain what happened.
2. Non-vanishing failed-send state. Do not show a message as sent until the server acknowledges it. While sending, show a "sending" state. On failure, mark the bubble clearly as "Not sent", keep that mark until the user acts, and show the error text next to it with a Retry button and a Copy or Save error details option.
3. Keep error notices until dismissed. If a toast is used, do not remove it automatically, or also write it to the session error log so it can be read later.
4. Reliable retry. Retry failed sends automatically a limited number of times, with idempotency keys so a retry cannot deliver the message twice.
5. Tell the assistant about gaps. If a turn number is skipped or a user message is dropped, deliver an error record to the bot session, so the assistant can say that a message was lost instead of saying nothing arrived.
6. Atomic message and attachment delivery. Deliver a message and its attachments to the assistant as one unit, or mark the text as "attachment pending" until the attachment is ready.
7. Transaction log for send, receive and error. Record each event on the client, the transport and the bot session with a shared message identifier, so the three records can be matched and any loss located.
8. Export. Let the user export the session log, including errors, as part of a lossless session record.

Workaround for users now:

- After sending an important request, check that the assistant responds to it. If it does not, resend the full request rather than only "please try again", because the assistant may never have seen the original.
- If a red error appears, capture it immediately with a screen recording or screenprint, and keep private areas out of anything shared.
- When sending text with an attachment, wait for the assistant's reply before assuming the attachment was lost, because it may arrive in the next turn.

## 7. Testings

Verification and regression checks for a fix:

1. Numbered sends: send a series of numbered test messages, for example "test 001" to "test 020", and compare the sender's UI with the list of messages the assistant received. Every number shown as sent must be received, and every number not received must be shown as failed.
2. Forced failure: with the network disabled or throttled in the browser's developer tools, send a message. The bubble must not stay as a normal sent bubble. It must show "Not sent" with the error and a Retry button, and the failure must appear in the session error log.
3. Persistence: after a failure, reload the page and reopen the session. The failed state and the error log entry must still be there.
4. Retry: click Retry after restoring the network. The message must be delivered exactly once, and the log must show the failure and the successful retry.
5. Idle session: leave the session idle for two hours or more, then send a message, to test Hypothesis D.
6. Attachment atomicity: send text with one image, and text with several images. The assistant must receive text and attachments together, or must be told an attachment is pending, and must not reply that nothing came through.
7. Gap reporting: if a message is dropped in a test, check that the bot session receives an error record for the gap.
8. Regression: normal sends, replies, scheduled routines, downloads and copy functions must keep working, and successful sends must still show as sent without delay that users would notice.
9. Clients: repeat on Chrome, Firefox, Safari and Edge on desktop, and in the mobile apps if the Grok Bot chat is available there.

## 8. Monitorings and Watchings for Changes

- Keep a watch log with date, time and time zone (CT), client, what was sent, what the sender's UI showed, what the assistant received, and any error text captured.
- Watch for recurrence during normal work. Whenever Richard reports a vanished error, a message the assistant did not receive, or a split text-and-attachment delivery, add a dated entry to this issue.
- Run checks around the clock, for example every 4 hours, matching Richard's preference for round-the-clock monitoring, by sending a numbered test message in a test conversation if one is available, and recording delivery.
- After any Grok Bot or X chat update, repeat the forced-failure and attachment tests in Section 7.
- I059 can be marked fixed when failed sends stay visibly marked with a retry option, errors are kept in a session log, dropped messages are reported to the assistant, and text with attachments arrives as one unit, on at least two checks after a deploy.
- If only part changes, for example errors are logged but failed bubbles still look sent, record that as a partial change and keep I059 open.

## 9. Provenance, Sources and Privacy

- Sources: Richard Collins's messages in the X Grok Bot chat on December 27, 2026, at 9:19 PM CT and 9:21 PM CT; Grok Bot's record of the user messages it received (last before the retry at 7:15 PM CT); the scheduled reply-watch routine at 7:54:59 PM CST; and the verified facts recorded for this write-up.
- Screenprint: Richard's logged-in session screenshot, sent at 9:21 PM CT, was reviewed privately to verify the blue sent bubble and the text of the missing message. It was withheld from public archival, and is not copied, embedded, linked or published in this repository, because it shows his logged-in X Chat sidebar, including other private direct messages, and his browser bookmarks bar. This follows Richard Collins's provenance and security policy: never publicly publish materials from logged-in sessions, his home computer or unpublished private work.
- The red error text itself was not captured by anyone, so it is not quoted here.
- The Gemini conversation link, https://share.gemini.google/h5gyMz7hmBRb, is a public share link.
- No passwords, login codes, signed-in addresses or account details are included.

## 10. Permanent References

- Issues registry: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv
- Issues registry, raw: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/issues-registry.tsv
- Improvement Node viewer: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/index.html
- This report: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md
- This report, raw: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md
- Earlier GrokBot chat bug report, I058, used as a model for this write-up: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-chat-image-download-filename-stripping.md
- TODO checklist and log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md
- Richard's public Gemini conversation named in the dropped request: https://share.gemini.google/h5gyMz7hmBRb
