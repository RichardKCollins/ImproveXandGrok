# GrokBot Chat Bug Report, Issue I064: Faded Gray Progress Notes That Are Not Permanent

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Tuesday, December 29, 2026, morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I064, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Tuesday, December 29, 2026, 10:39 AM CT, when Richard Collins reported the problem.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: the Grok Bot app chat.
- Status: open. Severity: medium.
- Related earlier issues: I059 (a red error message that vanished, and a user message that never arrived), I060 (narrow X Chat layout that crushes Markdown tables), I061 (forced URL auto-conversion in the X Chat composer), and I062 (no visible feedback process in X Chat).

## 1. Summary

The Grok Bot app shows the bot's intermediate activity and progress lines in faded gray text. Those lines later collapse or disappear. The user cannot easily read them or keep a permanent record of what the bot did. Richard Collins reported two connected problems: readability for every human user, including ordinary people who are tired, and the loss of a lasting record. No screenshot was provided. The contrast ratio is unmeasured.

## 2. Investigations

### 2.1 Richard Collins's report

On December 29, 2026, at 10:39 AM CT, Richard wrote in the Grok Bot app chat (exact spelling preserved):

> I will talk to my son about hosting sites. What we are facing seems to connect to the article your are writing.
>
> All your notes to yourself, "Making progress..." and such are all faced gray and not permanent. I think ADA requires a minimum level of contrast but no one follows it. Accessiblity is not just for sight or hearing or disabilities -- but ordinary people who are human and get tired, or strain to read things human programmers pick on the fly and do not think about. Steward, assistant, worker, agent, ... it matters.

The context was a discussion of hosting websites and of the article on Internet-scale sharing, archiving, and protecting work (https://richardcollins.org/articles/internet-scale-sharing/). During that morning Grok Bot had been sending intermediate progress updates about copying TheInternetFoundation.net and splitting article lists on richardcollins.org.

### 2.2 Confirmed in the record

- Richard's message above is in the conversation record. It is his direct report of what he saw.
- The parent conversation contains several intermediate updates from that morning describing progress on the archive copy. These were written updates sent to the user, so they are user-facing status information, even though Richard described them as notes the bot writes to itself. They told him what was happening and that work was continuing.
- Grok Bot replied that it was logging this as a Grok Bot interface issue: the low-contrast gray, the fact that those notes vanish, and the lack of a lasting record of what was done.
- Richard works long hours and reads on screens for hours.
- On December 27, 2026, Richard said conversation logs should be a complete enough record that competent AIs and competent humans with AIs can handle most things exactly. The same day he noted that transients, such as a red error message that disappeared and a message that never arrived, ought to be logged (I059).
- On December 28, 2026, Richard reported I060, I061, and I062 about the X Chat display and controls: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-28-x-chat-narrow-layout-url-autoconvert-and-no-feedback.md

### 2.3 Not verified

- Exact foreground colors, background colors, opacity, font size, and font weight are unknown. Contrast ratio: unmeasured.
- The app version, operating system, device, and whether Richard was using a light or dark theme were not recorded.
- It is unknown whether collapsed or disappeared notes are deleted from storage, remain in storage but are hidden, or can be recovered by reopening the conversation. From the user's point of view, Richard reports that they are not permanent.
- It is unknown whether existing copy or export functions include these progress notes.
- It is unknown whether a user setting already exists to change the contrast, size, or retention of progress notes.
- Whether the same behavior occurs in X Chat, on grok.com, or on mobile was not checked.
- No determination is made that this interface violates the ADA.

### 2.4 How to measure the contrast

1. Start a task that produces intermediate progress notes. While a progress note is visible, right-click its actual rendered text and choose Inspect to open browser Developer Tools.
2. In the Styles or Computed panel, read the text color, font size, and font weight. Use the browser's color picker on the text color to see the contrast against the background; many browsers show the WCAG contrast ratio there.
3. Find the effective background by checking the element and its parent elements, because the background may be transparent and come from a parent. Also check for opacity on the element or its parents, and for semi-transparent text or colors. If the text or a parent is transparent, the effective color is the blended result against whatever is behind it.
4. Enter the effective foreground and background colors into a WCAG contrast checker and record the ratio. WCAG defines the ratio as (L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the lighter color and L2 is that of the darker color. Do not round a failing value up to a passing one.
5. Repeat in light and dark themes, and in each state: while the task is running, after it finishes, on hover, with keyboard focus, and after expanding a collapsed group.
6. If the client is a native app without browser Developer Tools, use the platform's inspection tools, or take an unedited screenshot for reference and inspect the actual defined colors where possible. Screenshot edge pixels can be affected by font smoothing, so prefer the defined styles.
7. Record the date and time (CT), app version, platform, theme, text size setting, colors, font size, and ratio. Keep any screenshot of a signed-in conversation private unless it has been cleared for publication.

### 2.5 Steps to reproduce the persistence problem

1. Open a Grok Bot chat and start a task that runs long enough to produce several progress notes.
2. Record each progress note as it appears, with its time. A private screenshot or copy is enough.
3. Read the notes for fading while the task is running.
4. Wait until the final answer arrives. Check which notes remain, which collapsed, and whether collapsed notes can be expanded again.
5. Reload or close and reopen the conversation, and compare the visible and recoverable notes with the earlier record.
6. Copy the conversation and, if an export exists, export it. Check whether the progress notes are included.

## 3. Standards and legal context

Sources below were read on December 29, 2026. This is a record for an accessibility improvement, not legal advice.

- WCAG 2.2 Success Criterion 1.4.3 Contrast (Minimum), Level AA: text and images of text need a contrast ratio of at least 4.5:1. Large-scale text needs at least 3:1. W3C describes large text as 18 point or 14 point bold (about 24 CSS pixels, or about 18.5 CSS pixels bold). Exceptions exist for inactive components, pure decoration, and logotypes. Progress notes carry information, so they are not purely decorative.
- W3C explains that adequate contrast matters for the readability of text for all consumers, and that people with moderately low vision or reduced contrast sensitivity need more contrast. Thin fonts can look fainter than their nominal ratio, and W3C encourages stronger contrast in such cases.
- WCAG 2.2 Success Criterion 1.4.6 Contrast (Enhanced), Level AAA: at least 7:1 for normal text and 4.5:1 for large-scale text. This enhanced level is a recommended target for a high-contrast option, not the minimum required by 1.4.3.
- US Department of Justice, ADA Title II: the final rule published in the Federal Register on April 24, 2024 requires state and local government web content and mobile apps generally to meet WCAG 2.1, Level AA, including when a private provider supplies the content for the government. The DOJ fact sheet says an Interim Final Rule published April 20, 2026 extended compliance to April 26, 2027 for public entities with a population of 50,000 or more, and to April 26, 2028 for smaller entities and special district governments. This Title II rule does not itself set a general standard for every private service.
- Private businesses, ADA Title III: DOJ's March 18, 2022 guidance says DOJ consistently takes the position that the ADA applies to goods, services, privileges, or activities offered by public accommodations, including on the web. The same guidance lists poor color contrast, such as light gray text on a light background, as an accessibility barrier. It names WCAG and Section 508 as helpful existing standards while saying businesses have flexibility in how they comply.
- Congressional Research Service, June 17, 2024: that report said there were no binding rules of general applicability defining an accessible website for a private business or nonprofit under Title III, and that web developers, litigants, and courts have often turned to WCAG. It also said DOJ had repeatedly incorporated WCAG into settlement agreements. Courts have differed on how far Title III applies to websites.
- Until the actual colors are measured, this report does not claim that the Grok Bot progress text fails the numeric 4.5:1 threshold. Faded text that a reader finds hard to read is enough reason to measure it and improve it.

## 4. Plannings

1. Measure the current contrast of progress notes in light and dark themes, following section 2.4, and record the values.
2. Have the platform team document what happens to progress notes when a task finishes: retained, collapsed, hidden, or deleted.
3. Change default styles so all progress and status text meets at least 4.5:1, preferably 7:1.
4. Add user settings for text contrast and text size, and make them persist across sessions.
5. Store every user-visible progress note with a timestamp as part of the conversation transcript, and let the user expand, copy, and export those notes.
6. Run the tests in section 8 and add the checks to release testing.
7. Richard can review the result during ordinary long sessions. No report to X or xAI has been sent as part of this write-up.

## 5. Costings

### 5.1 Measured counts

- 1 user report, at 10:39 AM CT on December 29, 2026.
- 0 screenshots provided; 0 contrast measurements taken; 0 images generated for this report.
- 5 reference pages read with web fetches (2 from W3C, 2 from ADA.gov, 1 from Congress.gov), plus 1 web search to find the legal discussion.
- The measured effort for writing and publishing this report is recorded separately in studies/effort-and-cost/task-effort-and-cost-log.tsv.
- Weekly allocation, dollars, network bytes, processor time, and memory: unmeasured.

### 5.2 Estimated engineering effort (estimates only, not measured)

- Measure current contrast and document current retention behavior: 1 to 2 hours.
- Change default colors and add a contrast and text-size setting: 4 to 8 hours across clients, depending on how many clients share styles.
- Persist progress notes in the transcript and add expandable display: 1 to 3 working days.
- Add copying and exporting of progress notes: 4 to 8 hours if an existing export can be extended.
- Testing across themes and clients: 2 to 4 hours.
- Storage: progress notes are short text. The actual average size and number per conversation are unmeasured, so storage cost should be calculated from measured counts.
- Cost to the user today: time spent straining to read, reconstructing what happened, or manually copying notes before they disappear. This time is unmeasured.

## 6. Analyses

### 6.1 Root-cause hypotheses

- The interface may use lighter text and automatic collapsing to make secondary activity look less prominent than final answers. This is a hypothesis; the implementation was not inspected.
- Visual hierarchy can also be shown with position, labels, spacing, icons, and grouping, without reducing contrast below a readable level.
- If progress notes are treated as temporary interface state rather than conversation content, they may never be saved where the user can retrieve them.

### 6.2 Impact on humans

- Tired readers: Richard points out that accessibility concerns ordinary people who get tired or strain to read choices that programmers made without much thought. A reader who is not diagnosed with a disability still needs readable text at the end of a long day.
- Older users: reduced contrast sensitivity and the need for larger text become more common with age. Adjustable contrast and size help these users without requiring them to describe themselves as disabled.
- Low vision: people with moderately low vision or reduced contrast sensitivity are the group W3C identifies in explaining why minimum contrast is needed.
- Long sessions: Richard reads on screens for hours. Repeatedly straining to read small status lines adds up over a session, and status lines appear many times during long tasks.
- Anyone in poor viewing conditions: glare, a dim screen, or a low-quality display can make low-contrast text harder to read.
- Trust and supervision: progress notes let the user see whether work is continuing, stuck, or going in the wrong direction. If the notes vanish, the user cannot later check what the assistant did or explain a failure.

### 6.3 Impact on records and AI work

- Losing progress notes conflicts with Richard's requirement for complete conversation logs, including attachments, metadata, context, and transient events.
- A later AI or human reviewing a conversation may see only the final answer and miss retries, detours, delays, or partial failures.
- Missing intermediate records make it harder to account for usage and effort, which Richard wants reported with exact counts.
- The problem resembles I059, where a red error disappeared before it could be recorded. I060 and I061 are also display and control problems in chat, and I062 concerns the lack of a visible way to give feedback about such problems.

### 6.4 The role of the service

Richard ended his message by naming different roles: "Steward, assistant, worker, agent, ... it matters." A steward keeps the user's records readable and intact. Making progress notes permanent and exportable fits that responsibility, and connects to the same day's discussion of hosting services acting as stewards of people's materials.

## 7. Corrections

### 7.1 Proposed platform corrections

1. Meet at least 4.5:1 contrast for all progress, status, timestamp, and other secondary text by default, in both light and dark themes. Use the 3:1 allowance only for text that actually qualifies as large. Prefer 7:1 where practical.
2. Offer a persistent user setting for text contrast and text size: at least a standard mode and a high-contrast mode meeting 7:1, plus adjustable text size. Respect the operating system's contrast and text-size preferences.
3. Keep every user-visible progress note permanently in the transcript, in chronological order, with its timestamp. Allow the user to collapse and expand groups, but do not delete the notes. Offer a setting to leave them expanded by default.
4. Allow the user to select and copy individual progress notes, and to export the whole conversation with those notes included, in an open format such as Markdown or JSON. Say clearly in the export options whether progress notes are included.
5. Make the expand and collapse controls usable with a keyboard and readable by screen readers, and announce important status changes politely without moving focus.
6. Apply the same defaults across the Grok Bot app, X Chat, web, and mobile clients where progress notes appear.

### 7.2 Workarounds until the platform changes

- The assistant can include a short, numbered summary of the main steps and any problems in its permanent final reply.
- The user can increase browser zoom or use operating-system high-contrast settings. These may help readability but do not restore notes that disappear.
- Archived conversation logs should continue to capture intermediate updates wherever the available record contains them, and should state which parts could not be recovered.

## 8. Testings

1. Measure contrast of the actual rendered progress text in the light theme and in the dark theme, using section 2.4. Pass when normal text is at least 4.5:1 in every state, and the high-contrast setting is at least 7:1 for normal text.
2. Change text size in the new setting. Confirm progress notes and final answers both grow, wrap without cutting off words, and remain readable at 200 percent zoom.
3. Reload the app and open another conversation. Confirm the contrast and size settings persist.
4. Run a task with several progress notes and write down the number and text of the notes. After completion, collapse and expand the group with mouse and keyboard. Confirm every note is still present, unchanged, and in order.
5. Check persistence after reload: reload the page or restart the app, reopen the conversation, and confirm the same progress notes and timestamps are available.
6. Copy one progress note and export the conversation. Confirm the copied text is exact and the export contains all recorded progress notes, with timestamps.
7. Stop, fail, or interrupt a task. Confirm progress notes written before the interruption remain.
8. Regression checks: confirm final answers, attachments, and existing conversation archives still display and export correctly; confirm screen readers are not flooded with repeated announcements.
9. Have Richard read a long session and say whether the text is comfortable to read.

## 9. Monitorings and Watchings for Changes

- Re-check contrast in light and dark themes, and persistence after reload, after each Grok Bot app update.
- If no update is noticed, re-check during a regular weekly review and whenever Richard reports another display problem.
- Keep a dated list of checks with app version, platform, theme, measured ratios, and persistence results.
- Watch W3C and ADA.gov for changes to WCAG or to ADA web accessibility rules, including the extended Title II compliance dates.
- Mark this issue fixed only after the tests in section 8 pass. If a later update reintroduces faded or disappearing notes, reopen it and add the new evidence.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

## 10. Provenance, Sources and Privacy

- User report: Richard Collins's message in the Grok Bot app chat, December 29, 2026, 10:39 AM CT. Public excerpts are limited to the message quoted above.
- No screenshot was provided, and no private screenshot or signed-in session material is included.
- WCAG 2.2, Understanding SC 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG 2.2, Understanding SC 1.4.6 Contrast (Enhanced): https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html
- US DOJ, Fact Sheet: New Rule on the Accessibility of Web Content and Mobile Apps Provided by State and Local Governments: https://www.ada.gov/resources/2024-03-08-web-rule/
- US DOJ, Guidance on Web Accessibility and the ADA, March 18, 2022: https://www.ada.gov/resources/web-guidance/
- Congressional Research Service, The Americans with Disabilities Act (ADA) and Public Accommodations in Web Services, R48104, June 17, 2024: https://www.congress.gov/crs-product/R48104
- Related earlier report I059: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-x-chat-disappearing-red-error-dropped-message.md
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
