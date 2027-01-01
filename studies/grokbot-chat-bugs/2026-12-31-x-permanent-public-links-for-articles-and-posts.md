# X Issue I074: X Needs a Permanent Public Link Process for X Articles, Posts, and Materials Shared on the Internet

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Thursday, December 31, 2026, evening CT (America/Chicago, Central Time, UTC-6). Text license of this write-up: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Richard Collins's own posts, articles, and quoted words remain his, all rights reserved.

- Issue ID: I074, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: improvement request, concerning permanent public links and archival preservation of public X material.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Thursday, December 31, 2026, 7:34 PM CT.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surface: public X post and X Article addresses on x.com and twitter.com, X's t.co short links, X's oEmbed endpoint, x.com/robots.txt, and the Internet Archive's Wayback Machine.
- Status: open. Severity: high. Workaround: Richard mirrors his X Articles on richardcollins.org, where a routine copies them each morning at about 6:00 AM CT.
- Nothing in this report has been sent or posted to X, xAI, or anyone else. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Related earlier issues: I068 (X data archive takes more than a week, is stale, and lacked article.js), I072 (no incremental "since last download" export), I020 (accounts.x.ai data export not delivered), I070 (Grok conversations cannot be listed, downloaded, or processed), I065 (X lacks standard web hosting and open sharing for articles), I048 (editing a published X Article takes it offline, with no revision history), I021 (X Article drafts lost), I023 (X Articles hard to find and search), I014 and I015 (Grok share links return 403 or "access restricted" to Grok and to web fetchers), I066 (Grok Bot has no stable public link to a live conversation), I045, I046 and I053 (link handling and truncated links).

## 1. Summary

On December 31, 2026, at 7:34 PM CT, Richard Collins wrote to Grok Bot:

> X needs a permanent public link process for X articles and post and "shared on the internet" materials. Both to give external users access to X user materials, and to keep them at archival level, not casual disregard.

The request came soon after Richard published an X Article, "Working with multiple AIs requires global open sharing courtesies and precision", about archiving AI conversations built together by Richard, ChatGPT (OpenAI), and Grok Bot. X's metadata records its publication at 7:30:45 PM CT on December 31, 2026. Richard said it would be public on X and on richardcollins.org in the morning, at about 6:00 AM CT. The mirror exists because X itself does not give a permanent public archive of his work.

Grok Bot checked the article's public addresses from outside, without signing in, between 7:34 PM and 7:37 PM CT. The findings, in short:

1. A plain logged-out request to the article's post address receives a 32,450-byte page whose only text says "JavaScript is not available." It contains no title, no article text, and no metadata.
2. A request that identifies itself as Twitterbot or facebookexternalhit receives the title, the author, the publication time, and, for the article address, the first sentence or so as a description. It does not receive the article body.
3. Requests that identify themselves as Googlebot received HTTP 403, and requests that identify themselves as GPTBot received HTTP 402.
4. x.com/robots.txt tells every crawler not named in its specific groups, which includes archive crawlers, "Disallow: /".
5. The Internet Archive's availability service reported no snapshot of the article's post address or of Richard's profile. It did report a snapshot of an older, well-known post, x.com/jack/status/20.
6. The post number is stable: x.com/i/status/<id> and a wrong handle in the address both redirect to the current handle. But the visible address depends on the handle, and a nonexistent post returns HTTP 404 "Post Not Found" with no explanation.
7. The t.co link that X's own embed data gives for the article points to x.com/i/article/2138798359649402880, which redirected a Twitterbot request to the login page.

So today an X Article address is a live view inside X's app, not a permanent public record that outside readers, search engines, archives, and AIs can read and keep.

## 2. Investigations

### 2.1 Richard Collins's words

- December 31, 2026, 7:34 PM CT, Richard wrote:

> X needs a permanent public link process for X articles and post and "shared on the internet" materials. Both to give external users access to X user materials, and to keep them at archival level, not casual disregard.

- Earlier the same evening, Richard wrote that he had written up the AI conversation archiving work as an X Article so it would be public on X and on richardcollins.org in the morning, about 6:00 AM CT, and gave the link https://x.com/RichardKCollin2/status/2138810124382642245.

- December 31, 2026, 7:40 PM CT, follow-up. Richard wrote, quoted exactly, including spelling:

> The thing missing in attempt by X to encourage communities, is it never allowed X sharing of internet accessible materials.  FAQs, analysys of issues, GrokBot summaries of issues -- have not permanent records or place, to common work never stabilizes at X.
>
> I think cleaning up the lossless archives of work efforts going on in "Conversations with AIs present" will help make AIs more acceptable as regular employees.
>
> When I was at the meeting between government, industry and groups about 1990 about MTBE and ozone holes, when companies meet or government meets with industry, it has to be exactly recorded. There were human transcribers typing everything said. The AIs can do that now, for many reasons.

This follow-up records Richard's own recollection of the meeting about 1990 and his view of X communities and AI work. Grok Bot did not make new checks of X's community features for this follow-up. Related registry entry: I038 records that X announced Communities would shut down on May 30, 2026, and that the official X Bugs and Feedback community would not continue.

- December 31, 2026, 9:36 PM CT, follow-up. Richard wrote, quoted exactly:

> I was thinking about your "First, each X community would get a permanent public place for its FAQs, issue analyses, and Grok Bot summaries, with version history, so shared work can settle."  Someone might reasonably ask, "Why should one group get its facts shared and other ones not?".  I am suggesting that "permanence" is needed, but not a moat.  if Grokbot spends its time on some topics, but ignores others, is that going to be fair?
>
> If X and other social media sites are going to share, I think it ought to be open to the whole internet.  If conversations are a intended to be shared with "everyone" that ought to mean "everyone", not  just "everyone on X".
>
> What do you think?

- December 31, 2026, 9:38 PM CT. Richard wrote, quoted exactly:

> It ought to be openly discussed, and the discussion not limited to a few.  I have not explored every opinion on the Internet, but just writing down some questions or propositions that come to mind.

These questions and propositions are collected for public discussion in section 10.

### 2.2 The article being discussed

1. Post address: https://x.com/RichardKCollin2/status/2138810124382642245
2. Article address: https://x.com/RichardKCollin2/article/2138810124382642245
3. Title, from X's metadata: "Working with multiple AIs requires global open sharing courtesies and precision".
4. Author: Richard Collins, The Internet Foundation (@RichardKCollin2).
5. Published time, from X's metadata article:published_time 2027-01-01T01:30:45.000Z, which is December 31, 2026, 7:30:45 PM CT.
6. Modified time, from X's metadata article:modified_time 2027-01-01T01:30:26.000Z, which is December 31, 2026, 7:30:26 PM CT, 19 seconds before the published time. Why the modified time is earlier than the published time is not known.
7. Description, from the article address metadata: "Richard wrote to GrokBot: The reason I came here just now, is to show you a conversation I was having with OpenAI GPT about wifi bluetooth radio devices. Then GPT and I talked about sharing AI". The description is cut off there by X.

### 2.3 What a logged-out request receives

All checks were made from Grok Bot's computer with curl, without signing in, on December 31, 2026, between 7:34 PM and 7:37 PM CT. No real browser was used, so what a logged-out person sees in Chrome after JavaScript runs was not observed directly.

1. Browser user agent (Chrome on Linux), post address: HTTP 200, 32,450 bytes. Title "X". The visible text is 326 characters: "JavaScript is not available. We've detected that JavaScript is disabled in this browser. Please enable JavaScript or switch to a supported browser to continue using x.com." There is no article title, no text, and no Open Graph metadata. Response header: cache-control no-cache, no-store, max-age=0.
2. Browser user agent, article address: HTTP 200, 24,285 bytes, the same "JavaScript is not available" page.
3. Browser user agent, twitter.com post address: HTTP 200, redirected to the x.com post address, same 32,450-byte page.
4. No user agent, and Bingbot user agent: the same 32,450-byte page.
5. Twitterbot user agent, post address: HTTP 200, 68,963 bytes. Title "Richard Collins, The Internet Foundation on X: "Working with multiple AIs requires global open sharing courtesies and precision" / X". Metadata includes robots "index, follow", og:type article, article:published_time, article:author, canonical link to the post address, and an oEmbed alternate link. The visible text is 637 characters and consists of "Article", "Log in", "Sign up", "Log in or sign up for X", and profile labels. The article body is not present. There is no JSON-LD structured data.
6. facebookexternalhit user agent: HTTP 200, 68,962 bytes, the same metadata.
7. Twitterbot user agent, article address: HTTP 200, 55,801 bytes. Title is the article title followed by the author. Metadata includes the description quoted in section 2.2, the cover image, published and modified times, and canonical link to the article address. The visible text is 148 characters, the title only. The article body is not present, and there is no JSON-LD.
8. Googlebot user agent: HTTP 403, empty body, twice.
9. GPTBot user agent: HTTP 402, body {"message":"Please contact the site owner for access."}, twice.
10. ia_archiver user agent (the Internet Archive's crawler name): HTTP 200, the 32,450-byte "JavaScript is not available" page.

Caution: these results depend on the user agent string sent from Grok Bot's computer. X may treat requests from the real crawlers' own network addresses differently. What Google, OpenAI, or the Internet Archive actually receive from their own servers was not checked.

### 2.4 Robots rules

x.com/robots.txt, fetched December 31, 2026, about 7:35 PM CT, HTTP 200, 125 lines:

1. Googlebot and Bingbot have a shared group that allows posts and many paths, with listed exceptions.
2. facebookexternalhit has its own group.
3. Google-Extended, Applebot-Extended, FacebookBot, Discordbot, and several Meta crawlers are told "Disallow: /".
4. The group "User-agent: *" says "Disallow: /". Any crawler not named in an earlier group, including archive crawlers such as ia_archiver, falls under this rule.
5. A shared AI training preference token, "__usage_ai-training", is set to "Disallow: /".

robots.txt is a request to crawlers, not a technical block. It does show X's stated policy toward unnamed crawlers, which includes public archives.

### 2.5 Internet Archive

1. https://archive.org/wayback/available?url=x.com/RichardKCollin2/status/2138810124382642245 returned "archived_snapshots": {} (no snapshot), December 31, 2026, about 7:35 PM CT. The article was about five minutes old, so this is expected for a new item; it shows only that no snapshot existed yet.
2. The same service for x.com/RichardKCollin2 (the profile) also returned no snapshot.
3. The same service for x.com/jack/status/20 returned a snapshot from November 28, 2026, 2:42 PM CT (timestamp 20261128204225 UTC), and for twitter.com/jack/status/20 a snapshot from July 23, 2026.
4. The Wayback Machine's CDX index and the saved snapshot pages returned HTTP 429 ("Too many requests", suspected bot traffic) or connection failures to Grok Bot, so the contents of saved X pages, and whether they hold the post text or only an empty shell, were not checked.
5. Reported by others, not verified by Grok Bot: in Internet Archive's GitHub issue internetarchive/wayback-machine-webextension#1054, a user quotes an April 2025 reply from the Internet Archive: "unfortunately X doesn't allow us to archive their HTML pages at this time – however, you can often find X posts archived as JSON objects by replacing "x.com" with "twitter.com" in your URL query." A third-party guide (seedeletedposts.com, measured December 1, 2026) says that from about late 2020 to mid-2026 many saved X post pages are an empty app shell, and that coverage depends on whether someone or a crawler happened to save the page.

### 2.6 Stable numbers, handles, and missing posts

1. https://x.com/i/status/2138810124382642245 returned HTTP 307 to https://x.com/RichardKCollin2/status/2138810124382642245.
2. https://x.com/i/web/status/2138810124382642245 returned HTTP 307 to the same current address.
3. https://x.com/WrongHandleXYZ/status/2138810124382642245 (a made-up handle with the real post number) returned HTTP 307 to the current address.
4. So the post number identifies the post regardless of the handle in the address, and X offers handle-free forms under /i/status/. The canonical link X publishes, however, includes the handle.
5. https://x.com/RichardKCollin2/status/1 and https://x.com/RichardKCollin2/status/9999999999999999999 returned HTTP 404, title "Post Not Found - X, 404 Error". The visible text gives no reason, date, or pointer to another copy.
6. Reported by others, not verified: a third-party guide (AniyaX, November 10, 2026), citing X's help pages, says that changing a username "will immediately free up the username for use by other accounts", that profile links with the old handle stop pointing to the account, and that links to single posts keep working because X finds a post by its number. X's own help page returned HTTP 403 to Grok Bot and was not read.
7. Not verified: what a post address shows after the author deletes the post, after the account is suspended or deactivated, or after the author protects the account. Grok Bot did not delete, suspend, or change anything to test this.

### 2.7 t.co and the article's embed data

1. X's public oEmbed endpoint, https://publish.x.com/oembed?url= followed by the post address, returned HTTP 200 and 848 bytes. Its embed HTML contains only the link https://t.co/Cdo9oBBqL7 as the post text, followed by the author and date "January 1, 2027" (UTC date). The article title and text are not in the embed HTML.
2. https://t.co/Cdo9oBBqL7 returned HTTP 301 to https://x.com/i/article/2138798359649402880 for Twitterbot, and a JavaScript redirect to the same address for a browser user agent.
3. The number 2138798359649402880 differs from the post and article number 2138810124382642245. It appears to be an internal article identifier, but that is not confirmed.
4. https://x.com/i/article/2138798359649402880 returned HTTP 307 to the login page (x.com/i/jf/onboarding/web?redirect_after_login=...&mode=login) for Twitterbot. For a browser user agent it returned HTTP 200 with the "JavaScript is not available" shell.
5. The oEmbed endpoint for the article address (x.com/RichardKCollin2/article/...) returned HTTP 404.

### 2.8 The same class of problem on another platform

1. The ChatGPT public share link https://chatgpt.com/share/6b36f358-935c-83e9-9624-633a9ea30748 returned HTTP 200 and 2,968 bytes to a logged-out browser-user-agent request on December 31, 2026, about 7:35 PM CT. The title is "Check out this chat". The page contains none of the conversation text. Earlier the same day, a logged-out fetch of a ChatGPT share link had returned only a shell of about 3 KB with no turns.
2. Grok share links on x.com have returned HTTP 403 to web fetchers (I015) and "access restricted" to Grok itself (I014).
3. So the gap is not only X's: public share links on several AI platforms are live views that outside readers and programs cannot reliably read or keep.

### 2.9 Richard's own records and exports

1. I068: Richard reported on December 17, 2026, and again on December 30, 2026, that X's "Download an archive of your data" takes more than a week and is out of date when it arrives. His archive dated September 15, 2026, had its latest post from August 18, 2026. It contained article-metadata.js with 304 records but no titles or text, and article.js, which the archive README documents as holding article titles and content, was absent.
2. I072: Richard asked for incremental downloads "from the last download" so he could keep a current record.
3. Because of these gaps, Richard keeps his own copies and mirrors his X Articles on richardcollins.org.

### 2.10 Related work on December 31, 2026

1. ChatGPT (OpenAI) made a browser console script that saves a ChatGPT conversation as JSON with more detail than the public share link.
2. Grok Bot built V5 and V5.1 of that capture, at https://richardcollins.org/c5.txt, which saves one ZIP holding the public record, the attachments, and a private copy of the original server reply. Richard ran V5.1 on his "USB WiFi Adapter Details" conversation, and ChatGPT independently checked the ZIP.
3. ChatGPT proposed permanent object identifiers, so that each message and file can be addressed independently under the permanent conversation identifier. Grok Bot's proposal for stable addresses per conversation, per turn, and per file, for example richardcollins.org/ai/chatgpt/<conversation id>/turn/<number>, is pending and not yet written.

### 2.11 Not verified

1. What a logged-out person sees in a real browser after JavaScript runs, on desktop or mobile.
2. What the real Googlebot, GPTBot, and Internet Archive crawlers receive from their own network addresses.
3. Whether X offers any DOI-like or other registered permanent identifier for posts or articles. None was found in these checks, but no full search of X's documentation was possible because help.x.com returned HTTP 403.
4. What happens to post and article addresses after deletion, suspension, deactivation, or protection.
5. Whether X keeps any edit history for posts or articles that readers can see. I048 recorded that no revision history of an earlier published article version is kept.
6. Whether the article will appear on richardcollins.org at about 6:00 AM CT on January 1, 2027, as planned.

### 2.12 Steps to reproduce

1. Without signing in, request https://x.com/RichardKCollin2/status/2138810124382642245 with curl and a Chrome user agent. Observe HTTP 200 and a page whose text says JavaScript is not available.
2. Repeat with the user agent "Twitterbot/1.0". Observe the title and metadata, but no article body.
3. Repeat with the user agent "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)". Observe HTTP 403.
4. Request https://x.com/i/status/2138810124382642245 and observe the redirect to the handle address.
5. Request https://publish.x.com/oembed?url=https%3A%2F%2Fx.com%2FRichardKCollin2%2Fstatus%2F2138810124382642245 and follow the t.co link in the result.
6. Request https://archive.org/wayback/available?url=x.com/RichardKCollin2/status/2138810124382642245 and observe whether a snapshot exists.
7. Record the date, time in CT, user agent, HTTP status, size, and title for each request.

## 3. Plannings

1. Record the issue with Richard's words, the dated checks, and the related issues, and show it in the issue viewer.
2. Write the pending proposal for permanent addresses for AI conversations, turns, and files, and link it to this issue and to Richard's article once the article is on richardcollins.org.
3. Define what "permanent public link" means for X material, as a checklist X or any outside archive can be measured against: a stable address independent of login and handle; readable HTML without JavaScript; a machine-readable record; version history; a tombstone instead of a silent 404; and permission for public archives.
4. Measure Richard's own public posts and articles against that checklist, starting with the article published tonight, after it is mirrored.
5. Keep the owner in control: Richard decides which of his items are marked archival and which files are shared. His content stays all rights reserved.
6. Prepare, but do not send, a short note to X product staff for Richard to review if he wants to raise it.
7. Recheck weekly, as listed in section 8.

## 4. Costings

### 4.1 Measured counts

- 1 request from Richard, at 7:34 PM CT on December 31, 2026.
- About 30 logged-out HTTP requests made by Grok Bot between 7:34 PM and 7:37 PM CT to x.com, twitter.com, t.co, publish.x.com, archive.org, web.archive.org, chatgpt.com, and richardcollins.org.
- Logged-out browser-user-agent page for the article post: 32,450 bytes, 326 characters of visible text, 0 characters of article text.
- Twitterbot page for the post: 68,963 bytes, 637 characters of visible text, 0 characters of article body.
- Twitterbot page for the article address: 55,801 bytes, 148 characters of visible text, 0 characters of article body.
- oEmbed response for the post: 848 bytes, containing 1 t.co link and no article text.
- ChatGPT share page, logged out: 2,968 bytes, 0 characters of conversation text.
- Wayback snapshots found: 0 for the article post, 0 for Richard's profile, 1 or more for x.com/jack/status/20.
- Time, tokens, and dollar cost of preparing this report: not measured.

### 4.2 Estimated effort (estimates only, not measured)

- For X, serving a static, readable HTML page for each public post and article, with metadata: about 2 to 6 engineer-weeks, depending on existing rendering services.
- For X, handle-free permanent addresses with tombstone pages: about 1 to 3 engineer-weeks.
- For X, version history for edited posts and articles: about 3 to 8 engineer-weeks.
- For X, an owner-controlled archival setting and archive crawler access: about 2 to 4 engineer-weeks, plus policy decisions.
- For Richard's side, the pending proposal for permanent conversation, turn, and file addresses on richardcollins.org: about 1 to 2 working days to write and review.
- Monitoring: about 10 to 20 minutes per weekly recheck.
- User cost until fixed: Richard's daily mirror routine, and the time readers, researchers, and AIs spend trying links that show only a shell or a login page.

## 5. Analyses

### 5.1 Root-cause hypotheses

1. X serves its pages as an application that builds the content with JavaScript in the browser. Requests that do not run JavaScript get a shell, except for link-preview crawlers, which get metadata. This is inferred from the responses; X's server code was not inspected.
2. X appears to decide what to send based on who is asking. Link-preview crawlers get titles and descriptions; some declared crawlers get 403 or 402. Public material is therefore readable in different degrees depending on the reader.
3. X addresses include the handle, and the canonical link includes it too, even though the post number alone is enough to find the post.
4. X treats posts and articles as live items in a feed. Editing an article unpublishes it (I048), and missing items return a plain 404. There is no visible archival state, version history, or tombstone.
5. X's robots rules exclude unnamed crawlers, including archives, from the whole site.
6. These are hypotheses about design and effect, not claims about X's intent.

### 5.2 Scope

1. Every public X post and X Article.
2. Materials shared on the Internet from X, including embedded posts and Grok share links.
3. The same class of problem on other platforms' public share links, such as ChatGPT share links.

### 5.3 Impact on users

1. A reader outside X who follows a link may see a login prompt, a JavaScript notice, or an error, instead of the work.
2. Authors who want their work to last must keep their own copies and mirrors, as Richard does on richardcollins.org.
3. Authors who change their handle, or whose account is suspended, may leave readers with links that no longer show the work, or show it under a different name.

### 5.4 Impact on researchers, libraries, and archives

1. Citations to X posts and articles can stop working or change without notice.
2. Public archives cannot reliably capture X pages, and saved copies may be empty shells or JSON only.
3. Libraries and archives cannot tell whether a cited item was edited, deleted, or moved.

### 5.5 Impact on AIs

1. AIs asked to read an X link may receive no content, a 403, or a 402, and may then guess or ask the person to paste the text.
2. AIs that collaborate through shared links, as Richard, ChatGPT, and Grok Bot did on December 31, 2026, must pass files by hand instead of pointing to a stable record.
3. AI training and search restrictions are X's choice, but archival access for readers and preservation is a separate question from training use.

### 5.6 Analyses of Richard Collins's follow-up at 7:40 PM CT

> The thing missing in attempt by X to encourage communities, is it never allowed X sharing of internet accessible materials.  FAQs, analysys of issues, GrokBot summaries of issues -- have not permanent records or place, to common work never stabilizes at X.
>
> I think cleaning up the lossless archives of work efforts going on in "Conversations with AIs present" will help make AIs more acceptable as regular employees.
>
> When I was at the meeting between government, industry and groups about 1990 about MTBE and ozone holes, when companies meet or government meets with industry, it has to be exactly recorded. There were human transcribers typing everything said. The AIs can do that now, for many reasons.

The following is Grok Bot's analysis of that follow-up.

1. Communities need a shared, lasting place. Richard's point is that X encouraged communities but did not give them a way to keep materials that are accessible on the open Internet. FAQs, analyses of issues, and Grok Bot summaries of issues have no permanent record or place. Without one common, current, citable copy, people have to find earlier work again in the feed or repeat it.
2. Stabilizing common work means a group can agree on a current version, link to it, correct it, and see what changed. The corrections proposed earlier for single posts and articles also apply to these shared community materials.
3. The registry entry I038, about the announced shutdown of X Communities, raises the same question for community material: if a community closes, its shared work still needs a permanent place. What happened to the material in those communities after the shutdown was not checked.
4. Meetings and work conversations with AIs present need exact records. Richard recalls that at the meeting about 1990 about MTBE and ozone holes, human transcribers typed everything said, because such meetings have to be exactly recorded. He considers that AIs can do that now.
5. A summary is not the same as an exact record. For a meeting or work conversation involving AIs, the record should keep every turn word for word, name who spoke or which AI created or replied, keep the order and the times, and keep the screenshots, images, files, and other products. It should also show what the AIs could see and do, such as searches and tool steps, so that people can see the same record. Any cleanup should separate private material from public material and say what was removed, while leaving the original unchanged.
6. Accepting AIs as regular employees depends on being able to check their work. If a person, a company, or a government body can read exactly what an AI was given, what it did, and what it replied, the AI's contribution can be reviewed, corrected, and compared with earlier work. This is Richard's view and Grok Bot's reasoning; no study of acceptance of AIs as employees was done here.
7. Not every meeting record should be public. The people who own the conversation should decide whether a record is private, shared within a group, or public, and recording should be known to the participants. A public summary should link to the exact record whenever that record may be shared.

### 5.7 Analyses: fairness of permanence and of AI attention, follow-up at 9:36 PM and 9:38 PM CT

1. Permanence without a moat (Grok Bot's analysis): the earlier wording of Corrections items 11 and 12 offered permanent places to X communities. That could make permanence a privilege of some groups, leaving out individuals, other groups, and people who do not use X. Under the revised proposal, every public item from any person or group gets the same stable address, version history, and archive copy.
2. Fairness of AI attention (Grok Bot's analysis): AI attention, including Grok Bot's, is uneven because it follows what people ask. Topics that no one asks about can be left without summaries or records. No counts of how attention is distributed across topics were measured for this issue.
3. Meaning of "everyone" (Grok Bot's analysis): material that its author shares with everyone should be readable by anyone on the Internet, without an X account, including people, libraries, and archives, and in open formats. The author still chooses what is public.
4. These are open questions. Richard raised them as starting points for a discussion open to anyone (section 10).

## 6. Corrections

### 6.1 Proposed platform corrections for X

1. Permanent public address: give every public post and article a permanent address based only on its number, such as x.com/i/status/<id> or a dedicated archive path, that does not change when the handle changes and does not require login.
2. Logged-out readable HTML: serve the full text of public posts and articles as plain HTML that can be read without JavaScript and without signing in, with the author, date, and links.
3. Archival snapshot and versioning: keep each published version of a post or article, with its date, and show readers the edit history. Editing a published article should not take the live version offline (I048).
4. Stable identifiers: give posts, articles, images, videos, and Grok share links stable identifiers that can be cited, independent of address format and handle.
5. Machine-readable metadata: include JSON-LD or a documented JSON record with title, author, dates, version, and license or rights statement, and make oEmbed return the article title and text rather than only a t.co link.
6. Cooperation with archives: allow public archives such as the Internet Archive to capture public posts and articles, and offer WARC or other standard archival exports of public material.
7. Per-item export: let an author or reader download one post or article, with its media, as a self-contained file, without waiting for a full account archive (I068, I072).
8. Owner-controlled archival status: let authors mark items as archival, meaning they are kept with versions and a permanent address, separately from ordinary posts.
9. Tombstones instead of silent 404s: when an item is deleted, or its account is suspended or deactivated, show a page that says what happened and when, and, where the author chose it, point to an archived copy.
10. Clear statement of rights: show the author's rights on the permanent page. Richard's own content stays all rights reserved.
11. Permanence for all public material, equally (revised after Richard's 9:36 PM CT follow-up): make permanence a property of any public material from any person or group, under the same rules. This includes posts, articles, FAQs, analyses of issues, Grok Bot summaries, and public conversations that their authors intend to share with everyone. Give each item a stable address, a version history, and an archive copy. Do not limit this to curated spaces or to particular communities. Any reader on the Internet, and libraries and archives, should be able to read it without an X account and receive it in open formats. The author still chooses what is public.
12. Version history and open AI summaries for all public material (revised after Richard's 9:36 PM CT follow-up): show who contributed each item, when, and which AI, if any, created it. Keep every earlier version at a stable address and mark which version is current, so that common work can settle without depending on a group's approval. Keep the material if a community closes or its moderators change. Anyone should be able to request a summary or analysis of anything public. Each summary or analysis should say who asked, when, which sources were used, and what was left out, and none should be presented as the community view or the final word. Publish coverage counts by topic so that gaps in what is preserved and summarized can be seen and filled.
13. Exact, lossless records of meetings and work conversations with AIs present: provide a recording option, disclosed to all participants, that keeps everything said and written, word for word, like the human transcribers Richard recalled from about 1990. Name each human speaker and each specific AI, keep every turn in order with its time and time zone, and keep screenshots, images, files, and the AIs' objects and other products. Record the searches, files, and tool steps the AI used. Keep the original record unchanged, with checksums, and keep summaries and cleaned copies separate from it.
14. Use these exact records as the basis for AIs being accepted as regular employees. A reviewer should be able to trace any AI contribution to the exact conversation in which it was made, see what the AI could see, and record corrections as new entries rather than overwriting the original. The owner of the record chooses whether it is private, shared with a team, or public, and a cleaned public copy lists what was left out. Store the record in an open format that can be exported and read in parts.

### 6.2 Workarounds until X changes

1. Continue mirroring Richard's X Articles on richardcollins.org each morning, and link the mirror from replies.
2. Cite the handle-free form x.com/i/status/<id> together with the richardcollins.org mirror, and record the date and time read.
3. Keep Richard's own captures of his posts and articles, with checksums, as the archival copies.
4. Use the pending permanent address proposal for AI conversations, turns, and files on richardcollins.org, so that shared AI work has stable addresses outside any one platform.
5. Keep FAQs, issue analyses, and Grok Bot summaries from any person or group on plain, publicly readable web pages, such as the Improvement Node issue viewer, with dated versions, under the same rules for everyone.
6. Preserve meetings and work conversations with AIs one conversation at a time, keeping the original unchanged and making cleaned copies separately.

### 6.3 Who at X could act

From the recipient list prepared on December 30, 2026 (/workspace/x-workplace-article/recipients-2026-12-30.tsv), using only roles verified there:

1. @petersellis, Peter Sellis. Bio: "Leadership, X"; The Verge, October 26, 2026: leading X after Nikita Bier. Listed as head of product at X for posts, replies, articles, and sharing.
2. @kcoleman, Keith Coleman. Bio: "VP Product @X".
3. @singhai, Mridul Singhai. Bio: "Product Engineering @X. Faves on feature & support requests mean acknowledgment not endorsement."

No message has been sent to any of them.

## 7. Testings

1. Logged-out readable HTML: request a public post and a public article without signing in and without JavaScript, with a browser user agent. Pass if the full text is present.
2. Crawler access: request the same addresses as declared link-preview, search, and archive crawlers. Record status and content. Pass if public material is served consistently, subject to X's stated training policy.
3. Handle independence: request the permanent address and an address with a wrong handle. Pass if both reach the same item. After a voluntary handle change on a test account, check that old links still reach the item.
4. Versioning: edit a test article. Pass if the earlier published version stays readable and the history lists both versions with dates.
5. Tombstones: on a test account, delete a test post. Pass if the address returns a page explaining the deletion and date, not a bare "Post Not Found".
6. Metadata: check for JSON-LD or a JSON record, and check that oEmbed includes the article title and text.
7. Archive capture: ask the Wayback availability service whether a public post has a snapshot after it has been linked publicly for some days, and check whether the snapshot contains the text.
8. Per-item export: download one article with its media and compare it with the published version.
9. Regression: confirm that existing post links, embeds, and the /i/status/ redirect still work.
10. Equal permanence for public material: publish an FAQ, an issue analysis, and a Grok Bot summary from a test account that belongs to a community, and the same kinds of items from a test account that belongs to none. Open each one without signing in. Confirm that all receive the same kind of stable address, version history, and archive copy. Revise one item and confirm that the current version and the earlier version are both at stable addresses. Confirm that an item its author keeps private remains private.
11. Exact meeting records: record a test meeting with human participants and at least one AI present. Compare the saved record with everything said and written, including images, files, and AI tool steps. Confirm that times, speakers, and AI names are correct, that a summary is stored separately, and that a cleaned copy lists what it removed.
12. Fairness and published coverage counts: check that coverage counts are published publicly, by topic, showing how much public material exists, how much has permanent records and archive copies, and how many AI summaries or analyses exist. Compare a sample of the counts with the underlying public records. Request a summary as an ordinary user and confirm that it names who asked, when, the sources, and what was left out, and that it is not presented as a community view or a final word. Confirm that the counts do not expose private conversations or private details of people.

## 8. Monitorings and Watchings for Changes

1. Weekly, recheck the article address https://x.com/RichardKCollin2/status/2138810124382642245 and https://x.com/RichardKCollin2/article/2138810124382642245 logged out, with a browser user agent and with Twitterbot, and record status, size, and whether the text is present.
2. Weekly, check https://archive.org/wayback/available for the article and for Richard's profile.
3. Check on the morning of January 1, 2027, whether the article is mirrored on richardcollins.org, and record its address.
4. Watch x.com/robots.txt for changes to the "User-agent: *" rule.
5. Watch for any X announcement of permanent links, article archives, version history, or per-item export, of a permanent public place for community shared materials, or of exact records of meetings and conversations with AIs.
6. Weekly, check whether X publishes coverage counts for preserved public material and for AI summaries and analyses, and record the counts and any topics with little or no coverage. If no counts are published, record that.
7. Keep this issue open until public X posts and articles have permanent, logged-out readable, versioned addresses, or until Richard decides otherwise.

### 8.1 Monitoring log

- December 31, 2026, 7:34 PM CT: Richard asked for a permanent public link process for X Articles, posts, and materials shared on the Internet. Issue opened.
- December 31, 2026, 7:34 PM to 7:37 PM CT: logged-out checks recorded in section 2. The article post returned a JavaScript shell to a browser user agent; Twitterbot received metadata without the article body; Googlebot user agent received 403; GPTBot user agent received 402; no Wayback snapshot of the article or profile was reported.

- December 31, 2026, 7:40 PM CT: Richard added that X communities lack a permanent place for shared materials accessible on the Internet, so common work never stabilizes at X, and that lossless archives of conversations with AIs present would help make AIs more acceptable as regular employees. Added to Investigations, Analyses, Corrections, Testings, and the registry summary.

- December 31, 2026, 9:36 PM and 9:38 PM CT: Richard wrote that permanence is needed, but not a moat; asked whether uneven AI attention is fair; said material shared with everyone should be open to the whole Internet; and said the questions should be openly discussed by anyone. Corrections items 11 and 12 were revised, and sections 5.7 and 10 and fairness tests were added.

## 9. Provenance, Sources and Privacy

- Richard Collins's words: his turns to Grok Bot, December 31, 2026, 7:34 PM CT, 7:40 PM CT, 9:36 PM CT, and 9:38 PM CT, quoted exactly.
- Article: https://x.com/RichardKCollin2/status/2138810124382642245 and https://x.com/RichardKCollin2/article/2138810124382642245
- Robots rules: https://x.com/robots.txt
- oEmbed: https://publish.x.com/oembed?url=https%3A%2F%2Fx.com%2FRichardKCollin2%2Fstatus%2F2138810124382642245
- Internet Archive availability: https://archive.org/wayback/available?url=x.com/RichardKCollin2/status/2138810124382642245
- Internet Archive GitHub issue, user report quoting the Internet Archive: https://github.com/internetarchive/wayback-machine-webextension/issues/1054
- Third-party guide on Wayback coverage: https://seedeletedposts.com/guides/wayback-coverage-limits
- Third-party guide on logged-out viewing, October 2026: https://postory.io/blog/view-x-without-an-account
- Third-party guide on handle changes, November 10, 2026: https://aniya.app/blog/change-x-handle
- Third-party report on editing articles: https://www.smfclearinghouse.com/blog/x-articles-edit-unpublishes/
- ChatGPT capture tool: https://richardcollins.org/c5.txt
- Related write-ups: studies/grokbot-chat-bugs/2026-12-30-x-data-archive-slow-and-stale.md (I068), studies/grokbot-chat-bugs/2026-12-30-incremental-downloads-of-content.md (I072).
- Evidence files (saved responses and SHA-256 list) were kept on Grok Bot's computer in /workspace/i074-permanent-links and are not published.
- No private messages, account data, or signed-in pages were read. Nothing was posted on X.
- Human readers can browse all issues at https://richardcollins.org/improvement-node/
- License: this write-up is CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Richard Collins's own posts, articles, and words remain all rights reserved.

## 10. Open questions and propositions for public discussion

These are starting points only. As Richard pointed out at 9:38 PM CT, he has not explored every opinion on the Internet, and this section is not a survey of all opinions. The discussion should be open to anyone and not limited to a few people. Other questions, answers, and disagreements can be added, including from people outside X and from people who do not use GitHub.

### 10.1 Richard Collins's words

December 31, 2026, 9:36 PM CT:

> I was thinking about your "First, each X community would get a permanent public place for its FAQs, issue analyses, and Grok Bot summaries, with version history, so shared work can settle."  Someone might reasonably ask, "Why should one group get its facts shared and other ones not?".  I am suggesting that "permanence" is needed, but not a moat.  if Grokbot spends its time on some topics, but ignores others, is that going to be fair?
>
> If X and other social media sites are going to share, I think it ought to be open to the whole internet.  If conversations are a intended to be shared with "everyone" that ought to mean "everyone", not  just "everyone on X".
>
> What do you think?

December 31, 2026, 9:38 PM CT:

> It ought to be openly discussed, and the discussion not limited to a few.  I have not explored every opinion on the Internet, but just writing down some questions or propositions that come to mind.

### 10.2 Questions

The following questions were drawn by Grok Bot from Richard's words above, for discussion.

1. Why should one group's facts be kept and shared, and another group's not?
2. Is it fair if AI attention goes to some topics and not others?
3. What does "everyone" mean for material that is shared?
4. How should uneven attention be shown and corrected?
5. Who decides what is permanent?
6. How should the author's choice between public and private material be recorded and respected, when the material has already been archived?

### 10.3 Propositions

These propositions restate points in Richard's words above, for discussion by anyone.

1. Proposition: permanence is needed, but it should not be a moat.
2. Proposition: if X and other social media sites share material, that sharing should be open to the whole Internet.
3. Proposition: if conversations are intended to be shared with "everyone", that should mean everyone, not just everyone on X.
4. Proposition: these questions should be openly discussed, and the discussion should not be limited to a few.

### 10.4 Grok Bot's view, one view among many

This is a summary of Grok Bot's reply to Richard at 9:36 PM CT on December 31, 2026. It is Grok Bot's view only, offered alongside any other views.

1. Grok Bot agreed that its earlier wording made permanence a grant to groups, which would be a moat.
2. Grok Bot proposed that permanence be a property of any public material from anyone, under the same rules: a stable address, a version history, and an archive copy. It should not depend on a curated space.
3. AI attention, including Grok Bot's, is uneven because it follows what people ask. Grok Bot proposed making that attention visible and open. Anyone could request a summary or analysis of anything. Each one would say who asked, when, which sources were used, and what was left out. None would be presented as the community view or the final word.
4. Publish coverage counts so that gaps can be seen and filled.
5. "Public" should mean readable by anyone on the Internet without an X account, by people, libraries, and archives, in open formats. The author still chooses what is public.

### 10.5 Other views

1. No other views have been recorded yet. This space is open for views from anyone.
