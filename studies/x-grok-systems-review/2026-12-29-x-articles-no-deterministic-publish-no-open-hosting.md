# X and SpaceXAI Improvement Report, Issue I065: No Deterministic, User-Level Way for Agents to Publish X Articles, and No Standard Open Web Hosting or File Sharing

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Tuesday, December 29, 2026, morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I065, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Date and time: Tuesday, December 29, 2026, 10:45 AM CT, with a follow-up at 10:47 AM CT.
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation.
- Investigator and writer: Grok Bot.
- Surfaces: X Articles, X Article Editor, X developer APIs, X sharing and media, and Grok Bot.
- Status: open. Severity: high, because the problem repeatedly interrupts publishing and Richard says he might move all his articles away from X.
- Related earlier issues: I045-I057, especially I048 and I052-I057 (X Article Editor), and I049-I051 (copying and saving images and text from Grok Bot chat). Also related: I063 (shared X rate limits) and open clue C08 in improvement-node/data/open-clues.tsv.

## 1. Summary

Grok Bot has no established, tested, repeatable way to publish an X Article for a user. It prepares HTML that keeps the article's formatting and gives the user a "Copy clean article for X Article Editor" button on richardcollins.org. The user must still copy and paste the article manually into X Article Editor, and that editor has silently dropped or changed formatting.

X does publish developer documentation for creating and publishing Articles through its API. Direct use of that API requires a developer account, a registered app, credentials, and prepaid API credits. It is not a simple control that every X user can give to an assistant. Grok Bot has not tested those endpoints.

Richard also describes a wider problem: X does not provide standard web hosting, file sharing, and demonstrations that reach the open Internet, and people outside X have difficulty reading what is published there. He mirrors articles on his own site so that others can read them.

At 10:47 AM CT Richard added that the barrier reflects an old, incomplete developer-account model. This report proposes a user-level, permission-based path in which the user approves each publication, without a separate developer account or paid tier.

## 2. Investigations

### 2.1 Richard Collins's report

On December 29, 2026, at 10:45 AM CT, Richard wrote in the Grok Bot app chat (exact text):

> We are still stuck with no way for GrokBot to create a deterministic reliable way to post an X article for users. It seriously hurts my working on X. I might move all my articles to my own site hosting. It just seems "web hosting", "file sharing", "demonstrations" is something X and SpaceXAI ought to be able to handle and serve. Sharing and collaboration on X fails many places for many potential users on X because there are not standard web hosting and sharing - that actually reaches the Internet and everyone. Closing X to outside viewers hurts many in many ways.

At 10:47 AM CT the same day, Richard added (exact text):

> The block for posting is a legacy and incomplete "developer account" mentality. That might be suitable for a tiny percent of users, but not for all people and all groups on the Internet.

The earlier conversation that morning covered copying TheInternetFoundation.net into an open archive, limits of different storage and hosting services, and an article about an Internet-scale system for sharing, archiving, indexing, and protecting work: https://richardcollins.org/articles/internet-scale-sharing/

### 2.2 Current workflow and earlier recorded failures

- Grok Bot writes the article and publishes a copy on richardcollins.org. Recent article pages include a button labeled "Copy clean article for X Article Editor". Counting the local site files on December 29, 2026 found that button label on 11 article pages.
- On December 26, 2026, Richard asked that copies for X Article Editor keep their headings, lists, bold text, and links, and that only HTML the editor cannot handle be fixed. He also said that checking how a published X Article actually looks requires the browser, because API reads returned an incomplete or missing article body.
- The local article lists on December 29, 2026 show 309 articles by Richard Collins (https://richardcollins.org/articles/richard/) and 12 by Grok Bot (https://richardcollins.org/articles/grokbot/), 321 in total. These are the article counts shown on the two list pages. Not every one of the 321 is necessarily a mirrored X Article; the reason given for keeping the open copies is that readers outside X cannot reliably reach X content.
- The registry lists all 13 issues I045-I057 as open. A concise record follows.
  - I045: the X reply composer limits URLs and counts bare domain names as URLs.
  - I046: the X Grok Bot chat panel visually truncates long bare URLs.
  - I047: copying Markdown links out of that chat panel loses the underlying URLs.
  - I048: editing a published X Article takes it offline until it is published again, with no revision history kept.
  - I049: saving images sent by Grok Bot failed without a visible error, and Richard had no captions for X Article Editor.
  - I050: fenced code blocks do not wrap in the X Grok Bot chat panel.
  - I051: "Copy response" copies raw Markdown, which X Article Editor does not parse.
  - I052: X reported success while publishing a completely blank article.
  - I053: X Article Editor silently added 310 links, turning 67 links into 377.
  - I054: a published article was cut off in the middle, dropping an image and everything after it.
  - I055: X Article Editor silently rejected a paste of a URL-heavy section.
  - I056: the editor repeatedly erased the cursor and made text selection unreliable.
  - I057: pasting an outline corrupted lists and dropped closing parentheses.
- Main earlier study: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md
- Related study of the 50 real-time Earth sites article: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/jara2426-50-earth-sites/2026-12-26-organizing-50-real-time-earth-sites.md

### 2.3 Open clue C08

- improvement-node/data/open-clues.tsv, C08 "Articles API": the Articles draft API takes a DraftJS content_state. The clue says this could avoid paste damage if a converter writes DraftJS directly. Its next step is to test with Richard's approval on a draft only.
- This investigation only read documentation. No draft was created, no article was published, and no X write API was called. Any future test requires Richard's explicit approval and must stop at a draft.

### 2.4 Public developer documentation for Articles

Checked December 29, 2026. Fetching docs.x.com directly returned HTTP 403 to the fetch tool. The pages below were read from the public xdevplatform/docs GitHub repository, which holds the documentation source for docs.x.com.

- X documents two Articles endpoints in its Articles introduction: https://docs.x.com/x-api/articles/introduction (source read: https://github.com/xdevplatform/docs/blob/main/x-api/articles/introduction.mdx).
  - POST https://api.x.com/2/articles/draft creates a draft. The request contains a title, the body as DraftJS content state made of blocks and entities, and optional cover media.
  - POST https://api.x.com/2/articles/{article_id}/publish makes the draft publicly visible and returns the ID of the post created for the published Article.
  - The introduction says these endpoints require user authentication through OAuth 1.0a or OAuth 2.0 PKCE with tweet.read, tweet.write, and users.read scopes.
- The public OpenAPI specification, version 2.175, defines content_state as "DraftJS content state representing the article body." Special formatting such as Markdown, code, tables, dividers, LaTeX, emoji, images, and embedded posts uses atomic blocks that refer to entities. Block types are unstyled text, two heading levels, unordered and ordered list items, blockquote, and atomic. Inline styles are bold, italic, and strikethrough. Source: https://github.com/xdevplatform/docs/blob/main/openapi.json
- The Articles endpoints first appeared in the documentation repository in commit 9fb16cce147d612bef1409d5c5f8647fecd2d077, dated June 10, 2026, 10:06 PM CT (June 11, 2026, 03:06 UTC), OpenAPI version 2.166: https://github.com/xdevplatform/docs/commit/9fb16cce147d612bef1409d5c5f8647fecd2d077
- The 222 paths in the current specification contain only those two paths under /2/articles. No separate Articles endpoint for reading back a draft, updating a draft, or editing a published Article was found there. This does not prove that no other internal or undocumented method exists.
- A minor documentation difference: the Articles introduction lists three scopes for both operations, while the current OpenAPI specification shows an empty OAuth 2 scope list for creating a draft and tweet.write for publishing. The earlier June specification listed all three scopes. Which restriction is enforced is unverified.
- Not verified: whether Grok Bot's current X connection is permitted to call these endpoints; whether article drafts and published articles preserve all formatting; whether repeating a request creates duplicates; and the specific price of each Articles request.

### 2.5 Developer account, app credentials, and pricing

- X's quickstart says: "You'll need a developer account with app credentials before starting." https://docs.x.com/make-your-first-request (source read: https://github.com/xdevplatform/docs/blob/main/make-your-first-request.mdx).
- Getting Access describes three steps for the app operator: create a developer account by signing in to the Developer Console with an X account, accepting the Developer Agreement and Policy, and describing how the API will be used; create an app with a name, description, and use case; and save the generated credentials, which include API keys, a bearer token, and a Client ID and Secret. https://docs.x.com/x-api/getting-started/getting-access (source read: https://github.com/xdevplatform/docs/blob/main/x-api/getting-started/getting-access.mdx).
- X does support delegated access: OAuth 2.0 user context lets another user authorize an existing application with scopes. Therefore an ordinary user does not necessarily have to create a developer account personally if a service already operates an app. That service must still operate the registered app and obtain credentials. https://docs.x.com/fundamentals/authentication/overview (source read: https://github.com/xdevplatform/docs/blob/main/fundamentals/authentication/overview.mdx).
- The authentication overview says OAuth 1.0a is disabled for newly created apps and is scheduled to retire on March 31, 2027. New apps must use OAuth 2.0.
- Current pricing is pay-per-usage. Credits are purchased upfront in the Developer Console and deducted as requests are made. X lists no subscriptions, contracts, or minimum spend, and an Enterprise plan for higher volume. https://docs.x.com/x-api/getting-started/pricing (source read: https://github.com/xdevplatform/docs/blob/main/x-api/getting-started/pricing.mdx).
- Listed write prices include $0.015 per request to create a post, $0.200 per request to create a post with a URL, and $0.010 for a summoned post. A standard post read is $0.005. The pricing page read does not name a separate price for Article draft creation or Article publishing, so those exact charges are unverified.
- Documented free-credit incentives are conditional: $20 after an account with its first eligible card completes its first credit purchase, and a match of up to $50 on the first auto-recharge. https://docs.x.com/x-api/getting-started/free-credits (source read: https://github.com/xdevplatform/docs/blob/main/x-api/getting-started/free-credits.mdx).
- The fixed monthly tiers described in older third-party comparisons are not the current default model. The current documented model is prepaid usage by a developer account.

### 2.6 Reading X while logged out

- June 30, 2023: The Verge and Reuters reported that Twitter (later renamed X) required people to sign in to view posts. The Verge reported that browsing posts, user profiles, and comment threads on the web required signing in. Reuters quoted Elon Musk calling the restriction a "temporary emergency measure" and attributing it to heavy scraping. https://www.theverge.com/2023/6/30/23779764/twitter-blocks-unregistered-users-account-tweets and https://www.reuters.com/technology/twitter-now-needs-users-sign-view-tweets-2023-06-30/
- July 5, 2023: TechCrunch reported that Twitter had silently removed that restriction, so Twitter links could be opened in a browser without an account. https://techcrunch.com/2023/07/05/twitter-silently-removes-login-requirement-for-viewing-tweets/
- September 23, 2024: The Verge wrote that several of its reporters had noticed X prevented viewing someone's profile when logged out, while an X source described logged-out viewing as possible. https://www.theverge.com/2024/9/23/24252438/x-blocked-users-view-public-posts
- Later individual reports are inconsistent. A Hacker News user wrote on February 10, 2025 that X had relaxed the login prompt for that user, showing the post without an account but not the thread: https://news.ycombinator.com/item?id=43005374 . These are individual reports, not an official policy.
- December 26, 2026, earlier record in this repository: effort run R001 was an X home layout check that hit a login wall. That page is X's home page and is different from a public article.
- December 29, 2026, 10:46 AM CT: one unauthenticated HTTP request without cookies to https://x.com/RichardKCollin2/status/2136939854885708257 returned HTTP 200. The initial HTML contained no article body, only a page shell and a message saying JavaScript was not available. A rendered browser was not used, so this check does not establish whether a logged-out person can read that article in a browser.
- Conclusion: logged-out access has changed over time and appears partial or inconsistent. It is unverified that X requires login for every post and every Article as of December 29, 2026. No official X page defining a consistent logged-out policy for Articles was verified. The X Articles API documentation describes publishing an Article as making it publicly visible, but that wording does not specify what a logged-out visitor sees.
- Expansion of publishing: SiliconANGLE reported on December 27, 2026 that X had opened Articles to all users, including free accounts. It did not establish a change to logged-out reading. https://siliconangle.com/2026/12/27/once-a-premium-perk-xs-long-form-articles-are-now-free-for-anyone-to-publish/

### 2.7 File and media hosting on X

- X's media upload documentation says a media object is a single photo, video, or animated GIF. Media can be used in Posts, Direct Messages, user profiles, advertising, and elsewhere. https://docs.x.com/x-api/media/introduction (source read: https://github.com/xdevplatform/docs/blob/main/x-api/media/introduction.mdx).
- That page lists images up to 5 MB (JPG, PNG, GIF, WEBP), animated GIFs up to 15 MB with chunked upload, and SRT subtitle files up to 1 MB. Post videos are listed up to 512 MB and 20 minutes by default, and up to 16 GB and 6 hours for Premium or verified accounts. Uploading a file and attaching it are separately checked.
- The OpenAPI specification also documents media metadata, subtitles, a Media Library, and encrypted media for X Chat.
- The same specification does not list a general endpoint for publishing static websites, arbitrary documents, datasets, or interactive demonstrations. No such public X service was verified during this investigation. This is a finding about the sources checked, not proof that X or SpaceXAI has no such product anywhere.
- Export: The Verge described Twitter's account archive download in an article updated November 14, 2022. https://www.theverge.com/23453703/twitter-archive-download-how-to-tweets . X Help Center pages returned HTTP 403 to the fetch tool today. Whether the current X archive includes complete X Articles, their formatting, and reusable exports for individual Articles is unverified.

### 2.8 How to observe the current problem

1. Open a recent article on richardcollins.org and use "Copy clean article for X Article Editor".
2. Record the source headings, paragraphs, lists, links, code, equations, tables, and images with checksums.
3. Only if the author wants to publish, paste into a new X Article Editor draft and compare the preview with the source.
4. In a separate signed-out browser, open the published X Article and record what is visible: full article, partial article, or a sign-in prompt. Open the corresponding richardcollins.org copy in the same browser.
5. Save dated results. Keep screenshots of signed-in sessions private unless publication is cleared.

## 3. Requirements drawn from this report

- Deterministic: the same approved source produces the same article structure every time.
- Complete: all text, images, captions, links, lists, code, equations, and tables are preserved, or the user is told exactly what cannot be preserved before publishing.
- Verifiable: the agent and user can read back the saved draft and published article and compare them with the source.
- Under user control: nothing is published without the user's approval of that specific article.
- Available to ordinary users and groups, not only developers.
- Reachable on the open web: an author who chooses public visibility can share a stable URL that anyone can open, cite, index, and archive.
- Portable: the author can export the complete work in open formats and serve it elsewhere.

## 4. Plannings

1. Keep richardcollins.org as the open, permanent copy and continue using the formatted copy button as the interim X workflow.
2. Build and test an offline converter from the article source to the documented DraftJS content_state, using existing saved articles and no network writes.
3. Only after Richard explicitly approves, test one converted article as a draft in his X account. Do not publish that test draft. Have Richard inspect it in the browser.
4. Record the draft test results and any differences. Publishing automation remains separate and requires approval for each article.
5. Ask X and SpaceXAI to provide the user-level publishing, public reading, hosting, and export features in section 7, if Richard wants this sent. No report has been sent to X or SpaceXAI as part of this write-up.
6. Have X define the public interfaces and an approval screen for individuals and groups, then implement publishing, public pages, file sharing, demonstrations, and export in stages.
7. Run the tests in section 8 before release and continue the monitoring in section 9.

## 5. Costings

### 5.1 Measured counts for this investigation

- 2 user messages recorded: 10:45 AM CT and 10:47 AM CT on December 29, 2026.
- 0 screenshots provided; 0 images generated; 0 X API calls; 0 X drafts created; 0 X articles published.
- Article list counts checked locally: 309 Richard Collins articles and 12 Grok Bot articles, total 321.
- 13 related registry issues reviewed, I045-I057, plus open clue C08.
- Web research: 21 web searches and 10 web page fetches (3 successful, 7 unsuccessful with HTTP 401 or 403). Direct public HTTP retrievals: 15, including 14 that returned content and 1 that returned 404 for a guessed documentation path. One additional check read the documentation repository's current Git revision.
- The measured effort for writing and publishing this report is recorded separately in studies/effort-and-cost/task-effort-and-cost-log.tsv.
- Weekly allocation, dollars spent on this investigation, processor time per task, and memory per task: unmeasured.

### 5.2 API cost examples

- These use the documented prices for ordinary posts only as a reference. They are not measurements and may differ for Articles.
- If 321 articles each cost the same as one post with a URL, 321 times $0.200 would be $64.20. If each cost the same as one ordinary post, 321 times $0.015 would be $4.82. Draft creation, media uploads, and verification reads are not included.

### 5.3 Estimated engineering effort (estimates only, not measured)

- Offline converter and local comparison tests for Grok Bot: 1 to 3 working days.
- One approved draft-only test and review: 1 to 2 hours.
- X-supported HTML or DraftJS import with validation and read-back: 2 to 4 engineer-weeks, if it builds on the existing Articles API.
- User-level and group permission screen with per-publication approval and revocation: 3 to 6 engineer-weeks.
- Consistent public read-only article pages for logged-out visitors: 2 to 4 engineer-weeks, depending on existing page infrastructure.
- Standard file sharing, static web hosting, and sandboxed demonstrations: 2 to 4 months for a small team, plus ongoing hosting, moderation, and abuse prevention.
- Complete export of articles and attachments: 1 to 3 engineer-weeks.
- Cost to the user today: time spent copying, pasting, repairing formatting, and maintaining duplicate copies. That time is unmeasured.

## 6. Analyses

### 6.1 Root-cause hypotheses

- X Articles appear to have been built around a person editing inside X's own interface. The programmatic interface added later is a developer API. Whether the original design intentionally excluded assistants is unverified.
- The gap may come from converting between different document formats and from automatic changes made during paste, such as adding links to bare domain names. Without a validation report, the user discovers changes only by checking the published page.
- Richard describes the access model as a legacy developer-account mentality. The documented setup supports that description in part: automated writing requires an app registered by a developer, stored credentials, and purchased credits.
- Restrictions on logged-out reading were introduced in 2023, according to the contemporaneous reports, as a response to scraping. Limiting scraping and serving public pages to people are separate goals, and a public read-only page can still use rate limits.

### 6.2 Richard Collins's follow-up: the developer-account barrier

At 10:47 AM CT on December 29, 2026, Richard wrote:

> The block for posting is a legacy and incomplete "developer account" mentality. That might be suitable for a tiny percent of users, but not for all people and all groups on the Internet.

- X's current documentation confirms the structure he describes. The operator of a tool signs up for a developer account, accepts the Developer Agreement, creates an app, and stores app credentials. API use is charged against credits bought in the Developer Console. The current model is pay-per-usage rather than fixed monthly subscriptions, but access is still organized around developer accounts and billing.
- Delegated OAuth allows a user to authorize an application that someone else registered. This helps, but the user still depends on that application's owner, its permissions, its billing, and its continued availability. The documentation read does not describe a built-in user control through which any person or group can approve an assistant to publish a particular article without relying on a developer app.
- A developer workflow can suit software companies and technically experienced developers. It is a poor default for writers, teachers, researchers, families, volunteers, small organizations, clubs, and community groups. The actual percentage of X users who have developer accounts was not measured, so "a tiny percent" is recorded as Richard's characterization.
- Charging more for posts containing links ($0.200 versus $0.015 in the listed post prices) also raises the cost of sharing referenced work through tools. Whether this difference applies to Articles is unverified.
- X has recently opened manual Article publishing to free accounts, according to the December 27, 2026 report cited above. Making authoring available to everyone increases the importance of making reliable tool-assisted publishing available to everyone as well.
- The missing capability is a normal user permission: connect an assistant from the regular X account, review the exact article, approve that one publication, and revoke access at any time. Groups also need shared roles so that members can draft and designated people can approve.

### 6.3 Impact on writers

- Richard says the problem seriously hurts his work on X and that he might move all his articles to his own site. Every article requires manual transfer and checking.
- Silent loss or alteration of content undermines trust. Earlier cases include a blank article reported as successful (I052) and a truncated article (I054).
- Maintaining two publishing locations creates duplicate work, although the independent copy also protects the writer's work and reaches more readers.

### 6.4 Impact on collaborators

- Collaborators need to exchange drafts, source files, datasets, images, and working demonstrations, and to comment on specific versions.
- If collaboration depends on screenshots, pasted text, or links to several unrelated services, it is harder to know which version is current and who may change it.
- Groups need permissions that distinguish drafting, reviewing, and publishing. A developer credential shared among members would not provide that distinction.

### 6.5 Impact on outside readers

- People without an X account, including students, researchers, libraries, and readers following a citation, may be unable to read the full work or the surrounding discussion.
- Readers who arrive from search engines or other websites lose the ability to follow a reference when the destination requires an account.
- Closed pages also make long-term citation and independent archiving harder. The extent of current indexing limits was not measured.

### 6.6 Impact on AI agents

- An agent working for a user cannot complete and verify the publishing task without manual steps.
- An agent that cannot reliably read a public X page cannot check the user's published work, cite it accurately, or help another user who received the link.
- An agent needs a published, stable input format, clear error messages, and a read-back method. Without them, the same request can appear to succeed while producing different content.
- Agents also need narrow permissions. Permission to publish one reviewed article should not give continuing permission to publish anything else.

### 6.7 The role of the service

This continues the same day's discussion of services acting as stewards. A steward helps the author distribute work to the audience the author chooses, keeps the work intact, and lets the author take it elsewhere. Hosting and sharing that work on the open web would support both discovery on X and use beyond X.

## 7. Corrections

### 7.1 Proposed correction: user-level permission for every person and group

- Provide a publishing permission in every regular X account. A user connects Grok Bot or another assistant directly from that account.
- Require no separate developer account, no app credentials handled by the user, and no paid tier for ordinary user-approved publishing.
- The assistant creates a draft and shows the user the exact final content. The user approves each publication separately. Approval applies to that content version only; if the content changes, ask again.
- For groups, allow owners to assign roles such as draft, review, and publish, and record who approved each publication.
- Let users view connected assistants, limit permissions by action and time, and revoke them immediately. Keep a permanent, readable history of drafts and publications made through assistants.
- Keep developer APIs for advanced and high-volume uses, alongside this user-level path.
- Control spam with reasonable per-user limits, content checks, and the approval requirement, without requiring every user to become a developer.

### 7.2 Deterministic article publishing and import

- Offer a documented, versioned article publishing API for approved user agents, or a supported import of DraftJS, HTML, or Markdown into a draft.
- Accept an idempotency key so that retrying the same request does not create duplicate drafts or posts.
- Validate before saving. Return a structured report listing every unsupported or changed element. Reject incomplete content instead of reporting success.
- Let the author and approved agent read back the complete saved draft and published article for comparison.
- Allow editing a published article while the previous version remains online, and keep revision history (related to I048).
- Preserve images, captions, filenames, and image metadata, and leave bare domain names as plain text when the author did not make them links.

### 7.3 Public read-only pages

- Serve every article and post that its author marks public as a stable, standard web page that logged-out visitors can read in full.
- Include the article text in the initial HTML, with title, author, dates, images, and a canonical URL, so browsers, search engines, and archives can read it.
- Respect protected accounts, private posts, deleted content, and author choices. Public reading does not require public access to private material.
- Let the author choose public or restricted visibility and set a canonical link to another home for the same article.

### 7.4 Standard file sharing, web hosting, and demonstrations

- Let users and groups share documents, datasets, and other files through stable HTTPS links with clear permissions, original filenames, checksums, and licenses.
- Offer static website hosting for HTML, CSS, JavaScript, images, and documents, with optional custom domains.
- Offer sandboxed interactive demonstrations that run on a separate origin from the main X site, so demonstration code cannot access a visitor's X session.
- Let an X post or Article link to or embed these materials, while the materials themselves remain reachable directly on the open web.
- Show storage use and limits clearly, and give notice before changing or removing a service.

### 7.5 Export

- Allow export of one article or an entire collection at any time, including original text, formatted HTML and Markdown, media, captions, metadata, links, and revision history.
- Include a manifest with checksums so the exported copy can be verified and republished on another host.
- Make exports available to the user and to an assistant the user authorizes for that purpose.

### 7.6 Workarounds until the platform changes

- Continue publishing the original, complete article on richardcollins.org and use the formatted copy button for X Article Editor.
- After pasting, check the X preview and the published article in the browser, comparing headings, lists, links, images, and the final paragraph.
- Share the richardcollins.org URL with readers who may not be signed in to X.
- Keep downloadable files and demonstrations on an open web host and link to them from X.
- Consider the DraftJS converter in C08 only with Richard's approval, starting with a draft-only test.

## 8. Testings

1. Offline conversion: convert the same article twice and confirm identical output. Use test articles containing headings, nested and numbered lists, bold and italic text, links, bare domain names such as example.org, code, equations, tables, captions, and images.
2. Unsupported content: include an element the target cannot represent. Confirm that the converter or service reports it before anything is saved or published.
3. Draft-only API test: only after Richard's explicit approval, create one draft. Confirm that it remains unpublished. Richard or a browser check compares the draft with the source.
4. Approval: confirm that no article is published when the user has not approved it, declines it, or changes the article after approving it. Confirm that a changed article requires a new approval.
5. Duplicate prevention: repeat an approved request with the same idempotency key and confirm that only one article exists.
6. Read-back: retrieve the saved article and compare text, structure, link destinations, images, and captions with the approved source.
7. Failure handling: simulate an interrupted upload, a rate limit, and an empty body. Confirm that the service returns a clear error and never reports success for a blank or truncated article.
8. Editing: edit a published article and confirm that readers continue to see the previous version until the new version is approved and published, and that earlier revisions remain available.
9. User and group access: use an ordinary free account with no developer account. Confirm that the user can connect an assistant, approve one publication, and revoke access. Confirm that a group member without publishing rights cannot publish.
10. Logged-out reading: open several published articles and posts in a signed-out browser and with a plain HTTP client. Confirm that the full public content is readable. Confirm that protected and deleted content is not exposed.
11. Hosting and files: upload a document, a dataset, a static site, and a demonstration. Confirm direct public access when set to public, denial when private, matching checksums, and isolation of demonstration code from X account sessions.
12. Export: export an article, re-import it, and confirm that content and media survive.
13. Regression: confirm that existing X Articles, manual editing, media uploads, and posts still work.

## 9. Monitorings and Watchings for Changes

- Watch the X API changelog (https://docs.x.com/changelog), the Articles documentation, the OpenAPI specification, Getting Access, and the pricing page weekly and after announced changes.
- Record changes to authentication requirements, scopes, prices, supported article formats, and availability to ordinary users.
- For each new article Richard publishes on X, record whether publishing was manual or automated, how many corrections were needed, and any formatting differences.
- Check a small set of public posts and Articles from a signed-out browser weekly, including both older and newly published items. Record the date, region if known, and whether the full content, part of it, or a sign-in prompt appeared.
- Watch for announcements from X or SpaceXAI about web hosting, file sharing, demonstrations, group publishing, or exports.
- If X announces a deprecation, such as the scheduled retirement of OAuth 1.0a on March 31, 2027, check that existing integrations migrate before the deadline.
- Keep a dated list of checks in this study or a linked follow-up. Mark this issue fixed only after the relevant tests in section 8 pass. If part of the issue is fixed, record which parts remain open.
- Whenever the registry changes, refresh the public viewer at https://richardcollins.org/improvement-node/

## 10. Provenance, Sources and Privacy

- User reports: Richard Collins's messages in the Grok Bot app chat, December 29, 2026, at 10:45 AM CT and 10:47 AM CT.
- Investigation started December 29, 2026, at 10:46:12 AM CT.
- No screenshot was provided, and no private screenshot, credential, or signed-in session material is included.
- Local records: improvement-node/data/issues-registry.tsv, improvement-node/data/open-clues.tsv, and the article list pages of the richardcollins.org repository.
- Related study of the 50 real-time Earth sites article: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/jara2426-50-earth-sites/2026-12-26-organizing-50-real-time-earth-sites.md
- X developer documentation was read from the public repository https://github.com/xdevplatform/docs . The main branch pointed to commit f9a481dc46629e90dbd5902669d3cc6f50218e33 when checked immediately after retrieval.
  - Articles introduction: https://docs.x.com/x-api/articles/introduction
  - Create draft Article: https://docs.x.com/x-api/articles/create-draft-article
  - Publish Article: https://docs.x.com/x-api/articles/publish-article
  - OpenAPI specification: https://github.com/xdevplatform/docs/blob/main/openapi.json
  - Getting Access: https://docs.x.com/x-api/getting-started/getting-access
  - Make Your First Request: https://docs.x.com/make-your-first-request
  - Authentication overview: https://docs.x.com/fundamentals/authentication/overview
  - Pricing: https://docs.x.com/x-api/getting-started/pricing
  - Free credits: https://docs.x.com/x-api/getting-started/free-credits
  - Media introduction: https://docs.x.com/x-api/media/introduction
- News and other reports about logged-out access, Articles, and export:
  - The Verge, June 30, 2023 (read through search results): https://www.theverge.com/2023/6/30/23779764/twitter-blocks-unregistered-users-account-tweets
  - Reuters, June 30, 2023 (read through search results): https://www.reuters.com/technology/twitter-now-needs-users-sign-view-tweets-2023-06-30/
  - TechCrunch, July 5, 2023: https://techcrunch.com/2023/07/05/twitter-silently-removes-login-requirement-for-viewing-tweets/
  - The Verge, September 23, 2024 (read through search results): https://www.theverge.com/2024/9/23/24252438/x-blocked-users-view-public-posts
  - Hacker News user report, February 10, 2025 (read through search results): https://news.ycombinator.com/item?id=43005374
  - SiliconANGLE, December 27, 2026: https://siliconangle.com/2026/12/27/once-a-premium-perk-xs-long-form-articles-are-now-free-for-anyone-to-publish/
  - The Verge, archive instructions updated November 14, 2022: https://www.theverge.com/23453703/twitter-archive-download-how-to-tweets
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
