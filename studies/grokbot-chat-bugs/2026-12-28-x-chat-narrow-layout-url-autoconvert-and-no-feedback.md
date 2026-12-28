# GrokBot Chat Bug Report, Issues I060, I061 and I062: Narrow X Chat Grok Bot Layout That Crushes Tables, Forced URL and `localhost` Auto-Conversion in the Composer, and No Visible Feedback Process

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Monday, December 28, 2026, morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue IDs: I060, I061 and I062, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv
- Date and time: Monday, December 28, 2026, about 8:09 AM CT, when Richard Collins reported the problems and attached a screenprint of his X Chat Grok Bot window. This write-up was prepared the same morning.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation
- Investigator and writer: Grok Bot
- Surface: the Grok Bot chat inside X Chat (x.com/i/chat/bots/...), which Richard uses to work with Grok Bot
- Status: open. Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Standing rule behind this write-up: on December 27, 2026, Richard Collins said, "Yes, any time we find a bug or improvement or possible issue on X or XAI or Grok - log it carefully, write it up so any competent AI or competent human using the system can handle it as well as you might if you did the investigations, plannings, costings, analyses, corrections, testings, monitorings and watchings for changes, yourself." This report is organized to match that request and the seven required parts: investigations, plannings, costings, analyses, corrections, testings, and monitorings and watchings for changes.
- Related earlier issues: I046 (long bare URLs truncated in the narrow chat panel), I050 (fenced code blocks force sideways scrolling), I037 to I039 (feedback and support channels), and I059 (a sent message shown as sent but never delivered, with a vanishing red error).

## 1. Summary

On Monday morning, December 28, 2026, about 8:09 AM CT, Richard Collins asked Grok Bot whether anything was outstanding for him to look at or decide. Grok Bot answered with a three-column Markdown table of four older open items. Richard replied: "That is much worse. Look at my screen in X Chat Grokbot. There is no "full width, hide panels capability. I would have to switch to grok.com/grokbot". He attached a screenprint of his window.

His message continued: "I there ANY WAY to turn OFF that auto convert urls?  I type grok.com  and it intermediately forces a "url preview" or type localhost and it forces font and color change. This is an interface where the designers are guessing and then giving up guessing because they never talk to the users at all.  No conversation, no visible process for feedback."

Three separate issues were logged from this one report:

- I060, layout: in X Chat the left navigation rail and the Chat list take about half of the window, there is no control to hide those panels or switch to full width, and the bot reply bubble is capped at a narrow width. The three-column table was crushed so that its first column was about 5 characters wide and words broke in the middle of letters, for example "X home scree n layout", "Tranc o top- 100 surve y" and "Last 2 older X article s".
- I061, composer auto-conversion: typing a bare domain such as grok.com in the X Chat input box immediately forces a URL preview, and typing `localhost` immediately forces a font and color change, a link-style treatment. Richard knows of no setting to turn this off. Earlier on December 28, 2026 he had also said he could not get the editor to leave `localhost` alone and that `localhost` is NOT a link.
- I061, follow-up about 8:16 AM CT: Richard reported that typing `$Regi`, or similar `$`-prefixed semantic tags such as `$Registry`, `$Image` and `$Table`, in the X Chat composer forces a popup, X's cashtag (ticker) autocomplete popup, right inside the input box. He noted that there is no visible list of the active composer triggers and auto-conversions, no way to shut any of them off, no way to add user-defined tags or shortcuts, and, linking back to I060, no way to get more space on the screen. A plain colon-suffixed label such as `Registry:` works as a visual tag without colliding with the composer, whereas `$Regi` triggers the forced popup.
- I062, feedback: Richard sees no conversation with the designers and no visible in-product process for reporting interface friction from inside X Chat.

## 2. Investigations

### 2.1 Timeline of observed events (all times America/Chicago, CT, UTC-6, Monday, December 28, 2026)

- Before about 8:09 AM CT: Richard asked (t409u), "Is there anything outstanding that I need to look at or that you want me to decide?  Already your brief summaries in contionous prose are nearly impossible to parse an understand. Structures like sortable queryable tables, forms, menus, selectors, diagrams are used because they account (somewhat ) for human memory, eyesight, tiredness and sheer size."
- About 8:09 AM CT: Grok Bot replied with a three-column Markdown table (Item, Current state, Decision needed) listing four older open items: the Dec 26 audit X post, the X home screen layout, the Tranco top-100 survey, and the last 2 older X articles.
- About 8:09 AM CT: Richard replied (t410u) that the table was "much worse", asked Grok Bot to look at his screen, said there is no full-width or hide-panels capability and that he would have to switch to grok.com/grokbot, asked whether there is ANY WAY to turn off the automatic URL conversion, described the grok.com preview and the `localhost` font and color change, and said there is no conversation with designers and no visible process for feedback. He attached a screenprint.
- After that: Grok Bot agreed not to put Markdown tables in chat again, said it knows of no X Chat setting to turn off URL conversion, URL preview cards or `localhost` styling and no button to hide the left chat list, restated the four items as short numbered lines, and said it would log these interface issues while keeping the screenprint private.
- About 8:16 AM CT: Richard reported a further composer behavior for I061. Typing `$Regi`, or similar `$`-prefixed tags such as `$Registry`, `$Image` and `$Table`, forces X's cashtag autocomplete popup inside the input box. He noted that the interface shows no list of its active composer triggers and auto-conversions, offers no way to shut any of them off or to add user-defined tags or shortcuts, and, as in I060, gives no way to get more space on the screen. He noted that plain `Registry:` works as a visual tag without colliding with the composer.

### 2.2 Verified facts

- The screenprint was reviewed privately by Grok Bot. It shows the X Chat window with the left X navigation rail, the Chat list panel, and the Grok Bot conversation on the right.
- In the screenprint the left rail and Chat list together take roughly the left 40 percent of the browser window, and the conversation pane takes the rest. No collapse, hide-panels or full-width control is visible in the conversation header, which shows search, call and more-options icons.
- The bot reply bubble does not use the full width of the conversation pane. There is empty space to its right.
- Inside the bubble, the table is drawn with visible column borders. The first column is about 5 characters wide. The visible breaks include "X", "home", "scree", "n", "layout" on separate lines; "Tranc", "o top-", "100", "surve", "y"; and "Last 2", "older", "X", "article", "s". The second and third columns wrap at word boundaries and stay readable.
- The composer at the bottom of the screenprint contains the text "That is much worse." It does not show a URL preview or a styled `localhost`, because neither was typed in the composer at the moment of the screenprint.
- Richard reported directly that typing grok.com forces a URL preview and typing `localhost` forces a font and color change, and that he knows of no way to turn this off.
- Richard reported directly that he sees no conversation with designers and no visible process for feedback.
- Follow-up, about 8:16 AM CT, reported directly by Richard: typing `$Regi` in the X Chat composer forces a popup right inside the input box. The popup is X's cashtag (ticker symbol) autocomplete, which normally suggests stock symbols after a `$`. Similar `$`-prefixed semantic tags, such as `$Registry`, `$Image` and `$Table`, trigger the same popup.
- Follow-up, about 8:16 AM CT, reported directly by Richard: the interface shows no visible list of which composer triggers and auto-conversions are active, gives no way to shut any of them off, gives no way to add user-defined tags or shortcuts, and gives no way to get more space on the screen (see I060).
- Follow-up, about 8:16 AM CT: a plain colon-suffixed label such as `Registry:` works as a visual tag and does not collide with the composer, while `$Regi` triggers the forced popup.

### 2.3 Not verified, and stated as unknown or hypothesis

- Whether X Chat has a hidden setting, keyboard shortcut or account preference that turns off URL previews or hostname styling. Grok Bot did not find one, and Richard asked whether any way exists. This is recorded as "no known setting", not as proof that none exists anywhere.
- Whether grok.com/grokbot gives a wider layout. Richard said he would have to switch there; Grok Bot did not compare the two layouts side by side for this report.
- The exact CSS rules that set the bubble width and the table column widths, and whether the first column is sized by its shortest content, by equal division, or by a minimum.
- Whether the URL preview appears while typing, after a space, or after sending. Richard wrote "intermediately", which is read here as "immediately".
- Whether the `localhost` change makes `localhost` a clickable link, or only changes its font and color. Richard described a font and color change.
- Whether the same behavior appears in the X mobile apps, in other browsers, or in direct messages with people rather than with Grok Bot.
- Whether X or xAI has an internal feedback channel that is simply not shown in X Chat.

- Whether the cashtag popup appears after `$` plus any letters, or only for some letter sequences, and whether it appears in the X mobile apps.
- Whether the popup changes the text that is sent, for example by inserting a ticker symbol, or only covers part of the input while typing.
- Grok Bot did not reproduce the `$Regi` popup itself in this update. It is recorded as Richard's direct report.

### 2.4 Reproduction notes

- I060: open the Grok Bot chat in X Chat on a desktop browser. Ask for, or paste, a reply containing a three-column Markdown table with short text in the first column and longer text in the others. Observe the panel widths, look for a hide-panels or full-width control, and note where words in the first column break.
- I061: click into the X Chat message composer and type grok.com without sending. Note whether a URL preview appears. Clear it, then type `localhost` and note any font or color change. Look in the chat settings and the more-options menu for any switch that disables these.
- I061, cashtag popup: click into the X Chat composer and type `$Regi` without sending. Note whether the cashtag autocomplete popup appears inside the input box, and whether it can be dismissed without changing the text. Clear it, then type `Registry:` and note whether any popup appears. Look for any visible list of composer triggers, any switch to turn them off, and any way to add user-defined tags or shortcuts.
- I062: look in the Grok Bot conversation header, the more-options menu and the chat settings for any visible way to report an interface problem or reach the designers.

## 3. Plannings

Practical steps, in order:

1. Keep the evidence private. The logged-in screenprint stays withheld. Any future public evidence should be a cropped capture that shows only the conversation bubble and composer, with no sidebar, contacts, browser tabs or bookmarks.
2. On Grok Bot's side, avoid the failure now: use short numbered lines in X Chat instead of Markdown tables, and put sortable or queryable tables on full-width pages. Write `localhost` as plain code text.
2a. On Grok Bot's side, when writing semantic tags for Richard in X Chat, prefer plain colon-suffixed labels such as `Registry:`, `Image:` or `Table:` over `$`-prefixed tags such as `$Registry`, which open the cashtag popup while he types.
3. Prepare, but do not send, a short description of I060, I061 and I062 for Richard to review, in case he later wants to send feedback through an approved channel.
4. Propose layout controls (Section 6.1), composer controls (Section 6.2) and a visible feedback path (Section 6.3).
5. Add regression checks (Section 7) and a recurring watch (Section 8).

## 4. Costings

### 4.1 Measured counts

- Table columns in the reply that was crushed: 3. Data rows: 4.
- Approximate width of the crushed first column in the screenprint: about 5 characters.
- First-column labels broken mid-word: 3 of the 4 data rows ("X home screen layout", "Tranco top-100 survey", "Last 2 older X articles").
- Issues logged from this report: 3 (I060, I061, I062).
- Screenprints attached by Richard: 1, reviewed privately and withheld.
- Follow-up observations added to I061 on Dec 28, 2026, about 8:16 AM CT: 1 report, covering the `$Regi` cashtag popup, the missing list and controls for composer triggers, and the `Registry:` comparison.
- Composer triggers now recorded for I061: 3 kinds (bare domain such as grok.com, the hostname `localhost`, and `$` followed by letters such as `$Regi`).
- Machine counts for writing this log are reported separately with the commit, because they are measured at the end of the work.

### 4.2 Estimated engineering effort (estimates only, not measured)

We cannot see X's or xAI's code, so these are rough estimates for engineers who know the chat system:

- A hide-panels or full-width toggle for the conversation, with the choice remembered: roughly 2 to 4 engineer-days. Estimate only.
- Table layout that keeps a minimum readable column width, wraps at word boundaries, and scrolls sideways inside the bubble instead of breaking words: roughly 1 to 3 engineer-days. Estimate only.
- A user setting to turn off URL previews and automatic link styling in the composer, and to exclude hostnames such as `localhost` from link detection: roughly 1 to 3 engineer-days. Estimate only.
- A visible list of active composer triggers, with a switch for each, and user-defined tags or shortcuts: roughly 2 to 4 engineer-days. Estimate only.
- A visible "report a problem" or feedback entry in the chat, with a record the user can see: roughly 2 to 5 engineer-days. Estimate only.
- Testing across browsers, window sizes and the mobile apps: roughly 1 to 3 engineer-days. Estimate only.

## 5. Analyses

### 5.1 Root-cause hypotheses

- I060, hypothesis A: the X Chat layout gives fixed space to the navigation rail and the Chat list, and the message bubble has a maximum width chosen for short chat messages. Tables then divide a narrow bubble among columns, and a column can shrink below the width of its words, so the browser breaks words between letters.
- I060, hypothesis B: the table renderer has no minimum column width and no horizontal scrolling, and uses break-anywhere wrapping.
- I061, hypothesis A: the composer runs link detection that treats any bare domain with a known ending, and the hostname `localhost`, as a link, and shows a preview or link styling at once. The detection does not know whether the writer means a link, a name, or a technical term.
- I061, hypothesis B: previews and styling are designed for social posts, where a preview is often helpful, and were carried into a working chat where the user writes about addresses as text.
- I061, hypothesis C: the composer treats `$` followed by letters as the start of a cashtag, the stock-ticker notation used in X posts, and opens ticker autocomplete. It cannot tell a ticker from a semantic tag such as `$Registry`, `$Image` or `$Table`, so a notation meant for markets collides with structured writing.
- I062, hypothesis A: feedback routes that once existed, such as the X Bugs and Feedback community (I038), were removed or automated (I039), and no replacement was placed inside X Chat.

### 5.2 Impact on humans

- Structured replies that should help memory, eyesight and tiredness, such as tables, become harder to read than prose, because words are split across lines.
- Richard cannot widen the chat without leaving X Chat for another site.
- While typing, the composer changes what he wrote into a preview or link style without asking, and he cannot turn it off.
- Typing a `$`-prefixed tag opens a popup inside the input box, which interrupts writing and can cover the text. Because no list of triggers is shown, the writer finds each trigger only by running into it.
- Without a visible feedback path, interface problems are reported only indirectly, through the assistant or public posts, and the user cannot see whether anyone read them.

### 5.3 Impact on AI work sessions

- An assistant that formats answers as Markdown tables cannot know how narrow the reader's bubble is, so a well-meant table can arrive unreadable.
- Automatic link styling of `localhost` conflicts with Richard's instruction that `localhost` is NOT a link, and can make technical text look like a web address.
- `$`-prefixed markers that Richard discussed for an extended, lossless Markdown, such as `$Image`, `$Table` and `$Registry`, collide with the cashtag popup while typing in X Chat. Plain labels ending in a colon, such as `Registry:`, avoid that collision.
- Conversation logs and archives that copy rendered chat text may carry the broken line wraps, which makes later reading and searching harder.

## 6. Corrections

### 6.1 I060, layout

- Add a visible control to hide the left navigation rail and the Chat list, and a full-width mode for the conversation, remembered per user.
- Let the bot reply bubble use the available width of the conversation pane, especially for tables, diagrams and long prompts.
- Give table columns a minimum readable width, wrap only at word boundaries, and let a wide table scroll sideways inside its own area rather than breaking words.
- Workaround in use now: Grok Bot writes short numbered lines in X Chat and puts real sortable tables on full-width web pages.

### 6.2 I061, composer auto-conversion

- Add a setting to turn off URL previews and automatic link styling while typing in the composer.
- Do not treat `localhost` as a link, and let the writer mark text as literal.
- Show any preview only after the message is sent, or only when the writer asks for it.
- Do not open the cashtag popup for `$`-prefixed words in the Grok Bot chat composer, or open it only when the writer asks for ticker suggestions.
- Show a visible list of the active composer triggers and auto-conversions, with a switch to turn each one off, and let users add their own tags or shortcuts.
- Workaround for tags: write a plain colon-suffixed label such as `Registry:` instead of `$Regi` or `$Registry`. It works as a visual tag and does not trigger the popup.
- Workaround: none known in X Chat. Writing `localhost` as code text helps in rendered replies, but does not control the composer.

### 6.3 I062, feedback

- Put a visible "report a problem" or "feedback" entry in the Grok Bot chat, and show the user that the report was received.
- Publish a visible process for how interface feedback is read, grouped and answered.

## 7. Testings

- I060: at desktop widths of about 1280, 1440 and 1920 pixels, send a three-column table and check that no word is broken between letters, that the first column is readable, and that a hide-panels or full-width control exists and works. Check that hiding panels does not lose the draft in the composer.
- I061: type grok.com and `localhost` in the composer and record whether a preview or style change appears. Turn the proposed setting off and check that neither appears, and that real links still work when the setting is on.
- I061, cashtag popup: type `$Regi`, `$Registry`, `$Image` and `$Table` in the composer and record whether the popup appears. Type `Registry:` and check that no popup appears. With the proposed switches off, check that no popup, preview or styling appears, and that ticker suggestions still work in ordinary X posts when they are on.
- I062: check that a feedback entry is visible from the Grok Bot conversation within one or two clicks, and that a submitted report gets a visible acknowledgement.
- Regression: check that ordinary short messages, images and links still display as before, and that direct messages with people are not broken by the layout change.

## 8. Monitorings and Watchings for Changes

- Re-check I060 whenever Grok Bot sends a structured reply in X Chat, and note whether tables, panels or bubble width have changed.
- Re-check I061 when Richard next types a bare domain or `localhost` in the composer, and record what happens.
- Re-check I061 when `$`-prefixed tags are next typed in the composer, and record whether the cashtag popup still appears and whether any list or switch for composer triggers has been added.
- Re-check I062 for any new feedback entry in X Chat or any restored public feedback channel.
- If only part changes, for example tables wrap better but there is still no full-width control, record that as a partial change and keep the issue open.
- Watch about every 4 hours is not needed for these interface issues; a check whenever the chat is used, and a review during the daily log, is enough. Record any change with the date and time in CT.

## 9. Provenance, Sources and Privacy

- Sources: Richard Collins's messages in the X Grok Bot chat on December 28, 2026, about 8:09 AM CT (t409u and t410u); Grok Bot's table reply just before t410u; and Grok Bot's private review of the attached screenprint.
- Screenprint: Richard's logged-in X Chat screenprint, attached about 8:09 AM CT, was reviewed privately to verify the panel layout, the narrow reply bubble and the crushed table. It was withheld from public archival, and is not copied, embedded, linked or published in this repository, because it shows his logged-in X Chat sidebar and contacts, his browser tabs and his bookmarks bar. This follows Richard Collins's provenance and security policy: never publicly publish materials from logged-in sessions, his home computer or unpublished private work. No contact names, browser tabs or bookmarks from it are listed here.
- The composer behavior in I061 is Richard's direct report. The screenprint does not show it.
- The follow-up about the `$Regi` cashtag popup, the missing list and controls for composer triggers, and the `Registry:` comparison is Richard's direct report from about 8:16 AM CT on December 28, 2026. No new screenprint of the popup was reviewed for this update.
- The chat address is written as x.com/i/chat/bots/... without the conversation identifier.
- No passwords, login codes, signed-in addresses or account details are included.

## 10. Permanent References

- Issues registry: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv
- Issues registry, raw: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/issues-registry.tsv
- Improvement Node viewer: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/index.html
- This report: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-28-x-chat-narrow-layout-url-autoconvert-and-no-feedback.md
- This report, raw: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/grokbot-chat-bugs/2026-12-28-x-chat-narrow-layout-url-autoconvert-and-no-feedback.md
- Earlier GrokBot chat bug report, I059: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md
- Earlier GrokBot chat bug report, I058: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-chat-image-download-filename-stripping.md
- TODO checklist and log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md
