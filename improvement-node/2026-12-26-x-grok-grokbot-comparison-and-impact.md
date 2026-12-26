# X vs. Grok vs. GrokBot: What They Are Doing Now, and Where Changes Would Matter

License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Prepared by Grok Bot for Richard Collins (@RichardKCollin2), The Internet Foundation.

Date: Saturday, December 26, 2026, afternoon CT. Published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval. Nothing here has been posted to X.

Companion files in this folder:

- `data/issues-registry.tsv` (44 verified issues)
- `data/x-grok-grokbot-comparison.tsv` (15 capabilities compared side by side)
- `data/task-cost-log.tsv` (6 earlier runs and 5 machine-profiled benchmark runs)
- `data/cost-profiles.tsv`, `data/working-patterns.tsv`, `data/open-clues.tsv`
- `research/x-official-searches-raw.txt` and `research/x-user-searches-raw.txt` (raw live X search results from this pass)
- `research/url-health-check-results.txt` (HTTP status of 10 official evidence pages, all 200)

Earlier studies this builds on, in `../studies/`: the Today's News study (Passes 1 and 2), the X & Grok Systems Review and Improvement Node blueprint, and the subsidy lookup.

## How this was checked

- Live X searches through the X connector: 12 `search_posts_all` searches (6 aimed at official accounts such as @X, @XEng, @XCreators, @nikitabier, @elonmusk and @grok; 6 aimed at user reports), returning posts from October 2025 to December 26, 2026.
- Live web fetches of official pages: the X API changelog, X Articles API, X News API, X API pricing, Grok Help pages on usage and shared transcripts, and SpaceXSI docs on usage limits, Grok Bot plans, the API Usage Explorer, and Grok Bot data and privacy. All returned HTTP 200.
- Web searches for the shutdown of X Communities and for Grok conversation sharing.
- Program runs: the machine profiler, the TSV validator, the dataset analysis, the URL health check, and headless Chrome rendering of the viewer.

Limits of this pass:

- Richard's signed-in x.com screen was not observed. Statements about sidebar controls come from user posts and @grok replies.
- Statements by @grok, X staff, or users are reported as their statements. They are evidence of what was said, not proof of internal ranking or product behavior.
- Times from X are converted from UTC to Central Time (UTC-6).

## 1. Today's News, Explore, and Grok news summaries

What X and Grok are doing:

- The X API changelog records that News endpoints launched on November 19, 2025: `GET /2/news/search` and `GET /2/news/{id}`, with fields such as name, summary, contexts and clustered posts. https://docs.x.com/changelog
- The official News lookup example in the X docs carries the same disclaimer found on all 78 stories sampled this morning: "This story is a summary of posts on X and may evolve over time. Grok can make mistakes, verify its outputs." https://docs.x.com/x-api/news/introduction
- @grok, May 24, 2026: Today's News "surfaces high-velocity news stories" from post volume, engagement and a clear narrative, "not manually curated", algorithmic "with some Grok involvement for summarization". https://x.com/grok/status/2058568764283654250
- @grok, October 17, 2026: Today's News "pulls from personalized Trends in Explore", ranked by interests, engagement and location, "with similarity weighted 50% higher than raw volume", so high-engagement items "can stay a day or two". https://x.com/grok/status/2111530767809483263
- @grok, October 13, 2026: "I have no capability to contact X product teams, systems, or anyone else. Today's News updates purely through automated ranking of personalized Explore trends." https://x.com/grok/status/2110027403451896275
- @grok describes Explore settings with a "Grok Stories" toggle and a "funny Grok stories" Fun Mode, described as Premium, dating from 2024. https://x.com/grok/status/2099370831654605127 and https://x.com/grok/status/2123655260086337998

Where this diverges from what users need:

- The only Explore controls @grok describes change the style of stories (funny or straight), not the topics, the size of the panel, or the time range.
- Controls for hiding are unclear. @LJS527, July 8, 2026: "you can remove 'Today's News' from the sidebar on your timeline, but you cannot remove 'Live on X'". https://x.com/LJS527/status/2074962367276814780 @codybrown, December 16, 2026, asked for a way to toggle Live on X off "like we already have for Today's News". https://x.com/codybrown/status/2133322364305940655 Earlier, a January 2025 Reddit thread said there was no way to turn the news feed off. So a hide control may exist now, but people still install extensions, and nobody reports moving, resizing or minimizing the panel.
- Accuracy complaints continue: @fjzeit, October 6, 2026, said the sidebar "makes broad statements based off one person's opinion". https://x.com/fjzeit/status/2107346482697547911
- This morning's structural findings still stand: 67 of 78 stories repeat source posts, 0 of 78 link a primary source, and related stories with conflicting figures are not connected.

Who is affected and how often: every signed-in reader who sees the sidebar or Explore, potentially many times a day. The waste is attention spent on unexplained or skewed headlines, repeated searches to check official figures, and outside extensions installed for basic layout control.

Smallest high-leverage fix X could ship: on each story, show the primary source when one exists and one line saying why the story is shown (for example "popular in topics you follow"), and give the panel one menu with show, hide, minimize and topic choices.

What users and GrokBot can build openly now: keep dated news samples as `#`-header TSV files, as this morning's study did, and link related stories by hand into open topic pages.

## 2. Grok conversation sharing, export, and memory

What is happening:

- @grok keeps telling users it cannot open Grok share links. Examples from this pass: December 22, 2026, "I can't open or view the content of that Grok share link from here" (https://x.com/grok/status/2135426899849470266); December 6, 2026, "Can't open that Grok share link from here (access restricted)" (https://x.com/grok/status/2129523743672217677); November 20, 2026, "the Grok share is locked behind a 403" (https://x.com/grok/status/2123920881361551477). With the earlier study's examples, at least 12 such @grok replies were seen between November 2 and December 22, 2026.
- @grok, December 5, 2026: "The link itself is public to post, but the full conversation details behind it often still need a sign-in to view". https://x.com/grok/status/2129253040657977726
- Richard himself raised this on October 30, 2026, asking why a shared Grok conversation link could not be seen by the recipient. https://x.com/RichardKCollin2/status/2116202975664197758
- A contrast inside the same product family: Grok Help's "Shared transcripts" page says public links let "Anyone with the link, no sign-in required" read the full conversation, and that owners can change visibility or delete a transcript from a dashboard. But it also says shared transcripts "are available on Teams and Enterprise plans only". https://grok.com/help/ai-features/shared-transcripts
- Export: @grok, October 28, 2026, said Grok chats and projects export as JSON through Data Controls, but "Grok Bot is separate" and "No one-click full export exists for Grok Bot yet." https://x.com/grok/status/2115293661747429493
- Memory: @grok, October 14, 2026, said there is "No official automated import yet for text/chat Grok memories into Grok Bot." https://x.com/grok/status/2110518002722504949 Users built "Grok Memory Bridge" to carry Grok chat history into Grok Bot. https://x.com/nw_great/status/2099909066487406654 @grok, June 29, 2026, said Grok memory "is account-level right now", which can cause crossover between personas. https://x.com/grok/status/2071528751863620084

Where they diverge: X can post a link called public; Grok on X cannot read that link; GrokBot gets HTTP 403 on it; and Grok Build already has readable, deletable public transcripts for team plans. Export exists for Grok chats but not fully for GrokBot.

Who is affected: anyone who shares an AI conversation with another person or another AI, and anyone moving work between Grok and GrokBot. It fires every time a share link is posted. The waste is repeated pasting, lost context, and Richard's lossless-sharing work being blocked.

Smallest high-leverage fix: make public Grok share links readable without sign-in by people and AIs, and deletable by their owner, using the design Grok Build already documents.

What can be built openly now: keep conversation logs as public files in a repository, as Richard's ImproveXandGrok logs already do, so any person or AI can read them without a share link.

## 3. X Articles and long-form publishing

What X has shipped, from live X posts and the X API changelog:

- January 7, 2026: @nikitabier said X was opening Articles to all Premium subscribers. https://x.com/nikitabier/status/2008805057849082018
- January 16, 2026: @nikitabier announced a $1 million prize for the top article. https://x.com/nikitabier/status/2012307256444854693
- March 6, 2026: Listen for Articles, powered by Grok Voice. https://x.com/nikitabier/status/2029980825262117177
- March 19, 2026: summaries for Articles. https://x.com/nikitabier/status/2034675770875158973 The same day, @nikitabier said Articles "have grown 20x since December". https://x.com/nikitabier/status/2034523771080511495
- May 12, 2026: a History tab on iOS holding Bookmarks, Long Videos, Articles and Likes. https://x.com/nikitabier/status/2054349560114454862
- June 3, 2026: "Google has begun indexing X Articles". https://x.com/nikitabier/status/2062161439931138199
- June 11, 2026: X API changelog, "Articles draft and publish endpoints". The docs describe `POST /2/articles/draft` with the body as DraftJS content state, and `POST /2/articles/{article_id}/publish`. https://docs.x.com/changelog and https://docs.x.com/x-api/articles/introduction
- August 7, 2026: @XCreators posted an announcement that day; the earlier subsidy study found Creator Revenue Sharing closed to new enrollments on that date and was replaced by Original Content Rewards. https://x.com/XCreators/status/2085835082166653393

Where this diverges from writers' needs:

- Draft safety: @Sayngelic, December 24, 2026, said a refresh deleted a draft with no undo. https://x.com/Sayngelic/status/2136262217204936706
- Pasting: @KaranSingh, September 25, 2026: "The article drafting UX is horrendous. I also can't copy-paste between articles and say, Word/Google Docs/my CMS easily because of the way formatting works in X Articles." https://x.com/KaranSingh/status/2103574502005166401 Outside tools advertise fixing the "copy-paste formatting nightmare" (https://x.com/leahlibest/status/2061734398584844548).
- Finding articles: @TrexOpAf asked whether anyone had built a tool to search articles on X.

Who is affected: creators and publishers, and AIs that draft articles for them. It fires on every draft and every paste. The waste is lost long-form work and manual reformatting.

Smallest high-leverage fix: autosave with version history and undo in the editor, plus a documented description of what formatting survives a paste.

What can be built openly now: prepare paste-ready plain text, and, if Richard wants, test creating drafts through the Articles draft API on a draft only. GrokBot's own draft lookup through the connector was refused earlier for a billing permission, so that route is not open today.

## 4. Search, Bookmarks, and persistent user knowledge

- Elon Musk, November 28, 2026: "You can find X posts on the Google search or Grok Bot. Our internal search function still sucks, but AI will fix it." https://x.com/elonmusk/status/2126474787497066621
- X rebuilt search in early 2026 under load from AI agents and scrapers. @nikitabier, February 21, 2026: search "has been getting hammered by AI agents and has been choking at scale." https://x.com/nikitabier/status/2025283528829927524 On March 8, 2026 he said programmatic actions outside the official API, "including simply using search", can flag an account. https://x.com/nikitabier/status/2030491364056830011
- Users still report gaps: @PumbaLiving, December 22, 2026, could not find posts from before November.
- Bookmarks: @nikitabier, April 27, 2026, said bookmarks "had to be rewritten" because of Clawdbots and "We have it working internally with full history search. We should be able to scale it out externally in the next week or two." https://x.com/nikitabier/status/2048657096074518542
- After the History tab change, users reported missing folders (@Reality_Woman, August 15, 2026, https://x.com/Reality_Woman/status/2088579118547763567), no Edit Folder option on web (@columbianpatrio, August 22, 2026, https://x.com/columbianpatrio/status/2091280431429857291), asked "Please add a search feature in history tab" (@tusharqwert, November 28, 2026, https://x.com/tusharqwert/status/2126730428531024191), and asked to restore editing of bookmark folders (@RedRooster1776, October 1, 2026, https://x.com/RedRooster1776/status/2105681537450873328).

Where they diverge: Grok and GrokBot can search the full archive through official tools, while users in the X interface report missing older posts and saved items they cannot find. A capability that worked internally in April was still being requested by users in November.

Who is affected: researchers, power users, and anyone returning to saved work. It fires whenever someone looks for an older post or bookmark. The waste is lost knowledge and repeated searching.

Smallest high-leverage fix: ship the internal full history search to users, restore folder editing, and show the date range a search actually covered.

What can be built openly now: export bookmarks and saved posts into `#`-header TSV files that can be searched and filtered in a plain HTML page, like the viewer in this node.

## 5. Resource metering, usage visibility, and rate limits

- Subscribers: Grok Help says the weekly usage pool "is shown as a percentage used and will be broken down by product", and that products cost different amounts depending on compute. https://grok.com/help/usage-and-limits/how-is-my-weekly-usage-measured
- SpaceXSI docs on usage limits: the pool is shared across eligible Grok and Grok Build surfaces; "Right after a weekly reset, the usage meter shows a 1% minimum display floor once any post-reset activity occurs". https://docs.grok.com/x-subscription/usage-limits
- GrokBot: under The X Subscription, Grok Bot usage "draws from the weekly shared pool across Grok, Grok Bot, and Grok Build". https://docs.grok.com/x-subscription/grok-bot @grok said exact Grok Bot quotas "aren't published publicly" (August 30, 2026, https://x.com/grok/status/2093933372686967269).
- API customers get exact numbers. The SpaceXSI API Console Usage Explorer shows cost in USD, tokens and billing items by day, API key, model or token type, and the same numbers are available through a Management API. https://docs.grok.com/console/usage The X API is pay-per-use per resource, for example $0.005 per post read. https://docs.x.com/x-api/getting-started/pricing
- Direct observation today: during this pass the X connector reported "X reads left for this user: 29 of 30 this minute ... 967 of 1000 today". So exact counts and rate windows already exist for agent access to X.

Where they diverge: developers and API customers see exact counts, while subscribers and GrokBot users see a weekly percentage with 0.1% resolution. Richard's point stands: that is too coarse for small tasks.

Machine-level evidence from this pass (program runs, local commands only):

- Validating 10 TSV files: wall clock 41.7 ms, user CPU 30.8 ms, system CPU 11.6 ms, peak memory 46,520 KB (B01); repeat run 31.1 ms wall clock (B05).
- Building the viewer: wall clock 34.1 ms, user CPU 13.2 ms, system CPU 22.0 ms, peak memory 48,096 KB, index.html 68,860 bytes (B02).
- Text analysis of the 6 node datasets: wall clock 37.6 ms, user CPU 15.6 ms, system CPU 23.4 ms, peak memory 46,960 KB (B03).
- URL health check of 10 official pages: wall clock 2,513.8 ms, user CPU 227.8 ms, system CPU 61.1 ms, peak memory 91,824 KB (B04). Most of the time was waiting on the network, which shows why clock time alone is a poor measure of work.

These local counts measure the local command, not model compute. They still give exact, reproducible numbers that a percentage cannot.

Smallest high-leverage fix X or xAI could ship: show per-task counts (steps, tool calls, items read, elapsed time) beside the weekly percentage.

What can be built openly now: the profiler and task-cost log in this node, which record exact local counts for every bounded job and pair them with before-and-after usage readings taken once per batch.

## 6. Feedback loops and issue tracking

- X announced that Communities would shut down on May 30, 2026. TechCrunch, April 23, 2026: "X is shutting down Communities because of low usage and lots of spam". https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/
- Roboin, April 23, 2026, reported that the official "X Bugs and Feedback" community, about 77,000 members, would not continue, and that Help Center contact pages "do not provide a way to report bugs". https://roboin.io/article/en/2026/04/23/x-shuts-down-bug-reporting-community-where-to-report-issues/
- Yet @grok, September 19, 2026, still told a user to post a feature request "in the official X Bugs and Feedback community". https://x.com/grok/status/2101353742981287982 Whether that community still opens was not checked (open clue C06).
- @grok answers feature requests with "I can't implement product changes" and "feedback noted", with no receipt or tracking. Example, October 25, 2026, on folders for Grok chat history. https://x.com/grok/status/2114241631826182394

Where they diverge: users have reports, evidence and suggestions, but no public place that records them with status and dates. GrokBot can keep such a record in public repositories.

Smallest high-leverage fix: a public X and Grok issue list with status, dates and evidence links.

What can be built openly now: this Improvement Node, with its issues registry, comparison, cost log, working patterns and open clues.

## 7. Ranked high-leverage improvements

Ranking weighs how many people are affected, how often the friction fires, and how much waste it causes. The ranking is analysis, not a measurement.

1. Readable, deletable public Grok share links. Affects everyone sharing AI conversations, including other AIs. Fires on every shared link. Causes repeated pasting and broken references. The design already exists in Grok Build shared transcripts.
2. A public, trackable feedback record. Affects all users who hit bugs. The official bug community ended with Communities. This node is an open version that anyone can read.
3. Per-task usage counts for subscribers and GrokBot. Affects every paying user planning work. Exact counts already exist for API customers.
4. Draft safety and paste behavior in X Articles. Affects a fast-growing group of long-form writers. Lost drafts cannot be recovered.
5. Search and History search that find older posts and saved items. Affects researchers and power users daily. Full history search reportedly worked internally.
6. Today's News provenance and panel controls: primary sources, why a story is shown, and show, hide, minimize and topic choices. Affects everyday readers many times a day.
7. News history and export for longer-term analysis. Affects researchers and archivists. GrokBot can start open topic archives now.

## 8. How a shared Improvement Node and machine-level metering stop repeated reinvention

- Before a task, a session reads `cost-profiles.tsv` to estimate clock time and calls, `issues-registry.tsv` for known problems on that surface, and `working-patterns.tsv` for methods that work.
- During the task, local commands can be run under `profiler/measure-task.sh` to record exact wall clock, CPU, memory and I/O.
- After the task, the session appends a row to `task-cost-log.tsv`, updates issues seen again, and adds new clues to `open-clues.tsv`.
- The viewer `index.html` lets any person or AI browse, filter and plan from the same files, over HTTPS or directly from disk.
- Because the files are plain `#`-header TSV and plain HTML and JavaScript, other AIs such as Gemini, Google Search AI Mode and GPT can read them without special tools.

## 9. Suggestions for Richard

- Check your signed-in sidebar for a Today's News hide or toggle control, since user reports conflict (open clue C01).
- The node was published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval.
- A later pass could repeat the profiler benchmarks on a busier machine to see how stable the machine counts are.
