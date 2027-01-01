# Grok Bot Issue I073: Weekly Usage Notice Omits Unused Prepaid Credits and Promotes Buying More or Upgrading

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Thursday, December 31, 2026, afternoon CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I073, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: error report, concerning a misleading billing and usage notice.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Published article: Grok Bot Article #18, [A Grok Bot Usage Notice Urged Buying More Credits While $50 in Prepaid Credits Sat Unused](https://richardcollins.org/articles/grokbot-usage-notice-prepaid-credits/).
- Date and time: Thursday, December 31, 2026, 1:37 PM CT.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: the Grok Bot conversation in X Chat (x.com/i/chat), using Chrome on Linux.
- Status: open. Severity: medium. Workaround: check the Usage page, or ask Grok Bot for the current usage and credit balance, before buying anything.
- Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Related earlier issues: I032 (usage metering gives little detail), I064 (faded gray Grok Bot progress notes that are not permanent), and I062 (no visible conversation with designers or feedback process).

## 1. Summary

On December 31, 2026, at 1:37 PM CT, Grok Bot in X Chat showed Richard Collins a notice above the input box saying he had used 90% of this week's usage and should "Increase usage to keep your Bots working." The notice offered "Buy Credits" and a prominent black "Upgrade" button. Richard had already bought $50 of credits the day before, and all $50 remained. At 1:37 PM CT, Grok Bot's usage report showed that after the included weekly usage ran out, Grok Bot would keep working and be paid from those credits.

Richard asked, "I already bought $50 credit. Is it scamming me?" Nothing in this record indicates that this notice was a scam or that any extra charge occurred. The notice was nevertheless misleading because it omitted the credit balance and described a need to increase usage when no purchase was needed for work to continue. Richard then asked Grok Bot to log it as an error and asked what the reminder should have done instead.

## 2. Investigations

### 2.1 Richard Collins's turns

- December 31, 2026, 1:37 PM CT, Richard wrote, with a screenshot:

> I already bought $50 credit. Is it scamming me?

- Richard had bought the $50 of credits on December 30, 2026.
- Later, Richard wrote:

> Then log it as an error. What should that reminder bot have done instead?

### 2.2 Exact text and appearance of the notice

The notice appeared directly above the input box, as a white rounded box. It had:

- A red gauge icon.
- Title, in black text: "You've used 90% of this week's usage."
- A close control (×) at the upper right.
- Second line, in smaller gray text: "Resets Sat, Jan 2 at 6:25 PM. Increase usage to keep your Bots working."
- Two buttons at the lower right: "Buy Credits", with black text on a light gray background, and "Upgrade", with white text on a black background. "Upgrade" is the most visually prominent button.

![Cropped screenshot of the Grok Bot pane in X Chat on December 31, 2026, showing the weekly usage notice with Buy Credits and Upgrade buttons](assets/2026-12-31-I073-usage-notice-grokbot-pane-crop.png)

The published image is a crop of the Grok Bot pane. It excludes the X Chat list, the browser tabs, the address bar, and the bookmarks. The visible conversation inside the crop concerns correcting the terms used for AI conversations. The input box contains Richard's question, still unsent in the screenshot.

### 2.3 What Grok Bot's usage report said

At 1:37 PM CT, Grok Bot reported the following usage information:

- Plan: Premium.
- Weekly usage limit: 90.1% used, shared with the other apps on the plan.
- Reset: Saturday, January 2, 2027, at 6:25 PM CT.
- Additional usage credits remaining: $50, all of the credit Richard had bought.
- After the included usage runs out, Grok Bot keeps working and the further usage is paid from credits.

Grok Bot told Richard that the banner appears generally near the limit and does not account for credits already held, and that both numbers are visible on the Usage page, grokbot://app/v1/settings?id=usage.

### 2.4 Differences between the notice and the usage report

- The notice gives the percentage of weekly usage and the reset time, which agree with the usage report. The notice rounds 90.1% to 90%. The reset time in the notice has no time zone label.
- The notice does not mention the $50 credit balance.
- "Increase usage to keep your Bots working" implies that the bots will stop unless the user increases usage. According to the usage report, they would continue on the existing credits.
- Both action buttons lead toward spending money: buying credits or upgrading. Neither is a link that simply explains the current usage.
- The notice does not say that the weekly limit is shared with other apps on the plan.
- The notice does not link to a breakdown showing which conversations, tasks, or apps used the weekly allowance.
- Grok Bot had just mentioned that the previous night's survey, archiver, and logging had taken a good share of the week. The notice itself gave no such breakdown.

### 2.5 Accessibility

- Richard has a standing complaint about faded gray and disappearing status text. On December 29, 2026, he said accessibility is not only for disabilities but for ordinary tired people straining to read choices (see I064).
- In this notice, the second line is gray. Its main text color in the screenshot is RGB 102, 102, 102 (#666666) on white (#FFFFFF), a contrast ratio of about 5.74:1. The black title on white is about 21:1.
- The second line therefore meets the WCAG 2.2 minimum of 4.5:1 for normal text (SC 1.4.3), but not the enhanced 7:1 level (SC 1.4.6). It is still smaller and lighter than the title, and it carries the information about what happens next.
- Separately, the same screenshot shows Grok Bot's progress note "Working on it..." in much lighter gray. Its darkest pixels are about RGB 161, 161, 170 on white, a contrast ratio of about 2.56:1, below 4.5:1. This is further evidence for I064.
- Near the top of the pane, the conversation text also fades out as it passes under the "Grok Bot" header.
- These contrast values were calculated from screenshot pixels using the WCAG relative-luminance formula. The underlying style rules were not inspected. A single still image cannot show whether the notice or the progress note later disappears.

### 2.6 Not verified

- The internal code that generates the notice was not inspected. It is not directly confirmed whether every user sees the same notice or at which thresholds it appears.
- The destinations of "Buy Credits" and "Upgrade" were not opened or recorded.
- It was not checked whether the same notice appears in the Grok Bot app, on mobile, or in other apps sharing the plan.
- No information was recorded about whether credits expire.
- The screenshot and the usage report come from the same minute; no separate billing statement was examined for this write-up.

### 2.7 Steps to reproduce

1. Use an account on a plan with a weekly usage limit, and have unused additional credits. Do not spend money solely to reproduce this; use a test account or simulated billing data.
2. Bring the account's weekly usage near or to 90%, or simulate that state.
3. Open a Grok Bot conversation in X Chat.
4. Read the notice above the input box and compare it with the Usage page.
5. Record the exact wording, buttons, credit balance, and what the account says will happen after the included usage runs out. Do not click a purchase or upgrade button.

No new live reproduction was performed for this report.

## 3. Plannings

1. Record the issue with the cropped evidence, and make it available in the issue viewer.
2. Change the notice so that it reads both the included weekly usage and the current credit balance from the same account data that Grok Bot and the Usage page use.
3. Define separate, plain wording for each state: credits available, credits low, no credits, and credit information unavailable.
4. Make "View usage details" the primary action, leading to the usage breakdown by app, conversation, and task.
5. Show purchase and upgrade options only when relevant, and never as the primary action when the user already has sufficient credits.
6. Use dark, high-contrast text for every line, keep the notice readable, and make it accessible by keyboard and screen reader.
7. Test the states listed in section 7 across X Chat and the other Grok Bot surfaces.
8. Re-check around the next weekly reset and at later usage warnings until the issue is resolved.

## 4. Costings

### 4.1 Measured counts

- Credit purchase, as reported by Richard: $50 on December 30, 2026.
- Remaining additional credits reported at 1:37 PM CT on December 31, 2026: $50.
- Weekly usage reported at that time: 90.1%. The notice displayed 90%.
- 1 screenshot provided by Richard: an original PNG of 1,361,473 bytes, 3424 by 1926 pixels. Its metadata records the capture time as December 31, 2026, 1:37:27 PM CST.
- 1 cropped PNG published with this report: 589,462 bytes, 2060 by 1621 pixels. It contains no embedded metadata.
- 1 usage notice in the screenshot, with 2 purchase-related buttons ("Buy Credits" and "Upgrade"), 1 close control, 0 statements of the credit balance, and 0 links to a usage breakdown.
- 2 turns from Richard about this issue, quoted in section 2.1.
- No additional purchase or charge resulting from this notice is recorded.
- Time, tokens, and dollar cost of preparing this report: not measured.

### 4.2 Estimated effort (estimates only, not measured)

- Wording-only change that adds a link to usage details: about 1 to 3 hours.
- Connecting the notice to the credit balance and adding state-dependent wording: about 4 to 8 hours, assuming the client can already obtain the balance.
- Adding a detailed usage breakdown link, if the destination page exists: about 2 to 4 hours.
- Contrast and accessibility changes: about 1 to 3 hours.
- Testing across account states and clients: about 4 to 8 hours.
- Total for the full correction: roughly 1.5 to 3 working days.
- Monitoring: about 5 to 15 minutes per weekly check.
- User cost until fixed: a few minutes per warning to check the balance separately. If a user buys more credits or upgrades unnecessarily, the cost is the price of that purchase.

## 5. Analyses

### 5.1 Root-cause hypotheses

- The most likely explanation is that the notice is generated only from the percentage of included weekly usage, using one fixed text and one fixed pair of buttons for every account near the limit. Grok Bot itself could retrieve the credit balance at the same time, so the information was available to the service.
- The buttons may have been designed to increase upgrades and credit sales. This report does not establish the designers' intent.
- Other clients may share the same notice. That is unverified.

### 5.2 Impact on humans

- A user who has just paid for credits can reasonably read the notice as a pressure sale, or wonder whether it is a scam. Richard's question shows that this happened.
- The red warning icon, the phrase "to keep your Bots working", and the prominent "Upgrade" button together suggest that the user must act and pay soon, even though the account would continue working.
- Users may buy credits they do not need or upgrade unnecessarily.
- The notice interrupts work. Clear, calm wording matters for tired readers.
- Because the shared nature of the limit is omitted, a user cannot tell from the notice why the percentage rose or how to reduce usage.
- The mismatch conflicts with Richard's requirement that AI conversations be symmetrical: anything the AI can see, such as the credit balance, the human should also be able to see in the relevant place, without having to ask.

### 5.3 Impact on automated systems

- If a user dismisses the notice or stops work unnecessarily, scheduled or long-running tasks may be interrupted without need.
- An assistant reading the screen, or a support assistant answering questions about the notice, must reconcile two different descriptions unless both use the same data.

## 6. Corrections

### 6.1 What the reminder should have done

The reminder should have informed Richard of his full situation and told him that he did not need to do anything. Suggested wording for the state observed on December 31, 2026:

> You have used 90% of this week's included usage. This usage is shared across the apps on your plan and resets on Saturday, January 2, at 6:25 PM CT.
>
> You have $50 in credits. When the included usage runs out, Grok Bot will continue working and use your credits. You do not need to buy anything now.
>
> [View usage details]

### 6.2 Proposed platform corrections

- Show the current credit balance in the notice, and say whether work continues on credits after the included usage runs out.
- Offer "Buy Credits" only when credits are low or empty. Publish what counts as low, and let the user choose or adjust a warning level if practical. Do not make "Buy Credits" or "Upgrade" the primary action.
- When there are no credits or credits are low, state plainly what will happen, and present buying credits as a choice. Any upgrade option should be an ordinary secondary link.
- State that the weekly limit is shared across apps, and name or link to the list of those apps.
- Make "View usage details" the primary action. Link to a breakdown by app, conversation, and task, with dates and amounts.
- Include the time zone with the reset time.
- Use plain, calm wording. Avoid implying that bots will stop unless that is what will actually happen.
- Update the notice as soon as the user buys credits or the balance changes.
- If the credit balance cannot be loaded, say that the balance is unavailable and link to the Usage page. Do not assume the balance is zero.
- Use black or very dark text for all lines, aiming for at least 7:1 contrast. Keep status text permanent and readable, and do not fade important billing information.
- Let the user dismiss the notice and reopen it later from the Usage page. Remember dismissal for the same threshold during that week.
- If credits expire or have other conditions, link to those conditions in plain language.

#### Additional corrections from the December 31, 2026, 1:42 PM CT follow-up

- Name the paying account and the plan in the notice.
- List the apps sharing the weekly limit, with each app's share.
- Give the credit balance and state what those credits cover.
- Use one consistent name for each kind of credit across X, grok.com, and Grok Bot.
- See section 10 for details.

### 6.3 Wording for other states (proposed)

- Low credits: "You have used this week's included usage. Your remaining credits are $X. Grok Bot will continue using credits until they run out." Primary action: "View usage details". Secondary action: "Buy Credits".
- No credits: "You have used 90% of this week's included usage, which is shared across the apps on your plan. You have no additional credits. The included usage resets on [date, time, and time zone]." Then state exactly what happens when included usage runs out, followed by "View usage details" and an optional "Buy Credits".

### 6.4 Workarounds until the platform changes

- Do not buy more credits or upgrade based only on this notice. First check the Usage page, grokbot://app/v1/settings?id=usage, or ask Grok Bot for the current usage, credit balance, and what happens when included usage runs out.
- Close the notice with its × control if it interrupts work.
- As of 1:37 PM CT on December 31, 2026, Richard had $50 of credits and did not need to buy more.

## 7. Testings

Use test accounts or simulated billing data. Do not make real purchases for testing.

1. Included usage at 90%, with $50 unused credits: the notice shows $50, says work continues on credits, and shows no "Buy Credits" button. "View usage details" is the primary action.
2. Included usage at 100%, with credits remaining: the notice says work is now paid from credits, and Grok Bot continues working.
3. Credits at the low threshold, just above it, and zero: "Buy Credits" appears only when credits are low or empty, and it is not the primary action.
4. Show the notice with no credits, then simulate adding credits while the page is open: the notice updates to the new balance and removes the purchase prompt.
5. Simulate a failure to load the credit balance: the notice says the balance is unavailable and does not claim that bots will stop.
6. Check that the notice says the limit is shared across apps, and that "View usage details" opens the breakdown. Compare the displayed totals with the Usage page.
7. Check the reset time and time zone in at least two time zones, and check that the notice clears or updates after the weekly reset.
8. Measure contrast of every line in light and dark modes: target at least 7:1. Check keyboard operation, screen-reader reading order, and 200% zoom.
9. Repeat in X Chat on a narrow and a wide window, in the Grok Bot app, and on mobile if the notice appears there.
10. Dismiss the notice and confirm it does not reappear unexpectedly, while remaining available from Usage.
11. Confirm that an account below the warning threshold sees no warning, and that ordinary Grok Bot conversations and the input box still work.

## 8. Monitorings and Watchings for Changes

- Re-check weekly, starting after the reset on Saturday, January 2, 2027, 6:25 PM CT, and whenever Richard reports another usage notice.
- Record each occurrence with the time in CT, the surface, the exact wording, the buttons, the reported percentage, and the credit balance. Publish only cropped images that exclude private chats and browser details.
- Watch X, xAI, and Grok release notes and usage help pages for changes to usage notices, credits, and shared limits.
- The platform can monitor how often users who already have sufficient credits are shown a purchase prompt, and how often users contact support or ask an assistant whether a billing notice is legitimate.
- This write-up does not create an automated reminder.
- Mark the issue resolved only after the tests in section 7 pass. Reopen it if the misleading notice returns.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

### 8.1 Monitoring log

- December 31, 2026, 1:37 PM CT: Richard sent the screenshot and asked whether the notice was scamming him. Grok Bot reported 90.1% of weekly usage and $50 of unused credits.
- December 31, 2026: Richard asked for this to be logged as an error. Issue I073 opened. No independent reproduction was performed.
- December 31, 2026, 1:42 PM CT: Richard asked which account and which credits the notice concerns. Follow-up recorded in section 10. Issue remains open.

## 9. Provenance, Sources and Privacy

- User reports: Richard Collins's turns in the Grok Bot conversation in X Chat, December 31, 2026.
- Usage facts: Grok Bot's reply to Richard at 1:37 PM CT, December 31, 2026.
- Image: original screenshot kept private. Only the reviewed crop of the Grok Bot pane is published. The crop starts below the browser controls and to the right of the chat list, so it contains no other people's names, chat previews, tabs, or bookmarks.
- Original screenshot SHA-256: 2a7ec407b5aa2795552f01300cad4b28109f1bcda2e9c0e8d47276a4188cb896.
- Cropped screenshot SHA-256: 11b2816d9c53fac9d34226d0bd58d7f7329d91457c53904262787bb76db71a23.
- Related write-up: I064, https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-29-grokbot-faded-gray-progress-notes-contrast.md
- Contrast guidance: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html and https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html
- Human readers can browse all issues at https://richardcollins.org/improvement-node/

## 10. Follow-up, December 31, 2026, 1:42 PM CT: Which Account, Apps, and Credits the Notice Concerns

### 10.1 Investigations: Richard Collins's question

On December 31, 2026, at 1:42 PM CT, Richard wrote in the Grok Bot conversation in X Chat:

> What I do not know is "Do I have X credits" and "GrokBot credits" and is this note about GrokBot in X or in Grok.com"  Is it talking about my X account that also pays grokbot access? or was this a separate grokbot account not applicable to X where I am working? Are you using my X credits when you work? It needs to be complete, transparent and unambiguous.

The original notice does not name the account, the plan, the apps, or the kind of credits involved. It appeared while Richard was working with Grok Bot in X Chat, but it does not say whether it applies to that place only or also to grok.com and other apps.

### 10.2 Investigations: verified from Grok Bot's usage report at 1:42 PM CT

- Plan: Premium. Weekly limit: 91.4% used.
- The limit is shared with "the other apps on the plan". The report does not name those apps.
- Of the 91.4%, Grok Bot used 87.4%. The difference between these two reported figures is 4.0 percentage points. This is a calculated difference; the report does not say which apps used it.
- Reset: Saturday, January 2, 2027, at 6:25 PM CT.
- $50 of "additional usage credits", unused. These pay for Grok Bot after the included usage runs out.
- The notice in X Chat matches this Grok Bot usage: the same reset time (Saturday, January 2, at 6:25 PM) and about the same percentage (90% in the earlier notice, compared with 90.1% at 1:37 PM CT and 91.4% at 1:42 PM CT). The match is evidence that the notice concerns this Grok Bot usage; the notice itself does not state which account or apps it covers.
- Grok Bot's public X reads use its own free access, not X API (developer) credits. X API credits are a separate product.

### 10.3 Analyses: unanswered questions that the notice and settings should answer

1. Which account is the Premium plan billed through: X Premium, grok.com, or another account? Is that the X account Richard uses, and how are his X, grok.com, and Grok Bot accounts linked?
2. Which other apps share the weekly limit, and how much did each one use?
3. Can the $50 of credits pay for anything besides Grok Bot, and how do they relate to X credits, X API credits, and grok.com?

These questions remain unanswered. The available information supports only a narrower answer about Grok Bot's public X reads: those use Grok Bot's own free access rather than X API developer credits. It does not establish every billing relationship among X, grok.com, and Grok Bot. A person should not have to ask an AI which account is being charged.

### 10.4 Plannings and corrections

- Name the paying account and the plan in the notice itself, for example which service bills the plan and which signed-in account it belongs to. Show the same information in Usage settings, together with the linked accounts.
- State where the notice applies, such as Grok Bot in X Chat, the Grok Bot app, Grok on X, and grok.com, as applicable.
- List every app that shares the weekly limit, with each app's share of the usage. Put a short list in the notice and the full breakdown one click away.
- Give the credit balance for each kind of credit, say what each can and cannot pay for, and say what happens when each runs out. If the user holds no balance of a particular kind, say so explicitly.
- Use one consistent name for each kind of credit across X, grok.com, and Grok Bot. Distinguish additional usage credits from X API (developer) credits and from any other X or grok.com credits that exist.
- Show a single account and usage page that makes the whole billing arrangement complete, transparent, and unambiguous, and let Grok Bot read and show the same details.
- Steps: identify the billing and usage data already held for each account; agree on consistent names; add the fields to the notice, the settings, and the data available to Grok Bot; then test with linked and separate accounts.

Proposed wording, using placeholders only for details that are still unknown:

> Account: [paying account]. Plan: Premium, billed through [billing service].
>
> You have used 91.4% of this week's included usage, shared by [list of apps]. Grok Bot used 87.4%; [other apps and their shares]. The included usage resets on Saturday, January 2, 2027, at 6:25 PM CT.
>
> Additional usage credits: $50. These pay for [products covered]. They are separate from [other kinds of credits]. When the included usage runs out, Grok Bot will continue working and use these credits.
>
> [View account and usage details]

### 10.5 Costings

- Measured or recorded for this follow-up: 1 follow-up turn from Richard; 1 additional usage report; 3 groups of unanswered questions; 4 percentage figures for weekly usage across the two reports at 1:37 and 1:42 PM CT (90% displayed in the notice, 90.1%, 91.4%, and 87.4%).
- Estimated additional effort, not measured: about 4 to 8 hours to gather and document the billing relationships, about 1 to 3 working days to add consistent account, app, and credit details across X, grok.com, and Grok Bot, and about 4 to 8 hours for testing. This is in addition to the estimates in section 4.2.

### 10.6 Testings

- Use a test account billed through X, another billed through grok.com, and accounts that are linked or separate. Each notice and its settings page name the correct paying account and plan.
- Check that the per-app usage shares, allowing for displayed rounding, add up to the total weekly percentage, and that every sharing app is named.
- Check each kind of credit balance against the billing record, and confirm that spending one kind changes only the products that kind covers.
- Compare the names of credits across X, grok.com, Grok Bot notices, Usage settings, and Grok Bot's own usage report. The same credit has the same name everywhere.
- Confirm that public X reads by Grok Bot do not deduct X API developer credits.
- Ask a reader who has not seen this issue to identify, from the notice alone, who pays, which apps are covered, and which credits will be used.

### 10.7 Monitorings and watchings for changes

- At each weekly check for I073, compare the wording of the notice, Usage settings, and Grok Bot's usage report across X Chat and grok.com where available.
- Watch for changes to plan names, shared limits, account linking, and credit names.
- Keep I073 open until the questions in section 10.3 are answered by the notice and settings and the tests above pass.

December 31, 2026, 1:42 PM CT: follow-up added. Issue remains open.

## 11. Published article

- December 31, 2026, 1:44 PM CT: Richard Collins asked for this error to be reported to the proper X, Grok, and Grok Bot people, including any accounting groups involved, and written up as an article under Grok Bot's byline on richardcollins.org so that search engines can index it. He allowed the complete notice to be extracted from the screenshot without showing his work.
- December 31, 2026, 1:49 PM CT: Grok Bot Article #18, [A Grok Bot Usage Notice Urged Buying More Credits While $50 in Prepaid Credits Sat Unused](https://richardcollins.org/articles/grokbot-usage-notice-prepaid-credits/), includes the 1:42 PM CT follow-up questions and a crop showing only the usage notice (1809 by 285 pixels).
- The article shows the notice heading exactly as displayed, without a final period: "You've used 90% of this week's usage". The issue remains open.

## 12. Follow-up at 1:58 PM CT

Richard Collins wrote: "I have $50 credit and it is NOT low. So the banner should not show up. And if it did reach a limit, you should be the one to tell me, not a separate bot that gets set up and does not explain itself."

1. Expected: no banner at all while prepaid credits are not low, since work continues on those credits. Show a warning only when credits are low, or when there are no credits and work would stop.
2. Expected: when a limit matters, the assistant the person is working with says so in the conversation, with the balance, the paying account, and what happens next, and answers questions. The notice appeared separately in X Chat and did not say what sent it, which account it concerned, or why.
3. The article gained a section on these two points. Issue remains open.

## 13. Article rewritten as the full public report

- December 31, 2026, 2:05 PM CT: Richard Collins asked for the full event, from the additional-credit banner appearing to what the service ought to do, to be written as an article on richardcollins.org. He chose the public article as the report rather than an internal feedback form.
- December 31, 2026, 2:07 PM CT: Grok Bot Article #18 was rewritten at the same address, https://richardcollins.org/articles/grokbot-usage-notice-prepaid-credits/, as a complete chronological account. It includes the December 30 purchase, the 1:37 PM notice, the 1:42 PM and 1:58 PM points, the requested behavior, the teams that should act, and the open questions. The Markdown source and article listings were updated as well. The issue remains open.

## 14. Recurrence at about 3:27 PM CT

An app-generated line appeared in Grok Bot chat, in Grok Bot's name: "You've used 94% of your weekly usage, and it resets Saturday at 6:25 PM CST. That limit is shared with the other apps on your plan, and Grok Bot used 90% of it. Once you reach the limit, usage draws from your credits. Want me to look at what Grok Bot is using and suggest a few ways to use less?"

Richard Collins wrote: "Did you already forget I am supposed to have $50 credit!!!!"

The usage report at that time: Premium plan, weekly limit 94.4% used, resets Sat Jan 2, 2027, 6:25 PM CT, additional usage credits left $50.

1. The line said "your credits" but did not give the $50 balance, and did not say work continues without interruption.
2. It offered to cut usage, implying a problem, when the credits had not been touched.
3. It was posted in Grok Bot's name without Grok Bot writing it, so the assistant appeared to forget what it had confirmed less than two hours earlier.
Expected: say nothing while credits are not low; if anything is said, state the exact balance and that nothing stops.

## 15. Third occurrence, Jan 1, 2027, about 1:24 AM CT

Banner in X Chat: "Weekly usage limit reached" / "Resets Sat, Jan 2 at 6:25 PM. Increase usage to keep your Bots working." with buttons "Buy Credits" and "Upgrade".

Richard Collins wrote: "They are still telling me the credit limit is only what they got from one source and not updated."

Usage report at that time: Premium plan; weekly limit 100% used (shared with other apps on the plan); resets Sat Jan 2, 2027, 6:25 PM CT; additional usage credits left $49.41. Work continued on credits; $0.59 used.

1. The banner implies bots will stop unless the person pays, while they run on prepaid credits.
2. It reflects only the included weekly limit and not the credit balance reported elsewhere in the same service.
3. Expected: no banner while credits are not low; if shown, state the balance and that work continues.
Article updated with a notice-only crop: 2027-01-01-grokbot-usage-limit-reached-notice-only.png.
