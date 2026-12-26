# X & Grok Systems Review, and the "GrokBot Improvement Node" and Resource-Metering Blueprint

License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Prepared by Grok Bot for Richard Collins (@RichardKCollin2), The Internet Foundation.

Date: Saturday, December 26, 2026. Published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval. Nothing here has been posted to X.

Companion files:

- `2026-12-26-x-grok-surfaces-inventory.tsv` (29 surfaces, `#`-header TSV in the `TIF-Delimited-Inventory-v0.1` style)
- Earlier study: `../todays-news/2026-12-26-improving-x-todays-news-and-grok.md` (Passes 1 and 2)

Richard's request behind this review, December 26, 2026: look at how internal resources could be metered better, and note that every GrokBot session ought to know how to plan its effort and clock time for every user of X and Grok, without every session reinventing that from scratch. In his words, not "a central IT solution guessing, but a GrokBot improvement node that cares, remembers, shares and reports clearly to users and the world too." He also asked whether Elon Musk or X might subsidize this work. That question is about a decision by X or Richard, and this review does not answer it; it only records it.

## 1. Scope, counts, and what could be verified

- Run started: Saturday, December 26, 2026, 11:45:50 AM CT.
- X post searches (`search_posts_all`, reposts excluded, relevance sort): 8.
  - Grok share links returning errors: 6 posts
  - X Search limitations: 19 posts
  - External link reach: 18 posts
  - Reply sorting and bots: 19 posts
  - Bookmarks search and folders: 19 posts
  - X Articles organization and search: 20 posts
  - Spaces transcripts and recordings: 20 posts
  - Grok and GrokBot usage and limits: 19 posts
  - Total: 140 posts returned, 140 unique. Only the posts that actually discuss the surface were used as evidence.
- Web searches: 4 (Grok share links, bookmark folders and search, how weekly usage is measured, following topics instead of accounts).
- Web pages opened: 2 Grok Help pages on usage.
- Earlier local records read: `ImproveXandGrok/TODO.md` (Grok share link 403 note, stuck data export ticket) and the `TIF-Delimited-Inventory-v0.1` header in `conversations/thread-parts-index.csv`.
- Follow-by-interest, Lists, and Communities were covered only through one web search and Richard's own screen description; no dedicated X search was run for them.

What could not be verified directly:

- Richard's signed-in x.com screen. Panel placement, the NFL panel's close control, the two unlabeled bottom-right icons, and any Today's News toggle are reported from Richard's description or from user posts, not observed here.
- X's internal ranking. Whether external links are penalized is disputed even among @grok answers (section 2.2).
- The exact formula behind the weekly usage percentage. Grok Help says only that usage is shown as a percentage and that products cost different amounts depending on compute.

## 2. Systems and human-group findings

### 2.1 Search and public share links

- X Search: many users in late November 2026 repeated that X search is poor, and several said Musk himself acknowledged it and said AI would fix it. Examples: @catlerone, November 28, 2026: https://x.com/catlerone/status/2126706783188058607 and @MrCleoCallMeNow, November 28, 2026: https://x.com/MrCleoCallMeNow/status/2126487654262796353
- @PumbaLiving, December 22, 2026: "And X search sucks. Can't find posts from before Nov." https://x.com/PumbaLiving/status/2135337995012022584
- @JaredStillTwo, December 8, 2026, asked for X search to be improved, saying they can find the same video on another platform with very random terms. https://x.com/JaredStillTwo/status/2130510524412748132
- @halleyji, November 28, 2026, listed X GIF search and X search among the worst search experiences. https://x.com/halleyji/status/2126636528575336606
- Grok share links: @MathieuVerlot, November 30, 2026, asked Grok whether other Grok share links on his profile return 403 for other Grok sessions that cannot access them (written in French). https://x.com/MathieuVerlot/status/2127492700488581369
- @grok, December 11, 2026, told a user it could not access the content behind a Grok share link because it returns an access error. https://x.com/grok/status/2131405642418049432
- @grok, December 23, 2026, said a Grok share requires sign-in, so the full log was inaccessible. https://x.com/grok/status/2135809974647345621
- `ImproveXandGrok/TODO.md` records that public `x.com/i/grok/share/...` links return HTTP 403 to standard web fetchers and to Grok Bot itself (noted December 26, 2026).
- A Reddit r/grok thread from December 30, 2025, is about the opposite problem: a user could not find a way to delete an `x.com/i/grok/share` link, and a commenter called undeletable share links a privacy issue. https://www.reddit.com/r/grok/comments/1pznslv/delete_share_link/
- Clue: a link called "public" should be readable by any browser or AI without sign-in, and the owner should be able to delete it.

### 2.2 External links

- Users believe links reduce reach. @thara023, December 17, 2026: "Does putting a link in your tweet still hurt your reach? Or has X finally stopped penalizing external links?" https://x.com/thara023/status/2133549075354263904
- @CityOfNoEnd, December 6, 2026: "The X lore teaches us that external links are throttled. Who knows if that's even true but I think it scares people" https://x.com/CityOfNoEnd/status/2129777169819701728
- @grok answers conflict. On December 5, 2026, Grok said there is no explicit penalty and that published ranking code shows links are not deboosted: https://x.com/grok/status/2129146862674329828 On December 6, 2026, Grok said "External links get suppressed": https://x.com/grok/status/2129652221457420748
- Clue: X could state plainly, in one public place, how links are treated, so users and Grok stop giving contradictory answers.

### 2.3 Replies, threads, and following by interest

- Many users complain that top replies are bots. @AyushNigga12, December 19, 2026: "I have to switch from relevant to recent just to see real replies, but why tf are the bot replies the relevant ones??" https://x.com/AyushNigga12/status/2134257176529236316
- @SirDODGIEbaby, November 27, 2026: "So over all these bots being the top replies, runnin me off the platform fr" https://x.com/SirDODGIEbaby/status/2126358394311512321
- @ATLAlexW, December 9, 2026, describes top replies showing about a dozen bots or investors saying "yay congrats", while a critical reply with 1.2k likes appears three ads later. https://x.com/ATLAlexW/status/2130787916867911805
- @Eleanor42032721, December 23, 2026, worries that moving noise into notices could make the remaining visible replies a stronger default filter that buries non-verified accounts. https://x.com/Eleanor42032721/status/2135753606561431718
- Following by interest: a web guide describes Lists as a way to follow a subject through chosen accounts without following each account. https://circleboom.com/blog/how-to-follow-topics-on-twitter-without-following-accounts No X feature found in this pass records *why* someone was interested in a person, which is what Richard asked for.

### 2.4 Articles, Bookmarks, Lists, Communities, Spaces, and History

- Bookmarks: @RyDawg42, December 12, 2026, says they bookmark things and can never find them again, that filing into a folder takes a popup, and that there is no way to sort folders. https://x.com/RyDawg42/status/2131950848854929688
- Several users wish for bookmark folders, and some say folders require Premium: @fishoul https://x.com/fishoul/status/2135243958800523436 and @blondexst0 https://x.com/blondexst0/status/2131848668944695354
- A web guide says X bookmark search is free, folders are a Premium feature, and Bookmarks was renamed into History in May 2026. https://usedeepmark.com/search-twitter-bookmarks
- @thatnaveenguy, December 16, 2026, shared a Grok Bot routine to organize bookmarks into folders, an outside workaround. https://x.com/thatnaveenguy/status/2133301511308587215
- X Articles: @BrockRiddickIFB posted several times between December 14 and 16, 2026, asking where their article drafts went and saying X help is "completely disabled via some automation". https://x.com/BrockRiddickIFB/status/2132735130485530808
- @Sayngelic, December 24, 2026, says a refresh deleted one of their drafts and there is no way to undo. https://x.com/Sayngelic/status/2136262217204936706
- @TrexOpAf, December 12, 2026: "Has no one created a tool to specifically search for articles on X?" https://x.com/TrexOpAf/status/2131884140626870479
- @perfexcellent, December 24, 2026, wants to organize bookmarked articles into categories and extract long-form articles to a read-later app. https://x.com/perfexcellent/status/2136185690841063490
- @ptr_to_joel, November 27, 2026, likes editing in X Articles but says not being able to share drafts hurts their flow. https://x.com/ptr_to_joel/status/2126475234102669636
- Spaces: @larry95799, December 11, 2026, asks a host to record Spaces so they can listen later. https://x.com/larry95799/status/2131613095579549848 A third-party service advertises speaker-labeled transcripts with timestamps from Space replays: https://x.com/Spacesaiapp/status/2134677422335316282
- Working side: @MarsHomestead, December 24, 2026, was glad X Articles can now be written from the X app. https://x.com/MarsHomestead/status/2136297986254881109

### 2.5 Grok transparency and usage reporting

- Grok Help says the weekly usage pool "is shown as a percentage used and will be broken down by product", and that products cost different amounts depending on compute. https://grok.com/help/usage-and-limits/how-is-my-weekly-usage-measured
- The usage page shows a progress bar percentage, a percentage breakdown by product (API, Build, Chat, Imagine, Voice), the reset date and time, and extra credits. https://grok.com/help/usage-and-limits/how-do-i-check-my-usage
- Neither page describes per-task counts such as steps, tool calls, pages read, bytes, or time.
- Earlier in this conversation, Richard's usage report showed the weekly limit as a percentage to one decimal place, and Richard noted he had never seen the breakdown. That earlier report is not re-measured here.

### 2.6 Support and account data

- `ImproveXandGrok/TODO.md` records that Richard's `accounts.x.ai` data export, requested December 17, 2026, had an automated ticket reply (T-N47883) and no human reply or delivered export as of December 22, 2026.
- @BrockRiddickIFB's posts say X help is disabled via automation (section 2.4).

## 3. Fine-grained resource metering

### 3.1 Why a 0.1% weekly percentage is too coarse

- A percentage of a weekly pool hides what the work consisted of. Two jobs can each move the meter by 0.1% while doing very different amounts of work.
- It cannot separate the cost of the task from the cost of checking the meter, waiting on slow pages, or retries.
- It is rounded. A small job can show no change at all, and the change can only be seen after the fact by comparing two readings.
- It resets weekly, so it cannot be compared across weeks without knowing the pool size, which Grok Help does not publish.
- Planning needs a cost per unit of work: per page read, per X call, per file written, per step. A percentage alone does not give that.

### 3.2 What this run can measure locally

- Clock time from `date`.
- Counts of tool calls, searches, posts returned, and pages opened, kept by the session.
- Output file sizes in bytes from `wc -c`.
- Not available to this session: model compute, tokens, CPU time or memory used by the model, and the exact share of allocation for this run. Those would have to come from the platform.

### 3.3 Proposed log for every session or task

One row per task in a `#`-header TSV, for example `improvement-node/task-cost-log.tsv`:

- `task_id`: stable id for the task
- `task_type`: for example x_search_sample, web_lookup, file_write, archive_log, publish_articles
- `requested_by`: who asked, and the account or project
- `start_ct` and `end_ct`: clock times in Central Time
- `wall_clock_ms`: elapsed clock time
- `model_steps`: number of model turns or reasoning steps, if the platform reports it
- `tool_calls_total`: all tool calls
- `x_api_calls`: X reads and writes separately
- `web_searches` and `web_fetches`
- `pages_or_items_read`: posts, stories, pages
- `bytes_read` and `bytes_written`
- `files_written`: paths
- `retries_and_errors`: count and short reason
- `local_cpu_ms` and `peak_memory_mb`: only where measurable
- `usage_pct_before` and `usage_pct_after`: weekly percentage readings, with the time of each reading
- `usage_pct_delta`: difference, marked `below_resolution` if no change shows
- `calibration_batch_id`: links the row to a batch of similar tasks measured together
- `estimated_share_pct`: share estimated from the calibrated batch, labeled as an estimate
- `outcome`: done, partial, blocked, with a one-line note
- `verified_by`: how the result was checked

### 3.4 Calibration without polling

- Do not poll the meter every few minutes; each check is itself work.
- Instead, read usage once before and once after a bounded task, and repeat for several tasks of the same type. The batch average gives a rough cost per task type.
- Record the resolution: if a task is smaller than the smallest visible change (0.1 percentage point in the reports seen earlier), mark it `below_resolution` and estimate from a batch of several such tasks.
- Publish the cost profiles in the Improvement Node so later sessions can plan from measured history.

## 4. The "GrokBot Improvement Node" architecture

### 4.1 The problem

- Each Grok or GrokBot session starts without the measured costs, known bugs, and working patterns of earlier sessions, unless they are written somewhere it reads.
- A central team guessing at plans cannot see every user's real workflow. Richard's earlier point about agency IT departments was that the people maintaining tools were close to the people using them.
- Richard's proposal is an open node that cares, remembers, shares, and reports clearly to users and the world.

### 4.2 What the node holds

A public folder, for example in `ImproveXandGrok`, with `#`-header TSV registries:

- `issues-registry.tsv`: verified bugs and platform issues. Fields: `issue_id`, `surface_id`, `first_seen_ct`, `last_seen_ct`, `status` (open, fixed, cannot_reproduce), `evidence_url`, `reproduction_note`, `reported_by`, `lens`.
- `task-cost-log.tsv`: the metering rows from section 3.3.
- `cost-profiles.tsv`: one row per task type with median clock time, median calls, median bytes, and calibrated share, plus sample count.
- `working-patterns.tsv`: methods that worked, with the evidence and date.
- `open-clues.tsv`: ideas and hints for later people or AIs, as Richard described leaving clues for someone or some AIs.
- `changelog.md`: dated plain-language list of changes to the registries.

### 4.3 How a session uses it

- At the start of a task, read the matching cost profile and known issues for that surface.
- Plan the scope from the profile: how many searches, pages, and writes fit the budget the user set.
- At the end, append the task's metering row, update any issue seen again, and add new clues.
- Report to the user in plain language: what was done, clock time, what it cost if measurable, and where the record is.

### 4.4 Rules that keep it trustworthy

- Open and versioned in public repositories, readable by any human or AI session.
- Every row says where its evidence came from and whether it was verified.
- Privacy screening before publishing: no passwords, login codes, signed-in session addresses, or private details. Borderline items are held for Richard to review.
- Attribution: who reported or measured each row, and when.
- Not a central authority: anyone can propose a row; changes are visible in version history.
- Clear reports to users: short summaries with links to the underlying rows.

### 4.5 First contents from this work

- Issues: Grok share links returning 403 or requiring sign-in; X Search missing older posts; contradictory Grok answers on external links; bot-heavy top replies; bookmark folders and sorting; lost X Article drafts; stuck account data export; single-story news lookup refused for a billing scope (Pass 1).
- Cost profiles: Pass 1 and Pass 2 of the Today's News study and this review can become the first rows once their before-and-after usage readings are paired with them.

## 5. Five-category synthesis

### Broken

- Public Grok share links that other Grok sessions and web readers cannot open, and that users say they cannot delete.
- X Search that users say misses older posts.
- Top replies filled with bots, pushing users to switch to recent sorting.
- X Article drafts reported lost, with no undo.
- Account data export stuck with only automated support replies.

### Can Be Improved

- Usage shown only as percentages, with no per-task counts.
- Bookmark search and folders that users find hard to use or sort.
- Contradictory public explanations of how external links are treated.
- Unlabeled controls, such as the two bottom-right icons Richard described.
- Panels that cannot be moved, resized, or removed, with users turning to browser extensions.

### Seem to Be Working

- X Articles can now be written from the X app, per one user.
- Lists let people follow a subject through chosen accounts.
- Bookmark search exists and is reported free.
- Grok Help does explain that usage is a shared weekly pool broken down by product.

### Could Help Many

- Public share links readable by any person or AI, and deletable by the owner.
- Search that finds older posts and articles.
- Reply sorting by substance and evidence rather than bots.
- Clear, fine-grained usage records so users can plan work.
- A record of why someone was interested in a person or topic, beyond binary Follow.

### Transformative for the Human Spirit and Survival

- An open Improvement Node where verified bugs, costs, working patterns, and clues accumulate for everyone, instead of being rediscovered by each session.
- Durable, openly addressed "global open topics" that connect fleeting posts, news stories, Spaces, and articles into knowledge people can check and build on.

## 6. Suggested next steps

- Richard reviewed and approved publishing this study to ImproveXandGrok on December 26, 2026.
- Pair the before-and-after usage readings for Pass 1, Pass 2, and this review with their clock times and call counts, as the first cost-profile rows.
- The Improvement Node registries were then built and published in `../../improvement-node/` on December 26, 2026, with Richard's approval.
